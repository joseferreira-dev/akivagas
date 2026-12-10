import { useState } from 'react'
import { api, type FormState } from '../lib/api'
import { ApiError, useAuth } from '../lib/auth'
import type { User } from '../lib/types'

const inputClass =
  'h-12 w-full rounded-lg border border-[#cbcbcb] px-4 outline-none focus:border-[#005ddc]'

export default function ProfileForm() {
  const { user, setUser } = useAuth()
  const [state, setState] = useState<FormState>({ ok: false, message: '' })
  const [pending, setPending] = useState(false)

  if (!user) return null

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget).entries())

    setPending(true)
    setState({ ok: false, message: '' })
    try {
      const response = await api<{ message: string; user: User }>('/auth/profile', {
        method: 'PATCH',
        body: data,
      })
      setUser(response.user)
      setState({ ok: true, message: response.message })
    } catch (error) {
      const err = error as ApiError
      setState({ ok: false, message: err.message, fieldErrors: err.fieldErrors })
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <label>
          <span className="mb-2 block text-sm font-medium">Nome completo</span>
          <input className={inputClass} defaultValue={user.name} name="name" />
        </label>
        <label>
          <span className="mb-2 block text-sm font-medium">E-mail</span>
          <input
            className="h-12 w-full rounded-lg border border-[#ededed] bg-[#f9f9f9] px-4 text-[#757575]"
            disabled
            value={user.email}
          />
        </label>
        <label>
          <span className="mb-2 block text-sm font-medium">Título profissional</span>
          <input
            className={inputClass}
            defaultValue={user.headline ?? ''}
            name="headline"
            placeholder="Designer de Produto"
          />
        </label>
        <label>
          <span className="mb-2 block text-sm font-medium">Localização</span>
          <input
            className={inputClass}
            defaultValue={user.location ?? ''}
            name="location"
            placeholder="São Paulo, SP"
          />
        </label>
        <label>
          <span className="mb-2 block text-sm font-medium">Telefone</span>
          <input
            className={inputClass}
            defaultValue={user.phone ?? ''}
            name="phone"
            placeholder="+55 (11) 91234-5678"
          />
        </label>
      </div>
      <label className="block">
        <span className="mb-2 block text-sm font-medium">Sobre mim</span>
        <textarea
          className="min-h-32 w-full rounded-lg border border-[#cbcbcb] p-4 outline-none focus:border-[#005ddc]"
          defaultValue={user.bio ?? ''}
          name="bio"
          placeholder="Conte sobre a sua experiência e os seus objetivos."
        />
      </label>
      {state.message && (
        <p className={`text-sm ${state.ok ? 'text-[#009e00]' : 'text-[#dc0000]'}`}>
          {state.message}
        </p>
      )}
      <button
        className="rounded-lg bg-[#005ddc] px-6 py-3 font-medium text-white disabled:opacity-60"
        disabled={pending}
        type="submit"
      >
        {pending ? 'Salvando...' : 'Salvar alterações'}
      </button>
    </form>
  )
}
