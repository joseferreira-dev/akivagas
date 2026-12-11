import { useEffect, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import DashboardShell from '../components/DashboardShell'
import JobCard from '../components/JobCard'
import { api } from '../lib/api'
import type { Job } from '../lib/types'

/** Área de vagas do painel: a busca mora aqui (nas demais telas do painel ela não aparece). */
export default function PanelJobsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  const query = searchParams.get('q')?.trim() ?? ''

  const [term, setTerm] = useState(query)
  const [results, setResults] = useState<Job[] | null>(null)
  const [searching, setSearching] = useState(false)
  const [recent, setRecent] = useState<Job[]>([])
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setTerm(query)
  }, [query])

  // Busca interna (independente do portal público).
  useEffect(() => {
    if (!query) {
      setResults(null)
      return
    }
    let cancelled = false
    setSearching(true)
    void api<{ jobs: Job[] }>(`/jobs?q=${encodeURIComponent(query)}`)
      .then((data) => {
        if (!cancelled) setResults(data.jobs)
      })
      .catch(() => {
        if (!cancelled) setResults([])
      })
      .finally(() => {
        if (!cancelled) setSearching(false)
      })
    return () => {
      cancelled = true
    }
  }, [query])

  // Sugestões enquanto não há busca.
  useEffect(() => {
    if (query) return
    let cancelled = false
    void api<{ jobs: Job[] }>('/jobs')
      .then((data) => {
        if (!cancelled) setRecent(data.jobs.slice(0, 6))
      })
      .catch(() => {
        if (!cancelled) setRecent([])
      })
    return () => {
      cancelled = true
    }
  }, [query])

  // Ao chegar pela barra lateral, o cursor já fica na busca.
  useEffect(() => {
    if (!query) inputRef.current?.focus()
  }, [query])

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = term.trim()
    const next = new URLSearchParams()
    if (value) next.set('q', value)
    setSearchParams(next)
  }

  function clearSearch() {
    setTerm('')
    setSearchParams(new URLSearchParams())
    inputRef.current?.focus()
  }

  const resultsState = { from: `${location.pathname}${location.search}` }

  return (
    <DashboardShell>
      <header className="py-2">
        <p className="text-sm text-[#757575]">Área de vagas</p>
        <h1 className="mt-1 text-3xl font-semibold">Buscar vagas</h1>
      </header>

      <form
        className="mt-5 flex items-center gap-2 rounded-xl border border-[#ededed] bg-white p-2 shadow-sm"
        onSubmit={handleSubmit}
      >
        <label className="flex h-11 flex-1 items-center gap-3 px-3">
          <img src="/assets/f4b63.svg" alt="" width={18} height={18} />
          <input
            className="min-w-0 flex-1 text-sm outline-none"
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Buscar vagas por cargo, empresa ou local"
            ref={inputRef}
            value={term}
          />
        </label>
        {query && (
          <button
            className="cursor-pointer rounded-lg px-3 py-2 text-xs font-medium text-[#757575] transition hover:bg-[#f4f4f4] hover:text-[#222]"
            onClick={clearSearch}
            type="button"
          >
            Limpar
          </button>
        )}
        <button
          className="h-11 cursor-pointer rounded-lg bg-[#005ddc] px-5 text-sm font-medium text-white transition hover:bg-[#004eb7]"
          type="submit"
        >
          Buscar
        </button>
      </form>

      {query ? (
        <div className="mt-7">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm text-[#757575]">Resultados da busca</p>
              <h2 className="mt-1 text-2xl font-semibold">“{query}”</h2>
            </div>
            <p className="text-sm text-[#757575]">
              {searching ? 'Buscando...' : `${results?.length ?? 0} vaga(s) encontrada(s)`}
            </p>
          </div>

          {searching ? (
            <div className="grid gap-4 md:grid-cols-2">
              {[0, 1, 2, 3].map((item) => (
                <div
                  className="h-44 animate-pulse rounded-lg border border-[#ededed] bg-white"
                  key={item}
                />
              ))}
            </div>
          ) : results && results.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {results.map((job, index) => (
                <JobCard
                  basePath="/dashboard/job"
                  index={index}
                  job={job}
                  key={job.id}
                  state={resultsState}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[#cbcbcb] bg-white p-12 text-center">
              <h2 className="text-xl font-semibold">Nenhuma vaga encontrada</h2>
              <p className="mt-2 text-sm text-[#757575]">
                Tente outro cargo, empresa ou localização.
              </p>
              <button
                className="mt-5 cursor-pointer rounded-lg border border-[#005ddc] px-5 py-2.5 text-sm font-medium text-[#005ddc] transition hover:bg-[#eff5ff]"
                onClick={clearSearch}
                type="button"
              >
                Limpar busca
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-7">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-semibold">Vagas recentes</h2>
              <p className="mt-1 text-sm text-[#757575]">
                Use a busca acima para filtrar por cargo, empresa ou localização.
              </p>
            </div>
          </div>

          {recent.length ? (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {recent.map((job, index) => (
                <JobCard
                  basePath="/dashboard/job"
                  index={index}
                  job={job}
                  key={job.id}
                  state={resultsState}
                />
              ))}
            </div>
          ) : (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {[0, 1, 2, 3].map((item) => (
                <div
                  className="h-44 animate-pulse rounded-lg border border-[#ededed] bg-white"
                  key={item}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </DashboardShell>
  )
}
