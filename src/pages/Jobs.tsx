import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import JobCard from '../components/JobCard'
import SiteFooter from '../components/SiteFooter'
import SiteHeader from '../components/SiteHeader'
import { api } from '../lib/api'
import type { Job } from '../lib/types'

export default function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q') ?? ''
  const location = searchParams.get('location') ?? ''
  const type = searchParams.get('type') ?? ''

  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (location) params.set('location', location)
    if (type) params.set('type', type)

    void api<{ jobs: Job[] }>(`/jobs?${params.toString()}`)
      .then((data) => {
        if (!cancelled) setJobs(data.jobs)
      })
      .catch(() => {
        if (!cancelled) setJobs([])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [q, location, type])

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const next = new URLSearchParams()
    const nextQ = String(data.get('q') ?? '').trim()
    const nextLocation = String(data.get('location') ?? '').trim()
    const nextType = String(data.get('type') ?? '').trim()
    if (nextQ) next.set('q', nextQ)
    if (nextLocation) next.set('location', nextLocation)
    if (nextType) next.set('type', nextType)
    setSearchParams(next)
  }

  return (
    <main>
      <SiteHeader />
      <section className="mx-auto max-w-[1232px] px-5 py-14">
        <div className="text-center">
          <h1 className="text-4xl font-semibold">Descubra as melhores vagas</h1>
          <p className="mt-3 text-[#757575]">
            Busque oportunidades reais de times que estão construindo o futuro.
          </p>
        </div>

        <form
          className="mx-auto mt-8 grid max-w-3xl gap-2 rounded-xl border border-[#ededed] bg-white p-2 shadow-sm md:grid-cols-[1fr_1fr_auto]"
          onSubmit={handleSubmit}
        >
          <input
            className="h-12 rounded-lg px-4 outline-none focus:bg-[#f9f9f9]"
            defaultValue={q}
            name="q"
            placeholder="Cargo ou palavra-chave"
          />
          <input
            className="h-12 rounded-lg border-t border-[#ededed] px-4 outline-none focus:bg-[#f9f9f9] md:border-t-0 md:border-l"
            defaultValue={location}
            name="location"
            placeholder="Localização"
          />
          <button className="rounded-lg bg-[#005ddc] px-7 font-medium text-white" type="submit">
            Buscar
          </button>
        </form>

        <div className="mt-12 grid gap-8 lg:grid-cols-[230px_1fr]">
          <aside className="h-fit rounded-lg border border-[#ededed] bg-white">
            <p className="border-b border-[#ededed] px-4 py-4 font-medium">Todos os filtros</p>
            <form className="space-y-5 p-4" onSubmit={handleSubmit}>
              <input name="q" type="hidden" value={q} />
              <input name="location" type="hidden" value={location} />
              <label className="block">
                <span className="text-xs font-medium text-[#515151]">Tipo de vaga</span>
                <select
                  className="mt-2 h-10 w-full rounded-lg border border-[#ededed] px-3 text-sm"
                  defaultValue={type}
                  name="type"
                >
                  <option value="">Todos os tipos</option>
                  <option value="full-time">Tempo integral</option>
                  <option value="part-time">Meio período</option>
                  <option value="contract">Contrato</option>
                  <option value="internship">Estágio</option>
                </select>
              </label>
              <button
                className="w-full rounded-lg border border-[#005ddc] py-2 text-sm font-medium text-[#005ddc]"
                type="submit"
              >
                Aplicar filtros
              </button>
            </form>
          </aside>

          <div>
            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm text-[#757575]">
                {loading ? 'Buscando vagas...' : `${jobs.length} oportunidades encontradas`}
              </p>
              <span className="text-xs text-[#a5a5a5]">Mais recentes primeiro</span>
            </div>

            {!loading && jobs.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#cbcbcb] p-14 text-center">
                <h2 className="text-xl font-semibold">Nenhuma vaga encontrada</h2>
                <p className="mt-2 text-sm text-[#757575]">
                  Tente um cargo mais amplo ou outra localização.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {jobs.map((job, index) => (
                  <JobCard job={job} index={index} key={job.id} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}
