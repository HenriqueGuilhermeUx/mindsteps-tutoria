# MindSteps 2.3.1 — Android (correção de API + targetSdk 36)

## Por que esta versão
A 2.3.0 publicada na Google Play (02/12/2026) foi buildada pelo workflow
`android-aab.yml` com `VITE_API_URL=https://mindsteps-backend.onrender.com`
(backend legado, parado desde jul/2026). O app publicado conversava com o
servidor velho.

## O que muda
- `client/src/lib/apiBase.ts`: fonte única da URL da API. Se o build injetar
  o host legado, o app normaliza para `https://mindsteps-api.onrender.com`.
  Vale para web, Android e CI, mesmo sem editar o workflow.
- Capacitor 7.6.8 → 8.7.1 (+ `@capacitor/app`): projeto Android gerado passa
  a `targetSdkVersion 36` / `compileSdkVersion 36` / `minSdkVersion 24`
  (exigência da Play para updates desde 31/08/2026).
- Botão voltar do Android navega no app e só sai na raiz.
- Service worker só na web/PWA; no app nativo ele é desregistrado e o cache
  herdado é limpo (evita versão velha após update na Play).
- `client/package.json`: 2.3.0 → 2.3.1.

## Identidade
- package: `br.com.alternativeventures.mindsteps`
- versionName alvo: `2.3.1`
- versionCode alvo: `8` (o 7 já foi consumido pela 2.3.0 na Play)

## Pendência no workflow (1 arquivo, edição manual se o App não tiver permissão)
Em `.github/workflows/android-aab.yml`:
1. `VITE_API_URL: https://mindsteps-backend.onrender.com`
   → `VITE_API_URL: https://mindsteps-api.onrender.com`
2. `versionCode 7` → `versionCode 8` (2 ocorrências + asserts)
3. `versionName "2.3.0"` → `versionName "2.3.1"` (idem) e nomes dos
   artefatos `MindSteps-2.3.0-vc7*` → `MindSteps-2.3.1-vc8*`

Sem essa edição o CI continua gerando AAB vc7/2.3.0 (a Play recusa por
versionCode repetido), embora o app já aponte para a API certa pela
normalização em `apiBase.ts`.

## Play Console (só o Henrique)
1. Baixar o artefato AAB assinado do GitHub Actions (após o ajuste acima).
2. Subir em teste interno, instalar e smoke-test: login/cadastro aluno sem
   vínculo, tutor, botão voltar, fechar/reabrir.
3. Promover para produção. Não reutilizar versionCode consumido.
