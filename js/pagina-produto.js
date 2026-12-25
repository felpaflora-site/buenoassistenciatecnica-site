/* Página de produto (/produto/...), gerada por api/produto.js. Depende de /js/catalogo.js e /js/cartoes.js. */
(function () {
  var SUPABASE_URL = "https://qfsrexipmzuyoszusruf.supabase.co";
  var CHAVE_PUBLICA = "sb_publishable_pb7oGB8aXvR40E8Oe6-O3A_N96Rn92c";

  // Foto que não carrega: troca pela imagem reserva da marca
  document.addEventListener("error", function (e) {
    var img = e.target;
    if (img.tagName === "IMG" && !img.dataset.reserva && window.Catalogo) { img.dataset.reserva = "1"; img.src = Catalogo.imagemReserva(img.alt); }
  }, true);

  // Registra o interesse (anônimo) quando a pessoa toca em "Pedir no WhatsApp"
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-pid]");
    if (!a) return;
    fetch(SUPABASE_URL + "/rest/v1/interesses", {
      method: "POST", keepalive: true,
      headers: { apikey: CHAVE_PUBLICA, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ tipo: "clique", produto_id: Number(a.dataset.pid), produto_nome: String(a.dataset.nome || "").slice(0, 120) })
    }).catch(function () {});
    if (window.fbq) fbq("track", "Contact");
  });

  // Botão "Voltar ao início" do rodapé
  document.addEventListener("click", function (e) {
    var alvo = e.target.closest('[data-ir="topo"]');
    if (!alvo) return;
    var reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduzir ? "auto" : "smooth" });
  });

  // "Voltar aos resultados" mantém busca e filtros de onde a pessoa veio
  var voltar = document.getElementById("voltarResultados");
  if (voltar && document.referrer) {
    var origem = new URL(document.referrer);
    if (origem.origin === location.origin && !/\/produto\//.test(origem.pathname)) {
      voltar.href = document.referrer;
      voltar.addEventListener("click", function (e) { if (history.length > 1) { e.preventDefault(); history.back(); } });
    }
  }

  // Galeria: tocar numa miniatura troca a foto grande
  var principal = document.getElementById("fotoPrincipal");
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-foto],[data-360]");
    if (!b || !principal) return;
    // Miniatura "360°" volta ao aparelho que gira; as outras mostram a foto parada
    var giro = document.querySelector('[data-giro="360"]'), virar = document.querySelector("[data-virar]");
    if (giro) {
      var em360 = b.hasAttribute("data-360");
      giro.classList.toggle("hidden", !em360);
      if (virar) virar.classList.toggle("hidden", !em360);
      principal.classList.toggle("hidden", em360);
      var b360 = document.querySelector("[data-360]");
      b360.classList.toggle("border-[#0052A5]", em360); b360.classList.toggle("border-slate-200", !em360);
      if (em360) {
        document.querySelectorAll("[data-foto]").forEach(function (x) { x.classList.remove("border-[#0052A5]"); x.classList.add("border-slate-200"); x.removeAttribute("aria-current"); });
        return;
      }
    }
    var nova = new URL(b.getAttribute("data-foto") || "", location.href);
    if (nova.protocol !== "https:" && nova.origin !== location.origin) return; // só fotos do site ou https
    var ss = b.getAttribute("data-srcset") || "";
    if (ss) principal.setAttribute("srcset", ss); else principal.removeAttribute("srcset");
    principal.src = nova.href;
    document.querySelectorAll("[data-foto]").forEach(function (x) {
      var atual = x === b;
      x.classList.toggle("border-[#0052A5]", atual); x.classList.toggle("border-slate-200", !atual);
      if (atual) x.setAttribute("aria-current", "true"); else x.removeAttribute("aria-current");
    });
  });

  var K = window.Cartoes, C = window.Catalogo;
  if (!K || !C) return;
  K.iniciarFaixaAvisos();
  K.iniciarEsmaecer();
  K.iniciarVoltar();
  K.iniciarGiro(document.querySelector("[data-giro]"));

  // Busca do topo com sugestões (foto, nome e preço), igual à vitrine. Os produtos só são lidos quando a pessoa usa a busca.
  var input = document.getElementById("buscaProduto"), caixa = document.getElementById("sugestoesBusca");
  var produtos = null, carregando = null, tempo = null;
  function carregar() {
    if (produtos || carregando) return carregando;
    // Lista da rota do próprio site (com cache); espera no máximo 8 s
    carregando = C.buscarComLimite("/api/produtos", {}, 8000)
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (d) { produtos = (Array.isArray(d) ? d : []).filter(C.temFoto).map(K.preparar).filter(function (p) { return p.dep; }); })
      .catch(function () { produtos = []; });
    return carregando;
  }
  function mostrar() {
    var termo = input.value.trim();
    if (!termo) { caixa.innerHTML = K.atalhosBuscaHTML(); caixa.classList.remove("hidden"); return; }
    if (termo.length < 2) { caixa.classList.add("hidden"); return; }
    carregar().then(function () {
      if (input.value.trim() !== termo) return;
      var deps = C.DEPARTAMENTOS.filter(function (d) { return C.palavrasBusca(termo).every(function (w) { return C.bate(C.semAcento(d.nome + " " + d.busca), w); }); });
      var grupos = K.agrupar(K.buscar(produtos, termo).itens).sort(function (a, b) { return a.esgotado - b.esgotado; }).slice(0, 6); // esgotados no fim
      if (!grupos.length && !deps.length) { caixa.classList.add("hidden"); return; }
      caixa.innerHTML = K.sugestoesHTML(termo, deps, grupos);
      caixa.classList.remove("hidden");
    });
  }
  if (input && caixa) {
    input.addEventListener("focus", function () { carregar(); mostrar(); });
    input.addEventListener("input", function () { clearTimeout(tempo); tempo = setTimeout(mostrar, 120); });
    input.addEventListener("keydown", function (e) { if (e.key === "Escape") caixa.classList.add("hidden"); });
    document.addEventListener("click", function (e) { if (!e.target.closest("#formBusca")) caixa.classList.add("hidden"); });
  }
})();
