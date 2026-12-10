import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardShell from '../components/DashboardShell'
import { api, ApiError, type FormState } from '../lib/api'
import {
  Card,
  Field,
  GhostButton,
  PrimaryButton,
  inputClass,
  textareaClass,
} from '../components/resume/ui'
import type { CompanyPage } from '../lib/types'

export default function CompanyProfilePage() {
  const [company, setCompany] = useState<CompanyPage | null>(null)
  const [state, setState] = useState<FormState>({ ok: false, message: '' })
  const [saving, setSaving] = useState(false)

  const load = useCallback(() => {
    api<{ company: CompanyPage }>('/companies/profile')
      .then((data) => setCompany(data.company))
      .catch((error: Error) => setState({ ok: false, message: error.message }))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  function patch(next: Partial<CompanyPage>) {
    setCompany((current) => (current ? { ...current, ...next } : current))
  }

  async function save(body: Partial<CompanyPage> = {}, publish?: boolean) {
    if (!company) return
    setSaving(true)
    setState({ ok: false, message: '' })
    try {
      const payload: Record<string, unknown> = { ...company, ...body }
      if (publish !== undefined) payload.pagePublished = publish
      const data = await api<{ company: CompanyPage; message: string }>(
        '/companies/profile',
        { method: 'PATCH', body: payload },
      )
      setCompany(data.company)
      setState({ ok: true, message: publish === true ? 'Página publicada!' : data.message })
    } catch (error) {
      const err = error as ApiError
      setState({ ok: false, message: err.message, fieldErrors: err.fieldErrors })
    } finally {
      setSaving(false)
    }
  }

  const error = (field: string) => state.fieldErrors?.[field]

  if (!company) {
    return (
      <DashboardShell>
        <div className="rounded-xl border border-[#ededed] bg-white p-8">
          <p className="animate-pulse text-sm text-[#757575]">Carregando perfil da empresa...</p>
        </div>
      </DashboardShell>
    )
  }

  const pageUrl = `/empresa/${company.slug}`

  return (
    <DashboardShell>
      <header className="flex flex-wrap items-end justify-between gap-4 py-2">
        <div>
          <p className="text-sm text-[#757575]">{company.name}</p>
          <h1 className="mt-1 text-3xl font-semibold">Perfil e página da empresa</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`rounded-full px-3 py-1.5 text-xs font-medium ${
              company.published ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
            }`}
          >
            {company.published ? 'Página publicada' : 'Rascunho'}
          </span>
          <Link
            className="rounded-lg border border-[#005ddc] px-4 py-2.5 text-sm font-medium text-[#005ddc] transition hover:bg-[#eff5ff]"
            to={pageUrl}
          >
            Ver página pública
          </Link>
          {company.published ? (
            <GhostButton disabled={saving} onClick={() => void save({}, false)}>
              Despublicar
            </GhostButton>
          ) : (
            <PrimaryButton disabled={saving} onClick={() => void save({}, true)}>
              {saving ? 'Salvando...' : 'Publicar página'}
            </PrimaryButton>
          )}
        </div>
      </header>

      <p className="mt-3 rounded-lg border border-dashed border-[#9ec7ff] bg-[#eff5ff] px-4 py-3 text-xs text-[#003e93]">
        Sua página fica em <strong>{pageUrl}</strong> e aparece no diretório de empresas.
        Enquanto estiver em rascunho, só a sua conta consegue vê-la.
      </p>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <Card title="Dados da empresa">
            <div className="grid gap-4 md:grid-cols-2">
              <Field error={error('name')} label="Nome da empresa">
                <input
                  className={inputClass}
                  onChange={(event) => patch({ name: event.target.value })}
                  value={company.name}
                />
              </Field>
              <Field label="Segmento">
                <input
                  className={inputClass}
                  onChange={(event) => patch({ industry: event.target.value })}
                  placeholder="Fintech"
                  value={company.industry ?? ''}
                />
              </Field>
              <Field label="Localização">
                <input
                  className={inputClass}
                  onChange={(event) => patch({ location: event.target.value })}
                  placeholder="São Paulo, SP"
                  value={company.location ?? ''}
                />
              </Field>
              <Field label="Site">
                <input
                  className={inputClass}
                  onChange={(event) => patch({ website: event.target.value })}
                  placeholder="https://"
                  value={company.website ?? ''}
                />
              </Field>
              <Field
                className="md:col-span-2"
                hint="Texto curto usado no diretório de empresas."
                label="Descrição curta"
              >
                <textarea
                  className={textareaClass}
                  onChange={(event) => patch({ description: event.target.value })}
                  value={company.description ?? ''}
                />
              </Field>
            </div>
          </Card>

          <Card title="Apresentação">
            <div className="space-y-4">
              <Field
                hint="Texto que abre a sua página — conte a história da empresa."
                label="Sobre nós"
              >
                <textarea
                  className={`${textareaClass} min-h-40`}
                  onChange={(event) => patch({ about: event.target.value })}
                  value={company.about ?? ''}
                />
              </Field>
              <Field label="Missão e valores">
                <textarea
                  className={textareaClass}
                  onChange={(event) => patch({ mission: event.target.value })}
                  value={company.mission ?? ''}
                />
              </Field>
            </div>
          </Card>

          <Card
            action={
              <button
                className="rounded-lg border border-[#005ddc] px-3 py-1.5 text-xs font-medium text-[#005ddc] transition hover:bg-[#eff5ff]"
                onClick={() =>
                  patch({ highlights: [...company.highlights, { value: '', label: '' }] })
                }
                type="button"
              >
                + Adicionar destaque
              </button>
            }
            count={company.highlights.length}
            title="Destaques em números"
          >
            {company.highlights.length ? (
              <div className="space-y-3">
                {company.highlights.map((item, index) => (
                  <div className="grid gap-3 md:grid-cols-[140px_1fr_auto]" key={index}>
                    <input
                      className={inputClass}
                      onChange={(event) => {
                        const next = [...company.highlights]
                        next[index] = { ...next[index], value: event.target.value }
                        patch({ highlights: next })
                      }}
                      placeholder="100M+"
                      value={item.value}
                    />
                    <input
                      className={inputClass}
                      onChange={(event) => {
                        const next = [...company.highlights]
                        next[index] = { ...next[index], label: event.target.value }
                        patch({ highlights: next })
                      }}
                      placeholder="clientes na América Latina"
                      value={item.label}
                    />
                    <button
                      className="rounded-lg border border-[#f3c1c1] px-3 text-sm text-[#dc0000] hover:bg-[#ffeeee]"
                      onClick={() =>
                        patch({ highlights: company.highlights.filter((_, i) => i !== index) })
                      }
                      type="button"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-lg border border-dashed border-[#cbcbcb] p-4 text-center text-xs text-[#757575]">
                Nenhum destaque adicionado.
              </p>
            )}
          </Card>

          <Card
            action={
              <button
                className="rounded-lg border border-[#005ddc] px-3 py-1.5 text-xs font-medium text-[#005ddc] transition hover:bg-[#eff5ff]"
                onClick={() => patch({ benefits: [...company.benefits, ''] })}
                type="button"
              >
                + Adicionar benefício
              </button>
            }
            count={company.benefits.length}
            title="Benefícios"
          >
            {company.benefits.length ? (
              <div className="space-y-3">
                {company.benefits.map((benefit, index) => (
                  <div className="flex gap-3" key={index}>
                    <input
                      className={inputClass}
                      onChange={(event) => {
                        const next = [...company.benefits]
                        next[index] = event.target.value
                        patch({ benefits: next })
                      }}
                      placeholder="Plano de saúde sem coparticipação"
                      value={benefit}
                    />
                    <button
                      className="rounded-lg border border-[#f3c1c1] px-3 text-sm text-[#dc0000] hover:bg-[#ffeeee]"
                      onClick={() =>
                        patch({ benefits: company.benefits.filter((_, i) => i !== index) })
                      }
                      type="button"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-lg border border-dashed border-[#cbcbcb] p-4 text-center text-xs text-[#757575]">
                Nenhum benefício adicionado.
              </p>
            )}
          </Card>

          <Card
            action={
              <button
                className="rounded-lg border border-[#005ddc] px-3 py-1.5 text-xs font-medium text-[#005ddc] transition hover:bg-[#eff5ff]"
                onClick={() => patch({ social: [...company.social, { network: '', url: '' }] })}
                type="button"
              >
                + Adicionar rede
              </button>
            }
            count={company.social.length}
            title="Redes sociais"
          >
            {company.social.length ? (
              <div className="space-y-3">
                {company.social.map((item, index) => (
                  <div className="grid gap-3 md:grid-cols-[180px_1fr_auto]" key={index}>
                    <input
                      className={inputClass}
                      onChange={(event) => {
                        const next = [...company.social]
                        next[index] = { ...next[index], network: event.target.value }
                        patch({ social: next })
                      }}
                      placeholder="LinkedIn"
                      value={item.network}
                    />
                    <input
                      className={inputClass}
                      onChange={(event) => {
                        const next = [...company.social]
                        next[index] = { ...next[index], url: event.target.value }
                        patch({ social: next })
                      }}
                      placeholder="https://"
                      value={item.url}
                    />
                    <button
                      className="rounded-lg border border-[#f3c1c1] px-3 text-sm text-[#dc0000] hover:bg-[#ffeeee]"
                      onClick={() => patch({ social: company.social.filter((_, i) => i !== index) })}
                      type="button"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-lg border border-dashed border-[#cbcbcb] p-4 text-center text-xs text-[#757575]">
                Nenhuma rede social adicionada.
              </p>
            )}
          </Card>
        </div>

        <aside className="space-y-5">
          <section className="rounded-xl bg-[#222] p-6 text-white">
            <p className="text-xs text-white/60">Página própria</p>
            <h2 className="mt-3 text-2xl font-semibold">Monte a vitrine da sua empresa</h2>
            <p className="mt-4 text-sm leading-6 text-white/70">
              Apresentação, missão, benefícios e números — tudo o que o candidato vê antes de se
              candidatar às suas vagas.
            </p>
          </section>

          <section className="rounded-xl border border-[#ededed] bg-white p-6">
            <h3 className="font-semibold">Publicação</h3>
            <p className="mt-2 text-sm leading-6 text-[#757575]">
              {company.published
                ? 'Sua página está visível para todos no diretório e nas buscas.'
                : 'A página está em rascunho: apenas a sua conta consegue visualizá-la.'}
            </p>
            <div className="mt-4 grid gap-2">
              <PrimaryButton disabled={saving} onClick={() => void save()}>
                {saving ? 'Salvando...' : 'Salvar alterações'}
              </PrimaryButton>
              <Link
                className="rounded-lg bg-[#eff5ff] px-4 py-3 text-center text-sm font-medium text-[#005ddc]"
                to={pageUrl}
              >
                Pré-visualizar página
              </Link>
            </div>
          </section>
        </aside>
      </div>

      {state.message && (
        <p
          className={`mt-4 rounded-lg px-4 py-3 text-sm ${
            state.ok ? 'bg-green-50 text-green-700' : 'bg-[#ffeeee] text-[#a90000]'
          }`}
        >
          {state.message}
        </p>
      )}
    </DashboardShell>
  )
}
