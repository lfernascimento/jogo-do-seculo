// confere cada puzzle: lances legais, termina em mate, primeiro lance único
const mk = require("./sf.js")
const { Chess, parseInfo, mateMoves, playLine } = require("./lib.js")
const puzzles = require("../content/puzzles.json")

const errors = []
const fail = (p, msg) => errors.push(`${p.id}: ${msg}`)

function staticChecks(p, ids, places) {
  if (ids.has(p.id)) fail(p, "id repetido")
  ids.add(p.id)
  const place = p.fen.split(" ")[0]
  if (places.has(place)) fail(p, "posição repetida")
  places.add(place)
  let c
  try { c = new Chess(p.fen) } catch (e) { return fail(p, "FEN inválida " + e.message) }
  if (c.turn() !== p.color) fail(p, "cor errada")
  if (p.solution.length !== 2 * p.mate - 1) fail(p, "tamanho da solução")
  if (![1, 2, 3].includes(p.mate)) fail(p, "mate fora de 1..3")
  if (typeof p.theme !== "string" || !p.theme) fail(p, "sem tema")
  if ((place.match(/Q/g) || []).length >= 3 || (place.match(/q/g) || []).length >= 3) fail(p, "3+ damas")
  try {
    const end = playLine(p.fen, p.solution)
    if (!end.isCheckmate()) fail(p, "não termina em mate")
    // nenhum lance intermediário pode já dar mate
    for (let i = 1; i < p.solution.length; i++) if (playLine(p.fen, p.solution.slice(0, i)).isGameOver()) fail(p, "jogo acaba antes")
  } catch (e) { fail(p, "lance ilegal " + e.message) }
  const mm = mateMoves(p.fen)
  if (p.mate === 1 && (mm.length !== 1 || mm[0] !== p.solution[0])) fail(p, "mate em 1 não é único")
  if (p.mate > 1 && mm.length) fail(p, "tem mate em 1")
}

async function engineCheck(e, p) {
  e.send("setoption name MultiPV value 2")
  e.send("ucinewgame")
  const res = parseInfo(await e.go(p.fen, "depth 16"))
  const m0 = res[0] && res[0].score.mate
  if (m0 !== p.mate) return fail(p, `engine diz ${JSON.stringify(res[0] && res[0].score)} em vez de mate ${p.mate}`)
  if (res[0].move !== p.solution[0]) {
    return fail(p, `melhor lance da engine ${res[0].move} difere de ${p.solution[0]}`)
  }
  const m1 = res[1] && res[1].score.mate
  if (m1 !== undefined && m1 > 0 && m1 <= p.mate) fail(p, `segundo lance ${res[1].move} também mata em ${m1}`)
}

;(async () => {
  const ids = new Set(), places = new Set()
  puzzles.forEach(p => staticChecks(p, ids, places))
  const deep = puzzles.filter(p => p.mate > 1)
  const engines = await Promise.all([mk(), mk()])
  let i = 0
  await Promise.all(engines.map(async e => { while (i < deep.length) await engineCheck(e, deep[i++]) }))
  engines.forEach(e => e.quit())
  const count = { 1: 0, 2: 0, 3: 0 }
  puzzles.forEach(p => count[p.mate]++)
  console.log("puzzles:", puzzles.length, count)
  if (errors.length) { console.log("FALHAS:\n" + errors.join("\n")); process.exit(1) }
  console.log("OK: todos os puzzles passaram")
  process.exit(0)
})()
