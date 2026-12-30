// Teste rápido das rotas do servidor (api/) sem internet: o banco é simulado.
// Roda na verificação do PR: node testes/api.test.js
const assert = require("assert");
const path = require("path");
process.chdir(path.join(__dirname, ".."));

const PRODUTOS = [
  { id: 1, categoria: "xiaomi", tipo: "celular", departamento: "celulares", nome: "Redmi Note 17 (256/8)", info: "256 GB • Tela 6,7\"", preco_venda: 1500, preco_anterior: null, promocao_ate: null, em_estoque: true, mais_vendido: 1, foto: "/imagens/produtos/aaaaaaaaaaaa.webp", fotos: [], ordem: 10, alterado_em: "2026-12-18T12:00:00Z" },
  { id: 2, categoria: "tablets", tipo: "celular", departamento: "tablets", nome: "Tablet Xiaomi Pad 2 128GB", info: "128 GB", preco_venda: null, preco_anterior: null, promocao_ate: null, em_estoque: false, mais_vendido: null, foto: "/imagens/produtos/bbbbbbbbbbbb.webp", fotos: [], ordem: 20, alterado_em: "2026-12-18T12:00:00Z" },
  { id: 4, categoria: "xiaomi", tipo: "celular", departamento: "celulares", nome: "Redmi 15C 128GB + 4GB RAM", info: "128GB", preco_venda: null, preco_anterior: null, promocao_ate: null, em_estoque: false, mais_vendido: null, foto: "/imagens/produtos/dddddddddddd.webp", fotos: [], ordem: 40, alterado_em: "2026-12-18T12:00:00Z" },
  { id: 3, categoria: "teclado", tipo: "teclado", departamento: null, nome: "LG B220 3G", info: "", preco_venda: 200, preco_anterior: null, promocao_ate: null, em_estoque: true, mais_vendido: null, foto: "/imagens/produtos/cccccccccccc.webp", fotos: [], ordem: 30, alterado_em: "2026-12-18T12:00:00Z" }
];

let bancoFora = false;
global.fetch = async (url) => {
  if (bancoFora) throw new Error("banco fora do ar (simulado)");
  const corpo = String(url).includes("ofertas_dia") ? [] : PRODUTOS;
  return { ok: true, status: 200, json: async () => JSON.parse(JSON.stringify(corpo)), text: async () => JSON.stringify(corpo) };
};

function chamar(arquivo, query = {}) {
  delete require.cache[require.resolve("../api/_comum.js")]; // zera o cache de 60 s da função
  delete require.cache[require.resolve(arquivo)];
  const h = require(arquivo);
  return new Promise((ok) => {
    const cab = {};
    const res = { statusCode: 200, setHeader: (k, v) => { cab[k.toLowerCase()] = v; }, end: (b = "") => ok({ status: res.statusCode, cab, corpo: String(b) }) };
    h({ query }, res);
  });
}

