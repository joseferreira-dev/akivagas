import { Link } from 'react-router-dom'
import SiteFooter from '../components/SiteFooter'
import SiteHeader from '../components/SiteHeader'

export default function NotFoundPage() {
  return (
    <main>
      <SiteHeader />
      <section className="mx-auto max-w-[1232px] px-5 py-24 text-center">
        <p className="text-sm font-medium text-[#005ddc]">Erro 404</p>
        <h1 className="mt-3 text-4xl font-semibold">Página não encontrada</h1>
        <p className="mt-4 text-[#757575]">
          O endereço que você acessou não existe ou foi movido.
        </p>
        <Link
          className="mt-8 inline-flex rounded-lg bg-[#005ddc] px-6 py-3 font-medium text-white transition hover:bg-[#004eb7]"
          to="/"
        >
          Voltar para o início
        </Link>
      </section>
      <SiteFooter />
    </main>
  )
}
