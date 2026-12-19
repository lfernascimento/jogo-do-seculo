// monta posições naturais em volta dos padrões de corredor e sufocado e filtra com chess.js + Stockfish
const fs = require("fs")
const path = require("path")
const mk = require("./sf.js")
const { Chess, parseInfo, mateMoves, theme } = require("./lib.js")

let seed = 4242
const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 }
const pick = a => a[Math.floor(rand() * a.length)]
const files = "abcdefgh"
const deadline = Date.now() + 7 * 60 * 1000

function toFen(board, turn) {
  const rows = []
  for (let r = 8; r >= 1; r--) {
    let row = "", empty = 0
    for (let f = 0; f < 8; f++) {
      const p = board[files[f] + r]
      if (p) { if (empty) row += empty; empty = 0; row += p } else empty++
    }
    if (empty) row += empty
    rows.push(row)
  }
  return rows.join("/") + ` ${turn} - - 0 1`
}

// espelha: troca cores e vira o tabuleiro, para o defensor ser as brancas
function mirror(fen) {
  const [place, turn] = fen.split(" ")
  const p = place.split("/").reverse().join("/").replace(/[a-z]/gi, ch => (ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase()))
  return `${p} ${turn === "w" ? "b" : "w"} - - 0 1`
}
const flipFiles = fen => {
  const [place, ...rest] = fen.split(" ")
  return [place.split("/").map(row => row.replace(/\d/g, d => "1".repeat(+d)).split("").reverse().join("").replace(/1+/g, m => m.length)).join("/"), ...rest].join(" ")
}

function emptySquares(board, ranks) {
  const out = []
  for (const r of ranks) for (const f of files) if (!board[f + r]) out.push(f + r)
  return out
}
function place(board, piece, ranks) {
  const sq = emptySquares(board, ranks)
  if (sq.length) board[pick(sq)] = piece
}

// defensor sempre preto aqui; depois espelhamos metade
function backRankPosition() {
  const b = {}
  const kf = pick([6, 6, 6, 7, 5, 1, 2])
  b[files[kf] + 8] = "k"
  for (let f = kf - 1; f <= kf + 1; f++) if (f >= 0 && f < 8) b[files[f] + 7] = "p"
  const otherPawnFiles = [0, 1, 2, 3, 4, 5, 6, 7].filter(f => Math.abs(f - kf) > 1)
  for (let i = 0; i < 2 + Math.floor(rand() * 3); i++) { const f = pick(otherPawnFiles); b[files[f] + pick([7, 6, 6, 5])] = b[files[f] + 7] ? b[files[f] + 7] : "p" }
  const wk = pick(["g1", "h1", "f1", "b1", "c1"])
  b[wk] = "K"
  const wkf = files.indexOf(wk[0])
  for (let f = wkf - 1; f <= wkf + 1; f++) if (f >= 0 && f < 8 && rand() < 0.85) b[files[f] + pick([2, 2, 2, 3])] = "P"
  for (let i = 0; i < Math.floor(rand() * 3); i++) place(b, "P", [3, 4])
  const two = rand() < 0.5
  // atacantes
  place(b, pick(["R", "R", "Q"]), [1, 2, 3, 4, 5])
  if (two) place(b, pick(["R", "Q", "R"]), [1, 2, 3, 4, 5, 6])
  if (rand() < 0.5) place(b, pick(["B", "N"]), [2, 3, 4])
  // peças pretas
  if (two) place(b, pick(["r", "r", "q"]), [8])
  for (let i = 0; i < 1 + Math.floor(rand() * 3); i++) place(b, pick(["r", "b", "n", "q", "b", "n"]), [4, 5, 6])
  return b
}

function smotheredPosition() {
  const b = {}
  b.h8 = "k"; b.g7 = "p"; b.h7 = "p"
  if (rand() < 0.6) b.g8 = "r"; else b.f8 = "r"
  for (let i = 0; i < 2 + Math.floor(rand() * 3); i++) place(b, "p", [6, 7])
  for (let i = 0; i < 1 + Math.floor(rand() * 2); i++) place(b, pick(["r", "b", "n", "q"]), [5, 6, 7, 8])
  const wk = pick(["g1", "h1", "b1", "c1"])
  b[wk] = "K"
  const wkf = files.indexOf(wk[0])
  for (let f = wkf - 1; f <= wkf + 1; f++) if (f >= 0 && f < 8 && rand() < 0.85) b[files[f] + 2] = "P"
  for (let i = 0; i < 1 + Math.floor(rand() * 3); i++) place(b, "P", [3, 4])
  // cavalo perto de f7/g6
  place(b, "N", pick([[5], [6], [4, 5]]))
  if (rand() < 0.8) place(b, "Q", [2, 3, 4, 5, 6])
  if (rand() < 0.4) place(b, pick(["R", "B"]), [1, 2, 3])
  return b
}

