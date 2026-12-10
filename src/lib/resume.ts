import { api } from './api'

export interface ResumeProfile {
  name: string
  headline: string | null
  location: string | null
  phone: string | null
  email: string
  website: string | null
  bio: string | null
}

export interface Experience {
  id: number
  company: string
  role: string
  location: string | null
  startDate: string | null
  endDate: string | null
  current: boolean
  description: string | null
  sortOrder: number
}

export interface Education {
  id: number
  institution: string
  degree: string
  field: string | null
  startDate: string | null
  endDate: string | null
  current: boolean
  description: string | null
  sortOrder: number
}

export interface Language {
  id: number
  language: string
  level: string
  sortOrder: number
}

export interface Project {
  id: number
  name: string
  role: string | null
  url: string | null
  startDate: string | null
  endDate: string | null
  description: string | null
  sortOrder: number
}

export interface Certification {
  id: number
  name: string
  issuer: string | null
  date: string | null
  credentialId: string | null
  url: string | null
  sortOrder: number
}

export interface Resume {
  slug: string | null
  profile: ResumeProfile
  skills: string[]
  experiences: Experience[]
  educations: Education[]
  languages: Language[]
  projects: Project[]
  certifications: Certification[]
}

export const emptyExperience: Partial<Experience> = {
  company: '',
  role: '',
  location: '',
  startDate: '',
  endDate: '',
  current: false,
  description: '',
}

export const emptyEducation: Partial<Education> = {
  institution: '',
  degree: '',
  field: '',
  startDate: '',
  endDate: '',
  current: false,
  description: '',
}

export const emptyLanguage: Partial<Language> = { language: '', level: 'Intermediário' }

export const emptyProject: Partial<Project> = {
  name: '',
  role: '',
  url: '',
  startDate: '',
  endDate: '',
  description: '',
}

export const emptyCertification: Partial<Certification> = {
  name: '',
  issuer: '',
  date: '',
  credentialId: '',
  url: '',
}

export function fetchResume(): Promise<{ resume: Resume }> {
  return api<{ resume: Resume }>('/resume')
}

export function saveResumeProfile(body: unknown): Promise<{ resume: Resume; message: string }> {
  return api<{ resume: Resume; message: string }>('/resume/profile', { method: 'PATCH', body })
}

export function createItem(path: string, body: unknown) {
  return api<{ item: Record<string, unknown> }>(`/resume/${path}`, { method: 'POST', body })
}

export function updateItem(path: string, id: number, body: unknown) {
  return api<{ item: Record<string, unknown> }>(`/resume/${path}/${id}`, {
    method: 'PATCH',
    body,
  })
}

export function moveItem(path: string, id: number, move: 'up' | 'down') {
  return api(`/resume/${path}/${id}`, { method: 'PATCH', body: { move } })
}

export function deleteItem(path: string, id: number) {
  return api(`/resume/${path}/${id}`, { method: 'DELETE' })
}

/** '2022-01' | '2022-01-15' → 'jan/2022' (ou texto já formatado). */
export function period(startDate?: string | null, endDate?: string | null, current?: boolean) {
  const format = (value?: string | null) => {
    if (!value) return ''
    const [year, month] = value.split('-')
    if (!month) return year
    const months = [
      'jan',
      'fev',
      'mar',
      'abr',
      'mai',
      'jun',
      'jul',
      'ago',
      'set',
      'out',
      'nov',
      'dez',
    ]
    const index = Number(month) - 1
    return `${months[index] ?? month}/${year}`
  }

  const start = format(startDate)
  const end = current ? 'atual' : format(endDate)
  if (start && end) return `${start} – ${end}`
  return start || end || ''
}
