import { Chessground } from "./lib/chessground/chessground.js";
import { Chess } from "./lib/chess.js";
import { criarMotor } from "./motor.js";
import { BICHOS, lanceDoBicho } from "./bot.js";
import { julgarLance, mensagemRadar, descrever, uciParaLance, nomeCom, nomePeca } from "./coach.js";
import { bicho } from "./bichos.js";
import { t, LANG, setLang, aplicarHTML } from "./i18n.js";

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const espera = ms => new Promise(ok => setTimeout(ok, ms));
const DIA = 86400000;
const ART = { preguica: "a", capivara: "a", tatu: "o", tamandua: "o", arara: "a", onca: "a" };
const pt = san => (LANG === "en" ? san : san.replace(/[KQRBN]/g, c => ({ K: "R", Q: "D", R: "T", B: "B", N: "C" })[c]));
const nomeB = id => t(bichoDe(id).nome);
const oBicho = id => (LANG === "en" ? "the " + nomeB(id) : `${ART[id]} ${nomeB(id)}`);
const doBicho = id => (LANG === "en" ? "The " + nomeB(id) + "'s" : `d${ART[id]} ${nomeB(id)}`);
const bichoDe = id => BICHOS.find(b => b.id === id) || BICHOS[0];

// ---------- A trilha ----------
// Ordem tirada do Método dos Passos e da pesquisa: primeiro mates simples, depois proteção das peças,
// a checagem de xeques, capturas e ameaças, abertura e, por fim, mates mais longos.

const ETAPAS = [
  { id: "mate", titulo: "O que é xeque-mate", desc: "Fugir, bloquear ou capturar: quando nada disso funciona, é mate.", licoes: [0], pz: p => p.mate === 1, partida: "preguica" },
  { id: "corredor", titulo: "Mate de corredor", desc: "O rei preso atrás dos próprios peões.", licoes: [1], pz: p => p.theme === "mate de corredor", partida: "preguica" },
  { id: "escada", titulo: "A escada", desc: "Duas peças pesadas empurrando o rei para a borda.", licoes: [2], pz: p => p.theme === "duas torres" || p.mate === 1, partida: "capivara" },
  { id: "beijo", titulo: "Beijo da morte", desc: "A dama colada no rei, protegida por outra peça.", licoes: [3], pz: p => p.theme === "beijo da morte" && p.mate <= 2, partida: "capivara" },
  { id: "caixa", titulo: "Dama e rei contra rei", desc: "A técnica da caixa para dar mate com pouco material.", licoes: [4], pz: p => p.theme === "dama e rei" || (p.theme === "beijo da morte" && p.mate === 1), partida: "onca", fen: "8/8/8/4k3/8/8/8/3QK3 w - - 0 1", desafio: "Dê o mate só com dama e rei. A Onça vai se defender o melhor possível." },
  { id: "penduradas", titulo: "Peças penduradas", desc: "Antes de cada lance: o que o adversário ameaça?", licoes: [9], pz: p => p.mate === 1, partida: "tatu" },
  { id: "cca", titulo: "Xeques, capturas, ameaças", desc: "O jeito de procurar o melhor lance sem esquecer nada.", licoes: [6], pz: p => p.mate === 2, partida: "tatu" },
  { id: "abertura", titulo: "Começar bem a partida", desc: "Centro, desenvolvimento, roque e a defesa contra o mate do pastor.", licoes: [7, 8], pz: p => p.mate === 2, partida: "tamandua" },
  { id: "sufocado", titulo: "Mate sufocado", desc: "O cavalo que dá mate num rei cercado pelas próprias peças.", licoes: [5], pz: p => p.theme === "mate sufocado", partida: "tamandua" },
  { id: "mate2", titulo: "Mates em 2", desc: "Um lance que prepara, outro que finaliza.", licoes: [], pz: p => p.mate === 2, partida: "arara" },
  { id: "mate3", titulo: "Mates em 3", desc: "Ver três lances à frente, xeque por xeque.", licoes: [], pz: p => p.mate === 3, partida: "onca" }
];

// ---------- Jogadores ----------

const CHAVE = "xadrez-jabuti-v1";
let dados = { perfis: [], atual: null };
let db = null;

function perfilNovo(nome, bichoId) {
  return {
    id: "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), nome, bicho: bichoId,
    estrelas: 0, numeros: false, partidas: {}, licoes: {}, etapas: {}, radar: { achados: 0 },
    pz: { nota: 600, feitos: {}, revisar: {}, temas: {} }, atualizado: Date.now()
  };
}
const eu = () => dados.perfis.find(p => p.id === dados.atual) || null;

function completar(p) {
  p.etapas ||= {}; p.licoes ||= {}; p.partidas ||= {}; p.radar ||= { achados: 0 };
  p.pz ||= { nota: 600, feitos: {}, revisar: {}, temas: {} };
  return p;
}
function guardarLocal() { try { localStorage.setItem(CHAVE, JSON.stringify(dados)); } catch {} }
function salvar(p = eu()) {
  if (!p) return;
  p.atualizado = Date.now();
  guardarLocal();
  if (db) db.doc("perfis/" + p.id).set(JSON.parse(JSON.stringify(p))).catch(() => {});
}
function carregarLocal() {
  try { const d = JSON.parse(localStorage.getItem(CHAVE)); if (d?.perfis) dados = d; } catch {}
  dados.perfis.forEach(completar);
}
async function ligarBanco() {
  try { db = await window.claude?.use?.("db"); } catch { db = null; }
  if (!db) return;
  try {
    const snap = await db.collection("perfis").get();
    if (snap.metadata?.fromCache) return;
    let mudou = false;
    for (const d of snap.docs) {
      const remoto = completar(structuredClone(d.data()));
      const local = dados.perfis.find(p => p.id === remoto.id);
      if (!local) { dados.perfis.push(remoto); mudou = true; }
      else if ((remoto.atualizado || 0) > (local.atualizado || 0)) { Object.assign(local, remoto); mudou = true; }
    }
    for (const p of dados.perfis) if (!snap.docs.some(d => d.id === p.id)) db.doc("perfis/" + p.id).set(JSON.parse(JSON.stringify(p))).catch(() => {});
    if (mudou) {
      if (!dados.atual && dados.perfis.length) dados.atual = dados.perfis[0].id;
      guardarLocal();
      if (!sessao) rota();
    }
  } catch {}
}

// ---------- Conteúdo ----------

let PUZZLES = [], LICOES = [];
async function carregarJSON(nome) { try { const r = await fetch(nome); return r.ok ? await r.json() : []; } catch { return []; } }
async function carregarConteudo() {
  [PUZZLES, LICOES] = await Promise.all([carregarJSON("content/puzzles.json"), carregarLicoes()]);
  const base = { 1: 400, 2: 800, 3: 1200 };
  for (const m of [1, 2, 3]) {
    const g = PUZZLES.filter(p => p.mate === m);
    g.forEach((p, i) => (p.nota = base[m] + Math.round((400 * i) / Math.max(1, g.length))));
  }
}
async function carregarLicoes() { return carregarJSON(LANG === "en" ? "content/lessons.en.json" : "content/lessons.json"); }
const licoesDa = e => e.licoes.map(i => LICOES[i]).filter(Boolean);

// ---------- Tabuleiro (um só, dentro da sessão) ----------

const corCG = c => (c === "w" ? "white" : "black");
function destinos(jogo) {
  const m = new Map();
  for (const l of jogo.moves({ verbose: true })) { if (!m.has(l.from)) m.set(l.from, []); m.get(l.from).push(l.to); }
  return m;
}
let aoMover = () => {};
const cg = Chessground($("tab"), {
  animation: { duration: 220 }, highlight: { lastMove: true, check: true },
  movable: { free: false, showDests: true, events: { after: (o, d) => aoMover(o, d) } },
  premovable: { enabled: false }, drawable: { enabled: true, visible: true }
});
const setas_ = setas => cg.setAutoShapes(setas.map(([o, d, b]) => (d ? { orig: o, dest: d, brush: b || "green" } : { orig: o, brush: b || "green" })));
function mostrar(jogo, { minhaCor = null, ultimo, setas = [], orientacao = "w" } = {}) {
  const h = jogo.history({ verbose: true });
  const u = ultimo !== undefined ? ultimo : (h.length ? [h.at(-1).from, h.at(-1).to] : undefined);
  const pode = minhaCor && jogo.turn() === minhaCor && !jogo.isGameOver();
  cg.set({
    fen: jogo.fen(), orientation: corCG(orientacao), turnColor: corCG(jogo.turn()),
    check: jogo.inCheck() ? corCG(jogo.turn()) : false, lastMove: u,
    movable: { color: pode ? corCG(minhaCor) : undefined, dests: pode ? destinos(jogo) : new Map() }
  });
  setas_(setas);
}
function mover(jogo, o, d) { try { return jogo.move({ from: o, to: d, promotion: "q" }); } catch { return null; } }

