import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import DashboardShell from '../components/DashboardShell'
import PostJobForm from '../components/PostJobForm'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'
import type { Job } from '../lib/types'

/** Edição de uma vaga já publicada (título, dados e etapas do processo). */
export default function JobEditPage() {
  const { slug } = useParams()
  const { user } = useAuth()
  const [job, setJob] = useState<Job | null>(null)
  const [error, setError] = useState('')

  const canEdit = user?.role === 'company' || user?.permissions?.postJobs === true

  useEffect(() => {
    if (!slug || !canEdit) return
    let cancelled = false
    setError('')
    setJob(null)

    void api<{ job: Job }>(`/jobs/${slug}`)
      .then((data) => {
        if (!cancelled) setJob(data.job)
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message)
      })

    return () => {
      cancelled = true
    }
  }, [slug, canEdit])

  if (!canEdit) {
    return (
      <DashboardShell>
        <div className="rounded-xl border border-dashed border-[#cbcbcb] bg-white p-12 text-center">
          <h1 className="text-xl font-semibold">Sem permissão para editar vagas</h1>
          <p className="mt-2 text-sm text-[#757575]">
            Peça à conta da empresa para liberar a permissão “Publicar vagas”.
          </p>
          <Link
            className="mt-5 inline-flex rounded-lg bg-[#005ddc] px-5 py-2.5 text-sm font-medium text-white"
            to="/dashboard/staff"
          >
            Voltar ao painel
          </Link>
        </div>
      </DashboardShell>
    )
  }

  return (
    <DashboardShell>
      <header className="py-2">
        <p className="text-sm text-[#757575]">{job ? job.companyName : 'Carregando vaga'}</p>
        <h1 className="mt-1 text-3xl font-semibold">Editar vaga</h1>
      </header>

      <section className="mt-7 rounded-xl border border-[#ededed] bg-white p-6 md:p-8">
        <div className="mb-7 border-b border-[#ededed] pb-5">
          <h2 className="text-xl font-semibold">Dados da vaga e etapas</h2>
          <p className="mt-2 text-sm text-[#757575]">
            Atualize a descrição, os requisitos e o processo seletivo que os candidatos veem.
          </p>
        </div>

        {error && (
          <p className="mb-5 rounded-lg bg-[#ffeeee] px-4 py-3 text-sm text-[#a90000]">{error}</p>
        )}

        {job ? (
          <PostJobForm job={job} />
        ) : (
          !error && (
            <p className="animate-pulse text-sm text-[#757575]">Carregando formulário...</p>
          )
        )}
      </section>
    </DashboardShell>
  )
}
