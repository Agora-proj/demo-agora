/* Painel da operação — rotas: #visao, #ordens, #prestadores, #cobertura. */
(function () {
  "use strict";
  const A = window.Agora;
  const { esc, ha, hora, CATEGORIAS, CIDADES, STATUS } = A;
  const $ = s => document.querySelector(s);

  const ROTAS = {
    visao: { titulo: "Visão geral", sub: "Como está a operação agora no oeste de SC." },
    ordens: { titulo: "Ordens de serviço", sub: "Todos os pedidos que a IA transformou em ordem. Clique em uma linha para ver o histórico." },
    prestadores: { titulo: "Prestadores", sub: "Empresas e autônomos (PJ/MEI) cadastrados. Só quem está ativo recebe ordens." },
    cobertura: { titulo: "Cobertura por cidade", sub: "Prestadores ativos em cada categoria e cidade. Onde é zero, a ordem expira sem atendimento." }
  };
  const ui = { filtro: "todas", busca: "", cidade: "", abaPrest: "ativos", gaveta: null, realce: new Set() };
  const ATRASO_MIN = 30;

  const rota = () => { const h = location.hash.slice(1); return ROTAS[h] ? h : "visao"; };
  const minutos = iso => (Date.now() - new Date(iso).getTime()) / 60000;
  const pill = st => '<span class="pill st-' + st + '">' + (STATUS[st] || A.STATUS_PRESTADOR[st]) + '</span>';
  const pendentes = () => A.estado.prestadores.filter(p => p.status === "pendente");
  const atrasadas = () => A.estado.ordens.filter(o => o.status === "aberta" && minutos(o.criadaEm) > ATRASO_MIN);

  function situacao(o) {
    if (o.prestadorId) return esc(A.nomePrestador(o.prestadorId));
    if (o.status === "aberta") {
      const r = o.recusas.length;
      return '<span class="muted">' + A.plural(o.avisados.length, "avisado", "avisados") + ' · ' + A.plural(r, "recusa", "recusas") + '</span>';
    }
    return '<span class="muted">—</span>';
  }

  function linhaOrdem(o) {
    return '<tr class="clicavel' + (ui.realce.has(o.id) ? " realce" : "") + '" data-ordem="' + o.id + '" tabindex="0">' +
      '<td class="mono nw">' + o.id + '</td><td class="nw">' + CATEGORIAS[o.cat] + '</td><td class="nw">' + esc(o.cidade) + '</td>' +
      '<td>' + esc(o.titulo) + (o.urgente ? ' <span class="chip urg">Hoje</span>' : '') + '</td>' +
      '<td>' + pill(o.status) + '</td><td>' + situacao(o) + '</td><td class="muted nw">' + ha(o.criadaEm) + '</td></tr>';
  }
  function linhaCurta(o) {
    return '<tr class="clicavel' + (ui.realce.has(o.id) ? " realce" : "") + '" data-ordem="' + o.id + '" tabindex="0">' +
      '<td class="mono nw">' + o.id + '</td>' +
      '<td>' + esc(o.titulo) + '<small class="sub">' + CATEGORIAS[o.cat] + ' · ' + esc(o.cidade) + ' · ' + ha(o.criadaEm) + '</small></td>' +
      '<td>' + pill(o.status) + '</td></tr>';
  }
  const tabela = (linhas, vazio) =>
    '<div class="tab-wrap"><table><thead><tr><th>OS</th><th>Categoria</th><th>Cidade</th><th>Pedido</th><th>Status</th><th>Prestador</th><th>Criada</th></tr></thead><tbody>' +
    (linhas || '<tr><td colspan="7" class="muted">' + vazio + '</td></tr>') + '</tbody></table></div>';

  function blocoPendentes() {
    const ps = pendentes();
    const corpo = ps.length ? ps.map(p =>
      '<div class="pend"><b>' + esc(p.nome) + '</b><span class="linha">' + esc(p.tipo) + ' · <span class="mono">' + esc(p.doc) + '</span></span>' +
      '<span class="linha">' + p.cats.map(c => CATEGORIAS[c]).join(", ") + ' em ' + p.cidades.map(esc).join(", ") + '</span>' +
      '<span class="linha">Enviado ' + ha(p.enviadoEm) + '</span>' +
      '<div class="acoes"><button class="btn peq" data-aprovar="' + p.id + '">Aprovar</button><button class="btn contorno peq" data-docs="' + p.id + '">Pedir documentos</button></div></div>').join("") :
      '<p class="muted">Nenhum cadastro esperando aprovação.</p>';
    return '<section class="bloco"><div class="bloco-cab"><h2>Cadastros para aprovar</h2>' + (ps.length ? '<span class="contador">' + ps.length + '</span>' : '') + '</div>' + corpo + '</section>';
  }

  /* ---------- visão geral ---------- */
  function visao() {
    const os = A.estado.ordens;
    const hoje = os.filter(o => minutos(o.criadaEm) < 24 * 60);
    const abertas = os.filter(o => o.status === "aberta");
    const emAt = os.filter(o => o.status === "aceita" || o.status === "andamento");
    const ativos = A.estado.prestadores.filter(p => p.status === "ativo");
    const atr = atrasadas();
    const cob = A.cobertura();

    const alertas = [];
    atr.forEach(o => alertas.push('<div class="alerta"><div><b>' + o.id + ' sem aceite ' + ha(o.criadaEm) + '</b>' + esc(o.titulo) + ' · ' + esc(o.cidade) + '. ' + A.plural(o.recusas.length, "recusa", "recusas") + '.</div><button class="btn contorno peq" data-ordem="' + o.id + '">Ver</button></div>'));
    const zeros = [];
    Object.keys(CATEGORIAS).forEach(c => CIDADES.forEach(cd => { if (!cob[c][cd]) zeros.push(CATEGORIAS[c] + " em " + cd); }));
    if (zeros.length) alertas.push('<div class="alerta perigo"><div><b>' + A.plural(zeros.length, "combinação sem prestador", "combinações sem prestador") + '</b>' + zeros.slice(0, 3).join(", ") + (zeros.length > 3 ? " e mais " + (zeros.length - 3) : "") + '.</div><a class="btn contorno peq" href="#cobertura">Ver cobertura</a></div>');

    return '<div class="kpis">' +
        '<div class="kpi"><span>Pedidos nas últimas 24 h</span><b>' + hoje.length + '</b></div>' +
        '<div class="kpi' + (atr.length ? " atencao" : "") + '"><span>Abertas sem aceite</span><b>' + abertas.length + '</b><small>' + (atr.length ? atr.length + " há mais de " + ATRASO_MIN + " min" : "todas recentes") + '</small></div>' +
        '<div class="kpi"><span>Em atendimento</span><b>' + emAt.length + '</b></div>' +
        '<div class="kpi"><span>Prestadores ativos</span><b>' + ativos.length + '</b><small>' + pendentes().length + ' aguardando aprovação</small></div>' +
      '</div>' +
      (alertas.length ? '<section class="bloco"><h2>Precisa de atenção</h2><div class="alertas">' + alertas.join("") + '</div></section>' : '') +
      '<div class="grade-2">' +
        '<section class="bloco"><div class="bloco-cab"><h2>Ordens recentes</h2><a class="btn contorno peq" href="#ordens">Ver todas</a></div>' +
          '<div class="tab-wrap"><table class="compacta"><thead><tr><th>OS</th><th>Pedido</th><th>Status</th></tr></thead><tbody>' +
          os.slice(0, 6).map(linhaCurta).join("") + '</tbody></table></div></section>' +
        blocoPendentes() +
      '</div>';
  }

  /* ---------- ordens ---------- */
  function ordensFiltradas() {
    const b = ui.busca.trim().toLowerCase();
    return A.estado.ordens.filter(o =>
      (ui.filtro === "todas" || (ui.filtro === "atendimento" ? (o.status === "aceita" || o.status === "andamento") : o.status === ui.filtro)) &&
      (!ui.cidade || o.cidade === ui.cidade) &&
      (!b || (o.id + " " + o.titulo + " " + o.cliente.nome + " " + A.nomePrestador(o.prestadorId)).toLowerCase().includes(b)));
  }
  function ordens() {
    const filtros = [["todas", "Todas"], ["triagem", "Em triagem"], ["aberta", "Abertas"], ["atendimento", "Em atendimento"], ["concluida", "Concluídas"], ["expirada", "Expiradas"]];
    return '<section class="bloco">' +
      '<div class="bloco-cab"><div class="filtros">' + filtros.map(f => '<button aria-pressed="' + (ui.filtro === f[0]) + '" data-filtro="' + f[0] + '">' + f[1] + '</button>').join("") + '</div>' +
      '<div class="filtros"><select class="campo-busca" id="sel-cidade" aria-label="Cidade"><option value="">Todas as cidades</option>' + CIDADES.map(c => '<option' + (ui.cidade === c ? " selected" : "") + '>' + c + '</option>').join("") + '</select>' +
      '<input class="campo-busca" id="busca" type="search" placeholder="Buscar OS, cliente ou prestador" aria-label="Buscar" value="' + esc(ui.busca) + '"></div></div>' +
      '<div id="tab-ordens">' + tabelaOrdens() + '</div></section>';
  }
  const tabelaOrdens = () => tabela(ordensFiltradas().map(linhaOrdem).join(""), "Nenhuma ordem com esses filtros.");

  /* ---------- prestadores ---------- */
  function prestadores() {
    const ps = A.estado.prestadores.filter(p => p.status !== "pendente");
    const linhas = ps.map(p =>
      '<tr><td><div class="nome-cel"><span class="avatar">' + A.iniciais(p.nome) + '</span><div>' + esc(p.empresa || p.nome) + '<small>' + (p.empresa ? esc(p.nome) + " · " : "") + esc(p.tipo) + '</small></div></div></td>' +
      '<td>' + p.cats.map(c => CATEGORIAS[c]).join(", ") + '</td><td>' + p.cidades.map(esc).join(", ") + '</td>' +
      '<td>' + (p.nota ? p.nota.toFixed(1).replace(".", ",") : '<span class="muted">novo</span>') + '</td><td>' + (p.atendimentos || 0) + '</td>' +
      '<td>' + pill(p.status) + '</td>' +
      '<td>' + (p.status === "ativo" ? '<button class="btn contorno peq" data-pausar="' + p.id + '">Pausar</button>' : '<button class="btn contorno peq" data-reativar="' + p.id + '">Reativar</button>') + '</td></tr>').join("");
    return '<div class="grade-2">' +
      '<section class="bloco"><h2>Cadastrados</h2><div class="tab-wrap"><table><thead><tr><th>Prestador</th><th>Categorias</th><th>Cidades</th><th>Nota</th><th>Atend.</th><th>Status</th><th></th></tr></thead><tbody>' + linhas + '</tbody></table></div></section>' +
      blocoPendentes() + '</div>';
  }

  /* ---------- cobertura ---------- */
  function cobertura() {
    const cob = A.cobertura();
    const classe = v => v === 0 ? "zero" : v === 1 ? "pouco" : "bom";
    const linhas = Object.keys(CATEGORIAS).map(c => '<tr><td>' + CATEGORIAS[c] + '</td>' + CIDADES.map(cd => '<td class="n ' + classe(cob[c][cd]) + '">' + cob[c][cd] + '</td>').join("") + '</tr>').join("");
    const porCidade = CIDADES.map(cd => {
      const n = A.estado.ordens.filter(o => o.cidade === cd && minutos(o.criadaEm) < 24 * 60).length;
      return '<tr><td>' + cd + '</td><td class="n">' + n + '</td></tr>';
    }).join("");
    return '<section class="bloco"><div class="bloco-cab"><h2>Prestadores ativos por categoria</h2><span class="legenda"><b style="color:var(--danger)">0</b> sem cobertura · <b style="color:var(--warn)">1</b> frágil (uma recusa e a ordem fica sem ninguém)</span></div>' +
      '<div class="tab-wrap"><table class="cob compacta"><thead><tr><th>Categoria</th>' + CIDADES.map(c => '<th>' + c + '</th>').join("") + '</tr></thead><tbody>' + linhas + '</tbody></table></div>' +
      '<p class="legenda">Aprovar um cadastro em Prestadores atualiza esta tabela na hora.</p></section>' +
      '<section class="bloco"><h2>Pedidos nas últimas 24 h por cidade</h2><div class="tab-wrap"><table class="cob compacta"><thead><tr><th>Cidade</th><th>Pedidos</th></tr></thead><tbody>' + porCidade + '</tbody></table></div></section>';
  }

  /* ---------- gaveta de detalhe ---------- */
  function gaveta() {
    const g = $("#gaveta"), v = $("#veu");
    const o = ui.gaveta && A.ordem(ui.gaveta);
    if (!o) { g.hidden = true; v.hidden = true; return; }
    const acoes = [];
    if (o.status === "aberta") acoes.push('<button class="btn perigo peq" data-cancelar="' + o.id + '">Cancelar ordem</button>');
    if (o.status === "expirada" || o.status === "cancelada") acoes.push('<button class="btn peq" data-reabrir="' + o.id + '">Reabrir e reenviar</button>');
    const hist = o.historico.slice().sort((a, b) => a.em.localeCompare(b.em));
    g.innerHTML =
      '<div class="gaveta-cab"><div><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="mono muted">' + o.id + '</span>' + pill(o.status) + '<span class="chip">' + CATEGORIAS[o.cat] + '</span></div>' +
      '<h2>' + esc(o.titulo) + '</h2></div><button class="fechar" id="btn-fechar" aria-label="Fechar">×</button></div>' +
      '<div class="gaveta-corpo">' +
        (o.desc ? '<p>' + esc(o.desc) + '</p>' : '') +
        '<dl class="dados">' +
          '<dt>Cliente</dt><dd>' + esc(o.cliente.nome) + ' · <span class="mono">' + esc(o.cliente.fone) + '</span></dd>' +
          '<dt>Endereço</dt><dd>' + esc(o.cliente.end) + '</dd>' +
          '<dt>Equipamento</dt><dd>' + esc(o.equip || "—") + '</dd>' +
          '<dt>Quando</dt><dd>' + esc(o.quando || "—") + '</dd>' +
          '<dt>Prestador</dt><dd>' + situacao(o) + '</dd>' +
        '</dl>' +
        (o.recusas.length ? '<div><span class="rotulo">Recusas</span><dl class="dados" style="margin-top:8px">' + o.recusas.map(r => '<dt>' + esc(A.nomePrestador(r.prestadorId)) + '</dt><dd>' + esc(r.motivo) + '</dd>').join("") + '</dl></div>' : '') +
        '<div><span class="rotulo">Histórico</span><ol class="linha-tempo" style="margin-top:10px">' + hist.map(h => '<li><span class="h">' + hora(h.em) + '</span><span class="p"></span><span>' + esc(h.texto) + '</span></li>').join("") + '</ol></div>' +
      '</div>' +
      (acoes.length ? '<div class="gaveta-pe">' + acoes.join("") + '</div>' : '');
    g.hidden = false; v.hidden = false;
    $("#btn-fechar").onclick = fecharGaveta;
    g.querySelectorAll("[data-cancelar]").forEach(b => b.onclick = () => { A.acoes.cancelar(b.dataset.cancelar); A.toast(b.dataset.cancelar + " cancelada. Os prestadores deixam de vê-la."); });
    g.querySelectorAll("[data-reabrir]").forEach(b => b.onclick = () => { A.acoes.reabrir(b.dataset.reabrir); const x = A.ordem(b.dataset.reabrir); A.toast(x.avisados.length ? x.id + " reaberta e enviada a " + A.plural(x.avisados.length, "prestador", "prestadores") + "." : x.id + " reaberta, mas não há prestador ativo para " + CATEGORIAS[x.cat] + " em " + x.cidade + ". Veja a cobertura."); });
  }
  function fecharGaveta() { ui.gaveta = null; gaveta(); }

  /* ---------- render ---------- */
  function render() {
    const r = rota();
    $("#titulo").textContent = ROTAS[r].titulo;
    $("#subtitulo").textContent = ROTAS[r].sub;
    document.title = "Agora · " + ROTAS[r].titulo;
    document.querySelectorAll("[data-rota]").forEach(a => { if (a.dataset.rota === r) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    const nAbertas = A.estado.ordens.filter(o => o.status === "aberta").length;
    $("#cont-ordens").textContent = nAbertas || "";
    $("#cont-pend").textContent = pendentes().length || "";

    const ativo = document.activeElement && document.activeElement.id;
    $("#conteudo").innerHTML = { visao, ordens, prestadores, cobertura }[r]();
    if (ativo === "busca") { const b = $("#busca"); b.focus(); b.setSelectionRange(b.value.length, b.value.length); }
    ligar();
    gaveta();
  }

  function ligarLinhas(raiz) {
    raiz.querySelectorAll("[data-ordem]").forEach(el => {
      const abrir = () => { ui.gaveta = el.dataset.ordem; gaveta(); };
      el.onclick = abrir;
      if (el.tagName === "TR") el.onkeydown = e => { if (e.key === "Enter") abrir(); };
    });
  }

  function ligar() {
    const c = $("#conteudo");
    ligarLinhas(c);
    c.querySelectorAll("[data-filtro]").forEach(b => b.onclick = () => { ui.filtro = b.dataset.filtro; render(); });
    const busca = $("#busca");
    if (busca) busca.oninput = () => { ui.busca = busca.value; $("#tab-ordens").innerHTML = tabelaOrdens(); ligarLinhas($("#tab-ordens")); };
    const sel = $("#sel-cidade");
    if (sel) sel.onchange = () => { ui.cidade = sel.value; render(); };
    c.querySelectorAll("[data-aprovar]").forEach(b => b.onclick = () => {
      const p = A.prestador(b.dataset.aprovar);
      A.acoes.aprovar(p.id);
      A.toast(p.nome + " aprovado. Já recebe ordens de " + p.cats.map(x => CATEGORIAS[x]).join(" e ") + " em " + p.cidades.join(" e ") + ".");
    });
    c.querySelectorAll("[data-docs]").forEach(b => b.onclick = () => {
      const p = A.prestador(b.dataset.docs);
      A.toast("Pedimos a " + p.nome + " o comprovante de CNPJ e um documento com foto.");
    });
    c.querySelectorAll("[data-pausar]").forEach(b => b.onclick = () => { A.acoes.pausar(b.dataset.pausar); A.toast("Prestador pausado: não recebe ordens novas."); });
    c.querySelectorAll("[data-reativar]").forEach(b => b.onclick = () => { A.acoes.reativar(b.dataset.reativar); A.toast("Prestador reativado."); });
  }

  /* ---------- início ---------- */
  A.carregar();
  let conhecidas = new Set(A.estado.ordens.map(o => o.id + ":" + o.status));
  A.aoMudar(() => {
    // Destaca as linhas que mudaram (útil com o app do prestador aberto em outra aba).
    const agora = new Set(A.estado.ordens.map(o => o.id + ":" + o.status));
    A.estado.ordens.forEach(o => { if (!conhecidas.has(o.id + ":" + o.status)) ui.realce.add(o.id); });
    conhecidas = agora;
    render();
    setTimeout(() => ui.realce.clear(), 2500);
  });
  window.addEventListener("hashchange", () => { ui.gaveta = null; render(); });
  $("#veu").onclick = fecharGaveta;
  document.addEventListener("keydown", e => { if (e.key === "Escape" && ui.gaveta) fecharGaveta(); });
  $("#btn-simular").onclick = () => {
    const id = A.acoes.simularPedido();
    A.toast(id + " em triagem: a IA está conversando com o cliente.");
  };
  $("#btn-reset").onclick = () => { ui.gaveta = null; A.acoes.reiniciar(); A.toast("Demo reiniciada."); };

  setInterval(render, 60000);
  render();
})();
