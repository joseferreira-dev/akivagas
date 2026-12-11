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

const login = (email) => call('/auth/login', { method: 'POST', body: { email, password: 'senha1234' } })

// ---------- CANDIDATO ----------
let d = check('candidato loga', await login('candidato@akivagas.com'), 200)
console.log(`      papel=${d.user.role} empresa=${d.user.companyName}`)
check('candidato vê o próprio painel', await call('/dashboard/candidate'), 200)
check('candidato NÃO acessa o painel da empresa', await call('/dashboard/staff'), 403)
check('candidato NÃO acessa a equipe', await call('/dashboard/team'), 403)
check('candidato NÃO publica vaga', await call('/jobs', { method: 'POST', body: { title: 'X', location: 'Y', description: 'Z' } }), 403)
check('candidato NÃO edita vaga', await call('/jobs/desenvolvedor-front-end-react-nubank', { method: 'PATCH', body: { title: 'Hackeado' } }), 403)
check('candidato não vê candidatos de vaga', await call('/applications/job/desenvolvedor-front-end-react-nubank'), 403)
const byLocation = check('busca do painel encontra vaga por localização', await call('/jobs?q=remoto'), 200)
console.log(`      "remoto" → ${byLocation.total} vaga(s)`)
const byCompany = check('busca do painel encontra vaga por empresa', await call('/jobs?q=nubank'), 200)
console.log(`      "nubank" → ${byCompany.total} vaga(s)`)
const byTitle = check('busca do painel encontra vaga por cargo', await call('/jobs?q=designer'), 200)
console.log(`      "designer" → ${byTitle.total} vaga(s)`)

// ---------- EMPRESA ----------
d = check('empresa loga', await login('empresa@akivagas.com'), 200)
console.log(`      papel=${d.user.role} empresa=${d.user.companyName} código=${d.user.companyId ? 'ok' : 'faltando'}`)
const staff = check('empresa vê o painel da empresa', await call('/dashboard/staff'), 200)
console.log(`      empresa=${staff.company.name} código de convite=${staff.company.inviteCode} vagas=${staff.stats.jobs} candidatos=${staff.stats.applicants} recrutadores=${staff.stats.recruiters}`)
const team = check('empresa vê a equipe', await call('/dashboard/team'), 200)
console.log(`      recrutadores=${team.recruiters.map((r) => `${r.name} (${Object.entries(r.permissions).filter(([, v]) => v).map(([k]) => k).join(',')})`).join(' | ')}`)
const recruiterId = team.recruiters[0]?.id

// ---------- RECRUTADOR ----------
d = check('recrutador loga', await login('recrutador@akivagas.com'), 200)
console.log(`      papel=${d.user.role} empresa=${d.user.companyName} permissões=${JSON.stringify(d.user.permissions)}`)
const staffR = check('recrutador vê o painel', await call('/dashboard/staff'), 200)
console.log(`      vagas da empresa=${staffR.jobs.length} (todas de ${staffR.company.name})`)
check('recrutador vê candidatos', await call('/applications/job/desenvolvedor-front-end-react-nubank'), 200)
const funnel = await call('/applications/job/desenvolvedor-front-end-react-nubank')
console.log(`      funil=${JSON.stringify(funnel.data.byStatus)}`)
const appId = funnel.data.applicants?.[0]?.id
if (appId) {
  check('recrutador move a candidatura de etapa', await call(`/applications/${appId}/status`, { method: 'PATCH', body: { status: 'accepted' } }), 200)
} else {
  console.log('FALHA  funil sem candidatos para mover')
  failures++
}
check('recrutador publica vaga na empresa', await call('/jobs', { method: 'POST', body: { title: 'Engenheiro(a) de Dados', location: 'Remoto', description: 'Pipelines e modelagem.', workMode: 'remote', employmentType: 'full-time', experienceLevel: 'mid', salaryMin: 9000, salaryMax: 14000, stages: [{ title: 'Inscrição', description: 'Envie o currículo.' }, { title: 'Entrevista técnica', description: 'Conversa com o time.' }, { title: 'Proposta', description: '' }] } }), 201)
const posted = await call('/jobs/engenheiro-a-de-dados-nubank')
console.log(`      vaga publicada em: ${posted.data.job?.companyName} | etapas=${posted.data.job?.stages?.length}`)
check(
  'vaga criada mantém as etapas',
  { status: (posted.data.job?.stages?.length ?? 0) === 3 ? 200 : 404 },
  200,
)
check(
  'edita as etapas da vaga',
  await call('/jobs/engenheiro-a-de-dados-nubank', {
    method: 'PATCH',
    body: {
      stages: [
        { title: 'Cadastro rápido', description: 'Formulário de 2 minutos.' },
        { title: 'Desafio prático', description: 'Entrega em até 5 dias.' },
      ],
    },
  }),
  200,
)
const edited = await call('/jobs/engenheiro-a-de-dados-nubank')
console.log(`      etapas após edição: ${(edited.data.job?.stages ?? []).map((s) => s.title).join(' → ')}`)
check(
  'etapa sem título é recusada',
  await call('/jobs/engenheiro-a-de-dados-nubank', {
    method: 'PATCH',
    body: { stages: [{ title: '', description: 'sem título' }] },
  }),
  400,
)
check('recrutador NÃO gerencia a equipe', await call('/dashboard/team'), 403)
check('recrutador NÃO altera permissões', await call(`/dashboard/team/${recruiterId}`, { method: 'PATCH', body: { postJobs: false } }), 403)

