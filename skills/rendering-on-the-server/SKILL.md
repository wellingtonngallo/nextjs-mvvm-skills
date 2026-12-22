---
name: rendering-on-the-server
description: Regras de SSR e React Server Components no Next.js App Router (16+) - Server Components por padrão, fronteira "use client" mínima, dados lidos no servidor em paralelo, streaming com Suspense, cache com "use cache"/cacheLife/cacheTag, revalidação com updateTag/revalidateTag, params assíncronos, metadata e SEO, erros de hidratação e server-only. Use antes de criar ou mudar qualquer page, layout, componente, busca de dados ou mutação em Next.js, e quando aparecer "use client", hidratação, SSR, cache, revalidação, tela lenta ou SEO.
---

# SSR e Server Components (Next.js App Router)

Antes de usar uma API do Next, confira a versão instalada: o Next traz a documentação em
`node_modules/next/dist/docs/`. Ela vence a sua memória.

## As 8 regras

1. **Servidor é o padrão.** Page, layout e componente de exibição são Server Components. Nada de `useEffect` + fetch
   para dado da tela; nada de cliente do banco no navegador para carregar tela.
2. **`"use client"` só onde precisa** (hook, evento, API do navegador, lib interativa) e **o mais baixo possível**:
   o botão vira client, a tela não. Para usar um componente client de terceiros num Server Component, envolva-o num arquivo
   seu com `"use client"`.
3. **Server Component pode ser filho de Client Component** via `children` ou props de JSX. Use isso para não arrastar
   árvore inteira para o cliente (ex.: um `Modal` client que recebe conteúdo de servidor).
4. **Props para Client Components são serializadas e vão no HTML.** Passe só os campos que o componente usa
   (`price`, não o `product` inteiro), nunca segredo, nunca função (exceto Server Action).
5. **Busque em paralelo, perto de quem usa.** Duas leituras independentes: `Promise.all`. Componente que precisa do dado
   busca ele mesmo (com `React.cache` para não repetir a consulta no mesmo request) em vez de a page passar tudo.
6. **Dado lento ou por request vai dentro de `<Suspense>`** com um fallback do tamanho do conteúdo (skeleton), para a
   moldura da página sair na hora. Cada região independente ganha seu próprio `<Suspense>`.
7. **Código de servidor marcado.** Arquivo que usa segredo, banco ou `cookies()` começa com `import "server-only"`
   (ou usa o sufixo `*.server.ts`), para o build quebrar se alguém importar no cliente.
8. **`params` e `searchParams` são Promises.** `const { id } = await params`. Leia o mais baixo possível e dentro de
   `<Suspense>`, para não deixar a página toda dinâmica.

## Cache e revalidação

Com `cacheComponents: true` no `next.config`, o modelo é "dinâmico por padrão, cache explícito":

```ts
import { cacheLife, cacheTag } from "next/cache";

export const getPublishedProducts = async () => {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  return ProductService.listPublished();
};
```

- Sempre `cacheLife` junto com `"use cache"`.
- Dentro de `"use cache"` não dá para ler `cookies()`, `headers()` nem `searchParams`: leia fora e passe como argumento
  (o argumento vira parte da chave do cache).
- Dado por usuário (painel com login) normalmente **não** leva cache compartilhado: leia por request dentro de `<Suspense>`.
- Depois de uma mutação numa Server Action: `updateTag("products")` (o próprio usuário vê na hora).
  Fora de Server Action (webhook, route handler): `revalidateTag("products", "max")`.
- Prefira tag a `revalidatePath`: invalida menos coisa.

Detalhes, receitas e o modelo antigo (sem `cacheComponents`): [caching.md](caching.md).

## Arquivos de rota

| Arquivo | Para quê |
|---|---|
| `loading.tsx` | Fallback de Suspense da rota inteira (skeleton da tela). |
| `error.tsx` | Erro inesperado na rota (`"use client"`), com botão de tentar de novo. |
| `not-found.tsx` + `notFound()` | Registro que não existe. |
| `generateMetadata` | Título, descrição e Open Graph por página (SEO). |
| `proxy.ts` | Antes era `middleware.ts`. Só redirecionamento leve e checagem otimista; a checagem real de permissão fica perto do dado. |

## Mutações

- Formulário e botão que grava usam **Server Action** (skill `building-server-first-forms`), não `fetch` para uma rota sua.
- Toda Server Action revalida a sessão e a permissão **dentro dela**: ela é um endpoint público.
- Depois de gravar: `updateTag`/`refresh` para a tela refletir; `redirect` só depois do `try/catch`.

## Erros de hidratação

HTML do servidor diferente do primeiro render do cliente. Causas comuns e correção:

| Causa | Correção |
|---|---|
| `Date.now()`, `Math.random()`, `new Date().toLocale...` no render | Calcule no servidor e passe pronto, ou formate com fuso fixo. |
| `window`/`localStorage` no render | Leia num `useEffect` do model, ou use `useSyncExternalStore`. |
| HTML inválido (`<div>` dentro de `<p>`, `<a>` dentro de `<a>`) | Corrija a marcação. |
| Extensão do navegador mexendo no DOM | `suppressHydrationWarning` só no `<html>`/`<body>`. |

## Checklist antes de dar por pronto

```
- [ ] Nenhum "use client" em page, layout ou componente só de exibição
- [ ] Nenhum useEffect carregando dado de tela
- [ ] Leituras independentes em paralelo; sem cascata await → await
- [ ] Cada região lenta dentro de <Suspense> com skeleton
- [ ] Props de Client Component mínimas e serializáveis; nenhum segredo
- [ ] Arquivo com segredo/banco tem "server-only" ou sufixo .server.ts
- [ ] "use cache" só em dado público, sempre com cacheLife e cacheTag
- [ ] Mutação revalida a tag certa
- [ ] generateMetadata nas páginas públicas
- [ ] `next build` sem aviso de rota bloqueante
```
