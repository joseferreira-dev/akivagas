import { hashPassword } from './auth.js'
import { db } from './db.js'
import { ALL_PERMISSIONS, type CompanyRow, type Role } from './types.js'

interface SeedCompany {
  name: string
  slug: string
  industry: string
  location: string
  website: string
  description: string
}

interface SeedJob {
  title: string
  slug: string
  companyName: string
  location: string
  workMode: 'on-site' | 'hybrid' | 'remote'
  employmentType: 'full-time' | 'part-time' | 'contract' | 'internship'
  experienceLevel: 'entry' | 'mid' | 'senior' | 'lead'
  salaryMin: number
  salaryMax: number
  description: string
  requirements: string[]
  benefits: string[]
}

const companies: SeedCompany[] = [
  {
    name: 'Nubank',
    slug: 'nubank',
    industry: 'Fintech',
    location: 'São Paulo, SP',
    website: 'https://nubank.com.br',
    description:
      'Um dos maiores bancos digitais do mundo, construindo serviços financeiros simples, transparentes e acessíveis para milhões de pessoas.',
  },
  {
    name: 'iFood',
    slug: 'ifood',
    industry: 'Delivery e tecnologia',
    location: 'Campinas, SP',
    website: 'https://ifood.com.br',
    description:
      'Maior plataforma de delivery da América Latina, conectando restaurantes, consumidores e entregadores em todo o Brasil.',
  },
  {
    name: 'TOTVS',
    slug: 'totvs',
    industry: 'Software empresarial',
    location: 'São Paulo, SP',
    website: 'https://totvs.com',
    description:
      'Maior empresa de software de gestão do Brasil, criando soluções que simplificam o dia a dia de negócios de todos os portes.',
  },
  {
    name: 'Magalu',
    slug: 'magalu',
    industry: 'Varejo e e-commerce',
    location: 'Rio de Janeiro, RJ',
    website: 'https://magazineluiza.com.br',
    description:
      'Varejista omnichannel que une lojas físicas e marketplace para levar produtos e serviços a todo o país.',
  },
  {
    name: 'Stone',
    slug: 'stone',
    industry: 'Pagamentos',
    location: 'Rio de Janeiro, RJ',
    website: 'https://stone.co',
    description:
      'Empresa de tecnologia em pagamentos dedicada a simplificar a vida de pequenos e médios empreendedores.',
  },
  {
    name: 'QuintoAndar',
    slug: 'quintoandar',
    industry: 'PropTech',
    location: 'Campinas, SP',
    website: 'https://quintoandar.com.br',
    description:
      'Plataforma que torna a locação e a compra de imóveis mais rápidas, seguras e sem burocracia.',
  },
  {
    name: 'Hotmart',
    slug: 'hotmart',
    industry: 'Educação digital',
    location: 'Belo Horizonte, MG',
    website: 'https://hotmart.com',
    description:
      'Ecossistema de produtos digitais que permite criadores de conteúdo comercializar conhecimento em escala global.',
  },
  {
    name: 'Creditas',
    slug: 'creditas',
    industry: 'Crédito com garantia',
    location: 'São Paulo, SP',
    website: 'https://creditas.com',
    description:
      'Plataforma de crédito com garantia que oferece empréstimos mais baratos usando casa, carro e recebíveis como garantia.',
  },
]

