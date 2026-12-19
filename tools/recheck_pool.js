// reconfere o pool inteiro com engine limpa e mais fundo; marca os ruins
const fs = require("fs")
const mk = require("./sf.js")
const { parseInfo } = require("./lib.js")
const L = fs.readdirSync(__dirname + "/gen").filter(f => /^[a-d]\.jsonl$/.test(f))
  .flatMap(f => fs.readFileSync(__dirname + "/gen/" + f, "utf8").trim().split("\n").filter(Boolean).map(JSON.parse))
  .filter(p => p.mate > 1)
;(async () => {
  const bad = []
  const engines = await Promise.all([mk(), mk()])
  let i = 0
  await Promise.all(engines.map(async e => {
    e.send("setoption name MultiPV value 3")
    while (i < L.length) {
      const p = L[i++]
      e.send("ucinewgame")
      const r = parseInfo(await e.go(p.fen, "depth 18"))
      const ok = r[0].score.mate === p.mate && r[0].move === p.solution[0] &&
        r.slice(1).every(x => !(x.score.mate > 0 && x.score.mate <= p.mate))
      if (!ok) bad.push(p.fen)
    }
  }))
  engines.forEach(e => e.quit())
  fs.writeFileSync(__dirname + "/gen/bad.json", JSON.stringify(bad))
  console.log("checked", L.length, "bad", bad.length)
  process.exit(0)
})()
