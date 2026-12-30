/* Vitrine da Bueno Assistência Técnica (index.html e páginas de departamento).
   Depende de /js/catalogo.js e /js/cartoes.js (carregados antes). Sem JavaScript dentro do HTML: a CSP bloqueia scripts inline. */
(function () {
  const C = window.Catalogo;
  const K = window.Cartoes;
  const SUPABASE_URL = "https://qfsrexipmzuyoszusruf.supabase.co";
  const SUPABASE_CHAVE_PUBLICA = "sb_publishable_pb7oGB8aXvR40E8Oe6-O3A_N96Rn92c";
  const cabecalhosBanco = { apikey: SUPABASE_CHAVE_PUBLICA, "Content-Type": "application/json" };
  const { esc, formatarMoeda, precoHTML, WA_SVG, temPreco, estaDisponivel, agrupar } = K;
  const ordenar = grupos => K.ordenar(grupos, estado.ordem);

  // Foto que não carrega (link quebrado): troca pela imagem reserva da marca
  document.addEventListener("error", e => {
    const img = e.target;
    if (img.tagName === "IMG" && !img.dataset.reserva) { img.dataset.reserva = "1"; img.src = C.imagemReserva(img.alt); }
  }, true);

  // Os produtos vêm só do banco. Enquanto ele responde, a tela mostra cartões "esqueleto";
  // se o banco falhar, mostra um aviso com o WhatsApp (nunca uma lista antiga com preços velhos).
  let produtos = [];
  let situacao = "carregando"; // carregando | pronto | falhou

  // Vitrine que já veio pronta do servidor (página inicial e departamentos). Se os produtos baixados forem
  // os mesmos (mesma "impressão digital"), o que está na tela fica como está: nada pisca nem pula.
  // O formulário fica recolhido; um link para ele (ou o endereço com #secaoContato) abre
  const abrirContato = () => { const d = document.getElementById("detalhesContato"); if (d) d.open = true; };
  document.addEventListener("click", e => { if (e.target.closest('a[href$="#secaoContato"]')) abrirContato(); });
  if (location.hash === "#secaoContato") abrirContato();
  window.addEventListener("hashchange", () => { if (location.hash === "#secaoContato") abrirContato(); });
  // Voltou dos Termos com o formulário preenchido pelo navegador: abre a caixa para a pessoa ver que nada se perdeu
  window.addEventListener("pageshow", () => setTimeout(() => {
    const campos = document.querySelectorAll("#formContato input, #formContato textarea");
    if ([...campos].some(c => c.type === "checkbox" ? c.checked : c.value.trim())) abrirContato();
  }, 0));

  const assinaturaServidor = document.body.dataset.assinatura || "";
  let dadosIguaisAoServidor = false;
  let enderecoGradeServidor = "";

  // ---------- Estado da vitrine (fica no endereço, para compartilhar e voltar) ----------
  const FAIXAS = [
    { id: "0-1000", nome: "Até R$ 1.000", min: 0, max: 1000 },
    { id: "1000-2000", nome: "R$ 1.000 a 2.000", min: 1000, max: 2000 },
    { id: "2000-3000", nome: "R$ 2.000 a 3.000", min: 2000, max: 3000 },
    { id: "3000-", nome: "Acima de R$ 3.000", min: 3000, max: Infinity }
  ];
  const estado = { dep: "", marca: "", q: "", memoria: "", preco: "", estoque: false, ordem: "destaques", cat: "" }; // cat: categoria escolhida na barra da página inicial

  function lerEndereco() {
    const partes = location.pathname.split("/").filter(Boolean);
    const dep = C.DEPARTAMENTOS.find(d => d.id === partes[0]);
    estado.dep = dep ? dep.id : "";
    estado.marca = dep && partes[1] ? partes[1] : "";
    const q = new URLSearchParams(location.search);
    estado.q = q.get("q") || "";
    estado.memoria = q.get("memoria") || "";
    estado.preco = q.get("preco") || "";
    estado.estoque = q.get("estoque") === "1";
    estado.ordem = ["menor", "maior", "novidades"].includes(q.get("ordem")) ? q.get("ordem") : "destaques";
    estado.cat = (C.DEPARTAMENTOS.find(d => d.id === q.get("categoria") && !d.promocao) || { id: "" }).id; // usa o id da lista, nunca o texto do endereço
    if (!estado.marca && q.get("marca")) estado.marca = q.get("marca");
  }

  function montarEndereco() {
    let caminho = estado.dep ? C.urlDepartamento(estado.dep, estado.marca) : "/";
    const q = new URLSearchParams();
    if (estado.q) q.set("q", estado.q);
    if (!estado.dep && estado.marca) q.set("marca", estado.marca);
    if (estado.memoria) q.set("memoria", estado.memoria);
    if (estado.preco) q.set("preco", estado.preco);
    if (estado.estoque) q.set("estoque", "1");
    if (estado.ordem !== "destaques") q.set("ordem", estado.ordem);
    if (estado.cat && !estado.dep && !q.toString()) q.set("categoria", estado.cat);
    const busca = q.toString();
    return caminho + (busca ? "?" + busca : "");
  }

  function atualizarEndereco(novo) {
    const url = montarEndereco();
    if (url === location.pathname + location.search) return;
    if (novo) history.pushState({ bueno: 1 }, "", url); else history.replaceState(history.state, "", url);
  }

  // ---------- Elementos ----------
  const $ = id => document.getElementById(id);
  const vitrineGrid = $("vitrineGrid");
  const palco = $("palco"), mosaico = $("mosaico");
  const secoesInicio = $("secoesInicio"), focoInicio = $("focoInicio"), secaoResultados = $("secaoResultados"), tituloInicio = $("tituloInicio"), tituloResultados = $("tituloResultados"), contadorProdutos = $("contadorProdutos");
  const inputBusca = $("buscaProduto"), selectBuscaCategoria = $("buscaCategoria"), checkEstoque = $("apenasEstoque");
  const selectOrdenacao = $("ordenacao"), trilha = $("trilha"), filtroMarcas = $("filtroMarcas"), painelFiltros = $("painelFiltros");
  const filtroMemoria = $("filtroMemoria"), grupoMemoria = $("grupoMemoria"), filtroPreco = $("filtroPreco");
  const filtrosAtivos = $("filtrosAtivos"), botaoFiltros = $("botaoFiltros"), qtdFiltros = $("qtdFiltros"), sugestoes = $("sugestoesBusca");

  const CHIP = "inline-flex items-center gap-1 min-h-[44px] px-3.5 rounded-full border text-sm font-medium whitespace-nowrap cursor-pointer transition";
  const chipClasse = ativo => `${CHIP} ${ativo ? "bg-[#0052A5] border-[#0052A5] text-white" : "bg-white border-slate-300 text-slate-800 hover:border-[#0052A5]"}`;

  // ---------- Menu de departamentos ----------
  // "Baixou de preço" só aparece no menu quando há produto que baixou de preço
  const departamentosVisiveis = () => C.DEPARTAMENTOS.filter(d => !d.promocao || produtos.some(p => p.promocao));
  function renderizarMenu() {
    selectBuscaCategoria.innerHTML = `<option value="">Todas as categorias</option>` + departamentosVisiveis().map(d => `<option value="${d.id}" ${d.id === estado.dep ? "selected" : ""}>${esc(d.nome)}</option>`).join("");
    $("rodapeDepartamentos").innerHTML = departamentosVisiveis().map(d => `<li><a href="${C.urlDepartamento(d.id)}" data-rota class="inline-flex items-center min-h-[44px] hover:underline hover:text-[#F7943D]">${esc(d.nome)}</a></li>`).join("") + `<li><a href="/assistencia" class="inline-flex items-center min-h-[44px] hover:underline hover:text-[#F7943D]">Assistência técnica</a></li>`;
  }

  const buscar = K.buscar;


  // ---------- Filtros ----------
  function chipsFiltros(base) {
    // Marcas do departamento (ou de tudo, numa busca)
    const contagem = new Map();
    base.forEach(p => contagem.set(p.marca, (contagem.get(p.marca) || 0) + 1));
    const marcas = [...contagem.entries()].sort((a, b) => b[1] - a[1]);
    const mostrarMarcas = (estado.dep || estado.q) && marcas.length > 1;
    filtroMarcas.classList.toggle("hidden", !mostrarMarcas);
    if (mostrarMarcas) {
      filtroMarcas.innerHTML = `<button type="button" data-marca="" aria-pressed="${!estado.marca}" class="${chipClasse(!estado.marca)}">Todas</button>` +
        marcas.map(([m, n]) => `<button type="button" data-marca="${esc(m)}" aria-pressed="${estado.marca === m}" class="${chipClasse(estado.marca === m)}">${esc(C.nomeMarca(m))} <span class="opacity-90 text-xs">${n}</span></button>`).join("");
    }
    // Memória (celulares e tablets)
    const memorias = [...new Set(base.filter(p => p.dep === "celulares" || p.dep === "tablets").map(p => p.memoria).filter(Boolean))].sort((a, b) => a - b);
    grupoMemoria.classList.toggle("hidden", memorias.length < 2);
    filtroMemoria.innerHTML = memorias.map(m => {
      const ativo = estado.memoria === String(m);
      return `<button type="button" data-memoria="${m}" aria-pressed="${ativo}" class="${chipClasse(ativo)}">${m >= 1024 ? m / 1024 + "TB" : m + "GB"}</button>`;
    }).join("");
    filtroPreco.innerHTML = FAIXAS.map(f => {
      const ativo = estado.preco === f.id;
      return `<button type="button" data-preco="${f.id}" aria-pressed="${ativo}" class="${chipClasse(ativo)}">${f.nome}</button>`;
    }).join("");
    checkEstoque.checked = estado.estoque;
    selectOrdenacao.value = estado.ordem;

    // Pílulas dos filtros escolhidos, com "x" para tirar
    const ativos = [];
    if (estado.memoria) ativos.push({ t: (Number(estado.memoria) >= 1024 ? Number(estado.memoria) / 1024 + "TB" : estado.memoria + "GB"), k: "memoria" });
    if (estado.preco) { const f = FAIXAS.find(x => x.id === estado.preco); if (f) ativos.push({ t: f.nome, k: "preco" }); }
    if (estado.q) ativos.push({ t: `Busca: "${estado.q}"`, k: "q" });
    filtrosAtivos.classList.toggle("hidden", !ativos.length);
    filtrosAtivos.innerHTML = ativos.map(a => `<button type="button" data-tirar="${a.k}" class="${CHIP} bg-[#e8f0fa] border-[#b8d0ea] text-[#0052A5]">${esc(a.t)} ${K.icone("fechar")}<span class="sr-only">(remover)</span></button>`).join("") +
      (ativos.length > 1 ? `<button type="button" data-tirar="tudo" class="min-h-[44px] px-2 text-sm font-semibold text-[#0052A5] underline cursor-pointer">Limpar filtros</button>` : "");
    const n = ativos.filter(a => a.k !== "q").length;
    qtdFiltros.textContent = n; qtdFiltros.classList.toggle("hidden", !n);
  }

  // ---------- Títulos, trilha e dados da página ----------
  const introDepartamento = document.getElementById("introDepartamento");
  function definirCabecalho(parecidos, correcao) {
    const dep = C.DEPARTAMENTOS.find(d => d.id === estado.dep);
    const marca = estado.marca ? C.nomeMarca(estado.marca) : "";
    let titulo = "Celulares, notebooks e eletrônicos em Goiânia";
    if (estado.q) titulo = correcao ? `Mostrando resultados para "${correcao}"` : parecidos ? `Nada exato para "${estado.q}" — veja parecidos` : `Resultados para "${estado.q}"`;
    else if (dep) titulo = C.tituloDepartamento(dep, marca);
    else if (marca) titulo = `Produtos ${marca}`;
    tituloResultados.textContent = titulo;
    // Abertura conforme os produtos de agora (departamento todo sem valor, marcas com preço); enquanto carrega, vale a do servidor
    if (dep && !estado.q) {
      if (situacao === "pronto") introDepartamento.textContent = C.introDepartamento(dep, produtos.filter(p => C.noDepartamento(p, dep.id) && (!estado.marca || p.marca === estado.marca)), estado.marca);
      else if (!introDepartamento.textContent) introDepartamento.textContent = C.introDepartamento(dep, null, estado.marca);
    } else introDepartamento.textContent = "";
    introDepartamento.classList.toggle("hidden", !(dep && !estado.q));

    const passos = [`<a href="/" data-rota class="underline hover:text-[#0052A5] inline-flex items-center min-h-[44px] min-w-[44px]">Início</a>`];
    if (dep) passos.push(marca ? `<a href="${C.urlDepartamento(dep.id)}" data-rota class="underline hover:text-[#0052A5] inline-flex items-center min-h-[44px]">${esc(dep.nome)}</a>` : `<span aria-current="page">${esc(dep.nome)}</span>`);
    if (dep && marca) passos.push(`<span aria-current="page">${esc(marca)}</span>`);
    trilha.innerHTML = passos.join(` <span aria-hidden="true">›</span> `);
    trilha.classList.toggle("hidden", !dep);

    const tituloPagina = dep
      ? `${marca ? `${dep.nome} ${marca} em Goiânia` : dep.titulo} | Bueno Assistência Técnica`
      : "Bueno Assistência Técnica | Celulares e eletrônicos em Goiânia";
    document.title = estado.q ? `Busca: ${estado.q} | Bueno Assistência Técnica` : tituloPagina;
    const canonica = document.querySelector('link[rel="canonical"]');
    if (canonica) canonica.href = C.SITE + (dep ? C.urlDepartamento(dep.id, estado.marca) : "/");
  }

  // ---------- Renderização ----------

  // ---------- Renderização ----------
  function renderizarProdutos() {
    renderizarMenu();
    if ($("viewCatalogo").classList.contains("hidden")) return; // em /privacidade e /termos a vitrine fica escondida
    const naInicial = !estado.dep && !estado.marca && !estado.q && !estado.memoria && !estado.preco && !estado.estoque;
    const cat = naInicial ? estado.cat : "";
    secoesInicio.classList.toggle("hidden", !naInicial || !!cat);
    focoInicio.classList.toggle("hidden", !cat);
    if ($("secaoServicos")) $("secaoServicos").classList.toggle("hidden", !naInicial);
    secaoResultados.classList.toggle("hidden", naInicial);
    tituloInicio.classList.toggle("hidden", !naInicial);
    palco.classList.toggle("hidden", !naInicial);
    mosaico.classList.toggle("hidden", !naInicial);
    $("botaoVoltar").classList.toggle("hidden", naInicial);
    if (!naInicial) K.marcarCategoria($("barraCategorias"), estado.dep);
    if (naInicial) { desenharPalco(); K.marcarCategoria(mosaico, cat); }
    if (cat) focoInicio.innerHTML = situacao === "pronto" ? K.focoHTML(produtos, cat) : situacao === "falhou" ? K.avisoFalha() : `<div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">${K.gradeEsqueleto()}</div>`;
    renderizarOfertas(naInicial);
    const gradeDoServidorValida = !!vitrineGrid.dataset.ssr && montarEndereco() === enderecoGradeServidor;
    if (situacao !== "pronto") {
      definirCabecalho(false);
      if (naInicial && secoesInicio.dataset.ssr) { K.iniciarCarrosseis(secoesInicio); return; } // a do servidor vale enquanto isso
      if (!naInicial && gradeDoServidorValida) return;
      if (situacao === "falhou") {
        if (naInicial) secoesInicio.innerHTML = K.avisoFalha(); else vitrineGrid.innerHTML = K.avisoFalha();
        contadorProdutos.textContent = "";
      } else if (naInicial) secoesInicio.innerHTML = K.secoesEsqueleto();
      else { vitrineGrid.innerHTML = K.gradeEsqueleto(); delete vitrineGrid.dataset.ssr; contadorProdutos.textContent = "Carregando produtos…"; }
      return;
    }
    if (naInicial) {
      if (!(secoesInicio.dataset.ssr && dadosIguaisAoServidor)) {
        delete secoesInicio.dataset.ssr;
        secoesInicio.innerHTML = K.secoesIniciaisHTML(produtos);
      }
      definirCabecalho(false);
      K.iniciarCarrosseis(secoesInicio);
      return;
    }

    // 1) departamento  2) busca  3) marca, memória, preço, estoque
    let base = produtos.filter(p => !estado.dep || C.noDepartamento(p, estado.dep));
    const { itens, parecidos, correcao } = buscar(base, estado.q);
    chipsFiltros(itens);
    const faixa = FAIXAS.find(f => f.id === estado.preco);
    const filtrados = itens.filter(p =>
      (!estado.marca || p.marca === estado.marca) &&
      (!estado.memoria || String(p.memoria) === estado.memoria) &&
      (!faixa || (temPreco(p) && p.preco >= faixa.min && p.preco < faixa.max)) &&
      (!estado.estoque || estaDisponivel(p)));
    const grupos = ordenar(agrupar(filtrados));

    definirCabecalho(parecidos, correcao);
    contadorProdutos.textContent = K.contagemTexto(grupos);
    if (gradeDoServidorValida && dadosIguaisAoServidor && grupos.length) return; // mesma lista do servidor: não redesenha
    delete vitrineGrid.dataset.ssr;

    if (!grupos.length) {
      // "Baixou de preço" sem promoção e sem filtro ligado: não há filtro para tirar
      const semPromocao = estado.dep === "promocao-do-dia" && !(estado.q || estado.marca || estado.memoria || estado.preco || estado.estoque);
      if (semPromocao) introDepartamento.classList.add("hidden");
      vitrineGrid.innerHTML = `
        <div class="col-span-full text-center py-10 px-4">
          <p class="text-lg font-bold mb-1">${semPromocao ? "Nenhum produto baixou de preço agora" : "Nenhum produto com esses filtros"}</p>
          <p class="text-sm text-slate-500 mb-4">${semPromocao ? "Veja os departamentos ou chame no WhatsApp que a gente procura para você." : "Tire algum filtro ou veja um destes departamentos. Se não achar, chame no WhatsApp que a gente procura para você."}</p>
          <div class="flex flex-wrap justify-center gap-2">
            ${estado.memoria || estado.preco || estado.estoque || estado.marca ? `<button type="button" data-tirar="tudo" class="${chipClasse(true)}">Limpar filtros</button>` : ""}
            ${departamentosVisiveis().map(d => `<a href="${C.urlDepartamento(d.id)}" data-rota class="${chipClasse(false)}">${esc(d.nome)}</a>`).join("")}
            <a href="#secaoContato" class="${chipClasse(false)}">Pedir um modelo</a>
          </div>
        </div>`;
      return;
    }
    vitrineGrid.innerHTML = grupos.map((g, i) => K.cardGrupo(g, i)).join("");
    suavizarGrade();
  }


  // Filtrou, ordenou ou trocou de categoria: a grade nova entra em 200 ms (nada na primeira abertura nem com "menos movimento")
  let gradeJaMudou = false;
  function suavizar(el) {
    if (el.animate && !reduzirMovimento.matches)
      el.animate([{ opacity: .3, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 200, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  }
  function suavizarGrade() {
    if (gradeJaMudou) suavizar(vitrineGrid);
    gradeJaMudou = true;
  }

  // Palco e departamentos: vêm prontos do servidor; só redesenha se os produtos mudaram
  function desenharPalco() {
    if (!mosaico.firstElementChild) mosaico.innerHTML = K.mosaicoHTML();
    if (situacao === "pronto" && !(palco.dataset.ssr && dadosIguaisAoServidor)) {
      delete palco.dataset.ssr;
      palco.innerHTML = K.palcoHTML(produtos);
    }
    K.iniciarPalco(palco);
  }

  function mudar(alteracoes, { novo = false, rolar = false } = {}) {
    Object.assign(estado, alteracoes);
    if (estado.marca && !estado.dep && C.MARCAS_MENU.includes(estado.marca)) estado.dep = "celulares";
    atualizarEndereco(novo);
    navegarPara("catalogo", null, false);
    renderizarProdutos();
    if (rolar) document.getElementById("tituloResultados").scrollIntoView({ block: "start", behavior: reduzirMovimento.matches ? "auto" : "smooth" });
  }


  // ---------- Produtos: rota do próprio site (/api/produtos, com cache); se ela falhar, direto do banco ----------
  // Cada tentativa espera no máximo 8 s: depois disso a página mostra o aviso com o WhatsApp.
  async function lerLista(url, opcoes, ms) {
    const r = await C.buscarComLimite(url, opcoes, ms);
    if (!r.ok) throw new Error(String(r.status));
    const data = await r.json();
    if (!Array.isArray(data) || !data.length) throw new Error("vazio");
    return data;
  }
  async function carregarProdutosDoBanco() {
    try {
      let data;
      const inicio = Date.now();
      try { data = await lerLista("/api/produtos", {}, 8000); }
      catch (e) {
        const resta = 8000 - (Date.now() - inicio); // no total, no máximo ~8 s de espera
        if (resta < 1500) throw e;
        data = await lerLista(`${SUPABASE_URL}/rest/v1/produtos?select=${C.CAMPOS_VITRINE}&ativo=eq.true&order=ordem.asc`, { headers: { apikey: SUPABASE_CHAVE_PUBLICA } }, resta);
      }
      const visiveis = data.filter(p => C.temFoto(p) && C.departamentoDe(p)); // celulares de botão e produtos sem foto ficam fora
      dadosIguaisAoServidor = !!assinaturaServidor && C.assinaturaProdutos(visiveis) === assinaturaServidor;
      produtos = visiveis.map(K.preparar).filter(p => p.dep);
      situacao = "pronto";
    } catch (e) {
      situacao = "falhou";
    }
    renderizarProdutos();
  }

  // ---------- Ofertas do dia (tabela ofertas_dia: o banco só devolve as de hoje) ----------
  let ofertas = [];
  const secaoOfertas = $("ofertasDia");
  function cardOferta(o, i) {
    const preco = o.preco ? Number(o.preco) : null;
    const item = { nome: o.titulo, info: (o.detalhes || []).join(" • "), preco };
    return `
      <article class="snap-start shrink-0 w-44 sm:w-56 flex flex-col cartao">
        <div class="relative w-full aspect-[4/5] bg-slate-100 overflow-hidden">
          <img src="${esc(o.foto_url)}" alt="${esc(o.titulo)}" width="400" height="500" decoding="async" ${i < 2 ? 'loading="eager"' : 'loading="lazy"'} class="absolute inset-0 w-full h-full object-cover">
          ${o.selo ? `<span class="absolute top-2 left-2 bg-red-600 text-white text-[11px] font-extrabold px-2 py-1 rounded-full shadow">${esc(o.selo)}</span>` : ""}
        </div>
        <div class="flex flex-col flex-grow p-3 gap-1.5">
          <h3 class="text-sm font-bold leading-snug">${esc(o.titulo)}</h3>
          <p class="text-[11px] text-slate-500 leading-snug">${esc(item.info)}</p>
          <div class="mt-auto pt-1">
            ${preco !== null ? `<span class="block h-7">${precoHTML(preco)}</span>` : `<span class="block text-base font-bold text-slate-600">Consultar disponibilidade</span>`}
          </div>
          ${preco !== null
            ? `<a href="${esc(C.linkWhatsApp(item))}" data-oferta="${esc(o.id)}" target="_blank" rel="noopener noreferrer" class="${K.BOTAO_CARTAO}">${WA_SVG} Pedir<span class="sr-only"> ${esc(o.titulo)} no WhatsApp</span></a>`
            : `<a href="${esc(C.linkWhatsApp(item))}" data-oferta="${esc(o.id)}" target="_blank" rel="noopener noreferrer" class="${K.BOTAO_AVISE}">${WA_SVG} Consultar</a>`}
        </div>
      </article>`;
  }
  function renderizarOfertas(naInicial) {
    const mostrar = naInicial && ofertas.length > 0;
    secaoOfertas.classList.toggle("hidden", !mostrar);
    if (!mostrar) return;
    const hoje = new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "America/Sao_Paulo" });
    secaoOfertas.innerHTML = `
      <div class="flex items-center justify-between gap-3 mb-3">
        <div class="min-w-0">
          <h2 id="tituloOfertas" class="text-lg sm:text-xl font-extrabold">${K.icone("fogo")} Ofertas do dia</h2>
          <span class="block text-xs text-slate-500">Só hoje, ${hoje} • ${ofertas.length} ${ofertas.length === 1 ? "oferta" : "ofertas"}</span>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button type="button" data-pausar="carrossel-ofertas" aria-pressed="false" aria-label="Pausar o carrossel de ofertas" class="hidden w-11 h-11 rounded-full border border-slate-300 bg-white text-base font-bold text-[#0052A5] hover:bg-slate-100 cursor-pointer"><span aria-hidden="true">${K.icone("pausa")}</span></button>
          <button type="button" data-rolar="carrossel-ofertas" data-dir="-1" aria-label="Ofertas anteriores" class="w-11 h-11 rounded-full border border-slate-300 bg-white text-xl font-bold text-[#0052A5] hover:bg-slate-100 cursor-pointer">${K.icone("esquerda")}</button>
          <button type="button" data-rolar="carrossel-ofertas" data-dir="1" aria-label="Mais ofertas" class="w-11 h-11 rounded-full border border-slate-300 bg-white text-xl font-bold text-[#0052A5] hover:bg-slate-100 cursor-pointer">${K.icone("direita")}</button>
        </div>
      </div>
      <div id="carrossel-ofertas" data-auto class="flex gap-3 overflow-x-auto no-scrollbar snap-x scroll-smooth pb-1">
        ${ofertas.map(cardOferta).join("")}
      </div>`;
    K.iniciarCarrosseis(secaoOfertas);
  }
  async function carregarOfertas() {
    try {
      // Pelo cache do site (/api/ofertas, 2 min); se falhar, direto do banco
      let r = await C.buscarComLimite("/api/ofertas", {}, 5000).catch(() => null);
      if (!r || !r.ok) r = await C.buscarComLimite(`${SUPABASE_URL}/rest/v1/ofertas_dia?select=id,ordem,titulo,detalhes,preco,selo,foto_url&order=ordem.asc`, { headers: { apikey: SUPABASE_CHAVE_PUBLICA } }, 8000);
      if (!r.ok) return;
      const data = await r.json();
      ofertas = Array.isArray(data) ? data : [];
      renderizarProdutos();
    } catch (e) { /* sem ofertas */ }
  }
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-oferta]");
    if (!a) return;
    const o = ofertas.find(x => x.id === a.dataset.oferta);
    if (!o) return;
    fetch(`${SUPABASE_URL}/rest/v1/interesses`, {
      method: "POST", keepalive: true, headers: { ...cabecalhosBanco, Prefer: "return=minimal" },
      body: JSON.stringify({ tipo: "clique", produto_id: null, produto_nome: ("Oferta do dia: " + o.titulo).slice(0, 120) })
    }).catch(() => {});
    if (window.fbq) fbq("track", "Contact");
  });

  function registrarClique(id) {
    const item = produtos.find(p => String(p.id ?? p.nome) === String(id));
    if (!item) return;
    fetch(`${SUPABASE_URL}/rest/v1/interesses`, {
      method: "POST", keepalive: true, headers: { ...cabecalhosBanco, Prefer: "return=minimal" },
      body: JSON.stringify({ tipo: "clique", produto_id: item.id ?? null, produto_nome: item.nome.slice(0, 120) })
    }).catch(() => {});
    if (window.fbq) fbq("track", "Contact");
  }


  // ---------- Formulário "Não achou o que procura?" ----------
  // Versão do texto de autorização (caixinha do formulário em modelo.html). Mudou o texto? Troque a versão:
  // o banco guarda a versão, a data e a hora do consentimento junto com o contato (LGPD, art. 8º).
  const VERSAO_CONSENTIMENTO = "contato-v3;termos-2026-12-19"; // v3 (22/12/2026): caixa separada de aceite dos Termos (versão de 19/12) e idade
  // WhatsApp: formata enquanto digita, aceita com ou sem traço e avisa perto do campo quando falta o DDD
  const campoTelefone = $("contatoTelefone"), erroTelefone = $("contatoTelefoneErro");
  // Número colado da agenda: tira o +55, o zero da frente e o código da operadora (0 15 62...)
  const soDigitos = C.digitosTelefone;
  function formatarTelefone(d) {
    if (d.length <= 2) return d ? `(${d}` : "";
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  }
  const telefoneValido = d => !C.erroTelefone(d);
  function mostrarErroTelefone(msg) {
    erroTelefone.textContent = msg || "";
    erroTelefone.classList.toggle("hidden", !msg);
    campoTelefone.setAttribute("aria-invalid", msg ? "true" : "false");
    campoTelefone.classList.toggle("border-red-600", !!msg);
  }
  campoTelefone.addEventListener("input", () => {
    const d = soDigitos(campoTelefone.value);
    campoTelefone.value = formatarTelefone(d);
    if (telefoneValido(d)) mostrarErroTelefone("");
  });
  campoTelefone.addEventListener("blur", () => {
    const d = soDigitos(campoTelefone.value);
    if (d && !telefoneValido(d)) mostrarErroTelefone(C.erroTelefone(d));
  });

  $("contatoNome").addEventListener("input", e => { if (e.target.value.trim()) { $("contatoNomeErro").classList.add("hidden"); e.target.setAttribute("aria-invalid", "false"); e.target.classList.remove("border-red-600"); } });
  $("contatoConsentimento").addEventListener("change", e => { if (e.target.checked) { $("contatoConsentimentoErro").classList.add("hidden"); e.target.setAttribute("aria-invalid", "false"); } });
  $("contatoTermos").addEventListener("change", e => { if (e.target.checked) { $("contatoTermosErro").classList.add("hidden"); e.target.setAttribute("aria-invalid", "false"); } });

  document.getElementById("formContato").addEventListener("submit", async e => {
    e.preventDefault();
    const status = $("contatoStatus");
    const botao = e.target.querySelector("button[type=submit]");
    const nome = $("contatoNome").value.trim(), digitos = soDigitos(campoTelefone.value), mensagem = $("contatoMensagem").value.trim();
    const mostrar = (txt, ok) => { status.textContent = txt; status.className = "text-sm font-semibold " + (ok ? "text-[#007600]" : "text-red-700"); };
    // Avisos em português perto do campo (o balão do navegador some sozinho e muda de aparelho para aparelho)
    const campoNome = $("contatoNome"), erroNome = $("contatoNomeErro");
    const caixa = $("contatoConsentimento"), erroCaixa = $("contatoConsentimentoErro");
    const avisar = (campo, erroEl, msg) => {
      erroEl.textContent = msg || ""; erroEl.classList.toggle("hidden", !msg);
      campo.setAttribute("aria-invalid", msg ? "true" : "false");
    };
    avisar(campoNome, erroNome, nome ? "" : "Escreva seu nome.");
    if (!nome) campoNome.classList.add("border-red-600"); else campoNome.classList.remove("border-red-600");
    if (!telefoneValido(digitos)) mostrarErroTelefone(C.erroTelefone(digitos));
    avisar(caixa, erroCaixa, caixa.checked ? "" : "Marque a autorização para podermos te chamar.");
    const termos = $("contatoTermos");
    avisar(termos, $("contatoTermosErro"), termos.checked ? "" : "Marque que você aceita os Termos de Uso.");
    if (!nome) { campoNome.focus(); return; }
    if (!telefoneValido(digitos)) { campoTelefone.focus(); return; }
    if (!caixa.checked) { caixa.focus(); return; }
    if (!termos.checked) { termos.focus(); return; }
    const telefone = formatarTelefone(digitos);
    botao.disabled = true;
    let erro = null;
    try {
      const r = await C.buscarComLimite(`${SUPABASE_URL}/rest/v1/interesses`, { method: "POST", headers: { ...cabecalhosBanco, Prefer: "return=minimal" }, body: JSON.stringify({ tipo: "contato", nome, telefone, mensagem: mensagem || null, consentimento_versao: VERSAO_CONSENTIMENTO }) });
      if (!r.ok) erro = (await r.json().catch(() => ({}))).message || "erro";
    } catch (err) { erro = "erro"; }
    botao.disabled = false;
    if (erro) { mostrar(/Muitos envios/.test(erro) ? "Você já enviou alguns pedidos agora. Aguarde um pouco ou chame no WhatsApp (62) 98470-2051." : "Não foi possível enviar agora. Seus dados continuam no formulário; tente de novo ou chame no WhatsApp (62) 98470-2051.", false); return; }
    e.target.reset();
    mostrarErroTelefone("");
    const loja = K.situacaoLoja();
    mostrar("Recebemos seu pedido! Respondemos pelo WhatsApp no horário de atendimento: segunda a sexta, das 8h às 17h, e sábado, das 8h às 14h." + (loja.fechados ? ` Não atendemos em ${loja.fechados}; voltamos ${loja.volta}.` : ""), true);
    if (window.fbq) fbq("track", "Lead");
  });


  // ---------- Sugestões enquanto digita ----------
  let tempoBusca = null;
  function mostrarSugestoes() {
    const termo = inputBusca.value.trim();
    if (!termo) { sugestoes.innerHTML = K.atalhosBuscaHTML(); sugestoes.classList.remove("hidden"); return; }
    if (termo.length < 2) { sugestoes.classList.add("hidden"); return; }
    const deps = C.DEPARTAMENTOS.filter(d => C.palavrasBusca(termo).every(w => C.bate(C.semAcento(d.nome + " " + d.busca), w)));
    const grupos = agrupar(buscar(produtos, termo).itens).sort((a, b) => a.esgotado - b.esgotado).slice(0, 6); // esgotados no fim (dono, 21/12/2026)
    if (!grupos.length && !deps.length) { sugestoes.classList.add("hidden"); return; }
    sugestoes.innerHTML = K.sugestoesHTML(termo, deps, grupos);
    sugestoes.classList.remove("hidden");
  }
  inputBusca.addEventListener("focus", mostrarSugestoes);
  inputBusca.addEventListener("input", () => { clearTimeout(tempoBusca); tempoBusca = setTimeout(mostrarSugestoes, 120); });
  inputBusca.addEventListener("keydown", e => { if (e.key === "Escape") sugestoes.classList.add("hidden"); });
  document.addEventListener("click", e => { if (!e.target.closest("#formBusca")) sugestoes.classList.add("hidden"); });
  $("formBusca").addEventListener("submit", e => {
    e.preventDefault();
    sugestoes.classList.add("hidden");
    inputBusca.blur();
    // A busca do topo procura no site todo, também dentro de um departamento (dono, 29/12/2026)
    const q = inputBusca.value.trim();
    mudar({ q, dep: q ? "" : estado.dep, marca: "", memoria: "", preco: "" }, { novo: true, rolar: true });
  });

  // ---------- Cliques: links internos sem recarregar, filtros, WhatsApp ----------
  document.addEventListener("click", e => {
    const wa = e.target.closest("a[data-pid]");
    if (wa) registrarClique(wa.dataset.pid);
    // Barra da página inicial: mostra só a categoria tocada; tocar nela de novo (ou em "Ver todas") traz as outras de volta
    const tocada = e.target.closest("a[data-cat],[data-ver-todas]");
    if (tocada && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
      e.preventDefault();
      const escolhida = tocada.dataset.dep || "";
      mudar({ cat: escolhida === estado.cat ? "" : escolhida }, { novo: true });
      const painel = estado.cat ? focoInicio : secoesInicio;
      suavizar(painel);
      if (!tocada.isConnected) mosaico.querySelector("a").focus({ preventScroll: true }); // o "Ver todas" saiu da tela
      painel.scrollIntoView({ block: "start", behavior: reduzirMovimento.matches ? "auto" : "smooth" });
      return;
    }
    const rota = e.target.closest("a[data-rota]");
    if (rota && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
      e.preventDefault();
      sugestoes.classList.add("hidden");
      history.pushState({ bueno: 1 }, "", rota.getAttribute("href"));
      lerEndereco();
      inputBusca.value = estado.q;
      navegarPara("catalogo", null, false);
      renderizarProdutos();
      if (rota.closest("#trilha, #vitrineGrid, #sugestoesBusca, #secoesInicio, #focoInicio, footer") && !secaoResultados.classList.contains("hidden")) tituloResultados.scrollIntoView({ block: "start" });
      else rolarParaTopo();
      return;
    }
    const b = e.target.closest("[data-marca],[data-memoria],[data-preco],[data-tirar]");
    if (!b) return;
    if (b.dataset.marca !== undefined) mudar({ marca: b.dataset.marca });
    else if (b.dataset.memoria !== undefined) mudar({ memoria: estado.memoria === b.dataset.memoria ? "" : b.dataset.memoria });
    else if (b.dataset.preco !== undefined) mudar({ preco: estado.preco === b.dataset.preco ? "" : b.dataset.preco });
    else if (b.dataset.tirar === "tudo") { inputBusca.value = ""; mudar({ memoria: "", preco: "", estoque: false, marca: "", q: "" }); }
    else if (b.dataset.tirar === "q") { inputBusca.value = ""; mudar({ q: "" }); }
    else mudar({ [b.dataset.tirar]: b.dataset.tirar === "estoque" ? false : "" });
  });
  checkEstoque.addEventListener("change", () => mudar({ estoque: checkEstoque.checked }));
  selectOrdenacao.addEventListener("change", () => mudar({ ordem: ["menor", "maior", "novidades"].includes(selectOrdenacao.value) ? selectOrdenacao.value : "destaques" }));
  selectBuscaCategoria.addEventListener("change", () => { if (!inputBusca.value.trim()) mudar({ dep: selectBuscaCategoria.value, marca: "" }, { novo: true }); });
  botaoFiltros.addEventListener("click", () => {
    const abrir = painelFiltros.classList.contains("hidden");
    painelFiltros.classList.toggle("hidden", !abrir);
    painelFiltros.classList.toggle("flex", abrir);
    botaoFiltros.setAttribute("aria-expanded", String(abrir));
  });
  window.addEventListener("popstate", () => { lerEndereco(); inputBusca.value = estado.q; navegarPara(paginaLegalDoEndereco() || "catalogo", null, false); renderizarProdutos(); });

  // ---------- Navegação entre Vitrine, Política de Privacidade e Termos ----------
  const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
  function rolarParaTopo() { window.scrollTo({ top: 0, behavior: reduzirMovimento.matches ? "auto" : "smooth" }); }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-rolar]");
    if (!b) return;
    const faixa = document.getElementById(b.dataset.rolar);
    faixa.scrollBy({ left: Number(b.dataset.dir) * faixa.clientWidth * 0.85, behavior: reduzirMovimento.matches ? "auto" : "smooth" });
  });
  const topoFixo = $("inicio");
  const gravarTopo = altura => document.documentElement.style.setProperty("--altura-topo", (altura + 8) + "px");
  const medirTopo = () => gravarTopo(topoFixo.offsetHeight);
  // O ResizeObserver mede com o layout já pronto (sem reflow forçado na abertura) e sempre que o topo muda de altura;
  // a gravação fica para o quadro seguinte, para não invalidar o layout no meio das outras medições
  if ("ResizeObserver" in window) new ResizeObserver(() => { const altura = topoFixo.offsetHeight; requestAnimationFrame(() => gravarTopo(altura)); }).observe(topoFixo);
  else { medirTopo(); window.addEventListener("resize", medirTopo); }

  // Botões com data-ir="topo" (rodapé) ou "catalogo"
  document.addEventListener("click", e => {
    const alvo = e.target.closest("[data-ir]");
    if (!alvo) return;
    if (alvo.dataset.ir === "topo") rolarParaTopo(); else navegarPara(alvo.dataset.ir, e);
  });

  // Privacidade e Termos agora são páginas próprias (/privacidade e /termos, geradas no servidor).
  // Aqui só se mostra a parte certa quando a pessoa volta ou avança no histórico sem recarregar.
  function paginaLegalDoEndereco() {
    const caminho = location.pathname.replace(/\/+$/, "");
    return ["/privacidade", "/termos", "/assistencia", "/duvidas"].includes(caminho) ? caminho.slice(1) : "";
  }
  function navegarPara(pagina, e, rolar = true) {
    if (e) e.preventDefault();
    $("viewCatalogo").classList.toggle("hidden", pagina !== "catalogo");
    $("viewAssistencia").classList.toggle("hidden", pagina !== "assistencia");
    $("viewDuvidas").classList.toggle("hidden", pagina !== "duvidas");
    $("viewPrivacidade").classList.toggle("hidden", pagina !== "privacidade");
    $("viewTermos").classList.toggle("hidden", pagina !== "termos");
    if (pagina !== "catalogo") $("botaoVoltar").classList.remove("hidden");
    // Nas políticas o véu dos cookies sai: a pessoa precisa ler antes de escolher
    document.body.classList.toggle("lendo-politica", pagina === "privacidade" || pagina === "termos");
    if (rolar) rolarParaTopo();
  }

  // ---------- Botão flutuante do WhatsApp: some quando estiver em cima de um botão "Pedir" ----------
  // No celular, ao rolar a vitrine, o círculo verde passava por cima do "Pedir" dos cartões da direita.
  function iniciarBotaoFlutuante() {
    const flutuante = $("botaoFlutuante");
    if (!flutuante || !document.elementsFromPoint) return;
    let pedido = false;
    const conferir = () => {
      pedido = false;
      const r = flutuante.getBoundingClientRect();
      if (!r.width) return;
      const pontos = [[r.left + r.width / 2, r.top + r.height / 2], [r.left + 4, r.top + 4], [r.right - 4, r.top + 4], [r.left + 4, r.bottom - 4], [r.right - 4, r.bottom - 4]];
      const cobre = pontos.some(([x, y]) => document.elementsFromPoint(x, y).some(el => el !== flutuante && !flutuante.contains(el) && el.closest("a[data-pid], a[data-oferta], #secaoContato button, #avisoCookies, .palco-botoes a, .palco-controles button, #viewAssistencia a, [data-virar]")));
      flutuante.classList.toggle("opacity-0", cobre);
      flutuante.classList.toggle("pointer-events-none", cobre);
      if (cobre) flutuante.setAttribute("tabindex", "-1"); else flutuante.removeAttribute("tabindex");
    };
    const agendar = () => { if (!pedido) { pedido = true; requestAnimationFrame(conferir); } };
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", agendar);
    document.addEventListener("scroll", agendar, { passive: true, capture: true }); // carrosséis que rolam para o lado
    setTimeout(agendar, 1500);
  }

  // ---------- Início ----------
  // Links antigos (/#privacidade, /#termos) vão para as páginas novas
  if (location.hash === "#privacidade") { location.replace("/privacidade"); return; }
  if (location.hash === "#termos") { location.replace("/termos"); return; }
  lerEndereco();
  enderecoGradeServidor = C.urlDepartamento(estado.dep, estado.marca);
  inputBusca.value = estado.q;
  K.iniciarFaixaAvisos();
  K.iniciarEsmaecer();
  K.iniciarVoltar();
  K.iniciarLuzDosCartoes();
  if (paginaLegalDoEndereco()) navegarPara(paginaLegalDoEndereco(), null, false);
  else renderizarProdutos();
  iniciarBotaoFlutuante();
  carregarProdutosDoBanco();
  carregarOfertas();
})();
