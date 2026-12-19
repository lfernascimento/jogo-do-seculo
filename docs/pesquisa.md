# Pesquisa: plataformas de xadrez e pedagogia do xadrez, e o que isso muda no nosso app

Público: um menino de 9 anos e o irmão universitário. Os dois sabem mexer as peças, mas não têm estratégia e, principalmente, não enxergam o mate nem sabem dar mate. Este documento responde a três perguntas: o que as plataformas grandes fazem que de fato ensina (A), o que a tradição e a pesquisa dizem sobre ensinar xadrez (B), e o que muda no nosso plano por causa disso (C).

---

## A. Plataformas tradicionais: o que ensina e o que é só enfeite

### Lichess

- **Practice (prática guiada).** São mini-lições interativas organizadas por tema. A seção de mates vem primeiro: mates com peças (dama, torre), quatro blocos de "padrões de mate" e o mate de bispo e cavalo. Depois vêm táticas fundamentais (cravada, espeto, garfo, ataque descoberto, xeque duplo, sobrecarga, lance intermediário, raio X) e finais de peões e de torre. O valor pedagógico está na **ordem**: primeiro o mate, depois as táticas que ganham material, e só então os finais técnicos.
- **Puzzles por tema e Dashboard.** Cada puzzle tem um rating próprio (Glicko-2), e o seu rating sobe ou desce conforme você acerta. O Dashboard mostra a taxa de acerto **por tema** e o histórico, e dá para refazer os puzzles errados. Isso é o mais valioso: o aluno descobre que erra, por exemplo, "mate na última fileira" e treina exatamente isso.
- **Streak e Storm.** O Streak é uma sequência de puzzles que acaba no primeiro erro. O Storm é resolver o máximo possível em 3 minutos, com placar. São divertidos, mas premiam a velocidade e o chute. Um treinador conhecido recomenda que iniciantes fiquem nos puzzles "normais" e pensem antes de cada lance, sem tentativa e erro.
- **"Learn from your mistakes".** Depois da análise, o Lichess mostra o seu lance errado em vermelho e pede que **você** encontre um lance melhor antes de revelar a resposta. Um detalhe técnico que nos interessa: o erro é medido pela perda de **chance de vitória**, e não pela avaliação bruta do motor. Perder 2 pontos numa posição equilibrada é grave; numa posição já ganha, quase não importa.
- **Treino de coordenadas.** Útil para ler livros e seguir lições, mas de baixa prioridade.

### Chess.com

- **Game Review com "Coach".** Classifica cada lance (Brilhante, Melhor, Imprecisão, Erro, Oportunidade perdida, Blunder), mostra os **momentos-chave** e tem o botão **Retry**: você volta à posição e tenta achar um lance melhor, com dicas graduais ("mostrar ideia", "mostrar garfo") antes de ver a resposta. Valiosos: momentos-chave e Retry. Cosmético: a tabela de rótulos e a "precisão" em porcentagem, que para um iniciante viram nota e pouco ensinam.
- **Dr. Wolf.** Comenta **depois de cada lance** por que ele foi bom ou ruim. Quando você erra feio, ele aponta o erro, pode dar uma dica e pergunta se você quer tentar de novo, permitindo voltar o lance. O criador descreve a ideia como um treinador que elogia o lance bom e explica o que está fazendo enquanto faz. É o modelo mais próximo do nosso Mestre Jabuti.
- **Bots com personalidade.** A personalidade é cosmética, mas os **níveis graduados** importam: o aluno precisa ganhar de vez em quando.

### ChessKid

- **Currículo** do básico (movimento, mates simples) até tática e planos, avançando só depois de dominar cada conceito. Cada lição tem vídeo e atividades extras, e terminar lições sobe o nível da conta até "Rei".
- **Motivação:** estrelas (pontos de aprendizagem que **nunca se perdem**), gemas (moeda de brincadeira para roupas de avatar), certificados ao subir de nível, missões diárias, streaks e leaderboards. Para pais e professores, relatórios mostram quais puzzles a criança mais erra.

### Chessable (MoveTrainer)

Repetição espaçada por lance: o intervalo até a próxima revisão cresce a cada acerto (4 horas, 1 dia, 3 dias, 1 semana, 2 semanas, 1 mês, 3 meses, 6 meses), e um erro manda o lance de volta ao nível 1. Feito para decorar aberturas. **Para nós, a ideia vale para padrões de mate**, não para aberturas.

