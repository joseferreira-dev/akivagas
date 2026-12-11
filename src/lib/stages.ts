import type { Application, JobStage } from './types'

type Status = Application['status']

/**
 * Em que etapa do processo uma candidatura está, segundo o status do funil.
 * `null` quando não há etapa correspondente (ex.: candidatura rejeitada).
 */
export function stageIndexForStatus(status: Status, stages: JobStage[]): number | null {
  const total = stages.length
  if (!total) return null

  switch (status) {
    case 'submitted':
      return 0
    case 'reviewing':
      return Math.min(1, total - 1)
    case 'interview': {
      const found = stages.findIndex((stage) =>
        /entrevista|interview|conversa|t[eé]cnica/i.test(stage.title),
      )
      return found >= 0 ? found : Math.min(2, total - 1)
    }
    case 'accepted':
      return total - 1
    case 'rejected':
      return null
  }
}

export function stageState(
  index: number,
  current: number | null,
  rejected: boolean,
): 'done' | 'current' | 'pending' | 'rejected' {
  if (rejected) return 'rejected'
  if (current === null) return 'pending'
  if (index < current) return 'done'
  if (index === current) return 'current'
  return 'pending'
}
