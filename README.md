# LP Tuts — cadastro de estabelecimentos

Landing page de pré-cadastro de bares, restaurantes e cafés no Tuts. React 18 + TypeScript + Vite + Tailwind, HTML pré-renderizado no build e uma Pages Function (`POST /api/lead`) na Cloudflare.

## Rodar localmente

```bash
npm ci
cp .env.example .env            # variáveis públicas do build
cp .dev.vars.example .dev.vars  # segredos locais da Function (fictícios)
npm run dev                     # http://localhost:5173, /api/lead em modo mock
npm run typecheck && npm test
```

Prévia estática com respostas simuladas no navegador (sem backend):

```bash
BASE=./ VITE_APP_ENV=preview VITE_USE_MOCKS=true VITE_DEMO=true npm run build
```

No modo demo, o nome do estabelecimento aciona estados: `teste duplicado`, `teste falha`, `teste timeout`.

## Estrutura

- `src/sections/` seções da página na ordem do Figma; `src/components/` peças reutilizáveis.
- `src/content/` textos (FAQ, parceiros, depoimentos, links). Links ainda não fornecidos ficam `null` e não são renderizados como link.
- `shared/` regras de validação usadas no navegador e na Function; `shared/form-options.ts` tem as listas oficiais (vazias até o cliente enviar).
- `functions/` Pages Function: Origin, Content-Type, limite de 8 KB, honeypot, Turnstile, validação Zod, adaptador mock/live, logs sem dados pessoais.
- `scripts/prerender.mjs` injeta o HTML, robots, canonical e OG; bloqueia build de produção com mocks, listas vazias, sem `VITE_SITE_URL` https ou sem chave do Turnstile; falha se houver source map.
- `public/_headers` CSP e cabeçalhos de segurança.

## Tracking

GTM (`VITE_GTM_ID`) só carrega em produção e depois do consentimento (Consent Mode v2, padrão negado). Eventos no `dataLayer`: `cta_click`, `form_start`, `form_submit_attempt`, `form_error`, `generate_lead` (só após sucesso real da API), `whatsapp_click`, `app_store_click`, `google_play_click`. Nenhum dado pessoal é enviado.

## Pendências do cliente (não inventar)

Contrato da API Tuts (URL, autenticação, campos, códigos de resposta), lista oficial de cidades e tipos, lista oficial de parceiros, links das lojas, textos legais, redes sociais, domínio/DNS. O adaptador `live` responde "indisponível" até o contrato chegar.

## Deploy

Só com aprovação explícita. Cloudflare Pages: build `npm run build`, saída `dist`, Node 20+. Segredos (`TURNSTILE_SECRET`, `TUTS_API_TOKEN` etc.) apenas como Secrets no painel, nunca com prefixo `VITE_`. Criar regra de rate limit no WAF para `/api/lead`.
