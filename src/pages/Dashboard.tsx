import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import DashboardShell from '../components/DashboardShell'
import JobCard from '../components/JobCard'
import StageProgress from '../components/StageProgress'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'
import { applicationStatusLabel, formatDate } from '../lib/format'
import type { Application, Job } from '../lib/types'

interface CandidateData {
  applications: Application[]
  savedJobs: Job[]
  stats: { applications: number; interviews: number; saved: number }
}

const statusStyles: Record<string, string> = {
  submitted: 'bg-[#eff5ff] text-[#005ddc]',
  reviewing: 'bg-amber-50 text-amber-700',
  interview: 'bg-violet-50 text-violet-700',
  accepted: 'bg-emerald-50 text-emerald-700',
  rejected: 'bg-red-50 text-red-700',
}

function StatIcon({ index }: { index: number }) {
  const shapes: ReactNode[] =
    index === 0
      ? [
          <path
            d="M7 3.5h7.5L18 8v12.5H7a1.5 1.5 0 0 1-1.5-1.5v-14A1.5 1.5 0 0 1 7 3.5Z"
            key="a"
          />,
          <path d="M14.5 3.5V8H19" key="b" />,
          <path d="M9 12h6M9 15.5h6" key="c" />,
        ]
      : index === 1
        ? [
            <rect key="d" height="14" rx="2" width="16" x="4" y="5.5" />,
            <path key="e" d="M8 3.5v4M16 3.5v4M4 10.5h16" />,
          ]
        : [<path key="f" d="M7 4.5h10a1 1 0 0 1 1 1V20l-6-3.2L6 20V5.5a1 1 0 0 1 1-1Z" />]

  return (
    <svg
      aria-hidden="true"
      fill="none"
      height={24}
      stroke="#005ddc"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.7}
      viewBox="0 0 24 24"
      width={24}
    >
      {shapes}
    </svg>
  )
}

export default function CandidateDashboardPage() {
  const { user } = useAuth()
  const [data, setData] = useState<CandidateData | null>(null)

  useEffect(() => {
    void api<CandidateData>('/dashboard/candidate').then(setData).catch(() => setData(null))
  }, [])

  const stats = data?.stats ?? { applications: 0, interviews: 0, saved: 0 }
  const firstName = user?.name.split(' ')[0] ?? ''
  const profileComplete = Boolean(user?.bio && user?.headline)

  return (
    <DashboardShell>
      <header className="flex flex-wrap items-center justify-between gap-4 py-2">
        <div>
          <p className="text-sm text-[#757575]">
            {user?.role === 'recruiter' ? 'Minhas candidaturas' : 'Área do candidato'}
          </p>
          <h1 className="mt-1 text-3xl font-semibold">Bem-vindo de volta, {firstName}</h1>
        </div>
        <Link
          className="rounded-lg bg-[#005ddc] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#004eb7]"
          to="/dashboard/vagas"
        >
          Buscar vaga
        </Link>
      </header>

      <div className="mt-7 grid gap-4 sm:grid-cols-3">
        {[
          ['Candidaturas', stats.applications],
          ['Entrevistas', stats.interviews],
          ['Vagas salvas', stats.saved],
        ].map(([label, value], index) => (
          <div
            className="flex items-center gap-4 rounded-xl border border-[#ededed] bg-white p-5"
            key={String(label)}
          >
            <span className="grid size-12 place-items-center rounded-lg bg-[#eff5ff]">
              <StatIcon index={index} />
            </span>
            <div>
              <p className="text-2xl font-semibold">{value}</p>
              <p className="mt-1 text-sm text-[#757575]">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="overflow-hidden rounded-xl border border-[#ededed] bg-white">
          <div className="flex items-center justify-between border-b border-[#ededed] p-5">
            <div>
              <h2 className="font-semibold">Candidaturas recentes</h2>
              <p className="mt-1 text-xs text-[#757575]">Acompanhe cada etapa da sua busca</p>
            </div>
            <Link className="text-sm text-[#005ddc] hover:underline" to="/dashboard/vagas">
              Explorar vagas
            </Link>
          </div>
          {data && data.applications.length ? (
            <div className="divide-y divide-[#ededed]">
              {data.applications.map((application) => (
                <div className="flex items-center justify-between gap-4 p-5" key={application.id}>
                  <div className="min-w-0">
                    {application.job?.slug ? (
                      <Link
                        className="truncate font-medium transition hover:text-[#005ddc]"
                        to={`/dashboard/job/${application.job.slug}`}
                      >
                        {application.job.title}
                      </Link>
                    ) : (
                      <p className="truncate font-medium">
                        {application.job?.title ?? 'Oportunidade'}
                      </p>
                    )}
                    <p className="mt-1 truncate text-xs text-[#757575]">
                      {application.job?.companyName ?? 'Empresa'} · {formatDate(application.createdAt)}
                    </p>
                    {application.job?.stages && application.job.stages.length > 0 && (
                      <StageProgress
                        stages={application.job.stages}
                        status={application.status}
                        variant="compact"
                      />
                    )}
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      statusStyles[application.status] ?? 'bg-[#f4f4f4] text-[#515151]'
                    }`}
                  >
                    {applicationStatusLabel[application.status] ?? application.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-10 text-center">
              <p className="font-medium">Nenhuma candidatura ainda</p>
              <p className="mt-2 text-sm text-[#757575]">A sua próxima oportunidade está lá fora.</p>
            </div>
          )}
        </section>

        <aside className="rounded-xl bg-[#222] p-6 text-white">
          <p className="text-xs text-white/60">Força do perfil</p>
          <p className="mt-3 text-4xl font-semibold">{profileComplete ? '80%' : '45%'}</p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/15">
            <div
              className={`h-full rounded-full bg-[#63a4ff] ${profileComplete ? 'w-4/5' : 'w-[45%]'}`}
            />
          </div>
          <p className="mt-5 text-sm leading-6 text-white/70">
            Adicione um título profissional e uma breve apresentação para ajudar os recrutadores a
            entenderem os seus pontos fortes.
          </p>
          <Link
            className="mt-6 inline-flex rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-[#222]"
            to="/dashboard/account"
          >
            Completar perfil
          </Link>
        </aside>
      </div>

      {data && data.savedJobs.length > 0 && (
        <section className="mt-5 rounded-xl border border-[#ededed] bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Vagas salvas</h2>
            <Link className="text-sm text-[#005ddc] hover:underline" to="/dashboard/vagas">
              Ver todas
            </Link>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.savedJobs.slice(0, 3).map((job, index) => (
              <JobCard basePath="/dashboard/job" job={job} index={index} key={job.id} />
            ))}
          </div>
        </section>
      )}
    </DashboardShell>
  )
}
