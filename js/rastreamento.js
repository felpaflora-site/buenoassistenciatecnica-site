/* Aviso de cookies (LGPD / guia da ANPD) + Google Tag Manager + Meta Pixel.
   Modo mais seguro (decisão do dono em 18/12/2026): nenhum arquivo do Google ou da Meta é baixado antes do aceite.
   O GTM só carrega se a pessoa aceitar estatísticas ou anúncios; o Pixel, só se aceitar anúncios.
   Carregado com "defer": não segura o desenho da página.
   LGPD/ANPD (19/12/2026): "Aceitar" e "Rejeitar" com o mesmo destaque; ao revogar, os cookies do Google/Meta são apagados;
   a escolha vale 12 meses e depois o aviso aparece de novo. */
(function () {
  var CHAVE = "bueno-cookies-v1";
  var GTM_ID = "GTM-NQ73JDNP";
  var PIXEL_ID = "1714929703403078";

  var VALIDADE_MS = 365 * 24 * 60 * 60 * 1000; // pergunta de novo a cada 12 meses

  function lerEscolha() {
    var c = null;
    try { c = JSON.parse(localStorage.getItem(CHAVE) || "null"); } catch (e) { return null; }
    if (!c) return null;
    var quando = Date.parse(c.data || "");
    if (!quando || Date.now() - quando > VALIDADE_MS) return null; // escolha vencida (ou sem data): perguntar de novo
    return c;
  }
  function salvarEscolha(c) {
    try { localStorage.setItem(CHAVE, JSON.stringify(c)); } catch (e) { /* navegador sem armazenamento */ }
  }

  // Google Consent Mode v2: tudo negado até o visitante escolher
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  gtag("consent", "default", {
    ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
    analytics_storage: "denied", functionality_storage: "granted", security_storage: "granted",
    wait_for_update: 500
  });

  // Meta Pixel: só a "fila" fica pronta aqui. O arquivo da Meta só é baixado depois que a pessoa
  // aceita os cookies de anúncios (antes disso o navegador não conversa com a Meta).
  !function (f, b, e, v, n) {
    if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
  }(window, document, "script");
  var pixelCarregado = false;
  function carregarPixel() {
    if (pixelCarregado) return;
    pixelCarregado = true;
    var t = document.createElement("script"); t.async = true; t.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(t);
    fbq("init", PIXEL_ID);
    fbq("track", "PageView");
  }

  // Google Tag Manager: só depois do aceite (respeita o Consent Mode acima)
  var gtmCarregado = false;
  function carregarGTM() {
    if (gtmCarregado) return;
    gtmCarregado = true;
    dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
    var j = document.createElement("script");
    j.async = true; j.src = "https://www.googletagmanager.com/gtm.js?id=" + GTM_ID;
    document.head.appendChild(j);
  }

  function aplicar(c) {
    gtag("consent", "update", {
      analytics_storage: c.estatisticas ? "granted" : "denied",
      ad_storage: c.anuncios ? "granted" : "denied",
      ad_user_data: c.anuncios ? "granted" : "denied",
      ad_personalization: c.anuncios ? "granted" : "denied"
    });
    if (c.estatisticas || c.anuncios) carregarGTM();
    if (c.anuncios) { fbq("consent", "grant"); carregarPixel(); }
    else if (pixelCarregado) fbq("consent", "revoke");
  }

  // Apaga os cookies (e marcas no navegador) do Google e da Meta das categorias que a pessoa não aceitou
  var COOKIES_ESTATISTICAS = /^(_ga|_gid|_gat|FPID|FPLC)/;
  var COOKIES_ANUNCIOS = /^(_gcl|_fbp|_fbc|_uet)/;
  function apagarCookies(c) {
    var alvo = function (nome) {
      return (!c.estatisticas && COOKIES_ESTATISTICAS.test(nome)) || (!c.anuncios && COOKIES_ANUNCIOS.test(nome));
    };
    var partes = location.hostname.split(".");
    var dominios = [""];
    for (var i = 0; i < partes.length - 1; i++) dominios.push("; domain=." + partes.slice(i).join("."));
    document.cookie.split(";").forEach(function (item) {
      var nome = item.split("=")[0].trim();
      if (!nome || !alvo(nome)) return;
      dominios.forEach(function (d) { document.cookie = nome + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + d; });
    });
    try {
      for (var k = localStorage.length - 1; k >= 0; k--) {
        var chave = localStorage.key(k);
        if (chave && alvo(chave)) localStorage.removeItem(chave);
      }
    } catch (e) { /* navegador sem armazenamento */ }
  }

  var escolha = lerEscolha();
  if (escolha) aplicar(escolha);
  apagarCookies(escolha || { estatisticas: false, anuncios: false });


  // ---------- Aviso na tela ----------
  var BTN = "min-h-[44px] px-4 rounded-full text-sm font-bold cursor-pointer";
  // Véu forte sobre o site até a pessoa aceitar ou recusar (dono, 24/12/2026). Em /privacidade e /termos ele fica
  // escondido pelo CSS, para a política poder ser lida antes da escolha.
  function veuAberto() {
    var v = document.getElementById("velaCookies");
    return !!v && getComputedStyle(v).display !== "none";
  }
  // Com o véu na tela, o teclado também fica no aviso (Tab não passa para os botões escondidos atrás)
  document.addEventListener("focusin", function (e) {
    var aviso = document.getElementById("avisoCookies");
    if (aviso && veuAberto() && !aviso.contains(e.target)) aviso.focus();
  });
  function velar(ligar) {
    var v = document.getElementById("velaCookies");
    if (ligar && !v) {
      v = document.createElement("div");
      v.id = "velaCookies";
      v.setAttribute("aria-hidden", "true");
      document.body.appendChild(v);
    } else if (!ligar && v) v.remove();
  }

  function montarAviso(abrirPreferencias) {
    var antigo = document.getElementById("avisoCookies");
    if (antigo) antigo.remove();
    var atual = lerEscolha() || { estatisticas: false, anuncios: false };
    var el = document.createElement("section");
    el.id = "avisoCookies";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Aviso de cookies");
    el.setAttribute("tabindex", "-1");
    el.className = "fixed inset-x-0 bottom-0 z-[60] p-3 sm:p-4 aviso-seguro";
    el.innerHTML =
      '<div class="max-w-3xl mx-auto bg-white text-slate-800 rounded-xl shadow-2xl border border-slate-200 p-3 sm:p-4 text-sm">' +
        '<p class="text-slate-700 leading-snug">Com a sua permissão, usamos cookies para contar visitas e medir nossos anúncios. Veja a <a href="/privacidade" class="underline">Política de Privacidade</a>.</p>' +
        '<div id="cookiesPreferencias" class="' + (abrirPreferencias ? "" : "hidden ") + 'mt-2 space-y-1 border-t border-slate-200 pt-2">' +
          '<label class="flex items-center gap-3 min-h-[44px]"><input type="checkbox" checked disabled class="w-5 h-5"><span><strong>Necessários</strong> — sempre ativos</span></label>' +
          '<label class="flex items-center gap-3 min-h-[44px] cursor-pointer"><input id="ckEstatisticas" type="checkbox" class="w-5 h-5 accent-[#0055a5]"' + (atual.estatisticas ? " checked" : "") + '><span><strong>Estatísticas</strong> — quantas pessoas visitam e o que procuram</span></label>' +
          '<label class="flex items-center gap-3 min-h-[44px] cursor-pointer"><input id="ckAnuncios" type="checkbox" class="w-5 h-5 accent-[#0055a5]"' + (atual.anuncios ? " checked" : "") + '><span><strong>Anúncios</strong> — medir e mostrar nossos anúncios no Facebook e Instagram</span></label>' +
        '</div>' +
        '<div class="mt-2 grid grid-cols-3 gap-2">' +
          '<button type="button" data-ck="' + (abrirPreferencias ? "salvar" : "personalizar") + '" class="min-h-[44px] px-1 text-sm font-semibold text-[#0055a5] underline cursor-pointer">' + (abrirPreferencias ? "Salvar" : "Personalizar") + '</button>' +
          // Rejeitar e Aceitar com o mesmo destaque (mesma cor, tamanho e peso), como pede o guia de cookies da ANPD
          '<button type="button" data-ck="rejeitar" class="' + BTN + ' bg-[#0055a5] text-white hover:bg-[#004284]">Rejeitar</button>' +
          '<button type="button" data-ck="aceitar" class="' + BTN + ' bg-[#0055a5] text-white hover:bg-[#004284]">Aceitar</button>' +
        '</div>' +
      '</div>';
    el.addEventListener("click", function (e) {
      var b = e.target.closest("[data-ck]");
      if (!b) return;
      var acao = b.getAttribute("data-ck");
      if (acao === "personalizar") { montarAviso(true); return; }
      var c = acao === "aceitar" ? { estatisticas: true, anuncios: true }
        : acao === "rejeitar" ? { estatisticas: false, anuncios: false }
        : { estatisticas: document.getElementById("ckEstatisticas").checked, anuncios: document.getElementById("ckAnuncios").checked };
      c.data = new Date().toISOString();
      var antes = lerEscolha();
      var revogou = !!antes && ((antes.estatisticas && !c.estatisticas) || (antes.anuncios && !c.anuncios));
      salvarEscolha(c);
      apagarCookies(c);
      // Se o Google/Meta já estavam rodando nesta página, recarrega para tirá-los da memória de vez
      if (revogou && (gtmCarregado || pixelCarregado)) { location.reload(); return; }
      aplicar(c);
      el.remove();
      velar(false);
      document.documentElement.style.setProperty("--aviso-altura", "0px");
      // Depois da escolha, o alerta da loja (Natal e preços do dia) aparece na página
      document.dispatchEvent(new Event("cookies-escolhidos"));
    });
    document.body.appendChild(el);
    if (veuAberto()) { el.setAttribute("aria-modal", "true"); el.focus({ preventScroll: true }); }
    // O botão flutuante do WhatsApp sobe para ficar visível acima do aviso
    var medir = function () { if (document.body.contains(el)) document.documentElement.style.setProperty("--aviso-altura", el.offsetHeight + "px"); };
    medir();
    window.addEventListener("resize", medir);
  }

  window.abrirPreferenciasCookies = function (e) { if (e) e.preventDefault(); montarAviso(true); };
  function iniciar() {
    if (!lerEscolha()) { velar(true); montarAviso(false); }
    document.addEventListener("click", function (e) {
      if (e.target.closest("[data-preferencias-cookies]")) window.abrirPreferenciasCookies(e);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
