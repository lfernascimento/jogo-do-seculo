// worker: joga partidas amadoras e caça mates em 1, 2 e 3
const fs = require("fs")
const mk = require("./sf.js")
const { Chess, parseInfo, mateMoves, theme } = require("./lib.js")
const themedOnly = process.argv[5] === "themed"

const [, , seedArg, outFile, secondsArg] = process.argv
let seed = +seedArg || 1
const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 }
const pick = arr => arr[Math.floor(rand() * arr.length)]
const deadline = Date.now() + (+secondsArg || 240) * 1000
const quota = themedOnly ? { 1: 30, 2: 30, 3: 30 } : { 1: 80, 2: 70, 3: 45 }
const got = { 1: 0, 2: 0, 3: 0 }
const seen = new Set()

const placement = fen => fen.split(" ")[0]
const pieceCount = fen => placement(fen).replace(/[^a-zA-Z]/g, "").length
const queens = fen => {
  const p = placement(fen)
  return Math.max((p.match(/Q/g) || []).length, (p.match(/q/g) || []).length)
}

async function search(e, fen, depth, multipv) {
  e.send("setoption name MultiPV value " + multipv)
  return parseInfo(await e.go(fen, "depth " + depth))
}

const mateScore = r => (r && r.score.mate !== undefined ? r.score.mate : null)

// constrói a linha completa; retorna null se o primeiro lance não for único
async function buildLine(e, fen, n) {
  const c = new Chess(fen)
  const line = []
  let allUnique = true
  for (let k = n; k >= 1; k--) {
    const cur = c.fen()
    let move
    if (k === 1) {
      const mm = mateMoves(cur)
      if (mm.length === 0) return null
      if (mm.length > 1) { if (n === 1) return null; allUnique = false }
      move = mm[0]
    } else {
      const res = await search(e, cur, 16, 2)
      if (mateScore(res[0]) !== k) return null
      const second = mateScore(res[1])
      if (second !== null && second > 0 && second <= k) {
        if (k === n) return null
        allUnique = false
      }
      move = res[0].move
    }
    c.move({ from: move.slice(0, 2), to: move.slice(2, 4), promotion: move[4] })
    line.push(move)
    if (k === 1) break
    const def = await search(e, c.fen(), 14, 1)
    if (mateScore(def[0]) !== -(k - 1)) return null
    c.move({ from: def[0].move.slice(0, 2), to: def[0].move.slice(2, 4), promotion: def[0].move[4] })
    line.push(def[0].move)
  }
  if (!c.isCheckmate()) return null
  return { line, allUnique }
}

async function tryPuzzle(e, fen, n, out) {
  if (got[n] >= quota[n]) return false
  const key = placement(fen) + fen.split(" ")[1]
  if (seen.has(key)) return false
  if (queens(fen) >= 3) return false
  const c = new Chess(fen)
  if (c.moves().length < 3) return false
  const built = await buildLine(e, fen, n)
  if (!built) return false
  seen.add(key)
  if (themedOnly && !["mate de corredor", "mate sufocado"].includes(theme({ fen, solution: built.line }))) return false
  got[n]++
  const rec = { fen, solution: built.line, mate: n, color: fen.split(" ")[1], pieces: pieceCount(fen), allUnique: built.allUnique }
  fs.appendFileSync(out, JSON.stringify(rec) + "\n")
  return true
}

function chooseMove(c, res) {
  const legal = c.moves({ verbose: true })
  if (rand() < 0.08) return pick(legal).lan
  const sc = r => (r.score.mate !== undefined ? (r.score.mate > 0 ? 10000 - r.score.mate : -10000 - r.score.mate) : r.score.cp)
  const best = res[0]
  if (best.score.mate > 0 && rand() < 0.5) return best.move
  const temp = 60 + rand() * 120
  const w = res.map(r => Math.exp((sc(r) - sc(best)) / temp))
  let x = rand() * w.reduce((a, b) => a + b, 0)
  for (let i = 0; i < res.length; i++) { x -= w[i]; if (x <= 0) return res[i].move }
  return best.move
}

;(async () => {
  const e = await mk()
  let games = 0
  while (Date.now() < deadline && (got[1] < quota[1] || got[2] < quota[2] || got[3] < quota[3])) {
    games++
    const c = new Chess()
    const opening = 2 + Math.floor(rand() * 5)
    for (let i = 0; i < opening; i++) c.move(pick(c.moves()))
    let found = 0, lastFound = -99
    for (let ply = opening; ply < 180 && !c.isGameOver() && Date.now() < deadline; ply++) {
      const fen = c.fen()
      const res = await search(e, fen, 6 + Math.floor(rand() * 4), 4)
      if (!res.length) break
      if (found < 2 && ply - lastFound > 4) {
        const ms = mateScore(res[0])
        let n = null
        if (ms === 1) n = mateMoves(fen).length === 1 ? 1 : null
        else if (ms === 2 || ms === 3) n = ms
        if (n && (await tryPuzzle(e, fen, n, outFile))) { found++; lastFound = ply }
      }
      const mv = chooseMove(c, res)
      c.move({ from: mv.slice(0, 2), to: mv.slice(2, 4), promotion: mv[4] })
    }
  }
  console.log(`seed ${seedArg}: games ${games}, got`, got)
  e.quit()
  process.exit(0)
})()
