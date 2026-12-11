import { Router } from 'express'
import { getStaffContext as getStaff, requireAuth, requirePermission, requireRole } from '../auth.js'
import { db } from '../db.js'
import { parsePermissions, parseStages, toJobDto, type JobRow } from '../types.js'

export const dashboardRouter = Router()

interface ApplicationView {
  id: number
  status: string
  created_at: string
  job_id: number
  title: string | null
  company_name: string | null
  slug: string | null
  stages: string | null
}

dashboardRouter.get('/candidate', requireAuth, requireRole('candidate', 'recruiter'), (req, res) => {
  const userId = req.user!.id

  const applications = db
    .prepare(
      `SELECT a.id, a.status, a.created_at, a.job_id, j.title, j.company_name, j.slug, j.stages
       FROM applications a
       LEFT JOIN jobs j ON j.id = a.job_id
       WHERE a.applicant_id = ?
       ORDER BY a.created_at DESC, a.id DESC
       LIMIT 20`,
    )
    .all(userId) as ApplicationView[]

  const saved = db
    .prepare(
      `SELECT j.*
       FROM saved_jobs s
       JOIN jobs j ON j.id = s.job_id
       WHERE s.user_id = ?
       ORDER BY s.created_at DESC, s.id DESC
       LIMIT 12`,
    )
    .all(userId) as JobRow[]

  const interviews = applications.filter((item) => item.status === 'interview').length

  res.json({
    applications: applications.map((item) => ({
      id: item.id,
      status: item.status,
      createdAt: item.created_at,
      job: item.title
        ? {
            id: item.job_id,
            title: item.title,
            companyName: item.company_name,
            slug: item.slug,
            stages: parseStages(item.stages ?? '[]'),
          }
        : null,
    })),
    savedJobs: saved.map(toJobDto),
    stats: {
      applications: applications.length,
      interviews,
      saved: saved.length,
    },
  })
})

/** Visão da empresa/recrutador: vagas da empresa com nº de candidatos. */
dashboardRouter.get('/staff', requireRole('recruiter', 'company'), (req, res) => {
  const context = req.user ? getStaff(req.user.id) : null
  if (!context) {
    res.status(403).json({ message: 'Área restrita a empresas e recrutadores.' })
    return
  }

  const { company, permissions, isOwner } = context
  const companyId = company.id

  const jobs = db
    .prepare(
      `SELECT j.*,
              (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id) AS applicants
       FROM jobs j
       WHERE j.company_id = ?
       ORDER BY j.created_at DESC, j.id DESC
       LIMIT 40`,
    )
    .all(companyId) as Array<JobRow & { applicants: number }>

  const totals = db
    .prepare(
      `SELECT COUNT(*) AS total,
              SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS active,
              SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) AS closed
       FROM jobs WHERE company_id = ?`,
    )
    .get(companyId) as { total: number; active: number | null; closed: number | null }

  const applicants = db
    .prepare(
      `SELECT COUNT(*) AS count
       FROM applications a
       JOIN jobs j ON j.id = a.job_id
       WHERE j.company_id = ?`,
    )
    .get(companyId) as { count: number }

  const recruiters = db
    .prepare("SELECT COUNT(*) AS count FROM users WHERE company_id = ? AND role = 'recruiter'")
    .get(companyId) as { count: number }

  res.json({
    company: {
      id: company.id,
      name: company.name,
      industry: company.industry,
      location: company.location,
      inviteCode: isOwner ? company.invite_code : null,
    },
    permissions,
    canManageTeam: isOwner,
    stats: {
      jobs: totals.total ?? 0,
      active: totals.active ?? 0,
      closed: totals.closed ?? 0,
      applicants: applicants.count,
      recruiters: recruiters.count,
    },
    jobs: jobs.map((job) => ({ ...toJobDto(job), applicants: job.applicants })),
  })
})

