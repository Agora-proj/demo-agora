/* App do prestador — telas: Ordens (lista, detalhe, recusa, aceita, perdida), Minhas e Perfil. */
(function () {
  "use strict";
  const A = window.Agora;
  const { esc, ha, CATEGORIAS } = A;
  const $ = s => document.querySelector(s);

  const ic = {
    seta: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    pino: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0113 0C18.5 14.8 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.2"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    relogio: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    caixa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 2h6l1-2h5"/></svg>'
  };
  const MOTIVOS = ["Fora da minha área", "Sem agenda", "Não faço esse serviço", "Outro motivo"];

  const ui = { secao: "ordens", tela: "lista", sel: null, motivo: null, vistas: new Set(), novas: new Set() };

  const eu = () => A.prestador(A.EU);
  function visiveis() {
    const p = eu();
    if (!p.disponivel) return [];
    return A.estado.ordens.filter(o => o.status === "aberta" && A.atende(p, o) && !o.recusas.some(r => r.prestadorId === p.id))
      .sort((a, b) => b.criadaEm.localeCompare(a.criadaEm));
  }
  const minhas = () => A.estado.ordens.filter(o => o.prestadorId === A.EU);

  /* ---------- telas ---------- */
  function cartao(o) {
    const nova = ui.novas.has(o.id);
    return '<button class="ordem' + (nova ? " nova" : "") + '" data-abrir="' + o.id + '">' +
      '<div class="topo"><span class="chip">' + CATEGORIAS[o.cat] + '</span>' +
      (nova ? '<span class="chip novo">Nova</span>' : o.urgente ? '<span class="chip urg">Hoje</span>' : '<span class="mono muted">' + o.id + '</span>') + '</div>' +
      '<b>' + esc(o.titulo) + '</b>' +
      '<div class="meta"><span>' + ic.pino + ' ' + esc(o.cidade) + ' · ' + esc(o.bairro) + '</span><span>' + ha(o.criadaEm) + '</span></div></button>';
  }

  function cabecalho(titulo, extra) {
    const p = eu();
    return '<div class="cab"><div class="linha"><div><small>' + esc(p.empresa) + '</small><h2>' + titulo + '</h2></div>' +
      '<button class="disp' + (p.disponivel ? "" : " off") + '" id="btn-disp" aria-pressed="' + p.disponivel + '">' + (p.disponivel ? "Disponível" : "Pausado") + '</button></div>' + (extra || "") + '</div>';
  }

  function telaLista() {
    const p = eu();
    const lista = visiveis();
    let corpo;
    if (!p.disponivel) corpo = '<div class="vazio">' + ic.relogio + '<p>Você está pausado e não recebe ordens novas.</p><button class="btn amarelo" id="btn-voltar-disp">Ficar disponível</button></div>';
    else if (!lista.length) corpo = '<div class="vazio">' + ic.caixa + '<p>Nenhuma ordem aberta para Ar-condicionado e Elétrica em Xanxerê e Xaxim agora.</p><p>Quando chegar uma, você recebe uma notificação.</p></div>';
    else corpo = lista.map(cartao).join("");
    return cabecalho("Olá, " + esc(p.nome.split(" ")[0])) + '<div class="corpo">' + corpo + '</div>';
  }

  function telaDetalhe() {
    const o = A.ordem(ui.sel);
    return '<div class="corpo"><div class="det">' +
      '<button class="voltar" data-ir="lista">' + ic.seta + ' Ordens</button>' +
      '<div style="display:flex;gap:8px;align-items:center"><span class="chip">' + CATEGORIAS[o.cat] + '</span>' + (o.urgente ? '<span class="chip urg">Hoje</span>' : '') + '<span class="mono muted">' + o.id + '</span></div>' +
      '<h3>' + esc(o.titulo) + '</h3>' +
      '<p>' + (esc(o.desc) || '<span class="muted">Sem descrição.</span>') + '</p>' +
      '<div class="lista">' +
        '<div><span>Local</span><b>' + esc(o.cidade) + ' · ' + esc(o.bairro) + '</b></div>' +
        '<div><span>Equipamento</span><b>' + esc(o.equip || "—") + '</b></div>' +
        '<div><span>Quando</span><b>' + esc(o.quando || "—") + '</b></div>' +
        '<div><span>Aberta</span><b>' + ha(o.criadaEm) + '</b></div>' +
        '<div><span>Enviada para</span><b>' + A.plural(o.avisados.length, "prestador", "prestadores") + '</b></div>' +
      '</div>' +
      '<p class="aviso">Endereço completo e telefone do cliente aparecem depois do aceite. Quem aceitar primeiro fica com a ordem.</p>' +
      '</div></div>' +
      '<div class="pe"><button class="btn suave" data-ir="recusa">Recusar</button><button class="btn amarelo" id="btn-aceitar">Aceitar ordem</button></div>';
  }

  function telaRecusa() {
    return '<div class="corpo"><div class="det">' +
      '<button class="voltar" data-ir="detalhe">' + ic.seta + ' Voltar</button>' +
      '<h3>Por que você vai recusar?</h3>' +
      '<p class="muted">Isso ajuda a mandar ordens mais certas para você. A <span class="mono">' + ui.sel + '</span> continua aberta para os outros prestadores.</p>' +
      '<div class="motivos">' + MOTIVOS.map(m => '<button aria-pressed="' + (ui.motivo === m) + '" data-motivo="' + m + '">' + m + '</button>').join("") + '</div>' +
      '</div></div>' +
      '<div class="pe um"><button class="btn" id="btn-recusar" ' + (ui.motivo ? "" : "disabled") + '>Confirmar recusa</button></div>';
  }

  function telaAceita() {
    const o = A.ordem(ui.sel);
    return '<div class="corpo"><div class="resultado">' +
      '<div class="selo ok">' + ic.check + '</div>' +
      '<h3>A ' + o.id + ' é sua</h3>' +
      '<p class="muted">Mandamos uma mensagem no WhatsApp do cliente com o seu nome e contato.</p>' +
      '<div class="cliente"><span class="rotulo">Cliente</span><b>' + esc(o.cliente.nome) + '</b><span class="mono">' + esc(o.cliente.fone) + '</span><span class="muted">' + esc(o.cliente.end) + '</span></div>' +
      '</div></div>' +
      '<div class="pe dois"><button class="btn suave" data-secao-ir="minhas">Minhas ordens</button><button class="btn amarelo" data-chamar>Chamar cliente</button></div>';
  }

  function telaPerdida() {
    const o = A.ordem(ui.sel);
    return '<div class="corpo"><div class="resultado">' +
      '<div class="selo perdeu">' + ic.relogio + '</div>' +
      '<h3>Outro prestador aceitou antes</h3>' +
      '<p class="muted">A <span class="mono">' + o.id + '</span> foi aceita segundos antes de você. As ordens ficam com quem aceita primeiro, então vale responder rápido às notificações.</p>' +
      '</div></div>' +
      '<div class="pe um"><button class="btn" data-ir="lista">Ver outras ordens</button></div>';
  }

  function telaMinhas() {
    const ms = minhas();
    const ativas = ms.filter(o => o.status === "aceita" || o.status === "andamento");
    const feitas = ms.filter(o => o.status === "concluida");
    const item = o => {
      let passo = "";
      if (o.status === "aceita") passo = '<div class="passo"><button class="btn suave peq" data-chamar>Chamar cliente</button><button class="btn amarelo peq" data-iniciar="' + o.id + '">Iniciar atendimento</button></div>';
      if (o.status === "andamento") passo = '<div class="passo"><button class="btn amarelo peq" data-concluir="' + o.id + '">Concluir atendimento</button></div>';
      return '<div class="ordem"><div class="topo"><span class="chip">' + CATEGORIAS[o.cat] + '</span><span class="pill st-' + o.status + '">' + A.STATUS[o.status] + '</span></div>' +
        '<b>' + esc(o.titulo) + '</b>' +
        '<div class="meta"><span>' + esc(o.cliente.nome) + ' · <span class="mono">' + esc(o.cliente.fone) + '</span></span></div>' +
        '<div class="meta"><span>' + ic.pino + ' ' + esc(o.cliente.end) + '</span></div>' + passo + '</div>';
    };
    let corpo = "";
    corpo += '<p class="secao-tit">Em aberto (' + ativas.length + ')</p>' + (ativas.length ? ativas.map(item).join("") : '<p class="muted" style="font-size:13.5px">Nenhum atendimento em aberto.</p>');
    if (feitas.length) corpo += '<p class="secao-tit">Concluídas</p>' + feitas.map(item).join("");
    return cabecalho("Minhas ordens") + '<div class="corpo">' + corpo + '</div>';
  }

  function telaPerfil() {
    const p = eu();
    const tags = xs => '<div class="tags">' + xs.map(x => '<span class="chip">' + esc(x) + '</span>').join("") + '</div>';
    return cabecalho("Perfil") + '<div class="corpo">' +
      '<div class="perfil-top"><span class="avatar">' + A.iniciais(p.nome) + '</span><div><b>' + esc(p.nome) + '</b><div class="muted" style="font-size:13px">' + esc(p.empresa) + ' · ' + esc(p.tipo) + '</div><div class="mono muted">' + esc(p.doc) + '</div></div></div>' +
      '<div class="numeros"><div><b>' + p.nota.toFixed(1).replace(".", ",") + '</b><span>avaliação</span></div><div><b>' + p.atendimentos + '</b><span>atendimentos</span></div><div><b>' + esc(p.desde) + '</b><span>na Agora</span></div></div>' +
      '<p class="secao-tit">Categorias</p>' + tags(p.cats.map(c => CATEGORIAS[c])) +
      '<p class="secao-tit">Cidades atendidas</p>' + tags(p.cidades) +
      '<p class="secao-tit">Documentos</p><div class="lista"><div><span>Comprovante de CNPJ</span><b style="color:var(--ok)">Aprovado</b></div><div><span>Documento com foto</span><b style="color:var(--ok)">Aprovado</b></div></div>' +
      '<p class="aviso">Para mudar categorias ou cidades, fale com a operação da Agora. Elas definem quais ordens você recebe.</p>' +
      '</div>';
  }

  /* ---------- render ---------- */
  function render() {
    const telas = { lista: telaLista, detalhe: telaDetalhe, recusa: telaRecusa, aceita: telaAceita, perdida: telaPerdida };
    // Se a ordem aberta no detalhe deixou de estar disponível (outra aba aceitou/cancelou), volta à lista.
    if (!ui.agindo && (ui.tela === "detalhe" || ui.tela === "recusa") && !visiveis().some(o => o.id === ui.sel)) {
      const o = A.ordem(ui.sel);
      if (o) A.toast(o.id + " não está mais disponível.");
      ui.tela = "lista";
    }
    let html;
    if (ui.secao === "ordens") html = telas[ui.tela]();
    else if (ui.secao === "minhas") html = telaMinhas();
    else html = telaPerfil();
    $("#tela").innerHTML = html;

    document.querySelectorAll("#abas [data-secao]").forEach(b => {
      if (b.dataset.secao === ui.secao) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
    $("#bolinha").hidden = !(ui.novas.size && ui.secao !== "ordens");
    ligar();
  }

  function ligar() {
    const t = $("#tela");
    t.querySelectorAll("[data-abrir]").forEach(b => b.onclick = () => { ui.sel = b.dataset.abrir; ui.novas.delete(ui.sel); ui.tela = "detalhe"; render(); });
    t.querySelectorAll("[data-ir]").forEach(b => b.onclick = () => { ui.tela = b.dataset.ir; ui.motivo = null; render(); });
    t.querySelectorAll("[data-secao-ir]").forEach(b => b.onclick = () => irSecao(b.dataset.secaoIr));
    t.querySelectorAll("[data-motivo]").forEach(b => b.onclick = () => { ui.motivo = b.dataset.motivo; render(); });
    t.querySelectorAll("[data-chamar]").forEach(b => b.onclick = () => A.toast("Na versão real, este botão abre a conversa com o cliente no WhatsApp."));
    t.querySelectorAll("[data-iniciar]").forEach(b => b.onclick = () => { A.acoes.iniciar(b.dataset.iniciar); A.toast("Atendimento iniciado."); });
    t.querySelectorAll("[data-concluir]").forEach(b => b.onclick = () => { A.acoes.concluir(b.dataset.concluir); A.toast("Atendimento concluído. O cliente vai receber o pedido de avaliação."); });

    const disp = $("#btn-disp");
    if (disp) disp.onclick = () => { const v = !eu().disponivel; A.acoes.disponibilidade(A.EU, v); A.toast(v ? "Você voltou a receber ordens." : "Pausado: você não recebe ordens novas."); };
    const vd = $("#btn-voltar-disp"); if (vd) vd.onclick = () => A.acoes.disponibilidade(A.EU, true);

    const ac = $("#btn-aceitar");
    if (ac) ac.onclick = () => {
      ui.agindo = true;
      const r = A.acoes.aceitar(ui.sel, A.EU);
      ui.agindo = false;
      ui.tela = r === "ok" ? "aceita" : "perdida";
      render();
      if (r === "ok") A.toast("Aceita. O cliente recebeu seu contato no WhatsApp.");
    };
    const rc = $("#btn-recusar");
    if (rc) rc.onclick = () => {
      const o = A.ordem(ui.sel);
      ui.agindo = true;
      A.acoes.recusar(ui.sel, A.EU, ui.motivo);
      ui.agindo = false;
      ui.tela = "lista"; ui.motivo = null; render();
      A.toast(o.id + " recusada. Ela continua aberta para os outros prestadores.");
    };
  }

  function irSecao(s) { ui.secao = s; ui.tela = "lista"; ui.motivo = null; if (s === "ordens") ui.novas.clear(); render(); }

  /* Notificação quando chega ordem nova para mim. */
  function conferirNovas(avisar) {
    visiveis().forEach(o => {
      if (ui.vistas.has(o.id)) return;
      ui.vistas.add(o.id);
      if (!avisar) return;
      ui.novas.add(o.id);
      const b = $("#banner");
      b.innerHTML = '<small>Agora · nova ordem</small><b>' + CATEGORIAS[o.cat] + ' em ' + esc(o.cidade) + '</b><span>' + esc(o.titulo) + '</span>';
      b.hidden = false;
      b.onclick = () => { b.hidden = true; ui.secao = "ordens"; ui.sel = o.id; ui.novas.delete(o.id); ui.tela = "detalhe"; render(); };
      clearTimeout(b._t); b._t = setTimeout(() => { b.hidden = true; }, 5000);
    });
  }

  function relogio() { $("#relogio").textContent = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }); }

  /* ---------- início ---------- */
  A.carregar();
  conferirNovas(false);
  A.aoMudar(() => { conferirNovas(true); render(); });

  document.querySelectorAll("#abas [data-secao]").forEach(b => b.onclick = () => irSecao(b.dataset.secao));
  $("#btn-simular").onclick = () => {
    if (!eu().disponivel) A.acoes.disponibilidade(A.EU, true);
    A.acoes.simularPedido({ paraPrestador: A.EU });
    A.toast("Um cliente está falando com a IA no WhatsApp. A ordem chega em instantes.");
  };
  $("#btn-reset").onclick = () => {
    A.acoes.reiniciar();
    Object.assign(ui, { secao: "ordens", tela: "lista", sel: null, motivo: null });
    ui.novas.clear(); ui.vistas.clear(); conferirNovas(false); render();
    A.toast("Demo reiniciada.");
  };

  relogio(); setInterval(relogio, 30000);
  setInterval(render, 60000); // atualiza os "há X min"
  render();
})();