### Lucas Chess (gratuito, offline)

Tem mais de vinte bots com Elo graduado, treino de mates (de mate em 1 até mate em 7), coleções de posições e um **tutor durante a partida**: quando o seu lance é pior, ele oferece três opções (jogar o lance do tutor, tentar de novo ou manter o seu). A crítica: o tutor mostra números e não explica o porquê, e o "tentar de novo" sem custo vira tentativa e erro.

### Motivação saudável vs. manipuladora

Um estudo da Universidade de Michigan analisou os apps usados por 160 crianças de 3 a 5 anos e encontrou padrões manipuladores em quase todas:
- **pressão do personagem**: o mascote envergonha ou pressiona a criança a continuar jogando (24,8% dos apps);
- **pressão de tempo inventada**: contagens regressivas;
- **dificuldade de sair** do app;
- **iscas**: recompensas brilhando justamente no momento em que a criança decidiria parar.

Só 19,6% dos apps não tinham nenhum desses padrões.

- **Saudável:** pontos que não se perdem (as estrelas do ChessKid), certificados por domínio real de um tema, progresso visível por tema, elogio ao **processo** ("você conferiu os xeques antes de jogar").
- **Manipulador ou arriscado:** streaks diários que "quebram" e geram culpa, mascote triste quando a criança sai, leaderboards contra estranhos, roletas ("Spin the Wheel"), corridas contra o relógio para quem ainda não enxerga o padrão.

---

## B. Pedagogia histórica e evidência científica

### Método dos Passos (Stappenmethode, Brunia & van Wijgerden, Holanda)

É um currículo construído sobre o desenvolvimento infantil: o conteúdo é dividido em blocos pequenos e ensinado de forma **concêntrica**, ou seja, antes de cada tema novo se verifica o pré-requisito. São 6 manuais para treinadores e pais e 26 cadernos com mais de 14.000 exercícios. Cada página trata de **um único tema e traz 12 exercícios**.

O Passo 1 cobre regras, noções de mate, captura e defesa. O Passo 6, já de autoestudo, cobre ataque ao rei, tática, finais, jogo posicional e preparação de aberturas. Ou seja, **mate e material vêm antes de estratégia e abertura**.

A regra prática de progressão é muito útil para nós: avance quando acertar perto de 100%, fique no nível ou volte um se acertar menos de cerca de 60%, e mire em 60–80% de acerto. Além disso, o aluno **escreve a resposta antes de conferir**.

### László Polgár

Polgár educou as três filhas (duas viraram grandes mestres) com o xadrez como especialidade. O livro *Chess: 5334 Problems, Combinations and Games* tem 306 mates em 1, **3.412 mates em 2**, 744 mates em 3, 600 miniaturas, 144 finais simples e 128 combinações. A proporção diz tudo: a base é um **volume enorme de mates curtos**, que constrói o reconhecimento de padrões de mate. Esse é exatamente o ponto fraco dos nossos dois alunos.

### Capablanca: começar pelos finais

No primeiro capítulo de *Chess Fundamentals*, Capablanca diz que a primeira coisa a fazer é se familiarizar com o poder das peças, e para isso ensina mates simples: rei e dama contra rei (o mais fácil, em menos de dez lances), rei e torre contra rei e dois bispos contra rei. O princípio comum: **empurrar o rei para a borda**, com o próprio rei ajudando. Com o tabuleiro quase vazio, a criança vê com clareza como cada peça controla casas.

### Escola soviética: Botvinnik, Yusupov e Dvoretsky

Para Botvinnik, analisar e comentar as próprias partidas era a habilidade central. Na sua escola (que formou Karpov, Kasparov e Kramnik), cada aluno apresentava quatro partidas, **pelo menos uma derrota**, e as discutia com os colegas.

Yusupov chama a análise das próprias partidas de principal método de melhora e propõe quatro passos:
1. achar os pontos de virada;
2. buscar a causa do erro;
3. procurar ideias que passaram despercebidas;
4. revisar a abertura.

Dvoretsky alerta para um viés: quem ganha atribui a vitória ao planejamento, e quem perde culpa o azar.

### Kotov e "xeques, capturas, ameaças"

