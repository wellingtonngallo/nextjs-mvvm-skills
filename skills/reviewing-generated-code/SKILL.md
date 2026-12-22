---
name: reviewing-generated-code
description: Revisão obrigatória em 3 passadas (mínimo) antes de dar código por pronto, fazer commit ou publicar - passada 1 correção e arquitetura (SSR, MVVM, duplicação, componentes), passada 2 segurança, passada 3 acessibilidade e qualidade visual - com Biome, tsc, build e um ciclo de corrigir e revisar de novo até zerar. Use depois de escrever ou gerar qualquer código não trivial, antes de commit, push, PR ou deploy, e quando a pessoa pedir revisão, code review ou "confere antes de subir".
---

# Revisão em 3 passadas antes de publicar

Nenhum código vai para commit ou deploy sem as **3 passadas abaixo**. Cada passada relê o diff inteiro
(`git diff` + arquivos novos) com um foco só. Achou problema em qualquer passada: corrige e **recomeça da passada 1**
nos arquivos que mudaram. Copie o progresso e marque:

```
Revisão:
- [ ] 0. Checagens automáticas
- [ ] 1. Correção e arquitetura
- [ ] 2. Segurança
- [ ] 3. Acessibilidade e acabamento
- [ ] 4. Checagens automáticas de novo + build
```

## 0. Checagens automáticas

```bash
npx biome check --write src && npx biome check src
npx tsc --noEmit
wc -l <arquivos tocados>        # nenhum acima de ~210 linhas
```

## Passada 1: correção e arquitetura

- Faz o que foi pedido, inclusive os casos de borda (lista vazia, valor zero, texto longo, erro de rede, sem permissão)?
- SSR: nada de `"use client"` desnecessário, `useEffect` carregando dado, cascata de `await`; Suspense nas partes lentas
  (skill `rendering-on-the-server`).
- MVVM: view sem estado nem regra; model com a lógica; serviço com o acesso a dados (skill `structuring-mvvm-screens`).
- Camadas e dependências no sentido certo (skill `designing-frontend-architecture`).
- Componentes: tamanho, responsabilidade única, sem JSX repetido, sem booleano de modo (skill `breaking-down-components`).
- Duplicação: procurou util/hook/componente igual antes de criar? (skill `avoiding-duplication`).
- Nomes claros, `if` com chaves, regex em `src/regex`, constante em `src/constants`, tipo em `src/interfaces`.
- Nenhum `console.log`, código comentado, `TODO` sem dono ou `any`.

## Passada 2: segurança

Rode a verificação da skill `securing-web-apps` inteira. No mínimo: zod + sessão + permissão em toda action, nada de
preço/estoque/papel vindo do cliente, RLS e funções protegidas, nenhum segredo exposto, nenhum
`dangerouslySetInnerHTML` com dado de usuário, teste negativo sem login.

## Passada 3: acessibilidade e acabamento

Rode a verificação da skill `checking-accessibility`. Depois, na tela de verdade (navegador), em 375 px e em desktop:
- O fluxo completo funciona? Estados de carregando, vazio e erro aparecem?
- Nada cortado, sobreposto ou escondido atrás de barra fixa; tema escuro (se houver) legível.
- Console do navegador sem erro nem aviso de hidratação.

## 4. Fechamento

```bash
npx biome check src && npx tsc --noEmit && npx next build   # (React SPA: npm run build)
```

Só com tudo verde e as 3 passadas sem achado novo o código pode ir para commit/deploy.

## Como relatar

No fim, diga em poucas linhas: o que foi revisado, o que foi encontrado e corrigido em cada passada, e o que **não** deu
para verificar (ex.: "não testei com leitor de tela", "não testei a impressora real"). Nunca diga "testado" sem ter testado.
