// Página dedicada de cada produto: /produto/<nome-do-produto>-<id>
// HTML completo gerado no servidor (bom para o Google) e guardado no CDN por alguns minutos.
const { C, partesDoSite, produtosAtivos, esc, jsonSeguro, moeda, cacheCurto, urlAbsoluta, SUPABASE_URL, SUPABASE_CHAVE_PUBLICA } = require("./_comum.js");
const K = require("../js/cartoes.js");

const WA_SVG = `<svg class="w-5 h-5 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>`;

// Foto principal: no celular ocupa quase a tela toda; no computador, metade da área de 6xl
const TAMANHOS_PRINCIPAL = "(min-width: 768px) 520px, 92vw";
function srcsetAttr(u, tamanhos) {
  const ss = C.srcsetFoto(u);
  return ss ? ` srcset="${esc(ss)}" sizes="${tamanhos}"` : "";
}

function precoGrande(v) {
  const [inteiro, centavos] = Number(v).toFixed(2).split(".");
  return `<span class="tabular-nums leading-none whitespace-nowrap"><span class="text-sm font-semibold">R$</span>&nbsp;<span class="text-4xl font-extrabold leading-none">${Number(inteiro).toLocaleString("pt-BR")}</span><span class="text-sm font-semibold">,${centavos}</span></span>`;
}

