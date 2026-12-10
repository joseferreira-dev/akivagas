import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import cookieParser from 'cookie-parser'
import express from 'express'
import { attachUser } from './auth.js'
import { applicationsRouter } from './routes/applications.js'
import { companiesRouter } from './routes/companies.js'
import { resumeRouter } from './routes/resume.js'
import { authRouter } from './routes/auth.js'
import { dashboardRouter } from './routes/dashboard.js'
import { jobsRouter } from './routes/jobs.js'
import { ensureDemoAccounts, seedIfEmpty } from './seed.js'

const here = dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.PORT) || 3001

seedIfEmpty()
ensureDemoAccounts()

const app = express()
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())
app.use(attachUser)

app.use('/api/auth', authRouter)
app.use('/api/jobs', jobsRouter)
app.use('/api/applications', applicationsRouter)
app.use('/api/resume', resumeRouter)
app.use('/api/companies', companiesRouter)
app.use('/api/dashboard', dashboardRouter)

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api', (_req, res) => {
  res.status(404).json({ message: 'Recurso não encontrado.' })
})

// Em produção, serve o build do frontend (pasta dist).
const distDir = join(here, '..', 'dist')
if (existsSync(distDir)) {
  app.use(express.static(distDir))
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) return next()
    res.sendFile(join(distDir, 'index.html'))
  })
}

app.listen(PORT, () => {
  console.log(`AkiVagas API rodando em http://localhost:${PORT}`)
})
