// junta os jsonl dos workers, filtra, dá tema e ordena
const fs = require("fs")
const path = require("path")
const { Chess, playLine, theme } = require("./lib.js")

const genDir = path.join(__dirname, "gen")
let all = []
for (const f of fs.readdirSync(genDir).filter(f => f.endsWith(".jsonl") && f !== "test.jsonl"))
  all.push(...fs.readFileSync(path.join(genDir, f), "utf8").trim().split("\n").map(JSON.parse))

const bad = fs.existsSync(path.join(genDir, "bad.json")) ? new Set(JSON.parse(fs.readFileSync(path.join(genDir, "bad.json")))) : new Set()
all = all.filter(p => !bad.has(p.fen))
const seen = new Set()
const placement = fen => fen.split(" ")[0] + fen.split(" ")[1]
all = all.filter(p => { const k = placement(p.fen); if (seen.has(k)) return false; seen.add(k); return true })
all.forEach(p => (p.theme = theme(p)))

const target = { 1: 120, 2: 100, 3: 50 }
let out = []
for (const n of [1, 2, 3]) {
  let pool = all.filter(p => p.mate === n)
  // prefere linhas com todos os lances únicos e posições com mais peças
  const score = p => (p.allUnique ? 0 : 100) + (n > 1 && p.pieces < 8 ? 50 : 0) + (p.theme !== "xeque-mate" ? -10 : 0)
  if (n === 1) {
    // poucas posições simples de final, o resto com 8+ peças
    const small = pool.filter(p => p.pieces < 8).slice(0, 25)
    const big = pool.filter(p => p.pieces >= 8)
    pool = [...small, ...big]
  }
  pool.sort((a, b) => score(a) - score(b))
  const chosen = pool.slice(0, target[n])
  chosen.sort((a, b) => a.pieces - b.pieces)
  out.push(...chosen)
}

const counters = { 1: 0, 2: 0, 3: 0 }
out = out.map(p => {
  counters[p.mate]++
  return { id: `m${p.mate}-${String(counters[p.mate]).padStart(3, "0")}`, fen: p.fen, solution: p.solution, mate: p.mate, theme: p.theme, color: p.color }
})

// posições construídas em volta dos padrões de corredor e sufocado
const cons = JSON.parse(fs.readFileSync(path.join(genDir, "constructed.json")))
const cnum = { "mate de corredor": 0, "mate sufocado": 0 }
for (const p of cons) {
  const k = placement(p.fen)
  if (seen.has(k)) continue
  seen.add(k)
  const pre = p.theme === "mate sufocado" ? "s" : "c"
  cnum[p.theme]++
  out.push({ id: `${pre}-${String(cnum[p.theme]).padStart(3, "0")}`, fen: p.fen, solution: p.solution, mate: p.mate, theme: p.theme, color: p.color })
}
const nPieces = fen => fen.split(" ")[0].replace(/[^a-z]/gi, "").length
out.sort((a, b) => a.mate - b.mate || nPieces(a.fen) - nPieces(b.fen))
fs.writeFileSync(path.join(__dirname, "../content/puzzles.json"), JSON.stringify(out, null, 1))
const tally = {}
out.forEach(p => (tally[p.theme] = (tally[p.theme] || 0) + 1))
console.log("counts", counters, "themes", tally)
console.log("colors", out.filter(p => p.color === "w").length, "w /", out.filter(p => p.color === "b").length, "b")
console.log("not allUnique among chosen:", all.filter(p => !p.allUnique).length, "in pool")
