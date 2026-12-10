import { useCallback, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import DashboardShell from '../components/DashboardShell'
import { api, type FormState } from '../lib/api'
import { useAuth } from '../lib/auth'
import type { Permissions, TeamData, TeamMember } from '../lib/types'

const permissionLabels: Array<{ key: keyof Permissions; label: string; hint: string }> = [
  { key: 'postJobs', label: 'Publicar vagas', hint: 'Cria e edita vagas da empresa' },
  { key: 'manageStages', label: 'Gerenciar etapas', hint: 'Move candidatos no funil' },
  { key: 'viewCandidates', label: 'Ver candidatos', hint: 'Acessa a lista de candidatos' },
]

export default function TeamPage() {
  const { user } = useAuth()
  const [data, setData] = useState<TeamData | null>(null)
  const [state, setState] = useState<FormState>({ ok: false, message: '' })
  const [copied, setCopied] = useState(false)

  const load = useCallback(() => {
    void api<TeamData>('/dashboard/team')
      .then(setData)
      .catch(() => setData(null))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  if (user && user.role !== 'company') {
    return <Navigate to="/dashboard/staff" replace />
  }

  async function togglePermission(member: TeamMember, key: keyof Permissions) {
    setState({ ok: false, message: '' })
    try {
      const next = { ...member.permissions, [key]: !member.permissions[key] }
      const response = await api<{ message: string }>(`/dashboard/team/${member.id}`, {
        method: 'PATCH',
        body: next,
      })
      setState({ ok: true, message: response.message })
      load()
    } catch (error) {
      setState({ ok: false, message: (error as Error).message })
    }
  }

  async function removeRecruiter(member: TeamMember) {
    if (!window.confirm(`Remover ${member.name} da empresa?`)) return
    setState({ ok: false, message: '' })
    try {
      const response = await api<{ message: string }>(`/dashboard/team/${member.id}`, {
        method: 'DELETE',
      })
      setState({ ok: true, message: response.message })
      load()
    } catch (error) {
      setState({ ok: false, message: (error as Error).message })
    }
  }

  async function copyInvite() {
    if (!data?.company.inviteCode) return
    try {
      await navigator.clipboard.writeText(data.company.inviteCode)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setState({ ok: false, message: `Código: ${data.company.inviteCode}` })
    }
  }

  return (
    <DashboardShell>
      <header className="py-2">
        <p className="text-sm text-[#757575]">{data?.company.name ?? 'Equipe'}</p>
        <h1 className="mt-1 text-3xl font-semibold">Recrutadores da empresa</h1>
      </header>

      <section className="mt-7 rounded-xl border border-[#ededed] bg-[#eff5ff] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-semibold text-[#003e93]">Código de convite</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#515151]">
              Compartilhe este código com quem quiser entrar como recrutador. No cadastro, a
              pessoa escolhe <strong>Recrutador</strong> e informa o código para vincular a
              conta à empresa.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-lg border border-dashed border-[#005ddc] bg-white px-4 py-3 font-medium tracking-widest text-[#005ddc]">
              {data?.company.inviteCode ?? '—'}
            </span>
            <button
              className="rounded-lg bg-[#005ddc] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#004eb7]"
              onClick={copyInvite}
              type="button"
            >
              {copied ? 'Copiado!' : 'Copiar'}
            </button>
          </div>
        </div>
      </section>

      <section className="mt-5 overflow-hidden rounded-xl border border-[#ededed] bg-white">
        <div className="border-b border-[#ededed] p-5">
          <h2 className="font-semibold">Permissões por recrutador</h2>
          <p className="mt-1 text-xs text-[#757575]">
            A conta da empresa sempre tem todas as permissões.
          </p>
        </div>

        {data && data.recruiters.length ? (
          <div className="divide-y divide-[#ededed]">
            {data.recruiters.map((member) => (
              <div className="p-5" key={member.id}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium">{member.name}</p>
                    <p className="mt-1 truncate text-xs text-[#757575]">
                      {member.email}
                      {member.headline ? ` · ${member.headline}` : ''}
                    </p>
                  </div>
                  <button
                    className="text-xs font-medium text-[#dc0000] hover:underline"
                    onClick={() => removeRecruiter(member)}
                    type="button"
                  >
                    Remover da empresa
                  </button>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {permissionLabels.map((permission) => (
                    <label
                      className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#ededed] p-3 transition hover:border-[#9ec7ff]"
                      key={permission.key}
                    >
                      <input
                        checked={member.permissions[permission.key]}
                        className="mt-0.5 size-4 accent-[#005ddc]"
                        onChange={() => togglePermission(member, permission.key)}
                        type="checkbox"
                      />
                      <span>
                        <span className="block text-sm font-medium">{permission.label}</span>
                        <span className="mt-1 block text-[11px] leading-4 text-[#757575]">
                          {permission.hint}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center">
            <p className="font-medium">Nenhum recrutador vinculado</p>
            <p className="mt-2 text-sm text-[#757575]">
              Envie o código de convite acima para começar a montar a sua equipe.
            </p>
          </div>
        )}
      </section>

      {state.message && (
        <p
          className={`mt-4 rounded-lg px-4 py-3 text-sm ${
            state.ok ? 'bg-green-50 text-green-700' : 'bg-[#ffeeee] text-[#a90000]'
          }`}
        >
          {state.message}
        </p>
      )}

      <p className="mt-4 text-xs text-[#a5a5a5]">
        Logado como {user?.name} (conta da empresa).
      </p>
    </DashboardShell>
  )
}
