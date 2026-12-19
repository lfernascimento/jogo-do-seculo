# Jogo do Século

Um app de xadrez para aprender jogando, feito para ensinar meu irmão (e a mim mesmo). Tem uma trilha guiada, bichos brasileiros como adversários e um professor, o Mestre Jabuti, que explica cada lance.

O nome vem do "Jogo do Século", a partida que Bobby Fischer jogou aos 13 anos, em 1956.

## O que tem

- **Trilha guiada** com 11 etapas, do "o que é xeque-mate" até mates em 3. Cada etapa tem uma lição curta, 12 puzzles do tema e uma partida. Com 80% de acerto nos puzzles a etapa avança, e quem já sabe o assunto pode pular fazendo um teste.
- **Adversários por nível**: Preguiça (~400), Capivara (~600), Tatu (~800), Tamanduá (~1000), Arara (~1400) e Onça (~1800). Os quatro primeiros são um bot fraco feito por cima do Stockfish: olha poucos lances à frente, sorteia entre os melhores e às vezes erra de propósito. Os dois últimos usam o limite de Elo do próprio Stockfish, que não desce de 1320. Os valores de Elo são aproximados.
- **Mestre Jabuti**: comenta os lances com regras simples (peça sem proteção, garfo, mate perdido, mate permitido) e tem um radar de mate que avisa quando existe xeque-mate. O radar vai ficando quieto conforme o jogador acha os mates sozinho.
- **Revisão da partida**: antes de mostrar os erros, pergunta onde o jogador acha que a partida virou e pede para ele achar um lance melhor.
- **309 puzzles de mate** (em 1, 2 e 3) e **10 lições**. Puzzles errados voltam depois de 1, 3 e 7 dias, espelhados (cores trocadas), para treinar o padrão em vez de decorar a posição.
- **Dois ou mais jogadores** no mesmo aparelho, cada um com seu progresso.

## Como rodar

É uma página estática, sem build. Como usa módulos JavaScript e um Web Worker, precisa de um servidor local:

```bash
python3 -m http.server 8000
```

Depois é só abrir `http://localhost:8000`. Fora do Claude, o progresso fica salvo no navegador.

## Estrutura

```
index.html        a interface
app.js            fluxo do app: trilha, puzzles, lições, partida e revisão
motor.js          Stockfish rodando num Web Worker
bot.js            os bichos e o jeito de cada um errar
coach.js          as explicações do Mestre Jabuti
bichos.js         os desenhos dos bichos em SVG
content/          puzzles.json e lessons.json
engine/           Stockfish 19 lite (WebAssembly)
lib/              chess.js e chessground
tools/            scripts que geraram e verificam os puzzles e as lições
docs/pesquisa.md  pesquisa sobre didática do xadrez que guiou a trilha
```

## Puzzles e lições

Os puzzles saíram de partidas jogadas pelo Stockfish em níveis fracos. Cada posição com mate foi conferida numa busca mais funda, e o primeiro lance precisa ser o único mate. Os mates de corredor e sufocados foram montados à mão, porque quase não aparecem nessas partidas.

Para gerar e verificar de novo:

```bash
npm install
npm run verificar
```

## Licença

GPL-3.0, porque o app inclui o Stockfish e o chessground, que são GPL-3.0.

- [Stockfish](https://github.com/official-stockfish/Stockfish) (GPL-3.0), na versão para navegador [stockfish.js](https://github.com/nmrugg/stockfish.js)
- [chessground](https://github.com/lichess-org/chessground), o tabuleiro do Lichess (GPL-3.0)
- [chess.js](https://github.com/jhlywa/chess.js) (BSD-2-Clause)
