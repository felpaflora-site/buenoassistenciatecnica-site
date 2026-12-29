/* Regras do catálogo usadas no navegador (index.html) e no servidor (api/*.js).
   Departamentos por tipo de produto, marca como filtro, variações agrupadas por modelo. */
(function (raiz) {
  const SITE = "https://buenoassistenciatecnica.com.br";
  const WHATSAPP = "5562984702051";

  // Departamentos (o que o cliente procura), na ordem do menu
  // Bairros onde a Bueno atende e entrega (a loja fica no Jardim Fonte Nova)
  const BAIRROS = ["Jardim Fonte Nova", "Setor Bueno", "Setor Marista", "Setor Oeste", "Setor Sul", "Jardim Goiás",
    "Jardim América", "Nova Suíça", "Setor Pedro Ludovico", "Parque Amazônia", "Alphaville Flamboyant", "Park Lozandes"];

  // "Baixou de preço" é um departamento especial: mostra os produtos cujo preço baixou na última lista (preco_anterior).
  // O endereço continua /promocao-do-dia (links antigos e Google).
  // termo = como as pessoas procuram esse tipo de produto pensando em preço (usado em textos de SEO, sem exagero)
  // esgotados = abertura quando o departamento inteiro está esgotado
  // Regra do dono (19/12/2026): nenhum texto promete produto "novo" ou "lacrado"; a condição é confirmada no WhatsApp.
  const BENEFICIO = "Pix ou cartão em até 12x e entrega grátis em Goiânia e região em até 1 dia útil após o pagamento";
  const DEPARTAMENTOS = [
    { id: "promocao-do-dia", nome: "Baixou de preço", promocao: true, titulo: "Baixou de preço em Goiânia",
      busca: "promocao promocoes oferta ofertas desconto barato barata preco baixo baixou",
      termo: "produto que baixou de preço",
      intro: `Produtos que baixaram de preço na última atualização da nossa tabela. O valor antigo aparece riscado ao lado do novo. ${BENEFICIO}.` },
    { id: "celulares", nome: "Celulares", titulo: "Celular bom e barato em Goiânia", busca: "celular celulares smartphone telefone barato custo beneficio preco",
      termo: "celular bom e barato", esgotados: "os celulares estão esgotados",
      introMarcas: marcas => `Celular bom e barato, com custo-benefício de verdade: ${marcas}. ${BENEFICIO}.`,
      intro: `Celular bom e barato, com custo-benefício de verdade. ${BENEFICIO}.` },
    { id: "tablets", nome: "Tablets", titulo: "Tablet bom e barato em Goiânia", busca: "tablet tablets pad barato custo beneficio preco",
      termo: "tablet bom e barato", esgotados: "os tablets estão esgotados",
      introMarcas: marcas => `Tablets ${marcas} com bom custo-benefício para estudo, trabalho e lazer. ${BENEFICIO}.`,
      intro: `Tablets com bom custo-benefício para estudo, trabalho e lazer. ${BENEFICIO}.` },
    { id: "notebooks", nome: "Notebooks", titulo: "Notebook ASUS em Goiânia", busca: "notebook notebooks laptop computador pc barato custo beneficio preco",
      termo: "notebook com bom custo-benefício", esgotados: "os notebooks estão esgotados",
      intro: `Notebooks ASUS com bom custo-benefício para estudo, trabalho e jogos, com atendimento de quem faz assistência técnica. ${BENEFICIO}.` },
    { id: "caixas-de-som", nome: "Caixas de som", titulo: "Caixa de som JBL em Goiânia", busca: "caixa caixas som boombox bombox partybox jbl audio barata preco",
      termo: "caixa de som JBL com bom preço", esgotados: "as caixas de som estão esgotadas",
      intro: `Caixas de som JBL Boombox e PartyBox com bom preço. ${BENEFICIO}.` },
    { id: "smartwatches", nome: "Smartwatches", titulo: "Apple Watch e smartwatches em Goiânia", busca: "smartwatch smartwatches relogio relogios watch pulseira band barato preco",
      termo: "smartwatch", esgotados: "os smartwatches estão esgotados", marcasComPreco: true,
      intro: `Apple Watch, Amazfit, Garmin, Huawei e Xiaomi, com ${BENEFICIO}.` }
  ];

  // Abertura do departamento conforme os produtos de agora (itens = produtos do departamento, já filtrados pela marca):
  // - tudo esgotado: diz isso e sugere o Avise-me;
  // - celulares, tablets (dono, 23/12/2026) e smartwatches: cita só as marcas que têm produto com preço.
  function semPrecoOuEsgotado(p) {
    return p.emEstoque === false || p.em_estoque === false || precoVenda(p) === null;
  }
  function juntarE(lista) {
    return lista.length > 1 ? lista.slice(0, -1).join(", ") + " e " + lista[lista.length - 1] : lista.join("");
  }
  // Marcas que têm ao menos um produto com preço, na ordem em que aparecem nos textos
  function marcasAVenda(lista) {
    const relogios = lista.some(p => departamentoDe(p) === "smartwatches");
    const ordem = relogios ? ["apple", "amazfit", "garmin", "huawei", "xiaomi"] : ["samsung", "xiaomi", "poco", "realme", "motorola", "apple"];
    return [...new Set(lista.filter(p => !semPrecoOuEsgotado(p)).map(p => p.marca || marcaDe(p)))]
      .sort((a, b) => ((ordem.indexOf(a) + 1) || 99) - ((ordem.indexOf(b) + 1) || 99) || a.localeCompare(b))
      .map(m => m === "apple" && relogios ? "Apple Watch" : m === "apple" && lista.some(p => departamentoDe(p) === "celulares") ? "iPhone" : nomeMarca(m));
  }
  // Título visível (H1) da página do departamento, igual no servidor e no navegador: "Celulares Xiaomi em Goiânia"
  function tituloDepartamento(dep, nomeM) {
    return `${dep.nome}${nomeM ? " " + nomeM : ""} em Goiânia`;
  }
  function introDepartamento(dep, itens, marca) {
    if (!dep) return "";
    const lista = Array.isArray(itens) ? itens : null;
    const nomeM = marca ? nomeMarca(marca) : "";
    if (lista && lista.length && dep.esgotados && lista.every(semPrecoOuEsgotado)) {
      const quem = marca ? dep.esgotados.replace(/^(os|as) (\S+(?: de som)?)/, `$1 $2 ${nomeM}`) : dep.esgotados;
      return `No momento ${quem}. Toque em Avise-me no modelo que você quer e a gente te chama quando chegar.`;
    }
    if (marca) return `${dep.nome} ${nomeM} com ${BENEFICIO}.`;
    if ((dep.marcasComPreco || dep.introMarcas) && lista) {
      const marcas = marcasAVenda(lista);
      if (marcas.length && dep.introMarcas) return dep.introMarcas(juntarE(marcas));
      if (marcas.length) return `À venda hoje: ${juntarE(marcas)}. ${BENEFICIO}.`;
    }
    return dep.intro;
  }

  // Marcas de celular com página própria (/celulares/xiaomi...); no menu ficam só os departamentos
  const MARCAS_MENU = ["xiaomi", "poco", "realme", "samsung"];

  const NOME_MARCA = {
    xiaomi: "Xiaomi", poco: "POCO", realme: "Realme", samsung: "Samsung", motorola: "Motorola", honor: "Honor",
    infinix: "Infinix", tecno: "Tecno", hotwav: "Hotwav", oukitel: "Oukitel", apple: "Apple", amazfit: "Amazfit",
    garmin: "Garmin", haylou: "Haylou", huawei: "Huawei", jbl: "JBL", asus: "ASUS", cat: "CAT", ipro: "iPro",
    lg: "LG", multi: "Multi", positivo: "Positivo", nokia: "Nokia", acessorio: "Acessório"
  };

  function semAcento(t) {
    return String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  }

  function slugTexto(t) {
    return semAcento(t).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }

  // O departamento vem pronto do banco (coluna produtos.departamento, regra única desde 19/12/2026).
  // A regra abaixo só vale para dados sem essa coluna (ex.: cópia antiga em cache) e é a mesma da função privado.departamento_de.
  function departamentoDe(p) {
    if (p.departamento !== undefined) return p.departamento || null;
    if (p.tipo === "teclado" || p.categoria === "teclado") return null; // celulares de botão não aparecem na vitrine
    if (p.categoria === "acessorios" || p.tipo === "acessorio") return null; // acessórios saíram do site (18/12/2026)
    if (p.categoria === "notebooks" || p.tipo === "notebook") return "notebooks";
    if (p.categoria === "smartwatch" || p.tipo === "relogio") return "smartwatches";
    if (p.categoria === "audio" || p.tipo === "boombox") return "caixas-de-som";
    if (p.categoria === "tablets" || /^tablet\b/i.test(p.nome)) return "tablets";
    return "celulares";
  }

  function marcaDe(p) {
    if (p.categoria === "acessorios" || p.tipo === "acessorio") return /^apple\b/i.test(p.nome) ? "apple" : "acessorio";
    let primeira = semAcento(p.nome).replace(/^tablet\s+/, "").split(/\s+/)[0] || "";
    if (primeira === "redmi" || primeira === "mi") primeira = "xiaomi";
    if (primeira === "moto") primeira = "motorola";
    if (primeira === "galaxy") primeira = "samsung";
    return primeira;
  }

  function nomeMarca(id) {
    return NOME_MARCA[id] || (id ? id.charAt(0).toUpperCase() + id.slice(1) : "");
  }

  // Modelo sem a parte de memória: "Redmi 15C (128/4)" ou "Redmi 15C 128GB + 4GB RAM" -> "Redmi 15C"
  function modeloBase(nome) {
    return String(nome)
      .replace(/\([^)]*\)/g, " ")
      .replace(/\+?\s*\b\d+\s?GB\s+RAM\b/gi, " ")
      .replace(/\b\d+\s?\/\s?\d+\b/g, " ")
      .replace(/\b\d+\s?(GB|TB)\b/gi, " ")
      .replace(/(^|\s)\+(?=\s|$)/g, " ")
      .replace(/\s+/g, " ").trim();
  }

  // Texto da variação: "(128/4)" ou "128GB + 4GB RAM" -> "128GB • 4GB RAM"
  function rotuloVariacao(nome) {
    const partes = [];
    String(nome).replace(/\(([^)]*)\)/g, (_, d) => { partes.push(d.trim()); return ""; });
    const fora = String(nome).replace(/\([^)]*\)/g, " ");
    (fora.match(/\b\d+\s?\/\s?\d+\b|\b\d+\s?(?:GB|TB)(?:\s+RAM)?\b/gi) || []).forEach(m => partes.push(m.trim()));
    if (!partes.length) return "";
    return partes.map(t => {
      const m = t.match(/^(\d+)\s?\/\s?(\d+)$/);
      return m ? `${m[1]}GB • ${m[2]}GB RAM` : t;
    }).join(" • ");
  }

  // Memória interna (para o filtro): 64, 128, 256, 512, 1024
  function armazenamentoDe(p) {
    const texto = `${p.nome} ${p.info || ""}`;
    const tb = texto.match(/\b(\d+)\s?TB\b/i);
    if (tb) return Number(tb[1]) * 1024;
    const barra = String(p.nome).match(/\b(\d{2,4})\s?\/\s?\d+\b/);
    if (barra) return Number(barra[1]);
    const gbs = (texto.replace(/\b\d+\s?GB\s+RAM\b/gi, " ").match(/\b(\d+)\s?GB\b/gi) || []).map(g => parseInt(g, 10)).filter(n => n >= 32);
    return gbs.length ? Math.max(...gbs) : null;
  }

  function slugProduto(p) {
    return `${slugTexto(p.nome)}-${p.id}`;
  }

  function idDoSlug(slug) {
    const m = String(slug || "").match(/-(\d+)$/) || String(slug || "").match(/^(\d+)$/);
    return m ? Number(m[1]) : null;
  }

  function urlProduto(p) {
    return `/produto/${slugProduto(p)}`;
  }

  function urlDepartamento(dep, marca) {
    return marca ? `/${dep}/${marca}` : `/${dep}`;
  }

  // Só entra no site o produto que tem foto cadastrada
  function temFoto(p) {
    return typeof p.foto === "string" && p.foto.trim() !== "";
  }

  function precoVenda(p) {
    const v = p.preco_venda ?? p.preco;
    return v === null || v === undefined || Number(v) <= 0 ? null : Number(v);
  }

  // Em promoção: tem preço anterior (da lista passada) maior que o de hoje e a oferta ainda vale (promocao_ate)
  function emPromocao(p) {
    const antes = Number(p.preco_anterior ?? 0), agora = precoVenda(p);
    const ate = p.promocao_ate ? Date.parse(p.promocao_ate) : NaN;
    return antes > 0 && agora !== null && antes > agora && ate > Date.now();
  }

  // O produto entra na página deste departamento? ("Baixou de preço" junta produtos de todos)
  function noDepartamento(p, depId) {
    return depId === "promocao-do-dia" ? emPromocao(p) : p.dep === depId;
  }

  // iPhone "CPO" = recondicionado certificado (não é novo)
  function ehCPO(p) {
    return /\bCPO\b/i.test(`${p.nome} ${p.info || ""}`);
  }

  // Regra do dono (28/12/2026): cor, GB ou RAM que a lista do fornecedor não informa ficam de fora do nome e da ficha,
  // e o site manda consultar no WhatsApp. Devolve o que falta, ex.: ["cor", "RAM"].
  const CORES = /\b(pret[oa]|branc[oa]|azul|verde|violeta|lilas|roxo|rosa|vermelh[oa]|amarel[oa]|laranja|cinza|grafite|prata|pratead[oa]|dourad[oa]|ouro|bronze|bordo|glacial|ultramarino|estelar|meia-noite|ceu noturno|jetblack|black|titanio preto)\b/;
  function faltaInformar(p) {
    const dep = departamentoDe(p);
    if (!dep) return [];
    const texto = `${p.nome} ${p.info || ""}`;
    const falta = [];
    if (!CORES.test(semAcento(texto))) falta.push("cor");
    if (dep === "celulares" || dep === "tablets") {
      if (armazenamentoDe(p) === null) falta.push("GB");
      // A Apple não divulga a RAM do iPhone: não é informação que falta
      if (marcaDe(p) !== "apple" && !/\d\s?GB\s+RAM\b|\b\d{2,4}\s?\/\s?\d+\b/i.test(texto)) falta.push("RAM");
    }
    return falta;
  }

  function linkWhatsApp(p) {
    const preco = precoVenda(p);
    const valor = preco ? preco.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : null;
    const confirmar = juntarE(["a disponibilidade", ...faltaInformar(p).map(f => f === "GB" ? "os GB" : `a ${f}`)]);
    const msg = valor
      ? `Olá, Bueno Assistência Técnica! Tenho interesse neste produto da vitrine:\n\n📱 *Produto:* ${p.nome}\n📋 *Detalhes:* ${p.info || ""}\n💰 *Valor no site:* ${valor}\n\nPoderia confirmar ${confirmar}?`
      : `Olá, Bueno Assistência Técnica! Gostaria de consultar disponibilidade e valor do:\n\n📱 *Produto:* ${p.nome}\n📋 *Detalhes:* ${p.info || ""}`;
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
  }

  // Produto esgotado: pede para ser avisado quando chegar
  function linkAviseMe(p) {
    const msg = `Olá, Bueno Assistência Técnica! O *${p.nome}* está esgotado no site. Pode me avisar quando chegar?`;
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
  }

  // Cartão parcelado em até 12x com os juros da maquininha (InfinitePay).
  // TAXA_MAQUININHA = taxa (%) que a InfinitePay desconta por número de parcelas. Tabela oficial para conta no CPF
  // (PF e PJ), faturamento até R$ 20 mil/mês, Mastercard/Visa (infinitepay.io/maquininha; dono escolheu em 18/12/2026).
  // O total no cartão é calculado para a loja receber o preço cheio depois da taxa: total = preço / (1 - taxa).
  // A lei pede número de parcelas, valor, juros e total juntos (Decreto 5.903/2006, art. 3º): a página do produto mostra tudo.
  const MAX_PARCELAS = 12;
  const TAXA_MAQUININHA = { 1: 3.15, 2: 5.39, 3: 6.12, 4: 6.85, 5: 7.57, 6: 8.28, 7: 8.99, 8: 9.69, 9: 10.38, 10: 11.06, 11: 11.74, 12: 12.40 };
  function parcelamento(preco, n = MAX_PARCELAS) {
    const taxa = TAXA_MAQUININHA[n];
    if (!preco || taxa === undefined) return null;
    const parcela = Math.ceil((preco / (1 - taxa / 100) / n) * 100) / 100;
    const total = Math.round(parcela * n * 100) / 100;
    // acréscimo sobre o preço à vista, em %, com 2 casas
    const acrescimo = Math.round((total / preco - 1) * 10000) / 100;
    return { n, parcela, total, taxa: acrescimo };
  }

  // Texto onde a busca procura: nome, detalhes, marca e palavras do departamento
  function textoBusca(p) {
    const dep = DEPARTAMENTOS.find(d => d.id === departamentoDe(p));
    const promo = emPromocao(p) ? DEPARTAMENTOS[0].busca : "";
    return semAcento(`${p.nome} ${p.info || ""} ${nomeMarca(marcaDe(p))} ${dep ? dep.busca : ""} ${promo}`).replace(/[()\/•,]/g, " ");
  }

  function palavrasBusca(termo) {
    return semAcento(termo).replace(/[()\/•,]/g, " ").split(/\s+/).filter(Boolean);
  }

  // Cada palavra precisa aparecer (aceita plural: "celulares" acha "celular")
  function bate(texto, palavra) {
    if (texto.includes(palavra)) return true;
    if (palavra.length > 3 && /s$/.test(palavra) && texto.includes(palavra.slice(0, -1))) return true;
    if (/^\d+$/.test(palavra) && texto.includes(palavra + "gb")) return true;
    return false;
  }

  // Imagem reserva desenhada pelo próprio site (cores da marca + nome do produto)
  function imagemReserva(nome) {
    const linhas = [];
    String(nome || "Bueno").split(/\s+/).forEach(p => {
      const ultima = linhas[linhas.length - 1];
      if (ultima && (ultima + " " + p).length <= 16) linhas[linhas.length - 1] = ultima + " " + p; else linhas.push(p);
    });
    const texto = linhas.slice(0, 4).map((l, i) => `<tspan x="300" dy="${i ? 52 : 0}">${l.replace(/[&<>"]/g, "")}</tspan>`).join("");
    const y = 300 - (Math.min(linhas.length, 4) - 1) * 26;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><rect width="600" height="600" fill="#F7F9FC"/><rect x="215" y="90" width="170" height="300" rx="26" fill="#0052A5" opacity=".15"/><text x="300" y="${y + 130}" font-family="Arial, sans-serif" font-size="44" font-weight="700" fill="#0052A5" text-anchor="middle">${texto}</text><text x="300" y="560" font-family="Arial, sans-serif" font-size="22" fill="#0A2E5C" text-anchor="middle">Foto ilustrativa • Bueno</text></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  // Fotos do próprio site têm cópias de 260 e 400 px em imagens/produtos/260/ e 400/ (npm run fotos).
  // Devolve o srcset para o navegador escolher o tamanho certo; "" para fotos de fora ou PNG.
  function srcsetFoto(u) {
    const m = /^\/imagens\/produtos\/((?:galeria\/)?[\w.-]+\.webp)$/.exec(String(u || ""));
    return m ? `/imagens/produtos/260/${m[1]} 260w, /imagens/produtos/400/${m[1]} 400w, ${u} 800w` : "";
  }

  function foto400(u) {
    const m = /^\/imagens\/produtos\/((?:galeria\/)?[\w.-]+\.webp)$/.exec(String(u || ""));
    return m ? `/imagens/produtos/400/${m[1]}` : u;
  }

  // "Impressão digital" da lista de produtos: o servidor grava no HTML e o navegador compara com o que
  // baixou. Se for igual, a vitrine que veio pronta do servidor fica como está (sem redesenhar).
  function assinaturaProdutos(lista) {
    const texto = (lista || []).map(p => [p.id, p.nome, p.info, p.preco_venda, p.preco_anterior, p.promocao_ate, p.em_estoque, p.mais_vendido, p.foto, (p.fotos || []).join(","), p.ordem].join("|"))
      .sort().join("\n");
    let h = 5381;
    for (let i = 0; i < texto.length; i++) h = ((h << 5) + h + texto.charCodeAt(i)) >>> 0;
    return h.toString(36) + "-" + (lista || []).length;
  }

  // Campos que a vitrine usa (a rota /api/produtos e o banco pedem só estes)
  const CAMPOS_VITRINE = "id,categoria,tipo,departamento,nome,info,preco_venda,preco_anterior,promocao_ate,em_estoque,mais_vendido,foto,fotos,foto_frente,foto_verso,ordem";

  // fetch com tempo-limite: se o banco não responder em "ms", desiste (a página mostra aviso e WhatsApp)
  function buscarComLimite(url, opcoes = {}, ms = 8000) {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), ms) : null;
    return fetch(url, ctrl ? { ...opcoes, signal: ctrl.signal } : opcoes).finally(() => timer && clearTimeout(timer));
  }

  // ---------- Telefone do formulário ----------
  const DDDS = new Set("11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99".split(" "));
  // Número colado da agenda: tira o +55, o zero da frente e o código da operadora ("0 15 62 98470-2051")
  function digitosTelefone(v) {
    let d = String(v).replace(/\D/g, "").replace(/^0[1-9]\d(\d{10,11})$/, "$1").replace(/^0+/, "");
    if (d.startsWith("55") && d.length > 11) d = d.slice(2).replace(/^0+/, "");
    return d.slice(0, 11);
  }
  // Aviso a mostrar ("" quando o número está certo): DDD que existe + 8 dígitos (fixo) ou 9 começando com 9 (celular)
  function erroTelefone(d) {
    if (d.length >= 10 && !DDDS.has(d.slice(0, 2))) return "Confira o DDD: esse não existe. Use o DDD e o número, ex.: (62) 98470-2051.";
    return d.length === 10 || (d.length === 11 && d[2] === "9") ? "" : "Confira o número: coloque o DDD e o número, ex.: (62) 98470-2051.";
  }

  const api = {
    digitosTelefone, erroTelefone, srcsetFoto, foto400, assinaturaProdutos, CAMPOS_VITRINE, buscarComLimite,
    SITE, WHATSAPP, BAIRROS, BENEFICIO, DEPARTAMENTOS, tituloDepartamento, introDepartamento, marcasAVenda, juntarE, MARCAS_MENU, semAcento, slugTexto, departamentoDe, marcaDe, nomeMarca,
    modeloBase, rotuloVariacao, armazenamentoDe, slugProduto, idDoSlug, urlProduto, urlDepartamento,
    precoVenda, temFoto, emPromocao, noDepartamento, ehCPO, faltaInformar, linkWhatsApp, linkAviseMe, MAX_PARCELAS, parcelamento, textoBusca, palavrasBusca, bate, imagemReserva
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else raiz.Catalogo = api;
})(typeof window !== "undefined" ? window : globalThis);
