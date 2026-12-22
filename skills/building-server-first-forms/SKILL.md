---
name: building-server-first-forms
description: Formulários com Conform + zod + Server Actions no Next.js (useActionState, parseWithZod, erros por campo, campos opcionais que não travam o envio) e o equivalente em React SPA, sempre validando de novo no servidor. Use ao criar ou mudar qualquer formulário, botão que grava dado ou Server Action, e quando a pessoa falar em form, validação, máscara de campo ou "o botão de salvar".
---

# Formulários: Conform + zod, servidor primeiro

Proibido: react-hook-form, Formik e um `useState` por campo. O formulário é Conform + zod.

## Peças

```
src/schemas/<domínio>/<X>Form.schema.ts   schema zod (cliente e servidor usam o mesmo)
src/api/<domínio>/<x>Action.ts           "use server": parse, sessão, serviço, revalida
components/<X>Form/<X>Form.model.ts      useActionState + useForm do Conform
components/<X>Form/<X>Form.tsx           só os campos
```

## Schema

```ts
import { z } from "zod";

export const customerFormSchema = z.object({
  name: z.string().trim().min(2, "Digite o nome").max(80),
  phone: z.string().trim().max(20).optional(),
});
```

- Campo opcional que **não pode travar** o envio: aceite qualquer coisa e limpe (`trim`, `slice`), nunca dê erro.
  Exemplo: dados de cliente opcionais junto com uma venda.
- Mensagens de erro em linguagem do usuário.

## Server Action

```ts
"use server";

import { parseWithZod } from "@conform-to/zod/v4";
import { updateTag } from "next/cache";

export const saveCustomerAction = async (_previous: unknown, formData: FormData) => {
  await requireAdminSession();

  const submission = parseWithZod(formData, { schema: customerFormSchema });

  if (submission.status !== "success") {
    return submission.reply();
  }

  await CustomerService.save(submission.value);
  updateTag("customers");

  return submission.reply({ resetForm: true });
};
```

- Sessão e permissão **dentro** da action, sempre.
- Erro esperado volta como `submission.reply({ formErrors: ["..."] })`, não como exceção.
- `redirect()` só fora de `try/catch`.

## Model do formulário

```ts
"use client";

import { useForm } from "@conform-to/react";
import { parseWithZod } from "@conform-to/zod/v4";
import { useActionState } from "react";

export const useCustomerFormModel = () => {
  const [lastResult, action, isPending] = useActionState(saveCustomerAction, undefined);
  const [form, fields] = useForm({
    lastResult,
    onValidate: ({ formData }) => parseWithZod(formData, { schema: customerFormSchema }),
    shouldValidate: "onBlur",
    shouldRevalidate: "onInput",
  });

  return { form, fields, action, isPending };
};
```

O `.tsx` só desenha: `<form id={form.id} onSubmit={form.onSubmit} action={action} noValidate>`.

## Máscaras e números

- Máscara (telefone, CPF, dinheiro) é uma função pura em `src/utils/` aplicada no `onInput` do campo; o schema
  aceita o valor mascarado e o servidor normaliza (só dígitos) antes de gravar.
- Dinheiro trafega como texto do campo e vira centavos/decimal no servidor. Nunca confie no total calculado no cliente.

## React SPA

Mesmo schema e mesmo `useForm`; o `onSubmit` chama o serviço (`fetch`) e a **API valida de novo** com o mesmo schema.
Erro por campo que vier da API volta para o formulário.

## Checklist

```
- [ ] Schema único, usado no cliente e no servidor
- [ ] Action valida, checa sessão/permissão e revalida a tag
- [ ] Campos opcionais nunca bloqueiam o envio
- [ ] Botão de enviar mostra "Salvando…" e fica desabilitado enquanto envia
- [ ] Erros por campo com aria-invalid e aria-describedby (skill checking-accessibility)
- [ ] Nenhum valor de dinheiro/estoque/permissão aceito do cliente (skill securing-web-apps)
```
