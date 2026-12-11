import { Router } from 'express'
import { can, getStaffContext, requireAuth, requirePermission, requireRole } from '../auth.js'
import { db } from '../db.js'
import { toCompanyDto, toJobDto, type CompanyRow, type JobDto, type JobRow } from '../types.js'

export const jobsRouter = Router()

function slugify(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function text(value: unknown, max = 2000): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function uniqueSlug(base: string) {
  const root = slugify(base) || 'vaga'
  let slug = root
  let suffix = 1
  while (db.prepare('SELECT 1 FROM jobs WHERE slug = ?').get(slug)) {
    slug = `${root}-${++suffix}`
  }
  return slug
}

/** Vaga só pode ser gerenciada pela empresa dona dela. */
function jobForCompany(jobId: number, companyId: number): JobRow | undefined {
  return db
    .prepare('SELECT * FROM jobs WHERE id = ? AND company_id = ?')
    .get(jobId, companyId) as JobRow | undefined
}

jobsRouter.get('/', (req, res) => {
  const q = text(req.query.q, 120)
  const location = text(req.query.location, 120)
  const type = text(req.query.type, 30)

  const clauses: string[] = []
  const params: Record<string, string> = {}

  const staff = req.user ? getStaffContext(req.user.id) : null
  if (staff) {
    clauses.push(`(status = 'active' OR company_id = @companyId)`)
    params.companyId = String(staff.company.id)
  } else {
    clauses.push(`status = 'active'`)
  }

  if (q) {
    clauses.push(`(title LIKE @q OR company_name LIKE @q OR location LIKE @q)`)
    params.q = `%${q}%`
  }
  if (location) {
    clauses.push(`location LIKE @location`)
    params.location = `%${location}%`
  }
  if (type) {
    clauses.push(`employment_type = @type`)
    params.type = type
  }

  const rows = db
    .prepare(
      `SELECT * FROM jobs WHERE ${clauses.join(' AND ')} ORDER BY created_at DESC, id DESC LIMIT 60`,
    )
    .all(params) as JobRow[]

  res.json({ jobs: rows.map(toJobDto), total: rows.length })
})

jobsRouter.get('/:slug/similar', (req, res) => {
  const job = db.prepare('SELECT * FROM jobs WHERE slug = ?').get(req.params.slug) as
    | JobRow
    | undefined
  if (!job) {
    res.status(404).json({ message: 'Vaga não encontrada.' })
    return
  }

  const rows = db
    .prepare(
      `SELECT * FROM jobs
       WHERE id != ? AND employment_type = ? AND status = 'active'
       ORDER BY created_at DESC LIMIT 3`,
    )
    .all(job.id, job.employment_type) as JobRow[]

  res.json({ jobs: rows.map(toJobDto) })
})

jobsRouter.get('/:slug', (req, res) => {
  const job = db.prepare('SELECT * FROM jobs WHERE slug = ?').get(req.params.slug) as
    | JobRow
    | undefined

  const staff = req.user ? getStaffContext(req.user.id) : null
  const isOwner = Boolean(job && staff && job.company_id === staff.company.id)
  if (!job || (job.status !== 'active' && !isOwner)) {
    res.status(404).json({ message: 'Vaga não encontrada.' })
    return
  }

  const company = job.company_id
    ? (db.prepare('SELECT * FROM companies WHERE id = ?').get(job.company_id) as
        | CompanyRow
        | undefined)
    : undefined

  const postedBy = job.posted_by
    ? (db.prepare('SELECT name FROM users WHERE id = ?').get(job.posted_by) as
        | { name: string }
        | undefined)
    : undefined

  res.json({
    job: toJobDto(job),
    company: company ? toCompanyDto(company) : null,
    postedBy: postedBy?.name ?? null,
    applied: Boolean(
      req.user &&
        db
          .prepare('SELECT 1 FROM applications WHERE job_id = ? AND applicant_id = ?')
          .get(job.id, req.user.id),
    ),
    saved: Boolean(
      req.user &&
        db
          .prepare('SELECT 1 FROM saved_jobs WHERE job_id = ? AND user_id = ?')
          .get(job.id, req.user.id),
    ),
  })
})

jobsRouter.post('/', requirePermission('postJobs'), (req, res) => {
  const staff = req.staff!

  const title = text(req.body?.title, 140)
  const location = text(req.body?.location, 140)
  const description = text(req.body?.description, 3000)
  const workMode = text(req.body?.workMode, 20)
  const employmentType = text(req.body?.employmentType, 20)
  const experienceLevel = text(req.body?.experienceLevel, 20)
  const salaryMin = Number(text(req.body?.salaryMin, 12)) || null
  const salaryMax = Number(text(req.body?.salaryMax, 12)) || null

  const fieldErrors: Record<string, string> = {}
  if (!title) fieldErrors.title = 'Informe o título da vaga.'
  if (!location) fieldErrors.location = 'Informe a localização.'
  if (!description) fieldErrors.description = 'Descreva a vaga.'
  if (workMode && !['on-site', 'hybrid', 'remote'].includes(workMode))
    fieldErrors.workMode = 'Modelo de trabalho inválido.'
  if (
    employmentType &&
    !['full-time', 'part-time', 'contract', 'internship'].includes(employmentType)
  )
    fieldErrors.employmentType = 'Tipo de contratação inválido.'
  if (experienceLevel && !['entry', 'mid', 'senior', 'lead'].includes(experienceLevel))
    fieldErrors.experienceLevel = 'Nível de experiência inválido.'
  if (salaryMin && salaryMax && salaryMax < salaryMin)
    fieldErrors.salaryMax = 'O salário máximo deve ser maior que o mínimo.'

  if (Object.keys(fieldErrors).length > 0) {
    res.status(400).json({ message: 'Confira os campos destacados.', fieldErrors })
    return
  }

  const info = db
    .prepare(
      `INSERT INTO jobs (
         title, slug, company_name, company_id, posted_by, location, work_mode,
         employment_type, experience_level, salary_min, salary_max, description, status
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
    )
    .run(
      title,
      uniqueSlug(`${title} ${staff.company.name}`),
      staff.company.name,
      staff.company.id,
      staff.user.id,
      location,
      workMode || 'hybrid',
      employmentType || 'full-time',
      experienceLevel || 'mid',
      salaryMin,
      salaryMax,
      description,
    )

  const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(Number(info.lastInsertRowid)) as
    | JobRow
    | undefined

  res.status(201).json({ message: 'Sua vaga está no ar.', job: job ? toJobDto(job) : null })
})

jobsRouter.post('/:id/apply', requireAuth, requireRole('candidate', 'recruiter'), (req, res) => {
  const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(Number(req.params.id)) as
    | JobRow
    | undefined
  if (!job || job.status !== 'active') {
    res.status(404).json({ message: 'Vaga não encontrada.' })
    return
  }

  const existing = db
    .prepare('SELECT id FROM applications WHERE job_id = ? AND applicant_id = ?')
    .get(job.id, req.user!.id)
  if (existing) {
    res.status(409).json({ message: 'Você já se candidatou a esta vaga.' })
    return
  }

  db.prepare(
    'INSERT INTO applications (job_id, applicant_id, status, cover_note) VALUES (?, ?, ?, ?)',
  ).run(job.id, req.user!.id, 'submitted', text(req.body?.coverNote, 1500) || null)

  res.status(201).json({ message: 'Candidatura enviada com sucesso.' })
})

jobsRouter.post('/:id/save', requireAuth, requireRole('candidate', 'recruiter'), (req, res) => {
  const job = db.prepare('SELECT id FROM jobs WHERE id = ?').get(Number(req.params.id))
  if (!job) {
    res.status(404).json({ message: 'Vaga não encontrada.' })
    return
  }

  const existing = db
    .prepare('SELECT id FROM saved_jobs WHERE job_id = ? AND user_id = ?')
    .get(Number(req.params.id), req.user!.id) as { id: number } | undefined

  if (existing) {
    db.prepare('DELETE FROM saved_jobs WHERE id = ?').run(existing.id)
    res.json({ message: 'Vaga removida dos salvos.', saved: false })
    return
  }

  db.prepare('INSERT INTO saved_jobs (job_id, user_id) VALUES (?, ?)').run(
    Number(req.params.id),
    req.user!.id,
  )
  res.status(201).json({ message: 'Vaga salva.', saved: true })
})

export type { JobDto }
export { can }
