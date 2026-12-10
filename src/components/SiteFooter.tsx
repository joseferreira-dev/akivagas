import { Link } from 'react-router-dom'

const footerLinks = [
  { to: '/jobs', label: 'Buscar vagas' },
  { to: '/dashboard/resume', label: 'Criar currículo' },
  { to: '/companies', label: 'Buscar empresa' },
  { to: '/signup', label: 'Criar conta' },
]

const socials = ['052ad.svg', '9dc45.svg', '09b49.svg', '58474.svg', 'f9d9f.svg']

export default function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-[#cbcbcb] bg-white">
      <div className="mx-auto grid max-w-[1232px] gap-10 px-5 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-2xl font-bold">
            <span className="text-[#005ddc]">Aki</span>
            <span className="text-[#222]">Vagas</span>
          </p>
          <p className="mt-4 max-w-sm text-sm leading-6 text-[#515151]">
            O AkiVagas conecta profissionais talentosos a times ambiciosos com busca rápida,
            perfis profissionais e uma experiência de contratação focada.
          </p>
        </div>
        <div>
          <h3 className="font-medium text-lg">Nossos serviços</h3>
          <div className="mt-5 grid gap-3 text-sm text-[#515151]">
            {footerLinks.map((link) => (
              <Link
                className="transition-colors hover:text-[#005ddc]"
                to={link.to}
                key={link.to}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <h3 className="font-medium text-lg">Fale conosco</h3>
          <p className="mt-5 text-sm text-[#515151]">Av. Paulista, 1000 — São Paulo, SP</p>
          <p className="mt-3 text-sm text-[#515151]">11 4002-8922</p>
          <div className="mt-5 flex gap-3">
            {socials.map((icon) => (
              <span className="grid size-8 place-items-center rounded-lg bg-[#f4f4f4]" key={icon}>
                <img src={`/assets/${icon}`} alt="" width={20} height={20} />
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="bg-[#ededed] px-5 py-5 text-center text-xs text-[#515151]">
        AkiVagas Copyright © 2026
      </div>
    </footer>
  )
}
