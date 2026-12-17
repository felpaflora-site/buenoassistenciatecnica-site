// Sitemap sempre atualizado: página inicial, departamentos, marcas de celular e cada produto.
const { C, produtosAtivos, esc } = require("./_comum.js");

module.exports = async (req, res) => {
  const hoje = new Date().toISOString().slice(0, 10);
  const urls = [{ loc: "/", prioridade: "1.0" }];
  let produtos = [];
  try { produtos = await produtosAtivos(); } catch (e) { /* sitemap só com as páginas fixas */ }
  C.DEPARTAMENTOS.forEach(d => {
    if (d.promocao && !produtos.length) return;
    if (produtos.length && !produtos.some(p => C.noDepartamento(p, d.id))) return;
    urls.push({ loc: C.urlDepartamento(d.id), prioridade: "0.8" });
  });
  [...new Set(produtos.filter(p => p.dep === "celulares").map(p => p.marca))].sort()
    .forEach(m => urls.push({ loc: C.urlDepartamento("celulares", m), prioridade: "0.7" }));
  produtos.forEach(p => urls.push({ loc: C.urlProduto(p), prioridade: "0.6" }));

  res.statusCode = 200;
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400");
  res.end(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${esc(C.SITE + u.loc)}</loc><lastmod>${hoje}</lastmod><priority>${u.prioridade}</priority></url>`).join("\n")}
</urlset>
`);
};