(async () => {
  let r = await chamar("../api/pagina.js");
  assert.strictEqual(r.status, 200);
  assert.ok(r.corpo.includes("Redmi Note 17"), "inicial mostra o produto");
  assert.ok(!r.corpo.includes("LG B220"), "celular de teclado fica fora");
  assert.match(r.cab["cache-control"], /s-maxage=300/);

  // Acabamento de 29/12/2026: informação geral numa barra só, preço padronizado, chave e categorias
  assert.strictEqual(r.corpo.split("Pix ou cartão parcelado").length, 2, "forma de pagamento aparece uma vez, na barra de confiança");
  assert.ok(/data-cat data-dep="tablets"/.test(r.corpo) && r.corpo.includes('<div id="focoInicio" class="hidden">'), "barra de categorias da inicial filtra na própria página");
  assert.ok(r.corpo.includes("acompanha a cotação do dólar"), "aviso do dólar na página inicial");
  assert.ok(/R\$<\/span>&nbsp;<span[^>]*>1\.500</.test(r.corpo), "preço com espaço fixo depois do R$");

  r = await chamar("../api/pagina.js", { d: "tablets" });
  assert.ok(/data-dep="tablets" aria-current="page"/.test(r.corpo), "barra de categorias marca a página aberta");
  assert.ok(r.corpo.includes('aria-label="Relógios (smartwatches)"') && r.corpo.includes('aria-label="Caixas de som"'), "nome falado contém o escrito");
  assert.ok(r.corpo.includes('role="switch" id="apenasEstoque"'), "chave Só disponíveis");
  assert.strictEqual(r.status, 200);
  assert.ok(r.corpo.includes("Xiaomi Pad 2"), "departamento vem da coluna do banco");
  assert.ok(r.corpo.includes("Tablets: consulte a disponibilidade no WhatsApp") && !/esgotad|avise-me/i.test(r.corpo), "departamento sem valor manda consultar");
  assert.ok(!/lacrad/i.test(r.corpo), "nenhuma página promete produto lacrado");

  r = await chamar("../api/pagina.js", { d: "nao-existe" });
  assert.strictEqual(r.status, 404);

  assert.ok(r.corpo.includes('content="noindex"') && !r.corpo.includes('rel="canonical"'), "404 não aponta para a inicial");

  r = await chamar("../api/pagina.js", { d: "promocao-do-dia" });
  assert.ok(r.status === 302 && r.cab.location === "/celulares", "sem promoção, Baixou de preço leva para Celulares");
  PRODUTOS[0].preco_anterior = 1700; PRODUTOS[0].promocao_ate = new Date(Date.now() + 864e5).toISOString();
  r = await chamar("../api/pagina.js", { d: "promocao-do-dia" });
  assert.ok(r.status === 200 && r.corpo.includes("Redmi Note 17"), "com promoção, a página abre");
  PRODUTOS[0].preco_anterior = null; PRODUTOS[0].promocao_ate = null;

  // SEO (29/12/2026): cada página leva só o próprio texto, um H1 e dados estruturados válidos
  const texto = { assistencia: "Como peço um orçamento?", duvidas: "Posso retirar o aparelho comprado na loja?", privacidade: "Quem cuida dos seus dados", termos: "Direito de arrependimento (7 dias)" };
  for (const d of ["", "tablets", ...Object.keys(texto)]) {
    r = await chamar("../api/pagina.js", d ? { d } : {});
    assert.strictEqual(r.status, 200);
    for (const [id, t] of Object.entries(texto)) assert.strictEqual(r.corpo.includes(t), id === d, `texto de ${id} em /${d}`);
    for (const v of ["viewAssistencia", "viewDuvidas", "viewPrivacidade", "viewTermos"]) assert.ok(r.corpo.includes(`<section id="${v}"`), `caixa ${v} continua em /${d}`);
    assert.strictEqual((r.corpo.match(/<h1[ >]/g) || []).length, 1, `um H1 em /${d}`);
    const dados = [...r.corpo.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1])["@type"]);
    assert.ok(dados.includes("MobilePhoneStore") && (!d || dados.includes("BreadcrumbList")) && dados.includes("Service") === (d === "assistencia"), `dados estruturados em /${d}: ${dados}`);
    assert.ok(r.corpo.includes(`<link rel="canonical" href="https://buenoassistenciatecnica.com.br/${d}">`), `endereço canônico em /${d}`);
  }
  // O Google precisa baixar CSS, JS e fotos (?v=); só busca e filtros ficam de fora
  const regras = require("fs").readFileSync("robots.txt", "utf8").split("\n").map(l => /^(Allow|Disallow): (.+)$/.exec(l)).filter(Boolean)
    .map(([, tipo, c]) => ({ tipo, n: c.length, re: new RegExp("^" + c.split("*").map(x => x.replace(/[.?+()[\]{}|\\^$]/g, "\\$&")).join(".*")) }));
  const liberado = u => regras.filter(x => x.re.test(u)).sort((a, b) => b.n - a.n || (a.tipo === "Allow" ? -1 : 1))[0].tipo === "Allow";
  for (const u of ["/", "/css/estilos.css?v=1", "/js/min/vitrine.js?v=1", "/imagens/marca/logo.png?v=2", "/celulares?utm_source=instagram", "/api/produtos"]) assert.ok(liberado(u), "liberado: " + u);
  for (const u of ["/?q=redmi", "/celulares?preco=0-1000&estoque=1", "/celulares?utm_source=x&ordem=menor", "/api/pagina"]) assert.ok(!liberado(u), "bloqueado: " + u);

  r = await chamar("../api/produto.js", { slug: "redmi-note-17-256-8-1" });
  assert.ok([200, 301].includes(r.status), "página de produto responde");
  r = await chamar("../api/produto.js", { slug: r.cab.location ? r.cab.location.replace("/produto/", "") : "redmi-note-17-256-8-1" });
  assert.strictEqual(r.status, 200);
  const desc = /<meta name="description" content="([^"]*)"/.exec(r.corpo)[1];
  assert.ok(desc.includes("no Pix: tela 6,7&quot;. Entrega grátis"), "descrição do Google com a característica do modelo: " + desc);
  assert.ok(!r.corpo.includes("Redmi 15C"), "página de produto não indica produto esgotado (dono, 21/12/2026)");

  assert.ok(r.corpo.match(/<title>Redmi Note 17 \(256\/8\) por R\$\s1\.500 em Goiânia \| Bueno<\/title>/), "título do Google: preço sem centavos antes da cidade");
  r = await chamar("../api/produto.js", { slug: "redmi-15c-128gb-4gb-ram-4" });
  const descFora = /<meta name="description" content="([^"]*)"/.exec(r.corpo)[1];
  assert.ok(/esgotad|avise-me|entrega/i.test(descFora) === false && descFora.endsWith("consulte a disponibilidade e o valor do dia no WhatsApp da Bueno.") && r.corpo.includes("Consultar disponibilidade no WhatsApp"), "sem valor não promete entrega no Google: " + descFora);

  // Endereço antigo redireciona (301) e a ficha técnica abre em página própria (23/12/2026)
  r = await chamar("../api/produto.js", { slug: "nome-antigo-1" });
  assert.strictEqual(r.status, 301, "endereço antigo redireciona");
  const destino = r.cab.location.replace("/produto/", "");
  r = await chamar("../api/produto.js", { slug: "nome-antigo-1", ficha: "1" });
  assert.ok(r.cab.location.endsWith("/ficha"), "redireciona para a ficha certa");
  r = await chamar("../api/produto.js", { slug: destino, ficha: "1" });
  assert.ok(r.corpo.includes("Como comprar") && r.corpo.includes("Perguntas frequentes"), "ficha técnica");

  r = await chamar("../api/produtos.js");
  assert.strictEqual(r.status, 200);
  assert.strictEqual(JSON.parse(r.corpo).length, 3, "lista da vitrine sem o teclado");

  r = await chamar("../api/ofertas.js");
  assert.strictEqual(r.status, 200);

  r = await chamar("../api/sitemap.js");
  assert.strictEqual(r.status, 200);
  assert.ok(r.corpo.includes("/produto/") && r.corpo.includes("/duvidas<"), "sitemap com produtos e dúvidas");

  // Banco fora do ar: nada de página vazia guardada no cache, sitemap 503
  bancoFora = true;
  const erro = console.error; console.error = () => {};
  // Nomes no formato novo e no antigo agrupam e rotulam igual
  const Cat = require("../js/catalogo.js");
  assert.strictEqual(Cat.modeloBase("Redmi 15C 128GB + 4GB RAM"), "Redmi 15C");
  assert.strictEqual(Cat.modeloBase("Redmi 15C (128/4)"), "Redmi 15C");
  assert.strictEqual(Cat.modeloBase("Xiaomi 15T 5G 512GB + 12GB RAM"), "Xiaomi 15T 5G");
  assert.strictEqual(Cat.rotuloVariacao("Redmi 15C 128GB + 4GB RAM"), "128GB • 4GB RAM");
  assert.strictEqual(Cat.rotuloVariacao("Redmi 15C (128/4)"), "128GB • 4GB RAM");
  assert.strictEqual(Cat.armazenamentoDe({ nome: "Xiaomi 15T Pro 1TB + 16GB RAM" }), 1024);

  r = await chamar("../api/pagina.js");
  assert.strictEqual(r.cab["cache-control"], "no-store");
  r = await chamar("../api/pagina.js", { d: "celulares" });
  assert.strictEqual(r.cab["cache-control"], "no-store");
  r = await chamar("../api/sitemap.js");
  assert.strictEqual(r.status, 503);
  r = await chamar("../api/produto.js", { slug: "redmi-note-17-256-8-1" });
  assert.strictEqual(r.status, 503);
  r = await chamar("../api/ofertas.js");
  assert.strictEqual(r.status, 503);
  console.error = erro;

  // Regra de departamento: a cópia do navegador bate com a do banco (privado.departamento_de)
  const C = require("../js/catalogo.js");
  for (const p of PRODUTOS) {
    const { departamento, ...semColuna } = p;
    assert.strictEqual(C.departamentoDe(semColuna), departamento, `departamento de ${p.nome}`);
  }

  // Horário da loja (fuso de Goiânia): seg–sex 08h–17h, sáb 08h–14h; do sábado 14h à segunda 08h valem os preços de sábado
  const K = require("../js/cartoes.js");
  const loja = iso => K.situacaoLoja(new Date(iso));
  assert.strictEqual(loja("2026-12-18T10:59:00Z").aberta, false, "sexta 07h59 fechada");
  assert.strictEqual(loja("2026-12-18T11:00:00Z").aberta, true, "sexta 08h aberta");
  assert.strictEqual(loja("2026-12-18T20:00:00Z").abre, "amanhã às 08h", "sexta 17h fecha");
  assert.strictEqual(loja("2026-12-19T16:59:00Z").aberta, true, "sábado 13h59 aberta");
  const sab = loja("2026-12-19T17:00:00Z");
  assert.ok(!sab.aberta && sab.semAtualizacao && sab.abre === "segunda às 08h", "sábado 14h fecha até segunda");
  assert.ok(K.avisoPrecosHTML(sab).includes("Preços de sábado, 19/12"), "fim de semana mostra preços de sábado");
  const dom = loja("2026-12-20T15:00:00Z");
  assert.ok(!dom.aberta && dom.semAtualizacao && dom.dataPreco === "19/12", "domingo fechado, preços de sábado");
  assert.ok(loja("2026-12-21T10:30:00Z").semAtualizacao, "segunda antes das 08h ainda com preços de sábado");
  assert.ok(!loja("2026-12-21T11:00:00Z").semAtualizacao, "segunda 08h volta a 'Preços de hoje'");
  assert.strictEqual(K.avisoLojaHTML(loja("2026-12-21T11:00:00Z")), "", "aberta: sem aviso de fechada");

  // Etiquetas do cartão: só o que vale para todas as versões; versão esgotada não conta
  const grupo = lista => K.agrupar(lista.map((x, i) => K.preparar({ id: 900 + i, tipo: "celular", categoria: "xiaomi", preco: 1000 + i, ...x })))[0];
  assert.deepStrictEqual(K.etiquetas(grupo([{ nome: "Redmi X 128GB + 6GB RAM", info: "128GB • 6GB RAM • NFC • 5G" }, { nome: "Redmi X 256GB + 8GB RAM", info: "256GB • 8GB RAM • 5G" }])), ["128 ou 256GB", "6 ou 8GB RAM", "5G"]);
  assert.deepStrictEqual(K.etiquetas(grupo([{ nome: "Redmi X 256GB", info: "256GB • 5G" }, { nome: "Redmi X 1TB", info: "1TB • 5G" }, { nome: "Redmi X 64GB", info: "64GB • 5G", preco: null }])), ["256GB ou 1TB", "RAM: consultar", "5G"]);
  // "Mais procurados" precisa de pelo menos dois modelos à venda e não repete no carrossel do departamento
  const tres = [1, 2, null].map((mv, i) => K.preparar({ id: 950 + i, tipo: "celular", categoria: "xiaomi", nome: `Redmi Y${i} 128GB`, info: "128GB", preco: 1000, mais_vendido: mv }));
  const inicial = K.secoesIniciaisHTML(tres);
  assert.ok(inicial.indexOf('id="mais-procurados"') < inicial.indexOf('id="dep-celulares"') && inicial.split(">Redmi Y0 128GB</span></a>").length === 2, "mais procurado aparece uma vez");
  assert.ok(!K.secoesIniciaisHTML(tres.slice(1)).includes("mais-procurados"), "um só não vira carrossel");

  // Datas sem atendimento (dono, 23/12/2026): 24, 25 e 31/12 e 01/01
  const vespera = loja("2026-12-23T15:00:00Z");
  assert.ok(vespera.aberta && !vespera.semAtualizacao, "23/12 aberta com preços de hoje");
  assert.strictEqual(K.avisoLojaHTML(vespera), "", "véspera: a faixa escura não repete o alerta");
  assert.strictEqual(loja("2026-12-23T20:00:00Z").abre, "sábado, 26/12, às 08h", "23/12 17h: abre só no sábado");
  for (const d of ["2026-12-24T13:00:00Z", "2026-12-25T13:00:00Z", "2026-12-26T10:59:00Z"]) {
    const s = loja(d);
    assert.ok(!s.aberta && K.avisoPrecosHTML(s).includes("Preços de quarta, 23/12</strong> • vale para pedidos feitos até a atualização de sábado"), "Natal: preços de quarta em " + d);
  }
  assert.strictEqual(K.avisoLojaHTML(loja("2026-12-25T13:00:00Z")), "", "25/12: o alerta cobre o fechamento");
  // Alerta do topo só nos dias combinados (23, 24, 25, 30, 31/12 e 01/01), com a linha de Natal e os preços do dia
  assert.ok(K.alertaDoDia(new Date("2026-12-23T15:00:00Z")), "alerta em 23/12");
  assert.ok(K.alertaDoDia(new Date("2026-12-30T15:00:00Z")), "alerta em 30/12");
  assert.ok(K.alertaDoDia(new Date("2027-01-01T15:00:00Z")), "alerta em 01/01");
  assert.ok(!K.alertaDoDia(new Date("2026-12-22T15:00:00Z")), "sem alerta em 22/12");
  assert.ok(!K.alertaDoDia(new Date("2026-12-28T15:00:00Z")), "sem alerta em 28/12");
  assert.ok(K.avisoNatalHTML(loja("2026-12-23T15:00:00Z")).includes("fechado em 24 e 25/12"), "alerta 23/12 traz o Natal");
  assert.ok(K.avisoNatalHTML(loja("2026-12-30T15:00:00Z")).includes("fechado em 31/12 e 01/01"), "alerta 30/12 traz o Ano Novo");
  assert.ok(!K.avisoNatalHTML(loja("2026-12-30T15:00:00Z")).includes("Natal"), "depois do Natal o alerta fala só de Ano Novo");
  assert.ok(K.avisoNatalHTML(loja("2026-12-24T15:00:00Z")).endsWith("Voltamos sábado, 26/12, às 08h. Entrega em até 1 dia útil após a volta."), "alerta diz quando sai a entrega");
  assert.strictEqual(K.avisoNatalHTML(loja("2026-12-21T15:00:00Z")), "", "sem linha de Natal fora das datas");
  const volta = loja("2026-12-26T11:00:00Z");
  assert.ok(volta.aberta && !volta.semAtualizacao && K.avisoLojaHTML(volta) === "", "26/12 08h volta ao normal");
  assert.strictEqual(K.avisoLojaHTML(loja("2026-12-30T15:00:00Z")), "", "véspera do Ano-Novo: o alerta cobre");
  assert.ok(K.avisoPrecosHTML(loja("2027-01-01T13:00:00Z")).includes("Preços de quarta, 30/12"), "Ano-Novo: preços de quarta");

  // Fim de semana: a faixa "Loja fechada" diz de que dia são os preços; à noite, em dia de semana, não
  assert.ok(K.avisoLojaHTML(loja("2027-01-02T18:00:00Z")).includes("abrimos segunda às 08h. <strong>Preços de sábado, 02/01:</strong> valem para pedidos feitos até a atualização de segunda."), "sábado à tarde: preços de sábado");
  assert.ok(K.avisoLojaHTML(loja("2027-01-03T15:00:00Z")).includes("abrimos amanhã às 08h. <strong>Preços de sábado, 02/01:"), "domingo: preços de sábado");
  assert.ok(!K.avisoLojaHTML(loja("2027-01-05T23:00:00Z")).includes("Preços de"), "terça à noite: sem preço de outro dia");

  // O servidor já manda a frase do dia certo (antes a troca falhava calada)
  const DataReal = Date;
  global.Date = class extends DataReal { constructor(...a) { a.length ? super(...a) : super("2027-01-03T15:00:00Z"); } };
  r = await chamar("../api/pagina.js", { d: "termos" });
  global.Date = DataReal;
  assert.match(r.corpo, /<p data-aviso id="avisoPrecos" class="[^"]+">.*Preços de sábado, 02\/01/, "servidor troca a frase dos preços e mantém o visual");

  // Telefone colado da agenda
  for (const v of ["+55 62 98470-2051", "062984702051", "62984702051", "0 15 62 98470-2051", "+55 (062) 98470-2051"]) assert.strictEqual(C.digitosTelefone(v), "62984702051", v);
  assert.strictEqual(C.digitosTelefone("(55) 99999-1234"), "55999991234", "DDD 55 (RS) continua");
  assert.ok(!C.erroTelefone("62984702051") && !C.erroTelefone("6232001234"), "celular e fixo aceitos");
  assert.ok(C.erroTelefone("20984702051").includes("esse não existe"), "DDD inexistente");
  assert.ok(C.erroTelefone("6298470") && C.erroTelefone("62384702051"), "número incompleto ou com dígito a mais");

  // Produto que não existe: "Baixou de preço" só com promoção
  bancoFora = false;
  r = await chamar("../api/produto.js", { slug: "nada-999" });
  assert.ok(r.status === 404 && !r.corpo.includes('href="/promocao-do-dia" class="inline-flex'), "404 sem Baixou de preço vazia");

  // Aberturas de Celulares e Tablets citam só as marcas à venda (dono, 23/12/2026)
  const abertura = (dep, produtos) => C.introDepartamento(C.DEPARTAMENTOS.find(d => d.id === dep), produtos.map(([nome, preco]) => ({ nome, departamento: dep, preco_venda: preco, em_estoque: preco !== null })));
  const cel = abertura("celulares", [["Hotwav A17", 950], ["Apple iPhone 15", 4030], ["Redmi 15C", 1130], ["Samsung Galaxy A07", null]]);
  assert.ok(cel.includes("de verdade: Xiaomi, iPhone e Hotwav. Pix"), "celulares: " + cel);
  assert.ok(abertura("tablets", [["Redmi Pad 2", 1500], ["Samsung Galaxy Tab A11+", null]]).startsWith("Tablets Xiaomi com"), "tablets sem Samsung esgotado");
  assert.ok(abertura("tablets", [["Redmi Pad 2", 1500], ["Samsung Galaxy Tab A11+", 1450]]).startsWith("Tablets Samsung e Xiaomi com"), "tablets com as duas marcas");
  assert.ok(abertura("smartwatches", [["Apple Watch SE 3", 1850]]).startsWith("À venda hoje: Apple Watch."), "smartwatches sem mudança");

  // Ordem da página inicial (dono, 23/12/2026); departamento sem nada à venda vai para o fim
  const item = (id, departamento, categoria, preco_venda) => K.preparar({ id, departamento, categoria, tipo: "celular", nome: `Modelo ${id}`, preco_venda, em_estoque: preco_venda !== null });
  const vitrine = { celulares: "xiaomi", tablets: "tablets", notebooks: "notebooks", "caixas-de-som": "som", smartwatches: "relogios" };
  const ordemInicial = aVenda => K.secoesIniciais(Object.keys(vitrine).map((d, i) => ({ ...item(i + 1, d, vitrine[d], aVenda.includes(d) ? 1000 : null), dep: d }))).map(x => x.d.id).join();
  assert.strictEqual(ordemInicial(["celulares", "tablets"]), "celulares,tablets,smartwatches,notebooks,caixas-de-som", "sem estoque no fim, na ordem do dono");
  assert.strictEqual(ordemInicial(Object.keys(vitrine)), "celulares,tablets,smartwatches,notebooks,caixas-de-som", "tudo à venda: ordem do dono");
  assert.strictEqual(ordemInicial(["celulares", "notebooks"]), "celulares,notebooks,tablets,smartwatches,caixas-de-som", "com estoque vem antes");

  // Cada script entra uma vez só no modelo e não sobra marca de conflito do git (23/12/2026: a vitrine rodou em dobro)
  const modelo = require("fs").readFileSync(require("path").join(__dirname, "../modelo.html"), "utf8");
  const scripts = [...modelo.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
  assert.strictEqual(new Set(scripts).size, scripts.length, "script repetido em modelo.html");
  assert.ok(!/^(<{7}|>{7}|={7}$)/m.test(modelo), "marca de conflito do git em modelo.html");

  // Aviso "Imagem ilustrativa" e explicação da foto completada no Canva
  const foto = (a, b) => ({ foto: "/x.webp", foto_frente: `/imagens/palco/${a}.webp`, foto_verso: `/imagens/palco/${b}.webp` });
  assert.ok(K.refeita(foto("2o-a", "2oc-b")) && K.refeita(foto("65mc-a", "65m-b")), "parte refeita: explicação na ficha");
  assert.ok(!K.refeita(foto("32o-a", "32r-b")), "só recorte: sem explicação na ficha");
  // Todo aparelho leva o aviso, também esgotado (dono, 25/12/2026); acessório não
  assert.ok(K.ilustrativa({ ...foto("32o-a", "32r-b"), dep: "celulares" }) && !K.ilustrativa({ foto: "/x.webp", dep: "acessorios" }), "aviso em todos os aparelhos");
  const avisos = html => (html.match(/Imagem ilustrativa/g) || []).length;
  for (const preco of [1000, null])
    assert.strictEqual(avisos(K.cardGrupo(K.agrupar([item(900, "celulares", "xiaomi", preco)])[0], 0)), 1, "um aviso por cartão");

  // Fontes citadas nas páginas e no CSS existem (24/12/2026)
  const ler = f => require("fs").readFileSync(require("path").join(__dirname, "..", f), "utf8");
  for (const f of ["modelo.html", "api/produto.js", "css/estilos.css"])
    for (const m of ler(f).matchAll(/\/fontes\/([\w.-]+\.woff2)/g))
      assert.ok(require("fs").existsSync(require("path").join(__dirname, "../fontes", m[1])), `fonte ${m[1]} não existe (${f})`);
  // Palco: aparelho do fundo e verso esperam em data-src; as frentes visíveis baixam logo
  const g3 = ["/f.webp", "/v.webp", "#000", 2];
  assert.ok(/<img src="\/f\.webp"/.test(K.aparelho3D(g3, "x", "", "", [false, true])) && /data-src="\/v\.webp"/.test(K.aparelho3D(g3, "x", "", "", [false, true])));
  assert.ok(!/data-src/.test(K.aparelho3D(g3, "x", "")), "página do produto: as duas fotos baixam direto");

  // Armazenamento ou RAM que a lista não informa: "consultar" (dono, 30/12/2026)
  const falta = (nome, info, departamento = "celulares") => Cat.faltaInformar({ nome, info, departamento });
  assert.deepStrictEqual(falta("Motorola Moto G06 256GB", "256GB • 4G"), ["RAM"]);
  assert.deepStrictEqual(falta("Realme C75x", "4G"), ["armazenamento", "RAM"]);
  assert.deepStrictEqual(falta("Redmi 15C (128/4)", "Preto"), []);
  assert.deepStrictEqual(falta("Apple iPhone 16 256GB", "256GB • Preto"), []);
  assert.deepStrictEqual(falta("ASUS Vivobook 15", "8GB RAM • SSD 512GB", "notebooks"), []);

  console.log("api: todos os testes passaram");
})().catch(e => { console.error(e); process.exit(1); });
