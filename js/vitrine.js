/* Vitrine da Bueno Assistência Técnica (index.html).
   Depende de /js/catalogo.js (carregado antes). Sem JavaScript dentro do HTML: a CSP bloqueia scripts inline. */
(function () {
  const C = window.Catalogo;
  const SUPABASE_URL = "https://qfsrexipmzuyoszusruf.supabase.co";
  const SUPABASE_CHAVE_PUBLICA = "sb_publishable_pb7oGB8aXvR40E8Oe6-O3A_N96Rn92c";
  const cabecalhosBanco = { apikey: SUPABASE_CHAVE_PUBLICA, "Content-Type": "application/json" };

  const gerarImagemProduto = titulo => C.imagemReserva(titulo);
  // Foto que não carrega (link quebrado): troca pela imagem reserva da marca
  document.addEventListener("error", e => {
    const img = e.target;
    if (img.tagName === "IMG" && !img.dataset.reserva) { img.dataset.reserva = "1"; img.src = C.imagemReserva(img.alt); }
  }, true);
  const ACRESCIMO = { celular: 200, boombox: 150, relogio: 100, teclado: 80, notebook: 200 };
  function calcularPreco(base, tipo) {
    if (!base || base <= 0) return null;
    return base + (ACRESCIMO[tipo] ?? ACRESCIMO.celular);
  }
  function esc(v) {
    return String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function formatarMoeda(valor) {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }
  function precoHTML(valor, tamanho = "text-2xl") {
    const [inteiro, centavos] = valor.toFixed(2).split(".");
    return `<span class="inline-flex items-start leading-none text-slate-900"><span class="text-xs font-semibold mt-1 mr-0.5">R$</span><span class="${tamanho} font-bold">${Number(inteiro).toLocaleString("pt-BR")}</span><span class="text-xs font-semibold mt-1">,${centavos}</span></span>`;
  }

  // ---------- Lista de reserva (usada só se o banco não responder) ----------
  let produtos = [
    // XIAOMI / REDMI
    { categoria: "xiaomi", nome: "Xiaomi 17T Pro 5G", info: "512GB • 12GB RAM • Global • Novo Lacrado", preco: calcularPreco(4990, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-17t-pro-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Xiaomi 17T 5G Global", info: "512GB • 12GB RAM • Tela AMOLED • Lacrado", preco: calcularPreco(3390, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-17t-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Redmi Note 17 Pro Max 5G", info: "512GB • 8GB RAM • Versão Global", preco: calcularPreco(2950, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-redmi-note-17-pro-max-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Redmi Note 17 Pro 5G", info: "512GB • 8GB RAM • Versão Global", preco: calcularPreco(2450, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-redmi-note-17-pro-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Redmi Note 17 4G (256/8)", info: "256GB • 8GB RAM • Versão Global", preco: calcularPreco(1590, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-redmi-note-17-4g-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Redmi Note 17 4G (256/6)", info: "256GB • 6GB RAM • Versão Global", preco: calcularPreco(1490, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-redmi-note-17-4g-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Redmi Note 17 128GB", info: "128GB • Lacrado", preco: calcularPreco(1285, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-redmi-note-17-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Xiaomi 15 Ultra 1TB", info: "1TB • Câmeras Leica", preco: null, foto: "https://nanoreview.net/common/images/phone/xiaomi-15-ultra-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Xiaomi 15 Ultra (512/16)", info: "512GB • 16GB RAM • Câmeras Leica", preco: null, foto: "https://nanoreview.net/common/images/phone/xiaomi-15-ultra-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Xiaomi 15 Pro", info: "512GB • 12GB RAM", preco: null, foto: "https://nanoreview.net/common/images/phone/xiaomi-15-pro-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Xiaomi 15 Leica Edition", info: "512GB • 12GB RAM • Câmeras Leica", preco: calcularPreco(4990, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-15-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Xiaomi 15T Pro", info: "512GB • 12GB RAM • Alto Desempenho", preco: calcularPreco(4580, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-15t-pro-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Xiaomi 15T", info: "512GB • 12GB RAM • Lacrado", preco: calcularPreco(3090, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-15t-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Redmi Note 15 Pro Plus", info: "512GB • Carregamento Turbo", preco: calcularPreco(2610, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-redmi-note-15-pro-plus-5g-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Redmi Note 15 Pro 5G (512GB)", info: "512GB • Conectividade 5G", preco: calcularPreco(2050, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-redmi-note-15-pro-5g-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Redmi Note 15 Pro 5G (256GB)", info: "256GB • Conectividade 5G", preco: calcularPreco(1970, "celular"), maisVendido: 2, foto: "https://nanoreview.net/common/images/phone/xiaomi-redmi-note-15-pro-5g-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Redmi Note 15 Pro 4G (256GB)", info: "256GB • Tela AMOLED", preco: calcularPreco(1830, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-redmi-note-15-pro-4g-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Redmi Note 14 Pro 4G (512/12)", info: "512GB • 12GB RAM", preco: null, foto: "https://nanoreview.net/common/images/phone/xiaomi-redmi-note-14-pro-4g-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Redmi Note 15 256GB", info: "256GB • Tela Grande AMOLED", preco: calcularPreco(1480, "celular"), maisVendido: 1, foto: "https://nanoreview.net/common/images/phone/xiaomi-redmi-note-15-4g-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Redmi Note 15 128/6", info: "128GB • 6GB RAM • Ótimo Custo-Benefício", preco: calcularPreco(1150, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-redmi-note-15-4g-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Redmi Note 14S (256/8)", info: "256GB • 8GB RAM • Lacrado", preco: calcularPreco(1490, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-redmi-note-14s-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Redmi 17 (256/6)", info: "256GB • 6GB RAM • Lacrado", preco: calcularPreco(1350, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-redmi-17-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Redmi 17 (256/4)", info: "256GB • 4GB RAM • Lacrado", preco: calcularPreco(1220, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-redmi-17-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Redmi 17 128GB", info: "128GB • Lacrado", preco: calcularPreco(1020, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-redmi-17-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Redmi 15 (256/8)", info: "256GB • 8GB RAM", preco: null, foto: "https://nanoreview.net/common/images/phone/xiaomi-redmi-15-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Redmi 15 (128/6)", info: "128GB • 6GB RAM", preco: null, foto: "https://nanoreview.net/common/images/phone/xiaomi-redmi-15-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Redmi 15C (256/8)", info: "256GB • 8GB RAM • Bateria de Longa Duração", preco: calcularPreco(1130, "celular"), maisVendido: 3, foto: "https://nanoreview.net/common/images/phone/xiaomi-redmi-15c-4g-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Redmi 15C (256/4)", info: "256GB • 4GB RAM • Lacrado", preco: calcularPreco(1100, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-redmi-15c-4g-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Redmi 15C (128/4)", info: "128GB • 4GB RAM • Lacrado", preco: calcularPreco(930, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-redmi-15c-4g-mini@2x.jpeg" },
    { categoria: "xiaomi", nome: "Redmi A7 Pro 128GB", info: "128GB • Ideal para o Dia a Dia", preco: calcularPreco(850, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-redmi-a7-pro-mini@2x.jpeg" },

    // POCO
    { categoria: "poco", nome: "POCO F8 Ultra (512/16)", info: "512GB • 16GB RAM • Linha Gamer Top de Linha", preco: calcularPreco(5090, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-poco-f8-ultra-mini@2x.jpeg" },
    { categoria: "poco", nome: "POCO F8 Ultra (256/12)", info: "256GB • 12GB RAM • Processador Flagship", preco: calcularPreco(4450, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-poco-f8-ultra-mini@2x.jpeg" },
    { categoria: "poco", nome: "POCO F8 Pro 5G (512/12)", info: "512GB • 12GB RAM • 5G • Alta Performance", preco: calcularPreco(3890, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-poco-f8-pro-mini@2x.jpeg" },
    { categoria: "poco", nome: "POCO F8 512GB", info: "512GB • 5G", preco: null, foto: "https://nanoreview.net/common/images/phone/xiaomi-poco-f8-mini@2x.jpeg" },
    { categoria: "poco", nome: "POCO X8 Pro Max 512GB", info: "512GB • Tela 120Hz • Super Bateria", preco: calcularPreco(3650, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-poco-x8-pro-max-mini@2x.jpeg" },
    { categoria: "poco", nome: "POCO X8 Pro (512/12)", info: "512GB • 12GB RAM • Lacrado", preco: calcularPreco(2900, "celular"), maisVendido: 1, foto: "https://nanoreview.net/common/images/phone/xiaomi-poco-x8-pro-mini@2x.jpeg" },
    { categoria: "poco", nome: "POCO X8 Pro (512/8)", info: "512GB • 8GB RAM • Lacrado", preco: calcularPreco(2800, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-poco-x8-pro-mini@2x.jpeg" },
    { categoria: "poco", nome: "POCO X8 Pro (256GB)", info: "256GB • Excelente para Jogos", preco: calcularPreco(2540, "celular"), maisVendido: 2, foto: "https://nanoreview.net/common/images/phone/xiaomi-poco-x8-pro-mini@2x.jpeg" },
    { categoria: "poco", nome: "POCO X8 256GB", info: "256GB • Lacrado", preco: calcularPreco(2050, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-poco-x8-mini@2x.jpeg" },
    { categoria: "poco", nome: "POCO X7 Pro 5G (512/12)", info: "512GB • 12GB RAM • 5G", preco: calcularPreco(2480, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-poco-x7-pro-mini@2x.jpeg" },
    { categoria: "poco", nome: "POCO X7 Pro (256/8)", info: "256GB • 8GB RAM", preco: null, foto: "https://nanoreview.net/common/images/phone/xiaomi-poco-x7-pro-mini@2x.jpeg" },
    { categoria: "poco", nome: "POCO M8 Pro 512GB", info: "512GB • 5G • Carregamento Rápido", preco: calcularPreco(2330, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-poco-m8-pro-5g-mini@2x.jpeg" },
    { categoria: "poco", nome: "POCO M8 Pro (256/8)", info: "256GB • 8GB RAM • 5G", preco: calcularPreco(1840, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-poco-m8-pro-5g-mini@2x.jpeg" },
    { categoria: "poco", nome: "POCO M8 5G 512GB NFC", info: "512GB • 5G • NFC", preco: calcularPreco(1895, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-poco-m8-5g-mini@2x.jpeg" },
    { categoria: "poco", nome: "POCO M8 5G 256GB NFC", info: "256GB • 5G • Pagamento por Aproximação NFC", preco: calcularPreco(1690, "celular"), maisVendido: 3, foto: "https://nanoreview.net/common/images/phone/xiaomi-poco-m8-5g-mini@2x.jpeg" },
    { categoria: "poco", nome: "POCO C95 Pro 256GB", info: "256GB • Lacrado", preco: calcularPreco(1385, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-poco-c95-pro-mini@2x.jpeg" },
    { categoria: "poco", nome: "POCO C95 Pro 128GB", info: "128GB • Lacrado", preco: calcularPreco(1120, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-poco-c95-pro-mini@2x.jpeg" },
    { categoria: "poco", nome: "POCO C85 (256/8)", info: "256GB • 8GB RAM • Tela Ampla", preco: calcularPreco(1200, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-poco-c85-mini@2x.jpeg" },
    { categoria: "poco", nome: "POCO C85 (128/6)", info: "128GB • 6GB RAM • Tela Ampla", preco: calcularPreco(990, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-poco-c85-mini@2x.jpeg" },
    { categoria: "poco", nome: "POCO C81 Pro 256GB", info: "256GB • Lacrado", preco: calcularPreco(1030, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-poco-c81-pro-mini@2x.jpeg" },
    { categoria: "poco", nome: "POCO C81 Pro 128GB", info: "128GB • Lacrado", preco: calcularPreco(850, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-poco-c81-pro-mini@2x.jpeg" },
    { categoria: "poco", nome: "POCO C81 Pro 64GB", info: "64GB", preco: null, foto: "https://nanoreview.net/common/images/phone/xiaomi-poco-c81-pro-mini@2x.jpeg" },
    { categoria: "poco", nome: "POCO C71 (128/4)", info: "128GB • 4GB RAM • Lacrado", preco: calcularPreco(860, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-poco-c71-mini@2x.jpeg" },
    { categoria: "poco", nome: "POCO C71 (64/3)", info: "64GB • 3GB RAM • Lacrado", preco: calcularPreco(770, "celular"), foto: "https://nanoreview.net/common/images/phone/xiaomi-poco-c71-mini@2x.jpeg" },

    // REALME
    { categoria: "realme", nome: "Realme 14 Pro Plus (512/12)", info: "512GB • 12GB RAM • Câmera Periscópica", preco: calcularPreco(2550, "celular"), foto: "https://nanoreview.net/common/images/phone/realme-14-pro-plus-mini@2x.jpeg" },
    { categoria: "realme", nome: "Realme 14 Pro Plus (256/12)", info: "256GB • 12GB RAM • Design Premium", preco: calcularPreco(2070, "celular"), foto: "https://nanoreview.net/common/images/phone/realme-14-pro-plus-mini@2x.jpeg" },
    { categoria: "realme", nome: "Realme P4 Power (512/12)", info: "512GB • 12GB RAM • Bateria Gigante", preco: calcularPreco(2850, "celular"), foto: "https://nanoreview.net/common/images/phone/realme-p4-power-mini@2x.jpeg" },
    { categoria: "realme", nome: "Realme P4 Power (256/8)", info: "256GB • 8GB RAM • Bateria Gigante", preco: calcularPreco(2230, "celular"), foto: "https://nanoreview.net/common/images/phone/realme-p4-power-mini@2x.jpeg" },
    { categoria: "realme", nome: "Realme P4 Lite (256/4)", info: "256GB • 4GB RAM • Lacrado", preco: calcularPreco(1120, "celular"), foto: "https://nanoreview.net/common/images/phone/realme-p4-lite-mini@2x.jpeg" },
    { categoria: "realme", nome: "Realme C100x (256/8)", info: "256GB • 8GB RAM • Lacrado", preco: calcularPreco(1450, "celular"), foto: "https://nanoreview.net/common/images/phone/realme-c100x-mini@2x.jpeg" },
    { categoria: "realme", nome: "Realme C100x (256/4)", info: "256GB • 4GB RAM • Lacrado", preco: calcularPreco(1300, "celular"), foto: "https://nanoreview.net/common/images/phone/realme-c100x-mini@2x.jpeg" },
    { categoria: "realme", nome: "Realme C100i (256/8)", info: "256GB • 8GB RAM • Lacrado", preco: calcularPreco(1150, "celular"), foto: "https://nanoreview.net/common/images/phone/realme-c100i-mini@2x.jpeg" },
    { categoria: "realme", nome: "Realme C85 (256/8)", info: "256GB • 8GB RAM • Bateria 7000mAh", preco: calcularPreco(1590, "celular"), foto: "https://nanoreview.net/common/images/phone/realme-c85-mini@2x.jpeg" },
    { categoria: "realme", nome: "Realme C85 Pro (256/8)", info: "256GB • 8GB RAM • Resistente e Rápido", preco: calcularPreco(1530, "celular"), maisVendido: 3, foto: "https://nanoreview.net/common/images/phone/realme-c85-pro-mini@2x.jpeg" },
    { categoria: "realme", nome: "Realme C75 5G (256/8)", info: "256GB • 8GB RAM • Proteção Reforçada", preco: calcularPreco(1390, "celular"), maisVendido: 2, foto: "https://static2.realme.net/images/realme-c75-5g-global/1749634946939b699f3e5240c4cdca00375d3c10a4d05.webp" },
    { categoria: "realme", nome: "Realme C75 (256/8)", info: "256GB • 8GB RAM • Lacrado", preco: calcularPreco(1350, "celular"), foto: "https://nanoreview.net/common/images/phone/realme-c75-mini@2x.jpeg" },
    { categoria: "realme", nome: "Realme C75x", info: "Lacrado", preco: calcularPreco(1350, "celular"), foto: "https://nanoreview.net/common/images/phone/realme-c75x-mini@2x.jpeg" },
    { categoria: "realme", nome: "Realme C71 256GB", info: "256GB • Lacrado", preco: calcularPreco(1290, "celular"), foto: "https://nanoreview.net/common/images/phone/realme-c71-mini@2x.jpeg" },
    { categoria: "realme", nome: "Realme C71 (128/4)", info: "128GB • 4GB RAM • Lacrado", preco: calcularPreco(990, "celular"), foto: "https://nanoreview.net/common/images/phone/realme-c71-mini@2x.jpeg" },
    { categoria: "realme", nome: "Realme C67 (256/8)", info: "256GB • 8GB RAM", preco: null, foto: "https://nanoreview.net/common/images/phone/realme-c67-mini@2x.jpeg" },
    { categoria: "realme", nome: "Realme C67 (128/8)", info: "128GB • 8GB RAM", preco: null, foto: "https://nanoreview.net/common/images/phone/realme-c67-mini@2x.jpeg" },
    { categoria: "realme", nome: "Realme C63 256GB", info: "256GB", preco: null, foto: "https://nanoreview.net/common/images/phone/realme-c63-mini@2x.jpeg" },
    { categoria: "realme", nome: "Realme C63 (128/6)", info: "128GB • 6GB RAM", preco: null, foto: "https://nanoreview.net/common/images/phone/realme-c63-mini@2x.jpeg" },
    { categoria: "realme", nome: "Realme C61 (256/8)", info: "256GB • 8GB RAM", preco: null, foto: "https://nanoreview.net/common/images/phone/realme-c61-mini@2x.jpeg" },
    { categoria: "realme", nome: "Realme C61 (128/4)", info: "128GB • 4GB RAM", preco: null, foto: "https://nanoreview.net/common/images/phone/realme-c61-mini@2x.jpeg" },
    { categoria: "realme", nome: "Realme Note 80 128GB", info: "128GB • Lacrado", preco: calcularPreco(930, "celular"), foto: "https://nanoreview.net/common/images/phone/realme-note-80-mini@2x.jpeg" },
    { categoria: "realme", nome: "Realme Note 70 (256/8)", info: "256GB • 8GB RAM • Lacrado", preco: calcularPreco(1180, "celular"), maisVendido: 1, foto: "https://nanoreview.net/common/images/phone/realme-note-70-mini@2x.jpeg" },
    { categoria: "realme", nome: "Realme Note 70 (256/4)", info: "256GB • 4GB RAM • Lacrado", preco: calcularPreco(1120, "celular"), foto: "https://nanoreview.net/common/images/phone/realme-note-70-mini@2x.jpeg" },
    { categoria: "realme", nome: "Realme Note 70 (128/4)", info: "128GB • 4GB RAM • Lacrado", preco: calcularPreco(925, "celular"), foto: "https://nanoreview.net/common/images/phone/realme-note-70-mini@2x.jpeg" },
    { categoria: "realme", nome: "Realme Note 60X 128GB", info: "128GB • Lacrado", preco: calcularPreco(860, "celular"), foto: "https://nanoreview.net/common/images/phone/realme-note-60x-mini@2x.jpeg" },
    { categoria: "realme", nome: "Realme Note 60X (64/3)", info: "64GB • 3GB RAM • Lacrado", preco: calcularPreco(760, "celular"), foto: "https://nanoreview.net/common/images/phone/realme-note-60x-mini@2x.jpeg" },

    // SAMSUNG
    { categoria: "samsung", nome: "Samsung Galaxy S26 Ultra 1TB", info: "1TB • S-Pen Integrada • Cor Prata", preco: null, foto: "https://nanoreview.net/common/images/phone/samsung-galaxy-s26-ultra-mini@2x.jpeg" },
    { categoria: "samsung", nome: "Samsung Galaxy S26 Ultra 512GB", info: "512GB • 12GB RAM • Preto, Branco, Violeta, Azul", preco: null, foto: "https://nanoreview.net/common/images/phone/samsung-galaxy-s26-ultra-mini@2x.jpeg" },
    { categoria: "samsung", nome: "Samsung Galaxy S26 Ultra 256GB", info: "256GB • 12GB RAM • Câmera 200MP", preco: null, foto: "https://nanoreview.net/common/images/phone/samsung-galaxy-s26-ultra-mini@2x.jpeg" },
    { categoria: "samsung", nome: "Samsung Galaxy Z Fold 7", info: "512GB • 12GB RAM • Tela Dobrável • Preto", preco: null, foto: "https://nanoreview.net/common/images/phone/samsung-galaxy-z-fold-7-mini@2x.jpeg" },
    { categoria: "samsung", nome: "Samsung Galaxy S26 Plus", info: "256GB • 12GB RAM • Preto, Prata e Branco", preco: null, foto: "https://nanoreview.net/common/images/phone/samsung-galaxy-s26-plus-snapdragon-mini@2x.jpeg" },
    { categoria: "samsung", nome: "Samsung Galaxy S25 Ultra", info: "256GB • 12GB RAM • Titânio Preto", preco: null, foto: "https://nanoreview.net/common/images/phone/samsung-galaxy-s25-ultra-mini@2x.jpeg" },
    { categoria: "samsung", nome: "Samsung Galaxy A57 (256/8)", info: "256GB • 8GB RAM • Cinza, Lilás e Azul", preco: null, maisVendido: 2, foto: "https://nanoreview.net/common/images/phone/samsung-galaxy-a57-5g-mini@2x.jpeg" },
    { categoria: "samsung", nome: "Samsung Galaxy A37 (256/8)", info: "256GB • 8GB RAM • Preto e Branco", preco: null, foto: "https://nanoreview.net/common/images/phone/samsung-galaxy-a37-5g-mini@2x.jpeg" },
    { categoria: "samsung", nome: "Samsung Galaxy A17 5G (256/8)", info: "256GB • 8GB RAM • Preto e Cinza", preco: null, foto: "https://nanoreview.net/common/images/phone/samsung-galaxy-a17-5g-mini@2x.jpeg" },
    { categoria: "samsung", nome: "Samsung Galaxy A07 128GB", info: "128GB • Verde, Violeta e Preto", preco: null, maisVendido: 1, foto: "https://nanoreview.net/common/images/phone/samsung-galaxy-a07-4g-mini@2x.jpeg" },

    // MOTOROLA & TABLETS
    { categoria: "motorola-tablets", nome: "Motorola Moto G35 5G", info: "128GB • Conectividade 5G • Lacrado", preco: null, maisVendido: 1, foto: "https://nanoreview.net/common/images/phone/motorola-moto-g35-mini@2x.jpeg" },
    { categoria: "motorola-tablets", nome: "Tablet Samsung S10 Lite", info: "128GB • 6GB RAM • Cor Cinza • Ideal p/ Estudos", preco: null, foto: "https://nanoreview.net/common/images/tablet/samsung-galaxy-tab-s10-lite-mini@2x.jpeg" },
    { categoria: "motorola-tablets", nome: "Tablet Samsung A11+", info: "128GB • 6GB RAM • Tela Grande", preco: null, foto: "https://nanoreview.net/common/images/tablet/samsung-galaxy-tab-a11-plus-mini@2x.jpeg" },
    { categoria: "motorola-tablets", nome: "Tablet Xiaomi Pad 2 256GB", info: "256GB • Tela Grande", preco: calcularPreco(1450, "celular"), foto: "https://nanoreview.net/common/images/tablet/xiaomi-redmi-pad-2-mini@2x.jpeg" },
    { categoria: "motorola-tablets", nome: "Tablet Xiaomi Pad 2 128GB", info: "128GB • Tela Grande", preco: calcularPreco(1300, "celular"), foto: "https://nanoreview.net/common/images/tablet/xiaomi-redmi-pad-2-mini@2x.jpeg" },

    // HONOR, INFINIX, TECNO E OUTRAS
    { categoria: "outras", nome: "Honor Magic 7 Lite 5G (512/12)", info: "512GB • 12GB RAM • 5G", preco: calcularPreco(2090, "celular"), foto: "https://nanoreview.net/common/images/phone/honor-magic-7-lite-mini@2x.jpeg" },
    { categoria: "outras", nome: "Honor X7d (256/6)", info: "256GB • 6GB RAM • Lacrado", preco: calcularPreco(1160, "celular"), foto: "https://nanoreview.net/common/images/phone/honor-x7d-mini@2x.jpeg" },
    { categoria: "outras", nome: "Honor X5c Plus NFC (256/4)", info: "256GB • 4GB RAM • NFC", preco: calcularPreco(840, "celular"), foto: "https://nanoreview.net/common/images/phone/honor-x5c-plus-mini@2x.jpeg" },
    { categoria: "outras", nome: "Infinix Hot 70 NFC (256/4)", info: "256GB • 4GB RAM • NFC", preco: calcularPreco(1150, "celular"), foto: "https://nanoreview.net/common/images/phone/infinix-hot-70-mini@2x.jpeg" },
    { categoria: "outras", nome: "Infinix Hot 60i NFC (256/8)", info: "256GB • 8GB RAM • NFC", preco: calcularPreco(960, "celular"), foto: "https://nanoreview.net/common/images/phone/infinix-hot-60i-mini@2x.jpeg" },
    { categoria: "outras", nome: "Infinix Hot 60i NFC (256/4)", info: "256GB • 4GB RAM • NFC", preco: calcularPreco(930, "celular"), foto: "https://nanoreview.net/common/images/phone/infinix-hot-60i-mini@2x.jpeg" },
    { categoria: "outras", nome: "Infinix Smart 20 128GB", info: "128GB • Lacrado", preco: calcularPreco(820, "celular"), foto: "https://nanoreview.net/common/images/phone/infinix-smart-20-mini@2x.jpeg" },
    { categoria: "outras", nome: "Infinix Smart 10 (128/4)", info: "128GB • 4GB RAM • Lacrado", preco: calcularPreco(680, "celular"), foto: "https://nanoreview.net/common/images/phone/infinix-smart-10-mini@2x.jpeg" },
    { categoria: "outras", nome: "Tecno Spark 50 NFC (256/4)", info: "256GB • 4GB RAM • NFC", preco: calcularPreco(1180, "celular"), foto: "https://nanoreview.net/common/images/phone/tecno-spark-50-mini@2x.jpeg" },
    { categoria: "outras", nome: "Tecno Spark 30C (256/8)", info: "256GB • 8GB RAM • Lacrado", preco: calcularPreco(825, "celular"), foto: "https://nanoreview.net/common/images/phone/tecno-spark-30c-mini@2x.jpeg" },
    { categoria: "outras", nome: "Tecno Spark Go 1s (64/3)", info: "64GB • 3GB RAM • Lacrado", preco: calcularPreco(515, "celular"), foto: "https://nanoreview.net/common/images/phone/tecno-spark-go-1s-mini@2x.jpeg" },
    { categoria: "outras", nome: "Oukitel P1 Pro (256/4)", info: "256GB • 4GB RAM • Lacrado", preco: calcularPreco(1240, "celular") },
    { categoria: "outras", nome: "Oukitel P1 (256/8)", info: "256GB • 8GB RAM • Lacrado", preco: calcularPreco(1195, "celular") },
    { categoria: "outras", nome: "Hotwav A18 Pro Max 256GB", info: "256GB", preco: null },
    { categoria: "outras", nome: "Hotwav A18 Pro Max (128/4)", info: "128GB • 4GB RAM • Lacrado", preco: calcularPreco(1050, "celular") },
    { categoria: "outras", nome: "Hotwav A17 Pro Max 256GB", info: "256GB • Lacrado", preco: calcularPreco(989, "celular") },
    { categoria: "outras", nome: "Hotwav A17 Pro Max (128/4)", info: "128GB • 4GB RAM • Lacrado", preco: calcularPreco(750, "celular") },

    // CELULARES DE TECLADO
    { categoria: "teclado", nome: "iPro Flip V20S 4G", info: "Flip • 4G • Com Rádio", preco: calcularPreco(230, "teclado") },
    { categoria: "teclado", nome: "Positivo P41 4G", info: "4G • Teclado", preco: calcularPreco(220, "teclado") },
    { categoria: "teclado", nome: "Positivo P51 4G", info: "4G • Teclado", preco: calcularPreco(220, "teclado") },
    { categoria: "teclado", nome: "CAT B40", info: "Resistente • Teclado", preco: calcularPreco(200, "teclado") },
    { categoria: "teclado", nome: "LG Flip G360", info: "Flip • Teclado", preco: calcularPreco(200, "teclado") },
    { categoria: "teclado", nome: "iPro F188S 4G", info: "4G • Teclado", preco: calcularPreco(180, "teclado") },
    { categoria: "teclado", nome: "iPro F183S 4G", info: "4G • Teclado", preco: calcularPreco(180, "teclado") },
    { categoria: "teclado", nome: "Positivo P26 4G", info: "4G • Teclado", preco: calcularPreco(170, "teclado") },
    { categoria: "teclado", nome: "Multi UP 4G Preto", info: "4G • Teclado • Preto", preco: calcularPreco(160, "teclado") },
    { categoria: "teclado", nome: "LG B220 3G", info: "3G • Teclado", preco: calcularPreco(160, "teclado") },

    // SMARTWATCHES
    { categoria: "smartwatch", nome: "Xiaomi Mi Band 10 Pro", info: "GPS Integrado • Tela AMOLED • Preto, Prata, Rosa", preco: null, maisVendido: 2, foto: "https://i02.appmifile.com/730_operatorx_operatorx_opx/25/05/2026/10abf2cf71d6f8c31940950527813d85.png" },
    { categoria: "smartwatch", nome: "Redmi Watch 6", info: "Chamadas Bluetooth • Azul, Prata e Preto", preco: null, maisVendido: 1, foto: "https://i02.appmifile.com/424_operatorx_operatorx_xm/21/04/2026/fdc3a06a76593225dfd30c5250a0408d.png" },
    { categoria: "smartwatch", nome: "Amazfit T-Rex 3 Pro (48mm)", info: "Resistência Militar • GPS Duplo • Preto / Gold", preco: null, foto: "https://cdn.shopify.com/s/files/1/0406/4500/1379/files/3_e56fad86-e71e-4ed8-9c29-bcf93f5d7144.jpg?v=1787233440&width=600" },
    { categoria: "smartwatch", nome: "Amazfit Balance 3", info: "Bioimpedância • Acabamento Prata", preco: null, foto: "https://cdn.shopify.com/s/files/1/0406/4500/1379/files/MainImage-1.jpg?v=1780305191&width=600" },
    { categoria: "smartwatch", nome: "Huawei Watch GT5", info: "Bateria até 14 dias • Acabamento Preto", preco: null, foto: "https://consumer.huawei.com/dam/content/dam/huawei-cbg-site/common/mkt/pdp/admin-image/wearables/watch-gt5/list/46mm-black.png" },
    { categoria: "smartwatch", nome: "Garmin Forerunner 165 Music", info: "43mm • Músicas Offline • Azul, Branco, Preto", preco: null, foto: "https://res.garmin.com/en/products/010-02863-30/v/cf-lg.jpg" },
    { categoria: "smartwatch", nome: "Garmin Venu 4 (45mm)", info: "Tela AMOLED Brilhante • Monitoramento Avançado", preco: null, foto: "https://res.garmin.com/en/products/010-03014-01/v/cf-lg.jpg" },
    { categoria: "smartwatch", nome: "Haylou Solar Ultra", info: "Tela AMOLED • Prata e Preto", preco: null, foto: "https://cdn.shopify.com/s/files/1/0685/8322/7676/files/LS23-P-_-1.jpg?v=1776846562&width=600" },

    // CAIXAS DE SOM
    { categoria: "audio", nome: "JBL Boombox 3 Preta", info: "Som Estéreo Potente • À Prova d'Água IP67", preco: null, maisVendido: 1, foto: "https://support.jbl.com/dw/image/v2/BFND_PRD/on/demandware.static/-/Sites-masterCatalog_Harman/default/dw10cb1df1/1_JBL_BOOMBOX_3_HERO_BLACK_33216_x2.png?sw=600&sh=600&sm=fit&sfrm=png" },
    { categoria: "audio", nome: "JBL Boombox 4 Azul", info: "Graves Profundos • Bateria 24h", preco: null, maisVendido: 2, foto: "https://support.jbl.com/dw/image/v2/BFND_PRD/on/demandware.static/-/Sites-masterCatalog_Harman/default/dwdfdb170c/LS_JBL_BOOMBOX_4_HERO_BLUE_0019_x4.png?sw=600&sh=600&sm=fit&sfrm=png" },
    { categoria: "audio", nome: "JBL PartyBox 120", info: "Show de Luzes • Entrada Mic/Guitarra", preco: null, foto: "https://support.jbl.com/dw/image/v2/BFND_PRD/on/demandware.static/-/Sites-masterCatalog_Harman/default/dw314fe640/JBL_PARTYYBOX_CLUB_120_HERO_2_48508_x2.png?sw=600&sh=600&sm=fit&sfrm=png" },
    { categoria: "audio", nome: "JBL PartyBox 320", info: "Alta Potência • Rodinhas e Alça Telescópica", preco: null, foto: "https://support.jbl.com/dw/image/v2/BFND_PRD/on/demandware.static/-/Sites-masterCatalog_Harman/default/dw5bbcbe7f/JBL_PARTYBOX_STAGE_320_HERO_2_47988_x3.png?sw=600&sh=600&sm=fit&sfrm=png" }
  ];

  // Completa cada produto com departamento, marca, modelo e memória
  function preparar(p) {
    const preco = p.preco !== undefined ? p.preco : C.precoVenda(p);
    const item = {
      id: p.id ?? null, categoria: p.categoria, tipo: p.tipo || (p.categoria === "teclado" ? "teclado" : p.categoria === "audio" ? "boombox" : p.categoria === "smartwatch" ? "relogio" : "celular"),
      nome: p.nome, info: p.info || "", preco: preco === null || preco === undefined || preco <= 0 ? null : Number(preco),
      emEstoque: p.emEstoque ?? p.em_estoque ?? true, maisVendido: p.maisVendido ?? p.mais_vendido ?? null,
      foto: p.foto || gerarImagemProduto(p.nome), ordem: p.ordem ?? 0, preco_anterior: p.preco_anterior ?? null, promocao_ate: p.promocao_ate ?? null
    };
    item.dep = C.departamentoDe(item);
    item.marca = C.marcaDe(item);
    item.modelo = C.modeloBase(item.nome);
    item.variacao = C.rotuloVariacao(item.nome);
    item.memoria = C.armazenamentoDe(item);
    item.promocao = C.emPromocao(item);
    item.busca = C.textoBusca(item);
    item.url = item.id ? C.urlProduto(item) : C.linkWhatsApp(item);
    return item;
  }
  produtos = produtos.filter(C.temFoto).map((p, i) => preparar({ ...p, ordem: i })).filter(p => p.dep); // sem foto fica fora

  const temPreco = p => p.preco !== null && p.preco > 0;
  const estaDisponivel = p => temPreco(p) && p.emEstoque !== false;

  // ---------- Estado da vitrine (fica no endereço, para compartilhar e voltar) ----------
  const FAIXAS = [
    { id: "0-1000", nome: "Até R$ 1.000", min: 0, max: 1000 },
    { id: "1000-2000", nome: "R$ 1.000 a 2.000", min: 1000, max: 2000 },
    { id: "2000-3000", nome: "R$ 2.000 a 3.000", min: 2000, max: 3000 },
    { id: "3000-", nome: "Acima de R$ 3.000", min: 3000, max: Infinity }
  ];
  const estado = { dep: "", marca: "", q: "", memoria: "", preco: "", estoque: false, ordem: "destaques" };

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
    const busca = q.toString();
    return caminho + (busca ? "?" + busca : "");
  }

  function atualizarEndereco(novo) {
    const url = montarEndereco();
    if (url === location.pathname + location.search) return;
    if (novo) history.pushState(null, "", url); else history.replaceState(null, "", url);
  }

  // ---------- Elementos ----------
  const $ = id => document.getElementById(id);
  const barraCategorias = $("barraCategorias"), vitrineGrid = $("vitrineGrid");
  const secoesInicio = $("secoesInicio"), secaoResultados = $("secaoResultados"), tituloInicio = $("tituloInicio"), tituloResultados = $("tituloResultados"), contadorProdutos = $("contadorProdutos");
  const inputBusca = $("buscaProduto"), selectBuscaCategoria = $("buscaCategoria"), checkEstoque = $("apenasEstoque");
  const selectOrdenacao = $("ordenacao"), trilha = $("trilha"), filtroMarcas = $("filtroMarcas"), painelFiltros = $("painelFiltros");
  const filtroMemoria = $("filtroMemoria"), grupoMemoria = $("grupoMemoria"), filtroPreco = $("filtroPreco");
  const filtrosAtivos = $("filtrosAtivos"), botaoFiltros = $("botaoFiltros"), qtdFiltros = $("qtdFiltros"), sugestoes = $("sugestoesBusca");

  const CHIP = "inline-flex items-center gap-1 min-h-[44px] px-3.5 rounded-full border text-sm font-medium whitespace-nowrap cursor-pointer transition";
  const chipClasse = ativo => `${CHIP} ${ativo ? "bg-[#0055a5] border-[#0055a5] text-white" : "bg-white border-slate-300 text-slate-700 hover:border-[#0055a5]"}`;

  // ---------- Menu de departamentos ----------
  // "Promoção do dia" só aparece no menu quando há produto em promoção
  const departamentosVisiveis = () => C.DEPARTAMENTOS.filter(d => !d.promocao || produtos.some(p => p.promocao));
  function itensMenu() {
    return departamentosVisiveis().map(d => ({ nome: d.nome, url: C.urlDepartamento(d.id), ativo: estado.dep === d.id }));
  }
  function renderizarMenu() {
    barraCategorias.innerHTML = itensMenu().map(i =>
      `<a href="${i.url}" data-rota ${i.ativo ? 'aria-current="page"' : ""} class="inline-flex items-center px-3 min-h-[44px] whitespace-nowrap font-medium border border-transparent rounded-sm transition ${i.ativo ? "text-[#ffaa5a] font-bold border-b-2 border-b-[#ffaa5a]" : "hover:border-white/60"}">${esc(i.nome)}</a>`).join("");
    selectBuscaCategoria.innerHTML = `<option value="">Todas as categorias</option>` + departamentosVisiveis().map(d => `<option value="${d.id}" ${d.id === estado.dep ? "selected" : ""}>${esc(d.nome)}</option>`).join("");
    $("rodapeDepartamentos").innerHTML = departamentosVisiveis().map(d => `<li><a href="${C.urlDepartamento(d.id)}" data-rota class="inline-flex items-center min-h-[44px] hover:underline hover:text-[#0055a5]">${esc(d.nome)}</a></li>`).join("");
  }

  // ---------- Busca ----------
  function buscar(lista, termo) {
    const palavras = C.palavrasBusca(termo);
    if (!palavras.length) return { itens: lista, parecidos: false };
    const todas = lista.filter(p => palavras.every(w => C.bate(p.busca, w)));
    if (todas.length) return { itens: todas, parecidos: false };
    // Nada com todas as palavras: mostra os que têm mais palavras em comum
    const pontuados = lista.map(p => ({ p, n: palavras.filter(w => w.length > 1 && C.bate(p.busca, w)).length })).filter(x => x.n > 0);
    const melhor = Math.max(0, ...pontuados.map(x => x.n));
    return { itens: pontuados.filter(x => x.n === melhor).map(x => x.p), parecidos: pontuados.length > 0 };
  }

  // ---------- Agrupa variações do mesmo modelo em um cartão ----------
  function agrupar(lista) {
    const grupos = new Map();
    lista.forEach(p => {
      const chave = `${p.dep}|${C.semAcento(p.modelo)}`;
      if (!grupos.has(chave)) grupos.set(chave, []);
      grupos.get(chave).push(p);
    });
    return [...grupos.values()].map(vs => {
      vs.sort((a, b) => (temPreco(b) - temPreco(a)) || ((a.preco ?? 0) - (b.preco ?? 0)) || (a.memoria ?? 0) - (b.memoria ?? 0));
      const precos = vs.filter(temPreco).map(v => v.preco);
      return {
        variantes: vs, principal: vs[0], modelo: vs.length > 1 ? vs[0].modelo : vs[0].nome,
        menorPreco: precos.length ? Math.min(...precos) : null, variosPrecos: new Set(precos).size > 1,
        maisVendido: Math.min(...vs.map(v => v.maisVendido || 99)), ordem: Math.min(...vs.map(v => v.ordem)),
        novidade: Math.max(...vs.map(v => v.id || 0)), dep: vs[0].dep, promocao: vs.some(v => v.promocao)
      };
    });
  }

  // Em qualquer ordem, quem está "Valor a confirmar" vai para o fim
  function ordenar(grupos) {
    const ordemDep = id => C.DEPARTAMENTOS.findIndex(d => d.id === id);
    let comparar;
    switch (estado.ordem) {
      case "menor": comparar = (a, b) => a.menorPreco - b.menorPreco; break;
      case "maior": comparar = (a, b) => b.menorPreco - a.menorPreco; break;
      case "novidades": comparar = (a, b) => b.novidade - a.novidade; break;
      default: comparar = (a, b) => {
        // Promoção do dia primeiro (da mais barata para a mais cara); depois mais vendidos; depois a ordem da vitrine
        if (a.promocao !== b.promocao) return a.promocao ? -1 : 1;
        if (a.promocao && b.promocao) return a.menorPreco - b.menorPreco;
        const va = a.maisVendido < 99, vb = b.maisVendido < 99;
        if (va !== vb) return va ? -1 : 1;
        if (va && vb) return (ordemDep(a.dep) - ordemDep(b.dep)) || (a.maisVendido - b.maisVendido);
        return a.ordem - b.ordem;
      };
    }
    return grupos.sort((a, b) => ((a.menorPreco === null) - (b.menorPreco === null)) || comparar(a, b));
  }

  // ---------- Cartões ----------
  function fotoHTML(item, classes, prioridade) {
    const carga = prioridade === "alta" ? 'loading="eager" fetchpriority="high"' : prioridade === "normal" ? 'loading="eager"' : 'loading="lazy"';
    return `<img src="${esc(item.foto)}" alt="${esc(item.nome)}" width="400" height="400" decoding="async" ${carga} referrerpolicy="no-referrer"
      class="${classes} object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300">`;
  }
  const atributosLink = item => item.id ? `href="${esc(item.url)}"` : `href="${esc(item.url)}" data-pid="${esc(item.nome)}" target="_blank" rel="noopener noreferrer"`;

  // Cartão com tamanho padrão: cada parte tem altura fixa, então foto, nome, preço e botão
  // ficam sempre na mesma posição, em qualquer cartão e em qualquer tela.
  function cardGrupo(g, indice, primeira, nivel = "h2") {
    const p = g.principal;
    const disponivel = g.variantes.some(estaDisponivel);
    const varias = g.variantes.length > 1;
    // Várias versões: uma linha de texto (nunca corta); a escolha da versão fica na página do produto
    const memorias = [...new Set(g.variantes.map(v => v.memoria).filter(Boolean))].sort((x, y) => x - y).map(m => m >= 1024 ? m / 1024 + "TB" : m + "GB");
    const meio = varias
      ? `<p class="linha-2 h-11 text-[11px] leading-snug text-slate-600"><span class="font-bold text-[#0055a5]">${g.variantes.length} versões</span>${memorias.length ? " • " + esc(memorias.join(", ")) : ""}</p>`
      : `<p class="linha-2 h-11 text-[11px] text-slate-500 leading-snug">${esc(p.info)}</p>`;
    // Promoção: a versão mais barata baixou de preço → mostra o valor antigo riscado
    const promo = g.variantes.find(v => v.promocao && v.preco === g.menorPreco);
    const linhaAntes = promo
      ? `<span class="block h-4 text-[11px] text-slate-500 truncate">${g.variosPrecos ? "a partir de " : ""}<s>${esc(formatarMoeda(Number(promo.preco_anterior)))}</s> <span class="sr-only">(preço anterior)</span></span>`
      : `<span class="block h-4 text-[11px] text-slate-500 ${g.variosPrecos ? "" : "invisible"}">a partir de</span>`;
    const preco = g.menorPreco !== null
      ? `${linhaAntes}<span class="block h-7">${precoHTML(g.menorPreco)}</span><span class="block h-4 text-[10px] text-slate-500 truncate">${p.dep === "acessorios" ? "Preço fixo" : "Varia com o dólar"}</span>`
      : `<span class="block h-4" aria-hidden="true"></span><span class="block h-7 text-base font-bold text-slate-700 leading-7">Valor a confirmar</span><span class="block h-4 text-[10px] text-slate-500 truncate">Consulte pelo WhatsApp</span>`;
    const botao = "w-full h-11 flex items-center justify-center gap-1.5 rounded-full bg-[#ffaa5a] hover:bg-[#ff9a3c] text-[#0055a5] text-sm font-bold shadow-sm transition";
    const acao = varias && p.id
      ? `<a href="${esc(p.url)}" class="block mt-auto pt-2"><span class="${botao}">Ver ${g.variantes.length} versões</span></a>`
      : `<a href="${esc(C.linkWhatsApp(p))}" data-pid="${esc(p.id ?? p.nome)}" target="_blank" rel="noopener noreferrer" class="block mt-auto pt-2"><span class="${botao}">${WA_SVG}<span class="sm:hidden">Pedir</span><span class="hidden sm:inline">Pedir no WhatsApp</span></span></a>`;
    return `
      <article class="group w-full h-full flex flex-col bg-white border border-slate-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
        <a ${atributosLink(p)} tabindex="-1" aria-hidden="true" class="relative block w-full aspect-square shrink-0 bg-white border-b border-slate-100 isolate overflow-hidden">
          ${fotoHTML(p, "absolute inset-0 w-full h-full p-4", primeira ? "alta" : indice < 2 ? "normal" : "")}
          ${promo ? `<span class="absolute top-0 right-0 bg-[#0055a5] text-white text-[10px] sm:text-[11px] font-extrabold px-2 py-1 rounded-bl-lg">Promoção</span>` : ""}
          ${g.maisVendido < 99 || g.promocao ? `<span class="absolute top-0 left-0 bg-[#ffaa5a] text-[#0055a5] text-[10px] sm:text-[11px] font-extrabold px-2 py-1 rounded-br-lg">🔥 Mais vendido</span>` : ""}
        </a>
        <div class="flex flex-col flex-grow p-3 gap-1.5">
          <span class="block h-4 text-[11px] font-semibold uppercase tracking-wide text-slate-500 truncate">${esc(C.nomeMarca(p.marca))}</span>
          <${nivel} class="h-11 text-sm font-semibold leading-[22px]"><a ${atributosLink(p)} class="linha-2 h-11 hover:text-[#0055a5] hover:underline">${esc(g.modelo)}</a></${nivel}>
          ${meio}
          <div>${preco}</div>
          <p class="h-4 text-[11px] font-semibold truncate ${disponivel ? "text-[#007600]" : "text-amber-600"}">${disponivel ? "✔ Disponível" : "⏳ Estoque a confirmar"}</p>
          <p class="h-4 text-[11px] text-slate-600 truncate">${p.dep === "acessorios" ? "✔ Produto novo" : C.ehCPO(p) ? "✔ CPO lacrado" : "✔ Novo e lacrado"}</p>
          ${acao}
        </div>
      </article>`;
  }

  function secaoDepartamento(dep, grupos, posicao) {
    const LIMITE = 12;
    const mostrar = grupos.slice(0, LIMITE);
    const id = "carrossel-" + dep.id;
    return `
      <section aria-labelledby="tit-${dep.id}" class="bg-white rounded-lg shadow-sm p-4">
        <div class="flex items-center justify-between gap-3 mb-3">
          <div class="min-w-0">
            <h2 id="tit-${dep.id}" class="text-lg sm:text-xl font-extrabold"><a href="${C.urlDepartamento(dep.id)}" data-rota class="inline-flex items-center min-h-[44px] hover:underline">${esc(dep.nome)}</a></h2>
            <span class="block text-xs text-slate-500">${grupos.length} ${grupos.length === 1 ? "modelo" : "modelos"}</span>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <a href="${C.urlDepartamento(dep.id)}" data-rota class="hidden sm:inline-flex items-center min-h-[44px] px-3 text-sm font-bold text-[#0055a5] hover:underline">Ver todos</a>
            <button type="button" data-rolar="${id}" data-dir="-1" aria-label="Ver ${esc(dep.nome)} anteriores" class="w-11 h-11 rounded-full border border-slate-300 bg-white text-xl font-bold text-[#0055a5] hover:bg-slate-100 cursor-pointer">‹</button>
            <button type="button" data-rolar="${id}" data-dir="1" aria-label="Ver mais ${esc(dep.nome)}" class="w-11 h-11 rounded-full border border-slate-300 bg-white text-xl font-bold text-[#0055a5] hover:bg-slate-100 cursor-pointer">›</button>
          </div>
        </div>
        <div id="${id}" class="flex gap-3 overflow-x-auto no-scrollbar snap-x scroll-smooth pb-1">
          ${mostrar.map((g, i) => `<div class="snap-start shrink-0 w-40 sm:w-48 flex">${cardGrupo(g, posicao === 0 ? i : 99, posicao === 0 && i === 0, "h3")}</div>`).join("")}
          <a href="${C.urlDepartamento(dep.id)}" data-rota class="snap-start shrink-0 w-40 sm:w-48 min-h-[44px] flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 text-[#0055a5] font-bold hover:border-[#0055a5] hover:bg-[#f5f9fd]">
            <span class="text-3xl" aria-hidden="true">→</span><span>Ver todos os ${grupos.length}<br>${esc(dep.nome.toLowerCase())}</span>
          </a>
        </div>
      </section>`;
  }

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
        marcas.map(([m, n]) => `<button type="button" data-marca="${esc(m)}" aria-pressed="${estado.marca === m}" class="${chipClasse(estado.marca === m)}">${esc(C.nomeMarca(m))} <span class="opacity-70 text-xs">${n}</span></button>`).join("");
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
    if (estado.estoque) ativos.push({ t: "Só disponíveis", k: "estoque" });
    if (estado.q) ativos.push({ t: `Busca: "${estado.q}"`, k: "q" });
    filtrosAtivos.classList.toggle("hidden", !ativos.length);
    filtrosAtivos.innerHTML = ativos.map(a => `<button type="button" data-tirar="${a.k}" class="${CHIP} bg-[#e8f0fa] border-[#bcd3ee] text-[#0055a5]">${esc(a.t)} <span aria-hidden="true" class="text-base leading-none">×</span><span class="sr-only">(remover)</span></button>`).join("") +
      (ativos.length > 1 ? `<button type="button" data-tirar="tudo" class="min-h-[44px] px-2 text-sm font-semibold text-[#0055a5] underline cursor-pointer">Limpar filtros</button>` : "");
    const n = ativos.filter(a => a.k !== "q").length;
    qtdFiltros.textContent = n; qtdFiltros.classList.toggle("hidden", !n);
  }

  // ---------- Títulos, trilha e dados da página ----------
  const introDepartamento = document.getElementById("introDepartamento");
  function definirCabecalho(parecidos) {
    const dep = C.DEPARTAMENTOS.find(d => d.id === estado.dep);
    const marca = estado.marca ? C.nomeMarca(estado.marca) : "";
    let titulo = "Celulares, notebooks e eletrônicos em Goiânia";
    if (estado.q) titulo = parecidos ? `Nada exato para "${estado.q}" — veja parecidos` : `Resultados para "${estado.q}"`;
    else if (dep) titulo = marca ? `${dep.nome} ${marca}` : dep.nome;
    else if (marca) titulo = `Produtos ${marca}`;
    tituloResultados.textContent = titulo;
    introDepartamento.textContent = dep && !estado.q ? dep.intro : "";
    introDepartamento.classList.toggle("hidden", !(dep && !estado.q));

    const passos = [`<a href="/" data-rota class="underline hover:text-[#0055a5]">Início</a>`];
    if (dep) passos.push(marca ? `<a href="${C.urlDepartamento(dep.id)}" data-rota class="underline hover:text-[#0055a5]">${esc(dep.nome)}</a>` : `<span aria-current="page">${esc(dep.nome)}</span>`);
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
  function renderizarProdutos() {
    renderizarMenu();
    const naInicial = !estado.dep && !estado.marca && !estado.q && !estado.memoria && !estado.preco && !estado.estoque;
    secoesInicio.classList.toggle("hidden", !naInicial);
    secaoResultados.classList.toggle("hidden", naInicial);
    tituloInicio.classList.toggle("hidden", !naInicial);
    renderizarOfertas(naInicial);
    if (naInicial) {
      const ordemAntes = estado.ordem; estado.ordem = "destaques";
      secoesInicio.innerHTML = C.DEPARTAMENTOS.map(d => ({ d, grupos: ordenar(agrupar(produtos.filter(p => C.noDepartamento(p, d.id)))) }))
        .filter(x => x.grupos.length).map((x, i) => secaoDepartamento(x.d, x.grupos, i)).join("");
      estado.ordem = ordemAntes;
      definirCabecalho(false);
      return;
    }

    // 1) departamento  2) busca  3) marca, memória, preço, estoque
    let base = produtos.filter(p => !estado.dep || C.noDepartamento(p, estado.dep));
    const { itens, parecidos } = buscar(base, estado.q);
    chipsFiltros(itens);
    const faixa = FAIXAS.find(f => f.id === estado.preco);
    const filtrados = itens.filter(p =>
      (!estado.marca || p.marca === estado.marca) &&
      (!estado.memoria || String(p.memoria) === estado.memoria) &&
      (!faixa || (temPreco(p) && p.preco >= faixa.min && p.preco < faixa.max)) &&
      (!estado.estoque || estaDisponivel(p)));
    const grupos = ordenar(agrupar(filtrados));

    definirCabecalho(parecidos);
    contadorProdutos.textContent = `${grupos.length} ${grupos.length === 1 ? "modelo" : "modelos"} • ${filtrados.length} ${filtrados.length === 1 ? "opção" : "opções"}`;

    if (!grupos.length) {
      vitrineGrid.innerHTML = `
        <div class="col-span-full text-center py-10 px-4">
          <p class="text-lg font-bold mb-1">Nenhum produto com esses filtros</p>
          <p class="text-sm text-slate-500 mb-4">Tire algum filtro ou veja um destes departamentos. Se não achar, chame no WhatsApp que a gente procura para você.</p>
          <div class="flex flex-wrap justify-center gap-2">
            ${estado.memoria || estado.preco || estado.estoque || estado.marca ? `<button type="button" data-tirar="tudo" class="${chipClasse(true)}">Limpar filtros</button>` : ""}
            ${C.DEPARTAMENTOS.map(d => `<a href="${C.urlDepartamento(d.id)}" data-rota class="${chipClasse(false)}">${esc(d.nome)}</a>`).join("")}
            <a href="#secaoContato" class="${chipClasse(false)}">Pedir um modelo</a>
          </div>
        </div>`;
      return;
    }
    vitrineGrid.innerHTML = grupos.map((g, i) => cardGrupo(g, i)).join("");
  }

  function mudar(alteracoes, { novo = false, rolar = false } = {}) {
    Object.assign(estado, alteracoes);
    if (estado.marca && !estado.dep && C.MARCAS_MENU.includes(estado.marca)) estado.dep = "celulares";
    atualizarEndereco(novo);
    navegarPara("catalogo", null, false);
    renderizarProdutos();
    if (rolar) document.getElementById("tituloResultados").scrollIntoView({ block: "start", behavior: reduzirMovimento.matches ? "auto" : "smooth" });
  }

  // ---------- Banco de dados (Supabase, via REST) ----------
  async function carregarProdutosDoBanco() {
    try {
      const r = await fetch(`${SUPABASE_URL}/rest/v1/produtos?select=id,categoria,tipo,nome,info,preco_venda,preco_anterior,promocao_ate,em_estoque,mais_vendido,foto,ordem&ativo=eq.true&order=ordem.asc`, { headers: { apikey: SUPABASE_CHAVE_PUBLICA } });
      if (!r.ok) return;
      const data = await r.json();
      if (!Array.isArray(data) || !data.length) return;
      produtos = data.filter(C.temFoto).map(preparar).filter(p => p.dep); // celulares de botão e produtos sem foto ficam fora da vitrine
      renderizarProdutos();
    } catch (e) { /* mantém a lista de reserva */ }
  }

  // ---------- Ofertas do dia (tabela ofertas_dia: o banco só devolve as de hoje) ----------
  let ofertas = [];
  const secaoOfertas = $("ofertasDia");
  function cardOferta(o, i) {
    const preco = o.preco ? Number(o.preco) : null;
    const item = { nome: o.titulo, info: (o.detalhes || []).join(" • "), preco };
    return `
      <article class="snap-start shrink-0 w-44 sm:w-56 flex flex-col bg-white border border-slate-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
        <div class="relative w-full aspect-[4/5] bg-slate-100 overflow-hidden">
          <img src="${esc(o.foto_url)}" alt="${esc(o.titulo)}" width="400" height="500" decoding="async" ${i < 2 ? 'loading="eager"' : 'loading="lazy"'} class="absolute inset-0 w-full h-full object-cover">
          ${o.selo ? `<span class="absolute top-2 left-2 bg-red-600 text-white text-[11px] font-extrabold px-2 py-1 rounded-full shadow">${esc(o.selo)}</span>` : ""}
        </div>
        <div class="flex flex-col flex-grow p-3 gap-1.5">
          <h3 class="text-sm font-bold leading-snug">${esc(o.titulo)}</h3>
          <p class="text-[11px] text-slate-600 leading-snug">${esc(item.info)}</p>
          <div class="mt-auto pt-1">
            ${preco !== null ? `<span class="block h-7">${precoHTML(preco)}</span><span class="block text-[10px] text-slate-500">Varia com o dólar</span>` : `<span class="block text-base font-bold text-slate-700">Valor a confirmar</span>`}
          </div>
          <a href="${esc(C.linkWhatsApp(item))}" data-oferta="${esc(o.id)}" target="_blank" rel="noopener noreferrer" class="block pt-1"><span class="w-full h-11 flex items-center justify-center gap-1.5 rounded-full bg-[#ffaa5a] hover:bg-[#ff9a3c] text-[#0055a5] text-sm font-bold shadow-sm transition">${WA_SVG}<span>Pedir</span></span></a>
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
          <h2 id="tituloOfertas" class="text-lg sm:text-xl font-extrabold">🔥 Ofertas do dia</h2>
          <span class="block text-xs text-slate-500">Só hoje, ${hoje} • ${ofertas.length} ${ofertas.length === 1 ? "oferta" : "ofertas"}</span>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button type="button" data-rolar="carrossel-ofertas" data-dir="-1" aria-label="Ofertas anteriores" class="w-11 h-11 rounded-full border border-slate-300 bg-white text-xl font-bold text-[#0055a5] hover:bg-slate-100 cursor-pointer">‹</button>
          <button type="button" data-rolar="carrossel-ofertas" data-dir="1" aria-label="Mais ofertas" class="w-11 h-11 rounded-full border border-slate-300 bg-white text-xl font-bold text-[#0055a5] hover:bg-slate-100 cursor-pointer">›</button>
        </div>
      </div>
      <div id="carrossel-ofertas" class="flex gap-3 overflow-x-auto no-scrollbar snap-x scroll-smooth pb-1">
        ${ofertas.map(cardOferta).join("")}
      </div>`;
  }
  async function carregarOfertas() {
    try {
      const r = await fetch(`${SUPABASE_URL}/rest/v1/ofertas_dia?select=id,ordem,titulo,detalhes,preco,selo,foto_url&order=ordem.asc`, { headers: { apikey: SUPABASE_CHAVE_PUBLICA } });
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

  document.getElementById("formContato").addEventListener("submit", async e => {
    e.preventDefault();
    const status = $("contatoStatus");
    const botao = e.target.querySelector("button[type=submit]");
    const nome = $("contatoNome").value.trim(), telefone = $("contatoTelefone").value.trim(), mensagem = $("contatoMensagem").value.trim();
    const mostrar = (txt, ok) => { status.textContent = txt; status.className = "text-sm font-semibold " + (ok ? "text-[#007600]" : "text-red-600"); };
    botao.disabled = true;
    let erro = null;
    try {
      const r = await fetch(`${SUPABASE_URL}/rest/v1/interesses`, { method: "POST", headers: { ...cabecalhosBanco, Prefer: "return=minimal" }, body: JSON.stringify({ tipo: "contato", nome, telefone, mensagem: mensagem || null }) });
      if (!r.ok) erro = (await r.json().catch(() => ({}))).message || "erro";
    } catch (err) { erro = "erro"; }
    botao.disabled = false;
    if (erro) { mostrar(/Muitos envios/.test(erro) ? "Você já enviou alguns pedidos agora. Aguarde um pouco ou chame no WhatsApp (62) 98470-2051." : "Não foi possível enviar agora. Chame no WhatsApp (62) 98470-2051.", false); return; }
    e.target.reset();
    mostrar("Recebemos seu contato! Vamos te chamar no WhatsApp em breve.", true);
    if (window.fbq) fbq("track", "Lead");
  });

  const WA_SVG = `<svg class="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824zm-3.423-14.416c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm.029 18.88c-1.161 0-2.305-.292-3.318-.844l-3.677.964.984-3.595c-.607-1.052-.927-2.246-.926-3.468.001-3.825 3.113-6.937 6.937-6.937 1.856.001 3.598.723 4.907 2.034 1.31 1.311 2.031 3.054 2.03 4.908-.001 3.825-3.113 6.938-6.937 6.938z"/></svg>`;

  // ---------- Sugestões enquanto digita ----------
  let tempoBusca = null;
  function mostrarSugestoes() {
    const termo = inputBusca.value.trim();
    if (termo.length < 2) { sugestoes.classList.add("hidden"); return; }
    const deps = C.DEPARTAMENTOS.filter(d => C.palavrasBusca(termo).every(w => C.bate(C.semAcento(d.nome + " " + d.busca), w)));
    const grupos = agrupar(buscar(produtos, termo).itens).slice(0, 6);
    if (!grupos.length && !deps.length) { sugestoes.classList.add("hidden"); return; }
    sugestoes.innerHTML =
      deps.map(d => `<a href="${C.urlDepartamento(d.id)}" data-rota class="flex items-center min-h-[44px] px-3 text-sm font-semibold text-[#0055a5] hover:bg-slate-100 border-b border-slate-100">Ver ${esc(d.nome)}</a>`).join("") +
      grupos.map(g => `<a ${atributosLink(g.principal)} class="flex items-center gap-3 min-h-[52px] px-3 py-1.5 text-sm hover:bg-slate-100 border-b border-slate-100">
        <img src="${esc(g.principal.foto)}" alt="" width="40" height="40" loading="lazy" referrerpolicy="no-referrer" class="w-10 h-10 object-contain shrink-0">
        <span class="min-w-0 flex-1"><span class="block truncate font-semibold">${esc(g.modelo)}</span><span class="block text-xs text-slate-500">${g.menorPreco !== null ? (g.variosPrecos ? "a partir de " : "") + formatarMoeda(g.menorPreco) : "Valor a confirmar"}</span></span></a>`).join("") +
      `<button type="submit" class="w-full text-left min-h-[44px] px-3 text-sm font-semibold text-[#0055a5] hover:bg-slate-100 cursor-pointer">Ver todos os resultados para "${esc(termo)}"</button>`;
    sugestoes.classList.remove("hidden");
  }
  inputBusca.addEventListener("input", () => { clearTimeout(tempoBusca); tempoBusca = setTimeout(mostrarSugestoes, 120); });
  inputBusca.addEventListener("keydown", e => { if (e.key === "Escape") sugestoes.classList.add("hidden"); });
  document.addEventListener("click", e => { if (!e.target.closest("#formBusca")) sugestoes.classList.add("hidden"); });
  $("formBusca").addEventListener("submit", e => {
    e.preventDefault();
    sugestoes.classList.add("hidden");
    inputBusca.blur();
    mudar({ q: inputBusca.value.trim(), dep: selectBuscaCategoria.value || (inputBusca.value.trim() ? "" : estado.dep), marca: "", memoria: "", preco: "" }, { novo: true, rolar: true });
  });

  // ---------- Cliques: links internos sem recarregar, filtros, WhatsApp ----------
  document.addEventListener("click", e => {
    const wa = e.target.closest("a[data-pid]");
    if (wa) registrarClique(wa.dataset.pid);
    const rota = e.target.closest("a[data-rota]");
    if (rota && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
      e.preventDefault();
      sugestoes.classList.add("hidden");
      history.pushState(null, "", rota.getAttribute("href"));
      lerEndereco();
      inputBusca.value = estado.q;
      navegarPara("catalogo", null, false);
      renderizarProdutos();
      if (rota.closest("#barraCategorias, #trilha, #vitrineGrid, #sugestoesBusca, #secoesInicio, footer") && !secaoResultados.classList.contains("hidden")) tituloResultados.scrollIntoView({ block: "start" });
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
  window.addEventListener("popstate", () => { lerEndereco(); inputBusca.value = estado.q; navegarPara(location.hash === "#privacidade" ? "privacidade" : location.hash === "#termos" ? "termos" : "catalogo", null, false); renderizarProdutos(); });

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
  const medirTopo = () => document.documentElement.style.setProperty("--altura-topo", (topoFixo.offsetHeight + 8) + "px");
  medirTopo(); window.addEventListener("resize", medirTopo);

  // Botões e links com data-ir="privacidade|termos|catalogo|topo"
  document.addEventListener("click", e => {
    const alvo = e.target.closest("[data-ir]");
    if (!alvo) return;
    if (alvo.dataset.ir === "topo") rolarParaTopo(); else navegarPara(alvo.dataset.ir, e);
  });

  function navegarPara(pagina, e, rolar = true) {
    if (e) e.preventDefault();
    $("viewCatalogo").classList.toggle("hidden", pagina === "privacidade" || pagina === "termos");
    $("viewPrivacidade").classList.toggle("hidden", pagina !== "privacidade");
    $("viewTermos").classList.toggle("hidden", pagina !== "termos");
    if (pagina === "privacidade" || pagina === "termos") { if (location.hash !== "#" + pagina) history.pushState(null, "", "#" + pagina); }
    else if (location.hash === "#privacidade" || location.hash === "#termos") history.pushState(null, "", location.pathname + location.search);
    if (rolar) rolarParaTopo();
  }

  // ---------- Início ----------
  lerEndereco();
  inputBusca.value = estado.q;
  renderizarProdutos();
  if (location.hash === "#privacidade" || location.hash === "#termos") navegarPara(location.hash.slice(1));
  carregarProdutosDoBanco();
  carregarOfertas();
})();
