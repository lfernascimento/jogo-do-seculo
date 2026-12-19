// mate sufocado em 2 no desenho clássico: dama se entrega em g8, torre come, cavalo dá mate em f7
const fs = require("fs")
const mk = require("./sf.js")
const { Chess, parseInfo, mateMoves, theme } = require("./lib.js")

const bases = [
  { q: "c4", r: "f8", extra: "a7 b7 c6 d6 e5 a8:r c8:b", w: "a2 b2 c3 e4 f2 g2 h2 d1:R" },
  { q: "d5", r: "e8", extra: "a7 b6 c7 f6 d8:q b8:n", w: "a2 b2 c2 e4 g2 h2 f1:R" },
  { q: "b3", r: "d8", extra: "a6 b7 c7 f6 c8:b a8:r", w: "a3 b2 c3 d4 f2 g2 h3 e1:R" },
  { q: "e6", r: "f8", extra: "a7 b7 c7 d6 a8:r d7:b", w: "a2 b2 c2 d4 f4 g2 h2 c1:B" },
  { q: "a2", r: "c8", extra: "a6 b7 d6 e5 f6 e7:b", w: "b2 c3 e4 f2 g2 h2 d1:R" },
  { q: "c4", r: "e8", extra: "a6 b5 c7 d6 b8:n d7:b", w: "a2 b2 c2 e4 f3 g2 h2 d1:R" }
]
const sqs = s => s.split(" ").filter(Boolean)
function build(b) {
  const board = {}
  board.h8 = "k"; board.g7 = "p"; board.h7 = "p"; board.h6 = "N"; board[b.q] = "Q"; board[b.r] = "r"; board.g1 = "K"
  for (const t of sqs(b.extra)) { const [s, p] = t.split(":"); board[s] = p || "p" }
  for (const t of sqs(b.w)) { const [s, p] = t.split(":"); board[s] = p || "P" }
  const files = "abcdefgh"; const rows = []
  for (let r = 8; r >= 1; r--) { let row = "", e = 0; for (const f of files) { const p = board[f + r]; if (p) { if (e) row += e; e = 0; row += p } else e++ } if (e) row += e; rows.push(row) }
  return rows.join("/") + " w - - 0 1"
}
const mirror = fen => { const [p, t] = fen.split(" "); return p.split("/").reverse().join("/").replace(/[a-z]/gi, c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()) + " " + (t === "w" ? "b" : "w") + " - - 0 1" }
const flip = fen => { const [p, ...r] = fen.split(" "); return [p.split("/").map(x => x.replace(/\d/g, d => "1".repeat(+d)).split("").reverse().join("").replace(/1+/g, m => m.length)).join("/"), ...r].join(" ") }
;(async () => {
  const e = await mk()
  const out = []
  for (const [i, b] of bases.entries()) {
    let fen = build(b)
    if (i % 2) fen = mirror(fen)
    if (i % 3 === 1) fen = flip(fen)
    try { new Chess(fen) } catch (err) { console.log("bad", fen); continue }
    if (mateMoves(fen).length) { console.log("has m1", fen); continue }
    e.send("ucinewgame"); e.send("setoption name MultiPV value 2")
    const r = parseInfo(await e.go(fen, "depth 18"))
    if (r[0].score.mate !== 2 || (r[1] && r[1].score.mate > 0 && r[1].score.mate <= 2)) { console.log("not unique", fen, JSON.stringify(r.map(x => [x.move, x.score]))); continue }
    const c = new Chess(fen); const mv = u => c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] })
    mv(r[0].move)
    e.send("setoption name MultiPV value 1")
    const d = parseInfo(await e.go(c.fen(), "depth 14"))
    if (d[0].score.mate !== -1) { console.log("defense", fen); continue }
    mv(d[0].move)
    const sol = [r[0].move, d[0].move, mateMoves(c.fen())[0]]
    const th = theme({ fen, solution: sol })
    console.log(th, fen, sol.join(" "))
    if (th === "mate sufocado") out.push({ fen, solution: sol, mate: 2, color: fen.split(" ")[1], theme: th, pieces: fen.split(" ")[0].replace(/[^a-z]/gi, "").length })
  }
  e.quit()
  const all = JSON.parse(fs.readFileSync(__dirname + "/gen/constructed.json"))
  fs.writeFileSync(__dirname + "/gen/constructed.json", JSON.stringify([...all.filter(p => !(p.theme === "mate sufocado" && p.mate === 2)), ...out]))
  console.log("added", out.length)
  process.exit(0)
})()
