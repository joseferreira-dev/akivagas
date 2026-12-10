import DashboardShell from '../components/DashboardShell'
import ProfileForm from '../components/ProfileForm'
import { useAuth } from '../lib/auth'

export default function AccountPage() {
  const { user } = useAuth()
  if (!user) return null

  return (
    <DashboardShell>
      <header className="py-2">
        <p className="text-sm text-[#757575]">Informações pessoais</p>
        <h1 className="mt-1 text-3xl font-semibold">Configurações da conta</h1>
      </header>

      <div className="mt-7 grid gap-5 xl:grid-cols-[280px_1fr]">
        <aside className="h-fit rounded-xl border border-[#ededed] bg-white p-6 text-center">
          <span className="mx-auto grid size-32 place-items-center rounded-2xl bg-[#005ddc] text-4xl font-semibold text-white">
            {user.name.slice(0, 1)}
          </span>
          <h2 className="mt-5 text-xl font-semibold">{user.name}</h2>
          <p className="mt-2 text-sm capitalize text-[#757575]">
            {user.role === 'company'
              ? 'empresa'
              : user.role === 'recruiter'
                ? 'recrutador'
                : 'candidato'}
          </p>
          <span className="mt-5 inline-flex rounded-full bg-[#eff5ff] px-3 py-1.5 text-xs text-[#005ddc]">
            Conta ativa
          </span>
        </aside>

        <section className="rounded-xl border border-[#ededed] bg-white p-6 md:p-8">
          <div className="mb-7 border-b border-[#ededed] pb-5">
            <h2 className="text-xl font-semibold">Dados do perfil</h2>
            <p className="mt-2 text-sm text-[#757575]">
              Mantenha as suas informações atualizadas para receber oportunidades mais relevantes.
            </p>
          </div>
          <ProfileForm />
        </section>
      </div>
    </DashboardShell>
  )
}
