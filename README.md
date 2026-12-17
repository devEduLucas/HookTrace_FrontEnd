# HookTrace Frontend

Interface web do HookTrace para criação de endpoints, recebimento e inspeção de eventos HTTP e execução manual de Replay.

## Stack

- React 19 + TypeScript
- Vite
- A camada HTTP usa `fetch` para controlar renovação de sessão e respostas 204/erros sem dependências extras.
- Lucide React
- Vitest

## Requisitos

- Node.js 22 ou superior
- Backend HookTrace em execução

## Configuração

```bash
npm install
cp .env.example .env
```

Ajuste `VITE_API_BASE_URL` para a URL da API, normalmente `http://localhost:8080/api/v1` em desenvolvimento. O backend precisa permitir a origem do frontend em `CORS_ALLOWED_ORIGINS`.

## Executar

```bash
npm run dev
```

## Validar

```bash
npm run lint
npm run build
npm test
```

## Rotas da interface

| Rota | Descrição |
|---|---|
| `/` | Landing page |
| `/login` | Login |
| `/register` | Cadastro |
| `/forgot-password` | Solicitar recuperação de senha |
| `/reset-password#token=...` | Redefinir senha pelo token recebido |
| `/app/dashboard` | Dashboard da conta |
| `/app/endpoints` | Gerenciamento de endpoints |
| `/app/endpoints/:id` | Configuração de endpoint e destino de Replay |
| `/app/events` | Histórico global de eventos com filtros e paginação |
| `/app/events/:id` | Inspector e histórico de Replay do evento |
| `/app/replays` | Últimas tentativas de Replay exibidas no dashboard |

## Integração com a API

A camada `src/api.ts` respeita os contratos de `HookTrace_Backend/docs/API.md`. O access token é mantido em `sessionStorage`; respostas 401 em rotas autenticadas provocam uma tentativa única de renovação com refresh token rotativo. Se a renovação falhar, a sessão é encerrada.

A URL de captura é tratada como segredo de exibição única: o frontend mostra o valor retornado em criação ou rotação e não tenta consultá-lo novamente. O inspector decodifica `payloadBase64`, preserva texto e apresenta headers sensíveis como retornados pela API. Replay é síncrono e a interface avalia `successful`, não apenas o HTTP 201 de criação da tentativa.

A tela de histórico usa as tentativas recentes do Dashboard e o endpoint de tentativas por evento. A API ainda não disponibiliza uma rota global paginada para todo o histórico de Replay, portanto a interface não simula essa capacidade.

## Temas e responsividade

O tema claro/escuro é alternável no cabeçalho e salvo localmente no navegador. Layouts de landing, autenticação e workspace adaptam-se a telas desktop, tablet e mobile.
