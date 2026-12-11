import { Link, useLocation, useNavigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuth } from '../lib/auth'
import type { Role } from '../lib/types'

interface MenuItem {
  to: string
  label: string
  icon: string
  /** Some itens aparecem só com a permissão indicada. */
  permission?: 'postJobs' | 'manageStages' | 'viewCandidates'
  /** Some itens são exclusivos da conta dona da empresa. */
  ownerOnly?: boolean
  /** Some itens aparecem só para determinados papéis. */
  roles?: Role[]
}

const candidateItems: MenuItem[] = [
  { to: '/dashboard', label: 'Painel', icon: '27a49.svg' },
  { to: '/dashboard/vagas', label: 'Área de vagas', icon: 'f4b63.svg' },
  { to: '/dashboard/resume', label: 'Meu currículo', icon: '6696e.svg' },
  { to: '/dashboard/account', label: 'Conta', icon: '6a837.svg' },
]

const staffItems: MenuItem[] = [
  { to: '/dashboard/staff', label: 'Painel', icon: '27a49.svg' },
  { to: '/dashboard', label: 'Minhas candidaturas', icon: 'b135c.svg', roles: ['recruiter'] },
  { to: '/dashboard/vagas', label: 'Área de vagas', icon: 'f4b63.svg' },
  { to: '/dashboard/post-job', label: 'Publicar vaga', icon: '393d1.svg', permission: 'postJobs' },
  { to: '/dashboard/resume', label: 'Meu currículo', icon: '6696e.svg', roles: ['recruiter'] },
  { to: '/dashboard/company', label: 'Página da empresa', icon: '3976c.svg', ownerOnly: true },
  { to: '/dashboard/team', label: 'Equipe', icon: 'b135c.svg', ownerOnly: true },
  { to: '/dashboard/account', label: 'Conta', icon: '6a837.svg' },
]

export default function DashboardShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const isCandidate = user?.role === 'candidate'
  const items = isCandidate
    ? candidateItems
    : staffItems.filter((item) => {
        if (item.ownerOnly && user?.role !== 'company') return false
        if (item.roles && user && !item.roles.includes(user.role)) return false
        if (!item.permission) return true
        return user?.role === 'company' || user?.permissions?.[item.permission] === true
      })

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  return (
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
            {items.map((item) => (
              <Link
                className={`flex min-w-max items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                  location.pathname === item.to
                    ? 'bg-[#ededed] text-[#222]'
                    : 'text-[#515151] hover:bg-[#f4f4f4]'
                }`}
                to={item.to}
                key={item.to}
              >
                <img src={`/assets/${item.icon}`} alt="" width={22} height={22} />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="ml-3 lg:mt-auto lg:ml-0">
            <button
              className="flex cursor-pointer items-center gap-3 px-4 py-3 text-sm font-medium text-[#dc0000] transition hover:text-[#a90000]"
              onClick={handleLogout}
              type="button"
            >
              <img src="/assets/e2853.svg" alt="" width={22} height={22} />
              Sair
            </button>
          </div>
        </aside>

        <section className="min-w-0">{children}</section>
      </div>
    </main>
  )
}
