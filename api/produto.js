// Página dedicada de cada produto: /produto/<nome-do-produto>-<id>
// HTML completo gerado no servidor (bom para o Google) e guardado no CDN por alguns minutos.
const { C, partesDoSite, produtosAtivos, esc, jsonSeguro, moeda, cacheCurto, urlAbsoluta, SUPABASE_URL, SUPABASE_CHAVE_PUBLICA } = require("./_comum.js");
const K = require("../js/cartoes.js");

const WA_SVG = `<svg class="w-5 h-5 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824zm-3.423-14.416c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm.029 18.88c-1.161 0-2.305-.292-3.318-.844l-3.677.964.984-3.595c-.607-1.052-.927-2.246-.926-3.468.001-3.825 3.113-6.937 6.937-6.937 1.856.001 3.598.723 4.907 2.034 1.31 1.311 2.031 3.054 2.03 4.908-.001 3.825-3.113 6.938-6.937 6.938z"/></svg>`;

function precoGrande(v) {
  const [inteiro, centavos] = Number(v).toFixed(2).split(".");
  return `<span class="inline-flex items-start leading-none"><span class="text-sm font-semibold mt-1.5 mr-0.5">R$</span><span class="text-4xl font-extrabold">${Number(inteiro).toLocaleString("pt-BR")}</span><span class="text-sm font-semibold mt-1.5">,${centavos}</span></span>`;
}

