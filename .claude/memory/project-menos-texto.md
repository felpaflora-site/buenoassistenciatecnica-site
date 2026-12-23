---
name: menos-texto
description: Pedido do dono (23/12/2026): páginas com o mínimo de texto, ícones, contraste e uma face do aparelho por foto
type: project
---

- Mínimo de informação em todas as páginas; o que for necessário vai para página própria (ex.: `/produto/<slug>/ficha`: características, como comprar, perguntas). Preço, parcela com total e juros, garantia e identificação continuam visíveis.
- Ícones no lugar de palavras, sempre com rótulo acessível.
- Nunca frente e verso na mesma foto (`foto_frente`/`foto_verso` ou recorte em `imagens/produtos/um/`, mapa `FACE` em `js/cartoes.js`).

**Why:** o dono disse que muito texto e pouco contraste fazem o visitante perder o interesse.
**How to apply:** em qualquer texto, cartão ou foto nova.
