// O motor é um Stockfish rodando num Web Worker. Uma fila garante uma busca por vez.

export function criarMotor() {
  const worker = new Worker("engine/stockfish-19-lite-single.js");
  let ouvintes = [];
  let fila = Promise.resolve();
  let opcoes = {};

  worker.onmessage = e => {
    const linha = typeof e.data === "string" ? e.data : "";
    ouvintes = ouvintes.filter(f => !f(linha));
  };

  const mandar = c => worker.postMessage(c);
  const esperar = teste => new Promise(ok => ouvintes.push(l => (teste(l) ? (ok(), true) : false)));

  const pronto = (async () => {
    const a = esperar(l => l === "uciok"); mandar("uci"); await a;
    const b = esperar(l => l === "readyok"); mandar("isready"); await b;
  })();

  async function opcao(nome, valor) {
    if (opcoes[nome] === valor) return;
    opcoes[nome] = valor;
    mandar(`setoption name ${nome} value ${valor}`);
  }

  function lerInfo(linha, linhas) {
    const pv = linha.match(/ multipv (\d+)/);
    const sc = linha.match(/ score (cp|mate) (-?\d+)/);
    const mv = linha.match(/ pv (.+)$/);
    if (!sc || !mv) return;
    const i = pv ? +pv[1] - 1 : 0;
    linhas[i] = {
      lance: mv[1].split(" ")[0],
      pv: mv[1].split(" "),
      cp: sc[1] === "cp" ? +sc[2] : null,
      mate: sc[1] === "mate" ? +sc[2] : null
    };
  }

  // Avalia uma posição. Os placares são do ponto de vista de quem joga.
  function analisar(fen, { profundidade = 10, multipv = 1, elo = null, tempo = null } = {}) {
    const tarefa = fila.then(async () => {
      await pronto;
      await opcao("MultiPV", multipv);
      if (elo) { await opcao("UCI_LimitStrength", "true"); await opcao("UCI_Elo", elo); }
      else await opcao("UCI_LimitStrength", "false");
      const linhas = [];
      const fim = new Promise(ok => ouvintes.push(l => {
        if (l.startsWith("info") && l.includes(" pv ")) lerInfo(l, linhas);
        if (l.startsWith("bestmove")) { ok(l.split(" ")[1]); return true; }
        return false;
      }));
      mandar("position fen " + fen);
      mandar(tempo ? `go movetime ${tempo}` : `go depth ${profundidade}`);
      const melhor = await fim;
      return { melhor, linhas: linhas.filter(Boolean) };
    });
    fila = tarefa.catch(() => {});
    return tarefa;
  }

  function parar() { mandar("stop"); }

  return { analisar, parar, pronto };
}

// Transforma o placar em número de centipeões, com mates virando valores enormes.
export function nota(linha) {
  if (!linha) return 0;
  if (linha.mate !== null) return linha.mate > 0 ? 100000 - linha.mate * 100 : -100000 - linha.mate * 100;
  return linha.cp;
}
