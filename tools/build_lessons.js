// monta content/lessons.json; as posições de abertura saem de lances jogados de verdade
const fs = require("fs")
const path = require("path")
const { Chess } = require("chess.js")

const after = (...moves) => { const c = new Chess(); moves.forEach(m => c.move(m)); return c.fen() }
const read = (text, fen, extra = {}) => ({ text, fen, task: null, arrows: extra.arrows || [], highlight: extra.highlight || [] })
const task = (text, fen, solution, prompt, extra = {}) => ({ text, fen, task: { solution, anyMate: true, prompt }, arrows: extra.arrows || [], highlight: extra.highlight || [] })

const lessons = [
  {
    id: "o-que-e-mate",
    title: "O que é xeque-mate?",
    steps: [
      read("Quando uma peça ataca o rei, dizemos que é xeque. O rei nunca pode ficar atacado, então quem levou xeque é obrigado a resolver isso no mesmo lance. Aqui a torre branca em e1 olha a coluna inteira até o rei preto em e8. Existem só três jeitos de escapar de um xeque. Vamos ver cada um.",
        "4k3/8/8/8/8/8/8/4R1K1 b - - 0 1", { arrows: [["e1", "e8"]], highlight: ["e8"] }),
      read("Jeito 1: fugir. O rei anda para uma casa onde ninguém o ataca. A torre só ataca a coluna e, então as casas d8, f8, d7 e f7 estão livres. Repare que e7 não serve: ela continua na linha da torre.",
        "4k3/8/8/8/8/8/8/4R1K1 b - - 0 1", { arrows: [["e8", "d7"], ["e8", "f7"]], highlight: ["d8", "f8", "d7", "f7"] }),
      read("Jeito 2: bloquear. Uma peça do mesmo time entra no meio do caminho, como um escudo. O cavalo preto pode pular para e7 ou e5. A torre não atravessa peças, então o ataque para no cavalo e o rei fica protegido.",
        "4k3/8/2n5/8/8/8/8/4R1K1 b - - 0 1", { arrows: [["c6", "e7"], ["c6", "e5"]], highlight: ["e7", "e5"] }),
      read("Jeito 3: capturar. Se dá para comer a peça que está dando xeque, o problema some. A torre preta em a1 anda pela fileira até e1 e come a torre branca. Sem atacante, não existe mais xeque.",
        "4k3/8/8/8/8/8/8/r3R1K1 b - - 0 1", { arrows: [["a1", "e1"]], highlight: ["e1"] }),
      read("Agora olhe com calma. A torre branca em e8 dá xeque. Fugir? Os peões pretos tampam f7, g7 e h7, e a torre também ataca f8 e h8. Bloquear? Não existe casa entre a torre e o rei. Capturar? Nenhuma peça preta alcança e8. Nenhum dos três jeitos funciona: isso é xeque-mate, e o jogo acaba.",
        "4R1k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1", { arrows: [["e8", "g8"]], highlight: ["g8", "f7", "g7", "h7"] }),
      task("Sua vez. O rei preto está no canto, e o seu rei em b6 já vigia a7 e b7. Procure o lance de dama que dá xeque e também cobre a última casa livre do rei.",
        "k7/8/1K6/8/8/8/7Q/8 w - - 0 1", ["h2h8"], "Brancas jogam e dão mate em 1.", { highlight: ["a8"] })
    ]
  },
  {
    id: "mate-de-corredor",
    title: "Mate de corredor",
    steps: [
      read("O rei preto fez o roque e está escondido atrás de três peões. Isso parece seguro, mas tem um perigo: esses mesmos peões tampam a saída do rei. Se uma torre ou dama inimiga chegar na última fileira, o rei não tem para onde correr. O rei fica preso no corredor.",
        "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", { highlight: ["f7", "g7", "h7", "g8"] }),
      task("A torre em a1 tem o caminho livre até a8. Encontre o mate.",
        "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", ["a1a8"], "Brancas jogam e dão mate em 1."),
      read("Veja por que funcionou. A torre ataca a fileira inteira, então f8 e h8 estão proibidas. As casas da frente estão ocupadas pelos próprios peões pretos. E nenhuma peça preta consegue entrar no caminho ou comer a torre. Os peões que protegiam o rei viraram as paredes da prisão.",
        "R5k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1", { arrows: [["a8", "g8"]], highlight: ["f8", "h8"] }),
      read("Como se defender? Abra uma janelinha. Aqui as pretas já moveram o peão de h7 para h6. Agora, se a torre der xeque em a8, o rei simplesmente sai para h7. Um lance de peão, feito com calma antes do perigo, salva o rei.",
        "6k1/5pp1/7p/8/8/8/5PPP/R5K1 w - - 0 1", { arrows: [["a1", "a8"], ["g8", "h7"]], highlight: ["h7"] }),
      read("Outra defesa é deixar uma peça vigiando a última fileira. A torre preta em c8 cuida das casas da fileira 8. Se a torre branca entrar em a8, a torre preta come. Mas cuidado: um vigia sozinho pode ser vencido por dois atacantes.",
        "2r3k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", { arrows: [["c8", "a8"]], highlight: ["c8"] }),
      task("Agora as brancas têm duas torres na coluna e, e a preta só tem um vigia. Pense: o que acontece se você oferecer uma torre e a torre preta comer? Quem fica vigiando a última fileira?",
        "2r3k1/5ppp/8/8/8/8/4RPPP/4R1K1 w - - 0 1", ["e2e8", "c8e8", "e1e8"], "Brancas jogam e dão mate em 2.")
    ]
  },
  {
    id: "a-escada",
    title: "A escada das torres",
    steps: [
      read("Duas torres conseguem empurrar o rei até a beirada sozinhas, sem ajuda do rei. Uma torre fica parada fazendo uma cerca numa fileira: o rei não pode atravessá-la. A outra torre dá xeque na fileira seguinte e obriga o rei a subir. Aqui a torre em g5 é a cerca da fileira 5.",
        "8/8/1k6/6R1/8/8/8/6KR w - - 0 1", { highlight: ["a5", "b5", "c5", "d5", "e5", "f5", "g5", "h5"] }),
      read("A torre h1 sobe para h6 e dá xeque. O rei não pode ficar na fileira 6 e não pode descer, por causa da cerca. Só sobra subir para a fileira 7. Depois as torres trocam de papel: a de baixo vira o xeque, a de cima vira a cerca. Por isso parece uma escada.",
        "8/8/1k6/6R1/8/8/8/6KR w - - 0 1", { arrows: [["h1", "h6"], ["g5", "g7"], ["h6", "h8"]] }),
      task("Suba a escada até o fim. Dê um xeque de cada vez, sempre com a torre que está mais para trás.",
        "8/8/1k6/6R1/8/8/8/6KR w - - 0 1", ["h1h6", "b6c7", "g5g7", "c7d8", "h6h8"], "Brancas jogam e dão mate em 3."),
      read("Cuidado quando o rei chega perto das torres. Aqui, se a torre b3 for para b5 dar xeque, o rei preto em c5 come a torre, porque ninguém a protege. A solução é levar a torre para bem longe, do outro lado do tabuleiro, como h3. De lá ela dá xeque em h5 sem correr perigo.",
        "8/8/8/2k5/R7/1R6/8/K7 w - - 0 1", { arrows: [["b3", "h3"]], highlight: ["b5"] })
    ]
  },
  {
    id: "beijo-da-morte",
    title: "O beijo da morte",
    steps: [
      read("A dama colada no rei inimigo é muito forte. Daqui de e7 ela ataca todas as casas em volta do rei preto. O rei só poderia escapar comendo a dama, mas não pode: o rei branco em e6 protege a dama, e um rei nunca pode ir para uma casa atacada. Isso é xeque-mate.",
        "4k3/4Q3/4K3/8/8/8/8/8 b - - 0 1", { highlight: ["e7", "e6"] }),
      read("Agora compare. A dama está no mesmo lugar, mas sem ninguém protegendo. O rei preto simplesmente come a dama. Por isso o beijo da morte precisa de duas peças: a dama, que encosta no rei, e uma ajudante, que protege a dama.",
        "4k3/4Q3/8/8/8/8/8/4K3 b - - 0 1", { arrows: [["e8", "e7"]] }),
      read("Em partidas de verdade a ajudante costuma ser um bispo. A dama em h5 e o bispo em d3 miram a mesma casa: h7. Repare que o cavalo preto, que normalmente fica em f6 protegendo h7, não está lá. Quando duas peças atacam uma casa e só o rei a defende, ela vai cair.",
        "rnbq1rk1/ppp2ppp/4p3/3p3Q/3P4/3BP3/PPP2PPP/RN2K1NR w KQ - 0 1", { arrows: [["h5", "h7"], ["d3", "h7"]], highlight: ["h7"] }),
      task("Encontre o beijo da morte.",
        "rnbq1rk1/ppp2ppp/4p3/3p3Q/3P4/3BP3/PPP2PPP/RN2K1NR w KQ - 0 1", ["h5h7"], "Brancas jogam e dão mate em 1."),
      task("Outro beijo, agora em g7. Qual peça branca já mira g7 de longe e pode proteger a dama quando ela chegar lá?",
        "r4rk1/ppp2p1p/6pQ/8/8/8/PBP2PPP/4R1K1 w - - 0 1", ["h6g7"], "Brancas jogam e dão mate em 1.")
    ]
  },
  {
    id: "dama-e-rei",
    title: "Dama e rei contra rei sozinho",
    steps: [
      read("Dama e rei contra rei sozinho é sempre vitória, mas é preciso técnica. A dama sozinha não dá mate: o rei inimigo sempre acha uma casa para fugir. O plano tem duas partes. Primeiro, a dama prende o rei numa caixa que vai ficando menor. Depois, o seu rei vem ajudar a dar o mate.",
        "8/8/8/4k3/8/8/8/2Q1K3 w - - 0 1", { highlight: ["e5"] }),
      read("A dama em d3 fica a um pulo de cavalo do rei preto. Ela ataca a coluna d e a fileira 3 inteiras. Essas duas linhas são as paredes da caixa: o rei preto não consegue passar delas, então fica preso no canto de cima à direita.",
        "8/8/8/4k3/8/3Q4/8/4K3 b - - 0 1", { arrows: [["d3", "d8"], ["d3", "h3"]], highlight: ["e5"] }),
      read("O rei preto andou para f5. A dama acompanha como uma sombra e vai para e3, de novo a um pulo de cavalo. Agora a parede é a coluna e, e a caixa ficou com uma coluna a menos. Repita: o rei anda, a dama segue mantendo o pulo de cavalo. Assim a caixa encolhe sem dar xeque.",
        "8/8/8/5k2/8/4Q3/8/4K3 b - - 0 1", { arrows: [["e3", "e8"], ["e3", "h3"]], highlight: ["f5"] }),
      read("Muito cuidado com o afogamento. Aqui é a vez das pretas, o rei não está em xeque, mas todas as casas em volta dele estão atacadas pela dama. O rei não pode se mexer e as pretas não têm outra peça. Isso não é mate: é empate! Quando a caixa ficar bem pequena, pare de apertar.",
        "7k/8/6Q1/8/8/8/8/4K3 b - - 0 1", { highlight: ["g8", "g7", "h7"] }),
      read("Esta é a caixa certa no final. A dama em f6 deixa o rei preto andar só entre g8 e h7. Ele tem casas, então não há afogamento. Agora a dama fica parada, e o seu rei caminha até chegar perto. Depois disso, um xeque da dama com o rei ajudando dá o mate.",
        "6k1/8/5Q2/8/8/8/8/4K3 w - - 0 1", { arrows: [["e1", "f2"]], highlight: ["g8", "h7"] }),
      task("O seu rei já chegou em f7 e vigia g8 e g7. Só falta cobrir h7 e dar xeque ao mesmo tempo. Qual casa da dama faz as duas coisas?",
        "7k/5K2/8/Q7/8/8/8/8 w - - 0 1", ["a5h5"], "Brancas jogam e dão mate em 1.")
    ]
  },
  {
    id: "mate-sufocado",
    title: "Mate sufocado",
    steps: [
      read("Este é um mate diferente. O rei preto está cercado pelas próprias peças: a torre em g8 e os peões em g7 e h7. O cavalo branco em f7 dá xeque. O cavalo pula, então não existe casa no meio para bloquear. O rei não tem para onde ir e ninguém alcança o cavalo. O rei morreu sufocado pelos amigos.",
        "6rk/5Npp/8/8/8/8/8/6K1 b - - 0 1", { arrows: [["f7", "h8"]], highlight: ["g8", "g7", "h7"] }),
      task("O cavalo está em g5. Qual pulo dele ataca o rei preto?",
        "6rk/6pp/8/6N1/8/8/6PP/6K1 w - - 0 1", ["g5f7"], "Brancas jogam e dão mate em 1."),
      read("Às vezes a casa g8 ainda está vazia e o rei tem por onde respirar. Então os jogadores fortes fazem um truque: oferecem a dama em g8! A dama dá xeque, o rei não pode comê-la porque o cavalo protege g8, e a torre preta é obrigada a comer. Pronto: a própria torre tampou a última saída.",
        "5r1k/6pp/7N/8/2Q5/8/6PP/6K1 w - - 0 1", { arrows: [["c4", "g8"], ["h6", "g8"]], highlight: ["g8"] }),
      task("Faça o truque: entregue a dama para a torre fechar a saída, e depois dê o mate com o cavalo.",
        "5r1k/6pp/7N/8/2Q5/8/6PP/6K1 w - - 0 1", ["c4g8", "f8g8", "h6f7"], "Brancas jogam e dão mate em 2."),
      read("Por que o cavalo é tão perigoso aqui? Ele é a única peça que pula por cima das outras. Contra um rei espremido no canto, nenhum escudo funciona. Para se defender, deixe sempre uma casa livre perto do seu rei.",
        "6rk/5Npp/8/8/8/8/8/6K1 b - - 0 1", { highlight: ["f7"] })
    ]
  },
  {
    id: "como-procurar-mate",
    title: "Como procurar o mate",
    steps: [
      read("Mestre Jabuti tem um segredo: ele nunca joga sem olhar a lista. Primeiro, todos os xeques. Depois, todas as capturas. Por último, as ameaças. Os xeques vêm primeiro porque o adversário é obrigado a responder, então você sabe exatamente o que ele pode fazer. Teste um xeque de cada vez, mesmo os que parecem bobos.",
        "3r2k1/5ppp/8/8/8/8/3R1PPP/3R2K1 w - - 0 1", { arrows: [["d2", "d8"]] }),
      task("Comece pela lista. Existe uma captura que também dá xeque? Depois de comer, veja se o rei preto tem alguma casa livre.",
        "3r2k1/5ppp/8/8/8/8/3R1PPP/3R2K1 w - - 0 1", ["d2d8"], "Brancas jogam e dão mate em 1."),
      task("Posição de uma partida de verdade. Conte os xeques que as brancas têm e veja qual deles não deixa nenhuma saída para o rei preto.",
        "7Q/R7/4ppk1/2Np1p2/3P4/7P/2P2rBP/7K w - - 8 43", ["a7g7"], "Brancas jogam e dão mate em 1."),
      task("Agora em dois lances. Teste os xeques um por um e veja qual deixa o rei preto com uma única resposta, que já prepara o mate.",
        "5r1b/7B/3p1kP1/R7/2PN2P1/1P2B3/3K1P2/8 w - - 0 46", ["e3g5", "f6g7", "d4e6"], "Brancas jogam e dão mate em 2."),
      task("Desafio final, em três lances. Você joga de pretas. Siga a lista: xeques primeiro, e veja como cada xeque obriga o rei branco a ir para onde você quer.",
        "6k1/5p2/2R1p1pp/6N1/8/r3q3/4B1PP/1r2QK2 b - - 1 35", ["b1e1", "f1e1", "a3a1", "c6c1", "a1c1"], "Pretas jogam e dão mate em 3.")
    ]
  },
  {
    id: "mate-do-pastor",
    title: "Cuidado com o mate do pastor",
    steps: [
      read("O mate do pastor é a armadilha mais famosa do começo do jogo. As brancas tiram a dama cedo para h5 e o bispo para c4. As duas peças miram a mesma casa: f7. No começo, f7 só é defendida pelo rei preto. Uma casa atacada duas vezes e defendida uma vez está em perigo.",
        after("e4", "e5", "Qh5", "Nc6", "Bc4"), { arrows: [["h5", "f7"], ["c4", "f7"]], highlight: ["f7"] }),
      task("As pretas não viram a ameaça e jogaram o cavalo para f6, atacando a dama. Mas atacar a dama não resolve nada. Puna esse erro.",
        after("e4", "e5", "Qh5", "Nc6", "Bc4", "Nf6"), ["h5f7"], "Brancas jogam e dão mate em 1."),
      read("Por que é mate? A dama em f7 dá xeque e é protegida pelo bispo, então o rei não pode comê-la. As casas d7, e7 e f8 estão atacadas ou ocupadas. As próprias peças pretas, como o bispo e a dama, tampam as saídas.",
        after("e4", "e5", "Qh5", "Nc6", "Bc4", "Nf6", "Qxf7#"), { arrows: [["c4", "f7"]], highlight: ["e8"] }),
      read("Como se defender? Antes de jogar, pergunte: o que o adversário ameaça? Aqui a resposta é a dama comer em f7. Um bom lance é a dama preta para e7: ela protege f7 e também o peão de e5. Outra ideia é g6, que expulsa a dama branca com um simples peão.",
        after("e4", "e5", "Qh5", "Nc6", "Bc4"), { arrows: [["d8", "e7"], ["g7", "g6"]], highlight: ["f7"] }),
      read("Depois de g6, a dama branca foge para f3 e mira f7 de novo. Agora sim o cavalo vem para f6: ele fica no caminho entre a dama e f7, como um escudo. Repare que as pretas desenvolveram peças enquanto as brancas perderam tempo mexendo a dama.",
        after("e4", "e5", "Qh5", "Nc6", "Bc4", "g6", "Qf3", "Nf6"), { arrows: [["f3", "f7"]], highlight: ["f6"] })
    ]
  },
  {
    id: "principios-de-abertura",
    title: "Princípios de abertura",
    steps: [
      read("No começo do jogo, as quatro casas do meio valem ouro: d4, e4, d5 e e5. Uma peça no centro alcança os dois lados do tabuleiro, enquanto uma peça no canto alcança pouco. Por isso o primeiro lance mais comum é empurrar um peão do centro, como e4.",
        after("e4"), { highlight: ["d4", "e4", "d5", "e5"] }),
      read("Depois, tire cavalos e bispos da primeira fileira. Peça parada em casa não ajuda em nada. Aqui os dois lados já colocaram um cavalo e um bispo mirando o centro. Uma boa regra: mexa cada peça uma vez antes de mexer a mesma peça de novo.",
        after("e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5"), { arrows: [["f3", "e5"], ["c6", "d4"], ["c4", "f7"], ["c5", "f2"]] }),
      read("Faça o roque cedo. O roque faz duas coisas boas num lance só: esconde o rei atrás dos peões, longe do centro onde as brigas acontecem, e traz a torre para o meio do jogo. Aqui as brancas já fizeram o roque pequeno.",
        after("e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "O-O"), { arrows: [["e1", "g1"], ["h1", "f1"]], highlight: ["g1", "f1"] }),
      read("Não tire a dama cedo demais. As pretas comeram em d5 com a dama, e o cavalo branco foi para c3 atacando-a. A dama é valiosa demais para ficar no meio, então precisa fugir. Enquanto ela foge, as brancas tiram mais uma peça. Cada fuga é um lance perdido.",
        after("e4", "d5", "exd5", "Qxd5", "Nc3"), { arrows: [["c3", "d5"]], highlight: ["d5"] }),
      read("Agora veja o que acontece quando alguém se importa mais em ganhar material do que em desenvolver. As brancas entregaram a dama de propósito. As pretas comeram e não olharam a lista de xeques. Os cavalos e o bispo brancos estão todos jogando, e as peças pretas ainda dormem em casa.",
        after("e4", "e5", "Nf3", "d6", "Bc4", "Bg4", "Nc3", "g6", "Nxe5", "Bxd1"), { arrows: [["c4", "f7"], ["c3", "d5"]], highlight: ["f7", "d5"] }),
      task("Mostre a força das peças desenvolvidas. Comece com um xeque que o rei preto não pode ignorar.",
        after("e4", "e5", "Nf3", "d6", "Bc4", "Bg4", "Nc3", "g6", "Nxe5", "Bxd1"), ["c4f7", "e8e7", "c3d5"], "Brancas jogam e dão mate em 2.")
    ]
  },
  {
    id: "pecas-penduradas",
    title: "Peças penduradas",
    steps: [
      read("Uma peça pendurada é uma peça atacada que ninguém protege. Ela pode ser comida de graça. Para não perder peças, Mestre Jabuti faz duas perguntas antes de cada lance. Primeira: o que o meu adversário ameaça? Segunda: a minha peça está protegida? Aqui o cavalo branco acabou de ir para f3. O que ele ameaça?",
        after("e4", "e5", "Nf3"), { arrows: [["f3", "e5"]], highlight: ["e5"] }),
      read("O cavalo ameaçava comer o peão de e5, que estava sozinho. As pretas responderam com o cavalo em c6, e agora o peão está protegido. Se o cavalo branco comer em e5, o cavalo preto come de volta. Trocar um cavalo por um peão é um mau negócio.",
        after("e4", "e5", "Nf3", "Nc6"), { arrows: [["c6", "e5"]], highlight: ["e5"] }),
      read("Agora uma armadilha. As pretas deixaram o peão de e5 sem defesa, e as brancas comeram com o cavalo, felizes. Mas elas esqueceram a primeira pergunta. A dama preta veio para g5 e ataca duas coisas ao mesmo tempo: o cavalo em e5 e o peão de g2.",
        after("e4", "e5", "Nf3", "Nc6", "Bc4", "Nd4", "Nxe5", "Qg5"), { arrows: [["g5", "e5"], ["g5", "g2"]], highlight: ["e5", "g2"] }),
      read("As brancas continuaram gananciosas e comeram em f7 com o cavalo. A dama preta comeu g2, a torre fugiu para f1, e a dama comeu mais um peão em e4 dando xeque. As brancas bloquearam com o bispo em e2. Repare no rei branco: ele está cercado pelas próprias peças, e o cavalo preto em d4 está muito perto.",
        after("e4", "e5", "Nf3", "Nc6", "Bc4", "Nd4", "Nxe5", "Qg5", "Nxf7", "Qxg2", "Rf1", "Qxe4+", "Be2"), { arrows: [["e4", "e2"]], highlight: ["e1", "d4"] }),
      task("Você joga de pretas. O rei branco não tem nenhuma casa livre: d1, d2, e2, f1 e f2 estão todas ocupadas pelas próprias peças brancas. Qual pulo do cavalo dá xeque num lugar onde ninguém consegue comê-lo?",
        after("e4", "e5", "Nf3", "Nc6", "Bc4", "Nd4", "Nxe5", "Qg5", "Nxf7", "Qxg2", "Rf1", "Qxe4+", "Be2"), ["d4f3"], "Pretas jogam e dão mate em 1."),
      read("Tudo começou com um peão que parecia de graça. As brancas comeram sem fazer as duas perguntas e perderam o jogo. Antes de cada lance, pergunte: o que o meu adversário ameaça? A minha peça está protegida? Conte quantas peças atacam uma casa e quantas a defendem.",
        after("e4", "e5", "Nf3", "Nc6", "Bc4", "Nd4", "Nxe5", "Qg5"), { arrows: [["g5", "e5"], ["g5", "g2"]], highlight: ["e5"] })
    ]
  }
]

fs.writeFileSync(path.join(__dirname, "../content/lessons.json"), JSON.stringify(lessons, null, 1))
console.log("lessons:", lessons.length, "steps:", lessons.reduce((a, l) => a + l.steps.length, 0))
