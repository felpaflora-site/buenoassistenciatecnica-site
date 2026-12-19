// /api/ofertas — ofertas do dia (tabela ofertas_dia; o banco só devolve as de hoje), guardadas no CDN por 2 minutos.
// Antes cada visita perguntava direto ao banco; agora uma resposta serve a todos.
const { C, SUPABASE_URL, SUPABASE_CHAVE_PUBLICA } = require("./_comum.js");

module.exports = async (req, res) => {
  try {
    const r = await C.buscarComLimite(`${SUPABASE_URL}/rest/v1/ofertas_dia?select=id,ordem,titulo,detalhes,preco,selo,foto_url&order=ordem.asc`,
      { headers: { apikey: SUPABASE_CHAVE_PUBLICA } }, 4000);
    if (!r.ok) throw new Error(`Supabase respondeu ${r.status}`);
    const lista = await r.json();
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=60, s-maxage=120, stale-while-revalidate=600");
    res.end(JSON.stringify(Array.isArray(lista) ? lista : []));
  } catch (e) {
    console.error("api/ofertas: falha ao ler o banco", e);
    res.statusCode = 503;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify({ erro: "banco indisponível" }));
  }
};
