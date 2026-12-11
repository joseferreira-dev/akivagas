import { randomBytes } from 'node:crypto'
import { Router } from 'express'
import { findUserById, requireAuth, requireRole } from '../auth.js'
import { db } from '../db.js'

export const resumeRouter = Router()

// ---------------------------------------------------------------- helpers

interface FieldSpec {
  /** Nome usado na API (camelCase). */
  api: string
  /** Coluna no banco. */
  column: string
  required?: boolean
  boolean?: boolean
}

function text(value: unknown, max = 2000): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function toApi(row: Record<string, unknown>) {
  const out: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(row)) {
    if (key === 'is_current') out.current = Boolean(value)
    else if (key === 'sort_order') out.sortOrder = value
    else if (key === 'field_of_study') out.field = value
    else if (key === 'credential_id') out.credentialId = value
    else if (key === 'user_id') continue
    else out[key.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase())] = value
  }
  return out
}

/** Router CRUD genérico para as listas do currículo. */
function itemRouter(table: string, fields: FieldSpec[]) {
  const router = Router()

  const ordered = (userId: number) =>
    db
      .prepare(`SELECT * FROM ${table} WHERE user_id = ? ORDER BY sort_order ASC, id ASC`)
      .all(userId) as Array<Record<string, unknown>>

  /** Reordena a lista do usuário a partir do 1, para nunca haver empate. */
  function normalize(userId: number) {
    const update = db.prepare(`UPDATE ${table} SET sort_order = ? WHERE id = ?`)
    ordered(userId).forEach((row, index) => update.run(index + 1, row.id))
  }

  function ownItem(id: number, userId: number) {
    return db
      .prepare(`SELECT * FROM ${table} WHERE id = ? AND user_id = ?`)
      .get(id, userId) as Record<string, unknown> | undefined
  }

  router.get('/', (req, res) => {
    res.json({ items: ordered(req.user!.id).map(toApi) })
  })

  router.post('/', (req, res) => {
    const values: Record<string, unknown> = {}
    const fieldErrors: Record<string, string> = {}

    for (const field of fields) {
      const raw = req.body?.[field.api]
      if (field.boolean) {
        values[field.column] = raw === true || raw === 'true' ? 1 : 0
        continue
      }
      const value = text(raw, field.api === 'description' ? 3000 : 300)
      if (field.required && !value) {
        fieldErrors[field.api] = 'Campo obrigatório.'
      }
      values[field.column] = value || null
    }

    if (Object.keys(fieldErrors).length) {
      res.status(400).json({ message: 'Confira os campos destacados.', fieldErrors })
      return
    }

    const columns = Object.keys(values)
    const info = db
      .prepare(
        `INSERT INTO ${table} (user_id, ${columns.join(', ')}, sort_order)
         VALUES (?, ${columns.map(() => '?').join(', ')}, 0)`,
      )
      .run(req.user!.id, ...columns.map((column) => values[column]))

    normalize(req.user!.id)
    const created = ownItem(Number(info.lastInsertRowid), req.user!.id)!
    res.status(201).json({ item: toApi(created) })
  })

  router.patch('/:id', (req, res) => {
    const userId = req.user!.id
    const item = ownItem(Number(req.params.id), userId)
    if (!item) {
      res.status(404).json({ message: 'Item não encontrado.' })
      return
    }

    // mover para cima/baixo na lista
    const move = text(req.body?.move, 10)
    if (move === 'up' || move === 'down') {
      const list = ordered(userId)
      const index = list.findIndex((row) => row.id === item.id)
      const target = index + (move === 'up' ? -1 : 1)
      if (target >= 0 && target < list.length) {
        const ids = list.map((row) => row.id)
        const [moved] = ids.splice(index, 1)
        ids.splice(target, 0, moved)
        const update = db.prepare(`UPDATE ${table} SET sort_order = ? WHERE id = ?`)
        ids.forEach((id, position) => update.run(position + 1, id))
      }
      res.json({ items: ordered(userId).map(toApi) })
      return
    }

    const assignments: string[] = []
    const params: unknown[] = []
    const fieldErrors: Record<string, string> = {}

    for (const field of fields) {
      if (!(field.api in (req.body ?? {}))) continue
      if (field.boolean) {
        assignments.push(`${field.column} = ?`)
        params.push(req.body[field.api] === true || req.body[field.api] === 'true' ? 1 : 0)
        continue
      }
      const value = text(req.body[field.api], field.api === 'description' ? 3000 : 300)
      if (field.required && !value) {
        fieldErrors[field.api] = 'Campo obrigatório.'
        continue
      }
      assignments.push(`${field.column} = ?`)
      params.push(value || null)
    }

    if (Object.keys(fieldErrors).length) {
      res.status(400).json({ message: 'Confira os campos destacados.', fieldErrors })
      return
    }

    if (assignments.length) {
      db.prepare(`UPDATE ${table} SET ${assignments.join(', ')} WHERE id = ?`).run(
        ...params,
        item.id,
      )
    }

    const updated = ownItem(item.id as number, userId)!
    res.json({ item: toApi(updated) })
  })

  router.delete('/:id', (req, res) => {
    const userId = req.user!.id
    const item = ownItem(Number(req.params.id), userId)
    if (!item) {
      res.status(404).json({ message: 'Item não encontrado.' })
      return
    }
    db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(item.id)
    normalize(userId)
    res.json({ message: 'Item removido.' })
  })

  return router
}

