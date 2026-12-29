// Páginas geradas no servidor a partir do modelo da vitrine (modelo.html):
// - página inicial (/): as vitrines de cada departamento já vêm no HTML (o Google e o celular não esperam o JavaScript);
// - departamentos (/celulares, /celulares/xiaomi, /notebooks...): título, descrição, endereço canônico, H1 e produtos próprios;
// - /assistencia, /duvidas, /privacidade e /termos: páginas de verdade. Cada página leva só o próprio texto (soAPagina).
const fs = require("fs");
const path = require("path");
const { C, produtosAtivos, produtosBrutos, esc, jsonSeguro, cacheCurto, semCache, lerIndex, comDataDeHoje } = require("./_comum.js");
const K = require("../js/cartoes.js");

const lerModelo = lerIndex;

function trocar(html, regex, novo) {
  return html.replace(regex, novo);
}

const LEGAIS = {
  duvidas: { view: "viewDuvidas", nome: "Dúvidas frequentes", titulo: "Entrega, pagamento e garantia: dúvidas | Bueno Goiânia", descricao: "Como comprar na Bueno, em Goiânia: Pix ou cartão em até 12x, entrega grátis em até 1 dia útil após o pagamento, garantia legal de 90 dias e 7 dias para desistir." },
  assistencia: { view: "viewAssistencia", nome: "Assistência técnica", titulo: "Conserto de celular e notebook em Goiânia | Bueno", descricao: "Troca de tela, bateria, conector de carga, conserto de notebook e formatação em Goiânia. Mande o modelo e o problema pelo WhatsApp e peça o orçamento." },
  privacidade: { view: "viewPrivacidade", nome: "Política de Privacidade", titulo: "Política de Privacidade | Bueno Assistência Técnica", descricao: "Como a Bueno Assistência Técnica usa e protege seus dados (LGPD): o que guardamos, por quanto tempo, quem recebe, cookies e como pedir seus direitos." },
  termos: { view: "viewTermos", nome: "Termos de Uso", titulo: "Termos de Uso | Bueno Assistência Técnica", descricao: "Compra pelo WhatsApp, Pix ou cartão em até 12x, entrega grátis em até 1 dia útil, 7 dias para desistir e garantia legal de 90 dias. Termos da Bueno." }
};

// Troca título, descrição e endereço canônico do modelo
function metas(html, { titulo, descricao, url }) {
  html = trocar(html, /<title>[\s\S]*?<\/title>/, `<title>${esc(titulo)}</title>`);
  html = trocar(html, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(descricao)}">`);
  html = trocar(html, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(titulo)}">`);
  html = trocar(html, /<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(descricao)}">`);
  html = trocar(html, /<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${esc(url)}">`);
  return trocar(html, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${esc(url)}">`);
}

// O modelo tem os textos de todas as páginas. Quem lê o HTML sem o visual (robôs de busca e de IA) via os Termos e a
// Privacidade inteiros em toda página: aqui ficam só as caixas vazias das outras, que o js/vitrine.js liga e desliga.
function soAPagina(html, viva) {
  return Object.values(LEGAIS).filter(L => L.view !== viva).reduce((h, L) =>
    h.replace(new RegExp(`(<section id="${L.view}"[^>]*>)[\\s\\S]*?</section>`), "$1</section>"), html);
}

function comDados(html, obj) {
  return html.replace("</head>", () => `  <script type="application/ld+json">${jsonSeguro(obj)}</script>\n</head>`);
}
function trilhaLD(passos) {
  return {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [{ nome: "Início", url: C.SITE + "/" }, ...passos].map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.nome, item: t.url }))
  };
}

// Serviços informados pelo dono em 19/12/2026 (sem preço, prazo nem garantia de conserto)
const servicosLD = () => ({
  "@context": "https://schema.org", "@type": "Service", name: "Conserto de celular e notebook em Goiânia", serviceType: "Assistência técnica",
  url: C.SITE + "/assistencia", provider: { "@type": "MobilePhoneStore", "@id": C.SITE + "/#loja", name: "Bueno | Assistência Técnica" },
  areaServed: { "@type": "City", name: "Goiânia" },
  hasOfferCatalog: {
    "@type": "OfferCatalog", name: "Consertos",
    itemListElement: ["Troca de tela", "Troca de bateria", "Conector de carga", "Conserto de notebook", "Formatação de computador"]
      .map(name => ({ "@type": "Offer", itemOffered: { "@type": "Service", name } }))
  }
});

// "Impressão digital" da lista que gerou a página: o navegador compara e só redesenha se algo mudou
async function marcarAssinatura(html) {
  try {
    const brutos = await produtosBrutos();
    return html.replace("<body ", `<body data-assinatura="${esc(C.assinaturaProdutos(brutos))}" `);
  } catch (e) { return html; }
}