// ---------- Peças da interface ----------

function coach(humor, titulo, texto, tom = "") {
  $("coach").className = "coach " + tom;
  $("coach-av").innerHTML = bicho("jabuti", humor, 76);
  $("coach-fala").innerHTML = (titulo ? `<b>${esc(titulo)}</b>` : "") + (texto ? `<span>${esc(texto)}</span>` : "");
}
function acoes(lista) {
  $("s-acoes").innerHTML = lista.map((a, i) => `<button class="pill ${a.classe || ""}" data-i="${i}">${esc(a.rotulo)}</button>`).join("");
  $("s-acoes").querySelectorAll("button").forEach(b => (b.onclick = () => lista[+b.dataset.i].acao()));
}
function folha({ tom = "", humor = "feliz", titulo, texto = "", botoes }) {
  const f = $("folha");
  f.className = "folha aberta " + tom;
  $("folha-av").innerHTML = bicho("jabuti", humor, 96);
  $("folha-titulo").textContent = titulo;
  $("folha-texto").textContent = texto;
  $("folha-acoes").innerHTML = botoes.map((b, i) => `<button class="pill ${b.classe || ""} ${i === 0 ? "grande" : ""}" data-i="${i}">${esc(b.rotulo)}</button>`).join("");
  $("folha-acoes").querySelectorAll("button").forEach(b => (b.onclick = () => { fecharFolha(); botoes[+b.dataset.i].acao?.(); }));
  setTimeout(() => $("folha-acoes").querySelector("button")?.focus({ preventScroll: true }), 60);
}
const fecharFolha = () => ($("folha").className = "folha");

function faixa(id, quem, nome, status) {
  const el = $(id);
  el.hidden = false;
  el.innerHTML = `<span class="av">${bicho(quem, "normal", 44)}</span><b>${esc(nome)}</b><span class="st" id="${id}-st">${esc(status || "")}</span>`;
}
function statusFaixa(id, html) { const s = $(id + "-st"); if (s) s.innerHTML = html; }
function humorFaixa(id, quem, humor) { const a = $(id)?.querySelector(".av"); if (a) a.innerHTML = bicho(quem, humor, 44); }

// ---------- Sessão (tela de foco) ----------

let sessao = null, geracao = 0;
function abrirSessao({ rotulo = "", progresso = null, aoSair }) {
  sessao = { aoSair };
  fecharFolha();
  document.body.classList.add("foco");
  for (const v of VISOES) $("v-" + v).hidden = true;
  $("v-sessao").hidden = false;
  $("faixa-cima").hidden = $("faixa-baixo").hidden = $("s-licao").hidden = $("s-lances-box").hidden = true;
  $("coach").hidden = false;
  $("s-rot").textContent = rotulo;
  progressoSessao(progresso);
  acoes([]);
  scrollTo(0, 0);
}
function progressoSessao(x) {
  $("s-prog").parentElement.style.visibility = x === null ? "hidden" : "visible";
  if (x !== null) $("s-prog").style.width = Math.round(x * 100) + "%";
}
function sairDaSessao() {
  sessao = null; aoMover = () => {};
  document.body.classList.remove("foco");
  $("v-sessao").hidden = true;
}
function fecharSessao() {
  geracao++;
  fecharFolha();
  const f = sessao?.aoSair;
  sairDaSessao();
  if (f) f(); else rota();
}
$("s-fechar").onclick = () => {
  if (partida && !partida.fim && !rev?.ativa) {
    folha({ tom: "alerta", humor: "pensa", titulo: t("Sair da partida?"), texto: t("A partida fica guardada e você pode continuar depois."), botoes: [{ rotulo: t("Continuar jogando"), classe: "tinta" }, { rotulo: t("Sair"), classe: "contorno", acao: fecharSessao }] });
  } else fecharSessao();
};

// ---------- Rotas ----------

