import { Link } from 'react-router-dom'
import { useAuth } from '../lib/auth'

export default function SiteHeader() {
  const { user, loading } = useAuth()
  const dashboardHref = user && user.role === 'candidate' ? '/dashboard' : '/dashboard/staff'

  return (
    <>
      <div className="bg-[#005ddc] py-2 text-center text-xs font-medium text-white">
        Mais de 20% mais rápido encontrando a vaga certa com o AkiVagas.
      </div>
      <header className="sticky top-0 z-30 border-b border-[#ededed] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-20 max-w-[1232px] items-center justify-between gap-5 px-5">
          <Link to="/" aria-label="Página inicial do AkiVagas" className="flex items-center gap-2">
            <span className="font-display text-2xl font-bold text-[#005ddc]">Aki</span>
            <span className="font-display text-2xl font-bold text-[#222]">Vagas</span>
          </Link>
          <nav className="hidden items-center gap-7 text-sm font-medium text-[#222] md:flex">
            <Link className="transition-colors hover:text-[#005ddc]" to="/">
              Início
            </Link>
            <Link className="transition-colors hover:text-[#005ddc]" to="/jobs">
              Buscar vagas
            </Link>
            <Link className="transition-colors hover:text-[#005ddc]" to="/companies">
              Empresas
            </Link>
            <Link className="transition-colors hover:text-[#005ddc]" to="/dashboard/resume">
              Criar currículo
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            {loading ? (
              <span className="h-9 w-24 animate-pulse rounded-lg bg-[#f4f4f4]" />
            ) : user ? (
              <>
                <Link
                  className="hidden text-sm text-[#515151] sm:block"
                  to={dashboardHref}
                >
                  {user.name}
                </Link>
                <Link
                  className="rounded-lg bg-[#005ddc] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#004eb7]"
                  to={dashboardHref}
                >
                  Painel
                </Link>
              </>
            ) : (
              <>
                <Link className="text-sm font-medium text-[#515151]" to="/login">
                  Entrar
                </Link>
                <Link
                  className="rounded-lg bg-[#005ddc] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#004eb7]"
                  to="/signup"
                >
                  Cadastre-se
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
    </>
  )
}
