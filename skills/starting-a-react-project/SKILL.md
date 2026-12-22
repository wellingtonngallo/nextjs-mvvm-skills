---
name: starting-a-react-project
description: Porta de entrada do conjunto de skills. Antes de criar projeto, tela ou feature em React, pergunta se o projeto é Next.js (App Router, SSR, Server Components) ou React puro (SPA com Vite), e diz quais skills valem em cada caminho. Use no início de qualquer trabalho de front-end React/Next.js, quando a pessoa pedir "cria um app", "nova tela", "novo projeto", ou quando não estiver claro se há servidor (SSR) ou só navegador.
---

# Começando: Next.js ou React puro?

## Passo 1: descobrir antes de perguntar

Olhe o projeto:

- `package.json` tem `next` → **Next.js**. Não pergunte; siga o caminho Next.
- Tem `vite` + `react` e nenhum `next` → **React SPA**. Não pergunte; siga o caminho React.
- Projeto vazio ou novo → **pergunte** (passo 2).

## Passo 2: perguntar (só em projeto novo)

Faça **uma** pergunta, com opções, e recomende Next.js quando houver SEO, página pública ou dado sensível:

> Esse projeto vai ser em **Next.js** (renderiza no servidor: melhor SEO, primeira tela mais rápida, regras de negócio e
> segredos ficam no servidor) ou em **React puro com Vite** (tudo no navegador: mais simples de hospedar, bom para painel
> interno atrás de login que não precisa de SEO)?

Ajuda para quem não sabe escolher:

| Precisa de... | Escolha |
|---|---|
| Aparecer no Google, página pública, loja, blog | Next.js |
| Primeira tela rápida em celular fraco | Next.js |
| Esconder regra de preço, chave de API, permissão | Next.js (ou React + API própria) |
| Painel interno, só com login, hospedagem estática | React SPA |
| Já existe uma API pronta e o time só faz a interface | React SPA (ou Next como BFF) |

## Passo 3: seguir o caminho

**Caminho Next.js (padrão):**
1. `rendering-on-the-server`: o coração. Server Components, streaming, cache, revalidação.
2. `designing-frontend-architecture`: camadas e direção das dependências.
3. `structuring-mvvm-screens`: pastas page/model/view.
4. `building-server-first-forms`: Conform + zod + Server Actions.
5. `writing-data-services`, `breaking-down-components`, `avoiding-duplication`.
6. `styling-with-flowbite-react` e `linting-with-biome`.
7. Fecha com `reviewing-generated-code`.

**Caminho React SPA:**
1. `designing-frontend-architecture` e `structuring-mvvm-screens` (veja a seção "React SPA" de cada uma).
2. Dados: TanStack Query dentro do model (`use<X>Model`), serviço com `fetch` em `src/services/`.
3. Formulário: Conform + zod no cliente, **e** a API valida de novo (o navegador nunca é confiável).
4. Rotas: React Router com `lazy` por rota para dividir o bundle.
5. Precisa de SEO depois? Migre para Next.js; não monte SSR na mão.
6. Mesmas skills de componentes, duplicação, flowbite-react, Biome e revisão.

Registre a escolha numa linha no `CLAUDE.md` (ou `AGENTS.md`) do projeto, para a pergunta não se repetir.