const VISOES = ["quem", "trilha", "jogar", "treinar", "eu"];
let escolheuNestaVisita = false;
function rota() {
  if (sessao) return;
  let v = location.hash.slice(1);
  if (!VISOES.includes(v)) v = "trilha";
  if (!eu() || (!escolheuNestaVisita && dados.perfis.length > 1)) v = "quem";
  document.body.classList.toggle("sem-barra", v === "quem");
  for (const x of VISOES) $("v-" + x).hidden = x !== v;
  document.querySelectorAll(".nav a").forEach(a => (a.dataset.v === v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  desenharBarra();
  ({ quem: abrirQuem, trilha: abrirTrilha, jogar: abrirJogar, treinar: abrirTreinar, eu: abrirEu })[v]();
  requestAnimationFrame(() => scrollTo(0, 0));
}
addEventListener("hashchange", rota);

function desenharBarra() {
  const p = eu();
  if (!p) return;
  $("eu-pill").innerHTML = `<span class="av">${bicho(p.bicho, "normal", 42)}</span>${esc(p.nome)}`;
  $("estrelas").textContent = `★ ${p.estrelas}`;
}
$("eu-pill").onclick = () => { escolheuNestaVisita = false; location.hash = "#quem"; rota(); };

// ---------- Quem vai jogar ----------

let avNovo = "capivara";
function abrirQuem() {
  $("quem-jabuti").innerHTML = bicho("jabuti", "feliz", 120);
  $("perfis").innerHTML = dados.perfis.map(p => `<button class="perfil" data-id="${p.id}"><span class="av">${bicho(p.bicho, "feliz", 60)}</span>${esc(p.nome)}</button>`).join("");
  $("perfis").querySelectorAll(".perfil").forEach(b => (b.onclick = () => {
    if (dados.atual !== b.dataset.id) partida = null;
    dados.atual = b.dataset.id; escolheuNestaVisita = true; guardarLocal(); location.hash = "#trilha"; rota();
  }));
  if (!dados.perfis.length) $("novo").hidden = false;
  $("abrir-novo").hidden = !dados.perfis.length || !$("novo").hidden;
  $("novo-av").innerHTML = BICHOS.map(b => `<button data-id="${b.id}" aria-pressed="${b.id === avNovo}" aria-label="${esc(t(b.nome))}">${bicho(b.id, "normal", 60)}</button>`).join("");
  $("novo-av").querySelectorAll("button").forEach(b => (b.onclick = () => { avNovo = b.dataset.id; abrirQuem(); }));
}
$("abrir-novo").onclick = () => { $("novo").hidden = false; $("abrir-novo").hidden = true; $("novo-nome").focus(); };
$("criar").onclick = () => {
  const nome = $("novo-nome").value.trim();
  if (!nome) { $("novo-erro").textContent = t("Escreva um nome primeiro."); return; }
  const p = perfilNovo(nome, avNovo);
  dados.perfis.push(p); dados.atual = p.id; escolheuNestaVisita = true; partida = null;
  $("novo-nome").value = ""; $("novo").hidden = true;
  salvar(p); location.hash = "#trilha"; rota();
};
$("novo-nome").oninput = () => ($("novo-erro").textContent = "");

// ---------- Trilha ----------

const est = (p, e) => (p.etapas[e.id] ||= {});
const etapaOk = (p, e) => { const s = est(p, e); return !!(s.ok || ((!e.licoes.length || s.lic) && s.pz && s.partida)); };
const etapaAtual = p => ETAPAS.find(e => !etapaOk(p, e)) || ETAPAS.at(-1);
const liberada = (p, e) => { const i = ETAPAS.indexOf(e); return i === 0 || etapaOk(p, ETAPAS[i - 1]) || etapaOk(p, e); };
const devidos = p => Object.entries(p.pz.revisar).filter(([, r]) => r.quando <= Date.now()).map(([id]) => PUZZLES.find(x => x.id === id)).filter(Boolean);

function proximoPasso(p, e) {
  const s = est(p, e);
  if (licoesDa(e).length && !s.lic) return { tipo: "licao", rotulo: t("Lição") };
  if (!s.pz) return { tipo: "pz", rotulo: t("Puzzles") };
  if (!s.partida) return { tipo: "partida", rotulo: t("Partida") };
  return null;
}

function abrirTrilha() {
  const p = eu();
  const e = etapaAtual(p), s = est(p, e), i = ETAPAS.indexOf(e);
  const prox = proximoPasso(p, e);
  const pendente = partida && !partida.fim;
  const rev = devidos(p);
  const passos = [
    licoesDa(e).length ? { t: "licao", r: t("Lição"), f: s.lic } : null,
    { t: "pz", r: s.pzMelhor ? `${t("Puzzles")} · ${s.pzMelhor}` : t("Puzzles"), f: s.pz },
    { t: "partida", r: t("Partida com {bicho}", { bicho: oBicho(e.partida) }), f: s.partida }
  ].filter(Boolean);
  const revisaoPrimeiro = rev.length >= 3;
  const texto = pendente ? t("Continuar a partida") : revisaoPrimeiro ? t("Primeiro, revisão rápida ({n})", { n: Math.min(rev.length, 6) }) : prox ? `${t("Continuar")} · ${prox.rotulo.toLowerCase()}` : t("Jogar de novo");
  $("heroi").innerHTML = `<div>${bicho("jabuti", "feliz", 140)}</div>
    <div><span class="ola">${esc(t("Oi, {nome}! Etapa {i} de {n}", { nome: p.nome, i: i + 1, n: ETAPAS.length }))}</span>
    <h1>${esc(t(e.titulo))}</h1>
    <div class="passos3">${passos.map(x => `<span class="passo ${x.f ? "feito" : prox?.tipo === x.t ? "agora" : ""}">${x.f ? "✓ " : ""}${esc(x.r)}</span>`).join("")}</div>
    <button class="pill cereja grande" id="continuar">${esc(texto)}</button></div>`;
  $("continuar").onclick = () => {
    if (pendente) return entrarNaPartida();
    if (revisaoPrimeiro) return rodadaPuzzles({ lista: rev.slice(0, 6), rotulo: t("Revisão rápida"), revisao: true });
    iniciarPasso(e, prox?.tipo || "partida");
  };
  $("heroi-extra").innerHTML = rev.length && !revisaoPrimeiro ? `<button class="pill contorno" id="rev-hoje">${esc(t(rev.length > 1 ? "Revisar {n} puzzles de outros dias" : "Revisar 1 puzzle de outro dia", { n: rev.length }))}</button>` : "";
  if ($("rev-hoje")) $("rev-hoje").onclick = () => rodadaPuzzles({ lista: rev.slice(0, 6), rotulo: t("Revisão rápida"), revisao: true });
  $("trilha").innerHTML = ETAPAS.map((x, k) => {
    const ok = etapaOk(p, x), lib = liberada(p, x), atual = x === e && !ok;
    return `<button class="etapa ${ok ? "ok" : ""} ${atual ? "atual" : ""} ${!lib ? "trancada" : ""}" data-i="${k}">
      <span class="n">${ok ? "✓" : k + 1}</span><span><h3>${esc(t(x.titulo))}</h3><small>${esc(t(x.desc))}</small></span><span class="st">${ok ? t("Feita") : atual ? t("Agora") : lib ? "" : t("Depois")}</span></button>`;
  }).join("");
  $("trilha").querySelectorAll(".etapa").forEach(b => (b.onclick = () => abrirEtapa(ETAPAS[+b.dataset.i])));
}

function abrirEtapa(e) {
  const p = eu(), s = est(p, e);
  if (!liberada(p, e)) {
    return folha({ tom: "alerta", humor: "pensa", titulo: t(e.titulo), texto: t("Essa etapa abre quando você terminar a anterior. Se já sabe esse assunto, faça o teste: com 80% de acerto ela fica concluída."),
      botoes: [{ rotulo: t("Fazer o teste"), classe: "tinta", acao: () => iniciarPasso(e, "teste") }, { rotulo: t("Agora não"), classe: "contorno" }] });
  }
  const bs = [];
  if (licoesDa(e).length) bs.push({ rotulo: `${s.lic ? "✓ " : ""}${t("Lição")}`, classe: s.lic ? "" : "tinta", acao: () => iniciarPasso(e, "licao") });
  bs.push({ rotulo: `${s.pz ? "✓ " : ""}${t("Puzzles")}`, classe: !s.pz && (s.lic || !licoesDa(e).length) ? "tinta" : "", acao: () => iniciarPasso(e, "pz") });
  bs.push({ rotulo: `${s.partida ? "✓ " : ""}${t("Partida")}`, acao: () => iniciarPasso(e, "partida") });
  if (!etapaOk(p, e) && !s.pz) bs.push({ rotulo: t("Já sei: fazer o teste"), classe: "contorno", acao: () => iniciarPasso(e, "teste") });
  folha({ humor: "normal", titulo: t(e.titulo), texto: t(e.desc), botoes: bs });
}

function voltarTrilha() { location.hash = "#trilha"; rota(); }

function iniciarPasso(e, tipo) {
  const p = eu(), s = est(p, e);
  if (tipo === "licao") {
    const ls = licoesDa(e);
    if (!ls.length) return iniciarPasso(e, "pz");
    const l = ls.find(x => !p.licoes[x.id]) || ls[0];
    return rodarLicao(l, () => {
      if (!ls.every(x => p.licoes[x.id])) return iniciarPasso(e, "licao");
      s.lic = true; salvar(p); rota();
      folha({ humor: "feliz", tom: "bom", titulo: t("Agora é praticar."), texto: t("Puzzles desse assunto. Com 80% de acerto, a etapa avança."), botoes: [{ rotulo: t("Ir para os puzzles"), classe: "cereja", acao: () => iniciarPasso(e, "pz") }, { rotulo: t("Depois"), classe: "contorno", acao: voltarTrilha }] });
    });
  }
  if (tipo === "pz" || tipo === "teste") {
    return rodadaPuzzles({
      filtro: e.pz, n: 12, rotulo: tipo === "teste" ? `${t("Teste")} · ${t(e.titulo)}` : t(e.titulo),
      aoTerminar: (acertos, total) => {
        const taxa = acertos / total;
        s.pzMelhor = `${Math.max(acertos, +(s.pzMelhor || "0/0").split("/")[0])}/${total}`;
        if (taxa >= 0.8) { s.pz = true; if (tipo === "teste") s.ok = true; }
        salvar(p); desenharBarra();
        if (taxa >= 0.8) {
          const prox = proximoPasso(p, e);
          const jogar = prox?.tipo === "partida" && tipo !== "teste";
          return folha({ tom: "bom", humor: "feliz", titulo: t("{a} de {n}. Dominado!", { a: acertos, n: total }), texto: tipo === "teste" ? t("Você passou no teste. A próxima etapa está aberta.") : jogar ? t("Agora use isso numa partida contra {bicho}.", { bicho: oBicho(e.partida) }) : t("Muito bem."),
            botoes: jogar ? [{ rotulo: t("Jogar a partida"), classe: "cereja", acao: () => iniciarPasso(e, "partida") }, { rotulo: t("Depois"), classe: "contorno", acao: voltarTrilha }] : [{ rotulo: t("Voltar à trilha"), classe: "cereja", acao: voltarTrilha }] });
        }
        const pouco = taxa < 0.6 && licoesDa(e).length;
        folha({ tom: pouco ? "alerta" : "", humor: "normal", titulo: t("{a} de {n}.", { a: acertos, n: total }), texto: pouco ? t("Esse padrão ainda está escondido para você. Rever a lição ajuda muito, e depois tentamos de novo.") : t("Quase lá! Precisa de 80% (10 de 12). Os que você errou voltam para treino."),
          botoes: [{ rotulo: t("Tentar outra rodada"), classe: "cereja", acao: () => iniciarPasso(e, tipo) }, ...(pouco ? [{ rotulo: t("Rever a lição"), acao: () => iniciarPasso(e, "licao") }] : []), { rotulo: t("Voltar"), classe: "contorno", acao: voltarTrilha }] });
      }
    });
  }
  if (tipo === "partida") return iniciarPartida({ bichoId: e.partida, cor: "w", fen: e.fen, etapa: e });
}

// ---------- Puzzles ----------

function espelhar(fen, linha) {
  const [pos, vez, roque, ep, ...resto] = fen.split(" ");
  const troca = c => (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase());
  const np = pos.split("/").reverse().map(f => f.replace(/[a-z]/gi, troca)).join("/");
  const r = roque === "-" ? "-" : roque.split("").map(troca).sort((a, b) => "KQkq".indexOf(a) - "KQkq".indexOf(b)).join("");
  const casa = s => s[0] + (9 - +s[1]);
  return { fen: [np, vez === "w" ? "b" : "w", r, ep === "-" ? "-" : casa(ep), ...resto].join(" "), linha: linha.map(u => casa(u.slice(0, 2)) + casa(u.slice(2, 4)) + (u[4] || "")) };
}

function montarRodada(p, filtro, n) {
  const dev = devidos(p).filter(filtro);
  const perto = l => l.map(x => [x, Math.abs(x.nota - p.pz.nota) + Math.random() * 80]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  const novos = perto(PUZZLES.filter(x => filtro(x) && !p.pz.feitos[x.id]));
  const velhos = perto(PUZZLES.filter(x => filtro(x) && p.pz.feitos[x.id]));
  const lista = [...dev.slice(0, 4), ...novos, ...velhos];
  return [...new Map(lista.map(x => [x.id, x])).values()].slice(0, n).sort((a, b) => a.nota - b.nota);
}

function rodadaPuzzles({ filtro, lista, n = 12, rotulo, revisao = false, aoTerminar }) {
  const p = eu();
  const itens = lista || montarRodada(p, filtro, n);
  if (!itens.length) return folha({ tom: "alerta", humor: "pensa", titulo: t("Sem puzzles por aqui."), texto: t("Não encontrei puzzles para esse assunto."), botoes: [{ rotulo: t("Voltar"), classe: "tinta" }] });
  const voltarA = location.hash;
  const r = { i: 0, acertos: 0 };
  abrirSessao({ rotulo, progresso: 0 });
  const g = ++geracao;
  const proximo = () => {
    if (g !== geracao) return;
    if (r.i >= itens.length) {
      sairDaSessao(); rota();
      if (aoTerminar) return aoTerminar(r.acertos, itens.length);
      return folha({ tom: "bom", humor: "feliz", titulo: t("{a} de {n}!", { a: r.acertos, n: itens.length }), texto: revisao ? t("Os que você acertou voltam cada vez mais espaçados. Os que errou voltam amanhã.") : t("Boa rodada."), botoes: [{ rotulo: t("Continuar"), classe: "cereja", acao: () => { location.hash = voltarA; rota(); } }] });
    }
    const pz = itens[r.i];
    const espelho = !!p.pz.revisar[pz.id];
    let fen = pz.fen, linha = pz.solution;
    if (espelho) ({ fen, linha } = espelhar(fen, linha));
    $("s-rot").textContent = t("{i} de {n}", { i: r.i + 1, n: itens.length });
    progressoSessao(r.i / itens.length);
    const quem = new Chess(fen).turn() === "w" ? "Brancas jogam e dão mate em {n}." : "Pretas jogam e dão mate em {n}.";
    coach("normal", t(quem, { n: pz.mate }), espelho ? t("Esse padrão voltou espelhado: as cores trocaram, a ideia é a mesma.") : pz.theme && pz.theme !== "xeque-mate" ? t("Padrão: {tema}.", { tema: t(pz.theme) }) : t("Comece olhando os xeques."));
    const d = desafio({
      fen, solucao: linha,
      aoFim: ({ erros, dicas, viu }) => {
        const limpo = !erros && !dicas && !viu;
        registrarPuzzle(p, pz, limpo);
        if (limpo) r.acertos++;
        r.i++;
        progressoSessao(r.i / itens.length);
        desenharBarra();
        if (viu) return folha({ humor: "normal", titulo: t("Assim era o mate."), texto: t("Esse volta amanhã para você treinar."), botoes: [{ rotulo: t("Continuar"), classe: "tinta", acao: proximo }] });
        folha({ tom: limpo ? "bom" : "", humor: "feliz", titulo: limpo ? t(["Xeque-mate!", "Isso!", "Perfeito!", "Mandou bem!"][r.i % 4]) : t("Mate encontrado."), texto: limpo ? "+1 ★" : t("Como precisou de ajuda, ele volta amanhã."), botoes: [{ rotulo: t("Continuar"), classe: limpo ? "cereja" : "tinta", acao: proximo }] });
      }
    });
    acoes([{ rotulo: t("Dica"), acao: d.dica }, { rotulo: t("Ver solução"), classe: "contorno", acao: d.verSolucao }]);
  };
  proximo();
}

function registrarPuzzle(p, pz, limpo) {
  const esperado = 1 / (1 + 10 ** ((pz.nota - p.pz.nota) / 400));
  p.pz.nota = Math.max(100, Math.round(p.pz.nota + 24 * ((limpo ? 1 : 0) - esperado)));
  p.pz.feitos[pz.id] = { ok: limpo, t: Date.now() };
  for (const k of ["m" + pz.mate, pz.theme].filter(Boolean)) p.pz.temas[k] = [...(p.pz.temas[k] || []), limpo ? 1 : 0].slice(-12);
  const r = p.pz.revisar[pz.id], prazos = [1, 3, 7];
  if (!limpo) p.pz.revisar[pz.id] = { etapa: 0, quando: Date.now() + DIA };
  else if (r) {
    if (r.etapa + 1 >= prazos.length) delete p.pz.revisar[pz.id];
    else p.pz.revisar[pz.id] = { etapa: r.etapa + 1, quando: Date.now() + prazos[r.etapa + 1] * DIA };
  }
  if (limpo) p.estrelas += 1;
  salvar(p);
}

// Um desafio: achar a sequência de lances. Qualquer lance que dê mate também vale.
function desafio({ fen, solucao, aoFim }) {
  const jogo = new Chess(fen);
  const cor = jogo.turn();
  const st = { passo: 0, erros: 0, dicas: 0, viu: false, acabou: false };
  const g = geracao;
  if (window.__t) window.__t.atual = { fen, solucao };
  mostrar(jogo, { minhaCor: cor, orientacao: cor, ultimo: null });
  aoMover = async (de, para) => {
    if (st.acabou || jogo.turn() !== cor || g !== geracao) return;
    const esperado = solucao[st.passo];
    const lance = mover(jogo, de, para);
    if (!lance) return mostrar(jogo, { minhaCor: cor, orientacao: cor });
    const ultimo = st.passo >= solucao.length - 1;
    let certo = lance.lan.slice(0, 4) === esperado.slice(0, 4) || jogo.isCheckmate();
    if (!certo && st.passo > 0 && !ultimo) {
      // Mid-mate, there can be more than one right move: if the mate still comes on time, it counts.
      const faltam = (solucao.length + 1) / 2 - st.passo / 2 - 1;
      const a = await motor.analisar(jogo.fen(), { profundidade: 12 });
      if (g !== geracao) return;
      const l = a.linhas[0];
      if (l?.mate < 0 && -l.mate <= faltam) {
        certo = true;
        solucao = [...solucao.slice(0, st.passo), lance.lan, ...l.pv.slice(0, faltam * 2)];
      }
    }
    if (!certo) {
      st.erros++;
      jogo.undo();
      const bom = uciParaLance(jogo.fen(), esperado);
      mostrar(jogo, { orientacao: cor, ultimo: [de, para] });
      coach("pensa", t("Ainda não."), !lance.san.includes("+") && bom?.san.includes("+") ? t("Esse lance não dá xeque, e o adversário ganha tempo para se defender. Procure um xeque!") : t("Depois dele o rei ainda escapa. Confira: ele pode fugir, bloquear ou capturar?"), "ruim");
      await espera(800);
      if (g === geracao && !st.acabou) mostrar(jogo, { minhaCor: cor, orientacao: cor });
      return;
    }
    mostrar(jogo, { orientacao: cor });
    if (jogo.isCheckmate() || ultimo) { st.acabou = true; return aoFim(st); }
    coach("feliz", t("Boa! Continue."), t("O adversário responde…"), "bom");
    await espera(550);
    if (g !== geracao) return;
    const resp = solucao[st.passo + 1];
    jogo.move({ from: resp.slice(0, 2), to: resp.slice(2, 4), promotion: resp[4] || "q" });
    st.passo += 2;
    mostrar(jogo, { minhaCor: cor, orientacao: cor });
    coach("normal", t("Sua vez de novo."), t("Agora finalize."));
  };
  st.dica = () => {
    if (st.acabou) return;
    st.dicas++;
    const l = uciParaLance(jogo.fen(), solucao[st.passo]);
    if (!l) return;
    if (st.dicas === 1) { setas_([[l.from, null, "green"]]); coach("pensa", t("Use {peca} marcad{a}.", { peca: nomeCom(l.piece), p: nomePeca(l.piece), a: "rq".includes(l.piece) ? "a" : "o" }), l.san.includes("+") ? t("Ele pode dar um xeque muito forte.") : t("Ele tem um lance silencioso que tira o ar do rei."), "alerta"); }
    else { setas_([[l.from, l.to, "green"]]); coach("normal", t("Aqui está:"), descrever(l) + ".", "alerta"); }
  };
  st.verSolucao = async () => {
    if (st.acabou) return;
    st.acabou = true; st.viu = true;
    while (st.passo < solucao.length) {
      const u = solucao[st.passo];
      jogo.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" });
      st.passo++;
      mostrar(jogo, { orientacao: cor });
      await espera(700);
    }
    aoFim(st);
  };
  return st;
}

// ---------- Lição ----------

function rodarLicao(l, aoTerminar) {
  const p = eu();
  abrirSessao({ rotulo: l.title, progresso: 0 });
  $("s-licao").hidden = false;
  let k = 0;
  const g = geracao;
  const passo = () => {
    if (g !== geracao) return;
    const s = l.steps[k];
    progressoSessao(k / l.steps.length);
    $("s-rot").textContent = t("{i} de {n}", { i: k + 1, n: l.steps.length });
    $("s-licao").innerHTML = `${k === 0 ? `<h2>${esc(l.title)}</h2>` : ""}<p style="margin:0">${esc(s.text)}</p>`;
    const setas = [...(s.arrows || []).map(([a, b]) => [a, b, "blue"]), ...(s.highlight || []).map(q => [q, null, "red"])];
    const voltar = k > 0 ? [{ rotulo: "‹ " + t("Voltar"), classe: "contorno", acao: () => { k--; passo(); } }] : [];
    const avancar = () => {
      k++;
      if (k < l.steps.length) return passo();
      progressoSessao(1);
      const primeira = !p.licoes[l.id];
      p.licoes[l.id] = true;
      if (primeira) p.estrelas += 2;
      salvar(p); desenharBarra();
      folha({ tom: "bom", humor: "feliz", titulo: t("Lição concluída!"), texto: primeira ? "+2 ★" : t("Revisar também conta."), botoes: [{ rotulo: t("Continuar"), classe: "cereja", acao: () => { sairDaSessao(); rota(); aoTerminar?.(); } }] });
    };
    if (s.task) {
      $("coach").hidden = false;
      coach("normal", s.task.prompt || t("Sua vez!"), "");
      const d = desafio({
        fen: s.fen, solucao: s.task.solution,
        aoFim: ({ viu }) => folha({ tom: viu ? "" : "bom", humor: "feliz", titulo: viu ? t("Veja como era.") : t("Muito bem!"), texto: viu ? t("Guarde esse desenho na cabeça.") : t("Você encontrou."), botoes: [{ rotulo: t("Continuar"), classe: "cereja", acao: avancar }] })
      });
      setas_(setas);
      acoes([{ rotulo: t("Dica"), acao: d.dica }, { rotulo: t("Ver solução"), classe: "contorno", acao: d.verSolucao }, ...voltar]);
    } else {
      aoMover = () => {};
      const j = new Chess(s.fen);
      mostrar(j, { orientacao: "w", ultimo: null, setas });
      $("coach").hidden = true;
      acoes([{ rotulo: k === l.steps.length - 1 ? t("Concluir") : t("Continuar"), classe: "cereja grande", acao: avancar }, ...voltar]);
    }
  };
  passo();
}

// ---------- Partida ----------

const motor = criarMotor();
let partida = null;

function iniciarPartida({ bichoId, cor, fen = null, etapa = null, radar = true, comenta = true, voltar = true }) {
  const b = bichoDe(bichoId);
  partida = { jogo: fen ? new Chess(fen) : new Chess(), b, cor, orient: cor, hist: [], antes: null, dica: 0, fim: null, ocupado: false, etapa, fen, radar, comenta, voltar };
  rev = null;
  entrarNaPartida();
}

function entrarNaPartida() {
  const p = partida, per = eu();
  abrirSessao({ rotulo: p.etapa ? t(p.etapa.titulo) : t("Partida livre"), progresso: null });
  faixa("faixa-cima", p.b.id, t(p.b.nome), p.b.elo);
  faixa("faixa-baixo", per.bicho, per.nome, p.cor === "w" ? t("brancas") : t("pretas"));
  $("s-lances-box").hidden = false;
  geracao++;
  p.ocupado = false;
  aoMover = (o, d) => aoMoverAluno(o, d);
  coach("normal", p.etapa?.desafio ? t("Desafio") : t("Boa partida!"), p.etapa?.desafio ? t(p.etapa.desafio) : t("Antes de cada lance, pergunte: o que o adversário está ameaçando?"));
  desenharAcoesPartida();
  desenharLances();
  proximaVez();
}

function desenharAcoesPartida() {
  const p = partida;
  acoes([
    { rotulo: t("Dica"), acao: dica },
    ...(p.voltar ? [{ rotulo: t("Voltar lance"), acao: voltarLance }] : []),
    { rotulo: t("Virar"), classe: "contorno", acao: () => { p.orient = p.orient === "w" ? "b" : "w"; cg.set({ orientation: corCG(p.orient) }); } },
    { rotulo: t("Desistir"), classe: "contorno", acao: () => folha({ tom: "alerta", humor: "pensa", titulo: t("Desistir da partida?"), texto: t("Tudo bem desistir. Depois vemos juntos onde ela virou."), botoes: [{ rotulo: t("Continuar jogando"), classe: "tinta" }, { rotulo: t("Desistir"), classe: "contorno", acao: () => terminar("desistiu") }] }) }
  ]);
}

function proximaVez() {
  const p = partida;
  if (p.jogo.isGameOver()) return terminar();
  if (p.jogo.turn() === p.cor) vezDoAluno(); else vezDoBicho();
}

async function vezDoAluno() {
  const p = partida, g = geracao;
  p.dica = 0;
  statusFaixa("faixa-baixo", esc(t("sua vez")));
  statusFaixa("faixa-cima", esc(p.b.elo));
  mostrar(p.jogo, { orientacao: p.orient, setas: p.setasJabuti || [] });
  p.antes = await motor.analisar(p.jogo.fen(), { profundidade: 12 });
  if (g !== geracao) return;
  mostrar(p.jogo, { minhaCor: p.cor, orientacao: p.orient, setas: p.setasJabuti || [] });
  p.setasJabuti = null;
  const r = mensagemRadar(p.antes);
  const quieto = (eu().radar.achados || 0) >= 6;
  if (r && p.radar && !quieto) coach("pensa", t("Psiu! Tem xeque-mate em {n}.", { n: r.mate }), t("Olhe todos os xeques que você pode dar. Se travar, aperte Dica."), "alerta");
  else if (r && p.radar) coach("pensa", t("Sua vez."), t("Olhe com calma: xeques, capturas, ameaças. Às vezes tem algo muito forte escondido."));
  else if (!p.comenta && p.hist.length) coach("normal", t("Sua vez."), "");
}

async function aoMoverAluno(o, d) {
  const p = partida, g = geracao;
  if (!p || p.fim || p.ocupado || p.jogo.turn() !== p.cor) return;
  const fenAntes = p.jogo.fen();
  const lance = mover(p.jogo, o, d);
  if (!lance) return mostrar(p.jogo, { minhaCor: p.cor, orientacao: p.orient });
  p.ocupado = true;
  mostrar(p.jogo, { orientacao: p.orient });
  desenharLances();
  statusFaixa("faixa-baixo", "");
  const antes = p.antes || await motor.analisar(fenAntes, { profundidade: 12 });
  const depois = await motor.analisar(p.jogo.fen(), { profundidade: 12 });
  if (g !== geracao) return;
  const v = julgarLance({ fenAntes, lance, antes, depois });
  p.hist.push({ fenAntes, lance, antes, depois, veredito: v, dicas: p.dica });
  contarRadar(antes, v, p.dica);
  comentar(v);
  desenharLances();
  p.ocupado = false;
  if (p.jogo.isGameOver()) return terminar();
  vezDoBicho();
}

function contarRadar(antes, v, dicas) {
  const per = eu();
  if (!(antes.linhas[0]?.mate > 0)) return;
  if (v.tipo === "grave") per.radar.achados = Math.max(0, (per.radar.achados || 0) - 2);
  else if (!dicas) per.radar.achados = (per.radar.achados || 0) + 1;
  salvar(per);
}

function comentar(v) {
  const p = partida;
  const tom = { mate: "bom", otimo: "bom", bom: "", impreciso: "alerta", erro: "ruim", grave: "ruim" }[v.tipo];
  const humor = { mate: "feliz", otimo: "feliz", bom: "normal", impreciso: "pensa", erro: "pensa", grave: "triste" }[v.tipo];
  if (p.comenta || v.tipo === "mate") {
    coach(humor, v.titulo, v.texto, tom);
    if (v.setas?.length && ["erro", "grave", "impreciso"].includes(v.tipo)) p.setasJabuti = v.setas;
  }
  if (["erro", "grave"].includes(v.tipo)) humorFaixa("faixa-cima", p.b.id, "feliz");
  else if (v.tipo === "otimo") humorFaixa("faixa-cima", p.b.id, "pensa");
}

async function vezDoBicho() {
  const p = partida, g = geracao;
  p.ocupado = true;
  statusFaixa("faixa-cima", `<span class="pensando"><i></i><i></i><i></i></span>`);
  const legais = p.jogo.moves({ verbose: true }).map(l => l.lan);
  const [uci] = await Promise.all([lanceDoBicho(motor, p.jogo.fen(), p.b, legais), espera(450 + Math.random() * 500)]);
  if (g !== geracao) return;
  const lance = p.jogo.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || "q" });
  p.hist.push({ lance, bot: true });
  p.ocupado = false;
  desenharLances();
  mostrar(p.jogo, { orientacao: p.orient, setas: p.setasJabuti || [] });
  if (p.jogo.isCheckmate()) { humorFaixa("faixa-cima", p.b.id, "feliz"); return terminar(); }
  statusFaixa("faixa-cima", esc(lance.captured ? t("pegou {peca}", { peca: nomeCom(lance.captured) }) : lance.san.includes("+") ? t("xeque!") : p.b.elo));
  humorFaixa("faixa-cima", p.b.id, lance.captured || lance.san.includes("+") ? "feliz" : "normal");
  proximaVez();
}

function desenharLances() {
  const p = partida;
  const tipos = new Map(p.hist.filter(h => !h.bot).map(h => [h.lance.after, h.veredito.tipo]));
  const hs = p.jogo.history({ verbose: true });
  $("s-lances").innerHTML = hs.map((l, i) => {
    const t = tipos.get(l.after);
    const cls = t === "erro" || t === "grave" ? "mau" : t === "otimo" || t === "mate" ? "otimo" : "";
    return `<span class="${cls}">${i % 2 === 0 ? `${i / 2 + 1}. ` : ""}${esc(pt(l.san))}</span>`;
  }).join("") || `<span>${esc(t("Nenhum lance ainda"))}</span>`;
  $("s-lances").scrollTop = 1e6;
}

async function dica() {
  const p = partida;
  if (!p || p.fim || p.ocupado || p.jogo.turn() !== p.cor) return;
  const a = p.antes || await motor.analisar(p.jogo.fen(), { profundidade: 12 });
  const m = uciParaLance(p.jogo.fen(), a.linhas[0]?.lance || a.melhor);
  if (!m) return;
  p.dica++;
  const temMate = a.linhas[0]?.mate > 0;
  if (p.dica === 1) coach("pensa", temMate ? t("Existe mate em {n}.", { n: a.linhas[0].mate }) : t("Três perguntas."), temMate ? t("Olhe os xeques primeiro. Para cada um: o rei consegue fugir, bloquear ou capturar?") : t("Tenho algum xeque? Alguma captura boa? O que meu adversário está ameaçando?"), "alerta");
  else if (p.dica === 2) { setas_([[m.from, null, "green"]]); coach("pensa", t("Use {peca} marcad{a}.", { peca: nomeCom(m.piece), p: nomePeca(m.piece), a: "rq".includes(m.piece) ? "a" : "o" }), t("Para onde ele pode ir que seja forte?"), "alerta"); }
  else { setas_([[m.from, m.to, "green"]]); coach("normal", t("Aqui está:"), descrever(m) + ".", "alerta"); }
}

function voltarLance() {
  const p = partida;
  if (!p || p.fim || p.ocupado) return;
  let desfez = false;
  while (p.hist.length) {
    const u = p.hist.pop();
    p.jogo.undo();
    if (!u.bot) { p.antes = u.antes; desfez = true; break; }
  }
  if (!desfez) return;
  geracao++;
  aoMover = (o, d) => aoMoverAluno(o, d);
  p.setasJabuti = null;
  desenharLances();
  coach("normal", t("Voltamos um lance."), t("Pense com calma antes de jogar de novo."));
  humorFaixa("faixa-cima", p.b.id, "normal");
  proximaVez();
}

function terminar(motivo) {
  const p = partida;
  if (p.fim) return;
  geracao++;
  const j = p.jogo;
  let r, titulo, texto;
  if (motivo === "desistiu") { r = "d"; titulo = t("Você desistiu."); texto = t("Sem problema. Vamos ver juntos onde a partida virou?"); }
  else if (j.isCheckmate()) {
    const venceu = j.turn() !== p.cor;
    r = venceu ? "v" : "d";
    titulo = venceu ? t("Você deu xeque-mate!") : t("{bicho} deu xeque-mate.", { bicho: LANG === "en" ? "The " + nomeB(p.b.id) : nomeB(p.b.id) });
    texto = venceu ? t("O rei ficou sem fuga, sem bloqueio e sem captura.") : t("Na revisão eu mostro como o mate apareceu, para você ver chegando da próxima vez.");
  } else {
    r = "e"; titulo = t("Empate.");
    texto = t(j.isStalemate() ? "Afogamento: o rei não está em xeque, mas não tem lance nenhum. Cuidado com isso quando estiver ganhando!" : j.isThreefoldRepetition() ? "A mesma posição se repetiu três vezes." : j.isInsufficientMaterial() ? "Não sobrou peça suficiente para dar mate." : "Regra dos 50 lances.");
  }
  p.fim = r;
  const per = eu();
  if (!p.fen) {
    const s = per.partidas[p.b.id] ||= { v: 0, e: 0, d: 0, seq: [] };
    s[r]++; s.seq = [...(s.seq || []), r].slice(-6); s.quando = Date.now();
  }
  const ganhou = r === "v" ? 3 : 1;
  per.estrelas += ganhou;
  if (p.etapa && (r === "v" || !p.fen)) est(per, p.etapa).partida = true;
  salvar(per); desenharBarra();
  mostrar(j, { orientacao: p.orient });
  statusFaixa("faixa-baixo", esc(r === "v" ? t("venceu!") : r === "e" ? t("empate") : ""));
  humorFaixa("faixa-cima", p.b.id, r === "v" ? "triste" : "feliz");
  coach(r === "v" ? "feliz" : "normal", titulo, texto, r === "v" ? "bom" : "");
  const sug = !p.etapa && sugestao(per, p.b);
  const outra = p.fen && r !== "v" ? { rotulo: t("Tentar de novo"), acao: () => iniciarPartida({ bichoId: p.b.id, cor: p.cor, fen: p.fen, etapa: p.etapa }) }
    : sug ? { rotulo: t("Jogar com {bicho}", { bicho: oBicho(sug.para.id) }), acao: () => iniciarPartida({ bichoId: sug.para.id, cor: p.cor }) }
    : { rotulo: t("Jogar de novo"), acao: () => iniciarPartida({ bichoId: p.b.id, cor: p.cor, fen: p.fen, etapa: p.etapa, radar: p.radar, comenta: p.comenta, voltar: p.voltar }) };
  const sair = { rotulo: p.etapa ? t("Voltar à trilha") : t("Sair"), classe: "contorno", acao: () => { partida = null; if (p.etapa) location.hash = "#trilha"; fecharSessao(); } };
  acoes([{ rotulo: t("Revisar com o Jabuti"), classe: "cereja", acao: abrirRevisao }, outra, sair]);
  const extra = sug ? sug.texto : p.etapa && r === "v" ? t("A etapa avançou!") : p.etapa && !p.fen ? t("Jogar já conta para a etapa.") : "";
  folha({ tom: r === "v" ? "bom" : "", humor: r === "v" ? "feliz" : "normal", titulo, texto: `+${ganhou} ★ ${extra}`.trim(), botoes: [{ rotulo: t("Revisar com o Jabuti"), classe: "cereja", acao: abrirRevisao }, outra, sair] });
}

function sugestao(p, b) {
  const r = p.partidas[b.id]?.seq || [];
  const i = BICHOS.findIndex(x => x.id === b.id);
  const n = BICHOS[i + 1], a = BICHOS[i - 1];
  if (r.slice(-2).join("") === "vv" && n) return { para: n, texto: t("Você venceu {a} duas vezes seguidas. Que tal {b}?", { a: oBicho(b.id), b: oBicho(n.id) }) };
  if (r.slice(-3).join("") === "ddd" && a) return { para: a, texto: t("Três derrotas seguidas acontecem com todo mundo. Treinar contra {a} ajuda a voltar mais forte.", { a: oBicho(a.id) }) };
  return null;
}

// ---------- Revisão ----------

let rev = null;
function abrirRevisao() {
  const p = partida;
  geracao++;
  abrirSessao({ rotulo: t("Revisão"), progresso: null, aoSair: () => { const e = p.etapa; partida = null; rev = null; if (e) location.hash = "#trilha"; rota(); } });
  faixa("faixa-cima", p.b.id, t(p.b.nome), p.b.elo);
  faixa("faixa-baixo", eu().bicho, eu().nome, "");
  $("s-lances-box").hidden = false;
  const meus = p.hist.filter(h => !h.bot);
  const momentos = meus.map(h => ({ h, i: p.hist.indexOf(h) }))
    .filter(x => ["grave", "erro", "impreciso"].includes(x.h.veredito.tipo))
    .sort((a, b) => b.h.veredito.perda - a.h.veredito.perda).slice(0, 4).sort((a, b) => a.i - b.i);
  rev = { ativa: true, p, momentos, pos: p.hist.length, tentando: null, palpite: null, k: 0, perguntando: false };
  aoMover = (o, d) => tentar(o, d);
  irPara(p.hist.length, true);
  if (!momentos.length) {
    coach("feliz", t("Que partida limpa!"), t("Não encontrei nenhum erro grande. Toque nos lances para rever."), "bom");
    rev.palpite = -1;
    return acoesRev();
  }
  rev.perguntando = true;
  desenharLancesRev();
  coach("pensa", t("Antes de eu mostrar…"), t("Em qual lance seu você acha que a partida mudou? Toque nele na lista abaixo. Pensar sozinho primeiro é o que mais ensina."));
  acoes([{ rotulo: t("Não sei"), classe: "contorno", acao: () => responderPalpite(-1) }]);
}

function responderPalpite(i) {
  rev.perguntando = false;
  rev.palpite = i;
  const acertou = rev.momentos.some(m => m.i === i);
  desenharLancesRev();
  coach(acertou ? "feliz" : "normal", acertou ? t("Você achou um deles!") : t("Boa tentativa."), t(rev.momentos.length > 1 ? "Encontrei {n} momentos importantes. Em cada um, tente achar um lance melhor antes de ver a resposta." : "Encontrei 1 momento importante. Tente achar um lance melhor antes de ver a resposta.", { n: rev.momentos.length }), acertou ? "bom" : "");
  acoes([{ rotulo: t("Começar"), classe: "cereja", acao: () => tentarMomento(0) }]);
}

function jogoAte(n) {
  const j = rev.p.fen ? new Chess(rev.p.fen) : new Chess();
  for (let k = 0; k < n; k++) j.move(rev.p.hist[k].lance.san);
  return j;
}

function irPara(n, silencioso) {
  rev.pos = Math.max(0, Math.min(rev.p.hist.length, n));
  rev.tentando = null;
  const j = jogoAte(rev.pos);
  const h = rev.p.hist[rev.pos - 1];
  const setas = h && !h.bot && ["erro", "grave", "impreciso"].includes(h.veredito.tipo) ? h.veredito.setas || [] : [];
  mostrar(j, { orientacao: rev.p.cor, setas });
  desenharLancesRev();
  if (silencioso || !h) return;
  const num = `${Math.floor((rev.pos - 1) / 2) + 1}. ${pt(h.lance.san)}`;
  if (h.bot) return coach("normal", num, t("Lance {quem}: {lance}.", { quem: doBicho(rev.p.b.id), lance: descrever(h.lance).toLowerCase() }));
  const v = h.veredito;
  const tom = { mate: "bom", otimo: "bom", bom: "", impreciso: "alerta", erro: "ruim", grave: "ruim" }[v.tipo];
  coach(["erro", "grave"].includes(v.tipo) ? "pensa" : "feliz", `${num} · ${v.titulo}`, (v.texto || "") + (eu().numeros && v.perda ? " " + t("(perda: {n} centipeões)", { n: Math.min(v.perda, 999) }) : ""), tom);
}

function desenharLancesRev() {
  const { p, pos } = rev;
  $("s-lances").innerHTML = p.hist.map((h, i) => {
    const t = !h.bot && h.veredito.tipo;
    const cls = rev.palpite !== null && (t === "erro" || t === "grave") ? "mau" : rev.palpite !== null && (t === "otimo" || t === "mate") ? "otimo" : "";
    return `<button class="${cls} ${i === pos - 1 ? "aqui" : ""}" data-i="${i}">${i % 2 === 0 ? `${i / 2 + 1}. ` : ""}${esc(pt(h.lance.san))}</button>`;
  }).join("");
  $("s-lances").querySelectorAll("button").forEach(b => (b.onclick = () => {
    const i = +b.dataset.i;
    if (rev.perguntando) { if (!rev.p.hist[i].bot) responderPalpite(i); return; }
    irPara(i + 1);
  }));
}

function acoesRev() {
  acoes([
    { rotulo: "‹ " + t("Anterior"), acao: () => irPara(rev.pos - 1) },
    { rotulo: t("Próximo") + " ›", acao: () => irPara(rev.pos + 1) },
    ...(rev.momentos.length ? [{ rotulo: t("Rever momentos"), classe: "contorno", acao: () => tentarMomento(0) }] : []),
    { rotulo: rev.p.etapa ? t("Voltar à trilha") : t("Terminar"), classe: "cereja", acao: fecharSessao }
  ]);
}

function tentarMomento(k) {
  rev.k = k;
  const m = rev.momentos[k];
  if (!m) { irPara(rev.p.hist.length, true); coach("feliz", t("Revisão concluída."), t("Agora você pode passear pela partida toda com as setas."), "bom"); return acoesRev(); }
  rev.pos = m.i;
  const j = jogoAte(m.i);
  rev.tentando = { m, j, n: 0 };
  mostrar(j, { minhaCor: rev.p.cor, orientacao: rev.p.cor });
  desenharLancesRev();
  coach("pensa", t("Momento {k} de {n} · lance {l}", { k: k + 1, n: rev.momentos.length, l: Math.floor(m.i / 2) + 1 }), t("Na partida você jogou {lance}. Encontre um lance melhor. Lembre: xeques, capturas, ameaças.", { lance: pt(m.h.lance.san) }), "alerta");
  acoes([{ rotulo: t("Mostrar a resposta"), classe: "contorno", acao: revelar }, { rotulo: t("Pular"), classe: "contorno", acao: () => tentarMomento(k + 1) }]);
}

function revelar() {
  const t = rev.tentando;
  if (!t) return;
  rev.tentando = null;
  mostrar(t.j, { orientacao: rev.p.cor, setas: t.m.h.veredito.setas || [] });
  coach("normal", t.m.h.veredito.titulo, t.m.h.veredito.texto);
  acoes([{ rotulo: rev.k + 1 < rev.momentos.length ? t("Próximo momento") : t("Ver a partida toda"), classe: "cereja", acao: () => tentarMomento(rev.k + 1) }]);
}

async function tentar(o, d) {
  const t = rev?.tentando;
  if (!t) return;
  const fen = t.j.fen();
  const j = new Chess(fen);
  const lance = mover(j, o, d);
  if (!lance) return;
  mostrar(j, { orientacao: rev.p.cor });
  coach("pensa", t("Deixa eu ver…"), "");
  const depois = await motor.analisar(j.fen(), { profundidade: 12 });
  if (rev?.tentando !== t) return;
  const v = julgarLance({ fenAntes: fen, lance, antes: t.m.h.antes, depois });
  t.n++;
  if (v.perda < 90 || v.tipo === "mate") {
    rev.tentando = null;
    coach("feliz", t("Isso mesmo!"), t("{lance} é muito melhor.", { lance: descrever(lance) }) + (v.tipo === "mate" ? " " + t("E ainda dá mate!") : ""), "bom");
    acoes([{ rotulo: rev.k + 1 < rev.momentos.length ? t("Próximo momento") : t("Ver a partida toda"), classe: "cereja", acao: () => tentarMomento(rev.k + 1) }]);
  } else if (t.n >= 2) revelar();
  else {
    await espera(700);
    if (rev?.tentando !== t) return;
    mostrar(t.j, { minhaCor: rev.p.cor, orientacao: rev.p.cor });
    coach("pensa", t("Ainda não é esse."), ["erro", "grave"].includes(v.tipo) ? t("Esse também deixa o adversário em vantagem. Mais uma tentativa?") : t("Melhorou, mas tem algo ainda mais forte. Mais uma tentativa?"), "alerta");
  }
}

// ---------- Partida livre ----------

let corEscolhida = "w", escolhido = null;
function abrirJogar() {
  const p = eu();
  if (!escolhido) {
    const u = Object.entries(p.partidas).sort((a, b) => (b[1].quando || 0) - (a[1].quando || 0))[0];
    escolhido = u ? u[0] : "preguica";
  }
  $("lista-bichos").innerHTML = BICHOS.map(b => {
    const s = p.partidas[b.id];
    return `<button class="bicho" data-id="${b.id}" aria-pressed="${b.id === escolhido}"><div class="arte">${bicho(b.id, "normal", 118)}</div>
      <h3>${esc(t(b.nome))}</h3><small>${b.elo}</small><span class="placar">${s ? placar(s) : esc(t(b.frase))}</span></button>`;
  }).join("");
  $("lista-bichos").querySelectorAll(".bicho").forEach(el => (el.onclick = () => {
    escolhido = el.dataset.id;
    $("lista-bichos").querySelectorAll(".bicho").forEach(x => x.setAttribute("aria-pressed", x === el));
  }));
}
$("cores").querySelectorAll("button").forEach(b => (b.onclick = () => { corEscolhida = b.dataset.cor; $("cores").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); }));
document.querySelectorAll(".toggles .toggle").forEach(t => (t.onclick = () => t.setAttribute("aria-pressed", t.getAttribute("aria-pressed") !== "true")));
const ligado = id => $(id).getAttribute("aria-pressed") === "true";
$("comecar").onclick = () => iniciarPartida({
  bichoId: escolhido, cor: corEscolhida === "?" ? (Math.random() < 0.5 ? "w" : "b") : corEscolhida,
  radar: ligado("op-radar"), comenta: ligado("op-comenta"), voltar: ligado("op-voltar")
});

