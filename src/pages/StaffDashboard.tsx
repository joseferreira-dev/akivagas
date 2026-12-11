import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardShell from '../components/DashboardShell'
import { api, type FormState } from '../lib/api'
import { useAuth } from '../lib/auth'
import {
  employmentLabel,
  formatDate,
  stageLabel,
  statusLabel,
} from '../lib/format'
import type {
  Applicant,
  ApplicationStatus,
  JobStage,
  Permissions,
  StaffOverview,
} from '../lib/types'

const statusStyles: Record<ApplicationStatus, string> = {
  submitted: 'bg-[#eff5ff] text-[#005ddc]',
  reviewing: 'bg-amber-50 text-amber-700',
  interview: 'bg-violet-50 text-violet-700',
  accepted: 'bg-emerald-50 text-emerald-700',
  rejected: 'bg-red-50 text-red-700',
}

const jobStatusStyles: Record<string, string> = {
  active: 'bg-emerald-50 text-emerald-700',
  paused: 'bg-amber-50 text-amber-700',
  closed: 'bg-[#f4f4f4] text-[#515151]',
}

const permissionLabels: Array<{ key: keyof Permissions; label: string }> = [
  { key: 'postJobs', label: 'Publicar vagas' },
  { key: 'manageStages', label: 'Gerenciar etapas' },
  { key: 'viewCandidates', label: 'Ver candidatos' },
]

interface FunnelData {
  job: { id: number; title: string; slug: string; stages: JobStage[] }
  applicants: Applicant[]
  byStatus: Record<string, number>
}

