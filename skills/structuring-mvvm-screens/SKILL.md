---
name: structuring-mvvm-screens
description: Organiza telas React/Next.js no padrão MVVM estrito (index, page, model, view, components com .model.ts) e define onde mora cada coisa (services, api, interfaces, constants, regex, utils). Use antes de criar ou mover arquivo, pasta, tela, componente, hook ou serviço, e quando a pessoa falar em MVVM, arquitetura, estrutura de pastas ou "onde coloco isso".
---

# Telas em MVVM estrito

## Estrutura de uma tela

Cada tela em `src/screens/<Feature>/<Contexto>/`:

```
index.tsx                 só reexporta/renderiza a Page
page/<X>.page.tsx         chama o model e passa o resultado para a View. Nada mais.
model/<X>.model.ts        tela de servidor: função pura <x>Model(props), sem hooks
                          tela interativa: hook use<X>Model (estado, handlers, chamadas a serviço)
view/<X>.view.tsx         só UI; props = ReturnType<typeof use<X>Model>
schema/<X>.schema.ts      zod, quando houver formulário
components/<Comp>/        <Comp>.tsx + <Comp>.model.ts se o componente tiver estado ou efeito
```

Exemplo completo (page, model, view, componente com model): [examples.md](examples.md).

## Regras do MVVM

- View e componente visual **não** têm `useState`, `useEffect`, fetch nem regra de negócio. Só recebem props e desenham.
- Componente com estado próprio ganha `<Comp>.model.ts` com o hook `use<Comp>Model`; o `.tsx` chama o hook e desenha.
- Page é Server Component por padrão. A parte interativa vira um componente client mais abaixo na árvore.
- Props da View vêm do model (`ReturnType<typeof useXModel>`): mudou o model, o TypeScript avisa a View.
- Pasta de componente com 2 ou mais satélites ganha subpastas `components/` e `utils/`.
- Hook usado por mais de uma tela sobe para `src/hooks/<domínio>/`.

## React SPA (sem Next.js)

Mesma estrutura, sem `page` de servidor:
- `page/<X>.page.tsx` chama `use<X>Model()` e passa para a View.
- O model usa TanStack Query (`useQuery`/`useMutation`) chamando o serviço; nada de `useEffect` + fetch na mão.
- A rota carrega a tela com `lazy()` para dividir o bundle.

## Onde mora cada coisa

| O quê | Onde |
|---|---|
| Acesso a dados (banco, storage, API externa) | `src/services/<Domínio>/` (`*.server.ts` só no servidor) |
| Server Actions | `src/api/<domínio>/` (zod + checagem de sessão + serviço) |
| Tipos compartilhados | `src/interfaces/<domínio>/I<Nome>.ts` |
| Valores fixos (limites, nomes, tamanhos) | `src/constants/` |
| Todo regex | `src/regex/Regex.ts` |
| Funções puras | `src/utils/<domínio>/` |
| Schemas zod reaproveitados | `src/schemas/<domínio>/` |

Tela, model e componente **nunca** chamam o banco direto: sempre pelo serviço.

## Estilo

- `const` + arrow function para componentes, hooks e funções.
- Sempre chaves em `if`; linha em branco antes e depois de blocos (`if`, `for`, `try`, `return` com bloco).
- Nomes inteiros (`current`, não `c`). Pastas e componentes em PascalCase; hooks e utils em camelCase. Nunca kebab-case.
- Arquivo com no máximo ~210 linhas. Passou: extraia componente, hook ou util.
- `key` de lista nunca é o índice.
- Tipo nunca inline em parâmetro ou retorno exportado: vai para `src/interfaces`.
- Comentário explica o porquê, em uma linha.

## Antes de criar um arquivo

1. Procure se já existe algo igual ou parecido (skill `avoiding-duplication`).
2. Escolha a pasta pela tabela acima.
3. Crie o par `.tsx` + `.model.ts` se houver estado.
4. Rode `wc -l` nos arquivos tocados e quebre o que passar de ~210 linhas.
