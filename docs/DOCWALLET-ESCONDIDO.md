# DocWallet escondido — MindSteps (rodada 3, draft)

Cliente inerte em `server/src/services/docwallet-hidden.ts` (+ teste).
Nada importa ainda; flag OFF, zero rede desligado. Sem colisao com a PR
Maya #10 (nao toca `server/src/index.ts`, `server/.env.example`,
`server/package.json` nem dashboards). Teste fora do script `npm test`
(p/ nao colidir): rodar `tsx --test src/services/docwallet-hidden.test.ts`.

## Contrato (backend #41 rodada 3)
`workspace_ref` = escola + `workspace_limits` do plano; 402
`service_quota {scope,metric,limit,used,workspace_ref,period}`;
`GET /usage?workspace_ref=`; ICP exige `pdf_base64`; webhook
`signature.completed` HMAC + dedupe `eventId` persistente.

## Limites/workspace/mes (proposta — preco MindSteps nao confirmado)
piloto 100/10/2 · escola 1000/50/10 (custo ICP max. ~R$5/escola/mes).

## LGPD/menores — regra dura
Casos: termo de adesao/piloto e contrato escola<->plataforma. Autorizacao
de responsavel (imagem etc.) SO com `guardianConsent {confirmed, consentRef}`
— sem isso o cliente recusa antes da rede; consentRef nao atravessa no
payload. Nunca dado de aluno/nota (chaves recusadas no cliente).

## Bloqueio conhecido
Backend de producao indefinido (ver PR Maya #10): cliente fica no `server/`
deste repo, inerte, sem decidir onde a chave mora. Fiar so no backend que
for definido como producao, com workspace/plano da sessao.

## Envs (so nomes, server-only)
`DOCWALLET_HIDDEN_ENABLED=false`, `DOCWALLET_BASE_URL`, `DOCWALLET_API_KEY`,
`DOCWALLET_WEBHOOK_SECRET`.

## Testes
7/7 (flag off, workspace/limites, ICP sem PDF, 402, usage, webhook/dedupe,
consentimento/menores).

## Merge-ready?
Codigo: sim (arquivos novos, inerte). Ligar: NAO — backend de producao
indefinido + falta rota/UI autenticada, backend #41, chave/webhook, dedupe
persistente, fluxo de consentimento revisado, staging 1 escola piloto.
