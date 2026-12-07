// Página dedicada de cada produto: /produto/<nome-do-produto>-<id>
// HTML completo gerado no servidor (bom para o Google) e guardado no CDN por alguns minutos.
const { C, produtosAtivos, esc, jsonSeguro, moeda, cacheCurto, SUPABASE_URL, SUPABASE_CHAVE_PUBLICA } = require("./_comum.js");

const WA_SVG = `<svg class="w-5 h-5 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824zm-3.423-14.416c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm.029 18.88c-1.161 0-2.305-.292-3.318-.844l-3.677.964.984-3.595c-.607-1.052-.927-2.246-.926-3.468.001-3.825 3.113-6.937 6.937-6.937 1.856.001 3.598.723 4.907 2.034 1.31 1.311 2.031 3.054 2.03 4.908-.001 3.825-3.113 6.938-6.937 6.938z"/></svg>`;

function precoGrande(v) {
  const [inteiro, centavos] = Number(v).toFixed(2).split(".");
  return `<span class="inline-flex items-start leading-none"><span class="text-sm font-semibold mt-1.5 mr-0.5">R$</span><span class="text-4xl font-extrabold">${Number(inteiro).toLocaleString("pt-BR")}</span><span class="text-sm font-semibold mt-1.5">,${centavos}</span></span>`;
}

function cabecalho() {
  const menu = [{ nome: "☰ Todos", url: "/" }];
  C.DEPARTAMENTOS.forEach(d => {
    menu.push({ nome: d.nome, url: C.urlDepartamento(d.id) });
    if (d.id === "celulares") C.MARCAS_MENU.forEach(m => menu.push({ nome: C.nomeMarca(m), url: C.urlDepartamento("celulares", m) }));
  });
  return `
  <header id="inicio" class="w-full sticky top-0 z-40 shadow-md bg-[#0055a5] topo-seguro">
    <div class="max-w-7xl mx-auto px-3 sm:px-4 py-2 flex flex-wrap md:flex-nowrap items-center gap-x-3 lg:gap-x-4 gap-y-2">
      <a href="/" aria-label="Bueno Assistência Técnica — página inicial" class="flex flex-col justify-center leading-none select-none shrink-0 px-1 min-h-[44px] rounded border border-transparent hover:border-white/60">
        <span class="text-2xl font-black tracking-tight text-white">BUENO</span>
        <span class="text-[9px] font-extrabold tracking-[0.2em] text-[#ffaa5a] mt-0.5">ASSISTÊNCIA TÉCNICA</span>
      </a>
      <form role="search" action="/" method="get" class="order-last md:order-none w-full md:flex-1 min-w-0 flex rounded-lg ring-2 ring-transparent focus-within:ring-[#ffaa5a]">
        <input type="search" name="q" aria-label="Buscar produtos" placeholder="Buscar modelo, memória, cor ou marca" enterkeyhint="search" autocomplete="off" class="flex-1 min-w-0 rounded-l-lg px-3 min-h-[44px] text-base text-slate-900 placeholder-slate-500 bg-white focus:outline-none">
        <button type="submit" aria-label="Buscar" class="rounded-r-lg bg-[#ffaa5a] hover:bg-[#ff9a3c] min-w-[48px] min-h-[44px] px-3 flex items-center justify-center text-[#0055a5]">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z"/></svg>
        </button>
      </form>
      <a href="https://wa.me/${C.WHATSAPP}" target="_blank" rel="noopener noreferrer" aria-label="Fale com a gente pelo WhatsApp" class="ml-auto md:ml-0 flex items-center gap-2 text-white shrink-0 px-1 min-h-[44px] min-w-[44px] justify-center rounded border border-transparent hover:border-white/60">
        <span class="hidden lg:flex flex-col leading-tight text-right"><span class="text-[11px] text-blue-100">Fale com a gente</span><span class="text-sm font-bold">WhatsApp</span></span>
        <span class="bg-[#25D366] rounded-full p-2">${WA_SVG}</span>
      </a>
    </div>
  </header>
  <nav aria-label="Departamentos" class="bg-[#004284] text-white">
    <div class="max-w-7xl mx-auto px-2 sm:px-4 flex items-center gap-1 overflow-x-auto no-scrollbar text-sm">
      ${menu.map(i => `<a href="${i.url}" class="inline-flex items-center px-3 min-h-[44px] whitespace-nowrap font-medium border border-transparent rounded-sm hover:border-white/60">${esc(i.nome)}</a>`).join("")}
    </div>
  </nav>`;
}

