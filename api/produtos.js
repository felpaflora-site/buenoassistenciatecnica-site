// /api/produtos — lista de produtos da vitrine (só os campos dos cartões), guardada no CDN por alguns minutos.
// A vitrine e a busca leem daqui em vez de ir direto ao banco: resposta menor, mais rápida e uma só para todos.
const { C, produtosBrutos } = require("./_comum.js");

const CAMPOS = C.CAMPOS_VITRINE.split(",");

module.exports = async (req, res) => {
  try {
    const lista = (await produtosBrutos()).map(p => {
      const o = {};
      CAMPOS.forEach(c => { o[c] = p[c] ?? null; });
      return o;
    });
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    // 1 min no navegador, 2 min no CDN; depois serve a anterior enquanto atualiza (até 10 min)
    res.setHeader("Cache-Control", "public, max-age=60, s-maxage=120, stale-while-revalidate=600");
    res.end(JSON.stringify(lista));
  } catch (e) {
    console.error("api/produtos: falha ao ler o banco", e);
    res.statusCode = 503;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify({ erro: "banco indisponível" }));
  }
};
