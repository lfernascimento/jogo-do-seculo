import { Chess } from "./lib/chess.js";
import { nota } from "./motor.js";
import { t, LANG } from "./i18n.js";

export const VALOR = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const NOME_PT = { p: "peão", n: "cavalo", b: "bispo", r: "torre", q: "dama", k: "rei" };
const NOME_EN = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };
export const nomePeca = p => (LANG === "en" ? NOME_EN : NOME_PT)[p];
const ARTIGO = { p: "o", n: "o", b: "o", r: "a", q: "a", k: "o" };
const SEU = { p: "seu", n: "seu", b: "seu", r: "sua", q: "sua", k: "seu" };

export const nomeCom = (p, artigo = true) => (artigo ? (LANG === "en" ? "the" : ARTIGO[p]) + " " : "") + nomePeca(p);
const seu = p => (LANG === "en" ? "your" : SEU[p]);
const maiusc = s => s[0].toUpperCase() + s.slice(1);

export function descrever(lance) {
  if (lance.san.startsWith("O-O-O")) return t("roque grande");
  if (lance.san.startsWith("O-O")) return t("roque pequeno");
  let s = t("{Peca} de {de} para {para}", { Peca: maiusc(nomePeca(lance.piece)), de: lance.from, para: lance.to });
  if (lance.captured) s += t(", capturando {peca}", { peca: nomeCom(lance.captured) });
  if (lance.promotion) s += t(", virando {peca}", { peca: nomePeca(lance.promotion) });
  return s;
}

export function uciParaLance(fen, uci) {
  const c = new Chess(fen);
  try { return c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || "q" }); } catch { return null; }
}

// Peças de uma cor que estão atacadas e mal defendidas.
export function penduradas(jogo, cor) {
  const outra = cor === "w" ? "b" : "w";
  const lista = [];
  for (const fila of jogo.board()) for (const casa of fila) {
    if (!casa || casa.color !== cor || casa.type === "k") continue;
    const atacantes = jogo.attackers(casa.square, outra);
    if (!atacantes.length) continue;
    const defensores = jogo.attackers(casa.square, cor);
    const menor = Math.min(...atacantes.map(q => VALOR[jogo.get(q).type]));
    if (!defensores.length || menor < VALOR[casa.type]) lista.push({ casa: casa.square, tipo: casa.type, atacantes });
  }
  return lista.sort((a, b) => VALOR[b.tipo] - VALOR[a.tipo]);
}

// Garfo: depois do lance, a peça que se moveu ataca duas ou mais peças valiosas.
function garfo(jogoDepois, lance) {
  const alvos = [];
  const cor = lance.color, outra = cor === "w" ? "b" : "w";
  for (const fila of jogoDepois.board()) for (const casa of fila) {
    if (!casa || casa.color !== outra) continue;
    if (casa.type !== "k" && VALOR[casa.type] < 3) continue;
    if (jogoDepois.attackers(casa.square, cor).includes(lance.to)) alvos.push(casa);
  }
  return alvos.length >= 2 ? alvos : null;
}

// Dá um veredito sobre um lance, com o porquê.
export function julgarLance(args) {
  const v = julgar(args);
  v.perda = Math.max(0, nota(args.antes.linhas[0]) + nota(args.depois.linhas[0]));
  return v;
}

