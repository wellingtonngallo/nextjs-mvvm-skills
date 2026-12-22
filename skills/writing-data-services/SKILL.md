---
name: writing-data-services
description: Camada de serviços de dados (Data Access Layer) para Next.js e React com Supabase/Postgres ou API HTTP - um serviço por domínio, server-only, autorização dentro do serviço, DTO mínimo, erros mapeados, funções do banco seguras (security definer, search_path vazio, checagem de permissão) e migrations. Use antes de criar ou mudar acesso a tabela, storage, RPC, API externa ou função do banco, e quando a pessoa falar em serviço, repositório, query, RPC, migration ou "buscar do banco".
---

# Serviços de dados

## Regra de ouro

Tela, model, componente e action **nunca** falam com o banco direto. Tudo passa por `src/services/<Domínio>/`.

| Arquivo | Onde roda |
|---|---|
| `<X>Service.server.ts` (com `import "server-only"`) | Só servidor: Server Components, actions, rotas |
| `<X>Service.ts` | Navegador (React SPA, ou chamada client em Next quando inevitável) |

## Formato de um serviço

```ts
import "server-only";

import type { ICustomer } from "@/interfaces/customer/ICustomer";
import { createServerClient } from "@/services/Supabase/createServerClient.server";

const CUSTOMER_COLUMNS = "id, name, phone";

export const CustomerService = {
  list: async (): Promise<ICustomer[]> => {
    const supabase = await createServerClient();
    const { data, error } = await supabase.from("customers").select(CUSTOMER_COLUMNS).order("name");

    if (error) {
      throw new Error("Não foi possível carregar os clientes.", { cause: error });
    }

    return data;
  },
};
```

- Selecione colunas explícitas (nada de `select("*")`): é o DTO.
- Erro do banco vira mensagem clara com `cause`; o detalhe não vai para a tela.
- Uma responsabilidade por função; nome pelo que faz (`listPublished`, `findBySku`).
- Tipo de retorno vem de `src/interfaces`.

## Escrita e regra de negócio no banco

Operação que mexe em dinheiro ou estoque é uma **função do banco** (RPC), atômica:

```sql
create or replace function public.finalize_sale(p_items jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.assert_admin();
  -- lê preço e estoque do banco, valida, grava venda e baixa estoque na mesma transação
end;
$$;

revoke all on function public.finalize_sale(jsonb) from public, anon;
grant execute on function public.finalize_sale(jsonb) to authenticated;
```

- `security definer` + `set search_path = ''` + nomes com schema (`public.tabela`).
- Checagem de permissão na primeira linha.
- `revoke` de `public`/`anon`, `grant` só para quem usa.
- RLS ligado em toda tabela, com política por papel.
- Mudança de schema sempre por migration versionada, nunca editando no painel sem registrar.

## Teste da função sem sujar o banco

Em banco de verdade, teste dentro de uma transação que se desfaz sozinha (skill `testing-with-real-data`):

```sql
do $$
begin
  -- chama a função e confere com assert
  raise exception 'AUTOTESTE_OK';
end $$;
```

## React SPA

Serviço com `fetch` para a sua API; o model usa TanStack Query (`useQuery`/`useMutation`) chamando o serviço.
Nunca use chave secreta no navegador; a permissão é garantida pela API ou pela RLS.
