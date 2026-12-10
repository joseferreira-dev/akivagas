import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ResumePreview from '../components/resume/ResumePreview'
import { api } from '../lib/api'
import type { Resume } from '../lib/resume'

/** Currículo público e somente-leitura (/curriculo/:slug). */
export default function PublicResumePage() {
  const { slug } = useParams()
  const [resume, setResume] = useState<Resume | null>(null)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!slug) return
    let cancelled = false
    setResume(null)
    setNotFound(false)

    void api<{ resume: Resume }>(`/resume/public/${slug}`)
      .then((data) => {
        if (!cancelled) setResume(data.resume)
      })
      .catch(() => {
        if (!cancelled) setNotFound(true)
      })

    return () => {
      cancelled = true
    }
  }, [slug])

  return (
    <main className="min-h-dvh bg-[#f9f9f9]">
      <header className="border-b border-[#ededed] bg-white">
        <div className="mx-auto flex h-16 max-w-[1232px] items-center justify-between gap-4 px-5">
          <Link className="font-display text-lg font-bold" to="/">
            <span className="text-[#005ddc]">Aki</span>
            <span className="text-[#222]">Vagas</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-[#757575] sm:block">Currículo público</span>
            <button
              className="rounded-lg border border-[#005ddc] px-4 py-2 text-sm font-medium text-[#005ddc] transition hover:bg-[#eff5ff]"
              onClick={() => window.print()}
              type="button"
            >
              Imprimir / Salvar PDF
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1232px] px-5 py-10">
        <div className="mx-auto max-w-[860px]">
          {resume ? (
            <ResumePreview resume={resume} />
          ) : notFound ? (
            <div className="rounded-xl border border-dashed border-[#cbcbcb] bg-white p-14 text-center">
              <h1 className="text-2xl font-semibold">Currículo não encontrado</h1>
              <p className="mt-3 text-sm text-[#757575]">
                O link pode estar incorreto ou o candidato deixou de compartilhar o currículo.
              </p>
              <Link
                className="mt-6 inline-flex rounded-lg bg-[#005ddc] px-5 py-3 font-medium text-white"
                to="/"
              >
                Ir para o AkiVagas
              </Link>
            </div>
          ) : (
            <div className="h-[480px] animate-pulse rounded-xl bg-white" />
          )}
        </div>
      </div>
    </main>
  )
}
