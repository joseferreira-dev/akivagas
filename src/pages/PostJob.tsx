import DashboardShell from '../components/DashboardShell'
import PostJobForm from '../components/PostJobForm'
import { useAuth } from '../lib/auth'

export default function PostJobPage() {
  const { user } = useAuth()

  return (
    <DashboardShell>
      <header className="py-2">
        <p className="text-sm text-[#757575]">
          Publicando em {user?.companyName ?? 'sua empresa'}
        </p>
        <h1 className="mt-1 text-3xl font-semibold">Publicar uma vaga</h1>
      </header>

      <section className="mt-7 rounded-xl border border-[#ededed] bg-white p-6 md:p-8">
        <div className="mb-7 border-b border-[#ededed] pb-5">
          <h2 className="text-xl font-semibold">Dados da vaga</h2>
          <p className="mt-2 text-sm text-[#757575]">
            A vaga será publicada com o nome da sua empresa e ficará visível para todos os
            candidatos.
          </p>
        </div>
        <PostJobForm />
      </section>
    </DashboardShell>
  )
}
