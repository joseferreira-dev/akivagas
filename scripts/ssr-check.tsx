import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App'
import { AuthProvider } from '../src/lib/auth'

const routes = [
  '/',
  '/jobs',
  '/jobs/desenvolvedor-front-end-react-nubank',
  '/jobs/nao-existe',
  '/companies',
  '/login',
  '/signup',
  '/dashboard',
  '/dashboard/resume',
  '/dashboard/account',
  '/dashboard/staff',
  '/dashboard/team',
  '/dashboard/post-job',
  '/dashboard/job/desenvolvedor-front-end-react-nubank',
  '/dashboard/job/nao-existe',
  '/dashboard/company',
  '/dashboard/vagas',
  '/dashboard/jobs/desenvolvedor-front-end-react-nubank/edit',
  '/curriculo/ana-souza-7f3a2b',
  '/curriculo/nao-existe',
  '/empresa/nubank',
  '/empresa/nao-existe',
  '/rota-inexistente',
]

let failures = 0

for (const route of routes) {
  try {
    const tree = createElement(
      MemoryRouter,
      { initialEntries: [route] },
      createElement(AuthProvider, null, createElement(App)),
    )
    const html = renderToString(tree)
    if (html.length < 50) throw new Error('renderização vazia')
    console.log(`OK    ${route} (${html.length} chars)`)
  } catch (error) {
    failures++
    console.log(`FALHA ${route}: ${(error as Error).stack}`)
  }
}

console.log(failures === 0 ? '\nTodas as rotas renderizaram.' : `\n${failures} rota(s) com falha.`)
process.exit(failures === 0 ? 0 : 1)