const jobs: SeedJob[] = [
  {
    title: 'Desenvolvedor(a) Front-end React',
    slug: 'desenvolvedor-front-end-react-nubank',
    companyName: 'Nubank',
    location: 'São Paulo, SP',
    workMode: 'hybrid',
    employmentType: 'full-time',
    experienceLevel: 'mid',
    salaryMin: 7000,
    salaryMax: 12000,
    description:
      'Você fará parte do time de produto responsável pela experiência dos clientes nas nossas interfaces web, trabalhando próximo de design e backend para entregar funcionalidades com qualidade.',
    requirements: [
      'Domínio de JavaScript/TypeScript e React',
      'Experiência com testes automatizados e acessibilidade',
      'Noção de performance web e otimização de renderização',
      'Inglês técnico para leitura de documentação',
    ],
    benefits: [
      'Auxílio educação de até R$ 5.000 por ano',
      'Plano de saúde e odontológico sem coparticipação',
      'Auxílio home office',
      'Participação nos lucros',
    ],
  },
  {
    title: 'Engenheiro(a) de Software Sênior',
    slug: 'engenheiro-software-senior-ifood',
    companyName: 'iFood',
    location: 'Remoto',
    workMode: 'remote',
    employmentType: 'full-time',
    experienceLevel: 'senior',
    salaryMin: 14000,
    salaryMax: 22000,
    description:
      'Liderança técnica em serviços de alta escala que processam milhões de pedidos por dia, evoluiindo arquitetura, observabilidade e processo de deploy do time.',
    requirements: [
      'Experiência sólida com serviços distribuídos e filas',
      'Conhecimento em Node.js, Go ou Java',
      'Prática com MySQL, cache e mensageria',
      'Capacidade de mentoriaar outros desenvolvedores',
    ],
    benefits: [
      'Trabalho 100% remoto',
      'Seguro de vida e plano de saúde',
      'Bônus anual por resultados',
      'Budget anual de qualificação',
    ],
  },
  {
    title: 'Analista de Dados Pleno',
    slug: 'analista-de-dados-pleno-totvs',
    companyName: 'TOTVS',
    location: 'São Paulo, SP',
    workMode: 'hybrid',
    employmentType: 'full-time',
    experienceLevel: 'mid',
    salaryMin: 6000,
    salaryMax: 9500,
    description:
      'Transformar dados de produtos de gestão em insights acionáveis, construindo dashboards, modelos analíticos e relatórios para times de produto e comercial.',
    requirements: [
      'SQL avançado e modelagem de dados',
      'Experiência com Python para análise',
      'Ferramentas de BI (Power BI ou Looker)',
      'Comunicação clara para apresentar achados',
    ],
    benefits: [
      'Plano de saúde nacional',
      'Refeição no local',
      'Programa de bolsas de estudo',
      'Horário flexível',
    ],
  },
  {
    title: 'Designer UI/UX',
    slug: 'designer-ui-ux-quintoandar',
    companyName: 'QuintoAndar',
    location: 'Campinas, SP',
    workMode: 'hybrid',
    employmentType: 'full-time',
    experienceLevel: 'mid',
    salaryMin: 6500,
    salaryMax: 10500,
    description:
      'Cuidar da experiência de quem aluga e mora, conduzindo pesquisas, prototipações e a evolução do design system da plataforma.',
    requirements: [
      'Portfólio com produtos digitais publicados',
      'Domínio de Figma e sistemas de design',
      'Experiência com pesquisa e testes com usuários',
      'Noção de acessibilidade e HTML/CSS',
    ],
    benefits: [
      'Plano de saúde e odontológico',
      'Auxílio transporte',
      'Day off no aniversário',
      'Auxílio creche',
    ],
  },
  {
    title: 'Desenvolvedor(a) Backend Node.js',
    slug: 'desenvolvedor-backend-nodejs-stone',
    companyName: 'Stone',
    location: 'Remoto',
    workMode: 'remote',
    employmentType: 'full-time',
    experienceLevel: 'mid',
    salaryMin: 8000,
    salaryMax: 13000,
    description:
      'Construir e manter APIs transacionais que processam pagamentos com segurança, disponibilidade alta e rastreabilidade completa.',
    requirements: [
      'Node.js e TypeScript em produção',
      'Bancos relacionais e noções de consistência',
      'Integração com filas e serviços de pagamento',
      'Testes automatizados e CI/CD',
    ],
    benefits: [
      'Trabalho remoto',
      'Plano de saúde',
      'Auxílio internet',
      'Stock options',
    ],
  },
  {
    title: 'Analista de Testes QA',
    slug: 'analista-de-testes-qa-magalu',
    companyName: 'Magalu',
    location: 'Rio de Janeiro, RJ',
    workMode: 'on-site',
    employmentType: 'full-time',
    experienceLevel: 'entry',
    salaryMin: 3500,
    salaryMax: 5500,
    description:
      'Garantir a qualidade de fluxos de compra e venda, escrevendo casos de teste, automatizando rotinas e apontando riscos antes de cada release.',
    requirements: [
      'Conhecimentos de testes funcionais',
      'Noção de automação (Cypress ou Playwright)',
      'Atenção a detalhes e organização',
      'Boa comunicação escrita',
    ],
    benefits: [
      'Vale-refeição',
      'Plano de saúde',
      'Desconto em produtos da loja',
      'Programa de treinamento interno',
    ],
  },
  {
    title: 'Product Manager',
    slug: 'product-manager-hotmart',
    companyName: 'Hotmart',
    location: 'Belo Horizonte, MG',
    workMode: 'hybrid',
    employmentType: 'full-time',
    experienceLevel: 'senior',
    salaryMin: 13000,
    salaryMax: 19000,
    description:
      'Definir a visão e o roadmap de produtos voltados a criadores de conteúdo, trabalhando com design, engenharia e dados para validar hipóteses.',
    requirements: [
      'Experiência prévia como PM em produto digital',
      'Domínio de métricas e experimentação',
      'Facilidade para priorizar sob incerteza',
      'Inglês avançado para reuniões globais',
    ],
    benefits: [
      'Plano de saúde e odontológico',
      'Auxílio educação',
      'Flexibilidade de horário',
      'Participação nos lucros',
    ],
  },
  {
    title: 'Analista de Suporte Técnico',
    slug: 'analista-de-suporte-tecnico-creditas',
    companyName: 'Creditas',
    location: 'São Paulo, SP',
    workMode: 'hybrid',
    employmentType: 'full-time',
    experienceLevel: 'entry',
    salaryMin: 3200,
    salaryMax: 4800,
    description:
      'Ser o primeiro contato dos clientes e parceiros, diagnosticando incidentes, escalando para os times internos e acompanhando até a resolução.',
    requirements: [
      'Boa escuta e empatia no atendimento',
      'Noção de redes, bancos de dados e logs',
      'Organização para trabalhar com SLA',
      'Disponibilidade para trabalho em turnos',
    ],
    benefits: [
      'Vale-refeição e vale-transporte',
      'Plano de saúde',
      'Convênio com academia',
      'Clube de descontos',
    ],
  },
  {
    title: 'Engenheiro(a) DevOps',
    slug: 'engenheiro-devops-nubank',
    companyName: 'Nubank',
    location: 'Remoto',
    workMode: 'remote',
    employmentType: 'contract',
    experienceLevel: 'senior',
    salaryMin: 15000,
    salaryMax: 23000,
    description:
      'Evoluir a plataforma interna de deploy, monitoramento e infraestrutura como código, apoiando dezenas de times de engenharia.',
    requirements: [
      'Kubernetes, Docker e Terraform',
      'Experiência com AWS ou GCP',
      'Pipelines de CI/CD e observabilidade',
      'Cultura de automação e documentação',
    ],
    benefits: [
      'Contrato com possibilidade de efetivação',
      'Trabalho remoto',
      'Plano de saúde',
      'Budget de certificações',
    ],
  },
  {
    title: 'Estágio em Desenvolvimento de Software',
    slug: 'estagio-desenvolvimento-software-totvs',
    companyName: 'TOTVS',
    location: 'São Paulo, SP',
    workMode: 'hybrid',
    employmentType: 'internship',
    experienceLevel: 'entry',
    salaryMin: 2200,
    salaryMax: 2800,
    description:
      'Programa de estágio para quem está começando na carreira de tecnologia, com mentoria, projeto real e acompanhamento de evolução.',
    requirements: [
      'Cursando Ciência da Computação, Sistemas ou área correlata',
      'Conhecimentos básicos de lógica de programação',
      'Interesse por web e APIs',
      'Disponibilidade de 6 horas diárias',
    ],
    benefits: [
      'Bolsa-auxílio',
      'Auxílio transporte',
      'Plano de saúde',
      'Possibilidade de efetivação',
    ],
  },
  {
    title: 'Gerente de Projeto',
    slug: 'gerente-de-projeto-magalu',
    companyName: 'Magalu',
    location: 'Rio de Janeiro, RJ',
    workMode: 'hybrid',
    employmentType: 'full-time',
    experienceLevel: 'lead',
    salaryMin: 12000,
    salaryMax: 17000,
    description:
      'Conduzir projetos estratégicos de ponta a ponta, alinhando expectativas, prazos e riscos com times multidisciplinares.',
    requirements: [
      'Experiência com gestão de projetos ágeis',
      'Certificação PMP ou Scrum é diferencial',
      'Forte habilidade de negociação',
      'Experiência com orçamento e fornecedores',
    ],
    benefits: [
      'Plano de saúde nacional',
      'Vale-refeição',
      'Participação nos lucros',
      'Programa de liderança',
    ],
  },
  {
    title: 'Analista de Marketing Digital',
    slug: 'analista-de-marketing-digital-hotmart',
    companyName: 'Hotmart',
    location: 'Remoto',
    workMode: 'remote',
    employmentType: 'part-time',
    experienceLevel: 'mid',
    salaryMin: 3800,
    salaryMax: 5800,
    description:
      'Planejar e executar campanhas de aquisição em canais digitais, acompanhando métricas de conversão e otimizando investimento.',
    requirements: [
      'Experiência com Google Ads e Meta Ads',
      'Análise de métricas e funis de conversão',
      'Conhecimento em ferramentas de automação',
      'Redação para anúncios e landing pages',
    ],
    benefits: [
      'Jornada de 6 horas',
      'Trabalho remoto',
      'Auxílio internet',
      'Auxílio educação',
    ],
  },
  {
    title: 'Arquiteto(a) de Soluções',
    slug: 'arquiteto-de-solucoes-creditas',
    companyName: 'Creditas',
    location: 'São Paulo, SP',
    workMode: 'hybrid',
    employmentType: 'full-time',
    experienceLevel: 'lead',
    salaryMin: 18000,
    salaryMax: 26000,
    description:
      'Definir a arquitetura de soluções de crédito garantido, equilibrando escalabilidade, segurança, custo e velocidade de entrega dos times.',
    requirements: [
      'Experiência extensa em arquitetura de sistemas',
      'Domínio de padrões distribuídos e integração',
      'Capacidade de articular decisões técnicas com o negócio',
      'Experiência com mentoria técnica',
    ],
    benefits: [
      'Plano de saúde e odontológico',
      'Auxílio educação anual',
      'Participação nos lucros',
      'Flexibilidade de trabalho híbrido',
    ],
  },
  {
    title: 'Especialista em Atendimento ao Cliente',
    slug: 'especialista-atendimento-cliente-ifood',
    companyName: 'iFood',
    location: 'Remoto',
    workMode: 'remote',
    employmentType: 'full-time',
    experienceLevel: 'mid',
    salaryMin: 3400,
    salaryMax: 4900,
    description:
      'Resolver demandas de consumidores e restaurantes por chat e telefone, melhorando continuamente os fluxos de atendimento.',
    requirements: [
      'Experiência em atendimento multicanal',
      'Ótima escrita em português',
      'Perfil analítico para identificar padrões',
      'Trabalho remoto com ambiente organizado',
    ],
    benefits: [
      'Trabalho remoto',
      'Plano de saúde',
      'Auxílio home office',
      'Convênio com farmácias',
    ],
  },
]

