---
name: checking-accessibility
description: Acessibilidade (WCAG 2.2 nível AA) em React/Next.js com Tailwind e flowbite-react - HTML semântico, rótulos de formulário, erros anunciados, foco visível e ordem de teclado, modais, contraste, alvos de toque de 44px, imagens e ícones, idioma, movimento reduzido e verificação com teclado, leitor de tela e axe. Use ao criar ou revisar tela, formulário, modal, menu, tabela, botão de ícone ou cor, e sempre na revisão antes de publicar.
---

# Acessibilidade (WCAG 2.2 AA)

## Regras

1. **Elemento certo primeiro.** Clique que navega é `<a>`/`Link`; clique que faz algo é `<button type="button">`.
   Nunca `div` com `onClick`. Use `header`, `nav`, `main`, `section` com `aria-labelledby`, `ul/li`, `table` com `th`.
2. **Um `h1` por página** e títulos em ordem (`h2` depois `h3`), sem pular nível.
3. **Todo campo tem `<label>` ligado** (`htmlFor`/`id`). Placeholder não é rótulo. Dica e erro ligados por
   `aria-describedby`; campo com erro tem `aria-invalid="true"`. Opcional/obrigatório escrito no rótulo.
4. **Erro de formulário anunciado**: mensagem perto do campo, foco vai para o primeiro campo com erro, e aviso geral em
   região `role="alert"` ou `aria-live="polite"`.
5. **Teclado faz tudo**: Tab chega em todo controle na ordem visual, Enter/Espaço acionam, Esc fecha modal e menu.
   Nada de `tabIndex` positivo.
6. **Foco visível sempre** (`focus-visible:ring-2`). Nunca `outline-none` sem substituto.
7. **Modal**: foco entra no modal, fica preso nele, volta para quem abriu ao fechar; tem título (`aria-labelledby`).
   Os componentes do flowbite-react já fazem isso: não recrie modal na mão.
8. **Botão só com ícone** tem `aria-label`; ícone decorativo tem `aria-hidden="true"`.
9. **Imagem**: `alt` que diz o que importa; decorativa usa `alt=""`.
10. **Contraste**: texto 4.5:1, texto grande e bordas de controle 3:1. Cor nunca é a única informação (ex.: estoque
    baixo = cor + texto).
11. **Alvo de toque** de pelo menos 44×44 px no celular (WCAG pede no mínimo 24; 44 é o confortável).
12. **`<html lang="pt-BR">`** (ou o idioma certo) e `title` único por página.
13. **Movimento**: respeite `motion-reduce:` em animação; nada pisca mais de 3 vezes por segundo.
14. **Conteúdo que muda sozinho** (toast, total do carrinho, resultado de busca) anunciado com `aria-live="polite"`.
15. **Zoom de 200%** e tela de 320 px de largura sem rolagem horizontal nem texto cortado.
16. Link "pular para o conteúdo" no topo, apontando para o `main`.

## Verificação de acessibilidade (rode antes de publicar)

```
- [ ] Só teclado: percorri a tela toda com Tab/Shift+Tab/Enter/Esc e o foco sempre aparece
- [ ] Abri e fechei cada modal pelo teclado; o foco voltou para o botão
- [ ] Todo campo com label; erros com aria-invalid e aria-describedby
- [ ] Todo botão de ícone com aria-label
- [ ] axe sem violação séria (DevTools ou @axe-core/playwright)
- [ ] Contraste conferido nas cores novas
- [ ] Celular (375 px): alvos de 44 px, nada cortado, nada escondido atrás de barra fixa
- [ ] Leitor de tela (VoiceOver/NVDA) lê título, rótulos e avisos na ordem certa
```

Teste automático com Playwright:

```ts
import AxeBuilder from "@axe-core/playwright";

const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
expect(results.violations).toEqual([]);
```

O axe encontra só parte dos problemas; o teste de teclado e de leitor de tela continua obrigatório.
