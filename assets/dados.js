/*
 * Agora — dados fictícios e "banco" da demo.
 *
 * O estado fica no localStorage do navegador e é compartilhado entre o app do
 * prestador e o painel: abra os dois em abas lado a lado e o que acontece em um
 * aparece no outro (evento "storage"). Nada sai do navegador.
 * Todos os nomes, telefones e CNPJs são fictícios.
 */
(function () {
  "use strict";

  const CHAVE = "agora-demo-v2";

  const CATEGORIAS = { ar: "Ar-condicionado", ele: "Elétrica", est: "Estrutura", hid: "Hidráulica", pin: "Pintura", mar: "Marcenaria" };
  const CIDADES = ["Xanxerê", "Xaxim", "Ponte Serrada", "Chapecó"];
  const STATUS = {
    triagem: "Em triagem", aberta: "Aberta", aceita: "Aceita", andamento: "Em atendimento",
    concluida: "Concluída", expirada: "Expirada", cancelada: "Cancelada"
  };
  const STATUS_PRESTADOR = { ativo: "Ativo", pendente: "Aguardando aprovação", pausado: "Pausado" };

  /* O prestador "logado" no app da demo. */
  const EU = "pr-01";

  const min = m => new Date(Date.now() - m * 60000).toISOString();

  function semente() {
    const prestadores = [
      { id: "pr-01", nome: "Carlos Menegatti", empresa: "Frio Oeste Climatização", tipo: "Empresa", doc: "CNPJ 38.•••.•••/0001-27", fone: "(49) 99912-3408", cats: ["ar", "ele"], cidades: ["Xanxerê", "Xaxim"], status: "ativo", nota: 4.8, atendimentos: 37, desde: "mar/2026", disponivel: true },
      { id: "pr-02", nome: "Clima Xanxerê Refrigeração", tipo: "Empresa", doc: "CNPJ 21.•••.•••/0001-63", fone: "(49) 99803-1120", cats: ["ar"], cidades: ["Xanxerê"], status: "ativo", nota: 4.6, atendimentos: 52, desde: "jan/2026" },
      { id: "pr-03", nome: "Rafael Zanella", tipo: "MEI", doc: "CNPJ 44.•••.•••/0001-10", fone: "(49) 99145-8821", cats: ["ele"], cidades: ["Ponte Serrada", "Xanxerê"], status: "ativo", nota: 4.9, atendimentos: 18, desde: "jun/2026" },
      { id: "pr-04", nome: "Climatiza Chapecó", tipo: "Empresa", doc: "CNPJ 12.•••.•••/0001-44", fone: "(49) 99320-6677", cats: ["ar", "hid"], cidades: ["Chapecó"], status: "ativo", nota: 4.7, atendimentos: 64, desde: "dez/2025" },
      { id: "pr-05", nome: "Construtora Lavratti", tipo: "Empresa", doc: "CNPJ 09.•••.•••/0001-81", fone: "(49) 99701-4455", cats: ["est"], cidades: ["Chapecó", "Xaxim", "Xanxerê"], status: "ativo", nota: 4.5, atendimentos: 22, desde: "fev/2026" },
      { id: "pr-06", nome: "Eletro Xaxim", tipo: "Empresa", doc: "CNPJ 27.•••.•••/0001-35", fone: "(49) 99266-0918", cats: ["ele"], cidades: ["Xaxim", "Chapecó"], status: "ativo", nota: 4.4, atendimentos: 29, desde: "abr/2026" },
      { id: "pr-07", nome: "Hidro Oeste", tipo: "MEI", doc: "CNPJ 50.•••.•••/0001-02", fone: "(49) 99058-3312", cats: ["hid"], cidades: ["Xanxerê", "Xaxim"], status: "pausado", nota: 4.2, atendimentos: 9, desde: "ago/2026" },
      { id: "pr-08", nome: "Luan Bortolini", tipo: "MEI", doc: "CNPJ 52.•••.•••/0001-08", fone: "(49) 99411-7702", cats: ["ele"], cidades: ["Ponte Serrada"], status: "pendente", enviadoEm: min(180) },
      { id: "pr-09", nome: "Zanella Reparos", tipo: "MEI", doc: "CNPJ 47.•••.•••/0001-52", fone: "(49) 99830-2245", cats: ["est"], cidades: ["Xaxim", "Ponte Serrada"], status: "pendente", enviadoEm: min(420) },
      { id: "pr-10", nome: "Gelo Sul Climatização Ltda", tipo: "Empresa", doc: "CNPJ 31.•••.•••/0001-90", fone: "(49) 99677-1903", cats: ["ar"], cidades: ["Chapecó", "Ponte Serrada"], status: "pendente", enviadoEm: min(1500) },
      { id: "pr-11", nome: "Cores do Oeste Pinturas", tipo: "MEI", doc: "CNPJ 49.•••.•••/0001-73", fone: "(49) 99234-5518", cats: ["pin"], cidades: ["Xanxerê", "Chapecó"], status: "ativo", nota: 4.8, atendimentos: 15, desde: "jul/2026" },
      { id: "pr-12", nome: "Marcenaria Dal Pozzo", tipo: "Empresa", doc: "CNPJ 18.•••.•••/0001-56", fone: "(49) 99367-4021", cats: ["mar"], cidades: ["Xaxim", "Xanxerê", "Chapecó"], status: "ativo", nota: 4.9, atendimentos: 41, desde: "nov/2025" }
    ];

    const o = (id, dados) => Object.assign({ id, recusas: [], avisados: [], prestadorId: null, historico: [] }, dados);
    const ordens = [
      o("OS-0142", { cat: "ele", cidade: "Xaxim", bairro: "Vila Nova", titulo: "Disjuntor desarmando toda hora", desc: "O disjuntor geral desarma quando liga o chuveiro e o micro-ondas juntos. Casa de 2 quartos, padrão 220 V.", equip: "Quadro de 8 disjuntores · 220 V", quando: "Até amanhã", status: "aberta", criadaEm: min(29), avisados: ["pr-01", "pr-06"], cliente: { nome: "Joel P.", fone: "(49) 99127-5530", end: "Rua Ipê, 88 · Vila Nova, Xaxim" } }),
      o("OS-0141", { cat: "ar", cidade: "Xanxerê", bairro: "Bortolon", titulo: "Instalação de split 9.000 BTUs", desc: "Aparelho novo, ainda na caixa. Apartamento no 3º andar; a condensadora vai na sacada.", equip: "Split hi-wall 9.000 BTUs", quando: "Esta semana", status: "aberta", criadaEm: min(44), avisados: ["pr-01", "pr-02"], corrida: "pr-02", cliente: { nome: "Paula R.", fone: "(49) 98877-0042", end: "Rua Victor Konder, 310, ap. 302 · Bortolon, Xanxerê" } }),
      o("OS-0140", { cat: "ar", cidade: "Xanxerê", bairro: "Centro", titulo: "Ar-condicionado não gela e pinga água", desc: "Split de 12.000 BTUs liga, mas só sai vento. Começou a pingar água dentro do quarto.", equip: "Split 12.000 BTUs", quando: "Hoje", urgente: true, status: "aberta", criadaEm: min(6), avisados: ["pr-01", "pr-02"], cliente: { nome: "Mariana S.", fone: "(49) 98804-1177", end: "Rua das Palmeiras, 412 · Centro, Xanxerê" } }),
      o("OS-0139", { cat: "est", cidade: "Chapecó", bairro: "Efapi", titulo: "Rachadura na parede da garagem", desc: "Rachadura diagonal de uns 2 metros, apareceu depois das chuvas.", equip: "Alvenaria", quando: "Próxima semana", status: "aberta", criadaEm: min(70), avisados: ["pr-05"], recusas: [{ prestadorId: "pr-05", motivo: "Sem agenda", em: min(50) }], cliente: { nome: "Sérgio T.", fone: "(49) 99211-4560", end: "Rua Uruguai, 1200 · Efapi, Chapecó" } }),
      o("OS-0138", { cat: "ar", cidade: "Chapecó", bairro: "Passo dos Fortes", titulo: "Limpeza de 3 splits", desc: "Limpeza preventiva em 3 aparelhos de um escritório.", equip: "3 splits 12.000 BTUs", quando: "Esta semana", status: "aceita", criadaEm: min(160), avisados: ["pr-04"], prestadorId: "pr-04", cliente: { nome: "Contábil Oeste", fone: "(49) 3322-1188", end: "Av. Fernando Machado, 455 · Passo dos Fortes, Chapecó" } }),
      o("OS-0137", { cat: "ele", cidade: "Xanxerê", bairro: "Centro", titulo: "Instalar chuveiro novo", desc: "Chuveiro 7.500 W, precisa trocar a fiação.", equip: "Chuveiro 7.500 W · 220 V", quando: "Hoje", status: "andamento", criadaEm: min(210), avisados: ["pr-01", "pr-03"], prestadorId: "pr-01", cliente: { nome: "Ana Paula F.", fone: "(49) 99934-2201", end: "Rua Rui Barbosa, 77 · Centro, Xanxerê" } }),
      o("OS-0136", { cat: "ele", cidade: "Ponte Serrada", bairro: "Centro", titulo: "Troca de tomadas e interruptores", desc: "", equip: "12 pontos", quando: "Ontem", status: "concluida", criadaEm: min(1400), avisados: ["pr-03"], prestadorId: "pr-03", cliente: { nome: "Irene M.", fone: "(49) 99102-8890", end: "Rua XV de Novembro, 140 · Centro, Ponte Serrada" } }),
      o("OS-0133", { cat: "mar", cidade: "Xaxim", bairro: "Centro", titulo: "Porta do guarda-roupa caída", desc: "A dobradiça soltou e a porta ficou torta. Guarda-roupa de MDF com 6 portas.", equip: "Guarda-roupa de MDF", quando: "Ontem", status: "concluida", criadaEm: min(3100), avisados: ["pr-12"], prestadorId: "pr-12", cliente: { nome: "Rosane T.", fone: "(49) 99145-3378", end: "Rua Rui Barbosa, 501 · Centro, Xaxim" } }),
      o("OS-0134", { cat: "pin", cidade: "Chapecó", bairro: "Jardim Itália", titulo: "Pintura de sala e cozinha", desc: "Paredes com mofo perto da janela; precisa tratar antes de pintar.", equip: "Cerca de 60 m² de parede", quando: "Ontem", status: "concluida", criadaEm: min(2900), avisados: ["pr-11"], prestadorId: "pr-11", cliente: { nome: "Juliana M.", fone: "(49) 99188-2045", end: "Rua Guaporé, 615 · Jardim Itália, Chapecó" } }),
      o("OS-0135", { cat: "hid", cidade: "Xaxim", bairro: "Industrial", titulo: "Vazamento no banheiro do galpão", desc: "", equip: "Encanamento PVC", quando: "Ontem", status: "expirada", criadaEm: min(1600), avisados: [], cliente: { nome: "Metalúrgica Xaxim", fone: "(49) 3353-0090", end: "Rod. SC-480, km 3 · Industrial, Xaxim" } })
    ];
    ordens.forEach(x => {
      x.historico.push({ em: x.criadaEm, texto: "Cliente chamou no WhatsApp; IA fez a triagem" });
      if (x.status !== "expirada") x.historico.push({ em: x.criadaEm, texto: "Ordem aberta e enviada a " + plural(x.avisados.length, "prestador", "prestadores") });
      x.recusas.forEach(r => x.historico.push({ em: r.em, texto: nomeDe(prestadores, r.prestadorId) + " recusou (" + r.motivo + ")" }));
      if (x.prestadorId) x.historico.push({ em: x.criadaEm, texto: nomeDe(prestadores, x.prestadorId) + " aceitou; cliente recebeu o contato" });
      if (x.status === "andamento") x.historico.push({ em: min(30), texto: "Atendimento iniciado" });
      if (x.status === "concluida") x.historico.push({ em: min(1200), texto: "Atendimento concluído" });
      if (x.status === "expirada") x.historico.push({ em: min(160), texto: "Expirou sem prestador disponível na região" });
    });

    return { proximaOS: 143, modelo: 0, prestadores, ordens };
  }

  /* Pedidos que a "IA" gera quando alguém clica em Simular pedido. */
  const MODELOS = [
    { cat: "ar", cidade: "Xaxim", bairro: "Centro", titulo: "Split fazendo barulho alto", desc: "Barulho forte na condensadora quando liga, parece peça solta.", equip: "Split 18.000 BTUs", quando: "Hoje", urgente: true, cliente: { nome: "Roberto C.", fone: "(49) 99820-3317", end: "Rua Anita Garibaldi, 52 · Centro, Xaxim" } },
    { cat: "ele", cidade: "Xanxerê", bairro: "Matinho", titulo: "Tomada da cozinha sem energia", desc: "Duas tomadas da cozinha pararam de funcionar de repente.", equip: "Tomadas 220 V", quando: "Até amanhã", cliente: { nome: "Cláudia B.", fone: "(49) 99701-6634", end: "Rua Ernesto Bertaso, 980 · Matinho, Xanxerê" } },
    { cat: "est", cidade: "Ponte Serrada", bairro: "São Cristóvão", titulo: "Muro caindo depois da chuva", desc: "Parte do muro de divisa cedeu, uns 3 metros.", equip: "Muro de bloco", quando: "Esta semana", cliente: { nome: "Nelson K.", fone: "(49) 99550-1278", end: "Rua São Cristóvão, 300 · Ponte Serrada" } },
    { cat: "ar", cidade: "Xanxerê", bairro: "Tonial", titulo: "Recarga de gás do ar-condicionado", desc: "Ar gelando pouco, última manutenção faz 2 anos.", equip: "Split 9.000 BTUs", quando: "Esta semana", cliente: { nome: "Fernanda L.", fone: "(49) 98833-4710", end: "Rua Tonial, 1440 · Tonial, Xanxerê" } },
    { cat: "pin", cidade: "Xanxerê", bairro: "Centro", titulo: "Pintar fachada da loja", desc: "Fachada de dois andares, tinta descascando. Precisa de andaime.", equip: "Fachada de alvenaria · 2 andares", quando: "Próxima semana", cliente: { nome: "Loja Bella Moda", fone: "(49) 3433-2210", end: "Rua Coronel Passos Maia, 320 · Centro, Xanxerê" } },
    { cat: "mar", cidade: "Chapecó", bairro: "Efapi", titulo: "Armário planejado para cozinha", desc: "Quer orçamento de armário aéreo e balcão para uma cozinha de 3 metros.", equip: "Cozinha de 3 m", quando: "Próxima semana", cliente: { nome: "Diego F.", fone: "(49) 98812-6650", end: "Rua Assis Brasil, 87 · Efapi, Chapecó" } },
    { cat: "hid", cidade: "Chapecó", bairro: "Presidente Médici", titulo: "Caixa d'água transbordando", desc: "A boia não fecha e a água sai pelo ladrão.", equip: "Caixa d'água 1.000 L", quando: "Hoje", urgente: true, cliente: { nome: "Lúcia V.", fone: "(49) 99677-5521", end: "Rua Minas Gerais, 233 · Pres. Médici, Chapecó" } }
  ];

  function plural(n, um, varios) { return n + " " + (n === 1 ? um : varios); }
  function nomeDe(lista, id) { const p = lista.find(x => x.id === id); return p ? (p.empresa || p.nome) : "—"; }

  /* ---------- persistência ---------- */
  let estado = null;
  const ouvintes = [];

  function ler() {
    try { const s = localStorage.getItem(CHAVE); if (s) return JSON.parse(s); } catch (e) { /* sem storage: segue em memória */ }
    return null;
  }
  function gravar() {
    try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (e) { /* idem */ }
    ouvintes.forEach(fn => fn(estado, false));
  }
  function carregar() { estado = ler() || semente(); return estado; }

  window.addEventListener("storage", e => {
    if (e.key !== CHAVE) return;
    estado = ler() || semente();
    ouvintes.forEach(fn => fn(estado, true));
  });

  /* ---------- consultas ---------- */
  const ordem = id => estado.ordens.find(o => o.id === id);
  const prestador = id => estado.prestadores.find(p => p.id === id);
  const nomePrestador = id => nomeDe(estado.prestadores, id);
  const atende = (p, o) => p.status === "ativo" && p.cats.includes(o.cat) && p.cidades.includes(o.cidade);

  function cobertura() {
    const m = {};
    Object.keys(CATEGORIAS).forEach(c => { m[c] = {}; CIDADES.forEach(cd => { m[c][cd] = 0; }); });
    estado.prestadores.filter(p => p.status === "ativo").forEach(p => p.cats.forEach(c => p.cidades.forEach(cd => { if (m[c] && cd in m[c]) m[c][cd]++; })));
    return m;
  }

  /* ---------- ações ---------- */
  const agoraISO = () => new Date().toISOString();
  function registrar(o, texto) { o.historico.push({ em: agoraISO(), texto }); }

  function abrir(o) {
    o.status = "aberta";
    o.avisados = estado.prestadores.filter(p => atende(p, o)).map(p => p.id);
    registrar(o, "Ordem aberta e enviada a " + plural(o.avisados.length, "prestador", "prestadores"));
  }

  const acoes = {
    /* Cria um pedido como se viesse do WhatsApp. Fica em triagem e abre depois de alguns segundos. */
    simularPedido(opcoes) {
      opcoes = opcoes || {};
      let modelo = MODELOS[estado.modelo % MODELOS.length];
      if (opcoes.paraPrestador) {
        const p = prestador(opcoes.paraPrestador);
        const comp = MODELOS.filter(m => p.cats.includes(m.cat) && p.cidades.includes(m.cidade));
        if (comp.length) modelo = comp[estado.modelo % comp.length];
      }
      estado.modelo++;
      const id = "OS-0" + estado.proximaOS++;
      const o = Object.assign(JSON.parse(JSON.stringify(modelo)), { id, status: "triagem", criadaEm: agoraISO(), recusas: [], avisados: [], prestadorId: null, historico: [] });
      registrar(o, "Cliente chamou no WhatsApp; IA iniciou a triagem");
      estado.ordens.unshift(o);
      gravar();
      setTimeout(() => {
        carregar();
        const x = ordem(id);
        if (x && x.status === "triagem") { abrir(x); gravar(); }
      }, opcoes.rapido ? 300 : 2500);
      return id;
    },

    /* Devolve "ok" ou "perdeu" (outro prestador aceitou antes). */
    aceitar(id, prestadorId) {
      const o = ordem(id);
      if (!o || o.status !== "aberta") return "perdeu";
      if (o.corrida && o.corrida !== prestadorId) {
        o.status = "aceita"; o.prestadorId = o.corrida;
        registrar(o, nomePrestador(o.corrida) + " aceitou; cliente recebeu o contato");
        gravar(); return "perdeu";
      }
      o.status = "aceita"; o.prestadorId = prestadorId;
      registrar(o, nomePrestador(prestadorId) + " aceitou; cliente recebeu o contato");
      gravar(); return "ok";
    },

    recusar(id, prestadorId, motivo) {
      const o = ordem(id);
      o.recusas.push({ prestadorId, motivo, em: agoraISO() });
      registrar(o, nomePrestador(prestadorId) + " recusou (" + motivo + ")");
      gravar();
    },

    iniciar(id) { const o = ordem(id); o.status = "andamento"; registrar(o, "Atendimento iniciado"); gravar(); },
    concluir(id) {
      const o = ordem(id); o.status = "concluida"; registrar(o, "Atendimento concluído");
      const p = prestador(o.prestadorId); if (p) p.atendimentos = (p.atendimentos || 0) + 1;
      gravar();
    },
    cancelar(id) { const o = ordem(id); o.status = "cancelada"; registrar(o, "Cancelada pela operação"); gravar(); },
    reabrir(id) { const o = ordem(id); o.recusas = []; o.prestadorId = null; abrir(o); gravar(); },

    aprovar(pid) { const p = prestador(pid); p.status = "ativo"; p.nota = null; p.atendimentos = 0; p.desde = "dez/2026"; gravar(); },
    pausar(pid) { const p = prestador(pid); p.status = "pausado"; gravar(); },
    reativar(pid) { const p = prestador(pid); p.status = "ativo"; gravar(); },
    disponibilidade(pid, valor) { const p = prestador(pid); p.disponivel = valor; gravar(); },

    reiniciar() { estado = semente(); gravar(); }
  };

  /* ---------- utilidades de tela ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function ha(iso) {
    const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
    if (m < 1) return "agora";
    if (m < 60) return "há " + m + " min";
    const h = Math.floor(m / 60);
    if (h < 24) return "há " + h + " h";
    return h < 48 ? "ontem" : "há " + Math.floor(h / 24) + " dias";
  }
  function hora(iso) { return new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }); }
  function iniciais(nome) { return nome.split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join("").toUpperCase(); }

  let toastTimer = null;
  function toast(msg) {
    let t = document.getElementById("toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 3600);
  }

  window.Agora = {
    CATEGORIAS, CIDADES, STATUS, STATUS_PRESTADOR, EU,
    carregar, get estado() { return estado; },
    aoMudar: fn => ouvintes.push(fn),
    ordem, prestador, nomePrestador, atende, cobertura, acoes,
    esc, ha, hora, iniciais, plural, toast
  };
})();
