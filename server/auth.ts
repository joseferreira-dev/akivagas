import type { NextFunction, Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { db } from './db.js'
import {
  isStaffRole,
  parsePermissions,
  toCompanyDto,
  type CompanyRow,
  type Permissions,
  type PublicUser,
  type Role,
  type SessionUser,
} from './types.js'

const JWT_SECRET = process.env.AKIVAGAS_SECRET || 'akivagas-dev-secret'
const COOKIE_NAME = 'akivagas_token'
const MAX_AGE = 60 * 60 * 24 * 7

export interface UserRow {
  id: number
  name: string
  email: string
  password_hash: string
  role: Role
  company_id: number | null
  permissions: string
  headline: string | null
  location: string | null
  phone: string | null
  bio: string | null
  skills: string
}

export interface StaffContext {
  user: UserRow
  company: CompanyRow
  permissions: Permissions
  /** Conta Empresa é dona da empresa e sempre tem todas as permissões. */
  isOwner: boolean
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: SessionUser
    staff?: StaffContext
  }
}

export function hashPassword(password: string) {
  return bcrypt.hashSync(password, 10)
}

export function verifyPassword(password: string, hash: string) {
  return bcrypt.compareSync(password, hash)
}

export function findUserByEmail(email: string): UserRow | undefined {
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase()) as
    | UserRow
    | undefined
}

export function findUserById(id: number): UserRow | undefined {
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined
}

export function findCompanyById(id: number): CompanyRow | undefined {
  return db.prepare('SELECT * FROM companies WHERE id = ?').get(id) as CompanyRow | undefined
}

export function toPublicUser(row: UserRow): PublicUser {
  let skills: string[] = []
  try {
    const parsed: unknown = JSON.parse(row.skills)
    if (Array.isArray(parsed)) skills = parsed.map(String)
  } catch {
    skills = []
  }

  const company = row.company_id ? findCompanyById(row.company_id) : undefined

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    companyId: row.company_id,
    headline: row.headline,
    location: row.location,
    phone: row.phone,
    bio: row.bio,
    skills,
    companyName: company?.name ?? null,
    permissions: isStaffRole(row.role)
      ? row.role === 'company'
        ? { postJobs: true, manageStages: true, viewCandidates: true }
        : parsePermissions(row.permissions)
      : null,
  }
}

/** Contexto da área da empresa: usuário + empresa vinculada + permissões. */
export function getStaffContext(userId: number): StaffContext | null {
  const user = findUserById(userId)
  if (!user || !isStaffRole(user.role) || !user.company_id) return null

  const company = findCompanyById(user.company_id)
  if (!company) return null

  const isOwner = user.role === 'company'
  const permissions: Permissions = isOwner
    ? { postJobs: true, manageStages: true, viewCandidates: true }
    : parsePermissions(user.permissions)

  return { user, company, permissions, isOwner }
}

export function can(context: StaffContext, permission: keyof Permissions) {
  return context.isOwner || context.permissions[permission]
}

export function createSessionToken(user: SessionUser) {
  return jwt.sign(user, JWT_SECRET, { expiresIn: MAX_AGE })
}

export function setSessionCookie(res: Response, token: string) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: MAX_AGE * 1000,
    path: '/',
  })
}

export function clearSessionCookie(res: Response) {
  res.clearCookie(COOKIE_NAME, { path: '/' })
}

function readSessionUser(req: Request): SessionUser | undefined {
  const token = (req.cookies as Record<string, string | undefined> | undefined)?.[COOKIE_NAME]
  if (!token) return undefined
  try {
    return jwt.verify(token, JWT_SECRET) as SessionUser
  } catch {
    return undefined
  }
}

export function attachUser(req: Request, _res: Response, next: NextFunction) {
  const user = readSessionUser(req)
  if (user) req.user = user
  next()
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ message: 'Faça login para continuar.' })
    return
  }
  next()
}

export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ message: 'Faça login para continuar.' })
      return
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ message: 'Você não tem permissão para esta ação.' })
      return
    }
    next()
  }
}

/** Exige que o usuário seja da área da empresa e possua a permissão indicada. */
export function requirePermission(permission: keyof Permissions) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ message: 'Faça login para continuar.' })
      return
    }
    const context = getStaffContext(req.user.id)
    if (!context) {
      res.status(403).json({ message: 'Área restrita a empresas e recrutadores.' })
      return
    }
    if (!can(context, permission)) {
      res.status(403).json({
        message: 'A sua empresa não concedeu esta permissão ao seu usuário.',
      })
      return
    }
    req.staff = context
    next()
  }
}

export { isStaffRole, toCompanyDto }
