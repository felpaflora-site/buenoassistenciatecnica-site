---
name: feedback-produtos-catalogo
description: Regras do dono para listas de fornecedores, produtos sem preço e itens que não entram no site
type: feedback
---

- Quando duas listas de fornecedores divergem, usar o **menor preço**.
- Produto da lista sem valor, ou que não aparece na lista, fica no site como **"Esgotado"** (com "Avise-me"), sem valor. Decisão do dono em 19/12/2026 (substitui o antigo "estoque a confirmar"/"Confirmar no WhatsApp"). Quando a lista nova chegar, todo produto com preço volta a aparecer à venda.
- Reforço do dono em 23/12/2026: em lista nova, produto sem preço ou **não escrito na lista** fica Esgotado, de qualquer marca.
- Esgotados ficam sempre **no fim** de todas as páginas e **não são indicados** na página de produto ("Veja também", botões de versão). Decisão do dono em 21/12/2026.
- Realme C75x fica sem memória no nome até o fornecedor informar (dono, 21/12/2026).
- **Cor, GB ou RAM que a lista não informa: não perguntar ao dono nem supor.** Deixar fora do nome e da ficha; a página do produto mostra "Cor e RAM: consulte no WhatsApp" sozinha (`faltaInformar` em `js/catalogo.js`). Decisão do dono em 28/12/2026.
- **Não** colocar no site celulares de teclado "1ª linha" (não originais), como Samsung E1272 e Nokia NK110.
- Fotos de produtos novos o dono envia depois; até lá, usar a imagem ilustrativa. Nos acessórios ele quer fotos reais.
- Não é preciso pedir a regra de preço a cada lista: ela está no `CLAUDE.md`.

**Why:** decisões do dono entre 02/12 e 10/12/2026.

**How to apply:** sempre que chegar uma lista nova de fornecedor ou de produtos.
