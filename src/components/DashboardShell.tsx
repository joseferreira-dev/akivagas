import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import type { ReactNode } from 'react'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'
import type { Job, Role } from '../lib/types'
import JobCard from './JobCard'
import { PanelSearchContext } from '../lib/panelSearch'

interface MenuItem {
  to?: string
  label: string
  icon: string
  /** Item que apenas foca a busca interna do painel. */
  action?: 'search'
  /** Some itens aparecem só com a permissão indicada. */
  permission?: 'postJobs' | 'manageStages' | 'viewCandidates'
  /** Some itens são exclusivos da conta dona da empresa. */
  ownerOnly?: boolean
  /** Some itens aparecem só para determinados papéis. */
  roles?: Role[]
}

const candidateItems: MenuItem[] = [
  { to: '/dashboard', label: 'Painel', icon: '27a49.svg' },
  { to: '/dashboard/resume', label: 'Meu currículo', icon: '6696e.svg' },
  { action: 'search', label: 'Buscar vagas', icon: 'f4b63.svg' },
  { to: '/dashboard/account', label: 'Conta', icon: '6a837.svg' },
]

const staffItems: MenuItem[] = [
  { to: '/dashboard/staff', label: 'Painel', icon: '27a49.svg' },
  { to: '/dashboard', label: 'Minhas candidaturas', icon: 'b135c.svg', roles: ['recruiter'] },
  { to: '/dashboard/post-job', label: 'Publicar vaga', icon: '393d1.svg', permission: 'postJobs' },
  { to: '/dashboard/resume', label: 'Meu currículo', icon: '6696e.svg', roles: ['recruiter'] },
  { to: '/dashboard/company', label: 'Página da empresa', icon: '3976c.svg', ownerOnly: true },
  { to: '/dashboard/team', label: 'Equipe', icon: 'b135c.svg', ownerOnly: true },
  { action: 'search', label: 'Buscar vagas', icon: 'f4b63.svg' },
  { to: '/dashboard/account', label: 'Conta', icon: '6a837.svg' },
]

export default function DashboardShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const isCandidate = user?.role === 'candidate'
  const items = isCandidate
    ? candidateItems
    : staffItems.filter((item) => {
        if (item.ownerOnly && user?.role !== 'company') return false
        if (item.roles && user && !item.roles.includes(user.role)) return false
        if (!item.permission) return true
        return user?.role === 'company' || user?.permissions?.[item.permission] === true
      })

  // ---- Busca de vagas dentro do painel (independente do portal) ----
  const query = searchParams.get('q')?.trim() ?? ''
  const [term, setTerm] = useState(query)
  const [results, setResults] = useState<Job[] | null>(null)
  const [searching, setSearching] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setTerm(query)
  }, [query])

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

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = term.trim()
    const next = new URLSearchParams()
    if (value) next.set('q', value)
    setSearchParams(next)
  }

  const clearSearch = useCallback(() => {
    setTerm('')
    setSearchParams(new URLSearchParams())
  }, [setSearchParams])

  const focusSearch = useCallback(() => {
    clearSearch()
    window.setTimeout(() => searchRef.current?.focus(), 0)
  }, [clearSearch])

  const searchApi = useMemo(() => ({ focusSearch }), [focusSearch])

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  const resultsState = { from: `${location.pathname}${location.search}` }

  return (
    <PanelSearchContext.Provider value={searchApi}>
    <main className="min-h-dvh bg-[#f9f9f9] py-4 lg:py-6">
      <div className="mx-auto grid w-full max-w-[1232px] gap-5 px-5 lg:grid-cols-[244px_1fr]">
        <aside className="flex rounded-2xl bg-white p-6 lg:min-h-[calc(100dvh-48px)] lg:flex-col">
          <Link className="flex items-center gap-3" to="/">
            <span className="grid size-12 place-items-center rounded-xl bg-[#005ddc] font-display text-xl font-bold text-white">
              A
            </span>
            <div>
              <p className="font-display text-lg font-bold">AkiVagas</p>
              <p className="text-xs text-[#757575]">
                {isCandidate ? 'Candidato' : (user?.companyName ?? 'Empresa')}
              </p>
            </div>
          </Link>

          <nav className="ml-auto flex items-center gap-2 overflow-x-auto lg:ml-0 lg:mt-14 lg:block lg:space-y-2">
            {items.map((item) =>
              item.action === 'search' ? (
                <button
                  className="flex min-w-max cursor-pointer items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-[#515151] transition hover:bg-[#f4f4f4]"
                  key={item.label}
                  onClick={focusSearch}
                  type="button"
                >
                  <img src={`/assets/${item.icon}`} alt="" width={22} height={22} />
                  {item.label}
                </button>
              ) : (
                <Link
                  className={`flex min-w-max items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                    location.pathname === item.to
                      ? 'bg-[#ededed] text-[#222]'
                      : 'text-[#515151] hover:bg-[#f4f4f4]'
                  }`}
                  to={item.to!}
                  key={item.to}
                >
                  <img src={`/assets/${item.icon}`} alt="" width={22} height={22} />
                  {item.label}
                </Link>
              ),
            )}
          </nav>

          <div className="ml-3 lg:mt-auto lg:ml-0">
            <button
              className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-[#dc0000] transition hover:text-[#a90000]"
              onClick={handleLogout}
              type="button"
            >
              <img src="/assets/e2853.svg" alt="" width={22} height={22} />
              Sair
            </button>
          </div>
        </aside>

        <section className="min-w-0">
          <form
            className="mb-5 flex items-center gap-2 rounded-xl border border-[#ededed] bg-white p-2 shadow-sm"
            onSubmit={handleSearch}
          >
            <label className="flex h-11 flex-1 items-center gap-3 px-3">
              <img src="/assets/f4b63.svg" alt="" width={18} height={18} />
              <input
                className="min-w-0 flex-1 text-sm outline-none"
                onChange={(event) => setTerm(event.target.value)}
                placeholder="Buscar vagas por cargo, empresa ou local — sem sair do painel"
                ref={searchRef}
                value={term}
              />
            </label>
            {query && (
              <button
                className="rounded-lg px-3 py-2 text-xs font-medium text-[#757575] transition hover:bg-[#f4f4f4] hover:text-[#222]"
                onClick={clearSearch}
                type="button"
              >
                Limpar
              </button>
            )}
            <button
              className="h-11 rounded-lg bg-[#005ddc] px-5 text-sm font-medium text-white transition hover:bg-[#004eb7]"
              type="submit"
            >
              Buscar
            </button>
          </form>

          {query ? (
            <div>
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-sm text-[#757575]">Resultados da busca</p>
                  <h1 className="mt-1 text-2xl font-semibold">“{query}”</h1>
                </div>
                <p className="text-sm text-[#757575]">
                  {searching
                    ? 'Buscando...'
                    : `${results?.length ?? 0} vaga(s) encontrada(s)`}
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
                    className="mt-5 rounded-lg border border-[#005ddc] px-5 py-2.5 text-sm font-medium text-[#005ddc] transition hover:bg-[#eff5ff]"
                    onClick={clearSearch}
                    type="button"
                  >
                    Limpar busca
                  </button>
                </div>
              )}
            </div>
          ) : (
            children
          )}
        </section>
      </div>
    </main>
    </PanelSearchContext.Provider>
  )
}
