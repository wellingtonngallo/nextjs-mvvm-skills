# Skills de front-end para Claude Code: Next.js, React, MVVM, SSR

Conjunto de **14 skills** para o Claude Code (e outros agentes compatíveis com Agent Skills) escreverem front-end
React/Next.js com qualidade: SSR e Server Components, MVVM estrito, quebra e reaproveitamento de componentes,
arquitetura, segurança, acessibilidade, Biome, flowbite-react e revisão em 3 passadas antes de publicar.

Ao começar, a skill `starting-a-react-project` descobre (ou pergunta) se o projeto é **Next.js** ou **React puro (Vite)**
e indica o caminho certo.

## Skills

| Skill | Para quê |
|---|---|
| `starting-a-react-project` | Porta de entrada: Next.js ou React SPA, e quais skills usar |
| `rendering-on-the-server` | SSR, Server Components, Suspense, cache (`use cache`), revalidação, SEO, hidratação |
| `designing-frontend-architecture` | Camadas, direção das dependências, onde mora cada regra, system design, ADR |
| `structuring-mvvm-screens` | Pastas page/model/view, componentes com `.model.ts`, onde fica cada arquivo |
| `breaking-down-components` | Quando e como quebrar componentes, composição, genérico vs domínio |
| `avoiding-duplication` | Procurar antes de escrever, quando extrair, fontes únicas |
| `building-server-first-forms` | Conform + zod + Server Actions, campos opcionais que não travam |
| `writing-data-services` | Data Access Layer, server-only, funções do banco seguras, migrations |
| `securing-web-apps` | Validação no servidor, autorização perto do dado, RLS, segredos, XSS, CSP, upload |
| `checking-accessibility` | WCAG 2.2 AA: semântica, rótulos, teclado, foco, modais, contraste, 44 px |
| `styling-with-flowbite-react` | flowbite-react + Tailwind v4, tema único, Server Components, Conform |
| `linting-with-biome` | Biome como único linter/formatador, config, supressões, CI |
| `reviewing-generated-code` | Revisão obrigatória em 3 passadas (arquitetura, segurança, acessibilidade) |
| `testing-with-real-data` | Testar em ambiente real sem sujar o banco e relatar o que foi verificado |

## Instalar

Em um projeto (vale só para ele):

```bash
git clone https://github.com/wellingtonngallo/nextjs-mvvm-skills.git /tmp/nextjs-mvvm-skills
mkdir -p .claude/skills
cp -R /tmp/nextjs-mvvm-skills/skills/* .claude/skills/
```

Para todos os seus projetos: copie para `~/.claude/skills/` em vez de `.claude/skills/`.

Recomendado: adicione ao `CLAUDE.md` do projeto:

```markdown
## Skills
- Início de trabalho de front-end: `starting-a-react-project`.
- Antes de qualquer page, layout ou busca de dados: `rendering-on-the-server`.
- Antes de commit, push ou deploy: `reviewing-generated-code` (3 passadas).
```

## Como foram avaliadas

As skills seguem o guia oficial de autoria da Anthropic
([Skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)):
nome no gerúndio, descrição em terceira pessoa dizendo **o que faz e quando usar**, corpo abaixo de 500 linhas,
referências com um nível só, checklists e ciclos de "verificar → corrigir → verificar de novo".

- `scripts/validate-skills.mjs` confere essas regras automaticamente.
- `evals/` tem **3 cenários por skill** (pedido + comportamento esperado), para testar o Claude com e sem a skill e
  comparar.

```bash
node scripts/validate-skills.mjs
```

As regras de Next.js foram conferidas com a documentação que vem no próprio pacote do Next 16
(`node_modules/next/dist/docs/`). Se você usa outra versão, confira lá antes.

## Contribuir

Achou um caso em que o Claude errou mesmo com a skill? Abra uma issue com o pedido, o que ele fez e o que devia ter
feito; isso vira um cenário novo em `evals/`.

## Licença

MIT