async function paginaInicial(res) {
  let html = soAPagina(comDataDeHoje(lerModelo()));
  let ok = false;
  try {
    const todos = (await produtosAtivos()).map(K.preparar);
    const secoes = K.secoesIniciaisHTML(todos);
    if (secoes) html = html.replace('<div id="secoesInicio" class="space-y-10 sm:space-y-14"></div>', () => `<div id="secoesInicio" data-ssr="1" class="space-y-10 sm:space-y-14">${secoes}</div>`)
      .replace('<div id="palco"></div>', () => `<div id="palco" data-ssr="1">${K.palcoHTML(todos)}</div>`)
      .replace('<div id="mosaico"></div>', () => `<div id="mosaico">${K.mosaicoHTML()}</div>`);
    html = await marcarAssinatura(html);
    ok = true;
  } catch (e) {
    console.error("pagina inicial: falha ao ler o banco", e); // a página vai sem produtos e o navegador tenta de novo
  }
  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  if (ok) cacheCurto(res); else semCache(res);
  res.end(html);
}

function paginaLegal(res, id) {
  const L = LEGAIS[id];
  let html = metas(soAPagina(comDataDeHoje(lerModelo()), L.view), { titulo: L.titulo, descricao: L.descricao, url: C.SITE + "/" + id });
  html = html.replace('<main id="viewCatalogo" class="w-full flex-grow">', '<main id="viewCatalogo" class="hidden w-full flex-grow">');
  html = trocar(html, /<div id="tituloInicio"([^>]*)>\s*<h1([^>]*)>([\s\S]*?)<\/h1>/, '<div id="tituloInicio"$1>\n        <p$2>$3</p>');
  html = html.replace('class="hidden bt-redondo"', 'class="bt-redondo"');
  html = html.replace(`<section id="${L.view}" class="hidden `, `<section id="${L.view}" role="main" class="`);
  // Títulos das partes viram H2 (logo abaixo do H1)
  html = html.replace(new RegExp(`(<section id="${L.view}"[\\s\\S]*?</section>)`), parte => parte.replace(/<h3 class="text-lg font-bold text-\[#0052A5\]">([^<]*)<\/h3>/g, '<h2 class="text-lg font-bold text-[#0052A5]">$1</h2>'));
  // O título da seção vira o H1 desta página
  html = html.replace(new RegExp(`(<section id="${L.view}"[\\s\\S]*?)<h2 class="([^"]*)">([^<]*)</h2>`), "$1<h1 class=\"$2\">$3</h1>");
  // Perguntas (dentro de "abrir e fechar") também sobem um nível
  html = html.replace(/<h3 class="flex-1 text-base font-bold text-\[#0052A5\]">([^<]*)<\/h3>/g, '<h2 class="flex-1 text-base font-bold text-[#0052A5]">$1</h2>');
  html = html.replace("<body ", `<body data-pagina="${id}" `);
  html = comDados(html, trilhaLD([{ nome: L.nome, url: C.SITE + "/" + id }]));
  if (id === "assistencia") html = comDados(html, servicosLD());
  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  cacheCurto(res);
  res.end(html);
}

