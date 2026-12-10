import { randomBytes } from 'node:crypto'
import { Router } from 'express'
import {
  clearSessionCookie,
  createSessionToken,
  findUserByEmail,
  findUserById,
  hashPassword,
  requireAuth,
  setSessionCookie,
  toPublicUser,
  verifyPassword,
} from '../auth.js'
import { db } from '../db.js'
import { ALL_PERMISSIONS, type Role, type SessionUser } from '../types.js'

export const authRouter = Router()

function text(value: unknown, max = 160): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function slugify(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function uniqueCompanySlug(base: string) {
  const root = slugify(base) || 'empresa'
  let slug = root
  let suffix = 1
  while (db.prepare('SELECT 1 FROM companies WHERE slug = ?').get(slug)) {
    slug = `${root}-${++suffix}`
  }
  return slug
}

function createInviteCode() {
  let code = ''
  while (!code) {
    const candidate = `AKI-${randomBytes(4).toString('hex').toUpperCase().slice(0, 6)}`
    if (!db.prepare('SELECT 1 FROM companies WHERE invite_code = ?').get(candidate)) {
      code = candidate
    }
  }
  return code
}

function parseRole(value: unknown): Role | null {
  const role = text(value, 20)
  return role === 'candidate' || role === 'recruiter' || role === 'company' ? role : null
}

authRouter.post('/signup', (req, res) => {
  const name = text(req.body?.name, 120)
  const email = text(req.body?.email).toLowerCase()
  const password = text(req.body?.password, 200)
  const role = parseRole(req.body?.role) ?? 'candidate'

  const fieldErrors: Record<string, string> = {}
  if (!name) fieldErrors.name = 'Informe o seu nome.'
  if (!email) fieldErrors.email = 'Informe o seu e-mail.'
  if (password.length < 8) fieldErrors.password = 'Use pelo menos 8 caracteres.'

  const companyName = text(req.body?.companyName, 120)
  const industry = text(req.body?.industry, 120)
  const companyLocation = text(req.body?.location, 120)
  const inviteCode = text(req.body?.inviteCode, 40).toUpperCase()

  if (role === 'company' && !companyName) {
    fieldErrors.companyName = 'Informe o nome da empresa.'
  }
  if (role === 'recruiter' && !inviteCode) {
    fieldErrors.inviteCode = 'Informe o código de convite da empresa.'
  }

  if (Object.keys(fieldErrors).length > 0) {
    res.status(400).json({ message: 'Confira os campos destacados.', fieldErrors })
    return
  }

  if (findUserByEmail(email)) {
    res.status(409).json({ message: 'Já existe uma conta com este e-mail.' })
    return
  }

  let companyId: number | null = null

  if (role === 'company') {
    const existing = db
      .prepare('SELECT id FROM companies WHERE name = ? COLLATE NOCASE')
      .get(companyName) as { id: number } | undefined
    if (existing) {
      res.status(409).json({
        message: 'Já existe uma empresa com este nome. Entre como recrutador com o código dela.',
        fieldErrors: { companyName: 'Nome de empresa já cadastrado.' },
      })
      return
    }

    const info = db
      .prepare(
        `INSERT INTO companies (name, slug, invite_code, industry, location)
         VALUES (?, ?, ?, ?, ?)`,
      )
      .run(companyName, uniqueCompanySlug(companyName), createInviteCode(), industry, companyLocation)
    companyId = Number(info.lastInsertRowid)
  }

  if (role === 'recruiter') {
    const company = db
      .prepare('SELECT id FROM companies WHERE invite_code = ? COLLATE NOCASE')
      .get(inviteCode) as { id: number } | undefined
    if (!company) {
      res.status(400).json({
        message: 'Código de convite inválido. Peça o código para a sua empresa.',
        fieldErrors: { inviteCode: 'Código não encontrado.' },
      })
      return
    }
    companyId = company.id
  }

  const info = db
    .prepare(
      `INSERT INTO users (name, email, password_hash, role, company_id, permissions)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(
      name,
      email,
      hashPassword(password),
      role,
      companyId,
      role === 'recruiter' ? JSON.stringify(ALL_PERMISSIONS) : '{}',
    )

  const userId = Number(info.lastInsertRowid)
  if (role === 'company' && companyId) {
    db.prepare('UPDATE companies SET owner_id = ? WHERE id = ?').run(userId, companyId)
  }

  const session: SessionUser = { id: userId, name, email, role, companyId }
  setSessionCookie(res, createSessionToken(session))
  res.status(201).json({
    message: 'Sua conta está pronta.',
    user: toPublicUser(findUserById(userId)!),
  })
})

authRouter.post('/login', (req, res) => {
  const email = text(req.body?.email).toLowerCase()
  const password = text(req.body?.password, 200)

  if (!email || !password) {
    res.status(400).json({
      message: 'Informe e-mail e senha.',
      fieldErrors: {
        ...(!email ? { email: 'E-mail é obrigatório.' } : {}),
        ...(!password ? { password: 'Senha é obrigatória.' } : {}),
      },
    })
    return
  }

  const row = findUserByEmail(email)
  if (!row || !verifyPassword(password, row.password_hash)) {
    res.status(401).json({ message: 'E-mail ou senha incorretos.' })
    return
  }

  const session: SessionUser = {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    companyId: row.company_id,
  }
  setSessionCookie(res, createSessionToken(session))
  res.json({ message: 'Bem-vindo de volta!', user: toPublicUser(row) })
})

authRouter.post('/logout', (_req, res) => {
  clearSessionCookie(res)
  res.json({ message: 'Sessão encerrada.' })
})

authRouter.get('/me', (req, res) => {
  if (!req.user) {
    res.status(401).json({ message: 'Sessão não encontrada.' })
    return
  }
  const row = findUserById(req.user.id)
  if (!row) {
    res.status(401).json({ message: 'Sessão não encontrada.' })
    return
  }
  res.json({ user: toPublicUser(row) })
})

authRouter.patch('/profile', requireAuth, (req, res) => {
  const row = findUserById(req.user!.id)
  if (!row) {
    res.status(404).json({ message: 'Usuário não encontrado.' })
    return
  }

  const name = text(req.body?.name, 120) || row.name
  const headline = text(req.body?.headline, 160)
  const location = text(req.body?.location, 120)
  const phone = text(req.body?.phone, 40)
  const bio = text(req.body?.bio, 1200)

  db.prepare(
    'UPDATE users SET name = ?, headline = ?, location = ?, phone = ?, bio = ? WHERE id = ?',
  ).run(name, headline, location, phone, bio, row.id)

  res.json({ message: 'Perfil atualizado.', user: toPublicUser(findUserById(row.id)!) })
})
