import { nota } from "./motor.js";

// Cada bicho é um jeito de errar. Os fracos olham pouco à frente e às vezes jogam qualquer coisa;
// os fortes usam o limite de Elo do próprio Stockfish (que não desce de 1320).
export const BICHOS = [
  { id: "preguica", nome: "Preguiça", elo: "~400", frase: "Devagarinho e sem pressa.", profundidade: 1, multipv: 10, calor: 260, chute: 0.35 },
  { id: "capivara", nome: "Capivara", elo: "~600", frase: "Tranquila, mas atenta.", profundidade: 2, multipv: 8, calor: 160, chute: 0.18 },
  { id: "tatu", nome: "Tatu", elo: "~800", frase: "Cava fundo atrás de peças soltas.", profundidade: 4, multipv: 6, calor: 90, chute: 0.08 },
  { id: "tamandua", nome: "Tamanduá", elo: "~1000", frase: "Paciente, procura cada brecha.", profundidade: 6, multipv: 5, calor: 50, chute: 0.03 },
  { id: "arara", nome: "Arara", elo: "~1400", frase: "Fala alto e joga bonito.", elo_real: 1400 },
  { id: "onca", nome: "Onça", elo: "~1800", frase: "Silenciosa e perigosa.", elo_real: 1800 }
];

export async function lanceDoBicho(motor, fen, bicho, lancesLegais) {
  if (bicho.elo_real) {
    const r = await motor.analisar(fen, { elo: bicho.elo_real, tempo: 700 });
    return r.melhor;
  }
  if (Math.random() < bicho.chute) return lancesLegais[Math.floor(Math.random() * lancesLegais.length)];

  const r = await motor.analisar(fen, { profundidade: bicho.profundidade, multipv: bicho.multipv });
  const ops = r.linhas;
  if (!ops.length) return r.melhor;

  // Se tem mate em 1, até a preguiça percebe às vezes; os outros, quase sempre.
  const mate1 = ops.find(l => l.mate === 1);
  if (mate1 && Math.random() > bicho.chute * 1.5) return mate1.lance;

  const melhor = nota(ops[0]);
  const pesos = ops.map(l => Math.exp(Math.max(-30, (nota(l) - melhor) / bicho.calor)));
  let sorte = Math.random() * pesos.reduce((a, b) => a + b, 0);
  for (let i = 0; i < ops.length; i++) { sorte -= pesos[i]; if (sorte <= 0) return ops[i].lance; }
  return ops[0].lance;
}
