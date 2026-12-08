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

## Comandos

```bash
npm run dev      # servidor de desenvolvimento em http://localhost:3000
npm run build    # build de produção (Turbopack)
npm run start    # serve o build de produção
```

## Estrutura

```
app/
  layout.js       # layout raiz com metadata (Server Component)
  page.js         # página inicial (rota /)
  globals.css     # estilos globais
package.json
.gitignore        # ignora node_modules e .next
```

## Convenções do projeto

- **App Router**: todas as páginas e layouts ficam em `app/`.
- **Server Components por padrão**: não usar `"use client"` a menos que seja estritamente necessário.
- **Metadados**: definidos via export `metadata` no `layout.js`.
- **Estilos**: centralizados em `app/globals.css`. Sem Tailwind ou bibliotecas de UI instaladas.
- **Segredos**: o repositório é público; nunca commitar chaves ou segredos.
