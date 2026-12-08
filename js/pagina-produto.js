/* Página de produto (/produto/...), gerada por api/produto.js. Depende de /js/catalogo.js. */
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
})();
