import { IconButton, inputClass, textareaClass } from './resume/ui'

export interface StageDraft {
  id: number
  title: string
  description: string
}

interface Props {
  stages: StageDraft[]
  onChange: (next: StageDraft[]) => void
  error?: string
  compact?: boolean
}

/**
 * Editor das etapas do processo seletivo (título + descrição),
 * usado na publicação e na edição da vaga.
 */
export default function StageEditor({ stages, onChange, error, compact }: Props) {
  function update(index: number, patch: Partial<StageDraft>) {
    onChange(stages.map((stage, i) => (i === index ? { ...stage, ...patch } : stage)))
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction
    if (target < 0 || target >= stages.length) return
    const next = [...stages]
    const [moved] = next.splice(index, 1)
    next.splice(target, 0, moved)
    onChange(next)
  }

  function remove(index: number) {
    onChange(stages.filter((_, i) => i !== index))
  }

  function add() {
    onChange([...stages, { id: Date.now(), title: '', description: '' }])
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-medium text-[#515151]">
          Etapas do processo seletivo ({stages.length})
        </span>
        <button
          className="cursor-pointer rounded-lg border border-[#005ddc] px-3 py-1.5 text-xs font-medium text-[#005ddc] transition hover:bg-[#eff5ff]"
          onClick={add}
          type="button"
        >
          + Adicionar etapa
        </button>
      </div>

      {stages.length ? (
        <ol className="mt-3 space-y-3">
          {stages.map((stage, index) => (
            <li
              className="rounded-lg border border-[#ededed] bg-[#f9f9f9] p-3"
              key={stage.id}
            >
              <div className="flex items-start gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#005ddc] text-xs font-semibold text-white">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1 space-y-2">
                  <input
                    className={`${inputClass} h-10 bg-white`}
                    onChange={(event) => update(index, { title: event.target.value })}
                    placeholder="Ex.: Entrevista técnica"
                    value={stage.title}
                  />
                  {!compact && (
                    <textarea
                      className={`${textareaClass} min-h-16 bg-white`}
                      onChange={(event) => update(index, { description: event.target.value })}
                      placeholder="Descrição opcional desta etapa"
                      value={stage.description}
                    />
                  )}
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <IconButton
                    disabled={index === 0}
                    label="Mover para cima"
                    onClick={() => move(index, -1)}
                  >
                    ↑
                  </IconButton>
                  <IconButton
                    disabled={index === stages.length - 1}
                    label="Mover para baixo"
                    onClick={() => move(index, 1)}
                  >
                    ↓
                  </IconButton>
                  <IconButton label="Remover etapa" onClick={() => remove(index)}>
                    ✕
                  </IconButton>
                </div>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 rounded-lg border border-dashed border-[#cbcbcb] p-4 text-center text-xs text-[#757575]">
          Nenhuma etapa adicionada — a vaga será publicada sem o processo seletivo detalhado.
        </p>
      )}

      {error && <p className="mt-2 text-xs text-[#dc0000]">{error}</p>}
    </div>
  )
}
