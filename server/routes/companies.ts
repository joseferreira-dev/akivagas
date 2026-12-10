import { Router, type Request } from 'express'
import { requireAuth, requireRole } from '../auth.js'
import { db } from '../db.js'
import { toJobDto, type CompanyRow, type JobRow } from '../types.js'

export const companiesRouter = Router()

function text(value: unknown, max = 4000): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function parseList<T>(value: unknown, max = 30): T[] {
  if (!Array.isArray(value)) return []
  return value.slice(0, max) as T[]
}

interface CompanyPageRow extends CompanyRow {
  about: string | null
  mission: string | null
  benefits: string | null
  highlights: string | null
  social: string | null
  page_published: number
}

function json<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback
  try {
    const parsed: unknown = JSON.parse(value)
    return (parsed ?? fallback) as T
  } catch {
    return fallback
  }
}

function toPageDto(row: CompanyPageRow) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    industry: row.industry,
    location: row.location,
    website: row.website,
    description: row.description,
    about: row.about,
    mission: row.mission,
    benefits: json<string[]>(row.benefits, []),
    highlights: json<Array<{ value: string; label: string }>>(row.highlights, []),
    social: json<Array<{ network: string; url: string }>>(row.social, []),
    published: row.page_published === 1,
  }
}

function findPageRow(slug: string) {
  return db.prepare('SELECT * FROM companies WHERE slug = ?').get(slug) as
    | CompanyPageRow
    | undefined
}

function isOwner(req: Request, company: CompanyPageRow) {
  return Boolean(req.user && req.user.role === 'company' && req.user.companyId === company.id)
}

// ------------------------------------------------- diretório de empresas

companiesRouter.get('/', (_req, res) => {
  const rows = db
    .prepare('SELECT * FROM companies WHERE page_published = 1 ORDER BY name ASC LIMIT 60')
    .all() as CompanyPageRow[]

  const counts = new Map(
    (
      db
        .prepare(
          "SELECT company_id, COUNT(*) AS count FROM jobs WHERE status = 'active' AND company_id IS NOT NULL GROUP BY company_id",
        )
        .all() as Array<{ company_id: number; count: number }>
    ).map((row) => [row.company_id, row.count]),
  )

  res.json({
    companies: rows.map((row) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      industry: row.industry,
      location: row.location,
      website: row.website,
      description: row.description,
      openJobs: counts.get(row.id) ?? 0,
    })),
  })
})

// ------------------------------------------------- página pública da empresa

companiesRouter.get('/page/:slug', (req, res) => {
  const company = findPageRow(text(req.params.slug, 120))
  if (!company) {
    res.status(404).json({ message: 'Empresa não encontrada.' })
    return
  }

  const owner = isOwner(req, company)
  if (!company.page_published && !owner) {
    res.status(404).json({ message: 'Esta página ainda não foi publicada.' })
    return
  }

  const jobs = db
    .prepare(
      "SELECT * FROM jobs WHERE company_id = ? AND status = 'active' ORDER BY created_at DESC LIMIT 24",
    )
    .all(company.id) as JobRow[]

  res.json({
    company: toPageDto(company),
    jobs: jobs.map(toJobDto),
    canEdit: owner,
  })
})

// ------------------------------------------------- perfil (somente a conta Empresa)

companiesRouter.get('/profile', requireAuth, requireRole('company'), (req, res) => {
  const company = findCompanyOf(req.user!.companyId)
  if (!company) {
    res.status(404).json({ message: 'Empresa não encontrada para este usuário.' })
    return
  }
  res.json({ company: toPageDto(company) })
})

companiesRouter.patch('/profile', requireAuth, requireRole('company'), (req, res) => {
  const company = findCompanyOf(req.user!.companyId)
  if (!company) {
    res.status(404).json({ message: 'Empresa não encontrada para este usuário.' })
    return
  }

  const body = (req.body ?? {}) as Record<string, unknown>
  const assignments: string[] = []
  const params: unknown[] = []
  const fieldErrors: Record<string, string> = {}

  const push = (column: string, value: unknown) => {
    assignments.push(`${column} = ?`)
    params.push(value)
  }

  if ('name' in body) {
    const name = text(body.name, 120)
    if (!name) fieldErrors.name = 'Informe o nome da empresa.'
    else {
      const taken = db
        .prepare('SELECT id FROM companies WHERE name = ? COLLATE NOCASE AND id != ?')
        .get(name, company.id) as { id: number } | undefined
      if (taken) fieldErrors.name = 'Já existe uma empresa com este nome.'
      else push('name', name)
    }
  }
  if ('industry' in body) push('industry', text(body.industry, 120) || null)
  if ('location' in body) push('location', text(body.location, 120) || null)
  if ('website' in body) push('website', text(body.website, 200) || null)
  if ('description' in body) push('description', text(body.description, 400) || null)
  if ('about' in body) push('about', text(body.about, 4000) || null)
  if ('mission' in body) push('mission', text(body.mission, 2000) || null)
  if ('benefits' in body)
    push(
      'benefits',
      JSON.stringify(
        parseList<string>(body.benefits)
          .map((item) => text(item, 160))
          .filter(Boolean),
      ),
    )
  if ('highlights' in body)
    push(
      'highlights',
      JSON.stringify(
        parseList<{ value?: unknown; label?: unknown }>(body.highlights)
          .map((item) => ({
            value: text(item?.value, 40),
            label: text(item?.label, 80),
          }))
          .filter((item) => item.value || item.label),
      ),
    )
  if ('social' in body)
    push(
      'social',
      JSON.stringify(
        parseList<{ network?: unknown; url?: unknown }>(body.social)
          .map((item) => ({
            network: text(item?.network, 40),
            url: text(item?.url, 300),
          }))
          .filter((item) => item.network || item.url),
      ),
    )
  if ('pagePublished' in body) push('page_published', body.pagePublished ? 1 : 0)

  if (Object.keys(fieldErrors).length) {
    res.status(400).json({ message: 'Confira os campos destacados.', fieldErrors })
    return
  }

  if (assignments.length) {
    db.prepare(`UPDATE companies SET ${assignments.join(', ')} WHERE id = ?`).run(
      ...params,
      company.id,
    )

    // O nome da empresa é o mesmo usado nas vagas: mantém tudo consistente.
    const updated = findCompanyOf(req.user!.companyId)!
    if (assignments.includes('name = ?')) {
      db.prepare('UPDATE jobs SET company_name = ? WHERE company_id = ?').run(
        updated.name,
        company.id,
      )
    }
  }

  const final = findCompanyOf(req.user!.companyId)!
  res.json({
    company: toPageDto(final),
    message: body.pagePublished === true ? 'Página publicada.' : 'Alterações salvas.',
  })
})

function findCompanyOf(companyId: number | null | undefined) {
  if (!companyId) return undefined
  return db.prepare('SELECT * FROM companies WHERE id = ?').get(companyId) as
    | CompanyPageRow
    | undefined
}