Kotov foi o primeiro a explicitar o método dos **lances candidatos**: listar alguns lances plausíveis (tipicamente 4 a 6) e analisá-los um de cada vez, em vez de pular de uma linha para outra ao acaso. Para iniciantes, a versão prática é a checklist "xeques, capturas, ameaças": antes de jogar, conferir primeiro todos os xeques, depois todas as capturas e depois as ameaças, para os dois lados. Ela ataca diretamente o problema de "não ver o mate", porque quase todo mate começa com um xeque.

### Woodpecker (Smith & Tikkanen)

É a repetição do **mesmo** conjunto de puzzles em ciclos cada vez mais rápidos, com a ideia de transformar cálculo em intuição. A crítica é séria: parte do ganho pode ser **decoreba da posição**, e não reconhecimento do padrão em posições novas. A recomendação é embaralhar a ordem entre os ciclos e variar as fontes. O crítico desconfia que o benefício venha mais da constância e do progresso visível.

### Ciência cognitiva: de Groot, Chase & Simon, Gobet

- **Chase & Simon (1973):** jogadores fortes lembram posições reais em blocos grandes ("chunks"), mas quase perdem a vantagem quando as peças estão em posições aleatórias. Ou seja, a força está em **padrões armazenados**, não em uma memória melhor. A habilidade se explica por milhares desses blocos.
- **Gobet:** a teoria dos *templates* (esquemas maiores que aprendemos, com "espaços" a preencher) é a que melhor explica os dados de memória de enxadristas. Implicação: ensinar **padrões nomeados** (mate do corredor, mate sufocado, escada) e expor o aluno a muitas variações do mesmo padrão.
- **Treino deliberado:** é necessário, mas não basta. Fatores como o prazer em treinar também pesam, e Carlsen treina o que gosta.

### Xadrez na escola

A meta-análise de Sala & Gobet (24 estudos) encontrou efeitos moderados em matemática (d = 0,38) e em capacidade cognitiva (d = 0,34). Mas quase nenhum estudo tinha grupo controle ativo, e um ensaio grande no Reino Unido (cerca de 3.900 alunos) não achou diferença. A transferência para outras matérias é rara e pequena. Conclusão para nós: o objetivo do app deve ser **jogar melhor e se divertir**, sem prometer ganhos escolares.

### Feedback, repetição e dicas

- **Prática de recuperação:** tentar lembrar ou resolver ensina mais do que reler. O feedback ajuda quando o acerto inicial é baixo, mas tentativas **difíceis demais** derrubam a autoconfiança, então a criança precisa de uma dose de sucesso.
- **Espaçamento:** revisar o mesmo conteúdo espalhado no tempo fixa mais do que concentrar tudo de uma vez. Para crianças, o espaçamento deve vir embutido no sistema, não depender dela.
- **Intercalação:** misturar tipos de problema parecidos (por exemplo, mate do corredor com mate de escada) ensina a **distinguir** quando usar cada um. Funciona depois que cada tema foi aprendido isoladamente.
- **Exemplos variados:** vários exemplos do mesmo padrão com superfícies diferentes favorecem a transferência para posições novas.
- **Efeito de reversão da expertise:** a ajuda que serve ao novato atrapalha quem já sabe. As dicas devem ser **retiradas aos poucos, conforme o desempenho** (de forma adaptativa, que funciona melhor do que um cronograma fixo).

---

## C. Síntese: recomendações para o nosso app

Ordem por prioridade, cada uma ligada a um módulo.

