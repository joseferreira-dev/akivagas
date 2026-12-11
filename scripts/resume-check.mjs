const base = 'http://localhost:3001/api'
let cookie = ''

async function call(path, { method = 'GET', body } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(cookie ? { cookie } : {}) },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  const setCookie = res.headers.getSetCookie?.() ?? []
  for (const item of setCookie) {
    const pair = item.split(';')[0]
    if (pair.startsWith('akivagas_token=')) cookie = pair
  }
  return { status: res.status, data: await res.json().catch(() => ({})) }
}

let failures = 0
function check(label, result, expected) {
  const ok = Array.isArray(expected) ? expected.includes(result.status) : result.status === expected
  if (!ok) failures++
  console.log(`${ok ? 'OK  ' : 'FALHA'} [${result.status}] ${label}`)
  if (!ok) console.log(`      esperado ${expected} :: ${JSON.stringify(result.data).slice(0, 200)}`)
  return result.data
}

const login = (email) =>
  call('/auth/login', { method: 'POST', body: { email, password: 'senha1234' } })

// ---------- ACESSO ----------
check('sem sessão não acessa o currículo', await call('/resume'), 401)
cookie = ''
await login('empresa@akivagas.com')
check('conta de empresa não edita currículo', await call('/resume'), 403)

// ---------- RECRUTADOR TAMBÉM TEM CURRÍCULO ----------
cookie = ''
await login('recrutador@akivagas.com')
check('recrutador acessa o próprio currículo', await call('/resume'), 200)
const recruiterResume = (await call('/resume')).data.resume
console.log(
  `      recrutador: slug=${recruiterResume.slug} experiências=${recruiterResume.experiences.length} formações=${recruiterResume.educations.length} skills=${recruiterResume.skills.length}`,
)
check('currículo público do recrutador', await call(`/resume/public/${recruiterResume.slug}`), 200)
check(
  'recrutador se candidata a uma vaga',
  await call('/jobs/8/apply', { method: 'POST', body: { coverNote: 'Teste de candidatura do recrutador.' } }),
  201,
)
check('recrutador vê as próprias candidaturas', await call('/dashboard/candidate'), 200)

// ---------- LEITURA (candidato) ----------
cookie = ''
const loginData = check('candidato loga', await login('candidato@akivagas.com'), 200)
const own = check('candidato lê o próprio currículo', await call('/resume'), 200)
const resume = own.resume
console.log(
  `      slug=${resume.slug} | experiências=${resume.experiences.length} formações=${resume.educations.length} idiomas=${resume.languages.length} projet=${resume.projects.length} certs=${resume.certifications.length} skills=${resume.skills.length}`,
)

// ---------- PÚBLICO ----------
check('currículo público existe', await call(`/resume/public/${resume.slug}`), 200)
check('slug inexistente devolve 404', await call('/resume/public/nao-existe-xyz'), 404)
const publicData = await call(`/resume/public/${resume.slug}`)
console.log(
  `      público: nome=${publicData.data.resume.profile.name} email=${publicData.data.resume.profile.email}`,
)

// ---------- PERFIL / SKILLS ----------
const novoSkills = ['React', 'TypeScript', 'Vite', 'Testes E2E']
const patched = check(
  'atualiza perfil e habilidades',
  await call('/resume/profile', { method: 'PATCH', body: { headline: 'Front-end Pleno', skills: novoSkills } }),
  200,
)
console.log(`      título=${patched.resume.profile.headline} skills=${patched.resume.skills.join(',')}`)
check(
  'nome vazio é recusado',
  await call('/resume/profile', { method: 'PATCH', body: { name: '' } }),
  400,
)

