import { Router } from 'express'
import { requirePermission } from '../auth.js'
import { db } from '../db.js'
import { toJobDto, type JobRow } from '../types.js'

export const applicationsRouter = Router()

const APPLICATION_STATUSES = ['submitted', 'reviewing', 'interview', 'accepted', 'rejected']

function text(value: unknown, max = 200): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

/** Move uma candidatura entre as etapas do funil (recrutador/empresa). */
applicationsRouter.patch('/:id/status', requirePermission('manageStages'), (req, res) => {
  const staff = req.staff!
  const status = text(req.body?.status, 30)

  if (!APPLICATION_STATUSES.includes(status)) {
    res.status(400).json({ message: 'Etapa inválida.' })
    return
  }

  const application = db
    .prepare(
      `SELECT a.id FROM applications a
       JOIN jobs j ON j.id = a.job_id
       WHERE a.id = ? AND j.company_id = ?`,
    )
    .get(Number(req.params.id), staff.company.id) as { id: number } | undefined

  if (!application) {
    res.status(404).json({ message: 'Candidatura não encontrada.' })
    return
  }

  db.prepare('UPDATE applications SET status = ? WHERE id = ?').run(status, application.id)
  res.json({ message: 'Etapa atualizada.', status })
})

/** Candidaturas recebidas por uma vaga da empresa (funil). */
applicationsRouter.get('/job/:slug', requirePermission('viewCandidates'), (req, res) => {
  const staff = req.staff!
  const job = db.prepare('SELECT * FROM jobs WHERE slug = ?').get(req.params.slug) as
    | JobRow
    | undefined

  if (!job || job.company_id !== staff.company.id) {
    res.status(404).json({ message: 'Vaga não encontrada na sua empresa.' })
    return
  }

  const rows = db
    .prepare(
      `SELECT a.id, a.status, a.cover_note, a.created_at,
              u.id AS applicant_id, u.name AS applicant_name, u.headline, u.location, u.email, u.bio
       FROM applications a
       JOIN users u ON u.id = a.applicant_id
       WHERE a.job_id = ?
       ORDER BY a.created_at DESC, a.id DESC`,
    )
    .all(job.id) as Array<Record<string, string | number | null>>

  const byStatus: Record<string, number> = {}
  for (const status of APPLICATION_STATUSES) byStatus[status] = 0

  const applicants = rows.map((row) => {
    const status = String(row.status)
    byStatus[status] = (byStatus[status] ?? 0) + 1
    return {
      id: Number(row.id),
      status,
      coverNote: row.cover_note,
      createdAt: row.created_at,
      applicant: {
        id: Number(row.applicant_id),
        name: String(row.applicant_name),
        headline: row.headline,
        location: row.location,
        email: String(row.email),
        bio: row.bio,
      },
    }
  })

  res.json({ job: toJobDto(job), applicants, byStatus })
})