1. **Radar de mate em degraus, que desaparece com o tempo** (módulo 2). Em vez de mostrar o lance, o Jabuti diz "existe mate aqui". Se a criança não achar, a dica seguinte aponta a peça; só depois vem a casa. O radar vai sumindo conforme ela acerta (reversão da expertise; dicas graduais do Retry do Chess.com). **Alerta:** um radar sempre ligado e mostrando o lance é de baixo valor, porque ensina a esperar o aviso em vez de procurar o mate.
2. **Banco grande de mates em 1 e em 2, organizado por padrão** (módulo 4). Siga a proporção de Polgár (centenas de mates em 1, depois muitos mates em 2) e só mais tarde mates em 3. A unidade de progresso é o padrão (corredor, escada, sufocado, beijo da dama), cada um com muitas variações visuais (chunking; templates de Gobet).
3. **Regra de domínio do Método dos Passos** (módulos 4 e 5). Um tema = uma página de cerca de 12 exercícios. Com 80% ou mais de acerto, o tema seguinte é liberado. Com menos de 60%, o app volta ao pré-requisito.
4. **"Tente de novo" sem revelar a resposta** (módulo 3). Na revisão pós-partida, mostre de 2 a 4 momentos-chave e peça que o aluno ache o lance melhor antes de mostrar (Lichess "Learn from your mistakes", Retry do Chess.com, Yusupov). Meça o erro pela **perda de chance de vitória**, não por centipawns.
5. **Explicação em palavras, no estilo Dr. Wolf** (módulos 1 e 3). Cada alerta traz o porquê em uma frase ("sua torre ficou sem defesa: o cavalo pode capturar"). Números de avaliação ficam escondidos para a criança, e talvez visíveis no perfil do irmão.
6. **Checklist "xeques, capturas, ameaças" como hábito** (módulos 5 e 1). Uma lição própria, e depois o Jabuti pergunta de vez em quando, antes de um lance, "já conferiu os xeques?", quando há um xeque forte disponível (Kotov, lances candidatos).
7. **Repetição espaçada dos puzzles errados** (módulo 4). Puzzle errado volta depois de 1 dia, 3 dias e 1 semana, em versão **espelhada ou com peças deslocadas**, para treinar o padrão e não decorar a posição (MoveTrainer; crítica ao Woodpecker).
8. **Intercalar só depois de aprender** (módulo 4). Primeiro blocos de um tema só. Depois, um modo "Mistura" com os temas já dominados, para treinar o reconhecimento de qual padrão usar.
9. **Começar pelos mates básicos com poucas peças** (módulo 5). Dama + rei contra rei, depois torre + rei contra rei, jogados contra o Stockfish até o mate, com o princípio "empurrar o rei para a borda" ilustrado (Capablanca; seção de mates do Lichess Practice).
10. **Painel por tema para cada perfil** (módulo 6). Taxa de acerto por padrão ("Corredor 90%, Sufocado 40%"), mais útil do que um rating único (Dashboard do Lichess; relatórios do ChessKid).
11. **Bots calibrados para cerca de 50% de vitórias** (módulo 1). Subir de bot depois de algumas vitórias e descer depois de uma sequência de derrotas. A personalidade dos bichos é enfeite que motiva e pode ficar, mas o que ensina é a calibragem.
12. **Motivação sem manipulação** (módulo 6). Estrelas que nunca se perdem, selos por domínio de tema e elogio ao processo. Sem streak diário que quebra, sem Jabuti triste quando a criança sai, sem contagem regressiva e sem roleta (estudo de Michigan; estrelas do ChessKid).
13. **Modo "Contra o relógio" apenas como bônus** (módulo 4, opcional). Só com temas já dominados, nunca como caminho principal (Storm e Streak são de baixo valor para iniciantes).
14. **Novo mini-módulo "Minha partida comentada"** (módulo 3 ampliado). Ao fim da revisão, o aluno escolhe o momento em que acha que perdeu e escreve ou grava uma frase sobre o porquê, antes de ver o motor. Os irmãos podem comentar a partida um do outro, à maneira da escola de Botvinnik, incluindo as derrotas.
15. **Baixa prioridade.** Treino de coordenadas: no máximo um minijogo. Teoria de aberturas além dos princípios, e repetição espaçada de aberturas: cortar. Rótulo "Brilhante" e porcentagem de precisão: cortar para a criança. Pode ficar opcional no perfil do irmão.

### Ordem de estudo recomendada (sequência de temas, sem cronograma)

1. O que é xeque e o que é mate; xeque × mate × afogamento (e como sair de um xeque: fugir, bloquear, capturar).
2. Mate em 1 com dama e com torre; o **mate do corredor** (última fileira).
3. **Mate de escada** com duas torres ou dama e torre.
4. Dama + rei contra rei; depois torre + rei contra rei (empurrar para a borda).
5. Peças penduradas: contar atacantes e defensores; não deixar peça sem defesa.
6. A checklist xeques, capturas, ameaças, para os dois lados.
7. Defesa contra o mate pastor e os princípios de abertura (centro, desenvolvimento, roque, não mexer a dama cedo).
8. Garfo, cravada e espeto: as táticas que ganham material.
9. Mais padrões de mate: beijo da dama, mate sufocado, mate com apoio do cavalo ou do bispo.
10. Mates em 2 por padrão, depois intercalados.
11. Mate em 2 com lance de preparação (sacrifício, tirar o defensor); depois mates em 3.
12. Revisão das próprias partidas como rotina contínua, a partir do item 5.

