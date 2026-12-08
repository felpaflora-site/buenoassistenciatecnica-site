// Partes compartilhadas pelas páginas geradas no servidor (Vercel Functions).
const C = require("../js/catalogo.js");

const SUPABASE_URL = "https://qfsrexipmzuyoszusruf.supabase.co";
const SUPABASE_CHAVE_PUBLICA = "sb_publishable_pb7oGB8aXvR40E8Oe6-O3A_N96Rn92c";

let cache = { em: 0, dados: null };

// Lê os produtos ativos (guarda 60 s na memória da função)
async function produtosAtivos() {
  if (cache.dados && Date.now() - cache.em < 60000) return cache.dados;
  const r = await fetch(`${SUPABASE_URL}/rest/v1/produtos?select=id,categoria,tipo,nome,info,preco_venda,em_estoque,mais_vendido,foto,ordem&ativo=eq.true&order=ordem.asc`,
    { headers: { apikey: SUPABASE_CHAVE_PUBLICA } });
  if (!r.ok) throw new Error(`Supabase respondeu ${r.status}: ${(await r.text()).slice(0, 150)}`);
  const dados = (await r.json()).filter(p => C.departamentoDe(p)).map(p => ({
    ...p,
    preco: C.precoVenda(p),
    dep: C.departamentoDe(p),
    marca: C.marcaDe(p),
    modelo: C.modeloBase(p.nome),
    variacao: C.rotuloVariacao(p.nome)
  }));
  cache = { em: Date.now(), dados };
  return dados;
}

function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// JSON para blocos de dados (ld+json): impede fechar a tag por engano
function jsonSeguro(obj) {
  return JSON.stringify(obj).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}

function moeda(v) {
  return Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Página no CDN por 5 min; depois serve a antiga enquanto atualiza (regeneração incremental)
function cacheCurto(res) {
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=300, stale-while-revalidate=86400");
}

module.exports = { C, produtosAtivos, esc, jsonSeguro, moeda, cacheCurto, SUPABASE_URL, SUPABASE_CHAVE_PUBLICA };
