const { Chess } = require("chess.js")

function parseInfo(lines) {
  const byPv = {}
  for (const l of lines) {
    if (!l.startsWith("info") || !l.includes(" pv ") || !l.includes(" score ")) continue
    const t = l.split(" ")
    const pvIdx = t.indexOf("multipv")
    const k = pvIdx >= 0 ? +t[pvIdx + 1] : 1
    const s = t.indexOf("score")
    const score = t[s + 1] === "mate" ? { mate: +t[s + 2] } : { cp: +t[s + 2] }
    const depth = +t[t.indexOf("depth") + 1]
    const pv = t.slice(t.indexOf("pv") + 1)
    byPv[k] = { depth, score, pv, move: pv[0] }
  }
  return Object.keys(byPv).sort((a, b) => a - b).map(k => byPv[k])
}

function mateMoves(fen) {
  const c = new Chess(fen)
  const out = []
  for (const m of c.moves({ verbose: true })) {
    c.move(m)
    if (c.isCheckmate()) out.push(m.lan)
    c.undo()
  }
  return out
}

function playLine(fen, line) {
  const c = new Chess(fen)
  for (const uci of line) {
    const m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
    if (!m) throw new Error("illegal " + uci)
  }
  return c
}

const isSquare = s => /^[a-h][1-8]$/.test(s)

const files = "abcdefgh"
const sqName = (r, c) => files[c] + (8 - r)
const neighbors = sq => {
  const f = files.indexOf(sq[0]), r = +sq[1], out = []
  for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) {
    if (!df && !dr) continue
    const nf = f + df, nr = r + dr
    if (nf >= 0 && nf < 8 && nr >= 1 && nr <= 8) out.push(files[nf] + nr)
  }
  return out
}

function theme(p) {
  const c = playLine(p.fen, p.solution)
  const last = p.solution[p.solution.length - 1]
  const to = last.slice(2, 4)
  const mover = c.get(to)
  const att = mover.color, def = att === "w" ? "b" : "w"
  let kingSq
  const pieces = { w: [], b: [] }
  c.board().forEach((row, r) => row.forEach((x, f) => {
    if (!x) return
    pieces[x.color].push(x.type)
    if (x.type === "k" && x.color === def) kingSq = sqName(r, f)
  }))
  const nb = neighbors(kingSq)
  const ownAround = nb.filter(s => { const x = c.get(s); return x && x.color === def }).length
  const backRank = def === "w" ? "1" : "8"
  const forward = def === "w" ? 1 : -1
  const nonPawn = col => pieces[col].filter(t => t !== "k" && t !== "p")

  if (mover.type === "n" && ownAround === nb.length) return "mate sufocado"
  if ((mover.type === "r" || mover.type === "q") && kingSq[1] === backRank && to[1] === backRank) {
    const front = nb.filter(s => +s[1] === +backRank + forward)
    if (front.every(s => { const x = c.get(s); return x && x.color === def })) return "mate de corredor"
  }
  if (nonPawn(att).join("") === "q" && nonPawn(def).length === 0 && mover.type === "q") return "dama e rei"
  if (mover.type === "q" && nb.includes(to) && c.attackers(to, att).length > 0) return "beijo da morte"
  const edge = /[ah]/.test(kingSq[0]) || /[18]/.test(kingSq[1])
  if (mover.type === "r" && edge && nonPawn(att).sort().join("") === "rr") return "duas torres"
  return "xeque-mate"
}

module.exports = { Chess, parseInfo, mateMoves, playLine, isSquare, theme }