module.exports = async (req, res) => {
  const d = String(req.query.d || "");
  if (!d) return paginaInicial(res);
  if (LEGAIS[d]) return paginaLegal(res, d);
  const dep = C.DEPARTAMENTOS.find(d2 => d2.id === d);
  const marca = C.semAcento(String(req.query.m || "")).replace(/[^a-z0-9-]/g, "");
  let html = soAPagina(comDataDeHoje(lerModelo()));

  let existe = !!dep;
  let qtd = 0, grupos = null, lista = null;
  if (dep) {
    try {
      lista = (await produtosAtivos()).filter(p => C.noDepartamento(p, dep.id) && (!marca || p.marca === marca));
      qtd = lista.length;
      grupos = K.ordenar(K.agrupar(lista.map(K.preparar)), "destaques");
      if ((marca || dep.promocao) && !qtd) existe = false;
    } catch (e) {
      if (marca && !C.MARCAS_MENU.includes(marca)) existe = false;
    }
  }

  // "Baixou de preço" sem nenhum produto agora: leva para Celulares. É temporário (302), porque a página volta quando um preço cair.
  // Antes dava 404 e aparecia como erro no Search Console (29/12/2026).
  if (dep && dep.promocao && !existe) {
    res.statusCode = 302;
    res.setHeader("Location", "/celulares");
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=300");
    return res.end();
  }

  if (!existe) {
    res.statusCode = 404;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=300");
    html = trocar(html, /<title>[\s\S]*?<\/title>/, "<title>Página não encontrada | Bueno Assistência Técnica</title>");
    html = trocar(html, /<meta name="robots" content="[^"]*">/, '<meta name="robots" content="noindex">');
    html = trocar(html, /\s*<link rel="canonical" href="[^"]*">/, ""); // página que não existe não aponta para a inicial
    res.end(html);
    return;
  }

  const nomeMarca = marca ? C.nomeMarca(marca) : "";
  const h1 = C.tituloDepartamento(dep, nomeMarca);
  const nomeCurto = marca ? `${dep.nome} ${nomeMarca}` : dep.nome;
  const titulo = `${marca ? `${dep.nome} ${nomeMarca} em Goiânia` : dep.titulo} | Bueno Assistência Técnica`;
  // Modelos à venda (com preço e em estoque) para o texto do Google
  const disponiveis = grupos ? grupos.filter(g => !g.esgotado).length : 0;
  const termo = dep.termo ? dep.termo.charAt(0).toUpperCase() + dep.termo.slice(1) : "";
  // Smartwatches (dono, 22/12/2026): sem "barato"; o texto cita só as marcas que têm produto com preço
  const marcasVenda = dep.marcasComPreco && !marca && grupos ? C.marcasAVenda(lista.map(K.preparar)) : [];
  const assunto = marcasVenda.length ? C.juntarE(marcasVenda) : termo && !marca ? termo : nomeCurto;
  const esgotadoTexto = /^as /.test(dep.esgotados || "") ? "esgotadas" : "esgotados";
  const descricao = dep.promocao
    ? `Baixou de preço na Bueno: ${qtd === 1 ? "1 produto que baixou" : qtd ? `${qtd} produtos que baixaram` : "produtos que baixaram"} de preço, com o valor antigo riscado. Pix ou cartão em até 12x e entrega grátis em Goiânia e região.`
    : !disponiveis && qtd
      // Tudo esgotado: não promete preço nem valores (Google corta perto de 160 caracteres)
      ? `${h1}: no momento estão ${esgotadoTexto}. Toque em Avise-me e a gente te chama no WhatsApp quando chegar.`
      : `${assunto} em Goiânia${disponiveis ? `: ${disponiveis} ${disponiveis === 1 ? "opção" : "opções"} com fotos e preço` : ""}. Entrega grátis em até 1 dia útil após o pagamento e Pix ou cartão em até 12x.`;
  // Abertura conforme os produtos de agora: departamento todo esgotado ou, nos smartwatches, só as marcas com preço
  const intro = C.introDepartamento(dep, lista ? lista.map(K.preparar) : null, marca);
  const url = C.SITE + C.urlDepartamento(dep.id, marca);

  html = metas(html, { titulo, descricao, url });
  // Um só H1 por página: o do departamento (o título da página inicial vira texto comum e fica escondido)
  html = trocar(html, /<div id="tituloInicio" class="([^"]*)">\s*<h1([^>]*)>([\s\S]*?)<\/h1>/, '<div id="tituloInicio" class="hidden $1">\n        <p$2>$3</p>');
  html = trocar(html, /<h2 id="tituloResultados"([^>]*)>[\s\S]*?<\/h2>/, `<h1 id="tituloResultados"$1>${esc(h1)}</h1>`);
  html = html.replace('<div id="secoesInicio" class="space-y-10 sm:space-y-14">', '<div id="secoesInicio" class="hidden space-y-10 sm:space-y-14">');
  html = html.replace('class="hidden bt-redondo"', 'class="bt-redondo"');
  html = html.replace('<section id="secaoServicos" aria-labelledby="tituloServicos" class="', '<section id="secaoServicos" aria-labelledby="tituloServicos" class="hidden '); // serviços só na inicial
  html = html.replace(/(<nav id="barraCategorias"[^>]*>)<\/nav>/, (_, abre) => `${abre}${K.categoriasHTML(dep.id)}</nav>`);
  // Produtos já no HTML (o Google lê a lista sem precisar rodar o JavaScript)
  if (grupos && grupos.length) {
    html = html.replace(/<div id="vitrineGrid" class="([^"]*)"><\/div>/, (_, cls) => `<div id="vitrineGrid" data-ssr="1" class="${cls}">${grupos.map((g, i) => K.cardGrupo(g, i)).join("")}</div>`);
    html = html.replace('aria-live="polite"></span>', `aria-live="polite">${K.contagemTexto(grupos)}</span>`);
  }
  if (grupos) html = await marcarAssinatura(html);
  html = trocar(html, /<p id="introDepartamento" class="hidden ([^"]*)"><\/p>/, `<p id="introDepartamento" class="$1">${esc(intro)}</p>`);

  // Trilha de navegação para o Google
  const trilha = [{ nome: dep.nome, url: C.SITE + C.urlDepartamento(dep.id) }];
  if (marca) trilha.push({ nome: nomeMarca, url });
  html = comDados(html, trilhaLD(trilha));

  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  if (grupos) cacheCurto(res); else semCache(res); // sem grupos = banco falhou
  res.end(html);
};