interface SeedStage {
  title: string
  description: string
}

const stageInscricao: SeedStage = {
  title: 'Inscrição',
  description: 'Envie o seu currículo pelo AkiVagas em poucos cliques.',
}
const stageAnalise: SeedStage = {
  title: 'Análise de perfil',
  description: 'O time avalia o encaixe da sua experiência com a vaga — até 5 dias úteis.',
}
const stageRh: SeedStage = {
  title: 'Entrevista com RH',
  description: 'Conversa de 30 minutos sobre a sua trajetória, expectativas e cultura da empresa.',
}
const stageTecnica: SeedStage = {
  title: 'Entrevista técnica',
  description: 'Discussão prática com o time da área, por vídeo ou presencial.',
}
const stageProposta: SeedStage = {
  title: 'Proposta',
  description: 'Retorno com feedback construtivo e proposta de contratação.',
}

/** Processo seletivo padrão das vagas de demonstração. */
function stagesFor(job: Pick<SeedJob, 'employmentType' | 'experienceLevel'>): SeedStage[] {
  const steps = [stageInscricao, stageAnalise, stageRh]
  const isEntry = job.experienceLevel === 'entry' || job.employmentType === 'internship'
  if (!isEntry) steps.push(stageTecnica)
  steps.push(stageProposta)
  return steps
}

