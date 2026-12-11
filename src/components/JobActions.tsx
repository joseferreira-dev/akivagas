import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, type FormState } from '../lib/api'
import { useAuth } from '../lib/auth'

interface Props {
  jobId: number
  applied: boolean
  saved: boolean
}

export default function JobActions({ jobId, applied: initialApplied, saved: initialSaved }: Props) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [applied, setApplied] = useState(initialApplied)
  const [saved, setSaved] = useState(initialSaved)
  const [state, setState] = useState<FormState>({ ok: false, message: '' })
  const [pending, setPending] = useState<'apply' | 'save' | null>(null)

  function requireCandidate() {
    if (!user) {
      navigate('/login')
      return false
    }
    if (user.role === 'company') {
      setState({
        ok: false,
        message: 'Contas de empresa não se candidatam — use uma conta de candidato ou recrutador.',
      })
      return false
    }
    return true
  }

  async function handleApply() {
    if (!requireCandidate()) return
    setPending('apply')
    setState({ ok: false, message: '' })
    try {
      const data = await api<{ message: string }>(`/jobs/${jobId}/apply`, { method: 'POST' })
      setApplied(true)
      setState({ ok: true, message: data.message })
    } catch (error) {
      const err = error as Error
      setState({ ok: false, message: err.message })
    } finally {
      setPending(null)
    }
  }

  async function handleSave() {
    if (!requireCandidate()) return
    setPending('save')
    setState({ ok: false, message: '' })
    try {
      const data = await api<{ message: string; saved: boolean }>(`/jobs/${jobId}/save`, {
        method: 'POST',
      })
      setSaved(data.saved)
      setState({ ok: true, message: data.message })
    } catch (error) {
      const err = error as Error
      setState({ ok: false, message: err.message })
    } finally {
      setPending(null)
    }
  }

  return (
    <div className="space-y-3">
      <button
        className="h-12 w-full rounded-lg bg-[#005ddc] px-6 font-medium text-white transition hover:bg-[#004eb7] disabled:opacity-60"
        disabled={applied || pending === 'apply'}
        onClick={handleApply}
        type="button"
      >
        {applied ? 'Candidatura enviada' : pending === 'apply' ? 'Enviando...' : 'Candidatar-se'}
      </button>
      <button
        className="h-12 w-full rounded-lg border border-[#005ddc] px-6 font-medium text-[#005ddc] transition hover:bg-[#eff5ff] disabled:opacity-60"
        disabled={pending === 'save'}
        onClick={handleSave}
        type="button"
      >
        {pending === 'save' ? 'Salvando...' : saved ? 'Remover dos salvos' : 'Salvar vaga'}
      </button>
      {state.message && (
        <p className="rounded-lg bg-[#eff5ff] p-3 text-sm text-[#003e93]">{state.message}</p>
      )}
    </div>
  )
}