function rodape() {
  return `
  <footer class="mt-10 text-white">
    <div class="bg-[#0055a5]">
      <div class="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
        <div>
          <div class="flex flex-col leading-none mb-3"><span class="text-2xl font-black tracking-tight">BUENO</span><span class="text-[9px] font-extrabold tracking-[0.2em] text-[#ffaa5a] mt-0.5">ASSISTÊNCIA TÉCNICA</span></div>
          <p class="text-blue-100">Rua FN21, Quadra 15, Lote 26 — Jardim Fonte Nova, Goiânia - GO</p>
        </div>
        <nav aria-label="Departamentos no rodapé"><h2 class="font-bold mb-2">Departamentos</h2><ul class="text-blue-100">
          ${C.DEPARTAMENTOS.map(d => `<li><a href="${C.urlDepartamento(d.id)}" class="inline-flex items-center min-h-[44px] hover:underline hover:text-white">${esc(d.nome)}</a></li>`).join("")}
        </ul></nav>
        <div><h2 class="font-bold mb-2">Atendimento</h2><ul class="text-blue-100">
          <li>Segunda a sexta: 13h às 18h • Sábado: 08h às 18h</li>
          <li><a href="https://wa.me/${C.WHATSAPP}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center min-h-[44px] hover:underline hover:text-white">📱 WhatsApp: (62) 98470-2051</a></li>
          <li><a href="/#privacidade" class="inline-flex items-center min-h-[44px] hover:underline hover:text-white">Política de Privacidade</a></li>
          <li><a href="/#termos" class="inline-flex items-center min-h-[44px] hover:underline hover:text-white">Termos de Uso</a></li>
          <li><a href="#" data-preferencias-cookies class="inline-flex items-center min-h-[44px] hover:underline hover:text-white">Preferências de cookies</a></li>
        </ul></div>
      </div>
    </div>
    <div class="bg-[#003a73] text-center text-xs text-blue-100 pt-4 px-4 rodape-seguro">&copy; 2026 <strong class="text-white">Bueno | Assistência Técnica</strong>. Todos os direitos reservados.</div>
  </footer>`;
}

