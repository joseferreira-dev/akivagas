import { period } from '../../lib/resume'
import type { Resume } from '../../lib/resume'

function hasText(value?: string | null) {
  return Boolean(value && value.trim())
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6 border-t border-[#e8e8e8] pt-5 first:mt-0 first:border-t-0 first:pt-0">
      <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#005ddc]">
        {title}
      </h3>
      <div className="mt-3 space-y-4">{children}</div>
    </section>
  )
}

export default function ResumePreview({ resume }: { resume: Resume }) {
  const { profile, skills, experiences, educations, languages, projects, certifications } = resume

  const contact = [
    profile.location,
    profile.phone,
    profile.email,
    profile.website?.replace(/^https?:\/\//, ''),
  ].filter(Boolean)

  const hasExperience = experiences.length > 0
  const hasEducation = educations.length > 0
  const hasLanguages = languages.length > 0
  const hasProjects = projects.length > 0
  const hasCertifications = certifications.length > 0

  return (
    <article className="resume-print rounded-xl border border-[#ededed] bg-white p-7 shadow-[0_10px_30px_rgba(1,70,177,0.08)]">
      <header>
        <h1 className="text-3xl font-semibold leading-tight text-[#222]">
          {profile.name || 'Seu nome'}
        </h1>
        {hasText(profile.headline) && (
          <p className="mt-1 text-base font-medium text-[#005ddc]">{profile.headline}</p>
        )}
        {contact.length > 0 && (
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#515151]">
            {contact.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </p>
        )}
      </header>

      {hasText(profile.bio) && (
        <Section title="Resumo profissional">
          <p className="text-sm leading-6 text-[#515151]">{profile.bio}</p>
        </Section>
      )}

      {skills.length > 0 && (
        <Section title="Habilidades">
          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <span
                className="rounded-full bg-[#eff5ff] px-3 py-1.5 text-xs font-medium text-[#005ddc]"
                key={skill}
              >
                {skill}
              </span>
            ))}
          </div>
        </Section>
      )}

      {hasExperience && (
        <Section title="Experiência profissional">
          <div className="space-y-5">
            {experiences.map((item) => (
              <div key={item.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold text-[#222]">
                    {item.role}
                    {hasText(item.company) && (
                      <span className="font-normal text-[#515151]"> · {item.company}</span>
                    )}
                  </p>
                  <p className="text-xs text-[#a5a5a5]">
                    {period(item.startDate, item.endDate, item.current)}
                  </p>
                </div>
                {hasText(item.location) && (
                  <p className="mt-0.5 text-xs text-[#757575]">{item.location}</p>
                )}
                {hasText(item.description) && (
                  <p className="mt-2 text-sm leading-6 text-[#515151]">{item.description}</p>
                )}
              </div>
            ))}
          </div>
        </Section>
      )}

      {hasEducation && (
        <Section title="Formação acadêmica">
          <div className="space-y-4">
            {educations.map((item) => (
              <div key={item.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold text-[#222]">
                    {item.degree}
                    {hasText(item.field) && (
                      <span className="font-normal text-[#515151]"> · {item.field}</span>
                    )}
                  </p>
                  <p className="text-xs text-[#a5a5a5]">
                    {period(item.startDate, item.endDate, item.current)}
                  </p>
                </div>
                {hasText(item.institution) && (
                  <p className="mt-0.5 text-sm text-[#515151]">{item.institution}</p>
                )}
                {hasText(item.description) && (
                  <p className="mt-1 text-sm leading-6 text-[#757575]">{item.description}</p>
                )}
              </div>
            ))}
          </div>
        </Section>
      )}

      {hasProjects && (
        <Section title="Projetos">
          <div className="space-y-4">
            {projects.map((item) => (
              <div key={item.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold text-[#222]">
                    {item.name}
                    {hasText(item.role) && (
                      <span className="font-normal text-[#515151]"> · {item.role}</span>
                    )}
                  </p>
                  <p className="text-xs text-[#a5a5a5]">
                    {period(item.startDate, item.endDate)}
                  </p>
                </div>
                {hasText(item.url) && (
                  <p className="mt-0.5 break-all text-xs text-[#005ddc]">{item.url}</p>
                )}
                {hasText(item.description) && (
                  <p className="mt-1 text-sm leading-6 text-[#515151]">{item.description}</p>
                )}
              </div>
            ))}
          </div>
        </Section>
      )}

      {hasCertifications && (
        <Section title="Certificações">
          <div className="space-y-3">
            {certifications.map((item) => (
              <div
                className="flex flex-wrap items-baseline justify-between gap-2"
                key={item.id}
              >
                <div>
                  <p className="text-sm font-semibold text-[#222]">{item.name}</p>
                  {hasText(item.issuer) && (
                    <p className="mt-0.5 text-xs text-[#757575]">{item.issuer}</p>
                  )}
                  {hasText(item.credentialId) && (
                    <p className="mt-0.5 text-xs text-[#a5a5a5]">
                      Credencial: {item.credentialId}
                    </p>
                  )}
                </div>
                <p className="text-xs text-[#a5a5a5]">{item.date}</p>
              </div>
            ))}
          </div>
        </Section>
      )}

      {hasLanguages && (
        <Section title="Idiomas">
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {languages.map((item) => (
              <p className="text-sm text-[#515151]" key={item.id}>
                <span className="font-medium text-[#222]">{item.language}</span> — {item.level}
              </p>
            ))}
          </div>
        </Section>
      )}

      {!hasText(profile.bio) &&
        skills.length === 0 &&
        !hasExperience &&
        !hasEducation &&
        !hasProjects &&
        !hasCertifications &&
        !hasLanguages && (
          <p className="mt-6 rounded-lg border border-dashed border-[#cbcbcb] p-6 text-center text-sm text-[#757575]">
            Seu currículo ainda está vazio. Use o editor ao lado para preencher as seções.
          </p>
        )}
    </article>
  )
}