// ---------- Treino livre ----------

const TEMAS = [["mate de corredor", "Corredor"], ["beijo da morte", "Beijo da morte"], ["duas torres", "Escada"], ["dama e rei", "Dama e rei"], ["mate sufocado", "Sufocado"]];
const placar = s => (LANG === "en" ? `${s.v}W · ${s.e}D · ${s.d}L` : `${s.v}V · ${s.e}E · ${s.d}D`);
function abrirTreinar() {
  const p = eu();
  const dev = devidos(p);
  $("pz-resumo").textContent = t("Sua nota: {nota} · {n} resolvidos sem ajuda", { nota: p.pz.nota, n: Object.values(p.pz.feitos).filter(f => f.ok).length });
  const chips = [
    ...(dev.length ? [{ r: t("Revisões de hoje ({n})", { n: dev.length }), c: "cereja", f: () => rodadaPuzzles({ lista: dev.slice(0, 10), rotulo: t("Revisão"), revisao: true }) }] : []),
    { r: t("Misturado"), c: "tinta", f: () => rodadaPuzzles({ filtro: () => true, n: 10, rotulo: t("Misturado") }) },
    ...[1, 2, 3].map(m => ({ r: t("Mate em {n}", { n: m }), f: () => rodadaPuzzles({ filtro: x => x.mate === m, n: 10, rotulo: t("Mate em {n}", { n: m }) }) })),
    ...TEMAS.filter(([tema]) => PUZZLES.some(x => x.theme === tema)).map(([tema, n]) => ({ r: t(n), f: () => rodadaPuzzles({ filtro: x => x.theme === tema, n: 10, rotulo: t(n) }) }))
  ];
  $("pz-chips").innerHTML = chips.map((c, i) => `<button class="pill ${c.c || ""}" data-i="${i}">${esc(c.r)}</button>`).join("");
  $("pz-chips").querySelectorAll("button").forEach(b => (b.onclick = () => chips[+b.dataset.i].f()));
  $("lista-licoes").innerHTML = LICOES.map((l, i) => `<button class="linha ${p.licoes[l.id] ? "feita" : ""}" data-i="${i}"><span class="n">${p.licoes[l.id] ? "✓" : i + 1}</span><span><b>${esc(l.title)}</b><br><small>${esc(t("{n} passos", { n: l.steps.length }))}</small></span><span aria-hidden="true">›</span></button>`).join("") || `<p class='sub'>${esc(t("As lições ainda não carregaram."))}</p>`;
  $("lista-licoes").querySelectorAll(".linha").forEach(b => (b.onclick = () => rodarLicao(LICOES[+b.dataset.i])));
}