export function seedIfEmpty() {
  const jobCount = db.prepare('SELECT COUNT(*) AS count FROM jobs').get() as { count: number }
  if (jobCount.count > 0) return
  const insertCompany = db.prepare(
    `INSERT INTO companies (name, slug, industry, location, website, description)
     VALUES (@name, @slug, @industry, @location, @website, @description)`,
  )
  const insertJob = db.prepare(
    `INSERT INTO jobs (
       title, slug, company_name, company_id, location, work_mode, employment_type,
       experience_level, salary_min, salary_max, description, requirements, benefits,
       stages, status
     ) VALUES (
       @title, @slug, @companyName, @companyId, @location, @workMode, @employmentType,
       @experienceLevel, @salaryMin, @salaryMax, @description, @requirements, @benefits,
       @stages, 'active'
     )`,
  )

  const run = db.transaction(() => {
    const companyIdByName = new Map<string, number>()
    for (const company of companies) {
      const info = insertCompany.run(company)
      companyIdByName.set(company.name, Number(info.lastInsertRowid))
    }
    for (const job of jobs) {
      insertJob.run({
        ...job,
        companyId: companyIdByName.get(job.companyName) ?? null,
        requirements: JSON.stringify(job.requirements),
        benefits: JSON.stringify(job.benefits),
        stages: JSON.stringify(stagesFor(job)),
      })
    }
  })

  run()
  // Todas as empresas semeadas nascem com a página publicada.
  db.exec('UPDATE companies SET page_published = 1')
  console.log(`[seed] ${companies.length} empresas e ${jobs.length} vagas criadas.`)
}

/**
 * Contas de demonstração para testar o site sem precisar cadastrar.
 * São recriadas automaticamente se alguém apagar o banco.
 */
export const DEMO_PASSWORD = 'senha1234'
const DEMO_COMPANY_NAME = 'Nubank'
const DEMO_INVITE_CODE = 'AKI-NBK001'

interface DemoAccount {
  label: string
  name: string
  email: string
  role: Role
  headline: string
  location: string
  phone: string
  bio: string
  skills: string[]
}

