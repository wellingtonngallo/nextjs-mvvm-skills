---
name: testing-with-real-data
description: Testa telas e funções contra ambiente real (homologação ou produção) com segurança - descobre o servidor local, usa o navegador já logado pela pessoa, nunca digita senha, testa o banco em transação que se desfaz, cria dado de teste identificável e apaga ao final, e relata o resultado com o que foi e o que não foi verificado. Use antes de testar com dado real, login, endpoint ao vivo ou banco de produção, e quando a pessoa pedir "testa aí", "confere no ar" ou "vê se funciona".
---

# Testar com dado real sem estragar nada

## Antes

1. Descubra o ambiente: o servidor local já está rodando? Qual banco ele usa? Se o local aponta para **produção**,
   trate tudo como produção.
2. Login é da pessoa. Peça para ela entrar no navegador; nunca digite, peça ou guarde senha.
3. Script descartável vai numa pasta temporária, nunca na raiz do repositório.

## Durante

- **Leitura primeiro.** Confira a tela e as consultas sem gravar.
- **Banco:** teste funções dentro de um bloco que termina com erro proposital, para a transação inteira se desfazer:

```sql
do $$
declare v_result uuid;
begin
  v_result := public.minha_funcao('...');
  assert v_result is not null, 'devia devolver id';
  raise exception 'AUTOTESTE_OK';   -- desfaz tudo
end $$;
```

  Resultado esperado: erro `AUTOTESTE_OK`. Qualquer outro erro é falha do teste.
- **Na tela:** monte o fluxo até o último passo e **não confirme** ações irreversíveis (finalizar venda, enviar mensagem,
  cobrar) sem a pessoa pedir.
- Se precisar gravar: use nome identificável (`[TESTE] ...`), anote os ids criados e **apague ao final**.
  Nunca invente pedido, venda ou cliente "de verdade" para fazer número.
- Teste também o caminho negativo: sem login, sem permissão, campo inválido.
- Celular (375 px) e desktop.

## Depois

1. Apague tudo que você criou e confirme com uma consulta que sumiu.
2. Relate em poucas linhas:

```
Testado: <o quê, em qual ambiente>
Resultado: <passou / falhou: o quê, com o passo exato>
Não verificado: <o que ficou de fora e por quê>
Dados de teste: <nenhum criado | criados e apagados: ids>
```