// ---------- Progresso ----------

function abrirEu() {
  const p = eu();
  $("eu-titulo").textContent = t("O progresso de {nome}", { nome: p.nome });
  const concl = ETAPAS.filter(e => etapaOk(p, e)).length;
  const pct = v => Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 100);
  const barras = [1, 2, 3].filter(m => p.pz.temas["m" + m]?.length).map(m => [t("Mate em {n}", { n: m }), p.pz.temas["m" + m]])
    .concat(TEMAS.filter(([tema]) => p.pz.temas[tema]?.length).map(([tema, n]) => [t(n), p.pz.temas[tema]]));
  const vs = BICHOS.filter(b => p.partidas[b.id]).map(b => { const s = p.partidas[b.id]; return `<div class="vsl"><span class="av">${bicho(b.id, "normal", 44)}</span><b>${esc(t(b.nome))}</b><span class="sub">${placar(s)}</span></div>`; }).join("");
  $("painel").innerHTML = `
    <div class="caixa"><h3>${t("Resumo")}</h3><div class="nums">
      <div><b>★ ${p.estrelas}</b><small>${t("estrelas")}</small></div>
      <div><b>${concl}/${ETAPAS.length}</b><small>${t("etapas da trilha")}</small></div>
      <div><b>${p.pz.nota}</b><small>${t("nota de puzzles")}</small></div>
      <div><b>${p.radar.achados || 0}</b><small>${t("mates achados sozinho")}</small></div></div></div>
    <div class="caixa"><h3>${t("Acerto por padrão")}</h3>${barras.map(([n, v]) => `<div class="tema"><div><span>${esc(n)}</span><span>${pct(v)}%</span></div><div class="barrinha"><i style="width:${pct(v)}%"></i></div></div>`).join("") || `<p class='sub'>${t("Resolva alguns puzzles para ver aqui.")}</p>`}</div>
    <div class="caixa"><h3>${t("Partidas")}</h3>${vs || `<p class='sub'>${t("Nenhuma partida ainda.")}</p>`}</div>
    <div class="caixa"><h3>${t("Opções")}</h3><div class="toggles">
      <button class="toggle" id="op-numeros" aria-pressed="${!!p.numeros}"><i></i>${t("Números do motor na revisão")}</button>
      <button class="pill contorno" id="trocar">${t("Trocar de jogador")}</button></div></div>`;
  $("op-numeros").onclick = () => { p.numeros = !p.numeros; salvar(p); abrirEu(); };
  $("trocar").onclick = () => { escolheuNestaVisita = false; location.hash = "#quem"; rota(); };
}