Para o irmão mais velho, a mesma sequência, mas avançando mais rápido pela regra de domínio (ele "testa" os níveis e pula o que já acerta) e com acesso à avaliação numérica.

---

## Fontes

- Lichess Practice: https://lichess.org/practice
- Lichess, "Learn from your mistakes": https://lichess.org/@/lichess/blog/learn-from-your-mistakes/WFvLpiQA
- Lichess puzzles (documentação lila): https://mintlify.com/lichess-org/lila/features/puzzles
- Noel Studer, "How to get the most out of Lichess": https://lichess.org/@/NoelStuder/blog/how-to-get-the-most-out-of-our-beloved-lichess/8o1lUKXL
- Chess.com, Game Review: https://support.chess.com/en/articles/8584089-what-is-game-review
- Chess.com/Chessable MoveTrainer, intervalos: https://support.chess.com/en/articles/10319267-when-will-the-variations-be-ready-for-my-review
- Dr. Wolf: https://chess.com/news/view/dr-wolf-joins-chess-com e https://www.popsci.com/technology/artificial-intelligence-chess-program/
- Duolingo chess game review: https://blog.duolingo.com/chess-game-review/
- ChessKid, guia de recursos: https://chesskid.com/learn/articles/complete-guide-to-chesskid
- ChessKid, estrelas e gemas: https://www.chesskid.com/learn/articles/parents-guide-chesskid-stars-and-gems
- ChessKid, coaching: https://www.chesskid.com/learn/articles/chess-coaching-for-kids
- Lucas Chess: https://chess.com/blog/ghefley/lucas-chess-r-a-training-suite e https://lichess.org/@/mullerrj/blog/learning-from-mistakes-when-they-happen-with-lucas-chess/he1cgG3P
- Método dos Passos: https://lichess.org/@/HanSchut/blog/the-steps-method-for-learning-and-teaching-chess/L74I4Ihq e https://lichess.org/@/NoelStuder/blog/the-chess-step-method-explained/QCCUDwgt
- László Polgár: https://en.wikipedia.org/wiki/L%C3%A1szl%C3%B3_Polg%C3%A1r
- Capablanca, *Chess Fundamentals* (Projeto Gutenberg): https://gutenberg.org/files/33870/33870-h/33870-h.htm
- Método Botvinnik: https://saychess.substack.com/p/the-botvinnik-method-for-chess-improvement
- Yusupov/Dvoretsky sobre análise: https://chess.com/blog/Chessmo/analyze-your-own-games
- Lances candidatos (Kotov): https://en.wikipedia.org/wiki/Candidate_move
- Kotov e ciência cognitiva: https://lichess.org/@/NDpatzer/blog/think-like-a-grandmaster-kotovs-connections-to-cognitive-science/e1tYfOgB
- Crítica ao Woodpecker: https://www.zwischenzug.gg/p/the-woodpecker-method
- Chunking (Chase & Simon): https://en.wikipedia.org/wiki/Chunking_(psychology)
- Gobet, "Expert memory: a comparison of four theories": https://bura.brunel.ac.uk/bitstream/2438/815/1/FullText.pdf
- Gobet, Lane & Lloyd-Kelly, chunks e templates: https://pmc.ncbi.nlm.nih.gov/articles/PMC4657374
- Gobet & Ereku, Carlsen e prática deliberada: https://pmc.ncbi.nlm.nih.gov/articles/PMC4132259
- Psicologia cognitiva do xadrez: https://www.chess.com/article/the-cognitive-psychology-of-chess
- Sala, Foley & Gobet, xadrez na escola: https://pmc.ncbi.nlm.nih.gov/articles/PMC5322219/
- Weinstein, Madan & Sumeracki, seis estratégias de aprendizagem: https://cognitiveresearchjournal.springeropen.com/articles/10.1186/s41235-017-0087-y
- Efeito de reversão da expertise: https://en.wikipedia.org/wiki/Expertise_reversal_effect
- Radesky et al., design manipulador em apps infantis: https://pmc.ncbi.nlm.nih.gov/articles/PMC9206186/
