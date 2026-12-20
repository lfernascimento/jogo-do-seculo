# Jogo do Século (The Game of the Century)

**English** · [Português](#português)

A chess app for learning by playing, made to teach my little brother (and myself). It has a guided path, Brazilian animals as opponents and a coach, Master Tortoise (*Mestre Jabuti*), who explains every move. The whole app works in English and Portuguese: the PT/EN button at the top switches everything, lessons and coach comments included.

The name comes from "The Game of the Century", the game Bobby Fischer played at 13, in 1956.

## What's inside

- **Guided path** with 11 steps, from "what is checkmate" to mates in 3. Each step has a short lesson, 12 puzzles on the theme and a game. With 80% right on the puzzles you move on, and if you already know the topic you can skip it by taking a test.
- **Opponents by level**: Sloth (~400), Capybara (~600), Armadillo (~800), Anteater (~1000), Macaw (~1400) and Jaguar (~1800). The first four are a weak bot built on top of Stockfish: it looks only a few moves ahead, picks at random among the best ones and sometimes blunders on purpose. The last two use Stockfish's own Elo limit, which doesn't go below 1320. The Elo numbers are approximate.
- **Master Tortoise**: comments on moves with simple rules (unprotected piece, fork, missed mate, allowed mate) and has a mate radar that tells you when there's a checkmate on the board. The radar goes quiet as the player starts finding mates alone.
- **Game review**: before showing the mistakes, it asks where the player thinks the game turned and asks them to find a better move.
- **309 mate puzzles** (in 1, 2 and 3) and **10 lessons**. Missed puzzles come back after 1, 3 and 7 days, mirrored (colors swapped), to train the pattern instead of memorizing the position.
- **Two or more players** on the same device, each with their own progress.

## Running it

It's a static page with no build step. Since it uses JavaScript modules and a Web Worker, it needs a local server:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`. Outside Claude, progress is saved in the browser.

## Structure

```
index.html        the interface
app.js            app flow: path, puzzles, lessons, game and review
motor.js          Stockfish running in a Web Worker
bot.js            the animals and how each one makes mistakes
coach.js          Master Tortoise's explanations
i18n.js           the English version of every text
bichos.js         the animal drawings, in SVG
content/          puzzles.json, lessons.json and lessons.en.json
engine/           Stockfish 19 lite (WebAssembly)
lib/              chess.js and chessground
tools/            scripts that generated and check the puzzles and lessons
docs/pesquisa.md  research on chess teaching that shaped the path (Portuguese)
```

The code is written in Portuguese (variable names and comments); texts shown to the player are translated in `i18n.js`, keyed by the Portuguese text.

## Puzzles and lessons

The puzzles come from games Stockfish played at low levels. Every position with a mate was checked with a deeper search, and the first move has to be the only mate. Back-rank and smothered mates were built by hand, because they hardly ever show up in those games.

To generate and check them again:

```bash
npm install
npm run verificar
```

## License

GPL-3.0, because the app includes Stockfish and chessground, which are GPL-3.0.

- [Stockfish](https://github.com/official-stockfish/Stockfish) (GPL-3.0), in the browser build [stockfish.js](https://github.com/nmrugg/stockfish.js)
- [chessground](https://github.com/lichess-org/chessground), the Lichess board (GPL-3.0)
- [chess.js](https://github.com/jhlywa/chess.js) (BSD-2-Clause)

---

## Português

Um app de xadrez para aprender jogando, feito para ensinar meu irmão (e a mim mesmo). Tem uma trilha guiada, bichos brasileiros como adversários e um professor, o Mestre Jabuti, que explica cada lance.

O nome vem do "Jogo do Século", a partida que Bobby Fischer jogou aos 13 anos, em 1956.

### O que tem

- **Trilha guiada** com 11 etapas, do "o que é xeque-mate" até mates em 3. Cada etapa tem uma lição curta, 12 puzzles do tema e uma partida. Com 80% de acerto nos puzzles a etapa avança, e quem já sabe o assunto pode pular fazendo um teste.
- **Adversários por nível**: Preguiça (~400), Capivara (~600), Tatu (~800), Tamanduá (~1000), Arara (~1400) e Onça (~1800). Os quatro primeiros são um bot fraco feito por cima do Stockfish: olha poucos lances à frente, sorteia entre os melhores e às vezes erra de propósito. Os dois últimos usam o limite de Elo do próprio Stockfish, que não desce de 1320. Os valores de Elo são aproximados.
- **Mestre Jabuti**: comenta os lances com regras simples (peça sem proteção, garfo, mate perdido, mate permitido) e tem um radar de mate que avisa quando existe xeque-mate. O radar vai ficando quieto conforme o jogador acha os mates sozinho.
- **Revisão da partida**: antes de mostrar os erros, pergunta onde o jogador acha que a partida virou e pede para ele achar um lance melhor.
- **309 puzzles de mate** (em 1, 2 e 3) e **10 lições**. Puzzles errados voltam depois de 1, 3 e 7 dias, espelhados (cores trocadas), para treinar o padrão em vez de decorar a posição.
- **Dois ou mais jogadores** no mesmo aparelho, cada um com seu progresso.
- **Português e inglês**: o botão PT/EN no topo troca o idioma de tudo, inclusive lições e comentários.

### Como rodar

É uma página estática, sem build. Como usa módulos JavaScript e um Web Worker, precisa de um servidor local:

```bash
python3 -m http.server 8000
```

Depois é só abrir `http://localhost:8000`. Fora do Claude, o progresso fica salvo no navegador.

### Estrutura

```
index.html        a interface
app.js            fluxo do app: trilha, puzzles, lições, partida e revisão
motor.js          Stockfish rodando num Web Worker
bot.js            os bichos e o jeito de cada um errar
coach.js          as explicações do Mestre Jabuti
i18n.js           a versão em inglês dos textos
bichos.js         os desenhos dos bichos em SVG
content/          puzzles.json, lessons.json e lessons.en.json
engine/           Stockfish 19 lite (WebAssembly)
lib/              chess.js e chessground
tools/            scripts que geraram e verificam os puzzles e as lições
docs/pesquisa.md  pesquisa sobre didática do xadrez que guiou a trilha
```

### Puzzles e lições

Os puzzles saíram de partidas jogadas pelo Stockfish em níveis fracos. Cada posição com mate foi conferida numa busca mais funda, e o primeiro lance precisa ser o único mate. Os mates de corredor e sufocados foram montados à mão, porque quase não aparecem nessas partidas.

Para gerar e verificar de novo:

```bash
npm install
npm run verificar
```

### Licença

GPL-3.0, porque o app inclui o Stockfish e o chessground, que são GPL-3.0.

- [Stockfish](https://github.com/official-stockfish/Stockfish) (GPL-3.0), na versão para navegador [stockfish.js](https://github.com/nmrugg/stockfish.js)
- [chessground](https://github.com/lichess-org/chessground), o tabuleiro do Lichess (GPL-3.0)
- [chess.js](https://github.com/jhlywa/chess.js) (BSD-2-Clause)