function julgar({ fenAntes, lance, antes, depois }) {
  const jogo = new Chess(lance.after);
  const cor = lance.color;
  const melhorAntes = antes.linhas[0];
  const notaAntes = nota(melhorAntes);
  const notaDepois = -nota(depois.linhas[0]);
  const perda = Math.max(0, notaAntes - notaDepois);
  const foiOMelhor = melhorAntes && melhorAntes.lance === lance.lan;
  const melhor = melhorAntes ? uciParaLance(fenAntes, melhorAntes.lance) : null;
  const setaMelhor = melhor ? [[melhor.from, melhor.to, "green"]] : [];

  if (jogo.isCheckmate()) return { tipo: "mate", titulo: t("Xeque-mate!"), texto: t("O rei não pode fugir, ninguém pode bloquear e ninguém pode capturar a peça que dá xeque. Fim de jogo!") };

  const adv = depois.linhas[0];
  const resposta = adv ? uciParaLance(lance.after, adv.lance) : null;

  if (melhorAntes?.mate > 0 && !(adv?.mate < 0)) {
    return {
      tipo: "grave", titulo: t("Tinha xeque-mate em {n}!", { n: melhorAntes.mate }),
      texto: t("{lance} levava ao mate. Dica para a próxima: antes de jogar, olhe todos os xeques que você pode dar. O mate quase sempre começa com um xeque.", { lance: melhor ? descrever(melhor) : t("Outro lance") }),
      setas: setaMelhor
    };
  }
  if (adv?.mate > 0 && !(melhorAntes?.mate < 0)) {
    return {
      tipo: "grave", titulo: t("Cuidado: agora o adversário tem mate!"),
      texto: t(resposta ? "Depois desse lance, o adversário consegue dar xeque-mate em {n}, começando com {lance}. Antes de jogar, pergunte: \"o que o meu adversário quer fazer agora?\"" : "Depois desse lance, o adversário consegue dar xeque-mate em {n}. Antes de jogar, pergunte: \"o que o meu adversário quer fazer agora?\"", { n: adv.mate, lance: resposta ? descrever(resposta).toLowerCase() : "" }),
      setas: resposta ? [[resposta.from, resposta.to, "red"]] : []
    };
  }

  if (perda >= 200) {
    let porque = "";
    const minhas = penduradas(jogo, cor);
    if (resposta?.captured) {
      porque = t("Agora o adversário pode jogar {lance}.", { lance: descrever(resposta).toLowerCase() });
      const g = garfo(new Chess(resposta.after), resposta);
      if (g) porque = t("O adversário pode fazer um garfo: {peca} em {casa} ataca {alvos} ao mesmo tempo.", { peca: nomeCom(resposta.piece), casa: resposta.to, alvos: g.map(c => nomeCom(c.type)).join(t(" e ")) });
    } else if (resposta) {
      const g = garfo(new Chess(resposta.after), resposta);
      if (g) porque = t("O adversário pode fazer um garfo com {peca} em {casa}, atacando {alvos} ao mesmo tempo.", { peca: nomeCom(resposta.piece), casa: resposta.to, alvos: g.map(c => nomeCom(c.type)).join(t(" e ")) });
      else if (minhas.length) porque = t("{Seu} {peca} em {casa} ficou sem proteção suficiente.", { Seu: maiusc(seu(minhas[0].tipo)), peca: nomePeca(minhas[0].tipo), casa: minhas[0].casa });
      else porque = t("O adversário ganha vantagem com {lance}.", { lance: descrever(resposta).toLowerCase() });
    }
    return {
      tipo: "erro", titulo: t("Esse lance perde material"),
      texto: `${porque} ${melhor ? t("Melhor era {lance}.", { lance: descrever(melhor).toLowerCase() }) : ""}`.trim(),
      setas: [...(resposta ? [[resposta.from, resposta.to, "red"]] : []), ...setaMelhor]
    };
  }
  if (perda >= 90) {
    return { tipo: "impreciso", titulo: t("Dava para fazer melhor"), texto: melhor ? `${t("{lance} era mais forte.", { lance: descrever(melhor) })} ${dicaGeral(fenAntes, melhor)}`.trim() : "", setas: setaMelhor };
  }

  const elogio = foiOMelhor ? t("Esse era o melhor lance!") : t("Bom lance.");
  let extra = "";
  if (lance.captured) extra = t("Você ganhou {peca}.", { peca: nomeCom(lance.captured) });
  else if (lance.san.startsWith("O-O")) extra = t("O roque protege o rei e traz a torre para o jogo.");
  else if (lance.san.includes("+")) extra = t("Xeque! Agora o adversário é obrigado a responder.");
  return { tipo: foiOMelhor ? "otimo" : "bom", titulo: elogio, texto: extra.trim() };
}

function dicaGeral(fen, lance) {
  if (lance.captured) return t("Ele captura {peca}.", { peca: nomeCom(lance.captured) });
  if (lance.san.includes("+")) return t("Ele dá xeque e obriga o adversário a responder.");
  if (lance.san.startsWith("O-O")) return t("Fazer o roque deixa o rei seguro.");
  if (["n", "b"].includes(lance.piece) && "18".includes(lance.from[1])) return t("Ele desenvolve uma peça que ainda estava parada.");
  if ("de".includes(lance.to[0]) && "45".includes(lance.to[1])) return t("Ele ajuda a controlar o centro.");
  return "";
}

// O radar procura mate para quem vai jogar.
export function mensagemRadar(analise) {
  const l = analise.linhas[0];
  if (l?.mate > 0 && l.mate <= 3) return { mate: l.mate, lance: l.lance };
  return null;
}

// Resumo da revisão: momentos que mais mudaram a partida.
export function momentosChave(jogadas, corDoAluno) {
  return jogadas
    .map((j, i) => ({ ...j, i }))
    .filter(j => j.lance.color === corDoAluno && j.veredito && ["grave", "erro", "impreciso"].includes(j.veredito.tipo))
    .sort((a, b) => (b.perda ?? 0) - (a.perda ?? 0))
    .slice(0, 5)
    .sort((a, b) => a.i - b.i);
}