(async () => {
  try {
    const desk = await window.claude?.use?.("desktop");
    if (!desk?.install) return;
    const st = await desk.install.state();
    if (st === "available" || st === "installed") {
      $("instalar").hidden = false;
      $("bt-instalar").textContent = st === "installed" ? t("Abrir o app") : t("Instalar");
      $("bt-instalar").onclick = () => (st === "installed" ? desk.install.open?.() : desk.install.request());
    }
  } catch {}
})();

if (location.search.includes("teste")) window.__t = { get partida() { return partida; }, get rev() { return rev; }, get puzzles() { return PUZZLES; }, get licoes() { return LICOES; }, dados: () => dados };

window.claude?.hot?.snapshot?.(() => ({ atual: dados.atual, escolheu: escolheuNestaVisita }));

document.querySelectorAll(".idioma").forEach(b => (b.onclick = async () => {
  setLang(LANG === "en" ? "pt" : "en");
  LICOES = await carregarLicoes();
  rota();
}));

async function iniciar(d = {}) {
  aplicarHTML();
  carregarLocal();
  if (d.atual && dados.perfis.some(p => p.id === d.atual)) { dados.atual = d.atual; escolheuNestaVisita = !!d.escolheu; }
  if (!dados.atual && dados.perfis.length) dados.atual = dados.perfis[0].id;
  if (dados.perfis.length === 1) escolheuNestaVisita = true;
  await carregarConteudo();
  rota();
  ligarBanco();
}
window.claude?.hot?.ready ? window.claude.hot.ready(iniciar) : iniciar(window.claude?.hot?.data ?? {});
