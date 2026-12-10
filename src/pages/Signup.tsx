import AuthForm from '../components/AuthForm'

export default function SignupPage() {
  return (
    <main className="grid min-h-dvh bg-white lg:grid-cols-[0.78fr_1.22fr]">
      <section className="flex items-center justify-center px-6 py-12">
        <AuthForm mode="signup" />
      </section>
      <section className="relative m-4 hidden overflow-hidden rounded-2xl lg:block">
        <img
          className="absolute inset-0 size-full object-cover"
          src="/assets/23ffa.jpg"
          alt="Profissional começando uma nova jornada de carreira"
        />
        <div className="absolute inset-x-10 bottom-10 rounded-2xl bg-white/85 p-6 backdrop-blur-xl">
          <p className="text-lg font-medium">Um perfil. Todas as oportunidades.</p>
          <p className="mt-3 leading-7 text-[#515151]">
            Crie um perfil de candidato ou monte um espaço de contratação para começar a recrutar.
          </p>
        </div>
      </section>
    </main>
  )
}