// ---------- PERMISSÕES ----------
cookie = ''
await login('empresa@akivagas.com')
check('empresa revoga "ver candidatos" do recrutador', await call(`/dashboard/team/${recruiterId}`, { method: 'PATCH', body: { viewCandidates: false, postJobs: false, manageStages: true } }), 200)
cookie = ''
await login('recrutador@akivagas.com')
check('recrutador sem permissão NÃO vê candidatos', await call('/applications/job/desenvolvedor-front-end-react-nubank'), 403)
check('recrutador sem permissão NÃO publica vaga', await call('/jobs', { method: 'POST', body: { title: 'Y', location: 'Z', description: 'W' } }), 403)
check('recrutador continua podendo mover etapas', await call(`/applications/${appId}/status`, { method: 'PATCH', body: { status: 'reviewing' } }), 200)
cookie = ''
await login('empresa@akivagas.com')
check('empresa devolve as permissões', await call(`/dashboard/team/${recruiterId}`, { method: 'PATCH', body: { viewCandidates: true, postJobs: true, manageStages: true } }), 200)

// ---------- CADASTROS ----------
cookie = ''
check('cadastro de recrutador com código inválido', await call('/auth/signup', { method: 'POST', body: { role: 'recruiter', name: 'Teste', email: 'teste-codigo@akivagas.com', password: 'senha1234', inviteCode: 'AKI-000000' } }), 400)
const inviteCode = staff.company.inviteCode
const novo = check('cadastro de recrutador com código válido', await call('/auth/signup', { method: 'POST', body: { role: 'recruiter', name: 'Novo Recrutador', email: 'novo-recrutador@akivagas.com', password: 'senha1234', inviteCode } }), [201, 409])
console.log(`      vinculado à empresa=${novo.user?.companyName} permissões=${JSON.stringify(novo.user?.permissions)}`)
cookie = ''
check('cadastro de empresa', await call('/auth/signup', { method: 'POST', body: { role: 'company', name: 'Outra Pessoa', email: 'outra-empresa@akivagas.com', password: 'senha1234', companyName: 'Empresa Exemplo Ltda', industry: 'Varejo', location: 'Curitiba, PR' } }), [201, 409])
cookie = ''
check('cadastro de candidato', await call('/auth/signup', { method: 'POST', body: { role: 'candidate', name: 'Novo Candidato', email: 'novo-candidato@akivagas.com', password: 'senha1234' } }), [201, 409])

// ---------- LIMPEZA: devolve o banco ao estado de demonstração ----------
{
  const { default: Database } = await import('better-sqlite3')
  const db = new Database('data/akivagas.db')
  const userId = (email) => db.prepare('SELECT id FROM users WHERE email = ?').get(email)?.id
  const jobId = (slug) => db.prepare('SELECT id FROM jobs WHERE slug = ?').get(slug)?.id

  const frontEndJob = jobId('desenvolvedor-front-end-react-nubank')
  if (frontEndJob) {
    const restore = db.prepare(
      'UPDATE applications SET status = ? WHERE job_id = ? AND applicant_id = ?',
    )
    for (const [email, status] of [
      ['candidato@akivagas.com', 'interview'],
      ['bruno@akivagas.com', 'reviewing'],
      ['carla@akivagas.com', 'submitted'],
    ]) {
      const id = userId(email)
      if (id) restore.run(status, frontEndJob, id)
    }
  }

  for (const title of ['Engenheiro(a) de Dados', 'Y']) {
    db.prepare('DELETE FROM jobs WHERE title = ?').run(title)
  }

  for (const email of [
    'novo-recrutador@akivagas.com',
    'outra-empresa@akivagas.com',
    'novo-candidato@akivagas.com',
    'teste-codigo@akivagas.com',
  ]) {
    const id = userId(email)
    if (id) db.prepare('DELETE FROM users WHERE id = ?').run(id)
  }

  // Empresa criada pelo cadastro de teste
  db.prepare("DELETE FROM companies WHERE name = 'Empresa Exemplo Ltda'").run()

  db.close()
  console.log('\n[limpeza] dados de teste removidos.')
}

console.log(failures === 0 ? '\nTodos os cenários passaram.' : `\n${failures} cenário(s) falharam.`)
process.exit(failures === 0 ? 0 : 1)