// Nome curto só no título do Google: o nome completo destes notebooks passa de 60 letras (na página não muda).
// Trocou o produto do id? Tire ou refaça a linha.
const TITULO_CURTO = {
  148: "ASUS Vivobook Go 15 N100 4GB", 149: "ASUS Vivobook Go 15 Celeron 8GB", 150: "ASUS Vivobook 15 8GB Linux",
  298: "ASUS Vivobook 15 8GB Windows", 152: "ASUS Vivobook 15 16GB Windows", 153: "ASUS Vivobook S14 Ultra 7 16GB"
};
function pagina({ titulo, descricao, canonica, imagem, fotoLocal, ldJson, corpo, status, dep }) {
  const srcsetPrincipal = C.srcsetFoto(fotoLocal);
  const { topo, rodape } = partesDoSite(dep);
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta name="theme-color" content="#0052A5">
  <meta name="geo.region" content="BR-GO">
  <meta name="geo.placename" content="Goiânia">
  <meta name="robots" content="${status === 404 ? "noindex" : "max-image-preview:large"}">
  <title>${esc(titulo)}</title>
  <meta name="description" content="${esc(descricao)}">
  ${canonica ? `<link rel="canonical" href="${esc(canonica)}">` : ""}
  <meta property="og:type" content="product">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:title" content="${esc(titulo)}">
  <meta property="og:description" content="${esc(descricao)}">
  ${canonica ? `<meta property="og:url" content="${esc(canonica)}">` : ""}
  <meta property="og:image" content="${esc(imagem || C.SITE + "/imagens/marca/logo.png?v=2")}">
  <link rel="icon" href="/favicon.ico?v=2" sizes="48x48">
  <link rel="icon" type="image/svg+xml" href="/imagens/marca/icone.svg">
  <link rel="icon" type="image/png" sizes="192x192" href="/imagens/marca/icone-192.png?v=2">
  <link rel="apple-touch-icon" href="/imagens/marca/icone-180.png?v=2">
  <link rel="stylesheet" href="/css/estilos.css?v=07cae07b">
  <link rel="preload" href="/fontes/inter-pt.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fontes/unbounded-800.woff2" as="font" type="font/woff2" crossorigin>
  <script src="/js/min/rastreamento.js?v=c00bff60" defer></script>
  ${fotoLocal ? `<link rel="preload" as="image" href="${esc(fotoLocal)}"${srcsetPrincipal ? ` imagesrcset="${esc(srcsetPrincipal)}" imagesizes="${TAMANHOS_PRINCIPAL}"` : ""} fetchpriority="high" referrerpolicy="no-referrer">` : ""}
  ${(ldJson || []).map(o => `<script type="application/ld+json">${jsonSeguro(o)}</script>`).join("\n  ")}
  <style>
    html { -webkit-text-size-adjust: 100%; }
    body { font-family: 'Inter', sans-serif; background-color: #F7F9FC; }
    input, select, textarea { font-size: 16px; }
    .topo-seguro { padding-top: env(safe-area-inset-top); padding-left: env(safe-area-inset-left); padding-right: env(safe-area-inset-right); }
    .flutuante-seguro { bottom: calc(1.25rem + env(safe-area-inset-bottom) + var(--aviso-altura, 0px)); right: calc(1.25rem + env(safe-area-inset-right)); }
    .rodape-seguro { padding-bottom: calc(5.5rem + env(safe-area-inset-bottom)); }
    .barra-seguro { padding-bottom: calc(0.5rem + env(safe-area-inset-bottom)); }
    /* Enquanto o aviso de cookies está aberto, a barra "Pedir" sobe e fica acima dele (não some no celular) */
    div.barra-seguro { bottom: var(--aviso-altura, 0px); }
    /* Na página de produto, no celular, a barra fixa já tem o botão do WhatsApp */
    @media (max-width: 639px) { .flutuante-seguro { display: none; } }
    [data-esmaecer].tem-mais { -webkit-mask-image: linear-gradient(to right, #000 85%, transparent); mask-image: linear-gradient(to right, #000 85%, transparent); }
    @media (min-width: 640px) { .rodape-seguro { padding-bottom: calc(1rem + env(safe-area-inset-bottom)); } }
    .aviso-seguro { padding-bottom: calc(0.75rem + env(safe-area-inset-bottom)); }
    /* Véu forte até a pessoa aceitar ou recusar os cookies (dono, 24/12/2026): cobre a página, segura o toque e a rolagem */
    #velaCookies { position: fixed; inset: 0; z-index: 55; background: rgba(10, 46, 92, .86); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); }
    @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; scroll-behavior: auto !important; } }
    :focus-visible { outline: 3px solid #0A2E5C; outline-offset: 2px; box-shadow: 0 0 0 5px #fff; }
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
    .linha-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  </style>
</head>
<body class="min-h-screen flex flex-col text-slate-800 antialiased">
${topo}
  <main class="w-full flex-grow">
${corpo}
  </main>
${rodape}
  <script src="/js/min/catalogo.js?v=a520a60c"></script>
  <script src="/js/min/cartoes.js?v=2f3a7311"></script>
  <script src="/js/min/pagina-produto.js?v=b23e5db2"></script>
</body>
</html>`;
}

// "Baixou de preço" só entra na lista quando há produto em promoção
function naoEncontrado(res, todos = []) {
  const deps = C.DEPARTAMENTOS.filter(d => !d.promocao || todos.some(p => C.emPromocao(p)));
  res.statusCode = 404;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=120");
  res.end(pagina({
    titulo: "Produto não encontrado | Bueno Assistência Técnica",
    descricao: "Este produto não está mais na vitrine.",
    status: 404,
    corpo: `<div class="max-w-3xl mx-auto px-4 py-12 text-center">
      <h1 class="text-2xl font-extrabold mb-2 text-[#0052A5]">Produto não encontrado</h1>
      <p class="text-slate-500 mb-6">Ele pode ter saído da vitrine. Veja os departamentos ou chame no WhatsApp que a gente procura para você.</p>
      <div class="flex flex-wrap justify-center gap-2">
        ${deps.map(d => `<a href="${C.urlDepartamento(d.id)}" class="inline-flex items-center min-h-[44px] px-4 rounded-full border border-slate-300 bg-white text-[#0A2E5C] font-semibold hover:border-[#0052A5]">${esc(d.nome)}</a>`).join("")}
      </div></div>`
  }));
}

function acessorioDep(p) { return p.dep === "acessorios"; }

module.exports = async (req, res) => {
  const slug = String(req.query.slug || "");
  const id = C.idDoSlug(slug);
  if (!id) return naoEncontrado(res);

  let todos;
  try { todos = await produtosAtivos(); }
  catch (e) {
    console.error("produto: falha ao ler o banco", e);
    res.statusCode = 503;
    res.setHeader("Retry-After", "60");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    return res.end("Vitrine temporariamente indisponível. Tente de novo em instantes ou chame no WhatsApp (62) 98470-2051.");
  }
  const p = todos.find(x => x.id === id);
  if (!p) return naoEncontrado(res, todos);
  const loja = K.situacaoLoja();

  const ficha = req.query.ficha === "1";
  // Endereço antigo ou com nome diferente: redireciona para o endereço certo (301)
  const certo = C.slugProduto(p);
  if (slug !== certo) {
    res.statusCode = 301;
    res.setHeader("Location", `/produto/${certo}${ficha ? "/ficha" : ""}`);
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=300");
    return res.end();
  }

  const dep = C.DEPARTAMENTOS.find(d => d.id === p.dep);
  const nomeMarca = C.nomeMarca(p.marca);
  const url = C.SITE + C.urlProduto(p);
  const esgotado = p.em_estoque === false || !p.preco; // sem preço = "Esgotado" até a lista nova
  const disponivel = !esgotado;
  const fotos = K.fotosProduto(p);
  const principal = fotos[0] || p.foto;
  const parcelas = !acessorioDep(p) && p.preco ? C.parcelamento(p.preco) : null;
  // Dono (21/12/2026): a página de produto não indica produtos esgotados (nem em "Veja também", nem nas versões).
  const vende = x => x.em_estoque !== false && !!x.preco;
  const variantes = todos.filter(x => x.dep === p.dep && C.semAcento(x.modelo) === C.semAcento(p.modelo) && (x.id === p.id || vende(x)))
    .sort((a, b) => (a.preco === null) - (b.preco === null) || (a.preco || 0) - (b.preco || 0));
  const caracteristicas = String(p.info || "").split("•").map(t => t.trim()).filter(Boolean);
  // Esgotado não tem preço: a referência para "Veja também" é o preço da versão à venda do mesmo modelo (ou o do próprio produto).
  const precoRef = p.preco || ((variantes.find(x => x.preco) || {}).preco || null);
  const relacionados = todos.filter(x => x.dep === p.dep && vende(x) && C.semAcento(x.modelo) !== C.semAcento(p.modelo))
    .map(x => ({ x, pontos: (x.marca === p.marca ? 0 : 1) * 100000 + (precoRef && x.preco ? Math.abs(x.preco - precoRef) : 50000) }))
    .sort((a, b) => a.pontos - b.pontos).slice(0, 4).map(o => o.x);

  const precoTexto = p.preco ? moeda(p.preco) : "valor a confirmar";
  const acessorio = p.dep === "acessorios";
  // Regra do dono (19/12/2026): não prometer produto "novo" nem "lacrado" (a condição é confirmada no WhatsApp).
  // Só o iPhone CPO mostra a condição: recondicionado certificado.
  const cpo = C.ehCPO(p);
  const promocao = C.emPromocao(p);
  const precoAntes = promocao ? moeda(p.preco_anterior) : "";
  // Preço antes da cidade e sem ",00": o Google corta perto de 60 letras
  const titulo = `${p.preco ? `${TITULO_CURTO[p.id] || p.nome} por ${precoTexto.replace(/,00$/, "")}` : p.nome} em Goiânia | Bueno`;
  // Curta (o Google corta perto de 160 caracteres) e sem dar a entender que o cartão custa o mesmo que o Pix
  // Com preço e sem promoção: tela, bateria e câmera (o que diferencia um modelo do outro), só o que couber
  const destaques = caracteristicas.filter(t => /^(Tela|Bateria|Câmera) /.test(t)).map(t => t.charAt(0).toLowerCase() + t.slice(1));
  const comDestaques = n => `${p.nome} em Goiânia por ${precoTexto} no Pix: ${C.juntarE(destaques.slice(0, n))}. Entrega grátis em até 1 dia útil após o pagamento.`;
  const quantos = p.preco && !promocao && !cpo ? [3, 2, 1].find(n => destaques.length >= n && comDestaques(n).length <= 160) : 0;
  const nomeDesc = p.nome + (cpo ? " (recondicionado certificado)" : "");
  const comPreco = `${nomeDesc} em Goiânia${promocao ? `: baixou de ${precoAntes} para ${precoTexto}` : ` por ${precoTexto}`} no Pix. Entrega grátis em até 1 dia útil após o pagamento.`;
  const comCartao = `${comPreco} Cartão em até ${C.MAX_PARCELAS}x com acréscimo.`;
  // Esgotado não promete entrega: convida para o Avise-me, como nos departamentos esgotados
  const descricao = quantos ? comDestaques(quantos)
    : p.preco ? (comCartao.length <= 160 ? comCartao : comPreco)
    : `${nomeDesc} em Goiânia: ${esgotado ? "esgotado no momento. Toque em Avise-me e a gente te chama no WhatsApp quando chegar." : `consulte o valor. Entrega grátis em até 1 dia útil após o pagamento. Pix ou cartão em até ${C.MAX_PARCELAS}x.`}`;

  const trilha = [{ nome: "Início", url: C.SITE + "/" }, { nome: dep.nome, url: C.SITE + C.urlDepartamento(dep.id) }];
  if (dep.id === "celulares") trilha.push({ nome: nomeMarca, url: C.SITE + C.urlDepartamento(dep.id, p.marca) });
  trilha.push({ nome: p.nome, url });

  const produtoLD = {
    "@context": "https://schema.org", "@type": "Product",
    name: p.nome, sku: String(p.id), image: fotos.length ? fotos.map(urlAbsoluta) : undefined,
    description: `${p.nome}${caracteristicas.length ? " — " + caracteristicas.join(", ") : ""}.${cpo ? " iPhone CPO, recondicionado certificado." : ""}`,
    brand: { "@type": "Brand", name: nomeMarca }, category: dep.nome,
    offers: p.preco ? {
      "@type": "Offer", url, priceCurrency: "BRL", price: Number(p.preco).toFixed(2),
      itemCondition: cpo ? "https://schema.org/RefurbishedCondition" : undefined, // sem promessa de "novo" (dono, 19/12/2026)
      availability: p.em_estoque === false ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
      priceValidUntil: new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10),
      areaServed: [{ "@type": "City", name: "Goiânia" }, ...C.BAIRROS.map(b => ({ "@type": "Place", name: b + ", Goiânia - GO" }))],
      seller: { "@type": "MobilePhoneStore", "@id": C.SITE + "/#loja", name: "Bueno | Assistência Técnica" }
    } : undefined
  };
  const trilhaLD = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: trilha.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.nome, item: t.url }))
  };

  const wa = C.linkWhatsApp(p);
  const falta = C.juntarE(C.faltaInformar(p));
  const g = K.giroDe(p);
  const corpo = `
    <div class="max-w-6xl mx-auto px-3 sm:px-4 py-6 space-y-6">

      <article class="bg-white rounded-3xl shadow-sm p-4 sm:p-8 grid md:grid-cols-2 gap-6">
        <div>
          <div class="${esgotado ? "bg-slate-200" : "vitrine-foto"} relative rounded-3xl aspect-square isolate">
            ${g
              ? `<div data-giro="360" class="giro ${esgotado ? "giro-cinza" : ""}" tabindex="0" role="group" aria-label="${esc(p.nome)} em 360°: arraste ou use as setas para girar">${K.aparelho3D(g, p.nome, 'fetchpriority="high"')}</div>
            <img id="fotoPrincipal" src="${esc(principal || "")}"${srcsetAttr(principal, TAMANHOS_PRINCIPAL)} alt="${esc(p.nome)}" width="600" height="600" loading="lazy" decoding="async" referrerpolicy="no-referrer"
              class="hidden w-full h-full object-contain p-6 ${esgotado ? "grayscale opacity-60" : ""}">`
              : `<div data-giro="inclina" class="giro giro-foto"><img data-gira draggable="false" id="fotoPrincipal" src="${esc(principal || "")}"${srcsetAttr(principal, TAMANHOS_PRINCIPAL)} alt="${esc(p.nome)}" width="600" height="600" fetchpriority="high" decoding="async" referrerpolicy="no-referrer"
              class="w-full h-full object-contain p-6 ${esgotado ? "grayscale opacity-60" : ""}"></div>`}
            ${K.ilustrativa(p) ? `<span class="absolute bottom-2 right-2 bg-white text-slate-800 text-[11px] font-semibold px-2 py-0.5 rounded">Imagem ilustrativa</span>` : ""}
            ${esgotado ? `<span class="absolute top-3 left-3 bg-slate-700 text-white text-xs font-extrabold px-2 py-1 rounded">Esgotado</span>` : ""}
          </div>
          ${g ? `<div class="mt-3 flex justify-center gap-2"><button type="button" data-frente class="bt bt-azul min-h-[44px] text-sm">Ver frente</button><button type="button" data-verso class="bt bt-azul min-h-[44px] text-sm">Ver verso</button></div>` : ""}
          ${fotos.length > 1 || g ? `<ul class="mt-3 flex gap-2 overflow-x-auto no-scrollbar" aria-label="Mais fotos">${g ? `<li class="shrink-0"><button type="button" data-360 aria-label="Girar em 360 graus" class="w-16 h-16 sm:w-20 sm:h-20 rounded-md border-2 border-[#0052A5] bg-white text-sm font-extrabold text-[#0A2E5C] cursor-pointer">360°</button></li>` : ""}${fotos.map((u, i) => `<li class="shrink-0"><button type="button" data-foto="${esc(u)}" data-srcset="${esc(C.srcsetFoto(u))}" aria-label="Foto ${i + 1} de ${fotos.length}" ${i === 0 && !g ? 'aria-current="true"' : ""}
              class="w-16 h-16 sm:w-20 sm:h-20 rounded-md border-2 ${i === 0 && !g ? "border-[#0052A5]" : "border-slate-200"} bg-white p-1 cursor-pointer hover:border-[#0052A5]"><img src="${esc(C.foto400(u))}" alt="" width="80" height="80" loading="lazy" decoding="async" referrerpolicy="no-referrer" class="w-full h-full object-contain"></button></li>`).join("")}</ul>` : ""}
        </div>
        <div class="flex flex-col gap-3">
          <a href="${esc(C.urlDepartamento(dep.id, dep.id === "celulares" ? p.marca : ""))}" class="inline-flex items-center min-h-[44px] min-w-[44px] text-xs font-bold uppercase tracking-wide text-[#0052A5] hover:underline w-fit">${esc(nomeMarca)}</a>
          <h1 class="text-2xl sm:text-3xl font-extrabold leading-tight text-[#0052A5]">${esc(p.nome)}</h1>
          ${cpo ? `<span class="w-fit bg-[#0A2E5C] text-white text-xs font-extrabold px-2 py-1 rounded">Recondicionado certificado (CPO)</span>` : ""}
          ${p.mais_vendido && !esgotado ? `<span class="w-fit bg-[#F7943D] text-[#0A2E5C] text-xs font-extrabold px-2 py-1 rounded">${K.icone("fogo")} Mais procurado</span>` : ""}

          <div class="border-y border-slate-200 py-3">
            ${promocao ? `<p class="flex flex-wrap items-center gap-2 mb-1"><span class="bg-[#0052A5] text-white text-xs font-extrabold px-2 py-1 rounded">Baixou de preço</span><span class="text-sm text-slate-500">De <s>${esc(precoAntes)}</s> por</span></p>` : ""}
            ${esgotado ? `<p class="text-2xl font-extrabold text-slate-800">Esgotado</p>`
              : p.preco ? `${precoGrande(p.preco)} <span class="text-sm font-bold text-slate-800">${acessorio ? "" : "no Pix"}</span><p class="text-sm text-slate-800 mt-1">${acessorio ? "Preço fixo." : parcelas
                  ? `<span class="ico-linha">${K.icone("cartao")}</span> <strong>${parcelas.n}x de ${esc(moeda(parcelas.parcela))}</strong> · total ${esc(moeda(parcelas.total))} (acréscimo de ${String(parcelas.taxa).replace(".", ",")}% da maquininha)`
                  : `Pix ou cartão em até ${C.MAX_PARCELAS}x, com os juros da maquininha (valor da parcela e total informados antes de fechar).`}</p>
                <p class="text-xs text-slate-500 mt-1" data-hoje>${esc(K.precoDoDiaTexto(loja))}</p>`
              : `<p class="text-2xl font-extrabold text-slate-800">Esgotado</p>`}
            <p class="mt-2 text-sm font-bold ${esgotado ? "text-slate-500" : disponivel ? "text-[#007600]" : "text-[#9a4a00]"}">${esgotado ? "Sem estoque" : disponivel ? `${K.icone("check")} Disponível` : `${K.icone("relogio")} Estoque a confirmar`}</p>
            ${disponivel && falta ? `<p class="text-sm text-slate-800 mt-1">${esc(falta.charAt(0).toUpperCase() + falta.slice(1))}: consulte no WhatsApp</p>` : ""}
          </div>

          ${variantes.length > 1 ? `<div>
            <h2 class="text-sm font-bold mb-2 text-[#0052A5]">Escolha a versão</h2>
            <ul class="flex flex-wrap gap-2">${variantes.map(v => {
              const atual = v.id === p.id;
              return `<li><a href="${esc(C.urlProduto(v))}" ${atual ? 'aria-current="page"' : ""} class="flex flex-col justify-center min-h-[52px] px-3 py-1.5 rounded-lg border-2 text-sm ${atual ? "border-[#0052A5] bg-[#e8f0fa]" : "border-slate-300 hover:border-[#0052A5]"}">
                <span class="font-semibold">${esc(v.variacao || v.nome)}</span><span class="text-xs text-slate-800">${v.em_estoque !== false && v.preco ? moeda(v.preco) : "Esgotado"}</span></a></li>`;
            }).join("")}</ul>
          </div>` : ""}

          <a id="botaoPedir" href="${esc(esgotado ? C.linkAviseMe(p) : wa)}" data-pid="${p.id}" data-nome="${esc(p.nome)}" target="_blank" rel="noopener noreferrer"
            class="flex items-center justify-center gap-2 min-h-[56px] rounded-full ${esgotado ? "bg-white text-slate-800 border-2 border-slate-500" : "bg-[#F7943D] hover:bg-[#E07B22] text-[#0A2E5C] shadow-lg hover:-translate-y-0.5 motion-reduce:transform-none transition"} text-base font-extrabold">${WA_SVG} ${esgotado ? "Avise-me quando chegar" : "Pedir no WhatsApp"}</a>

          <ul class="selos">
            <li><span class="ico">${K.icone("entrega")}</span>Entrega grátis em 1 dia útil*</li>
            <li><span class="ico">${K.icone("cartao")}</span>Pix ou ${C.MAX_PARCELAS}x com juros</li>
            <li><span class="ico">${K.icone("escudo")}</span>Garantia 90 dias</li>
            <li><span class="ico">${K.icone("voltar")}</span>7 dias p/ desistir</li>
          </ul>
          <p class="text-[11px] text-slate-500 text-center">*Após o pagamento, em Goiânia e região.</p>
          <a href="${esc(C.urlProduto(p))}/ficha" class="bt bg-[#e8f0fa] text-[#0A2E5C] border-2 border-[#0052A5]">${K.icone("ficha")} Ficha técnica e garantia ${K.icone("direita")}</a>
        </div>
      </article>

      ${relacionados.length ? `<section class="bg-white rounded-3xl shadow-sm p-4 sm:p-8">
        <h2 class="text-lg font-extrabold mb-3 text-[#0052A5]">Veja também</h2>
        <ul class="grid grid-cols-2 md:grid-cols-4 gap-3">${relacionados.map(r => `<li><a href="${esc(C.urlProduto(r))}" class="group flex flex-col gap-1.5">
          <span class="vitrine-foto relative block aspect-square rounded-2xl isolate overflow-hidden"><img src="${esc(K.lados(r)[0] || "")}"${srcsetAttr(K.lados(r)[0], "(min-width: 768px) 260px, 46vw")} alt="${esc(r.nome)}" width="300" height="300" loading="lazy" decoding="async" referrerpolicy="no-referrer" class="absolute inset-0 w-full h-full object-contain p-3">${K.avisoIlustrativa(r)}</span>
          <span class="linha-2 h-10 text-sm font-semibold leading-5 group-hover:text-[#0052A5] group-hover:underline">${esc(r.nome)}</span>
          <span class="text-sm font-bold">${r.preco ? moeda(r.preco) : "Esgotado"}</span></a></li>`).join("")}</ul>
      </section>` : ""}
    </div>

    <!-- Celular: barra fixa no rodapé com preço e botão (zona do polegar) -->
    <div class="sm:hidden fixed inset-x-0 bottom-0 z-40 bg-white border-t border-slate-200 shadow-[0_-4px_12px_rgba(0,0,0,.08)] px-3 pt-2 barra-seguro">
      <div class="flex items-center gap-3">
        <div class="min-w-0 flex-1 leading-tight">
          <span class="block text-xs text-slate-500 truncate">${esc(p.nome)}</span>
          <span class="block text-lg font-extrabold">${!esgotado && p.preco ? esc(precoTexto) : "Esgotado"}</span>
        </div>
        <a href="${esc(esgotado ? C.linkAviseMe(p) : wa)}" data-pid="${p.id}" data-nome="${esc(p.nome)}" target="_blank" rel="noopener noreferrer"
          class="shrink-0 inline-flex items-center gap-1.5 min-h-[48px] px-5 rounded-full ${esgotado ? "bg-white text-[#0052A5] border-2 border-[#0052A5]" : "bg-[#F7943D] text-[#0A2E5C] ring-1 ring-inset ring-[#E07B22]"} text-sm font-extrabold">${WA_SVG} ${esgotado ? "Avise-me" : "Pedir"}</a>
      </div>
    </div>`;

  // Crédito das fotos tiradas do site oficial do fabricante (arquivos imagens/palco/<id>o-*.webp).
  // Quando só um lado é do fabricante, o crédito diz qual
  const frenteOficial = /\/palco\/(\d+)o-a\.webp/.exec(p.foto_frente || "");
  const versoOficial = /\/palco\/(\d+)oc?-b\.webp/.exec(p.foto_verso || "");
  const oficial = frenteOficial || versoOficial;
  const CREDITOS = {
    Xiaomi: [1, 2, 3, 4, 6, 8, 12, 13, 14, 16, 17, 18, 20, 21, 25, 29, 30, 32, 33, 35, 38, 39, 40, 43, 45, 47, 96, 190, 194, 195],
    realme: [55, 59, 61, 62, 63, 64, 65, 66, 69, 70, 76, 79, 80, 81], Samsung: [90, 93, 94, 160, 162, 167, 299, 300],
    Honor: [97, 98], Motorola: [92, 172], Apple: [270, 271, 291, 302], "Infinix (via GSMArena e Notebookcheck)": [100, 101, 103, 104],
    "Oukitel (via GSMArena)": [199], "Tecno (via GSMArena)": [206]
  };
  const creditoFoto = oficial ? Object.keys(CREDITOS).find(m => CREDITOS[m].includes(Number(oficial[1]))) || "" : "";
  const ladoCreditado = !frenteOficial ? "Foto do verso" : /\/palco\/\d+[mn]c?-b\.webp/.test(p.foto_verso || "") ? "Foto da frente" : "Imagens do aparelho";
  // Fotos refeitas a partir de imagem com a marca do GSMArena: a origem continua citada
  const refeitaDe = /\/palco\/(\d+)[mno]c-b\.webp/.exec(p.foto_verso || "");
  const viaGsmarena = refeitaDe && [58, 87, 161, 176, 222].includes(Number(refeitaDe[1]));
  const corpoFicha = `
    <div class="max-w-3xl mx-auto px-3 sm:px-4 py-6 space-y-5">
      <h1 class="titulo text-xl sm:text-3xl font-extrabold text-[#0052A5]">${esc(p.nome)}: ficha técnica e garantia</h1>
      <section class="bg-white rounded-3xl shadow-sm p-4 sm:p-8">
          <h2 class="text-lg font-extrabold mb-3 text-[#0052A5]">Características</h2>
          <dl class="divide-y divide-slate-100 text-sm">
            <div class="flex justify-between gap-4 py-2"><dt class="text-slate-500">Marca</dt><dd class="font-semibold text-right">${esc(nomeMarca)}</dd></div>
            <div class="flex justify-between gap-4 py-2"><dt class="text-slate-500">Categoria</dt><dd class="font-semibold text-right">${esc(dep.nome)}</dd></div>
            ${p.variacao ? `<div class="flex justify-between gap-4 py-2"><dt class="text-slate-500">Versão</dt><dd class="font-semibold text-right">${esc(p.variacao)}</dd></div>` : ""}
            ${cpo ? `<div class="flex justify-between gap-4 py-2"><dt class="text-slate-500">Condição</dt><dd class="font-semibold text-right">CPO, recondicionado certificado</dd></div>` : ""}
          </dl>
          ${caracteristicas.length ? `<ul class="mt-3 flex flex-wrap gap-2">${caracteristicas.map(c => `<li class="bg-slate-100 rounded-full px-3 py-1 text-xs font-semibold">${esc(c)}</li>`).join("")}</ul>` : ""}
        </section>
      <section class="bg-white rounded-3xl shadow-sm p-4 sm:p-8">
          <h2 class="text-lg font-extrabold mb-3 text-[#0052A5]">Como comprar</h2>
          <ol class="space-y-2 text-sm list-decimal pl-5">
            ${esgotado ? `<li>Toque em <strong>Avise-me quando chegar</strong>: a mensagem já vai com o produto.</li>
            <li>Quando chegar, a gente te chama no WhatsApp com o <strong>valor do dia</strong> e combina a entrega.</li>` : `<li>Toque em <strong>Pedir no WhatsApp</strong>: a mensagem já vai com o produto.</li>
            <li>${acessorio ? "A gente confirma o <strong>modelo do seu celular</strong> e a disponibilidade." : "A gente confirma a <strong>disponibilidade</strong> e combina a entrega."}</li>`}
            <li>Pagamento por <strong>Pix</strong> ou <strong>cartão parcelado</strong> em até ${C.MAX_PARCELAS}x (com os juros da maquininha).</li>
            <li>Entrega em <strong>Goiânia e região</strong> em até <strong>1 dia útil após a confirmação do pagamento</strong>, sem taxa de entrega (não temos retirada no local).</li>
          </ol>
          <p class="text-xs text-slate-500 mt-3"><strong>Garantia:</strong> 90 dias de garantia legal contra defeitos. Você pode desistir em até 7 dias após receber. Veja os <a href="/termos" class="underline">Termos de Uso</a>.</p>
        </section>
      <section class="bg-white rounded-3xl shadow-sm p-4 sm:p-8">
        <h2 class="text-lg font-extrabold mb-3 text-[#0052A5]">${esc(p.nome)} em Goiânia</h2>
        <p class="text-sm text-slate-800 leading-relaxed">${esgotado
          ? `O <strong>${esc(p.nome)}</strong> está esgotado no momento. Toque em Avise-me para saber quando chegar.`
          : `O <strong>${esc(p.nome)}</strong> custa <strong>${esc(precoTexto)}</strong> ${loja.semAtualizacao ? `no preço de ${loja.diaPreco}` : "hoje"}${acessorio ? " (preço fixo)" : ""} no Pix. No cartão, em até ${C.MAX_PARCELAS}x, há o acréscimo da maquininha${parcelas ? ": a parcela e o total estão na página do produto" : ""}. A Bueno entrega grátis em Goiânia e região em até 1 dia útil após o pagamento.`}${cpo ? " É um iPhone CPO, recondicionado certificado." : ""}</p>
        <h3 class="text-base font-extrabold mt-5 mb-2">Perguntas frequentes</h3>
        <dl class="space-y-3 text-sm">
          ${cpo ? `          <div><dt class="font-semibold">O ${esc(p.nome)} é novo?</dt><dd class="text-slate-800">Não. É um iPhone CPO, original Apple, recondicionado e certificado. A condição de cada aparelho é confirmada no WhatsApp antes do pagamento.</dd></div>` : ""}
          <div><dt class="font-semibold">Vocês entregam no Setor Bueno, Setor Marista e Jardim Goiás?</dt><dd class="text-slate-800">Sim. Entregamos nesses e em outros bairros de Goiânia, como ${esc(C.juntarE(C.BAIRROS.filter(b => !["Setor Bueno", "Setor Marista", "Jardim Goiás"].includes(b))))}, além dos demais bairros de Goiânia e região.</dd></div>
          <div><dt class="font-semibold">Quais as formas de pagamento?</dt><dd class="text-slate-800">Pix ou cartão de crédito em até ${C.MAX_PARCELAS}x, com os juros da maquininha. O valor de cada parcela e o total são informados antes de fechar.</dd></div>
          <div><dt class="font-semibold">Quando o aparelho é entregue?</dt><dd class="text-slate-800">Em até 1 dia útil após a confirmação do pagamento, sem taxa de entrega. O endereço e o horário você combina pelo WhatsApp.</dd></div>
          <div><dt class="font-semibold">O aparelho tem garantia?</dt><dd class="text-slate-800">Sim: 90 dias de garantia legal contra defeitos, prevista no Código de Defesa do Consumidor. Se aparecer um defeito nesse prazo, é só chamar no WhatsApp.</dd></div>
          <div><dt class="font-semibold">Posso desistir da compra?</dt><dd class="text-slate-800">Sim. Você pode desistir em até 7 dias depois de receber o produto, como garante o Código de Defesa do Consumidor. É só chamar no WhatsApp.</dd></div>
          ${acessorio ? "" : `          <div><dt class="font-semibold">Por que o preço pode mudar?</dt><dd class="text-slate-800">Os aparelhos acompanham a cotação do dólar, então a nossa tabela pode ser atualizada de um dia para o outro. Vale o preço mostrado no site no dia do seu pedido.</dd></div>`}
        </dl>
      </section>
      <section class="bg-white rounded-3xl shadow-sm p-4 sm:p-8 space-y-3">
        <p class="rounded-lg border border-slate-200 p-3 text-sm text-slate-800"><strong>Evite golpes:</strong> os nossos canais são o WhatsApp (62) 98470-2051 e o Instagram @bueno.assistenciatecnica. Confira antes de pagar.</p>
        ${creditoFoto ? `<p class="mt-3 text-xs text-slate-500">${ladoCreditado}: divulgação ${esc(creditoFoto)}.</p>` : ""}
        ${K.refeita(p) ? `<p class="mt-3 text-xs text-slate-500">Imagem ilustrativa: parte da foto foi completada digitalmente.${viaGsmarena ? " Imagem de origem: divulgação do fabricante, via GSMArena." : ""} Tire dúvidas pelo WhatsApp.</p>` : ""}
        <div class="flex flex-wrap gap-x-4"><a href="https://maps.app.goo.gl/jAVfUB8HrH359zQ89" target="_blank" rel="noopener noreferrer" class="inline-flex items-center min-h-[44px] font-semibold text-[#0052A5] underline">${K.icone("estrela")}&nbsp;Veja nossas avaliações no Google</a><a href="https://www.instagram.com/bueno.assistenciatecnica" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 min-h-[44px] font-semibold text-[#0052A5] underline"><svg class="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"/></svg>Instagram</a></div>
        <a href="${esc(esgotado ? C.linkAviseMe(p) : wa)}" data-pid="${p.id}" data-nome="${esc(p.nome)}" target="_blank" rel="noopener noreferrer" class="bt bt-laranja w-full">${WA_SVG} ${esgotado ? "Avise-me quando chegar" : "Pedir no WhatsApp"}</a>
        <a href="${esc(C.urlProduto(p))}" class="bt bg-[#e8f0fa] text-[#0A2E5C] w-full">${K.icone("esquerda")} Voltar ao produto</a>
      </section>
    </div>`;
  if (ficha) {
    const fichaLD = { ...trilhaLD, itemListElement: [...trilhaLD.itemListElement, { "@type": "ListItem", position: trilha.length + 1, name: "Ficha técnica", item: url + "/ficha" }] };
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    cacheCurto(res);
    return res.end(pagina({ titulo: `Ficha técnica: ${p.nome} | Bueno`, descricao: `Características, pagamento, entrega e garantia do ${p.nome} na Bueno Assistência Técnica, em Goiânia.`, canonica: url + "/ficha", imagem: urlAbsoluta(p.foto), ldJson: [fichaLD], corpo: corpoFicha, dep: dep.id }));
  }

  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  cacheCurto(res);
  res.end(pagina({ titulo, descricao, canonica: url, imagem: urlAbsoluta(principal), fotoLocal: g ? g[0] : principal, ldJson: produtoLD.offers ? [produtoLD, trilhaLD] : [trilhaLD], corpo, dep: dep.id }));
};
