import Database from 'better-sqlite3'
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const dataDir = join(here, '..', 'data')
mkdirSync(dataDir, { recursive: true })

export const db: Database.Database = new Database(join(dataDir, 'akivagas.db'))

db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'candidate' CHECK (role IN ('candidate', 'recruiter', 'company')),
    company_id INTEGER REFERENCES companies(id) ON DELETE SET NULL,
    permissions TEXT NOT NULL DEFAULT '{}',
    headline TEXT,
    location TEXT,
    phone TEXT,
    bio TEXT,
    skills TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS companies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    owner_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    invite_code TEXT UNIQUE,
    industry TEXT,
    location TEXT,
    website TEXT,
    description TEXT
  );

  CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    company_name TEXT NOT NULL,
    company_id INTEGER REFERENCES companies(id) ON DELETE SET NULL,
    posted_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    location TEXT NOT NULL,
    work_mode TEXT NOT NULL DEFAULT 'hybrid' CHECK (work_mode IN ('on-site', 'hybrid', 'remote')),
    employment_type TEXT NOT NULL DEFAULT 'full-time' CHECK (employment_type IN ('full-time', 'part-time', 'contract', 'internship')),
    experience_level TEXT NOT NULL DEFAULT 'mid' CHECK (experience_level IN ('entry', 'mid', 'senior', 'lead')),
    salary_min INTEGER,
    salary_max INTEGER,
    description TEXT NOT NULL,
    requirements TEXT NOT NULL DEFAULT '[]',
    benefits TEXT NOT NULL DEFAULT '[]',
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'closed')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_id INTEGER NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    applicant_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'reviewing', 'interview', 'accepted', 'rejected')),
    cover_note TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (job_id, applicant_id)
  );

  CREATE TABLE IF NOT EXISTS saved_jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_id INTEGER NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (job_id, user_id)
  );

  CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status);
  CREATE INDEX IF NOT EXISTS idx_jobs_company ON jobs(company_id);
  CREATE INDEX IF NOT EXISTS idx_jobs_posted_by ON jobs(posted_by);
  CREATE INDEX IF NOT EXISTS idx_users_company ON users(company_id);
  CREATE INDEX IF NOT EXISTS idx_applications_applicant ON applications(applicant_id);
  CREATE INDEX IF NOT EXISTS idx_applications_job ON applications(job_id);

  CREATE TABLE IF NOT EXISTS resume_experiences (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    company TEXT NOT NULL DEFAULT '',
    role TEXT NOT NULL DEFAULT '',
    location TEXT,
    start_date TEXT,
    end_date TEXT,
    is_current INTEGER NOT NULL DEFAULT 0,
    description TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS resume_educations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    institution TEXT NOT NULL DEFAULT '',
    degree TEXT NOT NULL DEFAULT '',
    field_of_study TEXT,
    start_date TEXT,
    end_date TEXT,
    is_current INTEGER NOT NULL DEFAULT 0,
    description TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS resume_languages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    language TEXT NOT NULL DEFAULT '',
    level TEXT NOT NULL DEFAULT 'Básico',
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS resume_projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL DEFAULT '',
    role TEXT,
    url TEXT,
    start_date TEXT,
    end_date TEXT,
    description TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS resume_certifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL DEFAULT '',
    issuer TEXT,
    date TEXT,
    credential_id TEXT,
    url TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE INDEX IF NOT EXISTS idx_resume_exp_user ON resume_experiences(user_id);
  CREATE INDEX IF NOT EXISTS idx_resume_edu_user ON resume_educations(user_id);
  CREATE INDEX IF NOT EXISTS idx_resume_lang_user ON resume_languages(user_id);
  CREATE INDEX IF NOT EXISTS idx_resume_proj_user ON resume_projects(user_id);
  CREATE INDEX IF NOT EXISTS idx_resume_cert_user ON resume_certifications(user_id);
`)

/** Colunas novas em tabelas antigas (banco criado em versões anteriores). */
function ensureColumn(table: string, column: string, definition: string): boolean {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>
  if (!columns.some((item) => item.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`)
    console.log(`[db] coluna ${table}.${column} adicionada.`)
    return true
  }
  return false
}

ensureColumn('users', 'resume_slug', 'TEXT')
ensureColumn('users', 'website', 'TEXT')

// Página própria da empresa (perfil + conteúdo montado pela empresa)
ensureColumn('companies', 'about', 'TEXT')
ensureColumn('companies', 'mission', 'TEXT')
ensureColumn('companies', 'benefits', "TEXT NOT NULL DEFAULT '[]'")
ensureColumn('companies', 'highlights', "TEXT NOT NULL DEFAULT '[]'")
ensureColumn('companies', 'social', "TEXT NOT NULL DEFAULT '[]'")
// Bancos antigos ganham a coluna agora: mantém as empresas já existentes visíveis.
if (ensureColumn('companies', 'page_published', 'INTEGER NOT NULL DEFAULT 0')) {
  db.exec('UPDATE companies SET page_published = 1')
}
// Etapas do processo seletivo de cada vaga
ensureColumn('jobs', 'stages', "TEXT NOT NULL DEFAULT '[]'")
// Empresas sem conta dona são as de demonstração (semeadas): sempre publicadas.
db.exec('UPDATE companies SET page_published = 1 WHERE owner_id IS NULL AND page_published = 0')

db.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_resume_slug ON users(resume_slug)')
