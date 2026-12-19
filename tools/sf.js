const { spawn } = require("child_process");
const path = require("stockfish").findEngine("lite-single");
function makeEngine() {
  const p = spawn(process.execPath, [path], { stdio: "pipe" });
  let buf = "", waiters = [];
  p.stdout.on("data", d => { buf += d; let i; while ((i = buf.indexOf("\n")) >= 0) { const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1); waiters = waiters.filter(w => !w(line)); } });
  const send = c => p.stdin.write(c + "\n");
  const until = test => new Promise(r => { const lines = []; waiters.push(l => { lines.push(l); if (test(l)) { r(lines); return true } return false }) });
  const api = {
    send,
    async init() { let q = until(l => l === "uciok"); send("uci"); await q; q = until(l => l === "readyok"); send("isready"); await q; return api },
    async go(fen, opts) { const q = until(l => l.startsWith("bestmove")); send("position fen " + fen); send("go " + opts); return q },
    quit() { p.kill() }
  };
  return api.init();
}
module.exports = makeEngine;
