/* Painel administrativo (admin.html). Sem JavaScript dentro do HTML: a CSP bloqueia scripts inline. */
(function () {
// Foto quebrada na tabela: esconde
  document.addEventListener("error", e => { if (e.target.matches && e.target.matches("img[data-esconder-se-falhar]")) e.target.style.display = "none"; }, true);
  const SUPABASE_URL = "https://qfsrexipmzuyoszusruf.supabase.co";
  const SUPABASE_CHAVE_PUBLICA = "sb_publishable_pb7oGB8aXvR40E8Oe6-O3A_N96Rn92c";
  const banco = window.supabase.createClient(SUPABASE_URL, SUPABASE_CHAVE_PUBLICA);

  const CATEGORIAS = [
    ["xiaomi", "Xiaomi / Redmi"], ["poco", "POCO"], ["realme", "Realme"], ["samsung", "Samsung"],
    ["motorola-tablets", "Motorola & Tablets"], ["outras", "Honor, Infinix & Outras"], ["teclado", "Celular de Teclado"],
    ["smartwatch", "Smartwatches"], ["audio", "Caixas de Som"], ["notebooks", "Notebooks"], ["acessorios", "Acessórios"]
  ];
  const TIPOS = [["celular", "Celular/Tablet (+200)"], ["boombox", "Caixa de som (+150)"], ["relogio", "Smartwatch (+100)"], ["teclado", "Teclado (+80)"], ["notebook", "Notebook (+200)"], ["acessorio", "Acessório (+20 a +35)"]];
  const ACRESCIMO = { celular: 200, boombox: 150, relogio: 100, teclado: 80, notebook: 200, acessorio: 20 };
  const TIPO_PADRAO = { smartwatch: "relogio", audio: "boombox", teclado: "teclado", notebooks: "notebook", acessorios: "acessorio" };

  let produtos = [];
  const alterados = new Map(); // id -> campos alterados
  let fotoAlvo = null;

  const $ = id => document.getElementById(id);
  const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const moeda = v => v == null ? "—" : Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  // Preço fixo vence tudo; depois atacado + acréscimo do produto (acessórios) ou do tipo
  const vendaDe = p => p.preco_fixo > 0 ? Number(p.preco_fixo)
    : (p.preco_atacado && p.preco_atacado > 0) ? Number(p.preco_atacado) + (p.acrescimo ?? ACRESCIMO[p.tipo] ?? 200) : null;

  // ---------- Login ----------
  async function verificarSessao() {
    const { data: { session } } = await banco.auth.getSession();
    if (!session) return mostrarLogin();
    const { data: admin, error } = await banco.from("admins").select("email").maybeSingle();
    if (error) return mostrarLogin("Não foi possível verificar o acesso: " + error.message);
    if (!admin) {
      await banco.auth.signOut();
      return mostrarLogin("Este e-mail não tem acesso ao painel.");
    }
    // Segunda etapa obrigatória: código do aplicativo autenticador (TOTP)
    const { data: nivel } = await banco.auth.mfa.getAuthenticatorAssuranceLevel();
    if (!nivel || nivel.currentLevel !== "aal2") return mostrarMfa();
    $("telaMfa").classList.add("hidden");
    $("emailUsuario").textContent = session.user.email;
    $("telaLogin").classList.add("hidden");
    $("telaPainel").classList.remove("hidden");
    $("areaUsuario").classList.replace("hidden", "flex");
    abrirAba("produtos");
    carregarProdutos();
  }
  // ---------- Verificação em duas etapas ----------
  let fatorMfa = null;
  async function mostrarMfa() {
    $("telaLogin").classList.add("hidden");
    $("telaPainel").classList.add("hidden");
    $("telaMfa").classList.remove("hidden");
    $("mfaErro").classList.add("hidden");
    $("mfaCodigo").value = "";
    const { data: fatores, error } = await banco.auth.mfa.listFactors();
    if (error) return erroMfa("Não foi possível iniciar a verificação: " + error.message);
    const pronto = (fatores.totp || []).find(f => f.status === "verified");
    if (pronto) {
      fatorMfa = pronto.id;
      $("mfaCadastro").classList.add("hidden");
      $("mfaPedido").classList.remove("hidden");
    } else {
      // Remove cadastros antigos que não foram concluídos e começa um novo
      for (const f of (fatores.all || []).filter(f => f.status !== "verified")) await banco.auth.mfa.unenroll({ factorId: f.id });
      const { data: novo, error: erroNovo } = await banco.auth.mfa.enroll({ factorType: "totp", friendlyName: "Bueno " + new Date().toISOString().slice(0, 10) });
      if (erroNovo) return erroMfa("Não foi possível gerar o QR code: " + erroNovo.message);
      fatorMfa = novo.id;
      $("mfaQr").src = novo.totp.qr_code;
      $("mfaSegredo").textContent = novo.totp.secret;
      $("mfaPedido").classList.add("hidden");
      $("mfaCadastro").classList.remove("hidden");
    }
    $("mfaCodigo").focus();
  }
  function erroMfa(msg) { $("mfaErro").textContent = msg; $("mfaErro").classList.remove("hidden"); }
  $("formMfa").addEventListener("submit", async e => {
    e.preventDefault();
    $("mfaErro").classList.add("hidden");
    const code = $("mfaCodigo").value.replace(/\D/g, "");
    const { error } = await banco.auth.mfa.challengeAndVerify({ factorId: fatorMfa, code });
    if (error) return erroMfa("Código inválido ou vencido. Confira a hora do celular e tente o código novo.");
    verificarSessao();
  });
  $("mfaSair").addEventListener("click", () => banco.auth.signOut());

  function mostrarLogin(msg) {
    $("telaMfa").classList.add("hidden");
    $("telaPainel").classList.add("hidden");
    $("areaUsuario").classList.replace("flex", "hidden");
    $("telaLogin").classList.remove("hidden");
    if (msg) { $("loginErro").textContent = msg; $("loginErro").classList.remove("hidden"); }
  }
  $("formLogin").addEventListener("submit", async e => {
    e.preventDefault();
    $("loginErro").classList.add("hidden");
    const { error } = await banco.auth.signInWithPassword({ email: $("loginEmail").value.trim(), password: $("loginSenha").value });
    if (error) return mostrarLogin("E-mail ou senha incorretos.");
    $("loginSenha").value = "";
    verificarSessao();
  });
  $("botaoSair").addEventListener("click", async () => {
    if (alterados.size && !confirm("Há alterações não salvas. Sair mesmo assim?")) return;
    await banco.auth.signOut(); alterados.clear(); atualizarContador(); mostrarLogin();
  });
  // Sessão encerrada (expirou ou saiu em outra aba): volta para o login e limpa dados da tela
  banco.auth.onAuthStateChange(evento => {
    if (evento !== "SIGNED_OUT") return;
    produtos = []; alterados.clear();
    $("tabelaProdutos").innerHTML = ""; $("listaContatos").innerHTML = ""; $("rankingCliques").innerHTML = "";
    mostrarLogin();
  });

  // ---------- Abas ----------
  function abrirAba(nome) {
    document.querySelectorAll(".aba").forEach(b => {
      const ativa = b.dataset.aba === nome;
      b.className = "aba px-4 py-2 rounded-full text-sm font-bold cursor-pointer " + (ativa ? "bg-[#0055a5] text-white" : "bg-white text-slate-700 hover:bg-slate-100");
    });
    $("abaProdutos").classList.toggle("hidden", nome !== "produtos");
    $("abaInteresses").classList.toggle("hidden", nome !== "interesses");
    if (nome === "interesses") carregarInteresses();
  }
  document.querySelectorAll(".aba").forEach(b => b.addEventListener("click", () => abrirAba(b.dataset.aba)));

  // ---------- Produtos ----------
  $("filtroCategoria").innerHTML = `<option value="">Todas as categorias</option>` + CATEGORIAS.map(([v, n]) => `<option value="${v}">${n}</option>`).join("");

  async function carregarProdutos() {
    $("statusProdutos").textContent = "Carregando...";
    const { data, error } = await banco.from("produtos").select("*").order("ordem");
    if (error) { $("statusProdutos").textContent = "Erro ao carregar: " + error.message; return; }
    produtos = data; alterados.clear(); atualizarContador();
    $("statusProdutos").textContent = "";
    desenharTabela();
  }

  function opcoes(lista, atual) { return lista.map(([v, n]) => `<option value="${v}" ${v === atual ? "selected" : ""}>${n}</option>`).join(""); }

  function linhaProduto(p) {
    const venda = vendaDe(p);
    return `
      <tr data-id="${p.id}" class="border-b align-middle ${alterados.has(p.id) ? "alterado" : ""}">
        <td class="py-1.5 pr-2">
          <button data-acao="foto" title="Trocar foto" class="block w-12 h-12 rounded bg-slate-100 overflow-hidden cursor-pointer">
            ${p.foto ? `<img src="${esc(p.foto)}" referrerpolicy="no-referrer" class="w-full h-full object-contain mix-blend-multiply" data-esconder-se-falhar>` : `<span class="text-[10px] text-slate-400">+ foto</span>`}
          </button>
        </td>
        <td class="py-1.5 pr-2"><input data-campo="nome" value="${esc(p.nome)}" maxlength="120" class="campo"></td>
        <td class="py-1.5 pr-2"><input data-campo="info" value="${esc(p.info)}" maxlength="200" class="campo"></td>
        <td class="py-1.5 pr-2"><select data-campo="categoria" class="campo">${opcoes(CATEGORIAS, p.categoria)}</select></td>
        <td class="py-1.5 pr-2"><select data-campo="tipo" class="campo">${opcoes(TIPOS, p.tipo)}</select></td>
        <td class="py-1.5 pr-2"><input data-campo="preco_atacado" type="number" min="0" step="0.01" value="${p.preco_atacado ?? ""}" placeholder="sem valor" class="campo !w-24"></td>
        <td class="py-1.5 pr-2"><input data-campo="preco_fixo" type="number" min="0" step="0.01" value="${p.preco_fixo ?? ""}" placeholder="—" title="Preço fixo de venda: listas não mudam" class="campo !w-20"></td>
        <td class="py-1.5 pr-2 font-semibold whitespace-nowrap" data-venda>${moeda(venda)}</td>
        <td class="py-1.5 pr-2 text-center"><input data-campo="em_estoque" type="checkbox" ${p.em_estoque ? "checked" : ""} class="w-4 h-4 accent-[#0055a5]"></td>
        <td class="py-1.5 pr-2"><select data-campo="mais_vendido" class="campo !w-16"><option value="">—</option>${[1,2,3,4,5].map(n => `<option value="${n}" ${p.mais_vendido === n ? "selected" : ""}>${n}º</option>`).join("")}</select></td>
        <td class="py-1.5 pr-2 text-center"><input data-campo="ativo" type="checkbox" ${p.ativo ? "checked" : ""} class="w-4 h-4 accent-[#0055a5]"></td>
        <td class="py-1.5 pr-2"><input data-campo="ordem" type="number" step="1" value="${p.ordem}" class="campo !w-16"></td>
        <td class="py-1.5"><button data-acao="apagar" title="Apagar produto" class="text-red-600 hover:text-red-800 font-bold px-2 cursor-pointer">✕</button></td>
      </tr>`;
  }

  function desenharTabela() {
    const termo = $("filtroBusca").value.toLowerCase().trim();
    const cat = $("filtroCategoria").value;
    const lista = produtos.filter(p => (!cat || p.categoria === cat) && (!termo || (p.nome + " " + p.info).toLowerCase().includes(termo)));
    $("tabelaProdutos").innerHTML = lista.map(linhaProduto).join("") ||
      `<tr><td colspan="13" class="py-8 text-center text-slate-500">Nenhum produto encontrado.</td></tr>`;
  }
  $("filtroBusca").addEventListener("input", desenharTabela);
  $("filtroCategoria").addEventListener("change", desenharTabela);

  function atualizarContador() { $("qtdAlterados").textContent = alterados.size; }

  function lerCampo(el) {
    const c = el.dataset.campo;
    if (el.type === "checkbox") return el.checked;
    if (c === "preco_atacado" || c === "preco_fixo") return el.value === "" || Number(el.value) <= 0 ? null : Number(el.value);
    if (c === "mais_vendido") return el.value === "" ? null : Number(el.value);
    if (c === "ordem") return Number(el.value || 0);
    return el.value.trim();
  }

  $("tabelaProdutos").addEventListener("input", e => marcarAlteracao(e.target));
  $("tabelaProdutos").addEventListener("change", e => marcarAlteracao(e.target));
  function marcarAlteracao(el) {
    if (!el.dataset.campo) return;
    const tr = el.closest("tr"); const id = Number(tr.dataset.id);
    const p = produtos.find(x => x.id === id);
    const valor = lerCampo(el);
    p[el.dataset.campo] = valor;
    if (el.dataset.campo === "categoria" && TIPO_PADRAO[valor]) {
      p.tipo = TIPO_PADRAO[valor]; tr.querySelector('[data-campo="tipo"]').value = p.tipo;
      alterados.set(id, { ...(alterados.get(id) || {}), tipo: p.tipo });
    }
    alterados.set(id, { ...(alterados.get(id) || {}), [el.dataset.campo]: valor });
    tr.classList.add("alterado");
    tr.querySelector("[data-venda]").textContent = moeda(vendaDe(p));
    atualizarContador();
  }

  $("botaoSalvarTudo").addEventListener("click", async () => {
    if (!alterados.size) return;
    $("statusProdutos").textContent = "Salvando...";
    let erros = 0;
    for (const [id, campos] of alterados) {
      if (campos.nome !== undefined && !campos.nome) { erros++; continue; }
      const { error } = await banco.from("produtos").update(campos).eq("id", id);
      if (error) erros++; else alterados.delete(id);
    }
    atualizarContador();
    if (!erros) await carregarProdutos();
    $("statusProdutos").textContent = erros ? `${erros} produto(s) não salvos. Confira os campos.` : "Tudo salvo ✔";
    $("statusProdutos").className = "text-sm font-semibold " + (erros ? "text-red-600" : "text-[#007600]");
  });

  $("botaoNovo").addEventListener("click", async () => {
    const cat = $("filtroCategoria").value || "xiaomi";
    const menorOrdem = Math.min(0, ...produtos.map(p => p.ordem)) - 10;
    const { data, error } = await banco.from("produtos")
      .insert({ categoria: cat, tipo: TIPO_PADRAO[cat] || "celular", nome: "Novo produto", info: "", ordem: menorOrdem, ativo: false })
      .select().single();
    if (error) { alert("Não foi possível criar: " + error.message); return; }
    produtos.unshift(data);
    $("filtroBusca").value = "";
    desenharTabela();
    $("statusProdutos").textContent = "Produto criado como oculto. Preencha os dados, marque \"No site\" e salve.";
    $("statusProdutos").className = "text-sm font-semibold text-[#0055a5]";
    document.querySelector(`tr[data-id="${data.id}"] [data-campo="nome"]`)?.select();
  });

  $("tabelaProdutos").addEventListener("click", async e => {
    const botao = e.target.closest("button[data-acao]");
    if (!botao) return;
    const id = Number(botao.closest("tr").dataset.id);
    const p = produtos.find(x => x.id === id);
    if (botao.dataset.acao === "apagar") {
      if (!confirm(`Apagar "${p.nome}" do site? Isso não pode ser desfeito.\n(Para só esconder, desmarque "No site".)`)) return;
      const { error } = await banco.from("produtos").delete().eq("id", id);
      if (error) { alert("Não foi possível apagar: " + error.message); return; }
      produtos = produtos.filter(x => x.id !== id); alterados.delete(id); atualizarContador(); desenharTabela();
    }
    if (botao.dataset.acao === "foto") {
      const escolha = prompt("Cole o link de uma imagem, ou deixe em branco e clique OK para enviar uma foto do seu aparelho:", "");
      if (escolha === null) return;
      if (escolha.trim()) {
        if (!/^https?:\/\//i.test(escolha.trim())) { alert("O link precisa começar com http:// ou https://"); return; }
        salvarFoto(id, escolha.trim()); return;
      }
      fotoAlvo = id; $("inputFoto").value = ""; $("inputFoto").click();
    }
  });

  $("inputFoto").addEventListener("change", async () => {
    const arquivo = $("inputFoto").files[0];
    if (!arquivo || fotoAlvo == null) return;
    if (arquivo.size > 5 * 1024 * 1024) { alert("A foto precisa ter no máximo 5 MB."); return; }
    const ext = (arquivo.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const caminho = `produtos/${fotoAlvo}-${Date.now()}.${ext}`;
    $("statusProdutos").textContent = "Enviando foto...";
    const { error } = await banco.storage.from("fotos").upload(caminho, arquivo, { contentType: arquivo.type, upsert: false });
    if (error) { $("statusProdutos").textContent = "Erro ao enviar foto: " + error.message; return; }
    const { data } = banco.storage.from("fotos").getPublicUrl(caminho);
    salvarFoto(fotoAlvo, data.publicUrl);
  });

  async function salvarFoto(id, url) {
    const { error } = await banco.from("produtos").update({ foto: url }).eq("id", id);
    if (error) { $("statusProdutos").textContent = "Erro ao salvar foto: " + error.message; return; }
    produtos.find(x => x.id === id).foto = url;
    desenharTabela();
    $("statusProdutos").textContent = "Foto atualizada ✔";
    $("statusProdutos").className = "text-sm font-semibold text-[#007600]";
  }

  window.addEventListener("beforeunload", e => { if (alterados.size) { e.preventDefault(); e.returnValue = ""; } });

  // ---------- Interesses ----------
  async function carregarInteresses() {
    const dias = Number($("periodoCliques").value);
    const desde = new Date(Date.now() - dias * 86400000).toISOString();
    $("rankingCliques").textContent = "Carregando..."; $("listaContatos").textContent = "Carregando...";

    const { data: cliques, error: e1 } = await banco.from("interesses")
      .select("produto_nome").eq("tipo", "clique").gte("criado_em", desde).limit(10000);
    if (e1) { $("rankingCliques").textContent = "Erro: " + e1.message; }
    else {
      const contagem = {};
      cliques.forEach(c => { const n = c.produto_nome || "(produto removido)"; contagem[n] = (contagem[n] || 0) + 1; });
      const ranking = Object.entries(contagem).sort((a, b) => b[1] - a[1]).slice(0, 20);
      const max = ranking[0]?.[1] || 1;
      $("rankingCliques").innerHTML = ranking.length ? `
        <p class="text-xs text-slate-500 mb-2">${cliques.length} clique(s) no período</p>
        <ol class="space-y-1.5">${ranking.map(([n, q], i) => `
          <li class="flex items-center gap-2">
            <span class="w-6 text-right text-slate-500">${i + 1}.</span>
            <span class="w-56 truncate">${esc(n)}</span>
            <span class="flex-1 bg-slate-100 rounded h-3"><span class="block h-3 rounded bg-[#ffaa5a]" style="width:${(q / max) * 100}%"></span></span>
            <span class="w-10 text-right font-semibold">${q}</span>
          </li>`).join("")}</ol>` : `<p class="text-slate-500">Nenhum clique registrado no período.</p>`;
    }

    const { data: contatos, error: e2 } = await banco.from("interesses")
      .select("id,criado_em,nome,telefone,mensagem").eq("tipo", "contato").order("criado_em", { ascending: false }).limit(500);
    if (e2) { $("listaContatos").textContent = "Erro: " + e2.message; return; }
    $("listaContatos").innerHTML = contatos.length ? `
      <div class="overflow-x-auto"><table class="w-full text-left text-xs">
        <thead class="text-slate-500 border-b"><tr><th class="py-2 pr-2">Data</th><th class="py-2 pr-2">Nome</th><th class="py-2 pr-2">WhatsApp</th><th class="py-2 pr-2">Procura</th><th></th></tr></thead>
        <tbody>${contatos.map(c => {
          const fone = (c.telefone || "").replace(/\D/g, "");
          const wa = fone ? `https://wa.me/${fone.length <= 11 ? "55" + fone : fone}` : null;
          return `<tr class="border-b" data-contato="${c.id}">
            <td class="py-2 pr-2 whitespace-nowrap">${new Date(c.criado_em).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}</td>
            <td class="py-2 pr-2">${esc(c.nome)}</td>
            <td class="py-2 pr-2 whitespace-nowrap">${wa ? `<a href="${wa}" target="_blank" rel="noopener" class="text-[#0055a5] font-semibold hover:underline">${esc(c.telefone)}</a>` : esc(c.telefone)}</td>
            <td class="py-2 pr-2">${esc(c.mensagem || "—")}</td>
            <td class="py-2"><button data-apagar-contato="${c.id}" title="Apagar contato" class="text-red-600 hover:text-red-800 font-bold px-2 cursor-pointer">✕</button></td>
          </tr>`; }).join("")}</tbody></table></div>` : `<p class="text-slate-500">Nenhum contato ainda.</p>`;
  }
  $("periodoCliques").addEventListener("change", carregarInteresses);
  $("listaContatos").addEventListener("click", async e => {
    const b = e.target.closest("button[data-apagar-contato]");
    if (!b || !confirm("Apagar este contato? Isso não pode ser desfeito.")) return;
    const { error } = await banco.from("interesses").delete().eq("id", Number(b.dataset.apagarContato));
    if (error) { alert("Não foi possível apagar: " + error.message); return; }
    b.closest("tr").remove();
  });

  verificarSessao();
})();
