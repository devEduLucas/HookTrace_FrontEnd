# HookTrace — Frontend

> Interface web para criar endpoints de captura, inspecionar webhooks recebidos e executar Replay.
>
> **Tagline:** Understand every request.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Vitest](https://img.shields.io/badge/Tests-Vitest-6E9F18?logo=vitest&logoColor=white)](https://vitest.dev/)
[![CI](https://github.com/devEduLucas/HookTrace_FrontEnd/actions/workflows/frontend-ci.yml/badge.svg)](https://github.com/devEduLucas/HookTrace_FrontEnd/actions/workflows/frontend-ci.yml)

O **HookTrace Frontend** é o painel web do [HookTrace](https://github.com/devEduLucas/HookTrace_Backend). Ele consome a API REST do back-end para que desenvolvedores recebam webhooks em uma URL própria, vejam cada detalhe da requisição (método, headers, query e payload) e reenviem o evento para o seu serviço durante a depuração de integrações.

> **Status atual:** landing page, cadastro, login, renovação de sessão, dashboard, gerenciamento de endpoints, histórico global de eventos com filtros e paginação, inspector de eventos, Replay manual com resultado e tema claro/escuro estão implementados. Atualização em tempo real e histórico global paginado de Replay dependem de evolução da API e não fazem parte deste front-end hoje.

---

## 1. Telas

> Adicione as capturas em `docs/screenshots/` com os nomes abaixo para que as imagens apareçam neste README.

| Landing page | Dashboard |
|---|---|
| ![Landing page](docs/screenshots/landing.png) | ![Dashboard](docs/screenshots/dashboard.png) |

| Endpoints | Detalhes do endpoint |
|---|---|
| ![Endpoints](docs/screenshots/endpoints.png) | ![Detalhes do endpoint](docs/screenshots/endpoint-details.png) |

| Eventos | Inspector e Replay |
|---|---|
| ![Eventos](docs/screenshots/events.png) | ![Inspector de evento](docs/screenshots/event-inspector.png) |

| Login | Tema claro |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Tema claro](docs/screenshots/light-theme.png) |

---

## 2. Como o produto funciona (visão do usuário)

1. O usuário cria uma conta e entra no painel.
2. Em **Endpoints**, cria um endpoint de captura e copia a URL gerada. A URL é exibida **uma única vez**.
3. Cola a URL no serviço externo que envia os webhooks (gateway de pagamento, repositório Git, ERP etc.).
4. Cada requisição recebida aparece em **Eventos**, com filtros por endpoint, método e período.
5. Ao abrir um evento, o **Inspector** mostra payload, headers e query string.
6. Para depurar, o usuário configura um destino de Replay (padrão do endpoint ou alternativo) e reenvia o evento. O resultado aparece na hora e fica no histórico.

O front-end não recebe webhooks: quem recebe e persiste as requisições é a API. O painel apenas lê, filtra e exibe esses dados e dispara as ações do usuário.

---

## 3. Funcionalidades

### Landing page
- Hero com fluxo de captura animado e card de evento que alterna exemplos.
- Seções de captura, inspector, replay, passos e garantias, com demos interativas.
- Animações guiadas por scroll, barra de progresso, menu que destaca a seção atual e suporte a `prefers-reduced-motion`.

### Autenticação
- Cadastro, login e logout.
- Renovação automática da sessão com refresh token rotativo.

### Workspace (área logada)
- **Dashboard:** totais de endpoints, eventos e Replays, gráfico de eventos por dia, eventos e tentativas recentes.
- **Endpoints:** criar, listar, editar, ativar/desativar, excluir, rotacionar a URL de captura e configurar o destino padrão de Replay.
- **Eventos:** histórico global com filtros (endpoint, método HTTP, período) e paginação.
- **Inspector:** payload decodificado (JSON formatado, texto, binário com prévia hexadecimal), headers, query string e histórico de Replays do evento.
- **Replay:** execução manual para o destino padrão ou outra URL, com resultado, status HTTP, duração e erro.
- **Tema** claro/escuro persistido no navegador.

---

## 4. Tecnologias

| Tecnologia | Uso |
|---|---|
| React 19 | Interface |
| TypeScript 7 | Tipagem estrita (`noUnusedLocals`, `verbatimModuleSyntax`) |
| Vite 8 | Dev server e build |
| Lucide React | Ícones |
| CSS puro | Estilos e design tokens (sem framework de UI) |
| Fetch API | Cliente HTTP próprio, com renovação de sessão |
| Vitest | Testes unitários |
| oxlint | Lint |
| GitHub Actions | Lint, testes e build a cada push e pull request |

Decisões:
- **Sem biblioteca de roteamento.** As rotas são resolvidas por `routeFromPath` e pela History API (`pushState` + `popstate`).
- **Sem biblioteca de estado.** O estado do workspace vive em `App.tsx` com hooks do React.
- **Cliente HTTP com `fetch`.** Dá controle direto sobre renovação de sessão e respostas 204.

---

## 5. Arquitetura e organização do código

SPA em React organizada por funcionalidades (`features/`) e com componentes compartilhados na raiz:

```text
src/
├── main.tsx                 # Ponto de entrada
├── App.tsx                  # Rotas, estado global e páginas do workspace
├── api.ts                   # Camada de acesso à API (tipos, sessão, requests)
├── api.test.ts              # Testes da decodificação de payload
├── ui.tsx                   # Componentes compartilhados (Button, Logo, ThemeToggle, MethodBadge, CountUp)
├── motion.ts                # Utilitários de animação (useReveal, reveal, prefersReducedMotion)
├── index.css                # Tokens de design e estilos do app
└── features/
    ├── auth/                # Login e cadastro
    │   ├── index.ts, AuthPage.tsx, auth.css, types.ts
    │   ├── components/      # Vitrine, abas, campos, formulários e consentimento
    │   ├── data/content.ts  # Textos da autenticação
    │   ├── hooks/useAuthSubmit.ts
    │   └── lib/              # Validação e testes de senha
    ├── legal/               # Termos de Uso e Política de Privacidade
    │   ├── index.ts, LegalPage.tsx, legal.css
    │   └── data/documents.ts
    └── landing/             # Landing page isolada por feature
        ├── index.ts
        ├── LandingPage.tsx  # Composição das seções
        ├── landing.css      # Estilos escopados em .lp
        ├── data/content.ts  # Textos e dados de exemplo
        ├── hooks/           # useScrollSpy, usePageScroll, useInView
        └── components/      # HeroVisual, CaptureTerminal, InspectorDemo,
                             # ReplayDemo, Workflow, Guarantees, LandingHeader, Words
```

### Camadas

| Camada | Arquivo(s) | Responsabilidade |
|---|---|---|
| Apresentação | `App.tsx`, `features/*/components`, `ui.tsx` | Telas e componentes |
| Estado e navegação | `App.tsx` | Rota atual, sessão, tema, toasts, dados carregados |
| Acesso a dados | `api.ts` | Contratos da API, tokens, erros e renovação de sessão |
| Animação | `motion.ts`, `features/landing/hooks` | Reveal em scroll, scroll spy, redução de movimento |
| Estilo | `index.css`, `features/landing/landing.css` | Tokens, temas e layout |

### Fluxo de dados

```text
Ação do usuário
     |
     v
Componente (App.tsx)
     |
     v
api.ts  --- Authorization: Bearer <access token> --->  HookTrace API
     |
     v
Estado React atualizado  ->  Tela renderizada
```

### Fluxo de sessão

```text
Requisição autenticada
     |
     +-- 2xx --> resposta
     |
     +-- 401 --> refresh único em andamento (compartilhado entre chamadas)
                    |
                    +-- sucesso --> tokens rotacionados, requisição repetida
                    |
                    +-- falha   --> sessão limpa + evento "hooktrace:session-expired"
                                    -> usuário volta para o login
```

### Organização por feature

`landing/`, `auth/` e `legal/` são módulos isolados em `src/features/`. Novas áreas devem seguir o mesmo padrão: `data/` para conteúdo, `hooks/` para comportamento, `components/` para UI e um arquivo de composição na raiz da feature.

---

## 6. Rotas da interface

| Rota | Descrição |
|---|---|
| `/` | Landing page |
| `/login` | Login |
| `/register` | Cadastro |
| `/terms` | Termos de Uso |
| `/privacy` | Política de Privacidade |
| `/app/dashboard` | Dashboard |
| `/app/endpoints` | Lista e criação de endpoints |
| `/app/endpoints/:id` | Configuração do endpoint e destino de Replay |
| `/app/events` | Histórico global de eventos |
| `/app/events/:id` | Inspector e Replays do evento |
| `/app/replays` | Tentativas de Replay recentes |

Qualquer outro caminho exibe a página de não encontrado. Rotas `/app/*` exigem sessão ativa.

---

## 7. Integração com a API

Base: `VITE_API_BASE_URL` (padrão `http://localhost:8080/api/v1`). Os contratos seguem o [`docs/API.md`](https://github.com/devEduLucas/HookTrace_Backend/blob/main/docs/API.md) do back-end.

### Chamadas usadas pelo front

| Área | Rotas |
|---|---|
| Autenticação | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `POST /auth/refresh`, `POST /auth/logout` |
| Dashboard | `GET /dashboard` |
| Endpoints | `GET/POST /endpoints`, `GET/PUT/DELETE /endpoints/{id}`, `POST /endpoints/{id}/rotate-token`, `PUT/DELETE /endpoints/{id}/destination` |
| Eventos | `GET /events`, `GET/DELETE /events/{id}` |
| Replay | `POST /events/{id}/replay`, `GET /events/{id}/replays`, `GET /replays/{id}` |

### Decisões de integração

- **Tokens em `sessionStorage`:** access e refresh token são apagados ao fechar a aba.
- **Renovação única:** vários 401 simultâneos compartilham uma só chamada de refresh.
- **URL de captura é segredo de exibição única:** o front mostra o valor retornado na criação ou rotação e não tenta consultá-lo depois.
- **Payload em Base64:** o corpo vem codificado e é decodificado no navegador, preservando UTF-8; JSON é formatado e dados binários mostram uma prévia hexadecimal.
- **Headers sensíveis:** exibidos exatamente como a API devolve (mascarados como `[ENCRYPTED]`).
- **Replay síncrono:** a interface avalia o campo `successful` da tentativa, não apenas o HTTP 201 da criação.
- **Histórico de Replay:** a API não tem rota global paginada, então a tela usa as tentativas recentes do dashboard e as do evento. O front não simula essa capacidade.

---

## 8. Segurança no front-end

- Nenhum segredo é guardado em código ou em `localStorage`; apenas o tema fica em `localStorage`.
- A URL de captura nunca é reexibida depois do primeiro retorno.
- Conteúdo de eventos é renderizado como texto, nunca como HTML.
- A proteção contra SSRF, o isolamento entre usuários, o rate limit e a criptografia de dados sensíveis são feitos **no back-end**.
- O back-end precisa liberar a origem do front em `CORS_ALLOWED_ORIGINS`.

---

## 9. Design e temas

- Tema **escuro** (padrão) e **claro**, aplicados por `data-theme` no `<html>` e salvos em `hooktrace.theme`.
- Tokens em `:root` (`--bg`, `--surface`, `--primary`, `--secondary`, `--success`, `--danger`...).
- Fontes: **Space Grotesk** (títulos), **DM Sans** (interface) e **DM Mono** (código).
- Layout responsivo para desktop, tablet e mobile.
- Animações respeitam `prefers-reduced-motion`.

---

## 10. Configuração local

### Pré-requisitos

- Node.js 22 ou superior
- Back-end HookTrace em execução (veja o [README do back-end](https://github.com/devEduLucas/HookTrace_Backend#readme))

### Instalar e executar

```bash
git clone https://github.com/devEduLucas/HookTrace_FrontEnd.git
cd HookTrace_FrontEnd
npm install
cp .env.example .env
npm run dev
```

O app abre em `http://localhost:5173`.

### Variáveis de ambiente

| Variável | Padrão | Descrição |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8080/api/v1` | URL base da API, incluindo `/api/v1`; no Docker é incorporada no build da imagem |
| `FRONTEND_PORT` | `3000` | Porta local publicada pelo container Nginx |

### Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Checagem de tipos e build de produção em `dist/` |
| `npm run preview` | Serve o build localmente |
| `npm run lint` | Lint com oxlint |
| `npm test` | Testes (execução única) |
| `npm run test:watch` | Testes em modo observação |

### Executar com Docker

O repositório fornece uma imagem multi-stage: Node.js 22 compila a aplicação e Nginx não privilegiado serve os arquivos estáticos, incluindo fallback para as rotas da SPA.

**Pré-requisitos:** Docker Desktop (Windows/macOS) ou Docker Engine (Linux), com Docker Compose v2. Inicie primeiro o [backend com Docker Compose](https://github.com/devEduLucas/HookTrace_Backend#executar-a-api-e-o-mysql-com-docker-compose), que disponibiliza a API em `http://localhost:8080`.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
docker compose up --build -d
docker compose ps
```

Linux/macOS/Git Bash:

```bash
cp .env.example .env
docker compose up --build -d
docker compose ps
```

A interface fica disponível em `http://localhost:3000`. As rotas `/login`, `/register`, `/terms`, `/privacy` e `/app/*` são encaminhadas pelo Nginx para o `index.html`, permitindo que a navegação da SPA funcione também após atualizar a página.

O valor de `VITE_API_BASE_URL` é incorporado aos arquivos durante o build. Para alterar a URL da API ou a porta (`FRONTEND_PORT`), ajuste o arquivo `.env` e recrie a imagem:

```bash
docker compose up --build -d
docker compose logs -f frontend
docker compose down
```

### Publicação

O build gera arquivos estáticos em `dist/`. Como as rotas são resolvidas no cliente, o servidor precisa devolver `index.html` para qualquer caminho desconhecido (fallback de SPA). Defina `VITE_API_BASE_URL` no momento do build.

---

## 11. Qualidade

O workflow [`frontend-ci.yml`](.github/workflows/frontend-ci.yml) roda em push e pull request na `main`:

1. `npm ci`
2. `npm run lint`
3. `npm test`
4. `npm run build`

Os testes atuais cobrem a decodificação de payloads (`api.test.ts`).

---

## 12. Estrutura do repositório

```text
.
├── .github/workflows/frontend-ci.yml
├── .dockerignore
├── Dockerfile
├── compose.yaml
├── docs/screenshots/            # Capturas usadas neste README
├── public/                      # favicon e ícones
├── src/                         # Código-fonte (veja a seção 5)
├── .env.example
├── .oxlintrc.json
├── index.html
├── package.json
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
├── nginx.conf
└── vite.config.ts
```

---

## 13. Limitações e próximos passos

- `App.tsx` ainda concentra as rotas e o estado global; autenticação, páginas legais e landing page já estão isoladas em `features/`. A extração das áreas autenticadas (dashboard, endpoints, events e replays) pode ser feita em etapas futuras.
- Há testes unitários para a decodificação de payload (`api.test.ts`) e para a validação de senha (`features/auth/lib/password.test.ts`). Ainda faltam testes de componentes e de fluxos completos de autenticação.
- Atualização em tempo real depende de suporte no back-end.
- Histórico global paginado de Replay depende de uma rota nova na API.

---

- O aceite dos termos é validado apenas no front-end nesta versão; a API ainda não registra a versão dos documentos nem a data/hora do consentimento. O back-end precisa armazenar essas informações antes de tratar o aceite como comprovável.

## 14. Como contribuir

- Nunca altere a `main` diretamente: uma branch por tarefa e Pull Request para revisão.
- Rode `npm run lint`, `npm test` e `npm run build` antes de abrir o PR.
- Siga a estrutura de `features/` para novas áreas e mantenha os contratos alinhados com o `docs/API.md` do back-end.
- Atualize este README quando mudar rotas, variáveis ou arquitetura.

---

## 15. Repositórios relacionados

- [HookTrace Backend](https://github.com/devEduLucas/HookTrace_Backend): API, regras de negócio, segurança e persistência.
