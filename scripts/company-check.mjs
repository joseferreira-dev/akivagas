const base = 'http://localhost:3001/api'
let cookie = ''

async function call(path, { method = 'GET', body } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(cookie ? { cookie } : {}) },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  for (const item of res.headers.getSetCookie?.() ?? []) {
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
  if (!ok) console.log(`      esperado ${expected} :: ${JSON.stringify(result.data).slice(0, 220)}`)
  return result.data
}

const login = (email) =>
  call('/auth/login', { method: 'POST', body: { email, password: 'senha1234' } })

// ---------- DIRETÓRIO E PÁGINA PÚBLICA ----------
const directory = check('diretório lista empresas publicadas', await call('/companies'), 200)
console.log(`      empresas no diretório: ${directory.companies.length}`)
check('página pública da Nubank', await call('/companies/page/nubank'), 200)
const page = await call('/companies/page/nubank')
console.log(
  `      sobre=${page.data.company.about ? 'sim' : 'não'} missão=${page.data.company.mission ? 'sim' : 'não'} benefícios=${page.data.company.benefits.length} destaques=${page.data.company.highlights.length} redes=${page.data.company.social.length} vagas=${page.data.jobs.length} canEdit=${page.data.canEdit}`,
)
check('slug inexistente devolve 404', await call('/companies/page/empresa-que-nao-existe'), 404)

// ---------- PERMISSÕES ----------
cookie = ''
await login('recrutador@akivagas.com')
check('recrutador NÃO edita o perfil da empresa', await call('/companies/profile'), 403)
cookie = ''
await login('candidato@akivagas.com')
check('candidato NÃO edita o perfil da empresa', await call('/companies/profile'), 403)
cookie = ''
check('sem sessão não acessa o perfil', await call('/companies/profile'), 401)

// ---------- CONTA EMPRESA ----------
cookie = ''
await login('empresa@akivagas.com')
check('empresa acessa o próprio perfil', await call('/companies/profile'), 200)
const profile = (await call('/companies/profile')).data.company
console.log(`      empresa=${profile.name} publicada=${profile.published}`)

const original = { ...profile }

// Atualização parcial NÃO pode apagar o resto (regression test)
check(
  'PATCH parcial só altera o campo enviado',
  await call('/companies/profile', { method: 'PATCH', body: { location: 'São Paulo, SP' } }),
  200,
)
const afterPartial = (await call('/companies/profile')).data.company
const keptAbout = afterPartial.about === original.about
const keptBenefits = JSON.stringify(afterPartial.benefits) === JSON.stringify(original.benefits)
console.log(`      about preservado=${keptAbout} benefícios preservados=${keptBenefits}`)
if (!keptAbout || !keptBenefits) {
  console.log('FALHA campos não enviados foram apagados')
  failures++
}

check(
  'nome vazio é recusado',
  await call('/companies/profile', { method: 'PATCH', body: { name: '' } }),
  400,
)

check(
  'edita conteúdo da página',
  await call('/companies/profile', {
    method: 'PATCH',
    body: {
      about: 'Texto de apresentação atualizado pelo teste.',
      highlights: [{ value: '10M+', label: 'clientes' }, { value: '', label: 'ignorar' }],
      benefits: ['Benefício novo', '  '],
      social: [{ network: 'LinkedIn', url: 'https://linkedin.com/company/teste' }],
    },
  }),
  200,
)
const edited = (await call('/companies/profile')).data.company
console.log(
  `      destaques=${JSON.stringify(edited.highlights)} benefícios=${JSON.stringify(edited.benefits)}`,
)

// ---------- PUBLICAR / RASCUNHO ----------
check('despublica a página', await call('/companies/profile', { method: 'PATCH', body: { pagePublished: false } }), 200)
cookie = ''
check('público NÃO vê página em rascunho', await call('/companies/page/nubank'), 404)
cookie = ''
await login('empresa@akivagas.com')
const ownerPreview = check('dono ainda vê a prévia', await call('/companies/page/nubank'), 200)
console.log(`      canEdit=${ownerPreview.canEdit} published=${ownerPreview.company.published}`)
const dirAfterUnpublish = await call('/companies')
console.log(`      diretório sem a empresa: ${dirAfterUnpublish.data.companies.length} empresa(s)`)
check(
  'empresa sai do diretório enquanto em rascunho',
  { status: dirAfterUnpublish.data.companies.some((c) => c.slug === 'nubank') ? 404 : 200 },
  200,
)

check('republica a página', await call('/companies/profile', { method: 'PATCH', body: { pagePublished: true } }), 200)
check('público volta a ver a página', await call('/companies/page/nubank'), 200)
const dirBack = await call('/companies')
check(
  'empresa volta ao diretório',
  { status: dirBack.data.companies.some((c) => c.slug === 'nubank') ? 200 : 404 },
  200,
)

// ---------- RENOMEAR MANTÉM AS VAGAS ----------
check(
  'renomeia a empresa',
  await call('/companies/profile', { method: 'PATCH', body: { name: 'Nubank Brasil' } }),
  200,
)
const jobsRenamed = await call('/jobs?q=Nubank%20Brasil')
console.log(`      vagas com o novo nome: ${jobsRenamed.data.total}`)
check(
  'vagas atualizadas com o novo nome',
  { status: jobsRenamed.data.total > 0 ? 200 : 404 },
  200,
)

// ---------- RESTAURAÇÃO ----------
const restore = await call('/companies/profile', {
  method: 'PATCH',
  body: {
    name: original.name,
    industry: original.industry,
    location: original.location,
    website: original.website,
    description: original.description,
    about: original.about,
    mission: original.mission,
    benefits: original.benefits,
    highlights: original.highlights,
    social: original.social,
    pagePublished: true,
  },
})
console.log('\n[limpeza]', restore.data.message ?? 'perfil restaurado.')

const finalProfile = (await call('/companies/profile')).data.company
const same =
  finalProfile.name === original.name &&
  finalProfile.about === original.about &&
  JSON.stringify(finalProfile.benefits) === JSON.stringify(original.benefits) &&
  finalProfile.published === true
console.log(`[limpeza] restaurado corretamente: ${same}`)
if (!same) failures++

console.log(failures === 0 ? 'Todos os cenários passaram.' : `${failures} cenário(s) falharam.`)
process.exit(failures === 0 ? 0 : 1)
