---
name: designing-frontend-architecture
description: Arquitetura e system design de front-end React/Next.js - camadas (UI, model, actions, serviços, banco), direção das dependências, onde fica cada regra, fluxo de dados servidor-cliente, estado, cache, tratamento de erro, limites de módulo por feature e registro de decisões (ADR). Use ao começar projeto ou feature grande, ao decidir onde colocar uma regra de negócio, ao integrar banco ou API externa, ao planejar estado global, cache ou tempo real, e quando a pessoa falar em arquitetura, system design, escalabilidade, acoplamento ou "como organizo isso".
---

# Arquitetura de front-end

## Camadas e direção das dependências

```
UI (view, componentes)      só desenha
   ↓
Model (use<X>Model / x Model)  prepara dados, estado de tela, handlers
   ↓
Actions (src/api)           fronteira de entrada: valida (zod), checa sessão e permissão
   ↓
Serviços (src/services)     acesso a dados: banco, storage, API externa. server-only.
   ↓
Banco                       regra que não pode ser burlada: RLS, constraints, funções
```

- Dependência só aponta **para baixo**. Serviço nunca importa componente; UI nunca importa cliente do banco.
- `src/interfaces`, `src/constants`, `src/utils` e `src/regex` são folhas: qualquer camada usa, eles não importam camada.
- Feature não importa arquivo interno de outra feature (`screens/A/...` dentro de `screens/B`). O que for comum sobe para
  `components/`, `hooks/`, `utils/` ou `services/`.

## Onde mora cada regra

| Regra | Lugar | Por quê |
|---|---|---|
| Preço, total, desconto, estoque, permissão | Banco (função/RLS) ou serviço de servidor | O navegador pode mandar qualquer coisa |
| Formato e obrigatoriedade de campo | Schema zod (servidor e cliente usam o mesmo) | Uma fonte só |
| O que a tela mostra, ordenação, agrupamento | Model | Testável, sem JSX |
| Aparência | View e tema | Troca de visual sem tocar em regra |

## Fluxo de dados

- **Next.js:** leitura em Server Component → serviço. Escrita em Server Action → serviço → revalida tag.
  Estado no cliente só para interação (aberto/fechado, item selecionado, texto digitado).
- **React SPA:** leitura e escrita pelo model com TanStack Query → serviço `fetch` → API. Chave de query por recurso
  (`["customers", id]`); depois de gravar, invalide a chave.
- **Estado global** só para o que é realmente global (sessão, tema, carrinho). Antes de criar store, tente: URL
  (`searchParams` para filtro e página), servidor, ou estado local.
- Filtro, busca e página ficam na **URL**: compartilha link, volta do navegador funciona, SSR enxerga.

## Erros

- Erro esperado (validação, "já existe") volta como **valor** da action e aparece no formulário.
- Erro inesperado sobe para `error.tsx` (Next) ou Error Boundary (SPA), com "tentar de novo".
- Nunca mostre mensagem crua do banco para o usuário; mapeie para texto claro e registre o detalhe no servidor.
- Operação que não pode travar o fluxo principal (ex.: cadastro opcional junto com uma venda) roda depois e falha em
  silêncio útil (aviso), nunca bloqueando a operação principal.

## Antes de feature grande: 5 perguntas de system design

1. Quem lê e quem escreve esse dado? (público, usuário logado, admin)
2. Onde fica a fonte da verdade e quem garante a regra? (sempre o mais baixo possível: banco)
3. Quanto pode estar desatualizado? (define cache e revalidação)
4. O que acontece se a parte X falhar? (degradação, mensagem, retentativa)
5. Como isso cresce: 10x dados, 10x usuários? (paginação, índice, cache, carregamento sob demanda)

Escreva as respostas num ADR curto em `docs/decisoes/AAAA-MM-DD-titulo.md`: contexto, decisão, alternativas, consequências.

## Princípios que valem sempre

- **Simples primeiro**: a solução mais simples que respeita as regras acima. Nada de abstração para um caso só.
- **Uma fonte da verdade** para cada dado, tipo e regra.
- **Fronteiras explícitas**: tipos em `interfaces`, validação na entrada, DTO mínimo na saída.
- **Falha segura**: na dúvida, negue o acesso e mostre erro claro.
- Segurança e acessibilidade fazem parte da arquitetura: skills `securing-web-apps` e `checking-accessibility`.
