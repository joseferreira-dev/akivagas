import { useCallback, useEffect, useState } from 'react'
import DashboardShell from '../components/DashboardShell'
import ResumeEditor from '../components/resume/ResumeEditor'
import ResumePreview from '../components/resume/ResumePreview'
import { fetchResume } from '../lib/resume'
import type { Resume as ResumeData, ResumeProfile } from '../lib/resume'

interface Draft {
  profile: ResumeProfile
  skills: string[]
}

export default function ResumePage() {
  const [resume, setResume] = useState<ResumeData | null>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const load = useCallback(() => {
    setError('')
    fetchResume()
      .then((data) => setResume(data.resume))
      .catch((err: Error) => setError(err.message))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  // Rascunho do editor: mantém o preview atualizando enquanto o usuário digita.
  const applyDraft = useCallback((next: Draft) => {
    setDraft((current) =>
      current && JSON.stringify(current) === JSON.stringify(next) ? current : next,
    )
  }, [])

  const previewResume =
    resume && draft ? { ...resume, profile: draft.profile, skills: draft.skills } : resume

  const slug = resume?.slug ?? ''
  const publicUrl = slug
    ? `${typeof window === 'undefined' ? '' : window.location.origin}/curriculo/${slug}`
    : ''

  async function copyLink() {
    if (!publicUrl) return
    try {
      await navigator.clipboard.writeText(publicUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <DashboardShell>
      <header className="flex flex-wrap items-end justify-between gap-4 py-2">
        <div>
          <p className="text-sm text-[#757575]">Construtor de currículo</p>
          <h1 className="mt-1 text-3xl font-semibold">Meu currículo</h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            className="rounded-lg border border-[#005ddc] px-4 py-2.5 text-sm font-medium text-[#005ddc] transition hover:bg-[#eff5ff]"
            onClick={() => window.print()}
            type="button"
          >
            Imprimir / Salvar PDF
          </button>
          <button
            className="rounded-lg bg-[#005ddc] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#004eb7] disabled:opacity-60"
            disabled={!publicUrl}
            onClick={() => void copyLink()}
            type="button"
          >
            {copied ? 'Link copiado!' : 'Copiar link público'}
          </button>
        </div>
      </header>

      {publicUrl && (
        <p className="mt-3 rounded-lg border border-dashed border-[#9ec7ff] bg-[#eff5ff] px-4 py-3 text-xs text-[#003e93]">
          Link público do seu currículo (compartilhe com recrutadores):{' '}
          <a className="font-semibold underline" href={publicUrl}>
            {publicUrl}
          </a>
        </p>
      )}

      {error && (
        <p className="mt-4 rounded-lg bg-[#ffeeee] px-4 py-3 text-sm text-[#a90000]">{error}</p>
      )}

      <div className="mt-6 grid gap-5 xl:grid-cols-2">
        <div>
          {resume ? (
            <ResumeEditor onDraft={applyDraft} reload={load} resume={resume} />
          ) : (
            <div className="rounded-xl border border-[#ededed] bg-white p-8">
              <p className="animate-pulse text-sm text-[#757575]">Carregando currículo...</p>
            </div>
          )}
        </div>

        <div className="h-fit xl:sticky xl:top-6">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[#a5a5a5]">
            Pré-visualização
          </p>
          {previewResume ? (
            <ResumePreview resume={previewResume} />
          ) : (
            <div className="h-96 animate-pulse rounded-xl bg-white" />
          )}
        </div>
      </div>
    </DashboardShell>
  )
}
