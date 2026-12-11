import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, type FormState } from '../lib/api'
import { ApiError } from '../lib/auth'
import type { Job } from '../lib/types'
import StageEditor from './StageEditor'
import type { StageDraft } from './StageEditor'

const inputClass =
  'h-12 w-full rounded-lg border border-[#cbcbcb] px-4 outline-none focus:border-[#005ddc]'

interface Props {
  /** Quando informada, o formulário passa a editar a vaga existente. */
  job?: Job
}

export default function PostJobForm({ job }: Props) {
  const navigate = useNavigate()
  const editing = Boolean(job)
  const [state, setState] = useState<FormState>({ ok: false, message: '' })
  const [pending, setPending] = useState(false)
  const [stages, setStages] = useState<StageDraft[]>(
    job
      ? job.stages.map((stage) => ({
          id: stage.id,
          title: stage.title,
          description: stage.description,
        }))
      : [],
  )

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form).entries())
    const body = {
      ...data,
      stages: stages
        .filter((stage) => stage.title.trim())
        .map((stage) => ({ title: stage.title.trim(), description: stage.description.trim() })),
    }

    setPending(true)
    setState({ ok: false, message: '' })
    try {
      const response = await api<{ message: string; job: { slug: string } }>(
        editing ? `/jobs/${job!.slug}` : '/jobs',
        { method: editing ? 'PATCH' : 'POST', body },
      )
      setState({ ok: true, message: response.message })
      if (!editing) form.reset()
      window.setTimeout(() => navigate(`/dashboard/job/${response.job.slug}`), 700)
    } catch (error) {
      const err = error as ApiError
      setState({ ok: false, message: err.message, fieldErrors: err.fieldErrors })
    } finally {
      setPending(false)
    }
  }

  const error = (field: string) =>
    state.fieldErrors?.[field] ? (
      <span className="mt-1 block text-xs text-[#dc0000]">{state.fieldErrors[field]}</span>
    ) : null

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <label>
          <span className="mb-2 block text-sm font-medium">Título da vaga</span>
          <input
            className={inputClass}
            defaultValue={job?.title ?? ''}
            name="title"
            placeholder="Designer UI/UX"
          />
          {error('title')}
        </label>
        <label>
          <span className="mb-2 block text-sm font-medium">Localização</span>
          <input
            className={inputClass}
            defaultValue={job?.location ?? ''}
            name="location"
            placeholder="São Paulo, SP"
          />
          {error('location')}
        </label>
        <label>
          <span className="mb-2 block text-sm font-medium">Modelo de trabalho</span>
          <select
            className={inputClass}
            defaultValue={job?.workMode ?? 'hybrid'}
            name="workMode"
          >
            <option value="on-site">Presencial</option>
            <option value="hybrid">Híbrido</option>
            <option value="remote">Remoto</option>
          </select>
          {error('workMode')}
        </label>
        <label>
          <span className="mb-2 block text-sm font-medium">Tipo de contratação</span>
          <select
            className={inputClass}
            defaultValue={job?.employmentType ?? 'full-time'}
            name="employmentType"
          >
            <option value="full-time">Tempo integral</option>
            <option value="part-time">Meio período</option>
            <option value="contract">Contrato</option>
            <option value="internship">Estágio</option>
          </select>
          {error('employmentType')}
        </label>
        <label>
          <span className="mb-2 block text-sm font-medium">Nível de experiência</span>
          <select
            className={inputClass}
            defaultValue={job?.experienceLevel ?? 'mid'}
            name="experienceLevel"
          >
            <option value="entry">Júnior</option>
            <option value="mid">Pleno</option>
            <option value="senior">Sênior</option>
            <option value="lead">Liderança</option>
          </select>
          {error('experienceLevel')}
        </label>
        <label>
          <span className="mb-2 block text-sm font-medium">Salário mínimo (R$)</span>
          <input
            className={inputClass}
            defaultValue={job?.salaryMin ?? ''}
            min="0"
            name="salaryMin"
            type="number"
          />
        </label>
        <label>
          <span className="mb-2 block text-sm font-medium">Salário máximo (R$)</span>
          <input
            className={inputClass}
            defaultValue={job?.salaryMax ?? ''}
            min="0"
            name="salaryMax"
            type="number"
          />
          {error('salaryMax')}
        </label>
      </div>

      <label className="block">
        <span className="mb-2 block text-sm font-medium">Descrição da vaga</span>
        <textarea
          className="min-h-48 w-full rounded-lg border border-[#cbcbcb] p-4 outline-none focus:border-[#005ddc]"
          defaultValue={job?.description ?? ''}
          name="description"
          placeholder="Descreva a função, as responsabilidades e o time."
        />
        {error('description')}
      </label>

      <div className="rounded-lg border border-[#ededed] bg-white p-4">
        <StageEditor error={state.fieldErrors?.stages} onChange={setStages} stages={stages} />
      </div>

      {state.message && (
        <p
          className={`rounded-lg p-3 text-sm ${
            state.ok ? 'bg-green-50 text-green-700' : 'bg-[#ffeeee] text-[#a90000]'
          }`}
        >
          {state.message}
        </p>
      )}

      <button
        className="cursor-pointer rounded-lg bg-[#222] px-7 py-3 font-medium text-white transition hover:bg-[#005ddc] disabled:opacity-60"
        disabled={pending}
        type="submit"
      >
        {pending ? 'Salvando...' : editing ? 'Salvar alterações' : 'Publicar vaga'}
      </button>
    </form>
  )
}
