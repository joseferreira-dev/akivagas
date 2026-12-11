import { stageIndexForStatus, stageState } from '../lib/stages'
import type { Application, JobStage } from '../lib/types'

interface Props {
  stages: JobStage[]
  status: Application['status']
  /** 'full' mostra os títulos; 'compact' mostra só a numeração + etapa atual. */
  variant?: 'full' | 'compact'
}

const stateClasses: Record<string, string> = {
  done: 'bg-[#005ddc] text-white',
  current: 'bg-[#005ddc] text-white ring-4 ring-[#cfe3ff]',
  pending: 'bg-[#f4f4f4] text-[#a5a5a5]',
  rejected: 'bg-[#f4f4f4] text-[#a5a5a5]',
}

/** Etapas do processo seletivo com a posição da candidatura marcada. */
export default function StageProgress({ stages, status, variant = 'full' }: Props) {
  if (!stages.length) return null

  const current = stageIndexForStatus(status, stages)
  const rejected = status === 'rejected'
  const label = rejected ? 'Não selecionado' : (stages[current ?? 0]?.title ?? '')

  return (
    <div className="mt-3">
      <ol className="flex flex-wrap items-center gap-y-2">
        {stages.map((stage, index) => {
          const state = stageState(index, current, rejected)
          return (
            <li className="flex items-center" key={stage.id}>
              <span
                className={`grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-semibold ${stateClasses[state]}`}
                title={stage.title}
              >
                {state === 'done' ? '✓' : index + 1}
              </span>
              {variant === 'full' && (
                <span
                  className={`ml-2 text-xs ${
                    state === 'pending' || state === 'rejected'
                      ? 'text-[#a5a5a5]'
                      : 'font-medium text-[#515151]'
                  }`}
                >
                  {stage.title}
                </span>
              )}
              {index < stages.length - 1 && (
                <span
                  className={`mx-2 h-px w-4 ${
                    !rejected && current !== null && index < current
                      ? 'bg-[#005ddc]'
                      : 'bg-[#ededed]'
                  }`}
                />
              )}
            </li>
          )
        })}
      </ol>

      <p className="mt-2 text-xs">
        <span className="text-[#757575]">
          {rejected ? 'Resultado:' : 'Etapa atual:'}
        </span>{' '}
        <span className={rejected ? 'font-medium text-[#dc0000]' : 'font-medium text-[#005ddc]'}>
          {label}
        </span>
      </p>
    </div>
  )
}
