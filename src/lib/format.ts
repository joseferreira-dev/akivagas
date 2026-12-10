import type { Job } from './types'

const employmentLabels: Record<Job['employmentType'], string> = {
  'full-time': 'Tempo integral',
  'part-time': 'Meio período',
  contract: 'Contrato',
  internship: 'Estágio',
}

const workModeLabels: Record<Job['workMode'], string> = {
  'on-site': 'Presencial',
  hybrid: 'Híbrido',
  remote: 'Remoto',
}

const experienceLabels: Record<Job['experienceLevel'], string> = {
  entry: 'Júnior',
  mid: 'Pleno',
  senior: 'Sênior',
  lead: 'Liderança',
}

const statusLabels: Record<Job['status'], string> = {
  active: 'Ativa',
  paused: 'Pausada',
  closed: 'Encerrada',
}

export const employmentLabel = (value: Job['employmentType']) => employmentLabels[value]
export const workModeLabel = (value: Job['workMode']) => workModeLabels[value]
export const experienceLabel = (value: Job['experienceLevel']) => experienceLabels[value]
export const statusLabel = (value: Job['status']) => statusLabels[value]

export const applicationStatusLabel: Record<string, string> = {
  submitted: 'Enviada',
  reviewing: 'Em análise',
  interview: 'Entrevista',
  accepted: 'Aprovada',
  rejected: 'Não selecionado',
}

/** Rótulo de uma etapa do funil de candidaturas. */
export function stageLabel(value: string) {
  return applicationStatusLabel[value] ?? value
}

function compact(value: number) {
  if (value >= 1000) {
    const thousands = value / 1000
    const rounded = Number.isInteger(thousands) ? thousands : thousands.toFixed(1)
    return `R$ ${rounded}k`
  }
  return `R$ ${value}`
}

export function salaryLabel(job: Pick<Job, 'salaryMin' | 'salaryMax'>) {
  if (!job.salaryMin && !job.salaryMax) return 'Salário a combinar'
  if (job.salaryMin && job.salaryMax) {
    return `${compact(job.salaryMin)} – ${compact(job.salaryMax)} / mês`
  }
  return `${compact(job.salaryMin ?? job.salaryMax ?? 0)} / mês`
}

export function formatDate(value: string) {
  const date = new Date(value.includes('T') ? value : `${value.replace(' ', 'T')}Z`)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('pt-BR', { month: 'short', day: 'numeric' })
}

export const companyColors = ['#005ddc', '#009e78', '#6e4ad8', '#ef6c35', '#222222']

export function colorFor(index: number) {
  return companyColors[index % companyColors.length]
}
