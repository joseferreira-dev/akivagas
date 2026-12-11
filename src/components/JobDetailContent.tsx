import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import JobActions from './JobActions'
import JobCard from './JobCard'
import { api } from '../lib/api'
import { employmentLabel, experienceLabel, salaryLabel, workModeLabel } from '../lib/format'
import type { Company, Job } from '../lib/types'

interface DetailResponse {
  job: Job
  company: Company | null
  postedBy: string | null
  applied: boolean
  saved: boolean
}

interface Props {
  slug?: string
  /** '/jobs' no portal ou '/dashboard/job' dentro do painel. */
  basePath?: string
  /** Rota de volta (painel: resultados da busca). */
  backTo?: string | null
}

export default function JobDetailContent({ slug, basePath = '/jobs', backTo }: Props) {
  const location = useLocation()
  const [data, setData] = useState<DetailResponse | null>(null)
  const [similar, setSimilar] = useState<Job[]>([])
  const [notFound, setNotFound] = useState(false)

  const fallbackBack = location.state ? (location.state as { from?: string }).from : null
  const defaultBack = basePath === '/jobs' ? '/jobs' : '/dashboard/vagas'
  const backHref = backTo ?? fallbackBack ?? defaultBack

  useEffect(() => {
    if (!slug) return
    let cancelled = false
    setData(null)
    setNotFound(false)

    void api<DetailResponse>(`/jobs/${slug}`)
      .then((detail) => {
        if (cancelled) return
        setData(detail)
        return api<{ jobs: Job[] }>(`/jobs/${slug}/similar`).then((response) => {
          if (!cancelled) setSimilar(response.jobs)
        })
      })
      .catch(() => {
        if (!cancelled) setNotFound(true)
      })

    return () => {
      cancelled = true
    }
  }, [slug])

  if (notFound) {
    return (
      <section className="mx-auto max-w-[1232px] px-5 py-24 text-center">
        <h1 className="text-3xl font-semibold">Vaga não encontrada</h1>
        <p className="mt-3 text-[#757575]">
          Esta vaga pode ter sido encerrada ou o link está incorreto.
        </p>
        <Link
          className="mt-7 inline-flex rounded-lg bg-[#005ddc] px-6 py-3 font-medium text-white"
          to={backHref}
        >
          Voltar
        </Link>
      </section>
    )
  }

  if (!data) {
    return (
      <section className="mx-auto max-w-[1232px] px-5 py-24 text-center">
        <p className="animate-pulse text-sm text-[#757575]">Carregando vaga...</p>
      </section>
    )
  }

  const { job, company, applied, saved } = data

  return (
    <>
      <section className="mx-auto max-w-[1232px] px-5 py-10">
        <Link
          className="inline-flex items-center gap-2 text-sm font-medium text-[#005ddc] hover:underline"
          to={backHref}
        >
          ← {basePath === '/jobs' ? 'Voltar para as vagas' : 'Voltar aos resultados'}
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_320px]">
          <div>
            <div className="flex gap-5">
              <div className="grid size-24 shrink-0 place-items-center rounded-xl bg-[#eff5ff] text-4xl font-semibold text-[#005ddc]">
                {job.companyName.slice(0, 1)}
              </div>
              <div className="min-w-0">
                <p className="text-sm text-[#757575]">
                  {job.companyName}
                  {company?.location ? ` · ${company.location}` : ''}
                </p>
                <h1 className="mt-2 text-3xl font-semibold">{job.title}</h1>
                <p className="mt-4 max-w-2xl leading-7 text-[#515151]">{job.description}</p>
              </div>
            </div>

            <div className="mt-10 grid gap-4 border-y border-[#ededed] py-8 sm:grid-cols-4">
              {[
                ['Contratação', employmentLabel(job.employmentType)],
                ['Experiência', experienceLabel(job.experienceLevel)],
                ['Localização', job.location],
                ['Salário', salaryLabel(job)],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-xs text-[#a5a5a5]">{label}</p>
                  <p className="mt-2 text-sm font-medium capitalize">{value}</p>
                </div>
              ))}
            </div>

            <article className="space-y-10 py-10">
              {job.stages.length > 0 && (
                <section>
                  <h2 className="text-xl font-semibold">Etapas do processo seletivo</h2>
                  <p className="mt-2 text-sm text-[#757575]">
                    O caminho da sua candidatura, do envio até a proposta.
                  </p>
                  <ol className="mt-5 space-y-4">
                    {job.stages.map((stage, index) => (
                      <li className="flex gap-4" key={stage.id}>
                        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#005ddc] text-sm font-semibold text-white">
                          {index + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="font-medium text-[#222]">{stage.title}</p>
                          {stage.description && (
                            <p className="mt-1 text-sm leading-6 text-[#515151]">
                              {stage.description}
                            </p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              <section>
                <h2 className="text-xl font-semibold">Visão geral</h2>
                <p className="mt-4 leading-7 text-[#515151]">{job.description}</p>
              </section>
              <section>
                <h2 className="text-xl font-semibold">O que você fará</h2>
                <ul className="mt-4 list-disc space-y-3 pl-5 text-[#515151]">
                  {job.requirements.map((item) => (
                    <li key={item.id}>{item.item}</li>
                  ))}
                </ul>
              </section>
              <section>
                <h2 className="text-xl font-semibold">O que oferecemos</h2>
                <ul className="mt-4 list-disc space-y-3 pl-5 text-[#515151]">
                  {job.benefits.map((item) => (
                    <li key={item.id}>{item.item}</li>
                  ))}
                </ul>
              </section>
              <section>
                <h2 className="text-xl font-semibold">Sobre a empresa</h2>
                <p className="mt-4 leading-7 text-[#515151]">
                  {company?.description ??
                    `${job.companyName} está crescendo e procura pessoas que se importam com qualidade, colaboração e resultados relevantes.`}
                </p>
                <p className="mt-3 text-sm text-[#757575]">
                  {[company?.industry, company?.location].filter(Boolean).join(' · ') ||
                    'Dados da empresa não informados'}
                </p>
              </section>
            </article>
          </div>

          <aside className="h-fit rounded-xl border border-[#ededed] bg-[#f9f9f9] p-6 lg:sticky lg:top-28">
            <h2 className="text-xl font-semibold">Pronto para se candidatar?</h2>
            <p className="mt-3 text-sm leading-6 text-[#757575]">
              O seu perfil do AkiVagas será anexado à candidatura.
            </p>
            <div className="mt-6">
              <JobActions jobId={job.id} applied={applied} saved={saved} />
            </div>
            <p className="mt-4 text-center text-xs text-[#757575]">
              {workModeLabel(job.workMode)} · {employmentLabel(job.employmentType)}
            </p>
          </aside>
        </div>
      </section>

      {similar.length > 0 && (
        <section className={basePath === '/jobs' ? 'bg-[#f9f9f9] py-16' : 'pb-6'}>
          <div className="mx-auto max-w-[1232px] px-5">
            <h2 className="text-3xl font-semibold">Vagas semelhantes</h2>
            <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {similar.map((item, index) => (
                <JobCard
                  basePath={basePath}
                  index={index + 2}
                  job={item}
                  key={item.id}
                  state={backTo ? { from: backTo } : undefined}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
