// Partes compartilhadas pelas páginas geradas no servidor (Vercel Functions).
const fs = require("fs");
const path = require("path");
const C = require("../js/catalogo.js");

// Cabeçalho, menu e rodapé vêm do modelo da vitrine (modelo.html) (entre os marcadores <!--TOPO-...--> e <!--RODAPE-...-->),
// para todas as páginas ficarem sempre iguais.
let indexHtml = null;
function lerIndex() {
  if (!indexHtml) indexHtml = fs.readFileSync(path.join(process.cwd(), "modelo.html"), "utf8");
  return indexHtml;
}
function trecho(html, inicio, fim) {
  const a = html.indexOf(inicio), b = html.indexOf(fim);
  return a >= 0 && b > a ? html.slice(a + inicio.length, b) : "";
}
function partesDoSite(depAtivo) {
  const html = lerIndex();
  let topo = comDataDeHoje(trecho(html, "<!--TOPO-INICIO-->", "<!--TOPO-FIM-->"));
  const rodape = trecho(html, "<!--RODAPE-INICIO-->", "<!--RODAPE-FIM-->");
  // Fora da página inicial o botão "Voltar" já vem visível
  topo = topo.replace('class="hidden bt-redondo"', 'class="bt-redondo"');
  if (depAtivo) {
    // Destaca o departamento atual no menu
    topo = topo.replace(`<a href="/${depAtivo}" data-rota class="inline-flex items-center px-3 min-h-[44px] whitespace-nowrap font-medium border border-transparent rounded-sm transition hover:border-white/60">`,
      `<a href="/${depAtivo}" data-rota aria-current="page" class="inline-flex items-center px-3 min-h-[44px] whitespace-nowrap font-bold border border-transparent rounded-sm transition text-white border-b-4 border-b-[#ffaa5a]">`);
  }
  return { topo, rodape };
}

const SUPABASE_URL = "https://qfsrexipmzuyoszusruf.supabase.co";
const SUPABASE_CHAVE_PUBLICA = "sb_publishable_pb7oGB8aXvR40E8Oe6-O3A_N96Rn92c";

let cache = { em: 0, brutos: null, dados: null };

// Lê os produtos ativos do banco, como o banco devolve (guarda 60 s na memória da função).
// Desiste em 4 s para a página não ficar presa se o banco demorar.
async function produtosBrutos() {
  if (cache.brutos && Date.now() - cache.em < 60000) return cache.brutos;
  const r = await C.buscarComLimite(`${SUPABASE_URL}/rest/v1/produtos?select=${C.CAMPOS_VITRINE},alterado_em&ativo=eq.true&order=ordem.asc`,
    { headers: { apikey: SUPABASE_CHAVE_PUBLICA } }, 4000);
  if (!r.ok) throw new Error(`Supabase respondeu ${r.status}: ${(await r.text()).slice(0, 150)}`);
  // Produto sem foto fica fora do site até chegar a foto (decisão do dono em 15/12/2026)
  const brutos = (await r.json()).filter(p => C.departamentoDe(p) && C.temFoto(p));
  cache = { em: Date.now(), brutos, dados: null };
  return brutos;
}

// Produtos ativos já com preço de venda, departamento, marca, modelo e versão
async function produtosAtivos() {
  const brutos = await produtosBrutos();
  if (cache.dados && cache.brutos === brutos) return cache.dados;
  const dados = brutos.map(p => {
    // Produto sem preço aparece como "Esgotado" até a lista nova trazer o valor (decisão do dono em 19/12/2026)
    const preco = p.em_estoque === false ? null : C.precoVenda(p);
    const temValor = preco !== null && preco !== undefined && preco > 0;
    return {
      ...p,
      em_estoque: temValor,
      preco: temValor ? preco : null, // esgotado: o preço antigo não vale mais
      dep: C.departamentoDe(p),
      marca: C.marcaDe(p),
      modelo: C.modeloBase(p.nome),
      variacao: C.rotuloVariacao(p.nome)
    };
  });
  cache.dados = dados;
  return dados;
}

// Faixa "Preços de hoje" (ou do último dia aberto, no fim de semana e em datas sem atendimento) e aviso de loja fechada, no fuso de Goiânia.
// O navegador confere de novo ao abrir a página (ela pode ter vindo do CDN) e a cada minuto.
function comDataDeHoje(html) {
  const K = require("../js/cartoes.js");
  const s = K.situacaoLoja();
  html = html.replace('<p data-aviso id="avisoPrecos">📅 <strong>Preços de hoje</strong> • atendimento pelo WhatsApp</p>',
    `<p data-aviso id="avisoPrecos">${K.avisoPrecosHTML(s)}</p>`);
  const aviso = K.avisoLojaHTML(s);
  if (aviso) html = html.replace('<div id="avisoLoja" class="hidden ', `<div id="avisoLoja" class="`).replace('text-center px-3 py-2"></div>', `text-center px-3 py-2">${aviso}</div>`);
  return html;
}

// Foto guardada no próprio site ("/imagens/...") vira endereço completo para o Google e redes sociais
function urlAbsoluta(u) {
  return u && u.startsWith("/") ? C.SITE + u : u;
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

// Página montada sem os produtos (banco fora do ar): não guardar no CDN, para a próxima visita já tentar de novo
function semCache(res) {
  res.setHeader("Cache-Control", "no-store");
}

module.exports = { semCache, C, partesDoSite, lerIndex, comDataDeHoje, urlAbsoluta, produtosAtivos, produtosBrutos, esc, jsonSeguro, moeda, cacheCurto, SUPABASE_URL, SUPABASE_CHAVE_PUBLICA };
