import AuthForm from '../components/AuthForm'
import type { DemoAccount } from '../components/AuthForm'

const demoAccounts: DemoAccount[] = [
  { label: 'Candidato', email: 'candidato@akivagas.com', password: 'senha1234' },
  { label: 'Empresa', email: 'empresa@akivagas.com', password: 'senha1234' },
  { label: 'Recrutador', email: 'recrutador@akivagas.com', password: 'senha1234' },
]

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh bg-white lg:grid-cols-[0.78fr_1.22fr]">
      <section className="flex items-center justify-center px-6 py-16">
        <AuthForm mode="login" demoAccounts={demoAccounts} />
      </section>
      <section className="relative m-4 hidden overflow-hidden rounded-2xl lg:block">
        <img
          className="absolute inset-0 size-full object-cover"
          src="/assets/23ffa.jpg"
          alt="Pessoa procurando emprego em um escritório moderno"
        />
        <div className="absolute inset-x-10 bottom-10 rounded-2xl bg-white/85 p-6 backdrop-blur-xl">
          <p className="text-lg font-medium">Mariana Costa</p>
          <p className="mt-1 text-xs text-[#757575]">Candidata</p>
          <p className="mt-5 leading-7 text-[#222]">
            “Cada etapa do processo foi cuidadosa. As entrevistas começaram preparadas e o foco
            estava no que eu poderia me tornar.”
          </p>
        </div>
      </section>
    </main>
  )
}