// ---------------------------------------------------------------- público

function slugify(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function ensureResumeSlug(userId: number): string {
  const user = findUserById(userId) as
    | (Record<string, unknown> & { id: number; resume_slug?: string | null; name: string })
    | undefined
  if (!user) throw new Error('Usuário não encontrado.')
  if (user.resume_slug) return user.resume_slug

  let slug = ''
  while (!slug) {
    const candidate = `${slugify(String(user.name)) || 'candidato'}-${randomBytes(3).toString('hex')}`
    const taken = db.prepare('SELECT 1 FROM users WHERE resume_slug = ?').get(candidate)
    if (!taken) slug = candidate
  }
  db.prepare('UPDATE users SET resume_slug = ? WHERE id = ?').run(slug, userId)
  return slug
}

resumeRouter.get('/public/:slug', (req, res) => {
  const user = db
    .prepare(
      `SELECT id, name, email, headline, location, phone, bio, website, skills, resume_slug
       FROM users WHERE resume_slug = ?`,
    )
    .get(text(req.params.slug, 120)) as Record<string, unknown> | undefined

  if (!user) {
    res.status(404).json({ message: 'Currículo não encontrado.' })
    return
  }

  res.json({ resume: buildResume(Number(user.id), user) })
})

function buildResume(userId: number, user: Record<string, unknown>) {
  const list = (table: string) =>
    (db
      .prepare(`SELECT * FROM ${table} WHERE user_id = ? ORDER BY sort_order ASC, id ASC`)
      .all(userId) as Array<Record<string, unknown>>).map(toApi)

  let skills: string[] = []
  try {
    const parsed: unknown = JSON.parse(String(user.skills ?? '[]'))
    if (Array.isArray(parsed)) skills = parsed.map(String)
  } catch {
    skills = []
  }

  return {
    slug: user.resume_slug ?? null,
    profile: {
      name: user.name,
      headline: user.headline ?? null,
      location: user.location ?? null,
      phone: user.phone ?? null,
      email: user.email,
      website: user.website ?? null,
      bio: user.bio ?? null,
    },
    skills,
    experiences: list('resume_experiences'),
    educations: list('resume_educations'),
    languages: list('resume_languages'),
    projects: list('resume_projects'),
    certifications: list('resume_certifications'),
  }
}

// ---------------------------------------------------------------- dono

// Candidatos e recrutadores podem montar currículo (um recrutador também é candidato).
resumeRouter.use(requireAuth, requireRole('candidate', 'recruiter'))

resumeRouter.get('/', (req, res) => {
  const userId = req.user!.id
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as
    | Record<string, unknown>
    | undefined
  if (!user) {
    res.status(404).json({ message: 'Usuário não encontrado.' })
    return
  }

  const slug = ensureResumeSlug(userId)
  res.json({ resume: buildResume(userId, { ...user, resume_slug: slug }) })
})

resumeRouter.patch('/profile', (req, res) => {
  const userId = req.user!.id
  const current = findUserById(userId)
  if (!current) {
    res.status(404).json({ message: 'Usuário não encontrado.' })
    return
  }

  const body = (req.body ?? {}) as Record<string, unknown>
  const assignments: string[] = []
  const params: unknown[] = []
  const fieldErrors: Record<string, string> = {}

  // Só altera os campos realmente enviados (um PATCH parcial não apaga o resto).
  if ('name' in body) {
    const name = text(body.name, 120)
    if (!name) fieldErrors.name = 'Informe o seu nome.'
    else {
      assignments.push('name = ?')
      params.push(name)
    }
  }
  if ('headline' in body) {
    assignments.push('headline = ?')
    params.push(text(body.headline, 160) || null)
  }
  if ('location' in body) {
    assignments.push('location = ?')
    params.push(text(body.location, 120) || null)
  }
  if ('phone' in body) {
    assignments.push('phone = ?')
    params.push(text(body.phone, 40) || null)
  }
  if ('website' in body) {
    assignments.push('website = ?')
    params.push(text(body.website, 200) || null)
  }
  if ('bio' in body) {
    assignments.push('bio = ?')
    params.push(text(body.bio, 3000) || null)
  }
  if ('skills' in body) {
    const list = Array.isArray(body.skills)
      ? (body.skills as unknown[])
          .map((item) => text(item, 60))
          .filter(Boolean)
          .slice(0, 40)
      : []
    assignments.push('skills = ?')
    params.push(JSON.stringify(list))
  }

  if (Object.keys(fieldErrors).length) {
    res.status(400).json({ message: 'Confira os campos destacados.', fieldErrors })
    return
  }

  if (assignments.length) {
    db.prepare(`UPDATE users SET ${assignments.join(', ')} WHERE id = ?`).run(...params, userId)
  }

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as Record<string, unknown>
  res.json({ resume: buildResume(userId, user), message: 'Currículo atualizado.' })
})

resumeRouter.use(
  '/experiences',
  itemRouter('resume_experiences', [
    { api: 'company', column: 'company', required: true },
    { api: 'role', column: 'role', required: true },
    { api: 'location', column: 'location' },
    { api: 'startDate', column: 'start_date' },
    { api: 'endDate', column: 'end_date' },
    { api: 'current', column: 'is_current', boolean: true },
    { api: 'description', column: 'description' },
  ]),
)

resumeRouter.use(
  '/educations',
  itemRouter('resume_educations', [
    { api: 'institution', column: 'institution', required: true },
    { api: 'degree', column: 'degree', required: true },
    { api: 'field', column: 'field_of_study' },
    { api: 'startDate', column: 'start_date' },
    { api: 'endDate', column: 'end_date' },
    { api: 'current', column: 'is_current', boolean: true },
    { api: 'description', column: 'description' },
  ]),
)

resumeRouter.use(
  '/languages',
  itemRouter('resume_languages', [
    { api: 'language', column: 'language', required: true },
    { api: 'level', column: 'level', required: true },
  ]),
)

resumeRouter.use(
  '/projects',
  itemRouter('resume_projects', [
    { api: 'name', column: 'name', required: true },
    { api: 'role', column: 'role' },
    { api: 'url', column: 'url' },
    { api: 'startDate', column: 'start_date' },
    { api: 'endDate', column: 'end_date' },
    { api: 'description', column: 'description' },
  ]),
)

resumeRouter.use(
  '/certifications',
  itemRouter('resume_certifications', [
    { api: 'name', column: 'name', required: true },
    { api: 'issuer', column: 'issuer' },
    { api: 'date', column: 'date' },
    { api: 'credentialId', column: 'credential_id' },
    { api: 'url', column: 'url' },
  ]),
)
