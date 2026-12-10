import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import JobCard from '../components/JobCard'
import SiteFooter from '../components/SiteFooter'
import SiteHeader from '../components/SiteHeader'
import { api } from '../lib/api'
import { colorFor } from '../lib/format'
import type { Company, Job } from '../lib/types'

const categories = [
  ['a90dc.svg', 'Desenvolvedor Web', '724 vagas disponíveis'],
  ['7a4cb.svg', 'Desenvolvedor de Software', '171 vagas disponíveis'],
  ['edca9.svg', 'Analista de Testes', '300 vagas disponíveis'],
  ['44a5c.svg', 'Designer Gráfico', '560 vagas disponíveis'],
  ['d2ead.svg', 'Líder de Equipe', '324 vagas disponíveis'],
  ['192b3.svg', 'Designer UX', '271 vagas disponíveis'],
  ['c1a82.svg', 'Gerente de Projetos', '185 vagas disponíveis'],
  ['b9655.svg', 'Designer UI', '295 vagas disponíveis'],
]

const steps = [
  ['1', 'Crie sua conta', 'Monte o seu perfil em poucos minutos.'],
  ['2', 'Envie seu currículo', 'Mostre a experiência que faz a sua diferença.'],
  ['3', 'Encontre a vaga certa', 'Busque oportunidades alinhadas aos seus objetivos.'],
  ['4', 'Candidate-se', 'Envie o seu perfil e acompanhe cada candidatura.'],
]