function pagina({ titulo, descricao, canonica, imagem, ldJson, corpo, status }) {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta name="theme-color" content="#0055a5">
  ${status === 404 ? '<meta name="robots" content="noindex">' : ""}
  <title>${esc(titulo)}</title>
  <meta name="description" content="${esc(descricao)}">
  ${canonica ? `<link rel="canonical" href="${esc(canonica)}">` : ""}
  <meta property="og:type" content="product">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:title" content="${esc(titulo)}">
  <meta property="og:description" content="${esc(descricao)}">
  ${canonica ? `<meta property="og:url" content="${esc(canonica)}">` : ""}
  <meta property="og:image" content="${esc(imagem || C.SITE + "/logo.png")}">
  <link rel="icon" type="image/png" href="/logo.png">
  <link rel="apple-touch-icon" href="/logo.png">
  <script src="/rastreamento.js"></script>
  <link rel="stylesheet" href="/estilos.css">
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
    .flutuante-seguro { bottom: calc(1.25rem + env(safe-area-inset-bottom)); right: calc(1.25rem + env(safe-area-inset-right)); }
    .rodape-seguro { padding-bottom: calc(5.5rem + env(safe-area-inset-bottom)); }
    @media (min-width: 640px) { .rodape-seguro { padding-bottom: calc(1rem + env(safe-area-inset-bottom)); } }
    .aviso-seguro { padding-bottom: calc(0.75rem + env(safe-area-inset-bottom)); }
    @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; scroll-behavior: auto !important; } }
    :focus-visible { outline: 3px solid #ffaa5a; outline-offset: 2px; }
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
    .linha-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  </style>
</head>
<body class="min-h-screen flex flex-col text-slate-900 antialiased">
${cabecalho()}
  <div class="bg-[#fff4e8] text-slate-800 text-xs text-center px-3 py-2 border-b border-[#ffd9b3]">💱 Os valores <strong>variam de acordo com a cotação do dólar</strong>. Confirme o valor pelo WhatsApp antes de fechar.</div>
  <main class="w-full flex-grow">
${corpo}
  </main>
${rodape()}
  <a href="https://wa.me/${C.WHATSAPP}" target="_blank" rel="noopener noreferrer" aria-label="Falar conosco no WhatsApp" class="fixed flutuante-seguro z-50 bg-[#25D366] hover:bg-[#20bd5a] text-white p-3.5 rounded-full shadow-2xl flex items-center justify-center"><span class="[&>svg]:w-8 [&>svg]:h-8">${WA_SVG}</span></a>
  <script>
    // Registra o interesse (anônimo) quando a pessoa toca em "Pedir no WhatsApp"
    document.addEventListener("click", function (e) {
      var a = e.target.closest("a[data-pid]");
      if (!a) return;
      fetch("${SUPABASE_URL}/rest/v1/interesses", { method: "POST", keepalive: true,
        headers: { apikey: "${SUPABASE_CHAVE_PUBLICA}", "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({ tipo: "clique", produto_id: Number(a.dataset.pid), produto_nome: a.dataset.nome.slice(0, 120) }) }).catch(function () {});
      if (window.fbq) fbq("track", "Contact");
    });
    // "Voltar aos resultados" mantém busca e filtros de onde a pessoa veio
    var voltar = document.getElementById("voltarResultados");
    if (voltar && document.referrer && new URL(document.referrer).origin === location.origin && !/\\/produto\\//.test(new URL(document.referrer).pathname)) {
      voltar.href = document.referrer;
      voltar.addEventListener("click", function (e) { if (history.length > 1) { e.preventDefault(); history.back(); } });
    }
  </script>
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

module.exports = async (req, res) => {
  const slug = String(req.query.slug || "");
  const id = C.idDoSlug(slug);
  if (!id) return naoEncontrado(res);

  let todos;
  try { todos = await produtosAtivos(); }
  catch (e) {
    console.error("produto: falha ao ler o banco", e);
    res.setHeader("X-Erro-Banco", String(e && e.message || e).slice(0, 200).replace(/[^\x20-\x7e]/g, "?"));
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
  const disponivel = p.preco && p.em_estoque !== false;
  const variantes = todos.filter(x => x.dep === p.dep && C.semAcento(x.modelo) === C.semAcento(p.modelo))
    .sort((a, b) => (a.preco === null) - (b.preco === null) || (a.preco || 0) - (b.preco || 0));
  const caracteristicas = String(p.info || "").split("•").map(t => t.trim()).filter(Boolean);
  const relacionados = todos.filter(x => x.dep === p.dep && C.semAcento(x.modelo) !== C.semAcento(p.modelo))
    .map(x => ({ x, pontos: (x.marca === p.marca ? 0 : 1) * 100000 + (p.preco && x.preco ? Math.abs(x.preco - p.preco) : 50000) }))
    .sort((a, b) => a.pontos - b.pontos).slice(0, 4).map(o => o.x);

  const precoTexto = p.preco ? moeda(p.preco) : "valor a confirmar";
  const titulo = `${p.nome} novo e lacrado em Goiânia | Bueno Assistência Técnica`;
  const descricao = `${p.nome} novo e lacrado em Goiânia${caracteristicas.length ? ": " + caracteristicas.slice(0, 3).join(", ") : ""}. ${p.preco ? "Por " + precoTexto + " (varia com o dólar)." : "Consulte o valor."} Peça pelo WhatsApp, Pix ou cartão parcelado.`;

  const trilha = [{ nome: "Início", url: C.SITE + "/" }, { nome: dep.nome, url: C.SITE + C.urlDepartamento(dep.id) }];
  if (dep.id === "celulares") trilha.push({ nome: nomeMarca, url: C.SITE + C.urlDepartamento(dep.id, p.marca) });
  trilha.push({ nome: p.nome, url });

  const produtoLD = {
    "@context": "https://schema.org", "@type": "Product",
    name: p.nome, sku: String(p.id), image: p.foto ? [p.foto] : undefined,
    description: `${p.nome}${caracteristicas.length ? " — " + caracteristicas.join(", ") : ""}. Produto novo e lacrado.`,
    brand: { "@type": "Brand", name: nomeMarca }, category: dep.nome,
    offers: p.preco ? {
      "@type": "Offer", url, priceCurrency: "BRL", price: Number(p.preco).toFixed(2),
      itemCondition: "https://schema.org/NewCondition",
      availability: p.em_estoque === false ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
      seller: { "@type": "Organization", name: "Bueno | Assistência Técnica" }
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
        <div class="bg-[#f7f8fa] rounded-lg aspect-square flex items-center justify-center isolate">
          <img src="${esc(p.foto || "")}" alt="${esc(p.nome)}" width="600" height="600" fetchpriority="high" decoding="async" referrerpolicy="no-referrer"
            onerror="this.onerror=null; this.src='https://placehold.co/600x600/0055a5/ffffff?text=' + encodeURIComponent(this.alt);"
            class="w-full h-full object-contain p-6 mix-blend-multiply">
        </div>
        <div class="flex flex-col gap-3">
          <a href="${esc(C.urlDepartamento(dep.id, dep.id === "celulares" ? p.marca : ""))}" class="inline-flex items-center min-h-[44px] text-xs font-bold uppercase tracking-wide text-[#0055a5] hover:underline w-fit">${esc(nomeMarca)}</a>
          <h1 class="text-2xl sm:text-3xl font-extrabold leading-tight">${esc(p.nome)}</h1>
          ${p.mais_vendido ? `<span class="w-fit bg-[#ffaa5a] text-[#0055a5] text-xs font-extrabold px-2 py-1 rounded">🔥 Mais vendido</span>` : ""}

          <div class="border-y border-slate-200 py-3">
            ${p.preco ? `${precoGrande(p.preco)}<p class="text-xs text-slate-500 mt-1">Valor referencial • varia com a cotação do dólar. Confirme antes de fechar.</p>`
              : `<p class="text-2xl font-extrabold text-slate-700">Valor a confirmar</p><p class="text-xs text-slate-500 mt-1">Chame no WhatsApp para saber o valor de hoje.</p>`}
            <p class="mt-2 text-sm font-bold ${disponivel ? "text-[#007600]" : "text-amber-600"}">${disponivel ? "✔ Disponível" : "⏳ Estoque a confirmar"}</p>
          </div>

          ${variantes.length > 1 ? `<div>
            <h2 class="text-sm font-bold mb-2">Escolha a versão</h2>
            <ul class="flex flex-wrap gap-2">${variantes.map(v => {
              const atual = v.id === p.id;
              return `<li><a href="${esc(C.urlProduto(v))}" ${atual ? 'aria-current="page"' : ""} class="flex flex-col justify-center min-h-[52px] px-3 py-1.5 rounded-lg border-2 text-sm ${atual ? "border-[#0055a5] bg-[#e8f0fa]" : "border-slate-300 hover:border-[#0055a5]"}">
                <span class="font-semibold">${esc(v.variacao || v.nome)}</span><span class="text-xs text-slate-600">${v.preco ? moeda(v.preco) : "Valor a confirmar"}</span></a></li>`;
            }).join("")}</ul>
          </div>` : ""}

          <a href="${esc(wa)}" data-pid="${p.id}" data-nome="${esc(p.nome)}" target="_blank" rel="noopener noreferrer"
            class="flex items-center justify-center gap-2 min-h-[52px] rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white text-base font-bold shadow">${WA_SVG} Pedir no WhatsApp</a>

          <ul class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
            <li class="flex gap-2"><span aria-hidden="true">✔</span><span><strong>Novo e lacrado</strong> de fábrica</span></li>
            <li class="flex gap-2"><span aria-hidden="true">✔</span><span><strong>Pix</strong> ou <strong>cartão parcelado</strong></span></li>
            <li class="flex gap-2"><span aria-hidden="true">✔</span><span>Entrega combinada em <strong>Goiânia e região</strong></span></li>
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
            <div class="flex justify-between gap-4 py-2"><dt class="text-slate-500">Condição</dt><dd class="font-semibold text-right">Novo e lacrado</dd></div>
          </dl>
          ${caracteristicas.length ? `<ul class="mt-3 flex flex-wrap gap-2">${caracteristicas.map(c => `<li class="bg-slate-100 rounded-full px-3 py-1 text-xs font-semibold">${esc(c)}</li>`).join("")}</ul>` : ""}
        </section>
        <section class="bg-white rounded-lg shadow-sm p-4 sm:p-6">
          <h2 class="text-lg font-extrabold mb-3">Como comprar</h2>
          <ol class="space-y-2 text-sm list-decimal pl-5">
            <li>Toque em <strong>Pedir no WhatsApp</strong>: a mensagem já vai com o produto.</li>
            <li>A gente confirma o <strong>valor do dia</strong> (varia com o dólar) e a disponibilidade.</li>
            <li>Pagamento por <strong>Pix</strong> (com desconto) ou <strong>cartão parcelado</strong> (com a taxa da maquininha).</li>
            <li>Entrega combinada em <strong>Goiânia e região</strong>.</li>
          </ol>
          <p class="text-xs text-slate-500 mt-3">Garantia de 90 dias para defeitos do aparelho. Veja os <a href="/#termos" class="underline">Termos de Uso</a>.</p>
        </section>
      </div>

      ${relacionados.length ? `<section class="bg-white rounded-lg shadow-sm p-4 sm:p-6">
        <h2 class="text-lg font-extrabold mb-3">Veja também</h2>
        <ul class="grid grid-cols-2 md:grid-cols-4 gap-3">${relacionados.map(r => `<li><a href="${esc(C.urlProduto(r))}" class="group flex flex-col gap-1.5">
          <span class="block aspect-square bg-[#f7f8fa] rounded-md isolate overflow-hidden"><img src="${esc(r.foto || "")}" alt="${esc(r.nome)}" width="300" height="300" loading="lazy" decoding="async" referrerpolicy="no-referrer" class="w-full h-full object-contain p-3 mix-blend-multiply"></span>
          <span class="linha-2 text-sm font-semibold group-hover:text-[#0055a5] group-hover:underline">${esc(r.nome)}</span>
          <span class="text-sm font-bold">${r.preco ? moeda(r.preco) : "Valor a confirmar"}</span></a></li>`).join("")}</ul>
      </section>` : ""}
    </div>`;

  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  cacheCurto(res);
  res.end(pagina({ titulo, descricao, canonica: url, imagem: p.foto, ldJson: [produtoLD, trilhaLD], corpo }));
};