// ---------- EXPERIÊNCIAS (CRUD) ----------
check(
  'cria experiência sem empresa (validação)',
  await call('/resume/experiences', { method: 'POST', body: { role: 'Dev' } }),
  400,
)
const created = check(
  'cria experiência',
  await call('/resume/experiences', {
    method: 'POST',
    body: {
      company: 'Empresa Teste',
      role: 'Desenvolvedora',
      location: 'Recife, PE',
      startDate: '2024-01',
      current: true,
      description: 'Experiência criada pelo teste.',
    },
  }),
  201,
)
const createdId = created.item.id
console.log(`      criada id=${createdId} (${created.item.company} / ${created.item.role})`)

const afterCreate = (await call('/resume/experiences')).data
console.log(`      total de experiências: ${afterCreate.items.length}`)

const updated = check(
  'edita experiência',
  await call(`/resume/experiences/${createdId}`, {
    method: 'PATCH',
    body: { role: 'Desenvolvedora Sênior' },
  }),
  200,
)
console.log(`      cargo agora: ${updated.item.role}`)

const before = (await call('/resume/experiences')).data.items.map((item) => item.id)
const moved = check(
  'move experiência para baixo',
  await call(`/resume/experiences/${createdId}`, { method: 'PATCH', body: { move: 'down' } }),
  200,
)
const after = moved.items.map((item) => item.id)
console.log(`      ordem antes=${before.join('>')} depois=${after.join('>')}`)
if (before[0] === createdId && after[0] !== createdId) {
  console.log('OK    a experiência criada saiu do topo da lista')
} else if (before.join() === after.join()) {
  console.log('FALHA a ordem não mudou')
  failures++
}

check('remove experiência criada no teste', await call(`/resume/experiences/${createdId}`, { method: 'DELETE' }), 200)
const finalList = (await call('/resume/experiences')).data
console.log(`      experiências restantes: ${finalList.items.length}`)

// ---------- OUTRAS LISTAS ----------
check('cria idioma', await call('/resume/languages', { method: 'POST', body: { language: 'Francês', level: 'Básico' } }), 201)
const langs = (await call('/resume/languages')).data
const langId = langs.items.find((item) => item.language === 'Francês')?.id
check('remove idioma do teste', await call(`/resume/languages/${langId}`, { method: 'DELETE' }), 200)
check('cria certificação', await call('/resume/certifications', { method: 'POST', body: { name: 'Cert Teste', issuer: 'Teste' } }), 201)
const certs = (await call('/resume/certifications')).data
const certId = certs.items.find((item) => item.name === 'Cert Teste')?.id
check('remove certificação do teste', await call(`/resume/certifications/${certId}`, { method: 'DELETE' }), 200)
check('item de outro usuário devolve 404', await call('/resume/experiences/999999', { method: 'DELETE' }), 404)

// ---------- RESTAURAÇÃO ----------
{
  // remove a candidatura criada pelo teste (recrutador na vaga 8)
  const { default: Database } = await import('better-sqlite3')
  const db = new Database('data/akivagas.db')
  db.prepare(
    `DELETE FROM applications
     WHERE job_id = 8
       AND applicant_id = (SELECT id FROM users WHERE email = 'recrutador@akivagas.com')`,
  ).run()
  db.close()
}

await call('/resume/profile', {
  method: 'PATCH',
  body: {
    name: 'Ana Souza',
    headline: 'Desenvolvedora Front-end',
    location: 'Recife, PE',
    phone: '+55 (81) 99999-1234',
    website: 'https://anasouza.dev',
    bio: 'Desenvolvedora front-end com 5 anos de experiência em React e TypeScript. Gosto de construir interfaces acessíveis e rápidas, e estou buscando um time de produto com boa cultura de código.',
    skills: ['React', 'TypeScript', 'Tailwind CSS', 'Acessibilidade', 'Testes automatizados'],
  },
})
console.log('\n[limpeza] perfil e listas restaurados ao estado de demonstração.')

console.log(failures === 0 ? 'Todos os cenários passaram.' : `${failures} cenário(s) falharam.`)
process.exit(failures === 0 ? 0 : 1)
