---
name: linting-with-biome
description: Configura e usa o Biome (v2) como único linter e formatador de projetos TypeScript/React/Next.js, no lugar de ESLint e Prettier. Use ao criar ou mudar biome.json, ao rodar lint ou format, ao corrigir erro do Biome, ao suprimir uma regra, ao configurar CI ou pre-commit, e quando a pessoa citar Biome, lint, formatação ou imports desorganizados.
---

# Biome como linter e formatador

O projeto usa **só o Biome**. Não instale nem configure ESLint, Prettier ou plugins deles.

## Comandos

| Quando | Comando |
|---|---|
| Conferir tudo (lint + format + imports) | `npx biome check src` |
| Corrigir o que é seguro | `npx biome check --write src` |
| Corrigir também o "unsafe" (revise o diff depois) | `npx biome check --write --unsafe src` |
| CI (não escreve, falha se houver erro) | `npx biome ci src` |
| Só os arquivos mudados | `npx biome check --changed --since=main` |
| Atualizar a config depois de subir versão | `npx biome migrate --write` |

## Ciclo obrigatório depois de editar código

1. `npx biome check --write src`
2. `npx biome check src`
3. Sobrou erro: leia a regra citada (`lint/<grupo>/<regra>`), corrija o código, volte ao passo 2.
4. Só dê por pronto com a saída sem erros. Rode também `npx tsc --noEmit`: o Biome não checa tipos.

## Config recomendada

Use o [biome.json de referência](biome.json) como ponto de partida. Os pontos que importam:

- `linter.rules.recommended: true` como base.
- Erro (não aviso) para `noUnusedImports`, `noUnusedVariables`, `useBlockStatements` e `noConsole`: aviso é ignorado na prática.
- `assist.actions.source.organizeImports: "on"`: imports ordenados pelo próprio `check --write`.
- Formatter: 2 espaços, `lf`, aspas duplas, ponto e vírgula.
- `files.includes` com negação (`"!**/.next"`) para pastas geradas. Na v2 não existe mais `ignore`.
- Tailwind v4: `css.parser.tailwindDirectives: true` para o Biome entender `@theme`, `@source`, `@custom-variant`.
- Arquivos gerados por ferramenta (ex.: `.flowbite-react/`) ficam fora de `includes`.

## Suprimir uma regra (raramente)

Corrija o código antes de pensar em suprimir. Se não houver jeito, suprima **uma linha** e diga o porquê:

```ts
// biome-ignore lint/suspicious/noExplicitAny: a lib não exporta o tipo do evento
const handler = (event: any) => {};
```

- `biome-ignore-all` só no topo de arquivo gerado por ferramenta.
- Nunca desligue a regra no `biome.json` para passar um caso.
- Explicação vazia ou "fix later" não vale.

## Erros comuns e a correção

| Regra | Correção |
|---|---|
| `noUnusedImports` / `noUnusedVariables` | Apague. Variável que precisa existir: prefixo `_`. |
| `useBlockStatements` | `if (x) return;` vira bloco com chaves. |
| `noConsole` | Remova o log. Erro real vai para toast, retorno da action ou serviço de log. |
| `useExhaustiveDependencies` | Ajuste as dependências; se o efeito "não pode" ter a dependência, a lógica está no lugar errado (mova para handler ou model). |
| `noArrayIndexKey` | Use um id estável do item como `key`. |
| `useButtonType` | `<button type="button">` fora de formulário de envio. |
| `noSvgWithoutTitle` / `useAltText` | Dê `title`/`aria-label` ou `alt`; ícone decorativo: `aria-hidden`. |

## Scripts no package.json

```json
{
  "scripts": {
    "lint": "biome check src",
    "lint:fix": "biome check --write src",
    "ci": "biome ci src && tsc --noEmit"
  }
}
```

Fixe a versão exata do `@biomejs/biome` (sem `^`) e mantenha o `$schema` do `biome.json` na mesma versão.
