# AGENTS.md

Este arquivo fornece orientações para agentes de IA que trabalham neste repositório.

## Visão geral

- **Projeto:** `clone-tabnews-ia`
- **Objetivo:** implementação do [TabNews](https://tabnews.com.br) para praticar com agentes de IA.
- **Repositório remoto:** https://github.com/flrlima/clone-tabnews-ia (público)
- **Branch principal:** `main`

## Stack

- **Framework:** Next.js `16.2.12` (App Router + Turbopack)
- **React:** `^19.0.0` (react e react-dom)
- **Gerenciador de pacotes:** npm
- **Lint:** ESLint 9 (flat config) + `eslint-config-next/core-web-vitals`
- **Formatação:** Prettier 3 (integrado ao ESLint via `eslint-config-prettier`)

## Comandos

```bash
npm run dev          # servidor de desenvolvimento em http://localhost:3000
npm run build        # build de produção (Turbopack)
npm run start        # serve o build de produção
npm test             # build + Vitest (integração): sobe e derruba o servidor sozinho
npm run lint         # ESLint em todo o projeto
npm run format       # Prettier --write (aplica formatação)
npm run format:check # Prettier --check (falha se algo estiver fora do padrão)
```

## Estrutura

```
app/
  layout.js          # layout raiz com metadata e viewport (Server Component)
  page.js            # página inicial (rota /)
  confetti.js        # gate client-side: agenda o carregamento do confete
  confetti-canvas.js # canvas do react-confetti (chunk carregado sob demanda)
  globals.css        # estilos globais (variáveis, tema claro/escuro)
  icon.svg           # favicon
tests/
  home.test.mjs      # integração: home 200 + "Em construção"; rota inexistente 404
  helpers/next-server.mjs # sobe o build em porta livre e encerra no afterAll
vitest.config.mjs    # configuração do Vitest
.agents/skills/      # skills de agentes (conteúdo de terceiros, ignorado pelo Prettier)
.claude/skills/      # symlink para .agents/skills
skills-lock.json     # versões das skills instaladas
eslint.config.mjs    # ESLint flat config
.prettierrc.json     # regras de formatação
.prettierignore      # o que o Prettier não deve tocar
.husky/pre-commit    # hook que executa o lint-staged
.github/workflows/   # CI: lint.yml roda ESLint + Prettier em pull requests
package.json         # scripts, deps e config do lint-staged
.gitignore           # ignora node_modules e .next
```

## Convenções do projeto

- **App Router**: todas as páginas e layouts ficam em `app/`.
- **Server Components por padrão**: não usar `"use client"` a menos que seja estritamente necessário.
- **Metadados**: definidos via exports `metadata` e `viewport` no `layout.js`.
- **Estilos**: centralizados em `app/globals.css`, com variáveis CSS em `:root` e sobrescritas em `@media (prefers-color-scheme: dark)`. Sem Tailwind ou bibliotecas de UI instaladas.
- **Performance em componentes client-side**: animações e componentes decorativos pesados devem usar `next/dynamic` com `ssr: false`, carregar após `requestIdleCallback` e respeitar `prefers-reduced-motion` (ver `app/confetti.js`).
- **Qualidade antes de commitar**: rodar `npm run lint` e `npm run format:check` (ou `npm run format`). O `next build` **não** executa o lint: o `next lint` foi removido no Next 16.
- **Testes**: `npm test` roda `next build` e depois o Vitest contra o build de produção. A suíte sobe o servidor numa porta livre dentro do próprio processo e chama `server.close()` no `afterAll`, então o servidor é desligado mesmo quando um teste falha. Pare o `npm run dev` antes, pois o build sobrescreve `.next`.
- **Hooks de git**: o `pre-commit` (Husky, em `.husky/pre-commit`) roda `lint-staged` apenas nos arquivos staged — `eslint --fix` + `prettier --write` em JS/TS e `prettier --write` em CSS/MD/JSON. O Husky é instalado pelo script `prepare` após `npm install`; não use `--no-verify` sem necessidade.
- **Formatação**: o Prettier é a fonte da verdade do estilo (aspas duplas, `;`, 2 espaços, 80 colunas, LF). Não ajustar formatação manualmente; não reformatar `.agents`, `.claude`, `package-lock.json` e `skills-lock.json` (listados no `.prettierignore`).
- **Segredos**: o repositório é público; nunca commitar chaves ou segredos.
