---
name: project-sem-painel
description: Painel admin removido; como produtos e contatos são geridos agora (15/12/2026)
type: project
---

O dono pediu para remover a página admin (`admin.html`) em 15/12/2026. Produtos, preços, fotos e a consulta de interesses/contatos de clientes passam a ser feitos só pelo Claude, direto no Supabase.

**Why:** a página de login ficava exposta e só tinha senha (a verificação em duas etapas nunca foi ativada no banco); o dono já edita tudo por meio do Claude.

**How to apply:** não recriar painel nem dar permissão de escrita a contas logadas sem pedido do dono. Contatos de clientes ficam em `public.interesses` (só leitura pelo servidor); quando o dono pedir, consultar e mostrar em linguagem simples.
