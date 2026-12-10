import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import SiteFooter from '../components/SiteFooter'
import SiteHeader from '../components/SiteHeader'
import { api } from '../lib/api'
import { colorFor } from '../lib/format'
import type { Company } from '../lib/types'

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([])

  useEffect(() => {
    void api<{ companies: Company[] }>('/companies').then((data) => setCompanies(data.companies))
  }, [])

  return (
    <main>
      <SiteHeader />
      <section className="mx-auto max-w-[1232px] px-5 py-16">
        <h1 className="text-4xl font-semibold">Conheça as empresas</h1>
        <p className="mt-3 max-w-2xl leading-7 text-[#757575]">
          Saiba mais sobre os times por trás das vagas abertas e encontre um lugar que combine com
          a forma como você quer crescer.
        </p>

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {companies.map((company, index) => (
            <Link
              className="group rounded-xl border border-[#ededed] p-6 transition hover:-translate-y-1 hover:border-[#9ec7ff] hover:shadow-sm"
              to={`/empresa/${company.slug}`}
              key={company.id}
            >
              <div
                className="grid size-16 place-items-center rounded-xl text-2xl font-semibold text-white"
                style={{ backgroundColor: colorFor(index) }}
              >
                {company.name.slice(0, 1)}
              </div>
              <h2 className="mt-5 text-xl font-semibold">{company.name}</h2>
              <p className="mt-2 text-sm text-[#757575]">
                {company.industry} · {company.location}
              </p>
              <p className="mt-5 line-clamp-3 text-sm leading-6 text-[#515151]">
                {company.description}
              </p>
              <span className="mt-6 flex items-center justify-between text-sm font-medium text-[#005ddc]">
                Conhecer empresa →
                <span className="text-xs font-normal text-[#757575]">
                  {company.openJobs} vaga{company.openJobs === 1 ? '' : 's'}
                </span>
              </span>
            </Link>
          ))}
          {companies.length === 0 && (
            <p className="text-sm text-[#757575]">Carregando empresas...</p>
          )}
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}