export default function StaffDashboardPage() {
  const { user } = useAuth()
  const [overview, setOverview] = useState<StaffOverview | null>(null)
  const [jobSlug, setJobSlug] = useState('')
  const [funnel, setFunnel] = useState<FunnelData | null>(null)
  const [state, setState] = useState<FormState>({ ok: false, message: '' })

  const load = useCallback(() => {
    void api<StaffOverview>('/dashboard/staff')
      .then(setOverview)
      .catch(() => setOverview(null))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const canViewCandidates =
    user?.role === 'company' || user?.permissions?.viewCandidates === true
  const canManageStages =
    user?.role === 'company' || user?.permissions?.manageStages === true
  const canPostJobs = user?.role === 'company' || user?.permissions?.postJobs === true

  useEffect(() => {
    if (!jobSlug || !canViewCandidates) {
      setFunnel(null)
      return
    }
    let cancelled = false
    void api<FunnelData>(`/applications/job/${jobSlug}`)
      .then((data) => {
        if (!cancelled) setFunnel(data)
      })
      .catch(() => {
        if (!cancelled) setFunnel(null)
      })
    return () => {
      cancelled = true
    }
  }, [jobSlug, canViewCandidates])

  async function changeStage(applicantId: number, status: ApplicationStatus) {
    setState({ ok: false, message: '' })
    try {
      const data = await api<{ message: string }>(`/applications/${applicantId}/status`, {
        method: 'PATCH',
        body: { status },
      })
      setState({ ok: true, message: data.message })
      setFunnel((current) => {
        if (!current) return current
        const previous = current.applicants.find((item) => item.id === applicantId)?.status
        const byStatus = { ...current.byStatus }
        if (previous && previous !== status) {
          byStatus[previous] = Math.max(0, (byStatus[previous] ?? 0) - 1)
        }
        byStatus[status] = (byStatus[status] ?? 0) + 1
        return {
          ...current,
          byStatus,
          applicants: current.applicants.map((item) =>
            item.id === applicantId ? { ...item, status } : item,
          ),
        }
      })
    } catch (error) {
      setState({ ok: false, message: (error as Error).message })
    }
  }

  async function toggleJobStatus(jobId: number, current: string) {
    const next = current === 'active' ? 'closed' : 'active'
    try {
      await api(`/dashboard/staff/jobs/${jobId}`, { method: 'PATCH', body: { status: next } })
      load()
    } catch (error) {
      setState({ ok: false, message: (error as Error).message })
    }
  }

  const stats = overview?.stats
  const firstName = user?.name.split(' ')[0] ?? ''

  return (
    <DashboardShell>
      <header className="flex flex-wrap items-center justify-between gap-4 py-2">
        <div>
          <p className="text-sm text-[#757575]">
            {overview?.company.name ?? user?.companyName ?? 'Área da empresa'}
          </p>
          <h1 className="mt-1 text-3xl font-semibold">Olá, {firstName}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {overview?.company.inviteCode && (
            <span className="rounded-lg border border-dashed border-[#005ddc] px-3 py-2 text-xs font-medium text-[#005ddc]">
              Convite: {overview.company.inviteCode}
            </span>
          )}
          {canPostJobs && (
            <Link
              className="rounded-lg bg-[#005ddc] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#004eb7]"
              to="/dashboard/post-job"
            >
              Publicar vaga
            </Link>
          )}
        </div>
      </header>

      <div className="mt-7 grid gap-4 sm:grid-cols-3 xl:grid-cols-4">
        {[
          ['Vagas publicadas', stats?.jobs ?? 0],
          ['Vagas ativas', stats?.active ?? 0],
          ['Candidatos', stats?.applicants ?? 0],
          ...(user?.role === 'company'
            ? ([
                ['Recrutadores', stats?.recruiters ?? 0],
              ] as Array<[string, number]>)
            : []),
        ].map(([label, value]) => (
          <div
            className="rounded-xl border border-[#ededed] bg-white p-5"
            key={String(label)}
          >
            <p className="text-3xl font-semibold">{value}</p>
            <p className="mt-2 text-sm text-[#757575]">{label}</p>
          </div>
        ))}
      </div>

      {user?.role === 'recruiter' && overview && (
        <div className="mt-5 flex flex-wrap gap-2 rounded-xl border border-[#ededed] bg-white p-4">
          <span className="mr-2 text-sm font-medium text-[#515151]">As suas permissões:</span>
          {permissionLabels.map((permission) => (
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                overview.permissions[permission.key]
                  ? 'bg-[#eff5ff] text-[#005ddc]'
                  : 'bg-[#f4f4f4] text-[#a5a5a5]'
              }`}
              key={permission.key}
            >
              {permission.label}: {overview.permissions[permission.key] ? 'liberado' : 'bloqueado'}
            </span>
          ))}
        </div>
      )}

      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_320px]">
        <section className="overflow-hidden rounded-xl border border-[#ededed] bg-white">
          <div className="flex items-center justify-between border-b border-[#ededed] p-5">
            <div>
              <h2 className="font-semibold">Vagas da empresa</h2>
              <p className="mt-1 text-xs text-[#757575]">
                Acompanhe publicações e candidaturas em um só lugar
              </p>
            </div>
          </div>

          {overview && overview.jobs.length ? (
            <div className="divide-y divide-[#ededed]">
              {overview.jobs.map((job) => (
                <div
                  className="flex flex-wrap items-center justify-between gap-4 p-5"
                  key={job.id}
                >
                  <div className="min-w-0">
                    <Link
                      className="font-medium transition hover:text-[#005ddc]"
                      to={`/dashboard/job/${job.slug}`}
                    >
                      {job.title}
                    </Link>
                    <p className="mt-1 text-xs text-[#757575]">
                      {job.location} · {employmentLabel(job.employmentType)} ·{' '}
                      {job.stages.length} etapa(s) · {job.applicants} candidato(s) ·{' '}
                      {formatDate(job.createdAt)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      className="cursor-pointer text-xs font-medium text-[#005ddc] hover:underline"
                      onClick={() => setJobSlug(job.slug)}
                      type="button"
                    >
                      Ver candidatos
                    </button>
                    {canPostJobs && (
                      <Link
                        className="text-xs font-medium text-[#005ddc] hover:underline"
                        to={`/dashboard/jobs/${job.slug}/edit`}
                      >
                        Editar
                      </Link>
                    )}
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${jobStatusStyles[job.status] ?? ''}`}
                    >
                      {statusLabel(job.status)}
                    </span>
                    {canPostJobs && (
                      <button
                        className="cursor-pointer text-xs font-medium text-[#515151] hover:text-[#222] hover:underline"
                        onClick={() => toggleJobStatus(job.id, job.status)}
                        type="button"
                      >
                        {job.status === 'active' ? 'Encerrar' : 'Reativar'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center">
              <p className="font-medium">Nenhuma vaga publicada ainda</p>
              <p className="mt-2 text-sm text-[#757575]">
                Publique uma vaga e comece a receber candidaturas.
              </p>
              {canPostJobs && (
                <Link
                  className="mt-5 inline-flex rounded-lg bg-[#222] px-4 py-2.5 text-sm font-medium text-white"
                  to="/dashboard/post-job"
                >
                  Publicar a primeira vaga
                </Link>
              )}
            </div>
          )}
        </section>

        <aside className="space-y-5">
          <section className="rounded-xl bg-[#222] p-6 text-white">
            <p className="text-xs text-white/60">Funil de candidaturas</p>
            <h2 className="mt-3 text-2xl font-semibold">Movimente cada etapa</h2>
            <p className="mt-4 text-sm leading-6 text-white/70">
              Escolha uma vaga, veja quem se candidatou e atualize o status de cada pessoa.
            </p>
          </section>

          <section className="rounded-xl border border-[#ededed] bg-white p-6">
            <label className="block">
              <span className="mb-2 block text-sm font-medium">Vaga para acompanhar</span>
              <select
                className="h-11 w-full rounded-lg border border-[#ededed] px-3 text-sm"
                onChange={(event) => setJobSlug(event.target.value)}
                value={jobSlug}
              >
                <option value="">Selecione uma vaga</option>
                {overview?.jobs.map((job) => (
                  <option key={job.id} value={job.slug}>
                    {job.title}
                  </option>
                ))}
              </select>
            </label>
            {!canViewCandidates && (
              <p className="mt-3 text-xs leading-5 text-[#757575]">
                A sua empresa ainda não concedeu o acesso a candidatos para o seu usuário.
              </p>
            )}
          </section>

          <section className="rounded-xl border border-[#ededed] bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Etapas do processo</h2>
              {funnel && canPostJobs && (
                <Link
                  className="text-xs font-medium text-[#005ddc] hover:underline"
                  to={`/dashboard/jobs/${funnel.job.slug}/edit`}
                >
                  Editar
                </Link>
              )}
            </div>

            {funnel ? (
              funnel.job.stages.length ? (
                <ol className="mt-4 space-y-3">
                  {funnel.job.stages.map((stage, index) => (
                    <li className="flex gap-3" key={stage.id}>
                      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#005ddc] text-[11px] font-semibold text-white">
                        {index + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#222]">{stage.title}</p>
                        {stage.description && (
                          <p className="mt-0.5 text-xs leading-5 text-[#757575]">
                            {stage.description}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-3 text-xs leading-5 text-[#757575]">
                  Esta vaga foi publicada sem etapas detalhadas. Use “Editar” para adicionar o
                  processo seletivo.
                </p>
              )
            ) : (
              <p className="mt-3 text-xs leading-5 text-[#757575]">
                Selecione uma vaga acima para ver o processo seletivo que os candidatos veem.
              </p>
            )}
          </section>

          {user?.role === 'company' && (
            <section className="rounded-xl border border-[#ededed] bg-white p-6">
              <h2 className="font-semibold">Sua página no portal</h2>
              <p className="mt-2 text-sm leading-6 text-[#757575]">
                Monte a apresentação da empresa: sobre, missão, benefícios, números e redes
                sociais.
              </p>
              <Link
                className="mt-4 inline-flex rounded-lg bg-[#005ddc] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#004eb7]"
                to="/dashboard/company"
              >
                Montar página da empresa
              </Link>
            </section>
          )}
        </aside>
      </div>

      {canViewCandidates && jobSlug && (
        <section className="mt-5 overflow-hidden rounded-xl border border-[#ededed] bg-white">
          <div className="border-b border-[#ededed] p-5">
            <h2 className="font-semibold">
              Candidatos
              {funnel && (
                <>
                  {' — '}
                  <Link
                    className="text-[#005ddc] hover:underline"
                    to={`/dashboard/job/${funnel.job.slug}`}
                  >
                    {funnel.job.title}
                  </Link>
                </>
              )}
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {funnel &&
                (Object.keys(statusLabelsFor(funnel.byStatus)) as ApplicationStatus[]).map(
                  (status) => (
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[status]}`}
                      key={status}
                    >
                      {stageLabel(status)}: {funnel.byStatus[status] ?? 0}
                    </span>
                  ),
                )}
            </div>
          </div>

          {funnel && funnel.applicants.length ? (
            <div className="divide-y divide-[#ededed]">
              {funnel.applicants.map((item) => (
                <div
                  className="flex flex-wrap items-start justify-between gap-4 p-5"
                  key={item.id}
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{item.applicant.name}</p>
                    <p className="mt-1 text-xs text-[#757575]">
                      {item.applicant.headline ?? 'Sem título profissional'} ·{' '}
                      {item.applicant.location ?? 'Local não informado'} ·{' '}
                      {item.applicant.email}
                    </p>
                    {item.coverNote && (
                      <p className="mt-2 max-w-3xl text-sm leading-6 text-[#515151]">
                        “{item.coverNote}”
                      </p>
                    )}
                    <p className="mt-2 text-xs text-[#a5a5a5]">
                      Candidatou-se em {formatDate(item.createdAt)}
                    </p>
                  </div>
                  {canManageStages ? (
                    <select
                      className={`h-10 rounded-lg px-3 text-xs font-medium ${statusStyles[item.status]}`}
                      onChange={(event) => changeStage(item.id, event.target.value as ApplicationStatus)}
                      value={item.status}
                    >
                      {(
                        [
                          'submitted',
                          'reviewing',
                          'interview',
                          'accepted',
                          'rejected',
                        ] as ApplicationStatus[]
                      ).map((status) => (
                        <option key={status} value={status}>
                          {stageLabel(status)}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[item.status]}`}
                    >
                      {stageLabel(item.status)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-10 text-center">
              <p className="font-medium">Nenhum candidato por enquanto</p>
              <p className="mt-2 text-sm text-[#757575]">
                Assim que alguém se candidatar, a pessoa aparece aqui.
              </p>
            </div>
          )}
        </section>
      )}

      {state.message && (
        <p
          className={`mt-4 rounded-lg px-4 py-3 text-sm ${
            state.ok ? 'bg-green-50 text-green-700' : 'bg-[#ffeeee] text-[#a90000]'
          }`}
        >
          {state.message}
        </p>
      )}
    </DashboardShell>
  )
}

/** Garante que todas as etapas apareçam no funil, mesmo com contagem zero. */
function statusLabelsFor(byStatus: Record<string, number>) {
  return {
    submitted: byStatus.submitted ?? 0,
    reviewing: byStatus.reviewing ?? 0,
    interview: byStatus.interview ?? 0,
    accepted: byStatus.accepted ?? 0,
    rejected: byStatus.rejected ?? 0,
  }
}
