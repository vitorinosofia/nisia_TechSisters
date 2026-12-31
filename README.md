# nísia

Plataforma de orientação profissional voltada a mulheres que desejam entrar, permanecer ou avançar no mercado de trabalho — com área empresarial para divulgação de vagas, busca de talentos e contato estruturado.

> Da experiência que a usuária já possui até o próximo passo concreto: o nísia analisa currículos, compara experiências com vagas, organiza oportunidades, conecta o aprendizado a trilhas e cursos e apoia o recrutamento via portal de empresas.

[![React](https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-Backend-3FCF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![PHP](https://img.shields.io/badge/PHP-8-777BB4?logo=php&logoColor=white)](https://www.php.net/)

---

## Sumário

- [Visão geral](#visão-geral)
- [Concepção e uso de IA](#concepção-e-uso-de-ia)
- [Funcionalidades](#funcionalidades)
- [Arquitetura](#arquitetura)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Tecnologias](#tecnologias)
- [Pré-requisitos](#pré-requisitos)
- [Configuração inicial](#configuração-inicial)
- [Como executar o projeto](#como-executar-o-projeto)
- [Navegação da aplicação](#navegação-da-aplicação)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Supabase](#supabase)
- [API PHP](#api-php)
- [Scripts disponíveis](#scripts-disponíveis)
- [Qualidade e validação](#qualidade-e-validação)
- [Estrutura de dados](#estrutura-de-dados)
- [Segurança e privacidade](#segurança-e-privacidade)
- [Deploy](#deploy)
- [Solução de problemas](#solução-de-problemas)
- [Contribuição](#contribuição)

---

## Visão geral

O nísia transforma dados profissionais em uma jornada objetiva de desenvolvimento de carreira, sem inventar experiências ou credenciais.

Fluxo principal da candidata:

1. Cria uma conta ou entra na plataforma.
2. Envia um currículo em PDF, usa texto salvo ou informa a própria experiência.
3. Informa a descrição de uma vaga (ou seleciona uma vaga da vitrine).
4. O sistema compara o currículo com os requisitos da vaga.
5. Exibe aderência, evidências encontradas, lacunas e plano de estudos.
6. Permite adaptar o currículo com confirmação de lacunas, exportar (`.md` / PDF), explorar vagas, acompanhar candidaturas e estudar em trilhas/cursos.

Fluxo empresarial:

1. Acesso/cadastro empresarial e shell dedicado (`CompanyShell`).
2. Gestão de perfil da empresa e CRUD de vagas (`Ativa`, `Rascunho`, `Encerrada`).
3. Acompanhamento de etapas do processo seletivo, seleção em lote de candidatas compatíveis, vínculo de testes/provas por fase e disparo de notificações por e-mail.
4. Busca e filtragem de talentos por cargo, habilidade e senioridade (`TALENT_LEVELS`).
5. Visualização de perfil e registro/apoio de contato.

---

## Concepção e uso de IA

- **Autoria e visão de produto:** A concepção do **nísia**, o recorte do problema, as regras de produto (como fidelidade estrita às evidências do currículo, consentimento LGPD explícito e separação entre candidatura e análise), a identidade visual e o fluxo das jornadas foram idealizados e conduzidos por mim.
- **IA utilizada na construção:** O **Google Gemini** foi utilizado como ferramenta de apoio técnico durante o desenvolvimento — auxiliando na estruturação de componentes React/TypeScript, endpoints PHP, consultas SQL/RLS no Supabase, revisões de acessibilidade e documentação — além de compor o motor de análise e adaptação de currículos em tempo de execução via API.

---

## Funcionalidades

### Análise, adaptação e exportação de currículo

- Upload de PDF com limite de 10 MB e extração local no navegador (`pdf.js`) ou via backend (`/extract-pdf`).
- Inserção/edição manual e reutilização de currículos salvos na conta.
- Comparação com título, URL e descrição da vaga (pontuação, resumo, habilidades correspondentes, lacunas e plano de estudos).
- Adaptação baseada em evidências com perguntas para lacunas (`missing_prompts`), consolidação de respostas (`/adapt-resume/merge`) e exportação em Markdown (`/adapt-resume/export`) e PDF (`/adapt-resume/export-pdf`).
- Consentimento explícito antes do envio dos dados.

### Autenticação, perfil e privacidade

- Cadastro, login e recuperação de senha via Supabase Auth (com helper auxiliar de Firebase em `frontend/src/lib/firebase.ts`).
- Perfil com nome, cargo de interesse, nível atual, LinkedIn e currículo ativo.
- Gerenciamento de currículos no banco e no bucket privado `resumes`.

### Vagas e candidaturas

- Consulta de vagas persistidas no Supabase (`public.jobs` e `public.company_jobs`).
- Sincronização via Edge Function `sync-jobs` (com fontes externas configuradas nos Secrets).
- Filtros por categoria e busca textual, separando análise de compatibilidade e candidatura.
- Acompanhamento de candidaturas (`/minhas-candidaturas`) com linha do tempo de etapas e botão para testes anexados pela empresa.

### Trilhas, cursos e prática

- Conteúdo modular organizado por pasta de curso em `frontend/src/data/courses/` (ex.: `base-frontend-web`).
- Leitura acessível, marca-texto por trecho ou parágrafo inteiro, leitura em voz alta, ajuste de fonte, exportação em PDF, preview interativo de código e questões de revisão.
- Acompanhamento de progresso por usuária (`track_progress` + apoio local).

### Portal de empresas

- Páginas separadas em `frontend/src/pages/companies/` (`CompanyHome`, `CompanyAuth`, `CompanyDashboard`, `CompanyJobs`, `CompanyJobEditor`, `CompanyJobApplications`, `CompanyTalents`, `CompanyTalentProfile`, `CompanyTalentMessage`, `CompanyProfile`).
- Integração com rotas autenticadas da API PHP (`/companies/*`) e notificações por etapa via Edge Function (`notify-application-status`).

---

## Arquitetura

```mermaid
flowchart LR
    U[Usuária / Empresa] --> F[Frontend React + Vite]
    F --> SA[Supabase Auth]
    F --> SD[Supabase Postgres + RLS]
    F --> SS[Supabase Storage: resumes]
    F --> EF[Supabase Edge Functions]
    EF --> AI[Google Gemini]
    EF --> JOBS[Fontes de vagas]
    F --> PHP[API PHP]
    PHP --> PDF[Gerador PDF nativo]
    PHP --> AI
    PHP --> SD
```

### Separação de responsabilidades

| Camada | Responsabilidade |
|---|---|
| `frontend/` | Interface, rotas, estado, autenticação de cliente, catálogo modular de cursos e chamadas de serviço |
| `api/` | Serviço HTTP PHP, extração de PDF, análise/adaptação/merge/exportação PDF, chat de carreira e rotas `/companies/*` |
| `supabase/functions/` | Edge Functions serverless (`analyze-resume`, `sync-jobs`, `notify-application-status`, `delete-account`) |
| `supabase/migrations/` | Evolução do esquema PostgreSQL, índices e políticas RLS |

---

## Estrutura do repositório

```text
nisia/
├── frontend/
│   ├── public/                     # Arquivos estáticos e .htaccess (SPA)
│   ├── src/
│   │   ├── assets/                 # Recursos visuais
│   │   ├── components/             # Layout, Navbar, LessonReader, CompanyShell, etc.
│   │   ├── data/
│   │   │   ├── companyTalents.ts   # TALENT_LEVELS e base inicial de talentos
│   │   │   └── courses/            # 1 pasta por curso (meta, módulos, desafios, index)
│   │   ├── hooks/                  # Hooks React (ex.: progresso de trilhas)
│   │   ├── lib/                    # supabase.ts, firebase.ts, pythonApi.ts, pdf.ts
│   │   ├── pages/
│   │   │   └── companies/          # Telas separadas do portal empresarial
│   │   └── types/                  # Tipos TypeScript compartilhados
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
├── api/
│   ├── index.php                   # Rotas PHP e integração Gemini/Supabase
│   ├── config.php                  # Configuração server-side fora do bundle
│   ├── .env.example                # Modelo de configuração do servidor
│   └── .htaccess                   # Regras locais da API
├── supabase/
│   ├── functions/
│   │   ├── analyze-resume/
│   │   ├── notify-application-status/
│   │   └── sync-jobs/
│   └── migrations/
├── package.json
└── README.md
```

---

## Tecnologias

- **Frontend:** React 19, TypeScript, Vite 8, React Router, Tailwind CSS 4 (`@tailwindcss/vite`), Supabase JS, Firebase SDK (auxiliar), `pdf.js`, Lucide React.
- **Backend:** PHP 8+, cURL, Apache mod_rewrite e geração nativa de PDF.
- **Plataforma:** Supabase (Auth, PostgreSQL + RLS, Storage, Edge Functions em Deno), Google Gemini API.

---

## Pré-requisitos

- Node.js 20+ e npm 10+
- PHP 8+ com cURL habilitado (Apache com mod_rewrite recomendado)
- Projeto no Supabase configurado
- Chave da API Google Gemini (para backend e/ou Edge Functions)
- Supabase CLI (opcional para deploy de migrations, secrets e Edge Functions)

---

## Configuração inicial

1. Clone o repositório e entre na pasta:

```powershell
git clone <URL_DO_REPOSITORIO>
cd nisia
```

2. Instale as dependências do frontend:

```powershell
npm run frontend:install
```

3. Crie `frontend/.env` a partir de `frontend/.env.example`, configure `VITE_API_URL=/api` e reinicie o Vite sempre que alterar variáveis.

4. Para desenvolvimento local com PHP, copie o modelo de configuração do servidor:

```powershell
Copy-Item api/.env.example api/.env
```

5. Preencha as credenciais secretas em `api/.env` ou no caminho pai `nisia_TechSisters-secrets/php.env`. Não use arquivos `.env` no bundle do frontend.

6. Aplique migrations/SQL no Supabase, crie o bucket privado `resumes`, configure RLS e publique as Edge Functions necessárias.

---

## Como executar o projeto

### Terminal 1 — Frontend

```powershell
npm run frontend:dev
```

Padrão: `http://localhost:5173`.

### Backend PHP

Em outro terminal, na raiz do projeto:

```powershell
& "C:\xampp\php\php.exe" -S localhost:8000 api/index.php
```

Depois confirme `http://localhost:8000/api/health`. Em ambiente Apache, sirva o diretório do projeto ou coloque `frontend/dist` e `api/` na raiz pública. A API fica em `/api` (`GET /api/health`).

---

## Navegação da aplicação

| Caminho | Finalidade |
|---|---|
| `/` | Início |
| `/entrar` | Autenticação e recuperação de senha |
| `/analise` | Análise de currículo × vaga |
| `/resultado` | Resultado e envio para adaptação |
| `/curriculo/montar` | Construção guiada de currículo (`ResumeBuilder`) |
| `/curriculo/adaptar` | Adaptação, confirmação de lacunas e exportação |
| `/vagas` | Busca, filtros e sincronização de vagas |
| `/minhas-candidaturas` | Acompanhamento de etapas e testes das vagas inscritas |
| `/consultor` | Assistente/orientação de carreira |
| `/trilhas` e `/trilhas/:slug` | Trilhas modulares e acompanhamento |
| `/cursos` e `/cursos/:slug` | Catálogo e conteúdo de cursos |
| `/perfil` | Dados pessoais, currículos e privacidade |
| `/empresas/*` | Portal empresarial (dashboard, vagas, candidaturas, talentos, perfil e contato) |

---

## Variáveis de ambiente

### Frontend (`frontend/.env`)

- `VITE_SUPABASE_URL` (obrigatória)
- `VITE_SUPABASE_ANON_KEY` (obrigatória — chave pública; nunca usar `service_role`)
- `VITE_API_URL` (mesma origem em produção: `/api`)
- `VITE_FIREBASE_*` (opcionais, apenas para o helper auxiliar)

### Backend (`php.env`, fora do repositório)

- `GEMINI_API_KEY`
- `GEMINI_MODEL` (ex.: `gemini-2.5-flash` ou modelo ativo na chave)
- `CORS_ORIGINS` (lista separada por vírgulas, ex.: `http://localhost:5173,http://127.0.0.1:5173`)
- `SUPABASE_URL` e `SUPABASE_ANON_KEY` (validação de Bearer token e acesso via PostgREST respeitando RLS)

### Secrets das Edge Functions (Supabase)

- `GEMINI_API_KEY`
- Chaves de fontes externas habilitadas na `sync-jobs` (ex.: `ADZUNA_APP_ID`, `ADZUNA_APP_KEY`, `JSEARCH_API_KEY` conforme o código implantado)
- `SUPABASE_SERVICE_ROLE_KEY` (apenas no ambiente serverless; nunca no frontend)

---

## Supabase

- **Migrations:** aplique os arquivos em `supabase/migrations/` (incluindo campos de sincronização em `jobs`, etapas/provas em `company_jobs` e histórico em `company_job_applications`).
- **Tabelas principais:** `profiles`, `resumes`, `analyses`, `jobs`, `courses`, `track_progress`, `companies`, `company_jobs`, `company_job_applications`, `company_messages` (valide nomes e RLS no schema ativo).
- **Storage:** bucket privado `resumes` com políticas por pasta do usuário (`auth.uid()`).
- **Edge Functions:**

```powershell
supabase functions deploy analyze-resume --project-ref <PROJECT_REF>
supabase functions deploy sync-jobs --project-ref <PROJECT_REF>
supabase functions deploy notify-application-status --project-ref <PROJECT_REF>
```

---

## API PHP

- `GET /health` — status da API.
- `POST /extract-pdf` — extração de texto de PDF (`multipart/form-data`, limite de 10 MB).
- `POST /analyze-resume` — análise comparativa currículo × vaga.
- `POST /adapt-resume` — rascunho adaptado e `missing_prompts`.
- `POST /adapt-resume/merge` — consolidação das respostas confirmadas.
- `POST /adapt-resume/export` — exportação em Markdown.
- `POST /adapt-resume/export-pdf` — geração nativa de PDF do currículo adaptado.
- `POST /export-resume-pdf` — geração nativa de PDF do currículo montado.
- `POST /formalize-resume` — revisão formal dos textos do currículo.
- `POST /career-chat` — orientação de carreira baseada no currículo.
- Rotas `/companies/*` — autenticação e operações do portal empresarial.
- O modelo recomendado é `gemini-2.5-flash-lite`; `gemini-2.5-flash` pode ficar como reserva.
- Tentativas Gemini são registradas em `api/gemini.log` e no log de erro do PHP sem chave ou conteúdo do currículo.

---

## Scripts disponíveis

| Comando | Ação |
|---|---|
| `npm run frontend:install` | Instala dependências do frontend |
| `npm run frontend:dev` | Inicia o Vite |
| `npm run frontend:build` | Type-check e build de produção |
| `npm run frontend:lint` | Executa o lint do frontend |
| `npm run frontend:preview` | Pré-visualiza `frontend/dist/` |
| `npm run backend:dev` | Inicia o servidor PHP local na porta 8000 |

---

## Qualidade e validação

- Frontend: `cd frontend && npx tsc --noEmit && npm run build`
- Backend PHP: `& "C:\xampp\php\php.exe" -l api/index.php`
- API local: `Invoke-RestMethod http://localhost:8000/api/health`

---

## Estrutura de dados

- Currículos e análises ficam vinculados à usuária autenticada (`resumes`, `analyses`, Storage `resumes`).
- Vagas usam `external_id` e `last_seen_at` para evitar duplicação na sincronização.
- Trilhas combinam conteúdo modular em `frontend/src/data/courses/` com persistência de progresso em `track_progress`.
- Dados empresariais ficam isolados por RLS (`owner_id` / vínculo com `companies`).

---

## Segurança e privacidade

- Nunca comitar `.env`, `.env.*`, chaves reais ou `.venv/`.
- Rotacione qualquer chave de API que tenha sido exposta em logs, prints ou conversas.
- Manter `SUPABASE_SERVICE_ROLE_KEY` e `GEMINI_API_KEY` fora do bundle do frontend.
- Restringir `CORS_ORIGINS` às origens reais em produção.

---

## Deploy

1. Gere o frontend com `npm run frontend:build`.
2. Publique todo o conteúdo gerado em `frontend/dist/` na raiz pública da HostGator.
3. Publique a pasta `api/` separadamente na raiz pública, mantendo `api/index.php`, `api/config.php` e `api/.htaccess`.
4. Configure `GEMINI_API_KEY`, `GEMINI_MODEL`, `CORS_ORIGINS`, `SUPABASE_URL` e `SUPABASE_ANON_KEY` no ambiente PHP ou em `api/.env` no servidor.
5. Inclua o domínio real da HostGator em `CORS_ORIGINS`, separado por vírgulas das origens locais.
6. Confirme que `api/.htaccess` permite `mod_rewrite` e teste `https://SEU-DOMINIO/api/health`.
7. No Supabase, confirme migrations, RLS, bucket privado `resumes`, Secrets e Edge Functions; atualize Site URL e Redirect URLs no Auth.

---

## Solução de problemas

- **401 no Supabase REST:** confira `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no `frontend/.env` e reinicie o Vite.
- **Erro de conexão com `/career-chat` ou `/analyze-resume`:** confirme que o Apache/PHP está ativo, que `api/index.php` está acessível e que `VITE_API_URL=/api`.
- **CORS no PHP:** inclua protocolo, host e porta exatos em `CORS_ORIGINS`.
- **PDF não baixa:** confirme que `api/export-resume-pdf` ou `api/adapt-resume/export-pdf` responde com `Content-Type: application/pdf`.
- **Rota SPA retorna 404 no Apache:** mantenha o `.htaccess` dentro de `frontend/dist/` e habilite `mod_rewrite`.

---

## Contribuição

1. Trabalhe em branch própria mantendo a separação entre `frontend/`, `api/` e `supabase/`.
2. Atualize este `README.md` quando adicionar rotas, endpoints, tabelas ou variáveis.
3. Rode type-check, build e testes antes de abrir PR/merge.