export default function HomePage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [companies, setCompanies] = useState<Company[]>([])

  useEffect(() => {
    void api<{ jobs: Job[] }>('/jobs').then((data) => setJobs(data.jobs.slice(0, 6)))
    void api<{ companies: Company[] }>('/companies').then((data) =>
      setCompanies(data.companies.slice(0, 3)),
    )
  }, [])

  return (
    <main>
      <SiteHeader />

      <section className="overflow-hidden bg-[#eff5ff]">
        <div className="mx-auto grid min-h-[650px] max-w-[1232px] items-center gap-10 px-5 py-16 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="relative z-10">
            <h1 className="max-w-xl text-5xl font-semibold leading-[1.05] text-[#222] sm:text-6xl">
              O seu futuro começa com <span className="text-[#005ddc]">AkiVagas!</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-[#515151]">
              Descubra vagas que combinam com as suas habilidades e paixões. Dê o próximo passo na
              sua carreira com uma busca objetiva e um perfil que se destaca.
            </p>
            <form
              action="/jobs"
              className="mt-8 flex max-w-2xl flex-col gap-2 rounded-xl bg-white p-2 shadow-sm sm:flex-row"
            >
              <label className="flex h-12 flex-1 items-center gap-3 px-3">
                <img src="/assets/f4b63.svg" alt="" width={20} height={20} />
                <input
                  className="min-w-0 flex-1 outline-none"
                  name="q"
                  placeholder="Cargo ou palavra-chave"
                />
              </label>
              <label className="flex h-12 flex-1 items-center gap-3 border-t border-[#ededed] px-3 sm:border-t-0 sm:border-l">
                <img src="/assets/5d825.svg" alt="" width={20} height={20} />
                <input
                  className="min-w-0 flex-1 outline-none"
                  name="location"
                  placeholder="Localização"
                />
              </label>
              <button
                className="h-12 rounded-lg bg-[#005ddc] px-7 font-medium text-white transition hover:bg-[#004eb7]"
                type="submit"
              >
                Buscar
              </button>
            </form>
            <p className="mt-4 text-xs text-[#515151]">
              Junte-se aos profissionais que já estão construindo o próximo capítulo das suas
              carreiras.
            </p>
          </div>

          <div className="relative min-h-[470px]">
            <div className="absolute inset-x-8 bottom-0 top-6 rounded-[50%_50%_12%_12%] bg-[#cfe3ff]" />
            <img
              className="relative z-10 mx-auto h-[520px] w-auto object-contain object-bottom"
              src="/assets/e6991.png"
              alt="Profissional pronto para descobrir novas oportunidades"
              width={800}
              height={920}
            />
            <div className="absolute right-0 top-24 z-20 rounded-xl bg-white p-4 shadow-[0_12px_35px_rgba(1,70,177,0.14)]">
              <p className="text-xs text-[#757575]">Novas oportunidades</p>
              <p className="mt-1 font-semibold text-[#005ddc]">1.240+ vagas</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1232px] px-5 py-20">
        <div className="text-center">
          <h2 className="text-3xl font-semibold">Categorias em destaque</h2>
          <p className="mt-2 text-sm text-[#757575]">Encontre a função certa para a sua área</p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map(([icon, name, count]) => (
            <Link
              className="flex items-center gap-4 rounded-lg border border-[#ededed] p-4 transition hover:-translate-y-1 hover:border-[#9ec7ff] hover:shadow-sm"
              to={`/jobs?q=${encodeURIComponent(name)}`}
              key={name}
            >
              <span className="grid size-10 place-items-center rounded-lg bg-[#f4f4f4]">
                <img src={`/assets/${icon}`} alt="" width={22} height={22} />
              </span>
              <span>
                <strong className="block text-sm">{name}</strong>
                <small className="mt-1 block text-[#757575]">{count}</small>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-[#f9f9f9] py-20">
        <div className="mx-auto max-w-[1232px] px-5">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-3xl font-semibold">Novas vagas para você</h2>
              <p className="mt-2 text-sm text-[#757575]">
                Oportunidades fresquinhas de times em crescimento
              </p>
            </div>
            <Link className="text-sm font-medium text-[#005ddc]" to="/jobs">
              Ver mais →
            </Link>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job, index) => (
              <JobCard job={job} index={index} key={job.id} />
            ))}
            {jobs.length === 0 && (
              <p className="text-sm text-[#757575]">Carregando as vagas mais recentes...</p>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1232px] px-5 py-20">
        <div className="text-center">
          <h2 className="text-3xl font-semibold">Passos até o seu emprego dos sonhos</h2>
          <p className="mt-2 text-sm text-[#757575]">O caminho é simples</p>
        </div>
        <div className="mt-12 grid gap-8 md:grid-cols-4">
          {steps.map(([number, title, caption]) => (
            <div className="relative rounded-lg border border-[#ededed] p-6 pt-10" key={number}>
              <span className="absolute -top-7 grid size-14 place-items-center rounded-lg bg-[#eff5ff] text-lg font-medium text-[#005ddc]">
                {number}
              </span>
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-[#757575]">{caption}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#f9f9f9] py-20">
        <div className="mx-auto max-w-[1232px] px-5">
          <div className="flex items-end justify-between">
            <h2 className="text-3xl font-semibold">Empresas em destaque</h2>
            <Link className="text-sm text-[#005ddc]" to="/companies">
              Ver mais →
            </Link>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {companies.map((company, index) => (
              <Link
                className="rounded-lg border border-[#ededed] bg-white p-5 transition hover:border-[#9ec7ff] hover:shadow-sm"
                to={`/empresa/${company.slug}`}
                key={company.id}
              >
                <div className="flex items-center gap-4">
                  <span
                    className="grid size-14 place-items-center rounded-xl text-xl font-semibold text-white"
                    style={{ backgroundColor: colorFor(index) }}
                  >
                    {company.name.slice(0, 1)}
                  </span>
                  <div>
                    <h3 className="font-semibold">{company.name}</h3>
                    <p className="mt-1 text-xs text-[#757575]">{company.location}</p>
                  </div>
                </div>
                <p className="mt-5 line-clamp-2 text-sm leading-6 text-[#515151]">
                  {company.description}
                </p>
              </Link>
            ))}
            {companies.length === 0 && (
              <p className="text-sm text-[#757575]">Carregando empresas...</p>
            )}
          </div>
        </div>
      </section>

      <section className="overflow-hidden bg-[#eff5ff]">
        <div className="mx-auto grid max-w-[1232px] items-center gap-10 px-5 pt-14 md:grid-cols-2">
          <div className="pb-14">
            <h2 className="text-4xl font-semibold">Quer contratar?</h2>
            <p className="mt-5 max-w-lg leading-7 text-[#515151]">
              Crie a conta da sua empresa, publique vagas e convide recrutadores com um código
              de convite para gerenciar as candidaturas juntos.
            </p>
            <Link
              className="mt-7 inline-flex rounded-lg bg-[#005ddc] px-7 py-3 font-medium text-white"
              to="/signup"
            >
              Criar conta de empresa
            </Link>
          </div>
          <img
            className="mx-auto max-h-[380px] w-auto object-contain object-bottom"
            src="/assets/5a99f.png"
            alt="Recrutadora segurando um tablet"
            width={700}
            height={600}
          />
        </div>
      </section>

      <SiteFooter />
    </main>
  )
}