export const demoAccounts: DemoAccount[] = [
  {
    label: 'Candidato',
    name: 'Ana Souza',
    email: 'candidato@akivagas.com',
    role: 'candidate',
    headline: 'Desenvolvedora Front-end',
    location: 'Recife, PE',
    phone: '+55 (81) 99999-1234',
    bio: 'Desenvolvedora front-end com 5 anos de experiência em React e TypeScript. Gosto de construir interfaces acessíveis e rápidas, e estou buscando um time de produto com boa cultura de código.',
    skills: ['React', 'TypeScript', 'Tailwind CSS', 'Acessibilidade', 'Testes automatizados'],
  },
  {
    label: 'Empresa',
    name: 'Mariana Duarte',
    email: 'empresa@akivagas.com',
    role: 'company',
    headline: 'Sócia e Head de Talentos',
    location: 'São Paulo, SP',
    phone: '+55 (11) 98888-4321',
    bio: 'Responsável pelas contratações da empresa, com foco em processos simples e boas experiências para os candidatos.',
    skills: [],
  },
  {
    label: 'Recrutador',
    name: 'Carlos Ferreira',
    email: 'recrutador@akivagas.com',
    role: 'recruiter',
    headline: 'Recrutador de Tecnologia',
    location: 'São Paulo, SP',
    phone: '+55 (11) 97777-5678',
    bio: 'Recrutador de tecnologia com foco em vagas de engenharia e design.',
    skills: [],
  },
]

/** Candidatos extras: só existem para alimentar o funil de candidaturas. */
const extraCandidates = [
  {
    name: 'Bruno Lima',
    email: 'bruno@akivagas.com',
    headline: 'Engenheiro de Software Sênior',
    location: 'São Paulo, SP',
    phone: '+55 (11) 96666-7788',
    bio: 'Engenheiro de software sênior com experiência em serviços distribuídos e mentoria de times.',
    skills: ['Node.js', 'Go', 'Kubernetes', 'PostgreSQL'],
  },
  {
    name: 'Carla Mendes',
    email: 'carla@akivagas.com',
    headline: 'Analista de Dados Pleno',
    location: 'Belo Horizonte, MG',
    phone: '+55 (31) 95555-4433',
    bio: 'Analista de dados focada em transformar dados de produto em decisões.',
    skills: ['SQL', 'Python', 'Power BI', 'dbt'],
  },
]

/** Garante a empresa dona das vagas de demonstração e o código de convite. */
function ensureDemoCompany(): number {
  let company = db
    .prepare('SELECT * FROM companies WHERE name = ? COLLATE NOCASE')
    .get(DEMO_COMPANY_NAME) as CompanyRow | undefined

  if (!company) {
    const info = db
      .prepare(
        'INSERT INTO companies (name, slug, invite_code, industry, location) VALUES (?, ?, ?, ?, ?)',
      )
      .run(DEMO_COMPANY_NAME, 'nubank', DEMO_INVITE_CODE, 'Fintech', 'São Paulo, SP')
    company = db
      .prepare('SELECT * FROM companies WHERE id = ?')
      .get(Number(info.lastInsertRowid)) as CompanyRow
  }

  if (!company.invite_code) {
    db.prepare('UPDATE companies SET invite_code = ? WHERE id = ?').run(
      DEMO_INVITE_CODE,
      company.id,
    )
    company = db.prepare('SELECT * FROM companies WHERE id = ?').get(company.id) as CompanyRow
  }

  return company.id
}

function ensureUser(
  account: Omit<DemoAccount, 'label'> & { companyId?: number; permissions?: string },
): number {
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(account.email) as
    | { id: number }
    | undefined
  if (existing) return existing.id

  const info = db
    .prepare(
      `INSERT INTO users (name, email, password_hash, role, company_id, permissions,
                          headline, location, phone, bio, skills)
       VALUES (@name, @email, @passwordHash, @role, @companyId, @permissions,
               @headline, @location, @phone, @bio, @skills)`,
    )
    .run({
      name: account.name,
      email: account.email,
      passwordHash: hashPassword(DEMO_PASSWORD),
      role: account.role,
      companyId: account.companyId ?? null,
      permissions: account.permissions ?? '{}',
      headline: account.headline,
      location: account.location,
      phone: account.phone,
      bio: account.bio,
      skills: JSON.stringify(account.skills),
    })

  return Number(info.lastInsertRowid)
}

export function ensureDemoAccounts() {
  const companyId = ensureDemoCompany()

  const created = db.transaction(() => {
    let count = 0
    for (const account of demoAccounts) {
      const exists = db.prepare('SELECT 1 FROM users WHERE email = ?').get(account.email)
      if (exists) continue
      count++
      const id = ensureUser({
        ...account,
        companyId: account.role === 'candidate' ? undefined : companyId,
        permissions:
          account.role === 'recruiter' ? JSON.stringify(ALL_PERMISSIONS) : undefined,
      })
      if (account.role === 'company') {
        const company = db
          .prepare('SELECT owner_id FROM companies WHERE id = ?')
          .get(companyId) as { owner_id: number | null }
        if (!company.owner_id) {
          db.prepare('UPDATE companies SET owner_id = ? WHERE id = ?').run(id, companyId)
        }
      }
    }

    for (const candidate of extraCandidates) {
      const exists = db.prepare('SELECT 1 FROM users WHERE email = ?').get(candidate.email)
      if (exists) continue
      count++
      ensureUser({ ...candidate, role: 'candidate' })
    }

    return count
  })

  const newUsers = created()
  if (newUsers > 0) {
    console.log(
      `[seed] ${newUsers} conta(s) de demonstração criada(s).`,
      demoAccounts.map((account) => `${account.email} / ${DEMO_PASSWORD}`).join(' | '),
    )
  }

  seedDemoActivity(companyId)
  seedDemoResume()
  seedRecruiterResume()
  seedDemoCompanyPage(companyId)
}