function legal(fen) {
  let c
  try { c = new Chess(fen) } catch { return null }
  const pl = fen.split(" ")[0]
  if ((pl.match(/Q/g) || []).length > 1 || (pl.match(/q/g) || []).length > 1) return null
  if ((pl.match(/P/g) || []).length > 8 || (pl.match(/p/g) || []).length > 8) return null
  if ((pl.match(/[RNB]/g) || []).length > 5 || (pl.match(/[rnb]/g) || []).length > 5) return null
  if (/[pP]/.test(fen.split(" ")[0].split("/")[0] + fen.split(" ")[0].split("/")[7])) return null
  const p = fen.split(" "); p[1] = p[1] === "w" ? "b" : "w"
  try { if (new Chess(p.join(" ")).inCheck()) return null } catch { return null }
  if (c.inCheck() || c.moves().length < 5) return null
  return c
}

async function search(e, fen, depth, multipv) {
  e.send("setoption name MultiPV value " + multipv)
  return parseInfo(await e.go(fen, "depth " + depth))
}

async function line2(e, fen) {
  e.send("ucinewgame")
  const r = await search(e, fen, 18, 2)
  if (!r[0] || r[0].score.mate !== 2) return null
  if (r[1] && r[1].score.mate > 0 && r[1].score.mate <= 2) return null
  const c = new Chess(fen)
  const mv = u => c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] })
  mv(r[0].move)
  const d = await search(e, c.fen(), 14, 1)
  if (d[0].score.mate !== -1) return null
  mv(d[0].move)
  const mm = mateMoves(c.fen())
  if (!mm.length) return null
  return [r[0].move, d[0].move, mm[0]]
}

;(async () => {
  const e = await mk()
  const want = { "mate de corredor": { 1: 16, 2: 10 }, "mate sufocado": { 1: 7, 2: 7 } }
  const got = { "mate de corredor": { 1: [], 2: [] }, "mate sufocado": { 1: [], 2: [] } }
  const seen = new Set()
  const usedShape = new Set()
  let tries = 0
  const done = () => Object.keys(want).every(t => [1, 2].every(n => got[t][n].length >= want[t][n]))
  while (!done() && Date.now() < deadline) {
    tries++
    const kind = rand() < 0.55 ? "mate de corredor" : "mate sufocado"
    let fen = toFen(kind === "mate de corredor" ? backRankPosition() : smotheredPosition(), "w")
    if (rand() < 0.5) fen = flipFiles(fen)
    if (rand() < 0.5) fen = mirror(fen)
    const key = fen.split(" ")[0]
    if (seen.has(key)) continue
    seen.add(key)
    const c = legal(fen)
    if (!c) continue
    const pieces = key.replace(/[^a-z]/gi, "").length
    if (pieces < 8) continue
    const mm = mateMoves(fen)
    let rec = null
    if (mm.length === 1) {
      if (got[kind][1].length >= want[kind][1]) continue
      const sol = [mm[0]]
      if (theme({ fen, solution: sol }) === kind) rec = { fen, solution: sol, mate: 1 }
    } else if (mm.length === 0 && got[kind][2].length < want[kind][2]) {
      const q = await search(e, fen, 8, 1)
      if (!q[0] || q[0].score.mate !== 2) continue
      const sol = await line2(e, fen)
      if (sol && theme({ fen, solution: sol }) === kind) rec = { fen, solution: sol, mate: 2 }
    }
    if (!rec) continue
    // variedade: não repetir o mesmo desenho (lance + casa do rei)
    const shape = kind + rec.solution.join("") + fen.split(" ")[1]
    if (usedShape.has(shape)) continue
    usedShape.add(shape)
    got[kind][rec.mate].push({ ...rec, color: fen.split(" ")[1], theme: kind, pieces })
  }
  e.quit()
  const out = []
  for (const t of Object.keys(got)) for (const n of [1, 2]) out.push(...got[t][n])
  fs.writeFileSync(path.join(__dirname, "gen/constructed.json"), JSON.stringify(out))
  console.log("tries", tries, Object.fromEntries(Object.entries(got).map(([t, v]) => [t, { 1: v[1].length, 2: v[2].length }])))
  process.exit(0)
})()
