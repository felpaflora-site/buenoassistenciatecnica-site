/* Cartões e vitrines da Bueno, usados no navegador (vitrine.js, pagina-produto.js) e no servidor (api/pagina.js),
   para a página chegar ao Google já com os produtos e o navegador desenhar exatamente o mesmo HTML.
   Depende de /js/catalogo.js (carregado antes). */
(function (raiz) {
  const C = typeof module !== "undefined" && module.exports ? require("./catalogo.js") : raiz.Catalogo;

  function esc(v) {
    return String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  // Um só desenho de ícone no site: traço arredondado (mesmo estilo nas páginas, rodapé e avisos)
  const ICONES = {"dolar":"<circle cx=\"12\" cy=\"12\" r=\"9\"></circle><path d=\"M15 9.2c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .8-3 2.1 0 3 6 1.5 6 4.4 0 1.3-1.3 2.1-3 2.1-1.5 0-2.6-.6-3.1-1.6M12 6v12\"></path>","pin":"<path d=\"M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z\"></path><circle cx=\"12\" cy=\"9.5\" r=\"2.5\"></circle>","calendario":"<rect x=\"3.5\" y=\"5\" width=\"17\" height=\"15.5\" rx=\"3\"></rect><path d=\"M8 3v4M16 3v4M3.5 10h17\"></path>","cartao":"<rect x=\"3\" y=\"5.5\" width=\"18\" height=\"13\" rx=\"3\"></rect><path d=\"M3 10h18M7 15h4\"></path>","entrega":"<path d=\"M3 6h11v10H3zM14 10h4l3 3v3h-7z\"></path><circle cx=\"7\" cy=\"18\" r=\"1.8\"></circle><circle cx=\"17\" cy=\"18\" r=\"1.8\"></circle>","cadeado":"<rect x=\"5\" y=\"10.5\" width=\"14\" height=\"10\" rx=\"3\"></rect><path d=\"M8 10.5V8a4 4 0 0 1 8 0v2.5\"></path>","estrela":"<path d=\"M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.700 1-5.8-4.3-4.1 5.9-.9z\"></path>","check":"<path d=\"M5 12.5l4.5 4.5L19 7.5\"></path>","voltar":"<path d=\"M9 7L4 12l5 5M4 12h11a5 5 0 0 1 0 10\"></path>","escudo":"<path d=\"M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6z\"></path><path d=\"M9 12l2 2 4-4\"></path>","relogio":"<circle cx=\"12\" cy=\"12\" r=\"8.5\"></circle><path d=\"M12 7.5V12l3 2\"></path>","email":"<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"3\"></rect><path d=\"M4 7.5l8 5.5 8-5.5\"></path>","ferramenta":"<path d=\"M14.5 6a4.5 4.5 0 0 0 6 6L12 20.5a2.1 2.1 0 0 1-3-3l8.5-8.5\"></path><path d=\"M14.5 6L17 3.5M9 9L4 4\"></path>","busca":"<circle cx=\"11\" cy=\"11\" r=\"6.5\"></circle><path d=\"M16 16l4.5 4.5\"></path>","pausa":"<path d=\"M9 6v12M15 6v12\"></path>","tocar":"<path d=\"M8 5.5l10 6.5-10 6.5z\"></path>","fogo":"<path d=\"M12 3c1 4 6 5.5 6 11a6 6 0 0 1-12 0c0-2.5 1.5-4 2.5-5 .5 2 1.5 2.5 2 2.5C10 8 11 5 12 3z\"></path>","esquerda":"<path d=\"M19 12H5M11 6l-6 6 6 6\"></path>","direita":"<path d=\"M5 12h14M13 6l6 6-6 6\"></path>","fechar":"<path d=\"M6 6l12 12M18 6L6 18\"></path>","caixa":"<path d=\"M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8\"></path>","celular":"<rect x=\"7\" y=\"2.5\" width=\"10\" height=\"19\" rx=\"2.5\"></rect><path d=\"M11 18.5h2\"></path>","tablet":"<rect x=\"4.5\" y=\"3\" width=\"15\" height=\"18\" rx=\"2.5\"></rect><path d=\"M11 18h2\"></path>","pulso":"<rect x=\"6.5\" y=\"6.5\" width=\"11\" height=\"11\" rx=\"3.5\"></rect><path d=\"M9 6.5l.6-3.5h4.8l.6 3.5M9 17.5l.6 3.5h4.8l.6-3.5\"></path>","notebook":"<rect x=\"5\" y=\"5\" width=\"14\" height=\"10\" rx=\"1.5\"></rect><path d=\"M2.5 18.5h19\"></path>","som":"<rect x=\"5.5\" y=\"3\" width=\"13\" height=\"18\" rx=\"3\"></rect><circle cx=\"12\" cy=\"14\" r=\"3.5\"></circle><path d=\"M12 7.5h.01\"></path>","tela":"<rect x=\"7\" y=\"2.5\" width=\"10\" height=\"19\" rx=\"2.5\"></rect><path d=\"M13 3l-2 6 3 3-3 4\"></path>","bateria":"<rect x=\"3\" y=\"7\" width=\"16\" height=\"10\" rx=\"2.5\"></rect><path d=\"M21.5 10.5v3M11.5 9l-2 3h3l-2 3\"></path>","tomada":"<path d=\"M9 3v5M15 3v5M6.5 8h11v3a5.5 5.5 0 0 1-11 0zM12 16.5V21\"></path>","sino":"<path d=\"M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4\"></path>","girar":"<path d=\"M20 12a8 8 0 1 1-2.3-5.6M20 3v4h-4\"></path>","ficha":"<path d=\"M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7\"></path>"};
  const icone = (nome, classe = "ic") => `<svg class="${classe}" viewBox="0 0 24 24" aria-hidden="true">${ICONES[nome]}</svg>`;

  function formatarMoeda(valor) {
    return Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }
  // Sempre "R$ 1.680,00": espaço fixo depois do R$ e algarismos da mesma largura
  function precoHTML(valor, tamanho = "text-2xl") {
    const [inteiro, centavos] = Number(valor).toFixed(2).split(".");
    return `<span class="tabular-nums leading-none text-slate-800 whitespace-nowrap font-bold"><span class="text-xs font-semibold">R$</span>&nbsp;<span class="${tamanho} leading-none tracking-tight">${Number(inteiro).toLocaleString("pt-BR")}</span><span class="text-xs font-semibold">,${centavos}</span></span>`;
  }
  const WA_SVG = `<svg class="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>`;

  // Botão de ação principal ("Pedir"): uma cor só em todo o site — laranja da marca com texto azul-escuro (contraste 6:1)
  const BOTAO_PEDIR = "w-full h-12 flex items-center justify-center gap-1.5 rounded-full bg-[#F7943D] hover:bg-[#E07B22] text-[#0A2E5C] text-sm font-extrabold transition";
  const BOTAO_CARTAO = "botao-cartao";
  const BOTAO_AVISE = "botao-cartao botao-avise";

  const temPreco = p => p.preco !== null && p.preco > 0;
  const esgotado = p => p.emEstoque === false;
  const estaDisponivel = p => !esgotado(p);

  // Completa cada produto com departamento, marca, modelo e memória
  function preparar(p) {
    const preco = p.preco !== undefined ? p.preco : C.precoVenda(p);
    const item = {
      id: p.id ?? null, categoria: p.categoria, tipo: p.tipo || "celular",
      nome: p.nome, info: p.info || "", preco: preco === null || preco === undefined || preco <= 0 ? null : Number(preco),
      emEstoque: p.emEstoque ?? p.em_estoque ?? true, maisVendido: p.maisVendido ?? p.mais_vendido ?? null,
      foto: p.foto || C.imagemReserva(p.nome), fotos: Array.isArray(p.fotos) ? p.fotos.filter(Boolean) : [],
      foto_frente: p.foto_frente || null, foto_verso: p.foto_verso || null,
      ordem: p.ordem ?? 0, preco_anterior: p.preco_anterior ?? null, promocao_ate: p.promocao_ate ?? null
    };
    if (item.emEstoque === false) item.preco = null; // esgotado: o preço antigo não vale mais
    if (item.preco === null) item.emEstoque = false; // sem preço = "Consultar disponibilidade" (dono, 30/12/2026)
    item.dep = C.departamentoDe(item);
    item.marca = C.marcaDe(item);
    item.modelo = C.modeloBase(item.nome);
    item.variacao = C.rotuloVariacao(item.nome);
    item.memoria = C.armazenamentoDe(item);
    item.promocao = C.emPromocao(item);
    item.busca = C.textoBusca(item);
    item.url = C.urlProduto(item);
    return item;
  }

  // Agrupa variações do mesmo modelo em um cartão
  function agrupar(lista) {
    const grupos = new Map();
    lista.forEach(p => {
      const chave = `${p.dep}|${C.semAcento(p.modelo)}`;
      if (!grupos.has(chave)) grupos.set(chave, []);
      grupos.get(chave).push(p);
    });
    return [...grupos.values()].map(vs => {
      vs.sort((a, b) => (esgotado(a) - esgotado(b)) || (temPreco(b) - temPreco(a)) || ((a.preco ?? 0) - (b.preco ?? 0)) || (a.memoria ?? 0) - (b.memoria ?? 0));
      const precos = vs.filter(v => estaDisponivel(v) && temPreco(v)).map(v => v.preco);
      return {
        variantes: vs, principal: vs[0], modelo: vs.length > 1 ? vs[0].modelo : vs[0].nome,
        menorPreco: precos.length ? Math.min(...precos) : null, variosPrecos: new Set(precos).size > 1,
        esgotado: vs.every(esgotado),
        maisVendido: Math.min(...vs.map(v => v.maisVendido || 99)), ordem: Math.min(...vs.map(v => v.ordem)),
        novidade: Math.max(...vs.map(v => v.id || 0)), dep: vs[0].dep, promocao: vs.some(v => v.promocao)
      };
    });
  }

  // Em qualquer ordem: sem preço vai para o fim e esgotado fica por último
  function ordenar(grupos, ordem = "destaques") {
    const ordemDep = id => C.DEPARTAMENTOS.findIndex(d => d.id === id);
    let comparar;
    switch (ordem) {
      case "menor": comparar = (a, b) => a.menorPreco - b.menorPreco; break;
      case "maior": comparar = (a, b) => b.menorPreco - a.menorPreco; break;
      case "novidades": comparar = (a, b) => b.novidade - a.novidade; break;
      default: comparar = (a, b) => {
        // "Baixou de preço" primeiro (mais barata primeiro); depois os mais procurados; depois a ordem da vitrine
        if (a.promocao !== b.promocao) return a.promocao ? -1 : 1;
        if (a.promocao && b.promocao) return a.menorPreco - b.menorPreco;
        const va = a.maisVendido < 99, vb = b.maisVendido < 99;
        if (va !== vb) return va ? -1 : 1;
        if (va && vb) return (ordemDep(a.dep) - ordemDep(b.dep)) || (a.maisVendido - b.maisVendido);
        return a.ordem - b.ordem;
      };
    }
    return grupos.sort((a, b) => (a.esgotado - b.esgotado) || ((a.menorPreco === null) - (b.menorPreco === null)) || comparar(a, b));
  }

  // srcset: o navegador escolhe entre 260, 400 e 800 px pelo tamanho da foto na tela e pela densidade
  // Uma face por foto (dono, 23/12/2026): nunca frente e verso na mesma imagem.
  // FACE = foto principal que junta vários aparelhos -> recorte de um só (imagens/produtos/um/).
  const FACE = {"6483813ac1b1.webp":"/imagens/produtos/um/6483813ac1b1-a.webp","965677914623.webp":"/imagens/produtos/um/965677914623-a.webp","1363ff6ba0c8.webp":"/imagens/produtos/um/1363ff6ba0c8-a.webp","ec740cfab502.webp":"/imagens/produtos/um/ec740cfab502-a.webp","4016b37069a0.webp":"/imagens/produtos/um/4016b37069a0-a.webp","cd2293b5b4c3.webp":"/imagens/produtos/um/cd2293b5b4c3-a.webp","59543ef03a4c.webp":"/imagens/produtos/um/59543ef03a4c-a.webp","08f18299955f.webp":"/imagens/produtos/um/08f18299955f-a.webp","09cd5e604f96.webp":"/imagens/produtos/um/09cd5e604f96-a.webp","62efdf8c44d8.webp":"/imagens/produtos/um/62efdf8c44d8-a.webp","a7a7a3df4bc8.webp":"/imagens/produtos/um/a7a7a3df4bc8-a.webp","f04bcb2c4689.webp":"/imagens/produtos/um/f04bcb2c4689-a.webp","c28c42e273ba.webp":"/imagens/produtos/um/c28c42e273ba-a.webp","70dc69388c26.webp":"/imagens/produtos/um/70dc69388c26-a.webp","1d5683d3cbe8.webp":"/imagens/produtos/um/1d5683d3cbe8-a.webp","f3a95422425c.webp":"/imagens/produtos/um/f3a95422425c-a.webp","5c79040a078a.webp":"/imagens/produtos/um/5c79040a078a-a.webp","e06928584ad2.webp":"/imagens/produtos/um/e06928584ad2-a.webp","966239d461bc.webp":"/imagens/produtos/um/966239d461bc-a.webp"};
  // imagens/palco/<id>nc-*, mc-*, oc-*: parte que faltava na foto original foi refeita no Canva (24/12/2026).
  // A ficha explica que parte da foto foi completada.
  const REFEITA = /\/palco\/\d+[mno]c-[ab]\.webp/;
  const refeita = p => REFEITA.test(p.foto_frente || "") || REFEITA.test(p.foto_verso || "");
  // Aviso "Imagem ilustrativa" em todos os aparelhos (dono, 25/12/2026); acessório usa foto real
  const ilustrativa = p => p.dep !== "acessorios";
  const avisoIlustrativa = p => ilustrativa(p) ? `<span class="absolute bottom-1 right-1 bg-white text-slate-800 text-[10px] px-1.5 rounded">Imagem ilustrativa</span>` : "";
  const DEPS_UMA_FACE = ["celulares", "tablets"];
  const arquivo = u => String(u || "").split("?")[0].split("/").pop();
  // [frente, verso]; o verso é null quando só há uma foto de um lado
  function lados(p) {
    if (p.foto_frente) return [p.foto_frente, p.foto_verso || null];
    return [FACE[arquivo(p.foto)] || p.foto, null];
  }
  // Fotos da galeria: celular e tablet mostram só as faces separadas; o resto mantém a galeria
  function fotosProduto(p) {
    const l = lados(p);
    const lista = DEPS_UMA_FACE.includes(p.dep) ? l : [l[0], ...(Array.isArray(p.fotos) ? p.fotos : [])];
    return lista.filter((u, i, a) => u && a.indexOf(u) === i).slice(0, 6);
  }

  const TAMANHOS_CARTAO = "(min-width: 1280px) 240px, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw";
  // Carrosséis da inicial: cartão w-40 / sm:w-48 menos borda e p-4 da foto
  const TAMANHOS_CARROSSEL = "(min-width: 640px) 158px, 126px";
  function tamanhos(u, carrossel) {
    const ss = C.srcsetFoto(u);
    return ss ? ` srcset="${esc(ss)}" sizes="${carrossel ? TAMANHOS_CARROSSEL : TAMANHOS_CARTAO}"` : "";
  }

  function fotoHTML(item, classes, prioridade, carrossel) {
    const carga = prioridade === "alta" ? 'loading="eager" fetchpriority="high"' : prioridade === "normal" ? 'loading="eager"' : 'loading="lazy"';
    const u = lados(item)[0];
    return `<img src="${esc(u)}"${tamanhos(u, carrossel)} alt="${esc(item.nome)}" width="400" height="400" decoding="async" ${carga} referrerpolicy="no-referrer"
      class="${classes} object-contain transition">`;
  }

  // Ficha em etiquetas curtas (256GB, 8GB RAM, 5G, NFC): só o que está escrito na lista e vale para todas as versões do cartão
  const gb = m => m >= 1024 ? m / 1024 + "TB" : m + "GB";
  function faixaDe(nums, texto) {
    if (nums.length < 2) return nums.map(texto).join("");
    return `${texto(nums[0])} ${nums.length === 2 ? "ou" : "a"} ${texto(nums[nums.length - 1])}`;
  }
  function etiquetas(g) {
    const vs = g.esgotado ? g.variantes : g.variantes.filter(estaDisponivel);
    const fichas = vs.map(v => v.info.split("•").map(x => x.trim()).filter(Boolean));
    const unicos = lista => [...new Set(lista)].sort((a, b) => a - b);
    const emTodas = (teste, texto = x => x) => {
      const achados = fichas.map(f => f.find(x => teste.test(x)));
      return achados.every(x => x && x === achados[0]) ? texto(achados[0]) : "";
    };
    const rams = vs.map(v => Number((/(\d+)\s?GB(?: de)? RAM/i.exec(v.nome + " • " + v.info) || [])[1]) || 0);
    const falta = x => vs.some(v => C.faltaInformar(v).includes(x));
    return [
      falta("armazenamento") ? "GB: consultar" : faixaDe(unicos(vs.map(v => v.memoria).filter(Boolean)), gb).replace(/GB (ou|a) (\d+GB)$/, " $1 $2"),
      rams.every(Boolean) ? faixaDe(unicos(rams), n => n + "GB").replace(/GB (ou|a) (\d+GB)$/, " $1 $2") + " RAM" : falta("RAM") ? "RAM: consultar" : "",
      emTodas(/^[45]G$/), emTodas(/^NFC$/i), emTodas(/^\d+ ?mm$/), emTodas(/^GPS\b/, x => x.length > 14 ? "GPS" : x),
      ["celulares", "tablets"].includes(g.dep) ? "" : emTodas(/^IP\d\d/),
      g.dep === "notebooks" ? emTodas(/^Tela \d/, x => /^Tela [\d,]+"/.exec(x) ? /[\d,]+"/.exec(x)[0] : "") : ""
    ].filter(Boolean).slice(0, 4);
  }
  const etiquetasHTML = g => {
    const lista = etiquetas(g);
    return lista.length ? `<ul class="etiquetas" aria-label="Ficha resumida">${lista.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : "";
  };
  // Aviso compacto: disponível hoje e preço que acompanha o dólar (a explicação fica na barra de confiança)
  const situacaoHTML = g => g.esgotado || g.menorPreco === null
    ? "" // o lugar do preço já diz "Consultar disponibilidade"
    : `<p class="situacao">Disponível<span class="situacao-dolar" title="O preço acompanha o dólar">${icone("dolar")}<span class="sr-only sm:not-sr-only">Preço do dia</span></span></p>`;

  function acaoHTML(g) {
    const p = g.principal, pid = esc(p.id ?? p.nome);
    if (g.esgotado) return `<a href="${esc(C.linkWhatsApp(p))}" data-pid="${pid}" target="_blank" rel="noopener noreferrer" class="${BOTAO_AVISE}">${WA_SVG} Consultar<span class="sr-only"> no WhatsApp a disponibilidade: ${esc(g.modelo)}</span></a>`;
    if (g.variantes.length > 1 && p.id) return `<a href="${esc(p.url)}" class="${BOTAO_CARTAO}">${g.variantes.length} versões ${icone("direita")}<span class="sr-only"> de ${esc(g.modelo)}</span></a>`;
    return `<a href="${esc(C.linkWhatsApp(p))}" data-pid="${pid}" target="_blank" rel="noopener noreferrer" class="${BOTAO_CARTAO}">${WA_SVG} Pedir<span class="sr-only"> ${esc(g.modelo)} no WhatsApp</span></a>`;
  }
  function precoGrupoHTML(g, tamanho) {
    const fora = g.esgotado || g.menorPreco === null;
    const promo = g.variantes.find(v => v.promocao && v.preco === g.menorPreco);
    const acima = fora ? "" : promo
      ? `<s>${esc(formatarMoeda(Number(promo.preco_anterior)))}</s> <span class="sr-only">(preço anterior)</span>`
      : g.variosPrecos ? "a partir de" : "";
    return `<div><p class="h-4 text-[11px] text-slate-600 truncate tabular-nums">${acima}</p>${fora
      ? '<span class="flex items-center h-7 text-xs font-bold text-slate-600 leading-[14px]">Consultar disponibilidade</span>'
      : `<span class="flex flex-wrap items-baseline gap-x-1 min-h-7">${precoHTML(g.menorPreco, tamanho)}<span class="text-[11px] font-semibold text-slate-600">${g.dep === "acessorios" ? "fixo" : "no Pix"}</span></span>`}</div>`;
  }
  const marcaHTML = p => `<span class="block h-4 text-[11px] font-bold uppercase tracking-wide text-[#0052A5] truncate">${esc(C.nomeMarca(p.marca))}${C.ehCPO(p) ? " · Recondicionado" : ""}</span>`;

  // Cartão enxuto (dono, 23 e 29/12/2026): foto de uma face, marca, nome, etiquetas, preço, situação e botão.
  function cardGrupo(g, indice, primeira, nivel = "h2", carrossel = false) {
    const p = g.principal;
    const promo = g.variantes.find(v => v.promocao && v.preco === g.menorPreco);
    // O verso aparece ao passar o mouse (computador)
    const verso = lados(p)[1];
    const segunda = verso && !g.esgotado
      ? `<img src="${esc(verso)}" alt="" width="304" height="664" loading="lazy" decoding="async" aria-hidden="true" class="vitrine-verso hidden sm:block absolute inset-0 w-full h-full p-3 object-contain opacity-0 group-hover:opacity-100 transition-opacity">`
      : "";
    return `
      <article class="cartao ${g.esgotado ? "cartao-fora" : ""} group relative w-full h-full flex flex-col text-slate-800">
        <a href="${esc(p.url)}" tabindex="-1" aria-hidden="true" class="vitrine-foto relative block w-full aspect-square shrink-0 isolate overflow-hidden">
          ${fotoHTML(p, `absolute inset-0 w-full h-full p-3 ${g.esgotado ? "grayscale opacity-60" : segunda ? "sm:group-hover:opacity-0" : ""}`, primeira ? "alta" : indice < 2 ? "normal" : "", carrossel)}
          ${segunda}
          ${avisoIlustrativa(p)}
          ${promo && !g.esgotado ? `<span class="absolute top-0 right-0 bg-[#0052A5] text-white text-[10px] min-[360px]:text-[11px] font-extrabold px-1 min-[360px]:px-2 py-1 rounded-bl-lg">Baixou de preço</span>` : ""}
          ${g.maisVendido < 99 && !g.esgotado ? `<span class="absolute top-2 left-2 bg-[#F7943D] text-[#0A2E5C] text-sm leading-none rounded-full p-1.5" title="Mais procurado">${icone("fogo")}<span class="sr-only">Mais procurado</span></span>` : ""}
        </a>
        <div class="flex flex-col flex-grow p-3 gap-1">
          ${marcaHTML(p)}
          <${nivel} class="text-sm font-bold leading-[22px]"><a href="${esc(p.url)}" class="relative block py-[11px] -my-[11px] hover:text-[#0052A5] hover:underline"><span class="linha-2">${esc(g.modelo)}</span></a></${nivel}>
          ${etiquetasHTML(g)}
          <div class="mt-auto pt-1 space-y-1">
            ${precoGrupoHTML(g, "text-lg min-[360px]:text-xl sm:text-2xl")}
            ${situacaoHTML(g)}
            <div class="pt-1.5">${acaoHTML(g)}</div>
          </div>
        </div>
      </article>`;
  }

  // "Mais procurados" (página inicial): cartões deitados num carrossel que a pessoa rola; quem aparece aqui
  // não se repete no carrossel do departamento. A ordem vem dos cliques reais de 30 dias (produtos.mais_vendido).
  function cardDestaque(g) {
    const p = g.principal;
    return `
      <article class="cartao cartao-destaque group relative w-full h-full flex text-slate-800">
        <a href="${esc(p.url)}" tabindex="-1" aria-hidden="true" class="vitrine-foto relative block w-[42%] shrink-0 isolate overflow-hidden">
          ${fotoHTML(p, "absolute inset-0 w-full h-full p-3", "", true)}
          ${avisoIlustrativa(p)}
        </a>
        <div class="flex flex-col flex-1 min-w-0 p-3 sm:p-4 gap-1">
          ${marcaHTML(p)}
          <h3 class="text-base font-bold leading-[22px]"><a href="${esc(p.url)}" class="relative block py-[11px] -my-[11px] hover:text-[#0052A5] hover:underline"><span class="linha-2">${esc(g.modelo)}</span></a></h3>
          ${etiquetasHTML(g)}
          <div class="mt-auto pt-1 space-y-1">
            ${precoGrupoHTML(g, "text-xl sm:text-2xl")}
            ${situacaoHTML(g)}
            <div class="pt-1.5">${acaoHTML(g)}</div>
          </div>
        </div>
      </article>`;
  }
  function maisProcurados(produtos) {
    const lista = ordenar(agrupar(produtos), "destaques").filter(g => g.maisVendido < 99 && !g.esgotado).sort((a, b) => a.maisVendido - b.maisVendido).slice(0, 8);
    return lista.length > 1 ? lista : [];
  }
  function maisProcuradosHTML(lista) {
    if (!lista.length) return "";
    const seta = (dir, nome) => `<button type="button" data-rolar="carrossel-procurados" data-dir="${dir}" aria-label="${nome}" class="bt-redondo">${icone(dir < 0 ? "esquerda" : "direita")}</button>`;
    return `
      <section id="mais-procurados" aria-labelledby="tit-procurados" class="scroll-mt-4 text-[#0052A5]">
        <div class="flex items-center justify-between gap-3 mb-4">
          <h2 id="tit-procurados" class="titulo text-lg sm:text-3xl font-extrabold">Mais procurados</h2>
          <div class="flex items-center gap-2 shrink-0 ${lista.length <= 3 ? "lg:hidden" : ""}">${seta(-1, "Ver mais procurados anteriores")}${seta(1, "Ver outros mais procurados")}</div>
        </div>
        <ul id="carrossel-procurados" class="flex gap-3 sm:gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory py-1">
          ${lista.map(g => `<li class="snap-start shrink-0 w-[88%] sm:w-[22rem] lg:w-[calc((100%-2rem)/3)] flex">${cardDestaque(g)}</li>`).join("")}
        </ul>
      </section>`;
  }

  // Contagem igual em todo o site: modelos à venda (e, à parte, os que estão sem valor)
  function contagemTexto(grupos) {
    const v = grupos.filter(g => !g.esgotado).length, e = grupos.length - v;
    return [v ? `${v} ${v === 1 ? "modelo" : "modelos"} à venda` : "", e ? `${e} a consultar` : ""].filter(Boolean).join(" • ");
  }

  // Vitrines da página inicial na ordem do dono (23/12/2026); departamento sem nada à venda vai para o fim.
  // O menu segue a ordem de C.DEPARTAMENTOS.
  const ORDEM_INICIAL = ["promocao-do-dia", "celulares", "tablets", "smartwatches", "notebooks", "caixas-de-som"];
  function secoesIniciais(produtos) {
    const posicao = id => (ORDEM_INICIAL.indexOf(id) + 1) || 99;
    return C.DEPARTAMENTOS
      .map(d => ({ d, grupos: ordenar(agrupar(produtos.filter(p => C.noDepartamento(p, d.id))), "destaques") }))
      .filter(x => x.grupos.length)
      .map(x => ({ ...x, vazio: x.grupos.every(g => g.esgotado) }))
      .sort((a, b) => (a.vazio - b.vazio) || (posicao(a.d.id) - posicao(b.d.id)));
  }
  function secoesIniciaisHTML(produtos) {
    const secoes = secoesIniciais(produtos);
    const vazios = secoes.filter(x => x.vazio);
    const procurados = maisProcurados(produtos), jaMostrado = new Set(procurados.map(g => g.principal));
    return maisProcuradosHTML(procurados) + secoes.filter(x => !x.vazio).map((x, i) => secaoDepartamento(x.d, x.grupos, i, jaMostrado)).join("") + (vazios.length ? `
      <section id="sem-estoque" aria-labelledby="tit-sem-estoque" class="scroll-mt-4 rounded-3xl bg-slate-300 text-slate-800 p-4 sm:p-6">
        <h2 id="tit-sem-estoque" class="titulo text-lg sm:text-2xl font-extrabold">Consulte a disponibilidade no WhatsApp</h2>
        <ul class="mt-4 flex flex-wrap gap-2">${vazios.map(x => `<li><a href="${C.urlDepartamento(x.d.id)}" data-rota class="bt bg-white text-slate-800">${esc(x.d.nome)}</a></li>`).join("")}</ul>
      </section>` : "");
  }

  // Vitrine de um departamento na página inicial (carrossel que anda sozinho devagar).
  function secaoDepartamento(dep, grupos, posicao, jaMostrado = new Set()) {
    const vazio = false, aVenda = grupos.filter(g => !g.esgotado).length;
    const LIMITE = 12;
    const outros = grupos.filter(g => !jaMostrado.has(g.principal)); // os "Mais procurados" já estão logo acima
    const mostrar = (outros.length ? outros : grupos).slice(0, LIMITE);
    const id = "carrossel-" + dep.id;
    const seta = vazio ? "w-12 h-12 rounded-full bg-white text-slate-800 text-xl font-bold hover:bg-slate-100 cursor-pointer" : "bt-redondo";
    return `
      <section id="dep-${dep.id}" aria-labelledby="tit-${dep.id}" class="scroll-mt-4 ${vazio ? "rounded-3xl bg-slate-300 text-slate-800 p-3 sm:p-5" : "text-[#0052A5]"}">
        <div class="flex items-center justify-between gap-3 mb-4">
          <div class="min-w-0">
            <h2 id="tit-${dep.id}" class="titulo text-lg sm:text-3xl font-extrabold"><a href="${C.urlDepartamento(dep.id)}" data-rota class="inline-flex items-center min-h-[44px] hover:underline">${esc(dep.nome)}</a></h2>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <a href="${C.urlDepartamento(dep.id)}" data-rota aria-label="Ver todos: ${esc(dep.nome)}" class="hidden sm:inline-flex items-center min-h-[44px] px-3 text-sm font-bold underline">Ver todos</a>
            <button type="button" data-pausar="${id}" aria-pressed="false" aria-label="Pausar o carrossel de ${esc(dep.nome)}" class="hidden ${seta}"><span aria-hidden="true">${icone("pausa")}</span></button>
            <button type="button" data-rolar="${id}" data-dir="-1" aria-label="Ver ${esc(dep.nome)} anteriores" class="${seta}">${icone("esquerda")}</button>
            <button type="button" data-rolar="${id}" data-dir="1" aria-label="Ver mais ${esc(dep.nome)}" class="${seta}">${icone("direita")}</button>
          </div>
        </div>
        <div id="${id}" data-auto class="flex gap-3 sm:gap-4 overflow-x-auto no-scrollbar snap-x scroll-smooth py-1">
          ${mostrar.map((g, i) => `<div class="snap-start shrink-0 w-44 sm:w-56 flex">${cardGrupo(g, posicao === 0 ? i : 99, false, "h3", true)}</div>`).join("")}
          <a href="${C.urlDepartamento(dep.id)}" data-rota class="snap-start shrink-0 w-44 sm:w-56 min-h-[44px] flex flex-col items-center justify-center gap-2 rounded-2xl border border-[#0052A5]/25 hover:border-[#0052A5]/60 hover:bg-white transition text-center font-bold">
            <span class="text-2xl">${icone("direita")}</span><span>${grupos.length > 1 ? `Ver todos os ${grupos.length}<br>${esc(dep.promocao ? "que baixaram de preço" : dep.nome.toLowerCase())}` : "Ver página<br>completa"}</span>
          </a>
        </div>
      </section>`;
  }

  // ---------- Palco (página inicial): só aparelhos com fotos separadas de frente e verso (imagens/palco/) ----------
  // Chave = arquivo da foto principal; valor = [nome dos arquivos em imagens/palco, cor da lateral, altura ÷ largura].
  // Só entra aparelho com frente e verso. Trocou a foto principal no banco? O aparelho volta a só inclinar até ganhar nova entrada.
  const GIRO = {"apple-iphone-14-pro-1.webp":["302o","#6b5f70",2.08],"samsung-galaxy-s25-1.webp":["299o","#c3cede",2.064],"samsung-galaxy-s26-1.webp":["300o","#3a3e42",2.067],"e8af83171d57.webp":["113n","#31333d",2.184],"realme-note-60x-1.webp":["80o","#b5d6bd",2.201],"xiaomi-poco-c71-1.webp":["54m","#786040",2.184],"xiaomi-redmi-a7-pro-1.webp":["30n","#98a283",2.169],"realme-note70-2.webp":["79n","#202327",2.234],"realme-note80-1.webp":["76o","#9dadb8",2.202],"xiaomi-redmi-15c-4g-1.webp":["29n","#23417d",2.169],"xiaomi-poco-c81-pro-1.webp":["51m","#385354",2.161],"xiaomi-poco-c85-1.webp":["49m","#697197",2.201],"d54f17f79aa4.webp":["111n","#8f4458",2.322],"xiaomi-redmi17-4g-1.webp":["24m","#1f2522",2.171],"xiaomi-poco-c95-pro-1.webp":["47n","#333536",2.185],"realme-c100i-1.webp":["62n","#b4a4b6",2.257],"xiaomi-redmi-note-15-4g-global-1.webp":["20n","#272b2e",2.169],"xiaomi-redmi-note-17-1.webp":["6n","#d7d4f4",2.169],"realme-c75-1.webp":["066o","#b8a26a",2.188],"realme-c75x-1.webp":["67n","#c1a8ad",2.218],"xiaomi-redmi-pad2-1.webp":["96n","#8699a0",1.533],"realme-c100x-1.webp":["61n","#263c64",2.105],"xiaomi-redmi-15-4g-1.webp":["25n","#9895a9",2.087],"bad85a228063.webp":["65m","#3f5a5a",2.23],"xiaomi-redmi-note-17-4g-1.webp":["6n","#d7d4f4",2.169],"realme-c85-1.webp":["063o","#8ba6e6",2.146],"xiaomi-redmi-note-14s-1.webp":["21n","#c5bfda",2.177],"realme-c85-pro-1.webp":["64o","#47565a",2.126],"xiaomi-poco-m8-1.webp":["45n","#181a1c",2.177],"xiaomi-redmi-note-15-pro-4g-global-1.webp":["17n","#232427",2.163],"xiaomi-poco-m8-pro-1.webp":["43n","#2c2d31",2.079],"xiaomi-redmi-note-15-pro-global-1.webp":["16n","#8b8380",2.069],"xiaomi-poco-x8-1.webp":["39n","#a8a8a8",2.125],"realme-p4-power-1.webp":["58n","#994821",2.181],"xiaomi-redmi-note-17-pro-1.webp":["4n","#c5a588",2.094],"xiaomi-poco-x7-pro-1.webp":["40n","#282828",2.135],"xiaomi-redmi-note-15-pro-plus-global-1.webp":["14n","#4b3729",2.108],"xiaomi-poco-x8-pro-1.webp":["38n","#29282b",2.119],"xiaomi-redmi-note-17-pro-max-1.webp":["3n","#9daa92",2.069],"xiaomi-15t-1.webp":["13n","#a18e87",2.11],"xiaomi-poco-x8-pro-max-1.webp":["35n","#cee5f0",2.112],"apple-iphone-15-1.webp":["220n","#cbb6b6",2.089],"xiaomi-poco-f8-pro-1.webp":["33o","#4a4d50",2.1],"xiaomi-15t-pro-1.webp":["12n","#796b65",2.102],"xiaomi-15-1.webp":["11m","#a6aabf",2.145],"apple-iphone-16-1.webp":["221n","#7181ba",2.089],"apple-iphone-17-1.webp":["222n","#bdb4c0",2.125],"61835fbd96fe.webp":["287n","#221416",2.105],"dbb2e85cb6bf.webp":["287n","#221416",2.105],"motorola-moto-g06-1.webp":["168n","#55702f",2.211],"samsung-galaxy-a07-2.webp":["91n","#808495",2.158],"a9df715e8aed.webp":["147n","#1a212e",2.273],"samsung-galaxy-a17-4g-1.webp":["157n","#8fa1ac",2.102],"samsung-galaxy-a57-2.webp":["159n","#a8b0b6",2.099],"motorola-edge-60-fusion-1.webp":["175n","#5f9193",2.184],"samsung-galaxy-a37-2.webp":["89n","#2b2a2e",2.086],"samsung-galaxy-s26-fe-1.webp":["165n","#a2b1ad",2.099],"samsung-galaxy-s26-plus-1.webp":["86n","#a8b4bd",2.095],"motorola-signature-1.webp":["176n","#6b6248",2.1],"samsung-galaxy-z-flip8-1.webp":["166n","#c9acb9",2.214],"samsung-galaxy-s25-ultra-sm-s938-1.webp":["87n","#8c919c",2.125],"samsung-galaxy-s26-ultra-1.webp":["84n","#535468",2.299],"apple-iphone-16e-1.webp":["274n","#c5c5c5",2.086],"apple-iphone-17-pro-max-1.webp":["284n","#c66c37",2.069],"dcd0d885d314.webp":["197n","#a0b4b0",2.178],"honor-x5c-plus-1.webp":["99n","#9fb4af",2.174],"motorola-moto-g56-1.webp":["173n","#6b7878",2.174],"motorola-razr-40-ultra-1.webp":["174n","#b13050",2.299],"oukitel-c17-plus-1.webp":["200n","#bc6632",2.069],"oukitel-c26-1.webp":["201n","#cb773f",2.247],"oukitel-c68-1.webp":["202n","#c0b88e",2.125],"bb5a4baebcd2.webp":["203n","#3e3e3e",2.197],"oukitel-c69-1.webp":["204n","#9f90b8",2.128],"oukitel-p1-1.webp":["109n","#cccccc",2.161],"oukitel-p1-pro-1.webp":["108n","#8c705c",2.118],"xiaomi-poco-f6-pro-1.webp":["193n","#101114",2.161],"xiaomi-poco-x8s-1.webp":["191n","#b0bac4",2.128],"realme-c61-1.webp":["75n","#78b099",2.266],"realme-c63-1.webp":["73n","#1e2f40",2.273],"realme-note-50-2.webp":["188n","#86aabc",2.178],"samsung-galaxy-s25-plus-sm-s936-1.webp":["161n","#aab6ae",2.118],"samsung-galaxy-z-fold7-2.webp":["85n","#131f3c",2.227],"tecno-pova-slim-1.webp":["205n","#879cb1",2.204],"tecno-spark-30c-1.webp":["106n","#bcbcbc",2.211],"tecno-spark50-1.webp":["105n","#81a187",2.17],"xiaomi-15-pro-1.webp":["10n","#c4c4c4",2.171],"985fcf38ac2a.webp":["287n","#221416",2.105],"891057698e41.webp":["147n","#1a212e",2.273],"618d2af263d6.webp":["65m","#3f5a5a",2.23],"f054df74124c.webp":["203n","#3e3e3e",2.197],"ea0f89a2400b.webp":["111n","#8f4458",2.322],"b7ac876bb285.webp":["287n","#221416",2.105],"59906a6d2bc3.webp":["113n","#31333d",2.184],"52ec6dabd2ff.webp":["220n","#cbb6b6",2.089],"d7113a02a5f4.webp":["221n","#7181ba",2.089],"9b9514c71041.webp":["274n","#c5c5c5",2.086],"c5a14b81ae96.webp":["222n","#bdb4c0",2.125],"a93635819dd6.webp":["284n","#c66c37",2.069],"7e71b128969f.webp":["99n","#9fb4af",2.174],"02cee8c210a7.webp":["175n","#5f9193",2.184],"66e0de522861.webp":["168n","#55702f",2.211],"2b5206466082.webp":["173n","#6b7878",2.174],"191f1be66ccf.webp":["174n","#b13050",2.299],"32e98faf9139.webp":["176n","#6b6248",2.1],"10bfd1463769.webp":["200n","#bc6632",2.069],"13d24860ca20.webp":["201n","#cb773f",2.247],"6f9e2e4aabcc.webp":["202n","#c0b88e",2.125],"1539148ffddc.webp":["204n","#9f90b8",2.128],"e10718a324b2.webp":["109n","#cccccc",2.161],"bd4e1e4ebbd6.webp":["108n","#8c705c",2.118],"b750b44689c8.webp":["62n","#b4a4b6",2.257],"09e6907954c6.webp":["61n","#263c64",2.105],"0edabcb58733.webp":["75n","#78b099",2.266],"1d37a4cfef17.webp":["73n","#1e2f40",2.273],"a1edb3c83493.webp":["066o","#b8a26a",2.188],"5e0ed441c29c.webp":["67n","#c1a8ad",2.218],"ec154c5a3be2.webp":["063o","#8ba6e6",2.146],"41938bec3631.webp":["64o","#47565a",2.126],"49bf404588ac.webp":["188n","#86aabc",2.178],"defc1588ac94.webp":["80o","#b5d6bd",2.201],"a9e559905659.webp":["79n","#202327",2.234],"163e88675d33.webp":["76o","#9dadb8",2.202],"b306a6167a0e.webp":["58n","#994821",2.181],"c3613004cb08.webp":["91n","#808495",2.158],"3f4d5b36e69e.webp":["157n","#8fa1ac",2.102],"e4f1173e2ed7.webp":["89n","#2b2a2e",2.086],"149e046f74de.webp":["159n","#a8b0b6",2.099],"4e29eeaac6cf.webp":["161n","#aab6ae",2.118],"467675a2bdaa.webp":["87n","#8c919c",2.125],"b63cbd7a6af7.webp":["165n","#a2b1ad",2.099],"ec7beaf008e8.webp":["86n","#a8b4bd",2.095],"137d1db71936.webp":["84n","#535468",2.299],"ca846f09d096.webp":["166n","#c9acb9",2.214],"92503ea12ac1.webp":["85n","#131f3c",2.227],"cfafb9de238f.webp":["205n","#879cb1",2.204],"b7b85fa4a7ca.webp":["106n","#bcbcbc",2.211],"ddf9465fb8d2.webp":["105n","#81a187",2.17],"1b10e7d1b8da.webp":["11m","#a6aabf",2.145],"3a8aca9ed6f7.webp":["10n","#c4c4c4",2.171],"2e1df9609ec5.webp":["13n","#a18e87",2.11],"c7f4ff17b7c5.webp":["12n","#796b65",2.102],"8ff9de6a057b.webp":["54m","#786040",2.184],"42c1f3f06538.webp":["51m","#385354",2.161],"76a954a9c0d1.webp":["49m","#697197",2.201],"9ef1f4da4089.webp":["47n","#333536",2.185],"23307874ae43.webp":["193n","#101114",2.161],"705702747986.webp":["33o","#4a4d50",2.1],"8c07b36fa255.webp":["45n","#181a1c",2.177],"0b624a39ec3c.webp":["43n","#2c2d31",2.079],"7777de0a4dda.webp":["40n","#282828",2.135],"83bc42f681d9.webp":["39n","#a8a8a8",2.125],"3bc9aa1554cf.webp":["38n","#29282b",2.119],"d3e66b8f8393.webp":["35n","#cee5f0",2.112],"a57acd3215e5.webp":["191n","#b0bac4",2.128],"37d21c2a4304.webp":["25n","#9895a9",2.087],"f09a208e0d3b.webp":["29n","#23417d",2.169],"25cd6e6dbfdd.webp":["30n","#98a283",2.169],"3a5f789fe95f.webp":["21n","#c5bfda",2.177],"a7de7a08a785.webp":["20n","#272b2e",2.169],"e95b1aacded4.webp":["17n","#232427",2.163],"ab1f5cd75121.webp":["16n","#8b8380",2.106],"cf8c0838b104.webp":["14n","#4b3729",2.108],"bf7f35f4771d.webp":["6n","#d7d4f4",2.169],"3b0bc20f29a2.webp":["6n","#d7d4f4",2.169],"c3ddece6141a.webp":["4n","#c5a588",2.094],"bb9a8f09e24e.webp":["3n","#9daa92",2.069],"9bc22d7cbedf.webp":["96n","#8699a0",1.533],"536ffd3c8690.webp":["24m","#1f2522",2.171],"4016b37069a0.webp":["1o","#4e6599",2.096],"9a895d128b80.webp":["8o","#d7d7d9",2.15],"8ad42d356c0f.webp":["18o","#cad0e9",2.167],"c8e2761dfe2b.webp":["55o","#e7e7e9",2.123],"38b35c343276.webp":["70o","#2a302e",2.194],"731658cb3f19.webp":["90o","#4d4e52",2.085],"83a448861cfe.webp":["92o","#c25049",2.185],"59543ef03a4c.webp":["93o","#696c6d",0.653],"cd2293b5b4c3.webp":["94o","#6a6c71",0.66],"a7a7a3df4bc8.webp":["97o","#846b73",2.129],"47779fae965d.webp":["98o","#f5efe8",2.146],"a3559395e246.webp":["100o","#d3d3d5",2.129],"f04bcb2c4689.webp":["101o","#bba7f7",2.204],"70dc69388c26.webp":["103o","#faa35a",2.129],"c28c42e273ba.webp":["104o","#5d5f61",2.19],"d956d7c07427.webp":["160o","#a49d98",2.046],"c403d80fa111.webp":["162o","#4c5675",2.09],"83bc167fa2ff.webp":["167o","#fafaf9",1.502],"f90038f839d1.webp":["172o","#2c5595",2.175],"966239d461bc.webp":["190o","#3f4143",2.09],"5c79040a078a.webp":["194o","#def9c9",2.098],"e06928584ad2.webp":["195o","#5c383b",2.09],"1d5683d3cbe8.webp":["199o","#f9a062",2.16],"fa5c6726272f.webp":["206o","#ececec",2.194],"08f18299955f.webp":["270o","#425845",2.04],"09cd5e604f96.webp":["271o","#fce46e",2.046],"62efdf8c44d8.webp":["291o","#e6e5e3",1.41]};
  // As duas fotos vêm do banco (foto_frente e foto_verso); o GIRO dá a cor da lateral e a proporção
  // e serve de reserva quando o produto ainda não tem as colunas preenchidas.
  const giroDe = p => {
    const g = GIRO[String(p.foto || "").split("?")[0].split("/").pop()];
    if (p.foto_frente && p.foto_verso) return [p.foto_frente, p.foto_verso, g ? g[1] : "#31333d", g ? g[2] : 2.167];
    return g ? [`/imagens/palco/${g[0]}-a.webp`, `/imagens/palco/${g[0]}-b.webp`, g[1], g[2]] : null;
  };
  // Aparelho em 3D: frente, verso e camadas de lateral
  // "depois" (palco): [frente, verso] que só baixam depois que a página abre; o endereço espera em data-src
  function aparelho3D(g, alt, carga, classe, depois = []) {
    const [frente, verso, cor, prop] = g;
    const alto = Math.round(304 * prop);
    // Tablet deitado: a largura manda; a altura acompanha e fica centralizada
    const deitado = prop < 1, a = Math.round(90 * prop);
    return `<div class="palco-ap${classe || ""}${deitado ? " deitado" : ""}" data-gira style="--k:${cor};aspect-ratio:304/${alto}${deitado ? `;height:${a}%;top:${(100 - a) / 2}%` : ""}">${[-8, -4, 0, 4, 8].map(z => `<i style="transform:translateZ(${z}px)"></i>`).join("")}<img ${depois[0] ? "data-src" : "src"}="${esc(frente)}" alt="${esc(alt)}, frente" width="304" height="${alto}" ${carga} decoding="async" draggable="false" style="transform:translateZ(9px)"><img ${depois[1] ? "data-src" : "src"}="${esc(verso)}" alt="${esc(alt)}, verso" width="304" height="${alto}" loading="lazy" fetchpriority="low" decoding="async" draggable="false" style="transform:rotateY(180deg) translateZ(9px)"></div>`;
  }

  // Mostra só a face voltada para quem olha (não depende do backface-visibility, que falha em alguns celulares)
  function mostrarFace(ap, angulo) {
    const faces = ap.querySelectorAll("img");
    if (faces.length < 2) return;
    const atras = Math.cos(angulo * Math.PI / 180) < 0;
    faces[0].style.visibility = atras ? "hidden" : "";
    faces[1].style.visibility = atras ? "" : "hidden";
  }

  // Página do produto: arrastar, setas do teclado ou o botão giram o aparelho. Sem frente e verso, a foto só inclina.
  function iniciarGiro(caixa) {
    if (typeof window === "undefined" || !caixa) return;
    const alvo = caixa.querySelector("[data-gira]");
    if (!alvo) return;
    const completo = caixa.dataset.giro === "360", base = completo ? "translateX(-50%) " : "";
    const limitar = a => completo ? a : Math.max(-35, Math.min(35, a));
    let angulo = 0, meta = 0, pega = null, quadro = 0;
    const passo = () => {
      quadro = 0;
      angulo += (meta - angulo) * (reduzir() ? 1 : .08);
      alvo.style.transform = `${base}rotateY(${angulo.toFixed(1)}deg)`;
      mostrarFace(alvo, angulo);
      if (Math.abs(meta - angulo) > .2) quadro = requestAnimationFrame(passo);
    };
    const ir = a => { meta = limitar(a); if (!quadro) quadro = requestAnimationFrame(passo); };
    caixa.addEventListener("pointerdown", e => { pega = { x: e.clientX, a: meta }; if (caixa.setPointerCapture) caixa.setPointerCapture(e.pointerId); });
    caixa.addEventListener("pointermove", e => { if (pega) ir(pega.a + (e.clientX - pega.x) * .7); });
    ["pointerup", "pointercancel"].forEach(ev => caixa.addEventListener(ev, () => { pega = null; if (!completo) ir(0); }));
    caixa.addEventListener("keydown", e => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      ir(meta + (e.key === "ArrowLeft" ? -45 : 45));
    });
    // Botões "Ver frente" e "Ver verso" (dono, 23/12/2026): vão direto para cada lado
    // Os botões vão até o lado certo em tempo fixo (0,7 s), mesmo em celular lento: a animação por quadro podia parar antes
    const lado = a => Math.round(meta / 360) * 360 + a;
    const irEm = destino => {
      const de = angulo, t0 = performance.now(), dur = reduzir() ? 1 : 700;
      meta = destino;
      const andar = t => {
        const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        angulo = de + (destino - de) * e;
        alvo_css();
        if (k < 1) requestAnimationFrame(andar); else { angulo = destino; alvo_css(); }
      };
      const alvo_css = () => { alvo.style.transform = `${base}rotateY(${angulo.toFixed(1)}deg)`; mostrarFace(alvo, angulo); };
      requestAnimationFrame(andar);
    };
    const frente = document.querySelector("[data-frente]"), verso = document.querySelector("[data-verso]");
    if (frente) frente.addEventListener("click", () => irEm(lado(0)));
    if (verso) verso.addEventListener("click", () => irEm(lado(180)));
    // Uma volta ao abrir, para mostrar que o aparelho gira
    if (!reduzir()) setTimeout(() => { if (!pega && meta === 0) { if (completo) ir(360); else { ir(28); setTimeout(() => ir(0), 700); } } }, 500);
  }

  function aparelhosDoPalco(produtos) {
    const vistos = new Set();
    return ordenar(agrupar(produtos.filter(p => p.dep === "celulares" && giroDe(p) && !esgotado(p) && temPreco(p))), "destaques")
      .map(g => g.principal).filter(p => !vistos.has(p.modelo) && vistos.add(p.modelo)).slice(0, 10);
  }
  function palcoHTML(produtos) {
    const lista = aparelhosDoPalco(produtos);
    if (lista.length < 3) return "";
    // Velocidade (24/12/2026): primeiro só as frentes que aparecem (a do meio e as vizinhas); o resto vem depois do carregamento
    const longe = i => Math.min(i, lista.length - i) > 2;
    const corpo = (p, i) => `<div class="palco-vaga" data-nome="${esc(p.modelo)}">${aparelho3D(giroDe(p), p.nome, i === 0 ? 'fetchpriority="high"' : 'loading="lazy"', "", [longe(i), true])}</div>`;
    const info = (p, i) => `<div data-info class="${i ? "hidden" : ""}">
          <p class="text-sm sm:text-base font-semibold">${esc(p.nome)}</p>
          ${p.promocao ? `<p class="text-sm text-slate-500">De <s>${esc(formatarMoeda(Number(p.preco_anterior)))}</s> por</p>` : ""}
          <p class="titulo text-2xl sm:text-4xl font-extrabold tabular-nums text-[#0A2E5C]">${esc(formatarMoeda(p.preco))} <span class="text-sm font-semibold">no Pix</span></p>
          <div class="palco-botoes"><a href="${esc(C.linkWhatsApp(p))}" data-pid="${p.id}" target="_blank" rel="noopener noreferrer" class="bt bt-laranja">${WA_SVG} Pedir no WhatsApp</a><a href="${esc(p.url)}" class="bt bt-contorno">Ver aparelho</a></div>
        </div>`;
    return `<section class="palco" aria-roledescription="carrossel" aria-label="Aparelhos em destaque">
      <p class="titulo palco-nome" data-palco-nome aria-hidden="true">${esc(lista[0].modelo)}</p>
      <div class="palco-roda" data-roda>${lista.map(corpo).join("")}</div>
      <div class="palco-doca">
        <p class="palco-aviso">Imagem ilustrativa</p>
        <div>${lista.map(info).join("")}</div>
        <div class="palco-controles">
          <button type="button" class="bt-redondo" data-palco="-1" aria-label="Aparelho anterior">${icone("esquerda")}</button>
          <button type="button" class="bt-redondo" data-palco="pausa" aria-label="Pausar o giro"><span aria-hidden="true">${icone("pausa")}</span></button>
          <button type="button" class="bt-redondo" data-palco="1" aria-label="Próximo aparelho">${icone("direita")}</button>
        </div>
      </div>
    </section>`;
  }

  // Contorno que acende perto do mouse nos cartões (só com mouse; um único ouvinte para a página toda)
  function iniciarLuzDosCartoes() {
    if (typeof window === "undefined" || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let quadro = 0;
    document.addEventListener("pointermove", e => {
      const c = e.target.closest && e.target.closest(".cartao");
      if (!c || quadro) return;
      quadro = requestAnimationFrame(() => {
        quadro = 0;
        const r = c.getBoundingClientRect();
        c.style.setProperty("--mx", Math.round(e.clientX - r.left) + "px");
        c.style.setProperty("--my", Math.round(e.clientY - r.top) + "px");
      });
    }, { passive: true });
  }

  // Aviso de cookies ou alerta da loja aberto: nada se mexe atrás dele
  const atrasDeAviso = () => !!document.getElementById("velaCookies") || document.documentElement.classList.contains("alerta-aberto");

  // Movimento do palco: gira devagar, arrasta com o dedo, para com o botão e respeita "menos movimento"
  function iniciarPalco(raizEl) {
    if (typeof window === "undefined" || !raizEl) return;
    const sec = raizEl.querySelector(".palco");
    if (!sec || sec.dataset.ativo) return;
    sec.dataset.ativo = "1";
    const roda = sec.querySelector("[data-roda]"), nome = sec.querySelector("[data-palco-nome]");
    const vagas = [...roda.children], infos = [...sec.querySelectorAll("[data-info]")], n = vagas.length;
    const botao = sec.querySelector('[data-palco="pausa"]'), calmo = reduzir();
    let pos = calmo ? 0 : -1, alvo = 0, atual = 0, auto = !calmo, mouseEmCima = false, prox = 0, pega = null, largura = roda.clientWidth, visivel = true, quadro = 0;
    // Versos e aparelhos do fundo: baixam quando a página termina de abrir ou no primeiro toque (o primeiro giro é aos 5 s)
    const baixarResto = () => sec.querySelectorAll("img[data-src]").forEach(f => { f.loading = "eager"; f.src = f.dataset.src; f.removeAttribute("data-src"); });
    if (document.readyState === "complete") baixarResto(); else window.addEventListener("load", baixarResto, { once: true });
    sec.addEventListener("pointerdown", baixarResto, { once: true });
    sec.addEventListener("keydown", baixarResto, { once: true });
    const giro = vagas.map(() => 0), meta = vagas.map(() => 0);
    const mod = x => ((x % n) + n) % n;
    const desenhar = () => {
      const estreito = largura < 640, raio = estreito ? largura * .5 : Math.min(largura * .42, 620), fundo = estreito ? 560 : 700;
      vagas.forEach((v, i) => {
        const a = (i - pos) / n * 2 * Math.PI, s = Math.sin(a), c = Math.cos(a);
        v.style.transform = `translate3d(${(s * raio).toFixed(1)}px,0,${((c - 1) * fundo).toFixed(1)}px) rotateY(${(s * -30).toFixed(1)}deg)`;
        v.style.zIndex = Math.round(c * 100 + 100);
        v.firstElementChild.style.transform = `translateX(-50%) rotateY(${giro[i].toFixed(1)}deg)`;
        mostrarFace(v.firstElementChild, giro[i] + s * -30);

      });
    };
    const mostrar = k => {
      infos.forEach((el, i) => el.classList.toggle("hidden", i !== k));
      nome.textContent = vagas[k].dataset.nome;
      if (!calmo) meta[k] += 360;
    };
    const passo = t => {
      quadro = 0;
      if (!document.body.contains(sec) || !visivel || document.hidden) return;
      const velado = atrasDeAviso(); // parado atrás do aviso de cookies e do alerta da loja
      if (auto && !pega && !mouseEmCima && !velado) { if (!prox) prox = t + 5000; if (t > prox) { alvo++; prox = t + 5000; } } else prox = 0;
      pos += calmo ? alvo - pos : (alvo - pos) * .075;
      giro.forEach((g, i) => { giro[i] += (meta[i] - g) * .045; });
      const k = mod(Math.round(alvo));
      if (k !== atual) { atual = k; mostrar(k); }
      desenhar();
      const mexendo = Math.abs(alvo - pos) > .001 || giro.some((g, i) => Math.abs(meta[i] - g) > .2);
      if ((auto && !velado) || mexendo || pega) quadro = requestAnimationFrame(passo);
    };
    const acordar = () => { if (!quadro) quadro = requestAnimationFrame(passo); };
    const marcar = v => {
      auto = v;
      botao.setAttribute("aria-label", v ? "Pausar o giro" : "Girar sozinho");
      botao.firstElementChild.innerHTML = icone(v ? "pausa" : "tocar");
    };
    marcar(auto);
    sec.addEventListener("click", e => {
      const b = e.target.closest("[data-palco]");
      if (!b) return;
      if (b.dataset.palco === "pausa") { mouseEmCima = false; marcar(!auto); }
      else { marcar(false); alvo = Math.round(alvo) + Number(b.dataset.palco); }
      acordar();
    });
    const doca = sec.querySelector(".palco-doca");
    doca.addEventListener("focusin", e => { if (!e.target.closest("[data-palco]")) marcar(false); });
    // O preço não pode trocar na hora do toque: dedo no preço ou no "Pedir" para o giro; com o mouse em cima, ele só espera.
    // A espera do mouse fica à parte do botão Pausar, que antes era ligado e desligado no mesmo toque.
    doca.addEventListener("pointerdown", e => { if (!e.target.closest("[data-palco]")) marcar(false); });
    doca.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") mouseEmCima = true; });
    doca.addEventListener("pointerleave", () => { mouseEmCima = false; });
    roda.addEventListener("pointerdown", e => { pega = { x: e.clientX, a: alvo }; });
    window.addEventListener("pointermove", e => {
      if (!pega || Math.abs(e.clientX - pega.x) < 8) return;
      marcar(false); alvo = pega.a - (e.clientX - pega.x) / (largura * .22); acordar();
    }, { passive: true });
    const soltar = () => { if (!pega) return; pega = null; alvo = Math.round(alvo); acordar(); };
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
    document.addEventListener("visibilitychange", acordar);
    document.addEventListener("cookies-escolhidos", acordar);
    document.addEventListener("alerta-fechado", acordar);
    if ("ResizeObserver" in window) new ResizeObserver(es => { largura = es[0].contentRect.width; if (largura) { desenhar(); acordar(); } }).observe(roda);
    if ("IntersectionObserver" in window) new IntersectionObserver(es => { visivel = es[0].isIntersecting; if (visivel) acordar(); }).observe(sec);
    desenhar();
    acordar();
  }

  // Barra de categorias das páginas de departamento e da busca: o indicador desliza até a categoria aberta
  const NOME_CURTO = { "caixas-de-som": "Som", smartwatches: "Relógios" };
  // O nome falado começa pelo escrito, para o comando de voz achar o botão (WCAG 2.5.3)
  const nomeFalado = d => { const c = NOME_CURTO[d.id]; return !c || C.semAcento(d.nome).includes(C.semAcento(c)) ? d.nome : `${c} (${d.nome.toLowerCase()})`; };
  const ICONE_DEP = { celulares: "celular", tablets: "tablet", smartwatches: "pulso", notebooks: "notebook", "caixas-de-som": "som" };
  const depsBarra = () => C.DEPARTAMENTOS.filter(d => !d.promocao);
  // naInicial: o toque mostra só aquela categoria na própria página inicial (data-cat); o link continua valendo sem JavaScript
  function categoriasHTML(atual, naInicial = false) {
    const i = depsBarra().findIndex(d => d.id === atual);
    return `<ul class="categorias" style="--i:${Math.max(0, i)}" ${i >= 0 ? "data-ativa" : ""}>${depsBarra().map(d =>
      `<li><a href="${C.urlDepartamento(d.id)}" ${naInicial ? "data-cat" : "data-rota"} data-dep="${d.id}"${d.id === atual ? ' aria-current="page"' : ""} aria-label="${esc(nomeFalado(d))}">${icone(ICONE_DEP[d.id] || "caixa")}<span>${esc(NOME_CURTO[d.id] || d.nome)}</span></a></li>`).join("")}</ul>`;
  }
  const mosaicoHTML = () => `<nav aria-label="Categorias">${categoriasHTML("", true)}</nav>`;
  // No navegador: muda só o que mudou, para o indicador deslizar em vez de piscar
  function marcarCategoria(nav, atual) {
    const lista = nav && nav.querySelector(".categorias");
    if (!lista) { if (nav) nav.innerHTML = categoriasHTML(atual); return; }
    const i = depsBarra().findIndex(d => d.id === atual);
    lista.toggleAttribute("data-ativa", i >= 0);
    if (i >= 0) lista.style.setProperty("--i", i);
    lista.querySelectorAll("a").forEach(a => {
      if (a.dataset.dep === atual) a.setAttribute("aria-current", a.dataset.cat === undefined ? "page" : "true"); else a.removeAttribute("aria-current");
    });
  }
  // Página inicial com uma categoria escolhida: até 12 modelos em grade e o caminho para a página completa, com filtros
  function focoHTML(produtos, id) {
    const dep = C.DEPARTAMENTOS.find(d => d.id === id), LIMITE = 12;
    const grupos = ordenar(agrupar(produtos.filter(p => C.noDepartamento(p, id))), "destaques");
    return `<section aria-labelledby="tit-foco" class="text-[#0052A5]">
        <div class="flex items-center justify-between gap-3 mb-4">
          <div class="min-w-0"><h2 id="tit-foco" class="titulo text-lg sm:text-3xl font-extrabold">${esc(dep.nome)}</h2>
          <p class="text-xs text-slate-500" role="status">${contagemTexto(grupos)}</p></div>
          <button type="button" data-ver-todas class="inline-flex items-center gap-2 shrink-0 min-h-[44px] px-4 rounded-full border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:border-[#0052A5] transition cursor-pointer">${icone("fechar")} Ver todas</button>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">${grupos.slice(0, LIMITE).map(g => cardGrupo(g, 99, false, "h3")).join("")}</div>
        ${grupos.length ? `<a href="${C.urlDepartamento(id)}" data-rota class="bt bt-azul mt-5 w-full sm:w-auto">${grupos.length > LIMITE ? `Ver ${id === "caixas-de-som" ? "todas as" : "todos os"} ${grupos.length} modelos` : "Abrir com filtros"} ${icone("direita")}</a>` : `<p class="text-sm text-slate-600">Nenhum modelo nesta categoria agora.</p>`}
      </section>`;
  }

  // Botão "Voltar" do topo (volta à tela anterior do site; sem tela anterior, vai à página inicial) e "Fechar" da busca
  function iniciarVoltar() {
    if (typeof document === "undefined") return;
    // Tecla "/" leva direto à busca
    document.addEventListener("keydown", e => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName)) return;
      const campo = document.getElementById("buscaProduto");
      if (campo) { e.preventDefault(); campo.focus(); }
    });
    document.addEventListener("click", e => {
      if (e.target.closest("[data-fechar-busca]")) {
        document.getElementById("sugestoesBusca").classList.add("hidden");
        return;
      }
      if (!e.target.closest("#botaoVoltar")) return;
      let doSite = false;
      try { doSite = new URL(document.referrer).origin === location.origin; } catch (x) { /* sem página anterior */ }
      if (history.length > 1 && ((history.state && history.state.bueno) || doSite)) { e.preventDefault(); history.back(); }
    });
  }

  // Cartões cinza enquanto o banco responde (em vez de tela branca ou de produtos antigos)
  function cartaoEsqueleto() {
    const linha = classes => `<div class="esq ${classes}"></div>`;
    return `<div aria-hidden="true" class="cartao w-full flex flex-col">
      <div class="esq w-full aspect-square"></div>
      <div class="p-3 space-y-2">${linha("h-3 w-1/3 rounded")}${linha("h-4 w-5/6 rounded")}${linha("h-5 w-2/3 rounded")}${linha("h-6 w-1/2 rounded")}${linha("h-11 w-full rounded-full")}</div>
    </div>`;
  }
  function gradeEsqueleto(n = 10) {
    return Array.from({ length: n }, cartaoEsqueleto).join("");
  }
  function secoesEsqueleto() {
    return [0, 1].map(() => `<section aria-hidden="true">
      <div class="esq h-7 w-40 rounded mb-4"></div>
      <div class="flex gap-3 sm:gap-4 overflow-hidden">${Array.from({ length: 6 }, () => `<div class="shrink-0 w-44 sm:w-56 flex">${cartaoEsqueleto()}</div>`).join("")}</div>
    </section>`).join("");
  }
  function avisoFalha() {
    return `<div class="col-span-full bg-white rounded-lg shadow-sm p-6 text-center">
      <p class="text-lg font-bold mb-1">Vitrine em atualização</p>
      <p class="text-sm text-slate-500 mb-4">Estamos atualizando os produtos agora. Chame no WhatsApp que a gente te passa os modelos e valores de hoje.</p>
      <a href="https://wa.me/${C.WHATSAPP}" target="_blank" rel="noopener noreferrer" class="inline-flex"><span class="${BOTAO_PEDIR} px-6">${WA_SVG}<span>Chamar no WhatsApp</span></span></a>
    </div>`;
  }

  // Distância entre duas palavras (letra trocada, faltando, sobrando ou invertida conta 1)
  function distancia(a, b) {
    const d = [];
    for (let i = 0; i <= a.length; i++) d[i] = [i];
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }

  // Erro de digitação ("ihpone", "samsumg"): troca a palavra que não acha nada pela mais parecida do catálogo.
  // Só corrige palavras de 4 letras ou mais, sem números (modelo e memória não se adivinham).
  function corrigirPalavra(lista, palavra) {
    if (!/^[a-z]{4,}$/.test(palavra) || lista.some(p => C.bate(p.busca, palavra))) return palavra;
    const vezes = new Map();
    lista.forEach(p => p.busca.split(/\s+/).forEach(w => { if (/^[a-z]{3,}$/.test(w)) vezes.set(w, (vezes.get(w) || 0) + 1); }));
    const limite = palavra.length >= 7 ? 2 : 1;
    let melhor = palavra, menor = limite + 1, peso = 0;
    vezes.forEach((n, w) => {
      if (Math.abs(w.length - palavra.length) > limite) return;
      const d = distancia(palavra, w);
      if (d < menor || (d === menor && n > peso)) { melhor = w; menor = d; peso = n; }
    });
    return melhor;
  }

  // Busca: todas as palavras; se nada bater, corrige erro de digitação; por fim, os que têm mais palavras em comum
  function buscar(lista, termo) {
    let palavras = C.palavrasBusca(termo);
    if (!palavras.length) return { itens: lista, parecidos: false };
    const todas = lista.filter(p => palavras.every(w => C.bate(p.busca, w)));
    if (todas.length) return { itens: todas, parecidos: false };
    const corrigidas = palavras.map(w => corrigirPalavra(lista, w));
    if (corrigidas.join(" ") !== palavras.join(" ")) {
      palavras = corrigidas;
      const achados = lista.filter(p => palavras.every(w => C.bate(p.busca, w)));
      if (achados.length) return { itens: achados, parecidos: false, correcao: palavras.join(" ") };
    }
    // Nada com todas as palavras: mostra os que têm mais palavras em comum
    const pontuados = lista.map(p => ({ p, n: palavras.filter(w => w.length > 1 && C.bate(p.busca, w)).length })).filter(x => x.n > 0);
    const melhor = Math.max(0, ...pontuados.map(x => x.n));
    return { itens: pontuados.filter(x => x.n === melhor).map(x => x.p), parecidos: pontuados.length > 0 };
  }

  // Lista de sugestões da busca do topo (departamentos + até 6 modelos com foto e preço)
  function sugestoesHTML(termo, deps, grupos) {
    return (
      `<button type="button" data-fechar-busca class="w-full flex items-center gap-2 min-h-[48px] px-3 text-sm font-bold text-[#0A2E5C] bg-slate-100 border-b border-slate-200 cursor-pointer">${icone("esquerda")} Voltar (fechar a busca)</button>` +
      deps.map(d => `<a href="${C.urlDepartamento(d.id)}" data-rota class="flex items-center min-h-[44px] px-3 text-sm font-semibold text-[#0052A5] hover:bg-slate-100 border-b border-slate-100">Ver ${esc(d.nome)}</a>`).join("") +
      grupos.map(g => `<a href="${esc(g.principal.url)}" class="flex items-center gap-3 min-h-[52px] px-3 py-1.5 text-sm hover:bg-slate-100 border-b border-slate-100">
        <img src="${esc(C.foto400(lados(g.principal)[0]))}" alt="" width="40" height="40" loading="lazy" referrerpolicy="no-referrer" class="w-10 h-10 object-contain shrink-0">
        <span class="min-w-0 flex-1"><span class="block truncate font-semibold">${esc(g.modelo)}</span><span class="block text-xs text-slate-500">${g.esgotado ? "Consultar disponibilidade" : g.menorPreco !== null ? (g.variosPrecos ? "a partir de " : "") + formatarMoeda(g.menorPreco) : "Consultar disponibilidade"}</span></span></a>`).join("") +
      `<button type="submit" class="w-full text-left min-h-[44px] px-3 text-sm font-semibold text-[#0052A5] hover:bg-slate-100 cursor-pointer">Ver todos os resultados para "${esc(termo)}"</button>`);
  }

  // Busca vazia: atalhos para quem ainda não sabe o que digitar
  function atalhosBuscaHTML() {
    const chip = (href, texto) => `<a href="${href}" data-rota class="inline-flex items-center min-h-[44px] px-4 rounded-full bg-[#e8f0fa] text-[#0A2E5C] text-sm font-bold hover:bg-[#0052A5] hover:text-white">${texto}</a>`;
    return `<button type="button" data-fechar-busca class="w-full flex items-center gap-2 min-h-[48px] px-4 text-sm font-bold text-[#0A2E5C] bg-slate-100 border-b border-slate-200 cursor-pointer">${icone("esquerda")} Voltar (fechar a busca)</button>
      <div class="p-4"><p class="text-xs font-extrabold uppercase tracking-wide text-slate-500 mb-2">Marcas</p>
      <div class="flex flex-wrap gap-2">${chip("/celulares/xiaomi", "Xiaomi")}${chip("/celulares/poco", "POCO")}${chip("/celulares/apple", "iPhone")}${chip("/celulares/realme", "Realme")}</div>
      <p class="text-xs font-extrabold uppercase tracking-wide text-slate-500 mt-4 mb-2">Atalhos</p>
      <div class="flex flex-wrap gap-2">${chip("/celulares?preco=0-1000&estoque=1", "Até R$ 1.000")}${chip("/celulares?preco=1000-2000&estoque=1", "R$ 1.000 a 2.000")}${chip("/tablets", "Tablets")}</div></div>`;
  }

  // Data de hoje em Goiânia (dd/mm), para "Preços de hoje"
  function hojeCurto(agora = new Date()) {
    return agora.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "America/Sao_Paulo" });
  }

  // ---------- Horário da loja (fuso de Goiânia) ----------
  // Segunda a sexta 08h–17h, sábado 08h–14h, domingo fechado (mesmo horário do rodapé).
  // Com a loja fechada por mais de uma noite (domingo ou data em FECHADOS), valem os preços do último dia aberto até a próxima abertura.
  const HORARIO = { 1: [8, 17], 2: [8, 17], 3: [8, 17], 4: [8, 17], 5: [8, 17], 6: [8, 14] };
  const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  // Datas sem atendimento (dono, 23/12/2026). Ao mudar aqui, atualize também "specialOpeningHoursSpecification" em modelo.html.
  const FECHADOS = ["2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01"];
  const iso = d => d.toISOString().slice(0, 10);
  const maisDias = (d, n) => new Date(d.getTime() + n * 86400000);
  const horarioDe = d => FECHADOS.includes(iso(d)) ? null : HORARIO[d.getUTCDay()] || null;
  const diaMes = d => iso(d).slice(8) + "/" + iso(d).slice(5, 7);
  // Dia aberto mais próximo, para a frente (passo 1) ou para trás (passo -1), sem contar o próprio dia
  function diaAberto(d, passo) {
    do d = maisDias(d, passo); while (!horarioDe(d));
    return d;
  }
  // Datas de FECHADOS entre dois dias (sem contar o último): "24 e 25/12", "31/12 e 01/01"
  function datasFechadas(de, ate) {
    const datas = [];
    for (let d = de; d < ate; d = maisDias(d, 1)) if (FECHADOS.includes(iso(d))) datas.push(diaMes(d));
    return datas.map((t, i) => datas[i + 1] && datas[i + 1].slice(3) === t.slice(3) ? t.slice(0, 2) : t).join(", ").replace(/, ([^,]*)$/, " e $1");
  }
  function situacaoLoja(agora = new Date()) {
    const partes = {};
    new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" })
      .formatToParts(agora).forEach(p => { partes[p.type] = p.value; });
    const data = new Date(Date.UTC(Number(partes.year), Number(partes.month) - 1, Number(partes.day)));
    const hora = Number(partes.hour) + Number(partes.minute) / 60;
    const h = horarioDe(data);
    const aberta = !!h && hora >= h[0] && hora < h[1];
    const antesDeAbrir = !!h && hora < h[0];
    const proximo = antesDeAbrir ? data : diaAberto(data, 1);
    const fechados = datasFechadas(data, proximo);
    const diaProximo = DIAS[proximo.getUTCDay()];
    // Próxima abertura: hoje (antes das 08h), amanhã, o dia da semana ou, depois de data sem atendimento, o dia com a data
    let abre = null;
    if (!aberta) {
      abre = antesDeAbrir ? "hoje às 08h"
        : fechados ? `${diaProximo}, ${diaMes(proximo)}, às 08h`
        : +proximo === +maisDias(data, 1) ? "amanhã às 08h" : `${diaProximo} às 08h`;
    }
    const semAtualizacao = !h || (data.getUTCDay() === 6 && hora >= h[1]) || (antesDeAbrir && !horarioDe(maisDias(data, -1)));
    // Último dia aberto, cujos preços continuam valendo
    const ultimo = h && !antesDeAbrir ? data : diaAberto(data, -1);
    return {
      dia: iso(data), aberta, abre, semAtualizacao, fechados, volta: `${diaProximo}, ${diaMes(proximo)}, às 08h`,
      dataPreco: diaMes(ultimo), diaPreco: DIAS[ultimo.getUTCDay()], diaAtualizacao: diaProximo, hoje: hojeCurto(agora)
    };
  }
  // Alerta do topo: só aparece nestes dias (dono, 23/12/2026), depois da escolha dos cookies
  const ALERTA_DIAS = ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-30", "2026-12-31", "2027-01-01"];
  function alertaDoDia(agora = new Date()) { return ALERTA_DIAS.includes(situacaoLoja(agora).dia); }
  const ENTREGA_NA_VOLTA = "Entrega em até 1 dia útil após a volta.";
  // Linha de Natal e Ano Novo no alerta (vazia quando não há data sem atendimento perto)
  function avisoNatalHTML(s) {
    return s.fechados ? `${icone("calendario")} <strong>${/25\/12/.test(s.fechados) ? "Natal e Ano Novo" : "Ano Novo"}:</strong> fechado em ${s.fechados}. Voltamos ${s.volta}. ${ENTREGA_NA_VOLTA}` : "";
  }
  // Faixa "Loja fechada". Com a loja aberta, só aparece na véspera de data sem atendimento.
  function avisoLojaHTML(s) {
    // Nos dias do alerta de Natal, a linha fica só no alerta do topo (sem repetir na faixa escura)
    if (s.fechados && ALERTA_DIAS.includes(s.dia)) return "";
    if (s.fechados) {
      return s.aberta
        ? `${icone("calendario")} <strong>Não atendemos em ${s.fechados}</strong> • voltamos ${s.volta}. ${ENTREGA_NA_VOLTA}`
        : `${icone("cadeado")} <strong>Loja fechada em ${s.fechados}</strong> • voltamos ${s.volta}. ${ENTREGA_NA_VOLTA}`;
    }
    if (s.aberta) return "";
    // Fim de semana (e manhã seguinte a dia fechado): a faixa diz de que dia são os preços
    if (s.semAtualizacao) return `${icone("cadeado")} <strong>Loja fechada agora</strong> • abrimos ${s.abre}. <strong>Preços de ${s.diaPreco}, ${s.dataPreco}:</strong> valem para pedidos feitos até a atualização de ${s.diaAtualizacao}.`;
    return `${icone("cadeado")} <strong>Loja fechada agora</strong> • abrimos ${s.abre}. Pode deixar sua mensagem no WhatsApp.`;
  }
  // Aviso dos preços na faixa do topo e na página do produto
  function avisoPrecosHTML(s) {
    return s.semAtualizacao
      ? `${icone("calendario")} <strong>Preços de ${s.diaPreco}, ${s.dataPreco}</strong> • vale para pedidos feitos até a atualização de ${s.diaAtualizacao}`
      : `${icone("calendario")} <strong>Preços de hoje, ${s.hoje}</strong> • atendimento pelo WhatsApp`;
  }
  function precoDoDiaTexto(s) {
    return s.semAtualizacao
      ? `Preço de ${s.diaPreco}, ${s.dataPreco}. Vale para pedidos feitos até a atualização de ${s.diaAtualizacao}.`
      : `Preço de hoje, ${s.hoje}.`;
  }
  // No navegador: confere o horário ao abrir e a cada minuto (a página pode ter vindo do CDN ou ficar aberta)
  function iniciarHorarioLoja() {
    if (typeof document === "undefined") return;
    const aplicar = () => {
      const s = situacaoLoja();
      const faixa = document.getElementById("avisoLoja");
      if (faixa) {
        const html = avisoLojaHTML(s);
        if (faixa.innerHTML !== html) faixa.innerHTML = html;
        faixa.classList.toggle("hidden", !html);
      }
      const natal = document.getElementById("avisoNatal");
      if (natal) { const html = avisoNatalHTML(s); if (natal.innerHTML !== html) natal.innerHTML = html; natal.classList.toggle("hidden", !html); }
      const precos = document.getElementById("avisoPrecos");
      if (precos) { const html = avisoPrecosHTML(s); if (precos.innerHTML !== html) precos.innerHTML = html; }
      document.querySelectorAll("[data-hoje]").forEach(el => { const t = precoDoDiaTexto(s); if (el.textContent !== t) el.textContent = t; });
    };
    aplicar();
    setInterval(aplicar, 60000);
  }


  // Alerta de Natal e preços: aparece em todas as páginas, depois que a pessoa escolhe os cookies (dono, 23 e 24/12/2026).
  // Depois de OK, não volta no mesmo dia (guarda a data do alerta no navegador).
  const CHAVE_ALERTA = "bueno-alerta-ok";
  function iniciarAlerta() {
    const caixa = document.getElementById("faixaAvisos"), fechar = document.getElementById("alertaFechar");
    if (!caixa || !fechar) return;
    // A barra "Pedir" da página do produto sobe e fica acima do alerta
    const medir = () => document.documentElement.style.setProperty("--aviso-altura", (caixa.classList.contains("hidden") ? 0 : caixa.offsetHeight) + "px");
    const mostrar = () => {
      if (!alertaDoDia()) return;
      let dia = ""; try { dia = localStorage.getItem(CHAVE_ALERTA) || ""; } catch (e) {}
      if (dia === situacaoLoja().dia) return;
      caixa.classList.remove("hidden");
      document.documentElement.classList.add("alerta-aberto");
      medir();
      window.addEventListener("resize", medir);
    };
    fechar.addEventListener("click", () => {
      try { localStorage.setItem(CHAVE_ALERTA, situacaoLoja().dia); } catch (e) {}
      caixa.classList.add("hidden");
      document.documentElement.classList.remove("alerta-aberto");
      window.removeEventListener("resize", medir);
      medir();
      document.dispatchEvent(new Event("alerta-fechado"));
    });
    document.addEventListener("cookies-escolhidos", mostrar);
    // Só espera a escolha se o aviso de cookies ainda vai aparecer
    let escolheu = true; try { escolheu = !!localStorage.getItem("bueno-cookies-v1"); } catch (e) {}
    if (escolheu) mostrar();
  }


  // ---------- Só no navegador: movimento e acabamentos do topo ----------
  const reduzir = () => typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Carrosséis que andam sozinhos, devagar (um cartão a cada 4 s). Param quando a pessoa passa o mouse,
  // toca, rola ou usa o teclado neles, quando estão fora da tela e quando o sistema pede menos movimento.
  function iniciarCarrosseis(raizEl) {
    if (typeof window === "undefined" || reduzir()) return;
    (raizEl || document).querySelectorAll("[data-auto]").forEach(faixa => {
      if (faixa.dataset.autoAtivo) return;
      faixa.dataset.autoAtivo = "1";
      let pausadoAte = 0, visivel = false, parado = false;
      const pausar = ms => { pausadoAte = Date.now() + ms; };
      // Botão Pausar/Continuar (WCAG 2.2.2): tocar numa seta ou num cartão também para até a pessoa tocar em "Continuar"
      const secao = faixa.closest("section");
      const botao = secao && secao.querySelector(`[data-pausar="${faixa.id}"]`);
      const nomeDep = botao ? botao.getAttribute("aria-label").replace("Pausar o carrossel de ", "") : "";
      const marcar = v => {
        parado = v;
        if (!botao) return;
        botao.setAttribute("aria-pressed", v ? "true" : "false");
        botao.setAttribute("aria-label", `${v ? "Continuar" : "Pausar"} o carrossel de ${nomeDep}`);
        botao.firstElementChild.innerHTML = icone(v ? "tocar" : "pausa");
      };
      if (botao) { botao.classList.remove("hidden"); botao.addEventListener("click", () => marcar(!parado)); }
      ["pointerenter", "focusin", "wheel"].forEach(ev => faixa.addEventListener(ev, () => pausar(8000), { passive: true }));
      faixa.addEventListener("touchstart", () => pausar(8000), { passive: true });
      faixa.addEventListener("click", () => marcar(true)); // toque num cartão (rolar a página não conta)
      faixa.addEventListener("pointerleave", () => pausar(2500));
      if (secao) secao.addEventListener("click", e => { if (e.target.closest("[data-rolar]")) marcar(true); });
      if ("IntersectionObserver" in window) new IntersectionObserver(es => { visivel = es[0].isIntersecting; }, { threshold: 0.4 }).observe(faixa);
      const passo = () => {
        if (!document.body.contains(faixa)) { clearInterval(timer); return; }
        if (parado || !visivel || document.hidden || Date.now() < pausadoAte || atrasDeAviso()) return;
        const cartao = faixa.firstElementChild;
        const largura = cartao ? cartao.getBoundingClientRect().width + 12 : faixa.clientWidth * 0.5;
        const fim = faixa.scrollLeft + faixa.clientWidth >= faixa.scrollWidth - 8;
        faixa.scrollTo({ left: fim ? 0 : faixa.scrollLeft + largura, behavior: "smooth" });
      };
      const timer = setInterval(passo, 4000);
    });
  }

  // Faixa do topo com avisos que se revezam (Preços de hoje / pagamento / entrega); confere também o horário da loja
  function iniciarFaixaAvisos() {
    if (typeof document === "undefined") return;
    iniciarHorarioLoja();
    iniciarAlerta();
    const itens = [...document.querySelectorAll("#faixaAvisos [data-aviso]")];
    if (itens.length < 2 || reduzir()) return;
    // Para quando a pessoa passa o mouse, toca ou navega pelo teclado na faixa (WCAG 2.2.2)
    const faixa = document.getElementById("faixaAvisos");
    let parado = false, paradoAte = 0;
    if (faixa) {
      faixa.addEventListener("pointerenter", () => { parado = true; });
      faixa.addEventListener("pointerleave", () => { parado = false; });
      faixa.addEventListener("focusin", () => { parado = true; });
      faixa.addEventListener("focusout", () => { parado = false; });
      faixa.addEventListener("touchstart", () => { paradoAte = Date.now() + 15000; }, { passive: true });
    }
    let i = 0;
    // Botão Pausar/Continuar: fica parado até a pessoa tocar de novo
    const botao = document.getElementById("faixaPausar");
    let pausado = false;
    if (botao) {
      botao.classList.remove("hidden");
      botao.addEventListener("click", () => {
        pausado = !pausado;
        botao.setAttribute("aria-pressed", String(pausado));
        botao.setAttribute("aria-label", pausado ? "Continuar os avisos" : "Pausar os avisos");
        botao.firstElementChild.innerHTML = icone(pausado ? "tocar" : "pausa");
      });
    }
    setInterval(() => {
      if (pausado || document.hidden || parado || Date.now() < paradoAte) return;
      itens[i].classList.add("hidden");
      i = (i + 1) % itens.length;
      itens[i].classList.remove("hidden");
    }, 4500);
  }

  // Menus que rolam para o lado: borda direita esmaecida enquanto houver mais itens
  function iniciarEsmaecer() {
    if (typeof document === "undefined") return;
    const menus = [...document.querySelectorAll("[data-esmaecer]")];
    // Primeiro mede todos, depois muda as classes: alternar os dois obrigaria o navegador a refazer o layout
    const atualizar = () => menus.map(el => el.scrollLeft + el.clientWidth < el.scrollWidth - 4)
      .forEach((temMais, i) => menus[i].classList.toggle("tem-mais", temMais));
    menus.forEach(el => el.addEventListener("scroll", atualizar, { passive: true }));
    // O ResizeObserver chama logo no início e quando a largura muda, com o layout já pronto (sem reflow forçado)
    if ("ResizeObserver" in window) { const ro = new ResizeObserver(atualizar); menus.forEach(el => ro.observe(el)); }
    else { window.addEventListener("resize", atualizar); atualizar(); }
  }

  const api = {
    icone, atalhosBuscaHTML, esc, formatarMoeda, precoHTML, WA_SVG, BOTAO_PEDIR, BOTAO_CARTAO, BOTAO_AVISE, categoriasHTML, marcarCategoria, focoHTML, etiquetas, maisProcurados, iniciarLuzDosCartoes, temPreco, esgotado, estaDisponivel,
    alertaDoDia, avisoNatalHTML, preparar, agrupar, ordenar, buscar, sugestoesHTML, cardGrupo, secoesIniciais, secoesIniciaisHTML, gradeEsqueleto, secoesEsqueleto, avisoFalha, hojeCurto, situacaoLoja, avisoLojaHTML, avisoPrecosHTML, precoDoDiaTexto, iniciarCarrosseis, iniciarFaixaAvisos, iniciarEsmaecer,
    palcoHTML, iniciarPalco, ilustrativa, avisoIlustrativa, refeita, lados, fotosProduto, mosaicoHTML, aparelhosDoPalco, iniciarVoltar, giroDe, aparelho3D, iniciarGiro, contagemTexto
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else raiz.Cartoes = api;
})(typeof window !== "undefined" ? window : globalThis);