/** Página própria da empresa de demonstração (perfil + conteúdo publicado). */
function seedDemoCompanyPage(companyId: number) {
  const company = db
    .prepare('SELECT about FROM companies WHERE id = ?')
    .get(companyId) as { about: string | null } | undefined
  if (!company) return

  const about = db.prepare('UPDATE companies SET about = ?, mission = ?, benefits = ?, highlights = ?, social = ?, page_published = 1 WHERE id = ?')

  if (company.about) return

  about.run(
    `Somos um banco digital construído para colocar o controle financeiro nas mãos das pessoas.
    Nascemos em 2013 com a missão de combater a complexidade dos serviços financeiros tradicionais
    e hoje atendemos mais de 100 milhões de clientes no Brasil e na América Latina.

    Aqui você vai encontrar times pequenos e autônomos, código em produção desde o primeiro dia,
    conversas diretas com quem usa o produto e uma cultura onde perguntar é bem-vindo.`,
    `Devolver às pessoas o controle do próprio dinheiro — com transparência, tecnologia de ponta
    e um produto que qualquer pessoa consegue entender.`,
    JSON.stringify([
      'Plano de saúde e odontológico sem coparticipação',
      'Auxílio educação de até R$ 5.000 por ano',
      'Auxílio home office e flexibilidade de horário',
      'Participação nos lucros e resultados',
      'Licença parental estendida',
      'Previdência privada com contribuição da empresa',
      'Reto anual e programas de bem-estar',
    ]),
    JSON.stringify([
      { value: '100M+', label: 'clientes na América Latina' },
      { value: '4.500+', label: 'profissionais de tecnologia' },
      { value: '90+', label: 'nacionalidades no time' },
      { value: '2013', label: 'ano de fundação' },
    ]),
    JSON.stringify([
      { network: 'LinkedIn', url: 'https://www.linkedin.com/company/nubank' },
      { network: 'Instagram', url: 'https://www.instagram.com/nubank' },
      { network: 'X', url: 'https://x.com/nubank' },
    ]),
    companyId,
  )
}

