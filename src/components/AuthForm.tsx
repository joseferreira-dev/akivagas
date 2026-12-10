import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError, useAuth } from '../lib/auth'
import type { FormState } from '../lib/api'
import type { Role } from '../lib/types'

export interface DemoAccount {
  label: string
  email: string
  password: string
}

interface Props {
  mode: 'login' | 'signup'
  demoAccounts?: DemoAccount[]
}

const roleOptions: Array<{ value: Role; label: string; hint: string }> = [
  { value: 'candidate', label: 'Candidato', hint: 'Procuro vagas' },
  { value: 'recruiter', label: 'Recrutador', hint: 'Publico e acompanho vagas' },
  { value: 'company', label: 'Empresa', hint: 'Contrato e gerencio a equipe' },
]

const inputClass =
  'h-14 w-full rounded-lg border border-[#a5a5a5] px-4 outline-none transition focus:border-[#005ddc] focus:ring-2 focus:ring-[#cfe3ff]'

export default function AuthForm({ mode, demoAccounts = [] }: Props) {
  const { login, signup } = useAuth()
  const navigate = useNavigate()
  const [state, setState] = useState<FormState>({ ok: false, message: '' })
  const [pending, setPending] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<Role>('candidate')

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const value = (key: string) => String(new FormData(form).get(key) ?? '').trim()

    setPending(true)
    setState({ ok: false, message: '' })
    try {
      if (mode === 'login') {
        await login(email.trim(), password)
      } else {
        await signup({
          role,
          name: value('name'),
          email: email.trim(),
          password,
          companyName: value('companyName'),
          industry: value('industry'),
          location: value('location'),
          inviteCode: value('inviteCode'),
        })
      }
      navigate('/dashboard', { replace: true })
    } catch (error) {
      const err = error as ApiError
      setState({ ok: false, message: err.message, fieldErrors: err.fieldErrors })
    } finally {
      setPending(false)
    }
  }

  const error = (field: string) =>
    state.fieldErrors?.[field] ? (
      <span className="mt-1 block text-xs text-[#dc0000]">{state.fieldErrors[field]}</span>
    ) : null

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-[420px] space-y-6">
      <div className="text-center">
        <p className="font-display text-3xl font-bold">
          <span className="text-[#005ddc]">Aki</span>
          <span className="text-[#222]">Vagas</span>
        </p>
        <p className="mt-4 text-sm text-[#757575]">
          {mode === 'login' ? 'Novo por aqui?' : 'Já tem uma conta?'}{' '}
          <Link
            className="font-semibold text-[#005ddc]"
            to={mode === 'login' ? '/signup' : '/login'}
          >
            {mode === 'login' ? 'Criar conta' : 'Entrar'}
          </Link>
        </p>
      </div>

      {mode === 'signup' && (
        <>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Quero me cadastrar como</legend>
            <div className="grid grid-cols-3 gap-2">
              {roleOptions.map((option) => (
                <label
                  className="cursor-pointer rounded-lg border border-[#ededed] p-3 text-center transition has-checked:border-[#005ddc] has-checked:bg-[#eff5ff]"
                  key={option.value}
                >
                  <input
                    checked={role === option.value}
                    className="sr-only"
                    name="role"
                    onChange={() => setRole(option.value)}
                    type="radio"
                    value={option.value}
                  />
                  <span className="block text-sm font-medium">{option.label}</span>
                  <span className="mt-1 block text-[11px] leading-4 text-[#757575]">
                    {option.hint}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <label className="block">
            <span className="mb-2 block text-sm font-medium">Nome completo</span>
            <input className={inputClass} name="name" placeholder="Seu nome" />
            {error('name')}
          </label>

          {role === 'company' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="mb-2 block text-sm font-medium">Nome da empresa</span>
                <input
                  className={inputClass}
                  name="companyName"
                  placeholder="Ex.: Acme Brasil"
                />
                {error('companyName')}
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium">Segmento</span>
                <input
                  className={inputClass}
                  name="industry"
                  placeholder="Tecnologia"
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium">Localização</span>
                <input
                  className={inputClass}
                  name="location"
                  placeholder="São Paulo, SP"
                />
              </label>
            </div>
          )}

          {role === 'recruiter' && (
            <label className="block">
              <span className="mb-2 block text-sm font-medium">Código de convite da empresa</span>
              <input
                className={`${inputClass} uppercase tracking-widest`}
                name="inviteCode"
                placeholder="AKI-XXXXXX"
              />
              {error('inviteCode')}
              <span className="mt-2 block text-xs text-[#757575]">
                Peça o código para a conta da empresa que está contratando.
              </span>
            </label>
          )}
        </>
      )}

      <label className="block">
        <span className="mb-2 block text-sm font-medium">E-mail</span>
        <input
          autoComplete="email"
          className={inputClass}
          name="email"
          onChange={(event) => setEmail(event.target.value)}
          placeholder="voce@exemplo.com"
          type="email"
          value={email}
        />
        {error('email')}
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-medium">Senha</span>
        <input
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          className={inputClass}
          name="password"
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Pelo menos 8 caracteres"
          type="password"
          value={password}
        />
        {error('password')}
      </label>

      {state.message && (
        <p className="rounded-lg bg-[#ffeeee] px-4 py-3 text-sm text-[#a90000]">{state.message}</p>
      )}

      {mode === 'login' && demoAccounts.length > 0 && (
        <div className="rounded-lg border border-[#ededed] bg-[#f9f9f9] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#757575]">
            Contas de demonstração
          </p>
          <div className="mt-3 grid gap-2">
            {demoAccounts.map((account) => (
              <button
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#ededed] bg-white px-3 py-2.5 text-left text-xs transition hover:border-[#005ddc]"
                key={account.email}
                onClick={() => {
                  setEmail(account.email)
                  setPassword(account.password)
                  setState({ ok: false, message: '' })
                }}
                type="button"
              >
                <span className="font-semibold text-[#222]">{account.label}</span>
                <span className="text-[#757575]">
                  {account.email} · {account.password}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        className="h-14 w-full rounded-lg bg-[#005ddc] text-lg font-medium text-white transition hover:bg-[#004eb7] disabled:opacity-60"
        disabled={pending}
        type="submit"
      >
        {pending ? 'Aguarde...' : mode === 'login' ? 'Entrar' : 'Criar conta'}
      </button>
    </form>
  )
}