/** Equipe da empresa (somente conta Empresa). */
dashboardRouter.get('/team', requireRole('company'), (req, res) => {
  const context = req.user ? getStaff(req.user.id) : null
  if (!context) {
    res.status(403).json({ message: 'Área restrita a empresas.' })
    return
  }

  const rows = db
    .prepare(
      `SELECT id, name, email, headline, permissions, created_at
       FROM users
       WHERE company_id = ? AND role = 'recruiter'
       ORDER BY created_at ASC`,
    )
    .all(context.company.id) as Array<{
    id: number
    name: string
    email: string
    headline: string | null
    permissions: string
    created_at: string
  }>

  res.json({
    company: {
      id: context.company.id,
      name: context.company.name,
      inviteCode: context.company.invite_code,
    },
    recruiters: rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      headline: row.headline,
      permissions: parsePermissions(row.permissions),
      createdAt: row.created_at,
    })),
  })
})

dashboardRouter.patch('/team/:id', requireRole('company'), (req, res) => {
  const context = req.user ? getStaff(req.user.id) : null
  if (!context) {
    res.status(403).json({ message: 'Área restrita a empresas.' })
    return
  }

  const recruiter = db
    .prepare("SELECT * FROM users WHERE id = ? AND company_id = ? AND role = 'recruiter'")
    .get(Number(req.params.id), context.company.id) as
    | { id: number; permissions: string }
    | undefined

  if (!recruiter) {
    res.status(404).json({ message: 'Recrutador não encontrado.' })
    return
  }

  const current = parsePermissions(recruiter.permissions)
  const next = {
    postJobs: Boolean(req.body?.postJobs ?? current.postJobs),
    manageStages: Boolean(req.body?.manageStages ?? current.manageStages),
    viewCandidates: Boolean(req.body?.viewCandidates ?? current.viewCandidates),
  }

  db.prepare('UPDATE users SET permissions = ? WHERE id = ?').run(
    JSON.stringify(next),
    recruiter.id,
  )

  res.json({ message: 'Permissões atualizadas.', permissions: next })
})

dashboardRouter.delete('/team/:id', requireRole('company'), (req, res) => {
  const context = req.user ? getStaff(req.user.id) : null
  if (!context) {
    res.status(403).json({ message: 'Área restrita a empresas.' })
    return
  }

  const recruiterId = Number(req.params.id)
  if (recruiterId === req.user!.id) {
    res.status(400).json({ message: 'Você não pode remover a própria conta.' })
    return
  }

  const recruiter = db
    .prepare("SELECT id FROM users WHERE id = ? AND company_id = ? AND role = 'recruiter'")
    .get(recruiterId, context.company.id) as { id: number } | undefined

  if (!recruiter) {
    res.status(404).json({ message: 'Recrutador não encontrado.' })
    return
  }

  db.prepare('DELETE FROM users WHERE id = ?').run(recruiter.id)
  res.json({ message: 'Recrutador removido da empresa.' })
})

/** Altera o status de uma vaga da empresa (publicar/pausar/encerrar). */
dashboardRouter.patch(
  '/staff/jobs/:id',
  requirePermission('postJobs'),
  (req, res) => {
    const staff = req.staff!
    const job = db
      .prepare('SELECT * FROM jobs WHERE id = ? AND company_id = ?')
      .get(Number(req.params.id), staff.company.id) as JobRow | undefined

    if (!job) {
      res.status(404).json({ message: 'Vaga não encontrada.' })
      return
    }

    const status = typeof req.body?.status === 'string' ? req.body.status.trim() : ''
    if (!['active', 'paused', 'closed'].includes(status)) {
      res.status(400).json({ message: 'Status inválido.' })
      return
    }

    db.prepare('UPDATE jobs SET status = ? WHERE id = ?').run(status, job.id)
    const updated = db.prepare('SELECT * FROM jobs WHERE id = ?').get(job.id) as JobRow
    res.json({ message: 'Status atualizado.', job: toJobDto(updated) })
  },
)
