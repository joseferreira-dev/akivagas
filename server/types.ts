export type Role = 'candidate' | 'recruiter' | 'company'

export type StaffRole = 'recruiter' | 'company'

export interface Permissions {
  postJobs: boolean
  manageStages: boolean
  viewCandidates: boolean
}

export const ALL_PERMISSIONS: Permissions = {
  postJobs: true,
  manageStages: true,
  viewCandidates: true,
}

export const NO_PERMISSIONS: Permissions = {
  postJobs: false,
  manageStages: false,
  viewCandidates: false,
}

export function parsePermissions(value: string | null | undefined): Permissions {
  if (!value) return { ...NO_PERMISSIONS }
  try {
    const parsed: unknown = JSON.parse(value)
    const source = (parsed ?? {}) as Partial<Permissions>
    return {
      postJobs: source.postJobs === true,
      manageStages: source.manageStages === true,
      viewCandidates: source.viewCandidates === true,
    }
  } catch {
    return { ...NO_PERMISSIONS }
  }
}

export function isStaffRole(role: Role | undefined): role is StaffRole {
  return role === 'recruiter' || role === 'company'
}

export interface SessionUser {
  id: number
  name: string
  email: string
  role: Role
  companyId?: number | null
}

export interface PublicUser extends SessionUser {
  headline: string | null
  location: string | null
  phone: string | null
  bio: string | null
  skills: string[]
  companyName: string | null
  permissions: Permissions | null
}

export interface JobRow {
  id: number
  title: string
  slug: string
  company_name: string
  company_id: number | null
  posted_by: number | null
  location: string
  work_mode: 'on-site' | 'hybrid' | 'remote'
  employment_type: 'full-time' | 'part-time' | 'contract' | 'internship'
  experience_level: 'entry' | 'mid' | 'senior' | 'lead'
  salary_min: number | null
  salary_max: number | null
  description: string
  requirements: string
  benefits: string
  stages: string
  status: 'active' | 'paused' | 'closed'
  created_at: string
}

export interface CompanyRow {
  id: number
  name: string
  slug: string
  owner_id: number | null
  invite_code: string | null
  industry: string | null
  location: string | null
  website: string | null
  description: string | null
}

export interface ApplicationRow {
  id: number
  job_id: number
  applicant_id: number
  status: 'submitted' | 'reviewing' | 'interview' | 'accepted' | 'rejected'
  cover_note: string | null
  created_at: string
}

export interface ListItem {
  id: number
  item: string
}

/** Uma etapa do processo seletivo da vaga. */
export interface Stage {
  id: number
  title: string
  description: string
}

export interface JobDto {
  id: number
  title: string
  slug: string
  companyName: string
  companyId: number | null
  postedBy: number | null
  location: string
  workMode: JobRow['work_mode']
  employmentType: JobRow['employment_type']
  experienceLevel: JobRow['experience_level']
  salaryMin: number | null
  salaryMax: number | null
  description: string
  requirements: ListItem[]
  benefits: ListItem[]
  stages: Stage[]
  status: JobRow['status']
  createdAt: string
}

export function parseList(value: string): ListItem[] {
  try {
    const parsed: unknown = JSON.parse(value)
    if (!Array.isArray(parsed)) return []
    return parsed
      .map((entry, index) =>
        typeof entry === 'string'
          ? { id: index + 1, item: entry }
          : { id: index + 1, item: String((entry as { item?: string }).item ?? '') },
      )
      .filter((entry) => entry.item.trim().length > 0)
  } catch {
    return []
  }
}

/** Converte o JSON das etapas em lista com id posicional. */
export function parseStages(value: string): Stage[] {
  try {
    const parsed: unknown = JSON.parse(value || '[]')
    if (!Array.isArray(parsed)) return []
    return parsed
      .map((entry, index) => {
        const source = (entry ?? {}) as { title?: unknown; description?: unknown }
        return {
          id: index + 1,
          title: typeof source.title === 'string' ? source.title.trim() : '',
          description: typeof source.description === 'string' ? source.description.trim() : '',
        }
      })
      .filter((stage) => stage.title.length > 0)
  } catch {
    return []
  }
}

export function toJobDto(row: JobRow): JobDto {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    companyName: row.company_name,
    companyId: row.company_id,
    postedBy: row.posted_by,
    location: row.location,
    workMode: row.work_mode,
    employmentType: row.employment_type,
    experienceLevel: row.experience_level,
    salaryMin: row.salary_min,
    salaryMax: row.salary_max,
    description: row.description,
    requirements: parseList(row.requirements),
    benefits: parseList(row.benefits),
    stages: parseStages(row.stages),
    status: row.status,
    createdAt: row.created_at,
  }
}

export function toCompanyDto(row: CompanyRow) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    industry: row.industry,
    location: row.location,
    website: row.website,
    description: row.description,
  }
}
