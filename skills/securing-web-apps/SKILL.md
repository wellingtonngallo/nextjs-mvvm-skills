---
name: securing-web-apps
description: Segurança de apps React/Next.js com banco (Supabase/Postgres ou API) - nada do navegador é confiável, validação zod no servidor, autenticação e autorização perto do dado (Data Access Layer), RLS, funções security definer, segredos só no servidor, DTO mínimo, XSS, CSRF, CSP, upload, rate limit, dependências e dados pessoais. Use antes de escrever ou revisar action, rota, serviço, função do banco, login, upload ou qualquer coisa que grava, e sempre na revisão antes de publicar.
---

# Segurança

Princípio: **o navegador é território do inimigo.** Tudo que vem dele (form, query, header, cookie, id) pode ter sido forjado.

## Regras

1. **Validar na entrada do servidor.** Toda Server Action e rota faz `schema.safeParse` (zod) antes de qualquer coisa.
   Validação no cliente é conforto, não proteção.
2. **Autenticar e autorizar dentro da action/serviço**, não só no `proxy.ts` (middleware) nem só escondendo o botão.
   Server Action é um endpoint público: qualquer um pode chamá-la.
3. **Data Access Layer server-only** (`import "server-only"`): é o único lugar que lê `process.env` com segredo, fala com o
   banco e checa permissão. Devolve DTO só com os campos que a tela usa.
4. **O cliente manda intenção, o servidor calcula.** Venda manda `{ variantId, quantity }`; preço, desconto, total e estoque
   são lidos e calculados no banco. Nunca aceite `price`, `total`, `role` ou `userId` do cliente.
5. **Banco é a última barreira.** RLS ligado em toda tabela. Função `security definer` com `set search_path = ''`,
   checagem de permissão no começo (`assert_admin()` ou equivalente), `revoke` de `public`/`anon` e `grant` só para quem usa.
6. **Segredos** só em variável de ambiente do servidor. Nunca com prefixo público (`NEXT_PUBLIC_`, `VITE_`), nunca no
   repositório, nunca em log. No navegador, só a chave publicável.
7. **XSS:** React já escapa texto. Proibido `dangerouslySetInnerHTML` com dado de usuário (se inevitável, sanitize com
   DOMPurify). `href` vindo de usuário: aceite só `https:`/`mailto:`/`tel:`.
8. **CSP** no `next.config` (headers): `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`,
   `base-uri 'self'`, só as origens que o app usa. Mais `X-Content-Type-Options: nosniff` e `Referrer-Policy`.
9. **Upload:** confira tipo e tamanho no cliente **e** no bucket/servidor; gere o nome do arquivo no servidor; bucket com
   política de escrita só para quem pode.
10. **Ação sensível** (login, cupom, recuperar senha, endpoint público): rate limit e mensagem que não revela se o e-mail existe.
11. **Erros:** usuário vê mensagem genérica; detalhe vai para log do servidor, sem senha, token ou dado pessoal.
12. **Dados pessoais:** guarde só o necessário, não ponha em URL, não mande para serviço de terceiro sem necessidade.
13. **Dependências:** `npm audit` sem alto/crítico; não instale pacote desconhecido ou abandonado para algo de 10 linhas.
14. **Cache e service worker** nunca guardam resposta autenticada nem dado de sessão compartilhável.

## Verificação de segurança (rode antes de publicar)

```
- [ ] Toda action/rota nova: zod + checagem de sessão + checagem de permissão no servidor
- [ ] Nenhum valor de dinheiro, estoque, papel ou id de dono aceito do cliente
- [ ] Toda tabela nova com RLS; toda função security definer com search_path vazio e checagem de permissão
- [ ] grep por segredo: nenhuma chave em código, nenhum NEXT_PUBLIC_/VITE_ com segredo
- [ ] Nenhum dangerouslySetInnerHTML com dado de usuário
- [ ] Props de Client Component sem campo sensível (hash, token, e-mail de outro usuário)
- [ ] Upload com tipo e tamanho checados no servidor/bucket
- [ ] Mensagens de erro sem detalhe interno
- [ ] npm audit sem alto/crítico
- [ ] Teste negativo: chamar a action sem login e com usuário sem permissão → recusado
```

Comandos úteis:

```bash
grep -rnE "(sk_live|service_role|SECRET|PRIVATE_KEY|password\s*=)" src
grep -rn "dangerouslySetInnerHTML" src
grep -rn "NEXT_PUBLIC_\|VITE_" src .env.example
npm audit --omit=dev
```

Achou algo: corrija, rode a verificação de novo e só siga com tudo marcado.
