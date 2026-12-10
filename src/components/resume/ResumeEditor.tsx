import { useEffect, useRef, useState } from 'react'
import type { Resume, ResumeProfile } from '../../lib/resume'
import { saveResumeProfile } from '../../lib/resume'
import { ApiError } from '../../lib/api'
import { Card, Field, GhostButton, PrimaryButton, inputClass, textareaClass } from './ui'
import ItemSection from './ItemSection'
import {
  emptyCertification,
  emptyEducation,
  emptyExperience,
  emptyLanguage,
  emptyProject,
} from '../../lib/resume'
import type {
  Certification,
  Education,
  Experience,
  Language,
  Project,
} from '../../lib/resume'

interface Props {
  resume: Resume
  /** Empurra o rascunho para a página, mantendo o preview ao vivo. */
  onDraft: (draft: { profile: ResumeProfile; skills: string[] }) => void
  reload: () => Promise<void> | void
}

function toFormProfile(profile: ResumeProfile) {
  return {
    name: profile.name ?? '',
    headline: profile.headline ?? '',
    location: profile.location ?? '',
    phone: profile.phone ?? '',
    website: profile.website ?? '',
    bio: profile.bio ?? '',
  }
}

export default function ResumeEditor({ resume, onDraft, reload }: Props) {
  const [profile, setProfile] = useState(() => toFormProfile(resume.profile))
  const [skills, setSkills] = useState<string[]>(resume.skills)
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({})
  const [profileMessage, setProfileMessage] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)
  const [skillInput, setSkillInput] = useState('')
  const [skillMessage, setSkillMessage] = useState('')
  const [savingSkills, setSavingSkills] = useState(false)
  const dirtyRef = useRef(false)

  // Envia o rascunho para a página (preview atualiza ao digitar).
  useEffect(() => {
    onDraft({ profile: { email: resume.profile.email, ...profile }, skills })
  }, [profile, skills, onDraft, resume.profile.email])

  // Adota os valores do servidor quando não há edições pendentes.
  useEffect(() => {
    if (dirtyRef.current) return
    setProfile(toFormProfile(resume.profile))
    setSkills(resume.skills)
  }, [resume])

  function updateProfile(patch: Partial<typeof profile>) {
    dirtyRef.current = true
    setProfile((current) => ({ ...current, ...patch }))
  }

  async function saveProfile() {
    setSavingProfile(true)
    setProfileErrors({})
    setProfileMessage('')
    try {
      await saveResumeProfile(profile)
      dirtyRef.current = false
      setProfileMessage('Perfil salvo.')
      await reload()
    } catch (error) {
      const err = error as ApiError
      setProfileErrors(err.fieldErrors ?? {})
      setProfileMessage(err.message)
    } finally {
      setSavingProfile(false)
    }
  }

  async function persistSkills(next: string[]) {
    setSavingSkills(true)
    setSkillMessage('')
    try {
      await saveResumeProfile({ skills: next })
      setSkills(next)
      await reload()
    } catch (error) {
      setSkillMessage((error as Error).message)
    } finally {
      setSavingSkills(false)
    }
  }

  function addSkill(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = skillInput.trim()
    if (!value) return
    if (skills.some((item) => item.toLowerCase() === value.toLowerCase())) {
      setSkillMessage('Habilidade já adicionada.')
      return
    }
    setSkillInput('')
    void persistSkills([...skills, value])
  }

  return (
    <div className="space-y-5">
      <Card title="Perfil e resumo profissional">
        <div className="grid gap-4 md:grid-cols-2">
          <Field error={profileErrors.name} label="Nome completo">
            <input
              className={inputClass}
              name="name"
              onChange={(event) => updateProfile({ name: event.target.value })}
              value={profile.name}
            />
          </Field>
          <Field label="Título profissional">
            <input
              className={inputClass}
              name="headline"
              onChange={(event) => updateProfile({ headline: event.target.value })}
              placeholder="Desenvolvedora Front-end"
              value={profile.headline}
            />
          </Field>
          <Field label="Localização">
            <input
              className={inputClass}
              name="location"
              onChange={(event) => updateProfile({ location: event.target.value })}
              placeholder="São Paulo, SP"
              value={profile.location}
            />
          </Field>
          <Field label="Telefone">
            <input
              className={inputClass}
              name="phone"
              onChange={(event) => updateProfile({ phone: event.target.value })}
              placeholder="+55 (11) 91234-5678"
              value={profile.phone}
            />
          </Field>
          <Field className="md:col-span-2" label="Site ou portfólio">
            <input
              className={inputClass}
              name="website"
              onChange={(event) => updateProfile({ website: event.target.value })}
              placeholder="https://seusite.com"
              value={profile.website}
            />
          </Field>
          <Field className="md:col-span-2" label="Resumo profissional">
            <textarea
              className={textareaClass}
              name="bio"
              onChange={(event) => updateProfile({ bio: event.target.value })}
              placeholder="Conte sobre a sua experiência, os seus pontos fortes e o que você quer fazer a seguir."
              value={profile.bio}
            />
          </Field>
        </div>

        {profileMessage && (
          <p
            className={`mt-4 rounded-lg px-3 py-2 text-xs ${
              profileErrors.name ? 'bg-[#ffeeee] text-[#a90000]' : 'bg-green-50 text-green-700'
            }`}
          >
            {profileMessage}
          </p>
        )}

        <div className="mt-4">
          <PrimaryButton disabled={savingProfile} onClick={() => void saveProfile()}>
            {savingProfile ? 'Salvando...' : 'Salvar perfil'}
          </PrimaryButton>
        </div>
      </Card>

      <Card count={skills.length} title="Habilidades">
        <div className="flex flex-wrap gap-2">
          {skills.map((skill) => (
            <span
              className="inline-flex items-center gap-2 rounded-full bg-[#eff5ff] px-3 py-1.5 text-xs font-medium text-[#005ddc]"
              key={skill}
            >
              {skill}
              <button
                aria-label={`Remover ${skill}`}
                className="text-[#005ddc]/60 hover:text-[#dc0000]"
                onClick={() => void persistSkills(skills.filter((item) => item !== skill))}
                type="button"
              >
                ✕
              </button>
            </span>
          ))}
          {!skills.length && (
            <p className="text-xs text-[#757575]">Nenhuma habilidade adicionada ainda.</p>
          )}
        </div>

        <form className="mt-4 flex gap-2" onSubmit={addSkill}>
          <input
            className={inputClass}
            onChange={(event) => setSkillInput(event.target.value)}
            placeholder="Ex.: React"
            value={skillInput}
          />
          <GhostButton disabled={savingSkills} type="submit">
            Adicionar
          </GhostButton>
        </form>
        {skillMessage && (
          <p className="mt-2 text-xs text-[#a90000]">{skillMessage}</p>
        )}
      </Card>

      <ItemSection<Experience>
        addLabel="Adicionar experiência"
        blank={() => ({ ...emptyExperience })}
        emptyText="Nenhuma experiência cadastrada."
        items={resume.experiences}
        path="experiences"
        reload={reload}
        renderForm={(value, set, errors) => (
          <>
            <Field error={errors.company} label="Empresa">
              <input
                className={inputClass}
                onChange={(event) => set({ company: event.target.value })}
                value={value.company ?? ''}
              />
            </Field>
            <Field error={errors.role} label="Cargo">
              <input
                className={inputClass}
                onChange={(event) => set({ role: event.target.value })}
                value={value.role ?? ''}
              />
            </Field>
            <Field label="Localização">
              <input
                className={inputClass}
                onChange={(event) => set({ location: event.target.value })}
                value={value.location ?? ''}
              />
            </Field>
            <Field label="Início (AAAA-MM)">
              <input
                className={inputClass}
                onChange={(event) => set({ startDate: event.target.value })}
                placeholder="2022-01"
                value={value.startDate ?? ''}
              />
            </Field>
            {!value.current && (
              <Field label="Fim (AAAA-MM)">
                <input
                  className={inputClass}
                  onChange={(event) => set({ endDate: event.target.value })}
                  placeholder="2024-06"
                  value={value.endDate ?? ''}
                />
              </Field>
            )}
            <label className="flex h-11 cursor-pointer items-center gap-2 text-sm text-[#515151]">
              <input
                checked={value.current === true}
                className="size-4 accent-[#005ddc]"
                onChange={(event) => set({ current: event.target.checked, endDate: '' })}
                type="checkbox"
              />
              Trabalho aqui atualmente
            </label>
            <Field className="md:col-span-2" label="Descrição">
              <textarea
                className={textareaClass}
                onChange={(event) => set({ description: event.target.value })}
                value={value.description ?? ''}
              />
            </Field>
          </>
        )}
        renderSummary={(item) => (
          <div>
            <p className="text-sm font-medium text-[#222]">
              {item.role} · {item.company}
            </p>
            <p className="mt-0.5 text-xs text-[#757575]">
              {[item.location, item.current ? 'atual' : item.startDate && item.endDate]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
        )}
        title="Experiência profissional"
      />

      <ItemSection<Education>
        addLabel="Adicionar formação"
        blank={() => ({ ...emptyEducation })}
        emptyText="Nenhuma formação cadastrada."
        items={resume.educations}
        path="educations"
        reload={reload}
        renderForm={(value, set, errors) => (
          <>
            <Field error={errors.institution} label="Instituição">
              <input
                className={inputClass}
                onChange={(event) => set({ institution: event.target.value })}
                value={value.institution ?? ''}
              />
            </Field>
            <Field error={errors.degree} label="Curso / grau">
              <input
                className={inputClass}
                onChange={(event) => set({ degree: event.target.value })}
                placeholder="Bacharelado"
                value={value.degree ?? ''}
              />
            </Field>
            <Field label="Área de estudo">
              <input
                className={inputClass}
                onChange={(event) => set({ field: event.target.value })}
                placeholder="Ciência da Computação"
                value={value.field ?? ''}
              />
            </Field>
            <Field label="Início (AAAA-MM)">
              <input
                className={inputClass}
                onChange={(event) => set({ startDate: event.target.value })}
                placeholder="2015-08"
                value={value.startDate ?? ''}
              />
            </Field>
            {!value.current && (
              <Field label="Fim (AAAA-MM)">
                <input
                  className={inputClass}
                  onChange={(event) => set({ endDate: event.target.value })}
                  placeholder="2019-12"
                  value={value.endDate ?? ''}
                />
              </Field>
            )}
            <label className="flex h-11 cursor-pointer items-center gap-2 text-sm text-[#515151]">
              <input
                checked={value.current === true}
                className="size-4 accent-[#005ddc]"
                onChange={(event) => set({ current: event.target.checked, endDate: '' })}
                type="checkbox"
              />
              Em andamento
            </label>
            <Field className="md:col-span-2" label="Observações">
              <textarea
                className={textareaClass}
                onChange={(event) => set({ description: event.target.value })}
                value={value.description ?? ''}
              />
            </Field>
          </>
        )}
        renderSummary={(item) => (
          <div>
            <p className="text-sm font-medium text-[#222]">
              {item.degree}
              {item.field ? ` · ${item.field}` : ''}
            </p>
            <p className="mt-0.5 text-xs text-[#757575]">
              {item.institution}
              {item.current ? ' · em andamento' : ''}
            </p>
          </div>
        )}
        title="Formação acadêmica"
      />

      <ItemSection<Project>
        addLabel="Adicionar projeto"
        blank={() => ({ ...emptyProject })}
        emptyText="Nenhum projeto cadastrado."
        items={resume.projects}
        path="projects"
        reload={reload}
        renderForm={(value, set, errors) => (
          <>
            <Field error={errors.name} label="Nome do projeto">
              <input
                className={inputClass}
                onChange={(event) => set({ name: event.target.value })}
                value={value.name ?? ''}
              />
            </Field>
            <Field label="Seu papel">
              <input
                className={inputClass}
                onChange={(event) => set({ role: event.target.value })}
                placeholder="Desenvolvedora"
                value={value.role ?? ''}
              />
            </Field>
            <Field label="Link">
              <input
                className={inputClass}
                onChange={(event) => set({ url: event.target.value })}
                placeholder="https://"
                value={value.url ?? ''}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Início">
                <input
                  className={inputClass}
                  onChange={(event) => set({ startDate: event.target.value })}
                  placeholder="2023-02"
                  value={value.startDate ?? ''}
                />
              </Field>
              <Field label="Fim">
                <input
                  className={inputClass}
                  onChange={(event) => set({ endDate: event.target.value })}
                  placeholder="2024-11"
                  value={value.endDate ?? ''}
                />
              </Field>
            </div>
            <Field className="md:col-span-2" label="Descrição">
              <textarea
                className={textareaClass}
                onChange={(event) => set({ description: event.target.value })}
                value={value.description ?? ''}
              />
            </Field>
          </>
        )}
        renderSummary={(item) => (
          <div>
            <p className="text-sm font-medium text-[#222]">
              {item.name}
              {item.role ? ` · ${item.role}` : ''}
            </p>
            <p className="mt-0.5 truncate text-xs text-[#757575]">{item.url ?? item.startDate}</p>
          </div>
        )}
        title="Projetos"
      />

      <ItemSection<Certification>
        addLabel="Adicionar certificação"
        blank={() => ({ ...emptyCertification })}
        emptyText="Nenhuma certificação cadastrada."
        items={resume.certifications}
        path="certifications"
        reload={reload}
        renderForm={(value, set, errors) => (
          <>
            <Field error={errors.name} label="Nome da certificação">
              <input
                className={inputClass}
                onChange={(event) => set({ name: event.target.value })}
                value={value.name ?? ''}
              />
            </Field>
            <Field label="Emissora">
              <input
                className={inputClass}
                onChange={(event) => set({ issuer: event.target.value })}
                placeholder="Meta, Alura, Google..."
                value={value.issuer ?? ''}
              />
            </Field>
            <Field label="Data (AAAA-MM)">
              <input
                className={inputClass}
                onChange={(event) => set({ date: event.target.value })}
                placeholder="2024-05"
                value={value.date ?? ''}
              />
            </Field>
            <Field label="Credencial (ID)">
              <input
                className={inputClass}
                onChange={(event) => set({ credentialId: event.target.value })}
                value={value.credentialId ?? ''}
              />
            </Field>
            <Field className="md:col-span-2" label="Link de verificação">
              <input
                className={inputClass}
                onChange={(event) => set({ url: event.target.value })}
                placeholder="https://"
                value={value.url ?? ''}
              />
            </Field>
          </>
        )}
        renderSummary={(item) => (
          <div>
            <p className="text-sm font-medium text-[#222]">{item.name}</p>
            <p className="mt-0.5 text-xs text-[#757575]">
              {[item.issuer, item.date].filter(Boolean).join(' · ')}
            </p>
          </div>
        )}
        title="Certificações"
      />

      <ItemSection<Language>
        addLabel="Adicionar idioma"
        blank={() => ({ ...emptyLanguage })}
        emptyText="Nenhum idioma cadastrado."
        items={resume.languages}
        path="languages"
        reload={reload}
        renderForm={(value, set, errors) => (
          <>
            <Field error={errors.language} label="Idioma">
              <input
                className={inputClass}
                onChange={(event) => set({ language: event.target.value })}
                placeholder="Inglês"
                value={value.language ?? ''}
              />
            </Field>
            <Field error={errors.level} label="Nível">
              <select
                className={inputClass}
                onChange={(event) => set({ level: event.target.value })}
                value={value.level ?? 'Intermediário'}
              >
                {['Básico', 'Intermediário', 'Avançado', 'Fluente', 'Nativo'].map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </Field>
          </>
        )}
        renderSummary={(item) => (
          <p className="text-sm text-[#222]">
            <span className="font-medium">{item.language}</span> — {item.level}
          </p>
        )}
        title="Idiomas"
      />
    </div>
  )
}
