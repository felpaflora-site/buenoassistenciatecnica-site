// Sitemap sempre atualizado: página inicial, departamentos, marcas de celular, cada produto e páginas legais.
// lastmod = data real da última mudança que o cliente vê (coluna alterado_em: nome, descrição, preço, estoque, fotos),
// para o Google saber o que mudou de verdade.
const { C, produtosAtivos, esc } = require("./_comum.js");

const dia = t => (t ? new Date(t) : new Date()).toISOString().slice(0, 10);
const maisRecente = lista => lista.reduce((m, p) => (p.alterado_em && p.alterado_em > m ? p.alterado_em : m), "");

module.exports = async (req, res) => {
  let produtos = [];
  try { produtos = await produtosAtivos(); }
  catch (e) {
    // Banco fora do ar: 503 sem cache (o Google tenta de novo depois, sem achar que os produtos sumiram)
    console.error("sitemap: falha ao ler o banco", e);
    res.statusCode = 503;
    res.setHeader("Retry-After", "600");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    return res.end("Sitemap temporariamente indisponível.");
  }
  const urls = [{ loc: "/", prioridade: "1.0", lastmod: maisRecente(produtos) }];
  C.DEPARTAMENTOS.forEach(d => {
    if (d.promocao && !produtos.length) return;
    const doDep = produtos.filter(p => C.noDepartamento(p, d.id));
    if (produtos.length && !doDep.length) return;
    urls.push({ loc: C.urlDepartamento(d.id), prioridade: "0.8", lastmod: maisRecente(doDep) });
  });
  [...new Set(produtos.filter(p => p.dep === "celulares").map(p => p.marca))].sort()
    .forEach(m => urls.push({ loc: C.urlDepartamento("celulares", m), prioridade: "0.7", lastmod: maisRecente(produtos.filter(p => p.dep === "celulares" && p.marca === m)) }));
  produtos.forEach(p => urls.push({ loc: C.urlProduto(p), prioridade: "0.6", lastmod: p.alterado_em || "" }));
  urls.push({ loc: "/assistencia", prioridade: "0.8" }, { loc: "/duvidas", prioridade: "0.5" });
  urls.push({ loc: "/privacidade", prioridade: "0.2" }, { loc: "/termos", prioridade: "0.2" });

  res.statusCode = 200;
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400");
  res.end(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${esc(C.SITE + u.loc)}</loc>${u.lastmod ? `<lastmod>${dia(u.lastmod)}</lastmod>` : ""}<priority>${u.prioridade}</priority></url>`).join("\n")}
</urlset>
`);
};
