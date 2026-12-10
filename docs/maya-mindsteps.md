# Maya no MindSteps — Fase 1 do Ecossistema

> Status: PR em draft. Nada mergeado. A Maya só vai ao ar depois da
> decisão de backend (§4) + ativação (§5).

## 1. O que é

A Maya é a assistente operacional do MindSteps, seguindo o desenho da
`maya-o-que-mais-pode-fazer.md` (seção 8): ajuda e **faz de verdade, mas
só dentro do produto** — Níveis 0 (responde) e 1 (prepara tudo para 1
toque de aprovação). Nível 2 (executa sozinha ações internas) **não**
está nesta PR: depende das decisões 9–14 da seção 8.5.

O que ela faz:

- **Ensinar as features** — tutor socrático, missões, ENEM, autorizações
  de IA, implantação da escola, governança.
- **Resumir o operacional** — andamento dos alunos (contagens), pendências
  de implantação, convites, prontidão da escola.
- **Preparar rascunhos** — mensagem para responsáveis, resumo de progresso,
  pauta — sempre como texto para copiar/revisar/aprovar. Nada é enviado
  por ela.

Onde aparece: card **Maya** no Painel do Professor (`/professor`) e no
Painel da Escola (`/escola/painel`). O aluno já tem o tutor socrático
(`/chat`); a Maya para o aluno é passo seguinte, não desta PR.

## 2. Guardrails (não negociáveis)

- **Nunca prometer nota, resultado em prova ou no ENEM** — nem como
  estimativa.
- **Nunca substituir o professor** — a decisão pedagógica é dele e da
  escola.
- **Dados de menores**: só contagens operacionais no contexto; nada de
  conteúdo individual de aluno; só dentro do produto e só para os
  responsáveis autorizados.
- **Nada enviado sem aprovação**: mensagem, agendamento, publicação,
  assinatura — tudo continua exigindo o toque humano na tela do produto.
- **Sem memória persistente**: cada conversa começa do contexto enviado.
- **Uma Maya por produto**: sem memória compartilhada com MyDataMed,
  NexJud ou qualquer outro.

## 3. Arquitetura

```
Painel (TeacherDashboard / SchoolDashboard)
  → MayaCard.tsx + lib/maya.ts        (cliente; monta o contexto com dados
                                        que a página já busca)
  → POST /api/maya/chat               (server/src/routers/maya.ts — proxy
                                        autenticado por JWT; allowlist de
                                        contexto; service key só no servidor)
  → mindsteps-assistant.mts           (smart-bot-staff — molde do
                                        nexoffice-assistant.mts; auth por
                                        STAFF_MINDSTEPS_SERVICE_KEY +
                                        x-mindsteps-institution-id)
  → GET /api/maya/session             (o gateway do Staff valida a sessão
                                        do MindSteps por aqui — fonte
                                        `mindsteps` liberada em
                                        staff-capabilities.mts, sem URL
                                        default: falha fechada sem a env
                                        STAFF_MINDSTEPS_SESSION_URL)
```

A Maya **não** passa pelo gateway `staff-capabilities` para conversar:
o gateway só faz capabilities web, e não há capability web para escolas
(busca de horários é de consultório). Qualquer capability pedida com
fonte `mindsteps` dá `403 unsupported_scope` — de propósito.

## 4. Bloqueio conhecido — qual backend é produção?

Dois backends, produção **indefinida** (confirmado lendo o código):

| | Backend antigo (`mindsteps-backend`) | Servidor novo (`mindsteps-tutoria/server`) |
|---|---|---|
| Último commit | 2026-07-28 (v1.2.0) | 2026-11-30 |
| Deploy documentado | Render `mindsteps-api.onrender.com` (README) | Railway genérico, sem URL real no repo |
| Rotas | `/api/auth`, `/api` (study), `/api/operations` | + `/api/institutions/*`, `/api/school-commercial/*`, `/api/learning-os/*`, `/api/learning-governance/*`, `/api/learning-safety/*`, `/api/responsible-ai/*` |
| Cliente aponta para | **default** `VITE_API_URL \|\| 'https://mindsteps-backend.onrender.com'` (`client/src/lib/api.ts`) — e `client/.env.example` diz `https://mindsteps-api.onrender.com` | — |

O cliente chama rotas que **só existem no servidor novo**, mas o default
aponta para o backend antigo. Ou seja: com o default atual, as telas de
escola e a rota `/api/maya` não respondem — a Maya (e as features de
escola) só chegam ao app se o `VITE_API_URL` de produção for o servidor
novo. Tentativa de checagem ao vivo do `/health` do backend antigo em
10/12 expirou (timeout, sem status HTTP — Render Free dorme; não prova
que está fora do ar).

**Checklist para destravar (decisão do Henrique):**

1. [ ] Decidir qual backend é produção (novo recomendado: é onde está
      todo o desenvolvimento desde agosto).
2. [ ] Publicar o servidor novo (Railway/Render) e fixar o
      `VITE_API_URL` de produção no Netlify do cliente.
3. [ ] Confirmar que `/api/institutions/manage` e `/api/maya/health`
      respondem na URL de produção.
4. [ ] Se a produção ficar no backend antigo: portar
      `server/src/routers/maya.ts` para `mindsteps-backend` (mesmo
      arquivo; o `authMiddleware` de lá tem a mesma assinatura) — não
      está nesta PR de propósito (o repo antigo está parado desde julho).

## 5. Ativação (depois do merge)

1. [ ] Criar `STAFF_MINDSTEPS_SERVICE_KEY` (valor aleatório longo) no
      **Netlify do smart-bot-staff** e o **mesmo valor** no servidor
      MindSteps (env `STAFF_MINDSTEPS_SERVICE_KEY`). Sem ela, o chat
      responde `503 maya_not_configured` (falha fechada).
2. [ ] (Opcional, só para capabilities web futuras) Definir
      `STAFF_MINDSTEPS_SESSION_URL` no Netlify do Staff apontando para
      `https://<app-mindsteps>/api/maya/session` — sem ela, a fonte
      `mindsteps` no gateway falha fechada (401). A URL depende da
      decisão do §4.
3. [ ] Teste e2e com sessão real: abrir `/escola/painel`, perguntar
      "me resume a operação" e confirmar o resumo com as contagens
      reais; testar um rascunho de mensagem para responsáveis.

## 6. Testes

- Servidor: `npm test` inclui `src/routers/maya.http.test.ts` — JWT
  obrigatório, validação Zod, 503 sem service key, 502 genérico com
  upstream inalcançável, `/session` no formato que o gateway espera.
- Cliente: `npm run typecheck` + `npm run build` (workflow
  `mindsteps-safety-policy.yml` roda os dois no PR).
- Staff: `npm run test:capabilities` inclui 3 testes MindSteps
  (fonte aceita, sem capability web, guardrails da assistente) e o
  bundle `mindsteps-assistant.mts` entrou no `web-ci.yml`.

## 7. Decisões pendentes (Henrique — seção 8.5)

9. Nível de autoridade inicial: começar só no Nível 1 (esta PR) e
   liberar o Nível 2 depois de validar com escolas reais.
10. O que entraria no Nível 2 e com que teto (ex.: no máx. 5 rascunhos
    de follow-up por dia, só como rascunho visível).
11. Rotinas agendadas (briefing ao abrir? revisão semanal?) e canal.
12. Memória com opt-in (tom da escola, preferências) — hoje sem memória.
13. Confirmado: uma Maya por produto, sem memória compartilhada.
14. Registro de ações: onde a escola vê o que a Maya preparou e como
    revoga — a revogação hoje é remover a service key / desligar o card.
