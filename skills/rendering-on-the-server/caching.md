# Cache e revalidação: receitas

## Conteúdo
- Qual modelo o projeto usa
- Receitas com Cache Components
- O que cachear e o que não cachear
- Modelo antigo (sem cacheComponents)

## Qual modelo o projeto usa

Abra o `next.config.ts`:
- `cacheComponents: true` → modelo novo (`"use cache"`, `cacheLife`, `cacheTag`, `updateTag`). Use as receitas abaixo.
- Sem essa opção → modelo antigo (seção no fim). Não misture os dois no mesmo projeto.

## Receitas com Cache Components

**Vitrine pública (muda poucas vezes ao dia):**

```ts
export const getCatalog = async () => {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  return CatalogService.listPublished();
};
```

**Detalhe por id (o argumento entra na chave):**

```ts
export const getProduct = async (productId: string) => {
  "use cache";
  cacheLife("days");
  cacheTag("catalog", `product:${productId}`);

  return CatalogService.findPublished(productId);
};
```

**Mutação que o próprio usuário precisa ver na hora (Server Action):**

```ts
"use server";

import { updateTag } from "next/cache";

export const publishProductAction = async (productId: string) => {
  await requireAdminSession();
  await ProductService.publish(productId);
  updateTag("catalog");
  updateTag(`product:${productId}`);
};
```

**Webhook ou rota (fora de Server Action):** `revalidateTag("catalog", "max")` (serve o velho enquanto gera o novo).

**Tela por usuário (painel com login):** sem `"use cache"`; leia por request dentro de `<Suspense>`:

```tsx
export default function DashboardPage() {
  return (
    <>
      <DashboardHeader />
      <Suspense fallback={<SalesSkeleton />}>
        <SalesSummary />
      </Suspense>
    </>
  );
}
```

**Evitar consulta repetida no mesmo request** (vários componentes pedindo o mesmo dado):

```ts
import { cache } from "react";

export const getCurrentUser = cache(async () => AuthService.currentUser());
```

## O que cachear e o que não cachear

| Cachear | Não cachear |
|---|---|
| Catálogo, página pública, configuração da loja | Carrinho, sessão, dado do usuário logado |
| Lista que muda por ação do admin (com tag) | Saldo, estoque usado para decidir uma venda |
| Resultado caro e igual para todos | Qualquer coisa que dependa de cookie ou header |

Estoque, preço e permissão usados para **decidir** algo nunca saem de cache: o banco decide na hora.

## Modelo antigo (sem cacheComponents)

- `fetch` não é cacheado por padrão; use `fetch(url, { next: { revalidate: 3600, tags: ["catalog"] } })`.
- Função que não é `fetch`: `unstable_cache(fn, ["chave"], { tags: ["catalog"], revalidate: 3600 })`.
- Segmento inteiro: `export const revalidate = 3600` na page.
- Invalidar: `revalidateTag("catalog", "max")` ou `revalidatePath("/loja")`.
- Ao migrar para Cache Components, troque esses pontos por `"use cache"` + `cacheLife` + `cacheTag`.
