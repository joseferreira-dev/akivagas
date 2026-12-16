# AkiVagas

**Portal de vagas de emprego** — reescrito do zero com Node.js, TypeScript e React.

O projeto antigo (HTML/CSS/JS estático) foi substituído por uma aplicação full-stack com
visual e estrutura reformulados, inspirados no site de referência.

## Tecnologias

Ícones de [Devicon](https://devicons.dev/).

### Frontend

| React 19 | Vite 7 | Tailwind CSS 4 | HTML5 | CSS3 |
| :---: | :---: | :---: | :---: | :---: |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg" height="46" alt="React" /> | <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vitejs/vitejs-original.svg" height="46" alt="Vite" /> | <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg" height="46" alt="Tailwind CSS" /> | <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg" height="46" alt="HTML5" /> | <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg" height="46" alt="CSS3" /> |

### Linguagens

| TypeScript 5 | JavaScript (ES2022) |
| :---: | :---: |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg" height="46" alt="TypeScript" /> | <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg" height="46" alt="JavaScript" /> |

### Backend e dados

| Node.js 24 | Express 5 | SQLite |
| :---: | :---: | :---: |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg" height="46" alt="Node.js" /> | <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/express/express-original.svg" height="46" alt="Express" /> | <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/sqlite/sqlite-original.svg" height="46" alt="SQLite" /> |

### Ferramentas

| Git | npm |
| :---: | :---: |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg" height="46" alt="Git" /> | <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/npm/npm-original.svg" height="46" alt="npm" /> |

Também fazem parte do projeto: **React Router 7** (roteamento), **better-sqlite3** (driver do
SQLite), **JWT em cookie httpOnly + bcrypt** (autenticação) e **tsx** (execução do TypeScript
no servidor).

## Como rodar

```bash
npm install
npm run dev        # API (http://localhost:3001) + frontend (http://localhost:5173)
```

Abra <http://localhost:5173>. Na primeira execução o banco é criado em `data/` e
semeado com 8 empresas e 14 vagas de exemplo.

### Contas de demonstração

| Perfil     | E-mail                    | Senha       | O que faz                                            |
| ---------- | ------------------------- | ----------- | ---------------------------------------------------- |
| Candidato  | `candidato@akivagas.com`  | `senha1234` | Busca vagas, candidata-se e acompanha as etapas       |
| Empresa    | `empresa@akivagas.com`    | `senha1234` | Dona da empresa **Nubank**, gerencia equipe e permissões |
| Recrutador | `recrutador@akivagas.com` | `senha1234` | Vinculado à Nubank, publica vagas e move candidaturas |

As contas e o conteúdo dos painéis (candidaturas, vagas salvas, funil e vagas
publicadas) são recriadas automaticamente caso o banco em `data/` seja apagado. Na
tela de **Entrar** há um atalho que preenche os dados com um clique.

### Outros comandos

```bash
npm run build      # valida os tipos e gera o build em dist/
npm start          # sobe só a API (e serve dist/ se ele existir)
npm run seed       # recria os dados de exemplo (apenas se o banco estiver vazio)
npm test           # renderiza todas as rotas e falha se alguma quebrar
npm run test:api   # testa a API (requer a API rodando)
npm run test:resume # testa o CRUD do currículo (requer a API rodando)
npm run test:company # testa o perfil e a página da empresa (requer a API rodando)
```

## Tipos de usuário

| Papel       | Cadastro                       | Permissões                                                        |
| ----------- | ------------------------------ | ----------------------------------------------------------------- |
| **Candidato**  | Livre                        | Buscar/candidatar-se, salvar vagas, currículo e conta             |
| **Empresa**    | Cria a empresa (nome, setor)  | Tudo: publica vagas, vê o funil e **gerencia recrutadores**       |
| **Recrutador** | Informa o **código de convite** da empresa | Entra na empresa com permissões concedidas pela conta Empresa — e também **monta currículo e se candidata a vagas** |

### Permissões concedidas pela empresa ao recrutador

- **Publicar vagas** — cria e reativa/encerra vagas da empresa
- **Gerenciar etapas** — move candidatos entre enviada → em análise → entrevista → aprovada / não selecionado
- **Ver candidatos** — acessa a lista e o funil das vagas

A conta **Empresa** sempre tem todas as permissões. O código de convite é gerado no
cadastro da empresa e aparece no painel e na página **Equipe**.

## Estrutura

```
server/            API Express
  index.ts         rotas, cookie, serving do dist/
  db.ts            schema do SQLite (users, companies, jobs, applications, saved_jobs)
  seed.ts          dados de exemplo + contas de demonstração
  auth.ts          JWT, hash de senha, permissões e middlewares
  routes/          auth, jobs, applications, resume, companies, dashboard
src/               aplicação React
  components/      header, footer, cards, shell do painel, currículo (editor e preview)
  pages/           home, vagas, detalhe, empresas, login, painéis, currículo público
  lib/             cliente HTTP, sessão, formatação, tipos
public/assets/      imagens e ícones do layout
scripts/            checagem de renderização e teste da API
```

## Funcionalidades

- **Largura padronizada**: todas as telas (portal e painéis) usam o mesmo container de 1232px
- **Área de vagas no painel**: rota dedicada `/dashboard/vagas` com a busca
  (cargo, empresa ou local) e os resultados **dentro do painel** — nas demais telas
  do painel a busca não aparece, e o detalhe da vaga também abre no painel com
  botão de volta aos resultados
- **Busca de vagas** com filtros por palavra-chave, localização e tipo de contratação
- **Detalhe da vaga** com requisitos, benefícios, candidatura e vagas semelhantes
- **Etapas do processo seletivo por vaga** (título + descrição): o candidato vê o
  processo completo na vaga e, em *Minhas candidaturas*, em que etapa está a sua
  candidatura; o recrutador monta as etapas ao publicar ou pela página **Editar vaga**
  e acompanha o processo no painel
- **Página própria da empresa**: perfil da empresa (nome, segmento, localização, site,
  descrição) montado pela própria conta Empresa em `/dashboard/company` — apresentação,
  missão e valores, **benefícios**, **destaques em números** e **redes sociais**, com
  estado de **rascunho → publicar** e pré-visualização. A página pública fica em
  `/empresa/:slug`, aparece no diretório e lista as vagas abertas da empresa
- **Diretório de empresas** com vagas abertas por companhia
- **Contas** de candidato, recrutador e empresa (cadastro, login e logout)
- **Painel do candidato**: candidaturas com etapas, vagas salvas e força do perfil
- **Currículo (construtor completo)**: 8 seções — contato, resumo, habilidades,
  experiência, formação, projetos, certificações e idiomas — com **edição em tempo real**
  (o preview atualiza enquanto você digita), ordenação ↑↓, **imprimir/salvar PDF** e
  **link público compartilhável** em `/curriculo/:slug`
  - Disponível para **candidatos e recrutadores** (um recrutador também pode ser
    candidato: ele monta currículo, se candidata a vagas e acompanha tudo em
    *Minhas candidaturas*)
- **Conta**: atualização de dados profissionais
- **Painel da empresa/recrutador**: métricas, vagas publicadas, encerramento e reativação
- **Funil de candidaturas** por vaga com movimentação de etapas
- **Equipe**: código de convite, permissões por recrutador e remoção da equipe

## Layout

O visual segue o site de referência: paleta azul `#005ddc`, tipografia Inter/Poppins,
largura máxima de 1232px e componentes com estados de hover suaves — com a marca
**AkiVagas** e todo o conteúdo em português.
