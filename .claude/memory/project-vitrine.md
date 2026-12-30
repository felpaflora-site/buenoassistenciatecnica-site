---
name: project-vitrine
description: Como a vitrine e o menu estão organizados (decisão de 07/12/2026)
type: project
---

- Menu só com: Celulares, Tablets, Notebooks, Caixas de som e Smartwatches (sem "Todos").
- Página inicial organizada por categoria, nesta ordem (dono, 23/12/2026): Celulares, Tablets, Smartwatches, Notebooks e Caixas de som. Categoria sem nada à venda vai para o fim (`secoesIniciais` em `js/cartoes.js`). O menu mantém a ordem dele.
- Celulares de botão/teclado ficam fora da vitrine.
- Produtos sem preço aparecem como "Consultar disponibilidade" (dono, 30/12/2026) e ficam sempre no fim de cada categoria.
- Produtos atualizados aparecem do menor ao maior preço, abaixo dos mais vendidos.

**Why:** decisão do dono em 07/12/2026 para facilitar a navegação.

**How to apply:** manter essa ordem ao mexer em `index.html`, `js/vitrine.js` ou nas páginas de departamento.