/** Currículo de demonstração do candidato (slug público estável). */
function seedDemoResume() {
  const candidate = db
    .prepare("SELECT id FROM users WHERE email = 'candidato@akivagas.com'")
    .get() as { id: number } | undefined
  if (!candidate) return

  const hasExperience = db
    .prepare('SELECT 1 FROM resume_experiences WHERE user_id = ?')
    .get(candidate.id)
  if (hasExperience) return

  db.prepare('UPDATE users SET resume_slug = ?, website = ? WHERE id = ?').run(
    'ana-souza-7f3a2b',
    'https://anasouza.dev',
    candidate.id,
  )

  const addExperience = db.prepare(
    `INSERT INTO resume_experiences
       (user_id, company, role, location, start_date, end_date, is_current, description, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
  const addEducation = db.prepare(
    `INSERT INTO resume_educations
       (user_id, institution, degree, field_of_study, start_date, end_date, is_current, description, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
  const addLanguage = db.prepare(
    'INSERT INTO resume_languages (user_id, language, level, sort_order) VALUES (?, ?, ?, ?)',
  )
  const addProject = db.prepare(
    `INSERT INTO resume_projects
       (user_id, name, role, url, start_date, end_date, description, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  )
  const addCertification = db.prepare(
    `INSERT INTO resume_certifications
       (user_id, name, issuer, date, credential_id, url, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  )

  const run = db.transaction(() => {
    const id = candidate.id

    addExperience.run(
      id,
      'Nubank',
      'Desenvolvedora Front-end',
      'São Paulo, SP',
      '2022-01',
      null,
      1,
      'Desenvolvimento de interfaces de alta escala em React e TypeScript, com foco em acessibilidade e performance. Atuação próxima de design e backend no fluxo completo de produto.',
      1,
    )
    addExperience.run(
      id,
      'Hotmart',
      'Desenvolvedora Front-end Júnior',
      'Belo Horizonte, MG',
      '2019-03',
      '2021-12',
      0,
      'Criação e manutenção de landing pages e painéis de produto, testes automatizados com Cypress e participação em code review do time.',
      2,
    )

    addEducation.run(
      id,
      'Universidade Federal de Pernambuco',
      'Bacharelado',
      'Ciência da Computação',
      '2015-08',
      '2019-12',
      0,
      'Formação com foco em engenharia de software e desenvolvimento web.',
      1,
    )
    addEducation.run(
      id,
      'Alura',
      'Formação continuada',
      'Desenvolvimento Front-end',
      '2021-01',
      '2023-06',
      0,
      'Trilha de estudos em React, TypeScript, testes e acessibilidade.',
      2,
    )

    addLanguage.run(id, 'Português', 'Nativo', 1)
    addLanguage.run(id, 'Inglês', 'Avançado', 2)
    addLanguage.run(id, 'Espanhol', 'Intermediário', 3)

    addProject.run(
      id,
      'Design System Aberto',
      'Mantenedora',
      'https://github.com/exemplo/design-system',
      '2023-02',
      null,
      'Biblioteca de componentes acessíveis usada por 12 times internos, com documentação viva e testes de regressão visual.',
      1,
    )
    addProject.run(
      id,
      'Painel de Vagas AkiVagas',
      'Desenvolvedora',
      null,
      '2024-05',
      '2024-11',
      'Aplicação completa de busca e gestão de vagas com React, TypeScript e Node.js.',
      2,
    )

    addCertification.run(
      id,
      'Meta Front-End Developer',
      'Meta',
      '2024-05',
      'META-FE-2024-5512',
      'https://coursera.org/verify/meta-fe',
      1,
    )
    addCertification.run(
      id,
      'HTML e CSS na prática',
      'Alura',
      '2023-09',
      null,
      null,
      2,
    )
  })

  run()
}

/** Currículo do recrutador de demonstração (um recrutador também pode ser candidato). */
function seedRecruiterResume() {
  const recruiter = db
    .prepare("SELECT id FROM users WHERE email = 'recrutador@akivagas.com'")
    .get() as { id: number } | undefined
  if (!recruiter) return

  const hasExperience = db
    .prepare('SELECT 1 FROM resume_experiences WHERE user_id = ?')
    .get(recruiter.id)
  if (hasExperience) return

  db.prepare('UPDATE users SET resume_slug = ?, website = ?, headline = ?, location = ?, phone = ?, bio = ?, skills = ? WHERE id = ?').run(
    'carlos-ferreira-5b8e21',
    'https://linkedin.com/in/carlosferreira',
    'Recrutador de Tecnologia',
    'São Paulo, SP',
    '+55 (11) 97777-5678',
    'Recrutador de tecnologia há 8 anos, com foco em vagas de engenharia, design e produto. Gosto de processos simples, feedback honesto e de conectar pessoas a times onde elas crescem.',
    JSON.stringify([
      'Recrutamento técnico',
      'Entrevistas por competências',
      'Employer branding',
      'People analytics',
      'Onboarding',
    ]),
    recruiter.id,
  )

  const addExperience = db.prepare(
    `INSERT INTO resume_experiences
       (user_id, company, role, location, start_date, end_date, is_current, description, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
  const addEducation = db.prepare(
    `INSERT INTO resume_educations
       (user_id, institution, degree, field_of_study, start_date, end_date, is_current, description, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
  const addLanguage = db.prepare(
    'INSERT INTO resume_languages (user_id, language, level, sort_order) VALUES (?, ?, ?, ?)',
  )
  const addProject = db.prepare(
    `INSERT INTO resume_projects
       (user_id, name, role, url, start_date, end_date, description, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  )
  const addCertification = db.prepare(
    `INSERT INTO resume_certifications
       (user_id, name, issuer, date, credential_id, url, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  )

  const run = db.transaction(() => {
    const id = recruiter.id

    addExperience.run(
      id,
      'Nubank',
      'Coordenador de Talentos',
      'São Paulo, SP',
      '2022-03',
      null,
      1,
      'Liderança do time de contratações de tecnologia, com 120+ vagas por ano. Estruturação do funil, entrevistas por competências e programa de onboarding para novos contratados.',
      1,
    )
    addExperience.run(
      id,
      'iFood',
      'Analista de Recrutamento Sênior',
      'Campinas, SP',
      '2019-02',
      '2022-02',
      0,
      'Responsável por vagas de engenharia e produto, parceria com hiring managers e adoção de people analytics para reduzir o tempo de contratação em 30%.',
      2,
    )
    addExperience.run(
      id,
      'TOTVS',
      'Assistente de Recrutamento e Seleção',
      'São Paulo, SP',
      '2016-08',
      '2019-01',
      0,
      'Triagem de currículos, agendamento de entrevistas e apoio na integração de novos colaboradores.',
      3,
    )

    addEducation.run(
      id,
      'Fundação Getulio Vargas',
      'Especialização',
      'Gestão de Pessoas',
      '2021-03',
      '2022-12',
      0,
      'Foco em cultura, desenvolvimento e retenção de talentos.',
      1,
    )
    addEducation.run(
      id,
      'Universidade de São Paulo',
      'Bacharelado',
      'Administração',
      '2012-08',
      '2016-07',
      0,
      null,
      2,
    )

    addLanguage.run(id, 'Português', 'Nativo', 1)
    addLanguage.run(id, 'Inglês', 'Avançado', 2)

    addProject.run(
      id,
      'Programa de mentoria em tecnologia',
      'Idealizador',
      null,
      '2023-01',
      null,
      'Programa interno que conecta pessoas seniores a quem está começando na carreira, com 40 mentorias realizadas até agora.',
      1,
    )

    addCertification.run(
      id,
      'Recrutamento e Seleção Baseado em Competências',
      'FGV',
      '2023-04',
      null,
      null,
      1,
    )
    addCertification.run(
      id,
      'People Analytics na prática',
      'Alura',
      '2024-08',
      null,
      null,
      2,
    )
  })

  run()
}

/** Preenche os painéis: candidaturas em etapas diferentes, vagas salvas e vagas publicadas. */
function seedDemoActivity(companyId: number) {
  const apply = db.prepare(
    `INSERT OR IGNORE INTO applications (job_id, applicant_id, status, cover_note)
     VALUES (?, ?, ?, ?)`,
  )
  const save = db.prepare('INSERT OR IGNORE INTO saved_jobs (job_id, user_id) VALUES (?, ?)')
  const jobBySlug = db.prepare('SELECT id FROM jobs WHERE slug = ?')
  const userByEmail = db.prepare('SELECT id FROM users WHERE email = ?')

  const activity = db.transaction(() => {
    // Candidaturas: várias etapas nas vagas da empresa de demonstração
    const applicationList: Array<[string, string, string, string]> = [
      [
        'candidato@akivagas.com',
        'desenvolvedor-front-end-react-nubank',
        'interview',
        'Trabalho com React e TypeScript há 5 anos, com foco em acessibilidade e performance.',
      ],
      [
        'bruno@akivagas.com',
        'desenvolvedor-front-end-react-nubank',
        'reviewing',
        'Experiência em serviços de alta escala e code review em times distribuídos.',
      ],
      [
        'carla@akivagas.com',
        'desenvolvedor-front-end-react-nubank',
        'submitted',
        'Venho de produto de dados e quero aplicar isso em uma fintech.',
      ],
      [
        'bruno@akivagas.com',
        'engenheiro-devops-nubank',
        'accepted',
        'Kubernetes, Terraform e CI/CD no dia a dia há 4 anos.',
      ],
      [
        'candidato@akivagas.com',
        'analista-de-dados-pleno-totvs',
        'submitted',
        'Tenho experiência com SQL e Power BI em produtos de gestão.',
      ],
      [
        'candidato@akivagas.com',
        'designer-ui-ux-quintoandar',
        'reviewing',
        'Portfólio com produtos digitais publicados e prática em pesquisa com usuários.',
      ],
      [
        // O recrutador também é candidato
        'recrutador@akivagas.com',
        'gerente-de-projeto-magalu',
        'submitted',
        'Sou recrutador de tecnologia há 8 anos e quero migrar para gestão de pessoas de produto.',
      ],
    ]

    for (const [email, slug, status, note] of applicationList) {
      const user = userByEmail.get(email) as { id: number } | undefined
      const job = jobBySlug.get(slug) as { id: number } | undefined
      if (user && job) apply.run(job.id, user.id, status, note)
    }

    // Vagas salvas do candidato principal
    const candidate = userByEmail.get('candidato@akivagas.com') as { id: number } | undefined
    if (candidate) {
      const saved = db
        .prepare('SELECT COUNT(*) AS count FROM saved_jobs WHERE user_id = ?')
        .get(candidate.id) as { count: number }
      if (saved.count === 0) {
        for (const slug of ['product-manager-hotmart', 'engenheiro-software-senior-ifood']) {
          const job = jobBySlug.get(slug) as { id: number } | undefined
          if (job) save.run(job.id, candidate.id)
        }
      }
    }

    // Vagas da empresa de demonstração são publicadas pelo recrutador
    const recruiter = db
      .prepare("SELECT id FROM users WHERE email = 'recrutador@akivagas.com'")
      .get() as { id: number } | undefined
    if (recruiter) {
      const posted = db
        .prepare('SELECT COUNT(*) AS count FROM jobs WHERE posted_by = ?')
        .get(recruiter.id) as { count: number }
      if (posted.count === 0) {
        const own = db.prepare('UPDATE jobs SET posted_by = ? WHERE company_id = ?')
        own.run(recruiter.id, companyId)
      }
    }
  })

  activity()
}

if (process.argv[1] && process.argv[1].endsWith('seed.ts')) {
  seedIfEmpty()
  ensureDemoAccounts()
}
