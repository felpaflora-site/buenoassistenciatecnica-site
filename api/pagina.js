// Páginas de departamento (/celulares, /celulares/xiaomi, /notebooks...):
// a mesma vitrine do index.html, com título, descrição, endereço canônico e H1 próprios para o Google.
const fs = require("fs");
const path = require("path");
const { C, produtosAtivos, esc, cacheCurto, lerIndex } = require("./_comum.js");

const lerModelo = lerIndex;

function trocar(html, regex, novo) {
  return html.replace(regex, novo);
}

module.exports = async (req, res) => {
  const dep = C.DEPARTAMENTOS.find(d => d.id === String(req.query.d || ""));
  const marca = C.semAcento(String(req.query.m || "")).replace(/[^a-z0-9-]/g, "");
  let html = lerModelo();

  let existe = !!dep;
  let qtd = 0;
  if (dep) {
    try {
      const lista = (await produtosAtivos()).filter(p => C.noDepartamento(p, dep.id) && (!marca || p.marca === marca));
      qtd = lista.length;
      if ((marca || dep.promocao) && !qtd) existe = false;
    } catch (e) {
      if (marca && !C.MARCAS_MENU.includes(marca)) existe = false;
    }
  }

  if (!existe) {
    res.statusCode = 404;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=300");
    html = trocar(html, /<title>[\s\S]*?<\/title>/, "<title>Página não encontrada | Bueno Assistência Técnica</title>");
    html = html.replace('<meta charset="UTF-8">', '<meta charset="UTF-8">\n  <meta name="robots" content="noindex">');
    res.end(html);
    return;
  }

  const nomeMarca = marca ? C.nomeMarca(marca) : "";
  const h1 = marca ? `${dep.nome} ${nomeMarca}` : dep.nome;
  const titulo = `${marca ? `${dep.nome} ${nomeMarca} em Goiânia` : dep.titulo} | Bueno Assistência Técnica`;
  const termo = dep.termo ? dep.termo.charAt(0).toUpperCase() + dep.termo.slice(1) : "";
  const descricao = dep.promocao
    ? `Promoção do dia na Bueno: ${qtd === 1 ? "1 produto que baixou" : qtd ? `${qtd} produtos que baixaram` : "produtos que baixaram"} de preço, com o valor antigo riscado. Pix com R$ 50 de desconto, cartão parcelado e entrega em Goiânia.`
    : `${termo && !marca ? `${termo} em Goiânia: ${h1.toLowerCase()}` : h1} novos e lacrados${qtd ? ` (${qtd} opções)` : ""}, com fotos, versões e valores. Pix com desconto ou cartão parcelado, entrega combinada no Setor Bueno, Setor Marista, Jardim Goiás e região.`;
  const intro = marca ? `${dep.nome} ${nomeMarca} novos e lacrados, com entrega combinada no ${C.BAIRROS_TEXTO}.` : dep.intro;
  const url = C.SITE + C.urlDepartamento(dep.id, marca);

  html = trocar(html, /<title>[\s\S]*?<\/title>/, `<title>${esc(titulo)}</title>`);
  html = trocar(html, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(descricao)}">`);
  html = trocar(html, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(titulo)}">`);
  html = trocar(html, /<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(descricao)}">`);
  html = trocar(html, /<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${esc(url)}">`);
  html = trocar(html, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${esc(url)}">`);
  html = trocar(html, /(<h1 id="tituloResultados"[^>]*>)[\s\S]*?(<\/h1>)/, `$1${esc(h1)}$2`);
  html = trocar(html, /<p id="introDepartamento" class="hidden ([^"]*)"><\/p>/, `<p id="introDepartamento" class="$1">${esc(intro)}</p>`);

  // Trilha de navegação para o Google
  const trilha = [{ nome: "Início", url: C.SITE + "/" }, { nome: dep.nome, url: C.SITE + C.urlDepartamento(dep.id) }];
  if (marca) trilha.push({ nome: nomeMarca, url });
  const ld = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: trilha.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.nome, item: t.url }))
  };
  html = html.replace("</head>", `  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>\n</head>`);

  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  cacheCurto(res);
  res.end(html);
};
