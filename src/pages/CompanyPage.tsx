import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import JobCard from '../components/JobCard'
import SiteFooter from '../components/SiteFooter'
import SiteHeader from '../components/SiteHeader'
import { api } from '../lib/api'
import { colorFor } from '../lib/format'
import type { CompanyPageResponse } from '../lib/types'

/** Página própria da empresa dentro do portal (/empresa/:slug). */
export default function CompanyPage() {
  const { slug } = useParams()
  const [data, setData] = useState<CompanyPageResponse | null>(null)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!slug) return
    let cancelled = false
    setData(null)
    setNotFound(false)

    void api<CompanyPageResponse>(`/companies/page/${slug}`)
      .then((response) => {
        if (!cancelled) setData(response)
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
      <main>
        <SiteHeader />
        <section className="mx-auto max-w-[1232px] px-5 py-24 text-center">
          <h1 className="text-3xl font-semibold">Empresa não encontrada</h1>
          <p className="mt-3 text-[#757575]">
            Esta página não existe ou ainda não foi publicada pelo time da empresa.
          </p>
          <Link
            className="mt-7 inline-flex rounded-lg bg-[#005ddc] px-6 py-3 font-medium text-white"
            to="/companies"
          >
            Ver todas as empresas
          </Link>
        </section>
        <SiteFooter />
      </main>
    )
  }

  if (!data) {
    return (
      <main>
        <SiteHeader />
        <section className="mx-auto max-w-[1232px] px-5 py-24 text-center">
          <p className="animate-pulse text-sm text-[#757575]">Carregando empresa...</p>
        </section>
        <SiteFooter />
      </main>
    )
  }

  const { company, jobs, canEdit } = data

  return (
    <main>
      <SiteHeader />

      {canEdit && (
        <div className="bg-[#005ddc] py-2 text-center text-xs font-medium text-white">
          Você está vendo a prévia da página da sua empresa.{' '}
          <Link className="underline" to="/dashboard/company">
            Editar página
          </Link>
        </div>
      )}

      <section className="overflow-hidden bg-[#eff5ff]">
        <div className="mx-auto grid max-w-[1232px] items-center gap-10 px-5 py-14 md:grid-cols-[auto_1fr]">
          <span
            className="grid size-28 place-items-center rounded-2xl text-5xl font-semibold text-white md:size-36"
            style={{ backgroundColor: colorFor(0) }}
          >
            {company.name.slice(0, 1)}
          </span>
          <div>
            <p className="text-sm font-medium uppercase tracking-wide text-[#005ddc]">
              {company.industry ?? 'Empresa'}
            </p>
            <h1 className="mt-2 text-4xl font-semibold leading-tight">{company.name}</h1>
            <p className="mt-4 max-w-2xl leading-7 text-[#515151]">
              {company.about || company.description || 'Conheça um pouco mais sobre nós.'}
            </p>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#757575]">
              {company.location && <span>📍 {company.location}</span>}
              {company.website && (
                <a
                  className="font-medium text-[#005ddc] hover:underline"
                  href={company.website}
                  rel="noreferrer"
                  target="_blank"
                >
                  {company.website.replace(/^https?:\/\//, '')}
                </a>
              )}
              <span>
                {jobs.length} vaga{jobs.length === 1 ? '' : 's'} aberta
                {jobs.length === 1 ? '' : 's'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {company.highlights.length > 0 && (
        <section className="mx-auto max-w-[1232px] px-5 py-14">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {company.highlights.map((item) => (
              <div
                className="rounded-xl border border-[#ededed] bg-white p-6 text-center"
                key={`${item.value}-${item.label}`}
              >
                <p className="text-3xl font-semibold text-[#005ddc]">{item.value}</p>
                <p className="mt-2 text-sm text-[#757575]">{item.label}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="bg-[#f9f9f9] py-16">
        <div className="mx-auto grid max-w-[1232px] gap-10 px-5 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="text-3xl font-semibold">Sobre nós</h2>
            <p className="mt-5 whitespace-pre-line leading-8 text-[#515151]">
              {company.about ||
                company.description ||
                'Esta empresa ainda não escreveu uma apresentação.'}
            </p>
            {company.mission && (
              <>
                <h2 className="mt-10 text-3xl font-semibold">Missão e valores</h2>
                <p className="mt-5 whitespace-pre-line leading-8 text-[#515151]">
                  {company.mission}
                </p>
              </>
            )}
          </div>

          <aside className="space-y-5">
            {company.benefits.length > 0 && (
              <div className="rounded-xl border border-[#ededed] bg-white p-6">
                <h3 className="font-semibold">O que oferecemos</h3>
                <ul className="mt-4 space-y-3 text-sm text-[#515151]">
                  {company.benefits.map((benefit) => (
                    <li className="flex gap-3" key={benefit}>
                      <span className="mt-0.5 text-[#005ddc]">✓</span>
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {company.social.length > 0 && (
              <div className="rounded-xl border border-[#ededed] bg-white p-6">
                <h3 className="font-semibold">Redes sociais</h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {company.social.map((item) => (
                    <a
                      className="rounded-lg border border-[#ededed] px-3 py-2 text-sm text-[#515151] transition hover:border-[#005ddc] hover:text-[#005ddc]"
                      href={item.url}
                      key={`${item.network}-${item.url}`}
                      rel="noreferrer"
                      target="_blank"
                    >
                      {item.network}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </section>

      <section className="mx-auto max-w-[1232px] px-5 py-16">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-semibold">Vagas abertas</h2>
            <p className="mt-2 text-sm text-[#757575]">
              Posições em andamento no time da {company.name}
            </p>
          </div>
          <Link className="text-sm font-medium text-[#005ddc]" to="/jobs">
            Ver todas →
          </Link>
        </div>

        {jobs.length ? (
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job, index) => (
              <JobCard index={index} job={job} key={job.id} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-xl border border-dashed border-[#cbcbcb] p-12 text-center">
            <p className="font-medium">Nenhuma vaga aberta agora</p>
            <p className="mt-2 text-sm text-[#757575]">
              Volte em breve — novas posições são publicadas por aqui.
            </p>
          </div>
        )}
      </section>

      <SiteFooter />
    </main>
  )
}
