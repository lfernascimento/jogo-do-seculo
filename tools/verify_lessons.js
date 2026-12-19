// confere as lições: FENs, setas, destaques e cada tarefa com chess.js + Stockfish
const mk = require("./sf.js")
const { Chess, parseInfo, mateMoves, playLine, isSquare } = require("./lib.js")
const lessons = require("../content/lessons.json")

const errors = []
const fail = (where, msg) => errors.push(`${where}: ${msg}`)

async function checkTask(e, where, fen, t) {
  const sol = t.solution
  if (!Array.isArray(sol) || sol.length % 2 === 0) return fail(where, "solução com tamanho par")
  const n = (sol.length + 1) / 2
  let end
  try { end = playLine(fen, sol) } catch (err) { return fail(where, "lance ilegal " + err.message) }
  if (!end.isCheckmate()) return fail(where, "não termina em mate")
  for (let i = 1; i < sol.length; i++) if (playLine(fen, sol.slice(0, i)).isGameOver()) fail(where, "jogo acaba antes")
  const mm = mateMoves(fen)
  if (n === 1) {
    if (mm.length !== 1 || mm[0] !== sol[0]) fail(where, `mate em 1 não é único: ${mm}`)
    return
  }
  if (mm.length) fail(where, "já existe mate em 1")
  e.send("setoption name MultiPV value 2")
  e.send("ucinewgame")
  const res = parseInfo(await e.go(fen, "depth 18"))
  if (res[0].score.mate !== n) return fail(where, `engine: ${JSON.stringify(res[0].score)} ${res[0].move}, esperado mate ${n}`)
  if (res[0].move !== sol[0]) fail(where, `melhor lance ${res[0].move} != ${sol[0]}`)
  if (res[1] && res[1].score.mate > 0 && res[1].score.mate <= n) fail(where, `segundo lance ${res[1].move} também mata em ${res[1].score.mate}`)
  // respostas do adversário devem resistir o máximo
  e.send("setoption name MultiPV value 1")
  for (let i = 1; i < sol.length; i += 2) {
    const pos = playLine(fen, sol.slice(0, i)).fen()
    const r = parseInfo(await e.go(pos, "depth 16"))
    const k = (sol.length - 2 - i) / 2 + 1
    if (r[0].score.mate !== -k) fail(where, `antes de ${sol[i]}: esperado mate -${k}, veio ${JSON.stringify(r[0].score)}`)
    const p2 = playLine(fen, sol.slice(0, i + 1)).fen()
    const r2 = parseInfo(await e.go(p2, "depth 16"))
    if (r2[0].score.mate !== k) fail(where, `após ${sol[i]} (resposta mais longa?) não é mate em ${k}: ${JSON.stringify(r2[0].score)}`)
  }
}

;(async () => {
  const e = await mk()
  const ids = new Set()
  if (lessons.length < 8 || lessons.length > 10) fail("lessons", "quantidade fora de 8-10")
  for (const l of lessons) {
    if (ids.has(l.id)) fail(l.id, "id repetido")
    ids.add(l.id)
    if (!l.title) fail(l.id, "sem título")
    if (l.steps.length < 3 || l.steps.length > 7) fail(l.id, "passos fora de 3-7")
    for (const [i, s] of l.steps.entries()) {
      const where = `${l.id}#${i + 1}`
      let c
      try { c = new Chess(s.fen) } catch (err) { fail(where, "FEN inválida " + err.message); continue }
      if (c.fen().split(" ").slice(0, 4).join(" ") !== s.fen.split(" ").slice(0, 4).join(" ")) fail(where, "FEN normalizada difere")
      const parts = s.fen.split(" ")
      parts[1] = parts[1] === "w" ? "b" : "w"; parts[3] = "-"
      try { if (new Chess(parts.join(" ")).inCheck()) fail(where, "lado que não joga está em xeque (posição ilegal)") } catch (err) { fail(where, "FEN invertida inválida") }
      if (!s.text || /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(s.text)) fail(where, "texto vazio ou com emoji")
      for (const a of s.arrows || []) if (a.length !== 2 || !a.every(isSquare)) fail(where, "seta inválida " + a)
      for (const h of s.highlight || []) if (!isSquare(h)) fail(where, "destaque inválido " + h)
      if (s.task) {
        if (!s.task.prompt || typeof s.task.anyMate !== "boolean") fail(where, "tarefa incompleta")
        const side = c.turn()
        await checkTask(e, where, s.fen, s.task)
        if (s.task.prompt.startsWith("Brancas") && side !== "w") fail(where, "prompt diz brancas mas é a vez das pretas")
        if (s.task.prompt.startsWith("Pretas") && side !== "b") fail(where, "prompt diz pretas mas é a vez das brancas")
        const n = (s.task.solution.length + 1) / 2
        if (!s.task.prompt.includes(`mate em ${n}`)) fail(where, "prompt não bate com o tamanho do mate")
      }
    }
  }
  e.quit()
  const tasks = lessons.flatMap(l => l.steps).filter(s => s.task).length
  console.log("lições:", lessons.length, "passos:", lessons.reduce((a, l) => a + l.steps.length, 0), "tarefas:", tasks)
  if (errors.length) { console.log("FALHAS:\n" + errors.join("\n")); process.exit(1) }
  console.log("OK: todas as lições passaram")
  process.exit(0)
})()
