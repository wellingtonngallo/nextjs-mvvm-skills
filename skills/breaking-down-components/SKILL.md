---
name: breaking-down-components
description: Decide quando e como quebrar componentes React em partes menores e reaproveitáveis - responsabilidade única, composição com children e slots, componentes compostos, props enxutas, separação servidor/cliente e componente de domínio versus componente genérico de UI. Use ao criar um componente, quando um arquivo passar de ~150-210 linhas, quando o JSX repetir um bloco, quando um componente tiver muitas props ou booleanos de modo, e quando a pessoa falar em componentização, reaproveitar ou "esse componente está grande".
---

# Quebrando componentes

## Quando quebrar (qualquer um basta)

- O arquivo passou de ~150 linhas de JSX ou ~210 no total.
- Um bloco de JSX aparece 2 vezes (aqui ou em outra tela).
- O componente faz duas coisas que mudam por motivos diferentes (ex.: busca + tabela + modal).
- Tem mais de ~7 props, ou booleanos de modo (`isCompact`, `isAdmin`, `showX`, `variant2`).
- Só uma parte precisa ser interativa: separe essa parte para ser o único `"use client"`.
- Você precisou de um comentário para explicar "esta parte faz X": essa parte é um componente chamado X.

Quando **não** quebrar: um pedaço de 5 linhas usado uma vez só e sem nome claro. Extrair isso só espalha o código.

## Como quebrar

1. **Nomeie pelo que é, não por onde fica**: `PriceTag`, não `RightSideBox`.
2. **Uma responsabilidade por componente.** Dado, estado e desenho são camadas diferentes (model, view).
3. **Composição antes de configuração.** Prefira `children` e slots a uma prop para cada variação:

```tsx
// ruim: cada variação vira prop
<Card title="Vendas" showIcon icon={<ChartIcon />} footerText="Ver mais" footerHref="/vendas" />

// bom: quem usa monta
<Card>
  <Card.Header icon={<ChartIcon />}>Vendas</Card.Header>
  <Card.Body>{summary}</Card.Body>
  <Card.Footer href="/vendas">Ver mais</Card.Footer>
</Card>
```

4. **Troque booleanos de modo por componentes separados** ou por uma prop `variant` com união de strings tipada.
5. **Props mínimas**: passe `price`, não o `product` inteiro (em Client Component isso também reduz o HTML).
6. **Estado mora no ponto mais baixo comum** a quem usa. Não suba estado "por via das dúvidas".
7. **Ilha client pequena**: a tela fica no servidor e só o botão, o filtro ou o modal é client.
   Conteúdo de servidor entra num client por `children`.

## Genérico ou de domínio?

| Tipo | Onde | Exemplo | Regra |
|---|---|---|---|
| UI genérico | `src/components/` | `EmptyState`, `MoneyInput`, `ConfirmDialog` | Não conhece regra de negócio nem serviço |
| Domínio compartilhado | `src/components/<Domínio>/` ou `src/screens/<Feature>/components/` | `CustomerSelect`, `StockBadge` | Pode conhecer o tipo do domínio |
| Local da tela | `src/screens/<Feature>/<Contexto>/components/` | `SaleSummaryRow` | Só essa tela usa |

Começa local. Na **segunda** tela que precisar, sobe para compartilhado (regra de três para generalizar de vez).

## Checklist

```
- [ ] Cada componente tem um nome que diz o que é
- [ ] Nenhum arquivo acima de ~210 linhas
- [ ] Nenhum bloco de JSX repetido
- [ ] Sem booleanos de modo; variações por composição ou variant tipada
- [ ] Estado e efeitos no .model.ts, não no .tsx
- [ ] "use client" só nas folhas interativas
- [ ] Componente genérico não importa serviço nem regra de negócio
```
