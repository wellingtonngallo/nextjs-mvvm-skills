---
name: avoiding-duplication
description: Procura código existente antes de escrever - utils, hooks, componentes, schemas zod, serviços, constantes e regex - e define quando reaproveitar, quando extrair e quando é melhor duplicar. Use ANTES de criar função, formatador, validação, regex, hook, componente ou serviço, e quando a pessoa falar em reaproveitar código, DRY ou "isso já existe?".
---

# Reaproveitar antes de escrever

## Procure primeiro (2 minutos que economizam horas)

```bash
grep -rniE "format(Money|Currency|Date|Phone)|mask" src/utils src/hooks
grep -rn "export const" src/utils src/hooks src/components | grep -i "<palavra>"
grep -rn "z.object" src/schemas | grep -i "<entidade>"
ls src/components src/hooks src/utils src/services
```

Procure pelo **conceito**, não só pelo nome exato (`money`, `price`, `currency`, `brl`).

## Decida

| Situação | Faça |
|---|---|
| Existe e serve | Use. Não crie variação "só um pouco diferente". |
| Existe mas falta um caso | Estenda o existente (novo parâmetro opcional ou nova função ao lado) e ajuste quem já usa, se preciso. |
| Não existe, é a 1ª vez | Escreva no lugar certo (`utils`, `hooks`, `components`), já genérico se for óbvio. |
| Apareceu pela 2ª vez | Extraia para o lugar compartilhado e troque as duas chamadas. |
| Parecido só na forma, regra diferente | **Não** junte. Duplicação acidental é melhor que abstração errada. |

## Fontes únicas que nunca se duplicam

- Formatação de dinheiro, data, telefone, documento: uma função em `src/utils/`.
- Regex: só em `src/regex/Regex.ts`.
- Limites e textos fixos: `src/constants/`.
- Formato de uma entidade: um schema zod, reaproveitado no cliente e no servidor (`.extend`, `.pick`, `.omit`).
- Tipo de uma entidade: um arquivo em `src/interfaces/`.
- Acesso a uma tabela: um serviço.
- Datas: sempre a mesma lib (ex.: `date-fns`), nunca conta manual com milissegundos.

## Depois de escrever

Rode de novo a busca com o nome do que você criou: se aparecer outra implementação, junte as duas agora.
