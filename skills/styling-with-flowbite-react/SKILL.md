---
name: styling-with-flowbite-react
description: Usa flowbite-react (0.12+) com Tailwind CSS v4 em Next.js ou React - instalação pelo CLI, plugin do Tailwind e do Next, ThemeProvider com createTheme como fonte única do visual, props theme/applyTheme/clearTheme, tema escuro, uso em Server Components, integração com Conform, modais em tela cheia no celular e alvos de toque. Use ao criar ou mudar tela com componentes do flowbite-react (Button, Modal, TextInput, Select, Table, Drawer, Toast), ao mexer no tema, e quando a pessoa citar Flowbite, tema, cor da marca ou modal.
---

# flowbite-react + Tailwind v4

## Instalação (projeto novo)

```bash
npx flowbite-react@latest init
```

O CLI cria `.flowbite-react/` (config e `class-list.json`), liga o plugin no `next.config` (`withFlowbiteReact`) e no CSS.
O CSS global precisa ter:

```css
@import "tailwindcss";
@import "flowbite-react/plugin/tailwindcss";
@source "../../.flowbite-react/class-list.json";
```

`.flowbite-react/` é gerado: fica fora do Biome e não se edita à mão (mude o `config.json` e rode o CLI de novo).

## Tema: uma fonte só

Todo ajuste visual que vale para o app inteiro vai num `createTheme`, passado ao `ThemeProvider` no layout raiz:

```ts
// src/constants/flowbiteTheme.ts
import { createTheme } from "flowbite-react";

export const APP_THEME = createTheme({
  button: { size: { sm: "min-h-11 sm:min-h-0" } },
  modal: { content: { inner: "rounded-2xl" } },
});
```

```tsx
// app/layout.tsx (Server Component; o ThemeProvider já funciona aqui)
<ThemeProvider theme={APP_THEME}>{children}</ThemeProvider>
```

- Cor da marca: defina `--color-primary-*` no `@theme` do CSS; os componentes usam `color="default"`/`primary`.
- Não espalhe `className` repetido para "corrigir" o mesmo componente em várias telas: isso é tema.
- Ajuste pontual: prop `theme` no componente. Por padrão ela **mescla** com o tema; `applyTheme={{ base: "replace" }}`
  troca a classe inteira; `clearTheme` zera partes do tema.
- O tema passa por `tailwind-merge`: classe conflitante do tema vence a padrão. Quando um estilo inline do componente
  ganhar da classe (ex.: posição do modal), use o modificador `!` do Tailwind v4 (`bottom-4!`) e comente o porquê.

## Server Components

Componentes de exibição do flowbite-react (Button sem `onClick`, Badge, Card, Table) funcionam em Server Components.
Os interativos (Modal, Dropdown, Drawer, Toast com fechar, Datepicker) ficam dentro de um componente seu com
`"use client"`, de preferência só o pedaço interativo.

## Formulários (Conform)

- Use os campos do flowbite-react (`TextInput`, `Select`, `Textarea`, `Checkbox`) com `getInputProps`/`getSelectProps`
  do Conform espalhados nas props.
- `getSelectProps` devolve `key`: tire antes de espalhar (`const { key, ...selectProps } = getSelectProps(field)`)
  e passe `key={key}` direto, senão o React avisa.
- Mostre o erro com `color="failure"` + `helperText`, ligado por `aria-describedby`.

## Padrões que funcionam bem

- **Toque de 44px** no celular: `min-h-11 sm:min-h-0` em botão e campo pelo tema.
- **Modal como app no celular**: no tema, `content.base` com `max-sm:p-0 max-sm:h-full max-sm:max-w-none` e
  `content.inner` com `max-sm:h-full max-sm:max-h-none max-sm:rounded-none`; corpo com rolagem e rodapé fixo.
  Se houver barra de navegação fixa embaixo, termine o modal acima dela (`bottom` com `env(safe-area-inset-bottom)`).
- **Rodapé de modal** com botões dividindo a largura no celular: `max-sm:[&>*]:flex-1`.
- **Impressão**: `print:hidden` em navegação e overlays.
- Ícones: uma biblioteca só (ex.: `lucide-react`), com `aria-hidden` quando decorativos.

## Não faça

- Recriar Modal, Dropdown ou Toast na mão: os do flowbite-react já cuidam de foco, Esc e `aria`.
- Misturar outra biblioteca de UI para o mesmo papel.
- Usar classe de cor fixa (`bg-blue-600`) onde o tema já tem a cor da marca.