function pagina({ titulo, descricao, canonica, imagem, ldJson, corpo, status, dep }) {
  const { topo, rodape } = partesDoSite(dep);
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta name="theme-color" content="#ffaa5a">
  <meta name="geo.region" content="BR-GO">
  <meta name="geo.placename" content="Goiânia">
  ${status === 404 ? '<meta name="robots" content="noindex">' : ""}
  <title>${esc(titulo)}</title>
  <meta name="description" content="${esc(descricao)}">
  ${canonica ? `<link rel="canonical" href="${esc(canonica)}">` : ""}
  <meta property="og:type" content="product">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:title" content="${esc(titulo)}">
  <meta property="og:description" content="${esc(descricao)}">
  ${canonica ? `<meta property="og:url" content="${esc(canonica)}">` : ""}
  <meta property="og:image" content="${esc(imagem || C.SITE + "/imagens/marca/logo.png")}">
  <link rel="icon" href="/favicon.ico" sizes="48x48">
  <link rel="icon" type="image/png" sizes="32x32" href="/imagens/marca/icone-32.png">
  <link rel="icon" type="image/png" sizes="192x192" href="/imagens/marca/icone-192.png">
  <link rel="apple-touch-icon" href="/imagens/marca/icone-180.png">
  <script src="/js/rastreamento.js"></script>
  <link rel="stylesheet" href="/css/estilos.css">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
  ${imagem ? `<link rel="preload" as="image" href="${esc(imagem)}" fetchpriority="high" referrerpolicy="no-referrer">` : ""}
  ${(ldJson || []).map(o => `<script type="application/ld+json">${jsonSeguro(o)}</script>`).join("\n  ")}
  <style>
    html { -webkit-text-size-adjust: 100%; }
    body { font-family: 'Inter', sans-serif; background-color: #eef1f5; }
    input, select, textarea { font-size: 16px; }
    .topo-seguro { padding-top: env(safe-area-inset-top); padding-left: env(safe-area-inset-left); padding-right: env(safe-area-inset-right); }
    .flutuante-seguro { bottom: calc(1.25rem + env(safe-area-inset-bottom) + var(--aviso-altura, 0px)); right: calc(1.25rem + env(safe-area-inset-right)); }
    .rodape-seguro { padding-bottom: calc(5.5rem + env(safe-area-inset-bottom)); }
    .barra-seguro { padding-bottom: calc(0.5rem + env(safe-area-inset-bottom)); }
    /* Na página de produto, no celular, a barra fixa já tem o botão do WhatsApp */
    @media (max-width: 639px) { .flutuante-seguro { display: none; } }
    [data-esmaecer].tem-mais { -webkit-mask-image: linear-gradient(to right, #000 85%, transparent); mask-image: linear-gradient(to right, #000 85%, transparent); }
    @media (min-width: 640px) { .rodape-seguro { padding-bottom: calc(1rem + env(safe-area-inset-bottom)); } }
    .aviso-seguro { padding-bottom: calc(0.75rem + env(safe-area-inset-bottom)); }
    @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; scroll-behavior: auto !important; } }
    :focus-visible { outline: 3px solid #003a73; outline-offset: 2px; box-shadow: 0 0 0 5px #fff; }
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
    .linha-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  </style>
</head>
<body class="min-h-screen flex flex-col text-slate-900 antialiased">
${topo}
  <main class="w-full flex-grow">
${corpo}
  </main>
${rodape}
  <script src="/js/catalogo.js"></script>
  <script src="/js/cartoes.js"></script>
  <script src="/js/pagina-produto.js"></script>
</body>
</html>`;
}

function naoEncontrado(res) {
  res.statusCode = 404;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=120");
  res.end(pagina({
    titulo: "Produto não encontrado | Bueno Assistência Técnica",
    descricao: "Este produto não está mais na vitrine.",
    status: 404,
    corpo: `<div class="max-w-3xl mx-auto px-4 py-12 text-center">
      <h1 class="text-2xl font-extrabold mb-2">Produto não encontrado</h1>
      <p class="text-slate-600 mb-6">Ele pode ter saído da vitrine. Veja os departamentos ou chame no WhatsApp que a gente procura para você.</p>
      <div class="flex flex-wrap justify-center gap-2">
        ${C.DEPARTAMENTOS.map(d => `<a href="${C.urlDepartamento(d.id)}" class="inline-flex items-center min-h-[44px] px-4 rounded-full border border-slate-300 bg-white font-semibold hover:border-[#0055a5]">${esc(d.nome)}</a>`).join("")}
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
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    return res.end("Vitrine temporariamente indisponível. Tente de novo em instantes ou chame no WhatsApp (62) 98470-2051.");
  }
  const p = todos.find(x => x.id === id);
  if (!p) return naoEncontrado(res);

  // Endereço antigo ou com nome diferente: redireciona para o endereço certo (301)
  const certo = C.slugProduto(p);
  if (slug !== certo) {
    res.statusCode = 301;
    res.setHeader("Location", `/produto/${certo}`);
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=300");
    return res.end();
  }

  const dep = C.DEPARTAMENTOS.find(d => d.id === p.dep);
  const nomeMarca = C.nomeMarca(p.marca);
  const url = C.SITE + C.urlProduto(p);
  const esgotado = p.em_estoque === false;
  const disponivel = p.preco && !esgotado;
  const fotos = [p.foto, ...(Array.isArray(p.fotos) ? p.fotos : [])].filter((u, i, a) => u && a.indexOf(u) === i).slice(0, 6);
  const parcelas = !acessorioDep(p) && p.preco ? C.parcelamento(p.preco) : null;
  const variantes = todos.filter(x => x.dep === p.dep && C.semAcento(x.modelo) === C.semAcento(p.modelo))
    .sort((a, b) => (a.preco === null) - (b.preco === null) || (a.preco || 0) - (b.preco || 0));
  const caracteristicas = String(p.info || "").split("•").map(t => t.trim()).filter(Boolean);
  const relacionados = todos.filter(x => x.dep === p.dep && C.semAcento(x.modelo) !== C.semAcento(p.modelo))
    .map(x => ({ x, pontos: (x.marca === p.marca ? 0 : 1) * 100000 + (p.preco && x.preco ? Math.abs(x.preco - p.preco) : 50000) }))
    .sort((a, b) => a.pontos - b.pontos).slice(0, 4).map(o => o.x);

  const precoTexto = p.preco ? moeda(p.preco) : "valor a confirmar";
  // Acessórios genéricos não são "originais lacrados de fábrica": dizemos só "novo"
  const acessorio = p.dep === "acessorios";
  // iPhone CPO: recondicionado certificado pela Apple, lacrado (não dizemos "novo")
  const cpo = C.ehCPO(p);
  const condicao = acessorio ? "novo" : cpo ? "recondicionado certificado e lacrado" : "novo e lacrado";
  const condicaoCurta = acessorio ? "Produto novo" : cpo ? "CPO lacrado" : "Novo e lacrado";
  const promocao = C.emPromocao(p);
  const precoAntes = promocao ? moeda(p.preco_anterior) : "";
  // Como as pessoas procuram esse tipo de produto pensando em preço (ex.: "celular bom e barato")
  const termo = /^apple iphone/i.test(p.nome) ? "iPhone com bom preço" : (dep.termo || "");
  const titulo = `${p.nome}${promocao ? " em promoção" : ""} em Goiânia${p.preco ? " por " + precoTexto : ""} | Bueno`;
  const descricao = `${p.nome} ${condicao} em Goiânia${p.preco ? (promocao ? ` de ${precoAntes} por ${precoTexto}` : ` por ${precoTexto}`) : esgotado ? " (esgotado no momento)" : ", consulte o valor"}${caracteristicas.length ? ": " + caracteristicas.slice(0, 2).join(", ") : ""}. Pix ou cartão parcelado e entrega no Setor Bueno, Setor Marista e Jardim Goiás.`;

  const trilha = [{ nome: "Início", url: C.SITE + "/" }, { nome: dep.nome, url: C.SITE + C.urlDepartamento(dep.id) }];
  if (dep.id === "celulares") trilha.push({ nome: nomeMarca, url: C.SITE + C.urlDepartamento(dep.id, p.marca) });
  trilha.push({ nome: p.nome, url });

  const produtoLD = {
    "@context": "https://schema.org", "@type": "Product",
    name: p.nome, sku: String(p.id), image: fotos.length ? fotos.map(urlAbsoluta) : undefined,
    description: `${p.nome}${caracteristicas.length ? " — " + caracteristicas.join(", ") : ""}. Produto ${condicao}.`,
    brand: { "@type": "Brand", name: nomeMarca }, category: dep.nome,
    offers: p.preco ? {
      "@type": "Offer", url, priceCurrency: "BRL", price: Number(p.preco).toFixed(2),
      itemCondition: cpo ? "https://schema.org/RefurbishedCondition" : "https://schema.org/NewCondition",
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
  const corpo = `
    <div class="max-w-6xl mx-auto px-3 sm:px-4 py-4 space-y-4">
      <nav aria-label="Você está em" class="text-xs text-slate-500 flex flex-wrap items-center gap-x-1.5">
        ${trilha.map((t, i) => i < trilha.length - 1 ? `<a href="${esc(t.url.replace(C.SITE, ""))}" class="underline hover:text-[#0055a5] inline-flex items-center min-h-[32px]">${esc(t.nome)}</a><span aria-hidden="true">›</span>` : `<span aria-current="page" class="text-slate-700">${esc(t.nome)}</span>`).join("")}
      </nav>
      <a id="voltarResultados" href="${esc(C.urlDepartamento(dep.id))}" class="inline-flex items-center min-h-[44px] text-sm font-semibold text-[#0055a5] hover:underline">← Voltar aos resultados</a>

      <article class="bg-white rounded-lg shadow-sm p-4 sm:p-6 grid md:grid-cols-2 gap-6">
        <div>
          <div class="relative bg-[#f7f8fa] rounded-lg aspect-square flex items-center justify-center isolate">
            <img id="fotoPrincipal" src="${esc(p.foto || "")}" alt="${esc(p.nome)}" width="600" height="600" fetchpriority="high" decoding="async" referrerpolicy="no-referrer"
              class="w-full h-full object-contain p-6 mix-blend-multiply ${esgotado ? "grayscale opacity-60" : ""}">
            ${esgotado ? `<span class="absolute top-3 left-3 bg-slate-700 text-white text-xs font-extrabold px-2 py-1 rounded">Esgotado</span>` : ""}
          </div>
          ${fotos.length > 1 ? `<ul class="mt-3 flex gap-2 overflow-x-auto no-scrollbar" aria-label="Mais fotos">${fotos.map((u, i) => `<li class="shrink-0"><button type="button" data-foto="${esc(u)}" aria-label="Foto ${i + 1} de ${fotos.length}" ${i === 0 ? 'aria-current="true"' : ""}
              class="w-16 h-16 sm:w-20 sm:h-20 rounded-md border-2 ${i === 0 ? "border-[#0055a5]" : "border-slate-200"} bg-white p-1 cursor-pointer hover:border-[#0055a5]"><img src="${esc(u)}" alt="" width="80" height="80" loading="lazy" decoding="async" referrerpolicy="no-referrer" class="w-full h-full object-contain"></button></li>`).join("")}</ul>` : ""}
        </div>
        <div class="flex flex-col gap-3">
          <a href="${esc(C.urlDepartamento(dep.id, dep.id === "celulares" ? p.marca : ""))}" class="inline-flex items-center min-h-[44px] text-xs font-bold uppercase tracking-wide text-[#0055a5] hover:underline w-fit">${esc(nomeMarca)}</a>
          <h1 class="text-2xl sm:text-3xl font-extrabold leading-tight">${esc(p.nome)}</h1>
          ${p.mais_vendido && !esgotado ? `<span class="w-fit bg-[#ffaa5a] text-[#003a73] text-xs font-extrabold px-2 py-1 rounded">🔥 Mais procurado</span>` : ""}

          <div class="border-y border-slate-200 py-3">
            ${promocao ? `<p class="flex flex-wrap items-center gap-2 mb-1"><span class="bg-[#0055a5] text-white text-xs font-extrabold px-2 py-1 rounded">Promoção do dia</span><span class="text-sm text-slate-500">De <s>${esc(precoAntes)}</s> por</span></p>` : ""}
            ${esgotado ? `<p class="text-2xl font-extrabold text-slate-700">Esgotado</p><p class="text-sm text-slate-600 mt-1">Toque em <strong>Avise-me</strong> e a gente te chama no WhatsApp quando chegar.</p>`
              : p.preco ? `${precoGrande(p.preco)}<p class="text-sm text-slate-700 mt-1">${acessorio ? "Preço fixo." : parcelas
                  ? `ou <strong>${parcelas.n}x de ${esc(moeda(parcelas.parcela))}</strong> no cartão (total ${esc(moeda(parcelas.total))}, com ${String(parcelas.taxa).replace(".", ",")}% de juros da maquininha).`
                  : `Pix ou cartão em até ${C.MAX_PARCELAS}x, com os juros da maquininha (valor da parcela e total informados antes de fechar).`}</p>
                <p class="text-xs text-slate-600 mt-1">Preço de hoje, <span data-hoje>${esc(K.hojeCurto())}</span>.</p>`
              : `<p class="text-2xl font-extrabold text-slate-700">Valor a confirmar</p><p class="text-xs text-slate-600 mt-1">Chame no WhatsApp para saber o valor de hoje.</p>`}
            <p class="mt-2 text-sm font-bold ${esgotado ? "text-slate-600" : disponivel ? "text-[#007600]" : "text-[#9a4a00]"}">${esgotado ? "Sem estoque no momento" : disponivel ? "✔ Disponível" : "⏳ Estoque a confirmar"}</p>
          </div>

          ${variantes.length > 1 ? `<div>
            <h2 class="text-sm font-bold mb-2">Escolha a versão</h2>
            <ul class="flex flex-wrap gap-2">${variantes.map(v => {
              const atual = v.id === p.id;
              return `<li><a href="${esc(C.urlProduto(v))}" ${atual ? 'aria-current="page"' : ""} class="flex flex-col justify-center min-h-[52px] px-3 py-1.5 rounded-lg border-2 text-sm ${atual ? "border-[#0055a5] bg-[#e8f0fa]" : "border-slate-300 hover:border-[#0055a5]"}">
                <span class="font-semibold">${esc(v.variacao || v.nome)}</span><span class="text-xs text-slate-600">${v.em_estoque === false ? "Esgotado" : v.preco ? moeda(v.preco) : "Valor a confirmar"}</span></a></li>`;
            }).join("")}</ul>
          </div>` : ""}

          <a id="botaoPedir" href="${esc(esgotado ? C.linkAviseMe(p) : wa)}" data-pid="${p.id}" data-nome="${esc(p.nome)}" target="_blank" rel="noopener noreferrer"
            class="flex items-center justify-center gap-2 min-h-[52px] rounded-full ${esgotado ? "bg-white text-[#0055a5] border-2 border-[#0055a5]" : "bg-[#ffaa5a] hover:bg-[#ff9a3c] text-[#003a73] ring-1 ring-inset ring-[#e8893a]"} text-base font-extrabold shadow">${WA_SVG} ${esgotado ? "Avise-me quando chegar" : "Pedir no WhatsApp"}</a>

          <!-- Confiança logo abaixo do botão: entrega, arrependimento, garantia e avaliações -->
          <ul class="rounded-lg bg-[#f5f9fd] border border-[#d6e4f5] p-3 space-y-1.5 text-sm text-slate-700">
            <li class="flex gap-2"><span aria-hidden="true">🚚</span><span><strong>Entrega em Goiânia e região</strong>, combinada com você, após a confirmação do pagamento.</span></li>
            <li class="flex gap-2"><span aria-hidden="true">↩️</span><span><strong>7 dias para desistir</strong> depois de receber (compra pelo WhatsApp).</span></li>
            <li class="flex gap-2"><span aria-hidden="true">🛡️</span><span><strong>Garantia de 90 dias</strong> contra defeitos. Garantia estendida opcional de 3 meses, pagando 30% a mais no ato da compra.</span></li>
            <li class="flex flex-wrap gap-x-3"><a href="https://maps.app.goo.gl/jAVfUB8HrH359zQ89" target="_blank" rel="noopener noreferrer" class="inline-flex items-center min-h-[44px] font-semibold text-[#0055a5] underline">⭐ Veja nossas avaliações no Google</a><a href="https://www.instagram.com/bueno.assistenciatecnica" target="_blank" rel="noopener noreferrer" class="inline-flex items-center min-h-[44px] font-semibold text-[#0055a5] underline">📸 Instagram</a></li>
          </ul>

          <ul class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
            <li class="flex gap-2"><span aria-hidden="true">✔</span><span>${acessorio ? "<strong>Produto novo</strong>" : cpo ? "<strong>CPO</strong>: recondicionado certificado, lacrado" : "<strong>Novo e lacrado</strong> de fábrica"}</span></li>
            <li class="flex gap-2"><span aria-hidden="true">✔</span><span><strong>Pix</strong> ou <strong>cartão parcelado</strong></span></li>
            <li class="flex gap-2"><span aria-hidden="true">✔</span><span>Entrega em <strong>Goiânia e região</strong> após o pagamento</span></li>
            <li class="flex gap-2"><span aria-hidden="true">✔</span><span>Atendimento de quem faz <strong>assistência técnica</strong></span></li>
          </ul>
        </div>
      </article>

      <div class="grid md:grid-cols-2 gap-4">
        <section class="bg-white rounded-lg shadow-sm p-4 sm:p-6">
          <h2 class="text-lg font-extrabold mb-3">Características</h2>
          <dl class="divide-y divide-slate-100 text-sm">
            <div class="flex justify-between gap-4 py-2"><dt class="text-slate-500">Marca</dt><dd class="font-semibold text-right">${esc(nomeMarca)}</dd></div>
            <div class="flex justify-between gap-4 py-2"><dt class="text-slate-500">Categoria</dt><dd class="font-semibold text-right">${esc(dep.nome)}</dd></div>
            ${p.variacao ? `<div class="flex justify-between gap-4 py-2"><dt class="text-slate-500">Versão</dt><dd class="font-semibold text-right">${esc(p.variacao)}</dd></div>` : ""}
            <div class="flex justify-between gap-4 py-2"><dt class="text-slate-500">Condição</dt><dd class="font-semibold text-right">${esc(condicaoCurta)}</dd></div>
          </dl>
          ${caracteristicas.length ? `<ul class="mt-3 flex flex-wrap gap-2">${caracteristicas.map(c => `<li class="bg-slate-100 rounded-full px-3 py-1 text-xs font-semibold">${esc(c)}</li>`).join("")}</ul>` : ""}
        </section>
        <section class="bg-white rounded-lg shadow-sm p-4 sm:p-6">
          <h2 class="text-lg font-extrabold mb-3">Como comprar</h2>
          <ol class="space-y-2 text-sm list-decimal pl-5">
            <li>Toque em <strong>Pedir no WhatsApp</strong>: a mensagem já vai com o produto.</li>
            <li>${acessorio ? "A gente confirma o <strong>modelo do seu celular</strong> e a disponibilidade." : "A gente confirma a <strong>disponibilidade</strong> e combina a entrega."}</li>
            <li>Pagamento por <strong>Pix</strong> ou <strong>cartão parcelado</strong> em até ${C.MAX_PARCELAS}x (com os juros da maquininha).</li>
            <li>Entrega combinada em <strong>Goiânia e região</strong>, <strong>somente após a confirmação do pagamento</strong> (não temos retirada no local).</li>
          </ol>
          <p class="text-xs text-slate-500 mt-3"><strong>Garantia:</strong> 90 dias de garantia legal contra defeitos. Garantia estendida opcional de 3 meses, pagando 30% a mais no ato da compra (não cobre estragos). Você pode desistir em até 7 dias após receber. Veja os <a href="/#termos" class="underline">Termos de Uso</a>.</p>
        </section>
      </div>

      <section class="bg-white rounded-lg shadow-sm p-4 sm:p-6">
        <h2 class="text-lg font-extrabold mb-3">${esc(p.nome)} em Goiânia</h2>
        <p class="text-sm text-slate-700 leading-relaxed">O <strong>${esc(p.nome)}</strong>${caracteristicas.length ? " (" + esc(caracteristicas.join(", ")) + ")" : ""} está na vitrine da <strong>Bueno Assistência Técnica</strong>, no Jardim Fonte Nova, ${condicao}. ${esgotado ? "No momento ele está esgotado: toque em Avise-me para saber quando chegar." : p.preco ? "O preço de hoje é <strong>" + esc(precoTexto) + "</strong>" + (acessorio ? " (preço fixo)." : ".") : "Chame no WhatsApp para saber o valor de hoje."} ${termo && p.preco && !acessorio ? `Para quem procura ${esc(termo)} em Goiânia, ${promocao ? `ele está na Promoção do dia (antes ${esc(precoAntes)}) e ` : ""}sai por ${esc(precoTexto)} no Pix ou no cartão parcelado. ` : ""}A entrega é combinada pelo WhatsApp para ${esc(C.BAIRROS.slice(0, -1).join(", "))} e ${esc(C.BAIRROS[C.BAIRROS.length - 1])}, além dos demais bairros de Goiânia e região.</p>
        <h3 class="text-base font-extrabold mt-5 mb-2">Perguntas frequentes</h3>
        <dl class="space-y-3 text-sm">
          ${acessorio ? "" : `          <div><dt class="font-semibold">O ${esc(p.nome)} é original e lacrado?</dt><dd class="text-slate-600">${cpo ? "É original Apple e vem lacrado, mas não é novo: é CPO, recondicionado e certificado. Os demais aparelhos da vitrine são novos e lacrados de fábrica." : "Sim. Todos os produtos da vitrine são novos e lacrados de fábrica."}</dd></div>`}
          <div><dt class="font-semibold">Vocês entregam no Setor Bueno, Setor Marista e Jardim Goiás?</dt><dd class="text-slate-600">Sim. A entrega é combinada pelo WhatsApp para esses e outros bairros de Goiânia, como Jardim Fonte Nova, Setor Oeste, Setor Sul, Jardim América, Nova Suíça e Alphaville Flamboyant.</dd></div>
          <div><dt class="font-semibold">Quais as formas de pagamento?</dt><dd class="text-slate-600">Pix ou cartão de crédito em até ${C.MAX_PARCELAS}x, com os juros da maquininha. O valor de cada parcela e o total são informados antes de fechar.</dd></div>
          <div><dt class="font-semibold">Quando o aparelho é entregue?</dt><dd class="text-slate-600">Somente após a confirmação do pagamento. A entrega é combinada pelo WhatsApp.</dd></div>
          <div><dt class="font-semibold">O aparelho tem garantia?</dt><dd class="text-slate-600">Sim: 90 dias de garantia legal contra defeitos. Se quiser mais proteção, a garantia estendida da Bueno dura 3 meses e custa 30% a mais sobre o valor do aparelho, pago no ato da compra; ela não cobre produtos com qualquer tipo de estrago.</dd></div>
          <div><dt class="font-semibold">Posso desistir da compra?</dt><dd class="text-slate-600">Sim. Você pode desistir em até 7 dias depois de receber o produto, como garante o Código de Defesa do Consumidor. É só chamar no WhatsApp.</dd></div>
          ${acessorio ? "" : `          <div><dt class="font-semibold">Por que o preço pode mudar?</dt><dd class="text-slate-600">Os aparelhos acompanham a cotação do dólar, então a nossa tabela pode ser atualizada de um dia para o outro. Vale o preço mostrado no site no dia do seu pedido.</dd></div>`}
        </dl>
      </section>

      ${relacionados.length ? `<section class="bg-white rounded-lg shadow-sm p-4 sm:p-6">
        <h2 class="text-lg font-extrabold mb-3">Veja também</h2>
        <ul class="grid grid-cols-2 md:grid-cols-4 gap-3">${relacionados.map(r => `<li><a href="${esc(C.urlProduto(r))}" class="group flex flex-col gap-1.5">
          <span class="relative block aspect-square bg-white border border-slate-100 rounded-md isolate overflow-hidden"><img src="${esc(r.foto || "")}" alt="${esc(r.nome)}" width="300" height="300" loading="lazy" decoding="async" referrerpolicy="no-referrer" class="absolute inset-0 w-full h-full object-contain p-3 mix-blend-multiply"></span>
          <span class="linha-2 h-10 text-sm font-semibold leading-5 group-hover:text-[#0055a5] group-hover:underline">${esc(r.nome)}</span>
          <span class="text-sm font-bold">${r.preco ? moeda(r.preco) : "Valor a confirmar"}</span></a></li>`).join("")}</ul>
      </section>` : ""}
    </div>

    <!-- Celular: barra fixa no rodapé com preço e botão (zona do polegar) -->
    <div class="sm:hidden fixed inset-x-0 bottom-0 z-40 bg-white border-t border-slate-200 shadow-[0_-4px_12px_rgba(0,0,0,.08)] px-3 pt-2 barra-seguro">
      <div class="flex items-center gap-3">
        <div class="min-w-0 flex-1 leading-tight">
          <span class="block text-xs text-slate-600 truncate">${esc(p.nome)}</span>
          <span class="block text-lg font-extrabold">${esgotado ? "Esgotado" : p.preco ? esc(precoTexto) : "Valor a confirmar"}</span>
        </div>
        <a href="${esc(esgotado ? C.linkAviseMe(p) : wa)}" data-pid="${p.id}" data-nome="${esc(p.nome)}" target="_blank" rel="noopener noreferrer"
          class="shrink-0 inline-flex items-center gap-1.5 min-h-[48px] px-5 rounded-full ${esgotado ? "bg-white text-[#0055a5] border-2 border-[#0055a5]" : "bg-[#ffaa5a] text-[#003a73] ring-1 ring-inset ring-[#e8893a]"} text-sm font-extrabold">${WA_SVG} ${esgotado ? "Avise-me" : "Pedir"}</a>
      </div>
    </div>`;

  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  cacheCurto(res);
  res.end(pagina({ titulo, descricao, canonica: url, imagem: urlAbsoluta(p.foto), ldJson: [produtoLD, trilhaLD], corpo, dep: dep.id }));
};
