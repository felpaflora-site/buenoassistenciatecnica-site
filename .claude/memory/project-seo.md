---
name: project-seo
description: SEO, respostas diretas e IAs (29/12/2026) - robots.txt, textos por página, /duvidas, dados estruturados
type: project
---

- `robots.txt`: nunca voltar a usar `Disallow: /*?`. Ele bloqueava o CSS e o JS (`?v=`) e o Google não via o visual do site. Bloqueie só os nomes dos filtros; filtro novo no endereço = linha nova.
- O `modelo.html` tem os textos de todas as páginas; `soAPagina()` em `api/pagina.js` manda só o da página aberta. Página nova de texto: `LEGAIS`, `vercel.json`, `navegarPara()` e `paginaLegalDoEndereco()` em `js/vitrine.js`, sitemap.
- `/duvidas` e `/assistencia` têm respostas curtas em "abrir e fechar". Mudou regra da loja (prazo, garantia, pagamento, horário)? Atualize também ali, nos Termos e na ficha.
- H1 do departamento vem de `C.tituloDepartamento` ("Celulares em Goiânia"), igual no servidor e no navegador.
- Descrição do produto no Google leva tela, bateria e câmera (até 160 caracteres).
- `/promocao-do-dia` sem produto em promoção redireciona (302) para `/celulares`; não voltar ao 404.
- Conserto: como o aparelho chega à loja é "a combinar" pelo WhatsApp (dono, 29/12/2026). Não escrever que a loja busca nem que o cliente leva.
- Não marcar avaliações nos dados estruturados da própria loja (o Google proíbe) nem prometer "autorizada" de marca.

**Why:** o dono pediu em 29/12/2026 para melhorar SEO, AEO e GEO; textos curtos em página própria seguem a regra de mínimo de texto.
**How to apply:** ao criar página, filtro, regra da loja ou dado estruturado.
