export type Role = 'candidate' | 'recruiter' | 'company'

export type StaffRole = 'recruiter' | 'company'

export interface Permissions {
  postJobs: boolean
  manageStages: boolean
  viewCandidates: boolean
}

export interface User {
  id: number
  name: string
  email: string
  role: Role
  headline: string | null
  location: string | null
  phone: string | null
  bio: string | null
  skills: string[]
  companyId: number | null
  companyName: string | null
  permissions: Permissions | null
}

export interface ListItem {
  id: number
  item: string
}

/** Uma etapa do processo seletivo da vaga. */
export interface JobStage {
  id: number
  title: string
  description: string
}

export interface Job {
  id: number
  title: string
  slug: string
  companyName: string
  companyId: number | null
  postedBy: number | null
  location: string
  workMode: 'on-site' | 'hybrid' | 'remote'
  employmentType: 'full-time' | 'part-time' | 'contract' | 'internship'
  experienceLevel: 'entry' | 'mid' | 'senior' | 'lead'
  salaryMin: number | null
  salaryMax: number | null
  description: string
  requirements: ListItem[]
  benefits: ListItem[]
  stages: JobStage[]
  status: 'active' | 'paused' | 'closed'
  createdAt: string
}

export interface Company {
  id: number
  name: string
  slug: string
  industry: string | null
  location: string | null
  website: string | null
  description: string | null
  openJobs?: number
}

export interface CompanyHighlight {
  value: string
  label: string
}

export interface CompanySocial {
  network: string
  url: string
}

export interface CompanyPage {
  id: number
  name: string
  slug: string
  industry: string | null
  location: string | null
  website: string | null
  description: string | null
  about: string | null
  mission: string | null
  benefits: string[]
  highlights: CompanyHighlight[]
  social: CompanySocial[]
  published: boolean
}

export interface CompanyPageResponse {
  company: CompanyPage
  jobs: Job[]
  canEdit: boolean
}

export interface Application {
  id: number
  status: 'submitted' | 'reviewing' | 'interview' | 'accepted' | 'rejected'
  createdAt: string
  job: {
    id: number
    title: string
    companyName: string | null
    slug?: string | null
    stages?: JobStage[]
  } | null
}

export type ApplicationStatus = Application['status']

export interface Applicant {
  id: number
  status: ApplicationStatus
  coverNote: string | null
  createdAt: string
  applicant: {
    id: number
    name: string
    headline: string | null
    location: string | null
    email: string
    bio: string | null
  }
}

export interface StaffJob extends Job {
  applicants: number
}

export interface StaffOverview {
  company: {
    id: number
    name: string
    industry: string | null
    location: string | null
    inviteCode: string | null
  }
  permissions: Permissions
  canManageTeam: boolean
  stats: {
    jobs: number
    active: number
    closed: number
    applicants: number
    recruiters: number
  }
  jobs: StaffJob[]
}

export interface TeamMember {
  id: number
  name: string
  email: string
  headline: string | null
  permissions: Permissions
  createdAt: string
}

export interface TeamData {
  company: { id: number; name: string; inviteCode: string | null }
  recruiters: TeamMember[]
}
