# Tentativas: lataria curva no gerador de carro

O [plano](../../planos/2026-12-27-lataria-curva-no-gerador-de-carro.md) começa pelo desenho do sedã em três versões de lataria, a suavizada, a intermediária e a realista, ao lado do detalhado de hoje. A pessoa aprovou: "sim, pode abrir o plano e começar pelos desenhos do sedã" (por: brigsd, 2026-12-27).

As versões estão em `versoes-lado-a-lado.png`, `versoes-de-perto.png` e `versoes-reflexo.png`. O mesmo código com outro pedido está em `mesmo-pedido-outros-carros.png`. Tudo sai de `node desenhar.mjs`, e os números saem de `node medir.mjs`, `node todos-os-perfis.mjs` e `node ensaio-dos-caminhos.mjs`.

## O que se tentou

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| Uma gaiola tirada do esqueleto e subdividida dá a chapa curva. | Painel do lado com o arco, 97 pontos de gaiola, `caminhos.png`. | 9.472 triângulos em 28 ms. A subdivisão encolhe a borda do arco 13,0 mm. Presa nas medidas, a borda fica a 10,5 mm, a meia largura passa 1,87 mm do pedido e a chapa afunda 1,19 mm acima do arco. | Descartada. |
| A mesma gaiola, posta sobre a forma curva, corrige o erro. | O mesmo painel. | A borda continua a 10,5 mm, a largura passa 2,05 mm e o afundamento sobe a 1,77 mm. | Descartada. |
| A chapa é uma função do espaço, montada com as medidas do esqueleto, e a malha é projetada nela. | O mesmo painel. | 7.470 triângulos em 188 ms. A borda do arco fica a 0,0 mm, a meia largura a 0,59 mm do pedido e a porta afunda 0,05 mm. Acima do arco são 1,89 mm, que incluem o volume pedido ao para-lama. | Escolhida. |
| Os cortes de vidro, luz e fresta podem usar a normal das faces vizinhas, como a bancada faz. | A mesma malha com as duas leituras, `normais.png`. | As listras do reflexo se quebram ao longo dos cortes e na porta. Com a normal da forma elas seguem por cima do corte. | A normal vem da forma. |
| Simplificar a malha depois dos cortes baixa os triângulos sem custo. | Tolerância de 0,3 a 1,5 mm. | A suavizada caiu de 36.122 para 21.444 triângulos a 0,5 mm, e a intermediária de 48.396 para 32.438 a 0,3 mm, em malhas anteriores à final, com riscos no reflexo. | Fora. A redução precisa vir antes do corte. |

## As medidas do sedã

O pedido é 4.120,0 x 1.650,0 x 1.420,0 mm, sem contar os retrovisores.

| Medida | 0. Hoje | 1. Suavizada | 2. Intermediária | 3. Realista |
| --- | --- | --- | --- | --- |
| Comprimento, largura e altura, em mm | 4.120,0 x 1.650,0 x 1.420,0 | 4.119,8 x 1.649,0 x 1.419,8 | 4.119,8 x 1.650,0 x 1.419,9 | 4.120,0 x 1.650,0 x 1.420,0 |
| Triângulos | 3.736 | 65.918 | 112.442 | 207.536 |
| Lataria | 1.304 | 39.616 | 64.706 | 154.564 |
| Rodas | 1.368 | 6.200 | 11.496 | 16.272 |
| Vidros | 88 | 4.634 | 7.122 | 11.028 |
| Para-choques | 60 | 7.556 | 16.390 | na lataria |
| Faróis, grade e lanternas | 420 | 4.360 | 4.348 | 12.944 |
| Entrada de ar | com a grade | 1.778 | 1.550 | 3.154 |
| Retrovisores, maçanetas, limpadores, placas e escapamento | 496 | 1.774 | 6.830 | 9.574 |
| Tempo de geração | 0,5 s | 7,4 s | 13,1 s | 31,0 s |
| Arestas abertas, em todos os corpos | 0 | 0 | 0 | 0 |
| Faces viradas na pele, antes dos cortes | não se aplica | 0 | 0 | 0 |
| Faces finas, no carro e na lataria | 0 e 0 | 899 e 591 | 1.963 e 1.211 | 3.711 e 2.442 |
| Peças soltas e pares com volume comum | 0 e 0 | 0 e 0 | 0 e 0 | 0 e 0 |
| Maior distância da malha à forma, em mm | não se aplica | 3,00 | 1,62 | 1,05 |
| Maior afundamento no teto, para-brisa, capô e tampa, em mm | não medido | 0,00 | 0,02 | 0,00 |
| Afundamento no alto da porta, em mm | não medido | 1,38 | 0,64 | 0,43 |
| Afundamento no ombro, em mm | não medido | 2,00 | 1,48 | 0,48 |

O afundamento da porta e do ombro é da malha. A mesma linha lida na forma, sem malha, dá no máximo 0,07 mm. As faces finas nascem nos cortes, e a conferência que a família tem hoje as contaria. A largura das frestas é constante por construção, e não foi medida à parte.

Cada medida passou por uma forma errada. O retrovisor afastado foi acusado como solto, e o enterrado deu 38.887 mm³ de volume comum. Um triângulo tirado deu 3 arestas abertas, e dez triângulos virados deram 10. O teto com onda de 1 mm afundou 0,66 mm contra 0,00, e o carro 0,2% maior passou 8,0 mm do pedido. No ensaio dos caminhos, o arco liso deu 0,000 mm e o ondulado 1,538.

A primeira conferência de peça solta não acusou o retrovisor solto, porque o espelho e a concha, soltos juntos, contavam como apoio um do outro. A que ficou parte da lataria e segue os contatos.

## O mesmo código em outros carros

O hatch, o sedã grande e a SUV saíram nas versões 2 e 3 trocando só o perfil do pedido, com 0 aresta aberta, 0 peça solta e 0 volume comum. A maior diferença de medida foi 1,0 mm, no comprimento do sedã grande realista. As gerações levaram de 12,9 a 14,6 s na versão 2 e de 28,5 a 34,9 s na 3.

Dois defeitos apareceram nesses carros e foram corrigidos no código geral. No hatch, a cabine passava da traseira. No sedã grande, a janela de trás se cruzava e ocupava 7,6 milhões de mm³ da lataria.

A versão 2 foi tentada nos 19 perfis. Dezesseis saíram fechados, sem peça solta e a até 0,9 mm das medidas, em 11 a 17 s. Os três conversíveis (`conversivel`, `conversivel-compacto` e `roadster`) quebraram, porque o campo só conhece cabine com teto. As três picapes passam nas medidas e estão erradas na forma: a caçamba sai tampada, como um porta-malas, porque o desenho não a abre. Assim, 13 dos 19 saem inteiros do código de hoje, e deles só se olharam em imagem o sedã, o hatch, o sedã grande, a SUV, a van, a minivan e o `baixo`.

## O que cada versão pede do gerador

As três usam o mesmo código e mudam os números de curvatura e de malha. Todas pedem a caçamba, a cabine aberta e a normal que acompanha a malha. O núcleo não tem operação que faça malha a partir de uma função do espaço, nem forma de levar no corpo salvo a normal da superfície de origem. A primeira pode viver na família. A segunda toca o que a bancada e o produto leem, e falta verificar se a família a resolve sozinha.

A suavizada pede o menos e tem o risco menor. Continua com 18 vezes os triângulos de hoje, e o ganho de realismo é pequeno: a frente e os faróis ainda são retos. Não serve como carro de poucos triângulos sem outra malha.

A intermediária pede para-lamas com volume, contornos de luz arredondados e para-choque separado que segue a chapa. O risco está nos perfis que ninguém olhou e no peso dos para-choques, que gastam 16.390 triângulos.

A realista pede ainda vincos no capô, soleira, para-choque integrado e luzes com peças internas. O risco é o tempo, de 30 a 40 s no computador do ensaio contra o limite de 60, e o número de triângulos. Cada linha a mais é uma relação que precisa valer nos 19 perfis, e ela só foi provada em quatro.

## O que ainda não está bom

O reflexo da suavizada e da intermediária tem listras serrilhadas no para-lama e na porta, porque a malha é grossa para a curva; na cor vermelha isso quase não aparece. As rodas são iguais em todos os carros, e o pneu é liso. As duas saídas do escapamento das versões 1 e 2 são canos retos e compridos por baixo do para-choque. Na realista, a lateral da porta é pouco marcada. Os retrovisores da suavizada seguem facetados. O tempo e os triângulos vêm antes de qualquer detalhe novo.

## Os faróis da versão realista em três opções

A pessoa viu as versões e respondeu: "da pra melhorar a qualidade desses farois," (por: brigsd, 2026-12-28). O farol de antes era de blocos claros num buraco preto, sem lente nem fundo. As três opções estão em `farois-opcoes.png` e, no hatch e na SUV, em `farois-outros-carros.png`. O desenho está em `farois.mjs`, e as medidas saem de `node medir-farois.mjs <opção> <perfil>`. As três ficam, como opção do gerador. A pessoa disse: "as 3 variações pode ser, já que o motor pode gerar né. Só oque me preocupa é a linha das portas, que esta distorcida por causa da lataria" (por: brigsd, 2026-12-28). Isso ainda não aprova a versão 3 nem a lente transparente.

A opção A tem dois projetores redondos de tamanhos diferentes, tira de luz do dia no alto e no canto, e pisca na ponta. A B é fina, com régua de luz embaixo e módulos pequenos em fila. A C tem um refletor grande de facetas em volta da lâmpada e o pisca âmbar no canto. A lanterna de cada uma segue o mesmo desenho. Nas três, o conjunto vai da linha do capô à do para-choque, ou à metade dessa altura na B, dobra pelo para-lama, e a grade ganhou a mesma altura e o lado paralelo ao do farol.

A lente é transparente. O material da receita já aceita `mistura: 'transparente'` com `opacidade`, e o `carro-quadrado` e o `furgao-realista` fazem assim, com refletor e lâmpada atrás. A opacidade do desenho é 0,10 na lente clara, 0,36 na fumê e 0,60 na vermelha e na âmbar. O plano deixa o vidro transparente de fora e não aceita material novo, e as opções usam os dois, porque o refletor, a máscara e as lentes têm cores que a receita do carro não tem. Levar qualquer uma ao gerador depende de a pessoa aceitar isso. As janelas seguem opacas.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| O fundo da caixa pode ser a chapa do carro inteiro recuada 96 mm. | Refletor da opção C no sedã. | O refletor ficou cortado, com um buraco no fundo, e o carro levou de 49 a 73 s. | Trocado por um fundo medido do eixo da quina do carro e cascas só do pedaço da luz, com 122 mm de fundo: 30 a 40 s, sem o buraco. |
| Dois projetores iguais ligados por barras leem como farol. | Opção A de perto. | A leitura é de óculos. | Projetores de tamanhos diferentes, sem as barras. |
| A tira de luz e a lâmpada assentam na caixa se a peça inteira a toca. | Conferência de cada pedaço da óptica contra a caixa. | Três pedaços flutuavam na opção A, com folga de 2,4 mm no que foi medido um a um; a conferência por peça não os via. | O tambor do módulo assenta no fundo do furo, e a conferência por pedaço ficou. |

| Medida, no sedã | A | B | C |
| --- | --- | --- | --- |
| Triângulos de um farol e de uma lanterna | 32.590 e 18.104 | 17.680 e 12.962 | 27.554 e 27.840 |
| Triângulos do carro, contra 207.536 com o farol de antes | 311.864 | 273.408 | 319.472 |
| Tempo de geração | 31,8 s | 32,4 s | 34,3 s |
| Arestas abertas, peças soltas, pedaços soltos e pares cruzados | 0 | 0 | 0 |
| Largura da fresta do farol, pedida em 3,2 mm | 3,19 a 3,21 | 3,19 a 3,21 | 3,19 a 3,20 |
| Largura da fresta da lanterna, em mm | 3,19 a 3,22 | 3,19 a 3,21 | 3,19 a 3,61 |
| O que a lente passa da chapa, em mm | 0,50 | 0,00 | 0,50 |
| Diferença entre os dois lados, em mm³ | 0,0 | 0,0 | 0,0 |

O 3,61 da lanterna C está onde a lente se divide em três cores, e a medida pega a divisão junto. No hatch e na SUV as três opções dão 0 nas mesmas conferências, com a fresta do farol entre 3,19 e 3,21 mm e de 29,8 a 40,1 s. Os módulos redondos seguem redondos em todos os carros. Na B, o farol leva quatro módulos no sedã, no hatch e na SUV, com tamanho pela altura disponível.

Os controles acusaram todos: a lente 1 mm para o lado deu fresta de 3,11 a 4,18 mm; 6 mm para a frente, passou 5,87 mm da chapa e saiu como solta; a óptica 30 mm para a frente cruzou a caixa e a lente; o pedaço solto plantado foi acusado; um lado 1% maior deu 72.165 mm³; e um triângulo a menos, 3 arestas abertas.

A entrada de ar e o escapamento da versão realista também mudaram. As barras ficam de 5,4 a 7,9 mm atrás da chapa na ponta da boca, e com 25 mm para a frente a medida acusa 17,1 mm na silhueta. A ponteira do escapamento é curta e sobe até o fundo.

O que ainda não está bom nos faróis: o interior custa de 66 a 112 mil triângulos no carro, com os dois lados, a grade e os recortes na lataria. Na A, os aros redondos com fundo escuro ainda lembram olhos quando vistos bem de frente. Na B, a lanterna é escura, os módulos dela quase não aparecem, e na SUV só cabem dois. Na C, o refletor fica acinzentado e liso, sem os frisos que a lente clássica tem. As lâmpadas da lanterna C são bolas lisas.

## As linhas das portas e o teto da versão realista

A pessoa apontou dois defeitos na versão 3: a linha das portas, na frase acima, e o teto: "é que parece um teto de fusca, ta tipo redondo, não combina com o sedã" (por: brigsd, 2026-12-28). A troca está em `antes-e-depois.png` e, nos outros carros, em `antes-e-depois-outros-carros.png`. Os números saem de `node medir-forma.mjs <perfil> <realista ou realistaAntes>`. As folhas de versões e de faróis, e as tabelas acima, mostram a versão 3 de antes, que o código guarda como `realistaAntes`.

A chapa do lado mudava de sentido três vezes da soleira à janela: na soleira saliente, na cava do meio da porta e no ombro, que caía 50 mm e virava de repente para a janela. A linha da porta, que corre sobre ela, mostrava cada uma. Agora o lado é uma curva só, da soleira ao alto da janela, com a barriga a 0,62 da altura da chapa. O volume do para-lama acaba antes da linha da porta. A borda de trás desce rente à janela, faz uma volta e segue o arco à distância constante; a da frente vira com 260 mm de raio.

O teto novo sai de frações do perfil. A coroa é 1,1% do comprimento do teto e 2,8% da meia largura. O raio na virada para o para-brisa é 18% da altura da cabine. Para o vidro de trás são 18% com porta-malas e 12% sem ele, e para o lado, 6%.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| Cabine e corpo podem dividir a mesma parede, com a mistura de sempre no encontro. | Sedã, com o reflexo em listras. | Um calombo descia da coluna de trás pelo para-lama, e pontos escuros apareciam na porta, onde a cabine acabava rente à chapa. | A mistura vale zero na parede, e abaixo do ombro a cabine entra no corpo. |
| O volume do para-lama pode ter a mesma largura em todo carro. | SUV, em que o arco fica a 49 mm da linha da frente. | A linha da frente mudava de sentido uma vez e desviava 12,3 mm. | O volume acaba a 0,95 da distância até a linha: 0 mudança e 4,6 mm. |
| Toda porta de trás contorna o arco. | Os perfis do gerador, só com o contorno. | Na van, de porta reta, a volta saía 27 m para trás. | A porta reta segue reta. |

A conta de mudanças de sentido só aceita trecho que vira 1 grau ou mais, porque abaixo disso, em 100 mm de linha, a flecha é de 0,4 mm, um décimo da fresta. O desvio é a maior distância da seção ao cubo que melhor a segue. Cada par da tabela é antes e depois.

| Medida | Sedã | Hatch | SUV | Sedã grande |
| --- | --- | --- | --- | --- |
| Mudanças de sentido na seção, linha da frente | 3 e 0 | 3 e 0 | 4 e 0 | 3 e 0 |
| Na linha entre as portas | 3 e 0 | 3 e 0 | 4 e 0 | 3 e 0 |
| Na linha de trás | 3 e 0 | 6 e 2 | 5 e 0 | 3 e 0 |
| Mudanças na linha de trás, vista de lado | 1 e 1 | 1 e 1 | 1 e 1 | 1 e 1 |
| Mudanças da chapa em planta, no meio da porta | 0 e 0 | 0 e 0 | 0 e 0 | 0 e 0 |
| Desvio da linha entre as portas, em mm | 16,9 e 4,8 | 17,4 e 4,8 | 23,9 e 4,4 | 24,9 e 4,5 |
| Quebra da linha ao entrar na coluna preta, em graus | 20,8 e 1,4 | 22,3 e 1,3 | 24,5 e 1,0 | 26,7 e 1,3 |
| Distância da linha de trás até o arco, depois, em mm | 101,9 | 100,1 a 100,2 | 65,2 | 104,5 |
| Teto a até 3 graus do plano, em mm | 455 e 1.090 | 825 e 1.510 | 1.360 e 2.080 | 540 e 1.350 |
| Comprimento do teto no esqueleto, em mm | 1.151 | 1.597 | 2.190 | 1.366 |
| Maior queda do teto abaixo do esqueleto, em mm | 52,4 e 13,7 | 52,7 e 23,6 | 59,6 e 28,6 | 62,1 e 15,3 |
| Flecha do para-brisa de perfil, em mm | 17,2 e 1,7 | 14,7 e 1,7 | 14,3 e 1,9 | 22,0 e 2,1 |
| Flecha do vidro de trás de perfil, em mm | 15,0 e 1,4 | 4,4 e 1,3 | 9,6 e 4,1 | 18,6 e 1,8 |
| Maior distância do para-brisa ao esqueleto, em mm | 29,8 e 16,9 | 30,8 e 17,0 | 34,0 e 18,8 | 34,5 e 20,1 |
| Maior distância do vidro de trás ao esqueleto, em mm | 29,8 e 16,6 | 24,7 e 13,6 | 31,3 e 17,3 | 31,7 e 20,1 |
| Extensão da virada do teto para o para-brisa, em mm | 605 e 95 | 560 e 110 | 495 e 150 | 700 e 100 |
| Extensão da virada para o vidro de trás, em mm | 580 e 110 | 405 e 125 | 390 e 130 | 795 e 75 |
| De frente, extensão do canto do teto, em mm | 365 e 95 | 360 e 105 | 390 e 125 | 420 e 115 |
| De frente, maior distância do lado da cabine ao esqueleto, em mm | 16,4 e 9,8 | 16,5 e 12,2 | 18,4 e 18,5 | 19,5 e 17,2 |
| Raio pedido no para-brisa, no vidro de trás e no lado, em mm | 93, 93 e 31 | 100, 67 e 33 | 113, 75 e 38 | 97, 97 e 32 |

A mudança de sentido da linha de trás vista de lado é a passagem da volta para o arco, e fica. As duas que sobram na seção do hatch vêm do contorno: a linha passa por cima da roda e anda para a frente enquanto a chapa estreita para trás. De perto e de trás ela se vê limpa.

Com o farol A, os quatro carros dão 0 aresta aberta, 0 peça solta e 0 par cruzado, e as medidas ficam a até 0,2 mm do pedido. O sedã tem 284.352 triângulos, contra 311.864, e leva cerca de 40 s. Com os faróis B e C o sedã também dá 0 nas mesmas conferências. A van, a perua e a picape também saem fechadas. O `compacto` solta a luz de ré do farol antigo a 4,6 mm, antes e depois da troca.

O que ainda não está bom: com o ombro liso, a lateral não tem nenhum vinco e o volume vem só dos para-lamas. Os cantos das janelas são quase vivos em cima, o que deixa a cabine com ar de carro antigo. O reflexo em listras ainda serrilha na volta do arco de trás. A tampa do porta-malas é lisa e reta.

## O retrovisor no triângulo da janela

A pessoa aprovou a versão realista e pediu: "só antes disso precisa ajustar os retrovisores dentro da moldura da janela ou aonde ele pertence, não me lembro como é em carro" (por: brigsd, 2026-12-28). A troca está em `retrovisor-antes-e-depois.png` e, nos quatro carros, em `retrovisor-outros-carros.png`. Os números saem de `node medir-retrovisor.mjs <perfil>`. O código guarda o retrovisor de antes como `realistaDaHaste`, e as folhas da seção acima o mostram.

O retrovisor ficou no canto dianteiro de baixo da janela da frente. Uma peça preta e opaca toma a ponta aguda dela e acompanha a base e a borda inclinada com a folga do vidro. A divisa com o vidro é em pé. O pé sai do centro do maior círculo que cabe nessa peça e entra no lado de dentro da casca.

A peça vai da ponta da janela até onde a borda inclinada chega a 0,38 da altura, sem passar de 0,3 do comprimento. Se isso der menos de 90 mm na largura do sedã, a janela é quase em pé, e a peça vira uma faixa de 90 mm com a mesma divisa. Dos 19 perfis, só o `suv-curto` cai na faixa, com 96 mm, e sai fechado. A van dá triângulo de 181 mm. Os três conversíveis não têm janela da frente no esqueleto e ficam sem a peça.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| O tamanho do pé pode ser uma fração do comprimento e da altura do triângulo. | Os quatro carros. | Na SUV, de janela mais em pé, a raiz do pé encostava na lataria. | O pé sai do maior círculo que cabe na peça, e fica a 17,8 mm da lataria na SUV. |
| A linha nova da porta só serve a carro de quatro portas. | Picape, de perto. | A linha da frente ainda fazia o joelho junto da ponta da janela. | A regra passou a valer também com duas portas. |

| Medida | Sedã | Hatch | SUV | Picape |
| --- | --- | --- | --- | --- |
| Pé ao triângulo, pé à casca e espelho à casca, em mm | 0 | 0 | 0 | 0 |
| Arestas abertas, peças soltas e pares cruzados | 0 | 0 | 0 | 0 |
| Pé até a lataria, em mm | 15,3 | 15,5 | 17,8 | 17,0 |
| Pé por dentro da linha da porta, em mm | 34,1 | 34,2 | 37,4 | 37,6 |
| Folga do triângulo e do vidro na moldura, em mm | 9 e 9 | 9 e 9 | 9 e 9 | 9 e 9 |
| Folga entre o triângulo e o vidro, em mm | 5 | 5 | 5 | 5 |
| Casca, largura x altura x fundo, em mm | 184 x 125 x 94 | 184 x 125 x 94 | 203 x 138 x 103 | 201 x 136 x 102 |
| Casca até o vidro e a lataria, em mm | 38,4 | 39,0 | 44,6 | 42,1 |
| Diferença entre os dois lados, em mm³ | 0 | 0 | 0 | 0 |
| Largura do carro e pedida, em mm | 1.650,1 e 1.650 | 1.650,1 e 1.650 | 1.820,2 e 1.820 | 1.800,1 e 1.800 |
| Largura com os retrovisores, em mm | 1.974 | 1.984 | 2.210 | 2.154 |
| Triângulos do carro | 289.268 | 281.272 | 319.566 | 313.698 |

Os controles acusaram todos. O pé 90 mm para a frente ficou 28 mm fora da linha da porta. O pé 25 mm para fora ficou a 24 mm do triângulo e saiu como solto. A casca 70 mm para fora saiu solta, a 60 mm do pé. O pé 60 mm para baixo cruzou 77.865 mm³ da lataria. O triângulo 4 mm para cima deu folgas de 13 e 5,8 mm e 45.574 mm³ entre os dois lados. Um triângulo de malha a menos deu 3 arestas abertas, e o retrovisor contado na largura deu 1.974,4 mm.

O que ainda não está bom: o preto do triângulo e o do vidro são próximos, e de longe a divisa quase some. O espelho é cinza liso e não reflete o carro. A caçamba da picape segue tampada, para a fatia seguinte.

## O sedã no gerador, construção `inteiro`

A família `carro-lowpoly` passou a fazer este sedã na versão 0.18.0, com `detalhe: 'realista'`, `construcao: 'inteiro'` e `farol` em `projetores` (A), `regua` (B) ou `refletor` (C). `receita-do-sedan.js` é a receita feita só com a tabela, `sedan-do-gerador.png` põe o desenho aprovado ao lado do gerador, e `node gerador.mjs medir [farol]` compara as duas superfícies. O desenho desta pasta continua como estava.

A comparação olha o carro de 14 direções e mede só os pontos que alguma delas vê. Do gerador ao desenho, 99% dos pontos ficam a até 0,6 mm. Os vidros, os retrovisores e as rodas ficam a até 0,5 mm, e a chapa a até 0,8 mm, tirando a borda de baixo junto das rodas, a 2,1 mm. As distâncias maiores são de superfície que o gerador tirou por não aparecer: a fenda atrás da entrada de ar, que entrava 330 mm a mais no miolo do carro (96 mm), o fundo das lanternas (3,3 mm) e as costas das molduras (8 mm).

| Medida | Farol A | Farol B | Farol C |
| --- | --- | --- | --- |
| Triângulos no desenho | 289.268 | 250.628 | 296.456 |
| Triângulos no gerador | 138.612 | 123.990 | 134.092 |
| Arestas abertas, faces viradas, peças soltas e pares cruzados | 0 | 0 | 0 |
| Fresta da lente, em mm (pedida: 3,2) | 3,05 a 3,24 | 3,04 a 3,25 | 3,02 a 3,24 |
| Pé do retrovisor à lataria, em mm | 15,5 | 15,5 | 15,5 |

A maior ondulação é de 0,39 mm, no ombro ao comprido, e já está na forma do desenho. Nenhuma linha de porta muda de sentido. O carro leva de 13 a 16 s, contra 51 s do desenho: perto de 5 s na chapa, 5 s para tirar triângulos, 3,5 s nos cortes e 1 s nas luzes. A receita inteira executa em 15 s.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| Tirar triângulos junta vértices sem mudar o reflexo. | Limite de 0,1 mm na forma e 1° na normal. | A malha cai pela metade. A conferência achou uma face 43° fora, porque a marca de quina não acompanhava a troca. | Marca corrigida, e a conferência fica na família. |
| A bancada calcula a normal da peça salva com um ângulo só. | 40° em tudo. | Traços vermelhos ao longo da fresta do para-choque. | Dois grupos: 30° na chapa e 45° nas peças. |
| A lente acaba onde o contorno acaba. | `descrever` na receita. | A lente da lanterna tocava o degrau da abertura no canto de baixo. | A lente fica 0,3 mm acima dele, e a conferência mede isso. |
| O que serve ao sedã de base serve aos outros sedãs. | Os cinco perfis de sedã. | No `grande` a barra soltava da moldura, e no `compacto` o limpador só encostava no vidro. | A moldura acompanha a barra, e o limpador entra 0,2 mm no vidro. |

O que ainda não está bom: o reflexo em listras sai um pouco mais serrilhado que no desenho, porque a peça salva não leva a normal da curva, e sim a calculada das faces. Em 99% da área a diferença é de até 2°. Os defeitos de forma da seção dos quatro carros continuam: lateral sem vinco, cantos de janela quase vivos e tampa lisa.

## O sedã no gerador, construção `portas`

`construcao: 'portas'` faz o mesmo sedã com a carroceria oca e quatro portas em peças, na versão 0.19.0, nos cinco perfis e com os três faróis. A imagem é `sedan-com-portas.png`, e os números saem de `node com-portas.mjs medir [perfil]`. Os contornos das portas são os do `inteiro`, e a lataria é repartida depois de pronta, no meio da fresta que já tinha; por isso a porta fechada é a mesma chapa.

A abertura de cada porta se pede em `aberturaDianteiraEsq` e nas outras três, com `fechada` (o padrão), `meia` (35 graus) ou `aberta` (68), e qualquer ângulo de 0 a 68 sai de `carroRealistaDe(tabela, { dianteiraEsq: 33 })`. O ângulo não é parâmetro numérico porque a aprovação da família prova os extremos de todo número em cada perfil do carro simples, que não tem porta, e recusaria o contrato por um extremo que nunca se constrói.

A dobradiça fica 15 mm dentro da chapa e de 55 a 59 mm atrás da borda da frente da porta. O recuo é o menor em que a quina de fora da porta avança até 3,4 mm sobre a fresta de 4,5 ao girar. As duas dobradiças de cada porta partilham o mesmo eixo, inclinado de 2 a 3 graus para acompanhar a chapa. O fim do curso é de 68 graus, dentro dos 65 a 70 pedidos, e é ele que dá a profundidade do batente: a borda da frente da porta aberta entra atrás do para-lama, e o batente fica 3 mm além dela, a 68 mm da chapa no sedã de base e a 71 no `grande`.

| Medida | base, farol A | base, B | base, C | compacto | alto | baixo | grande |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Triângulos | 165.382 | 150.760 | 160.862 | 159.456 | 179.320 | 167.024 | 176.472 |

No sedã de base, 99% dos pontos à vista do `inteiro` ficam a até 0,02 mm do carro de portas fechadas, e 99,9% a até 3,45 mm. As distâncias maiores estão dentro da fresta, onde o fundo do sulco deu lugar ao batente: 6 mm num sentido e 55 mm no outro. A fresta das portas vai de 4,35 a 4,60 mm no sedã de base e de 4,35 a 4,80 nos cinco perfis, para 4,5 pedidos.

A conferência gira cada porta de 0 a 68 graus, com passo de meio grau até 3 graus, contra a carroceria, e contra a vizinha do mesmo lado em todas as combinações de ângulo. A menor folga nos cinco perfis é de 1,4 mm, entre a porta e a carroceria com ela toda aberta, e também entre as duas portas quando a da frente está a 1 grau e a de trás fechada. A articulação do projeto (`src/autoria/conferir-articulacao.js`) também aceita as quatro, com 34 posições no curso, 12 até 3 graus e as aberturas simultâneas. Ela recebe uma montagem feita na hora com os corpos do carro, porque a família não grava montagem.

A dobradiça 60 mm mais atrás e a 40 mm mais funda reprovam mesmo sem os pinos na conta, porque a própria porta bate na carroceria. O eixo torto em 4 graus não faz a porta bater, e quem o acusa é o pino no furo do olhal. A porta com um pedaço solto e a fresta 2 mm fora também reprovam.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| A porta sai da lataria por um corte reto, de lado. | Corte pelo contorno da porta. | No alto, onde a chapa se inclina, sobrava uma tira de lataria presa à carroceria. | O corte segue a normal da chapa até o fundo da fresta. |
| Um batente de 58 mm serve a todos. | Os cinco perfis, no curso inteiro. | A borda da frente batia nele de 61 a 68 graus. | A profundidade sai da conta do giro de cada perfil. |
| A porta pode ter a mesma medida por fora e por dentro. | A porta de trás a 4 graus. | A quina de dentro batia no teto e na vizinha. | Dos 11 mm da chapa para dentro, a porta é 22 mm menor na frente e atrás e 10 no alto. |
| O contorno do vidro fecha a janela da porta. | A porta aberta, olhada contra a luz. | Pela junta de 9 mm da coluna preta se via o outro lado. | Uma guarnição preta fecha a junta por dentro. |

### Os acabamentos das portas

A versão 0.20.0 muda o que aparecia nas bordas. A virada da chapa, com 3 mm, tem a cor da lataria, e a borracha fica numa canaleta a 5 mm da face, para dentro. A coluna preta vai de ponta a ponta na borda da porta, sem o recorte no alto e no pé, e uma aba mais larga do lado das dobradiças fecha a fenda que se via contra a luz na coluna do meio.

Os pontos claros sobre as dobradiças eram do desenho da imagem, e a sombra não tinha parte neles: continuam com as sombras desligadas, e somem sem a suavização de serrilhado do navegador ou sem as dobradiças na cena. A suavização deixava passar a cor da dobradiça, vista quase de topo atrás da chapa. A imagem agora se desenha no dobro do tamanho e se reduz, sem essa suavização.

As medidas abaixo saem de `node com-portas.mjs medir <perfil>`, com o farol A. O desvio é a distância dos pontos à vista do `inteiro` ao carro de portas fechadas. O maior de todos está dentro da fresta, onde o fundo do sulco deu lugar ao batente.

| Medida, em mm | base | compacto | alto | baixo | grande |
| --- | --- | --- | --- | --- | --- |
| Triângulos | 177.928 | 172.182 | 193.170 | 181.414 | 189.180 |
| Desvio de 99% dos pontos | 0,03 | 0,02 | 0,03 | 0,03 | 0,03 |
| Desvio de 99,9% dos pontos | 7,0 | 4,3 | 7,1 | 4,5 | 7,0 |
| Desvio maior | 7,9 | 7,9 | 7,9 | 8,0 | 9,6 |
| Fresta, com 4,5 pedidos | 4,35 a 4,52 | 4,41 a 4,60 | 4,40 a 4,56 | 4,38 a 4,66 | 4,42 a 4,61 |
| Menor folga no curso | 1,16 | 0,93 | 1,10 | 1,12 | 1,15 |

A fresta passou a ser medida onde cada parede é reta, porque a virada e a canaleta davam larguras falsas. O farol B entrou no teste permanente, no sedã de base, sem carro a mais.

O que ainda não está bom: numa vista de trás e de lado, a linha da porta fechada fica um pouco mais fina e menos escura que no `inteiro`, porque a parede dela agora tem a cor da chapa. De frente e de lado ela é igual.

## O sedã no gerador, construção `interior`

`construcao: 'interior'` faz o carro de portas com os vidros transparentes e a cabine dentro, desde a versão 0.20.0, nos cinco perfis e com os três faróis. A imagem é `sedan-com-interior.png`, e os números saem de `node com-interior.mjs medir [perfil] [farol]`. São dois bancos da frente com apoio de cabeça, banco traseiro inteiriço, painel com capuz, três mostradores, quatro saídas de ar e rádio, volante com coluna, console com câmbio e freio de mão, três pedais, tapete, espelho, e o forro das portas, com apoio de braço e puxador, do teto e das colunas. O volante fica à esquerda, e as cores são as dos conversíveis.

| Medida | base | compacto | alto | baixo | grande |
| --- | --- | --- | --- | --- | --- |
| Triângulos, farol A | 217.860 | 212.002 | 234.688 | 218.440 | 227.208 |
| Triângulos, farol B | 203.238 | 197.822 | 219.388 | 209.640 | 215.144 |
| Triângulos, farol C | 213.396 | 207.128 | 234.772 | 211.456 | 223.986 |
| Assento, do calcanhar ao quadril, em mm | 260 | 282 | 340 | 150 | 285 |
| Encosto deitado, em graus | 25 | 25 | 25 | 41 | 25 |
| Encosto ao volante, em mm | 590 | 515 | 630 | 582 | 592 |
| Coxa ao volante, em mm | 247 | 259 | 333 | 165 | 252 |
| Quadril ao pedal, em mm | 827 | 740 | 803 | 780 | 819 |
| Cabeça ao teto na frente, em mm | 74 | 96 | 381 | 47 | 96 |
| Maior estatura no banco de trás, em m | 1,77 | 1,75 | 2,27 | 1,60 | 1,85 |
| Quadril de trás ao banco da frente, em mm | 531 | 481 | 601 | 487 | 601 |
| Forro da porta ao que há dentro, no curso todo, em mm | 15 | 16 | 16 | 23 | 18 |

As faixas aceitas estão em `USO`, em `conferencia-do-interior.js`, com o que cada uma guarda. São de conhecimento geral de projeto de sedã, com a pessoa de 1,75 m como medida, e nenhuma norma foi consultada. A altura do assento sai do vão entre o tapete e o teto, e o encosto só deita além dos 25 graus quando a cabeça não cabe.

A conferência olha para todos os lados dos olhos de quem senta em cada lugar. Onde se vê a cor da lataria falta forro, e onde se vê a rua sem vidro há um buraco. Nos quatro lugares não há rua, e desde a versão 0.22.0 a chapa também não aparece. As outras conferências da família medem os cruzamentos, as peças soltas e o curso das portas contra o interior, e dão zero defeito nas quinze combinações de perfil e farol. O teste permanente tem cinco delas, e as outras foram medidas por fora.

Reprovam o banco 60 mm para a porta, o volante no para-brisa, o pedal solto, o volante à direita, o encosto a 380 mm do volante, o apoio de braço 60 mm mais largo, a porta sem forro, o carro sem para-brisa, a costura que ondula ou some, a divisa de cor que anda e a porta com menos de 0,9 mm de folga.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| O pedal pende na distância certa do banco. | Os cinco perfis. | Ele sumia dentro da caixa da roda da frente. | O lugar dele sai da largura real do pneu. |
| A peça cortada pela parede da cabine encosta nela sem atravessar. | A conferência dos cruzamentos. | O painel entrava de 0,5 a 0,8 mm na carroceria, porque as duas malhas perdem triângulos em separado. | O painel e os bancos param 5 mm antes da parede e só tocam onde assentam. |
| O fundo da borda da porta muda de cor numa face só. | A folga de porta fechada. | Contato de 0,00 mm em três perfis, por lascas sem grossura. | Os dois pedaços se sobrepõem 2 mm. |
| A divisa das duas cores na borda da porta ondula por causa da malha afrouxada, ou da retirada de triângulos. | A malha fina ali, e depois a retirada quase desligada. | A ondulação continuou nos dois. | Causa achada na versão 0.21.0, abaixo. |

### Os acertos da versão 0.21.0

A divisa das duas cores ia e vinha entre 26 e 28 mm de fundo porque os dois pedaços da borda, um da cor da chapa e outro da cor do forro, tinham 2 mm de sobreposição e as paredes no mesmo lugar: a soma escolhia a cor face a face. O pedaço de dentro agora é 0,25 mm menor em volta. As costuras do banco de trás passavam por cima do relevo entre os lugares, e agora ficam nas partes planas de cada um. O corte seco acima da janela tinha duas causas. A mancha preta era o recorte do para-brisa, que atravessava a cabine na cor da borracha e acabava num degrau; ele agora tem a cor do forro e vai de ponta a ponta. A ponta da borracha, que acabava em degrau, desce em rampa. O fundo das dobradiças passou a seguir a mesma linha entre a cor da chapa e a do forro, porque de perto o retângulo vermelho no meio do cinza parecia erro.

| Medida nas quinze combinações, em mm | De | Até | Aceito |
| --- | --- | --- | --- |
| Desvio da costura à linha dela | 0,63 | 0,86 | 2 |
| Fundo em que a cor da chapa acaba, com 28 pedidos | 27,81 | 28,61 | 1 de variação em cada peça |
| Menor folga da porta no curso, na versão 0.22.0 | 0,93 | 1,16 | 0,9 |

A folga de 0,93 mm é a do `compacto`, e a conferência reprova abaixo de 0,9 em `portas` e em `interior`. A porta da frente 1,1 mm mais para dentro não encosta em nada nem muda a fresta, e só essa medida a acusa.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| O fio de 0,25 mm basta para a divisa ficar reta. | As quinze combinações. | No sedã de base sim; nos outros perfis ela andava até 1,7 mm, pela malha larga da superfície de corte. | A malha do corte ficou mais fina, e a variação maior é de 0,7 mm. |
| O corte novo não deixa resto. | A receita nos cinco perfis. | Duas lascas de duas faces em cada porta da frente contavam como corpos soltos, e só a receita as acusou. | Quem tira triângulos descarta a lasca que se reduz a duas faces. |

Os três testes lentos do carro realista viraram quinze arquivos, repartidos por perfil ou assunto. O mais longo leva 119 s, contra 612 antes. As conferências são as mesmas, e cada carro se faz uma vez por arquivo; os defeitos plantados usam o carro de base com o farol de menos triângulos. A conferência das portas também ficou mais rápida: 13 s, contra 21, no sedã de base, com as mesmas medidas.

O que ainda não está bom: no perfil `baixo` o banco de trás só serve a quem tem até 1,60 m. O espelho de dentro é cinza liso e não reflete.

### O vão das portas, na versão 0.22.0

A pessoa aceitou o interior e apontou um defeito: "mas tem algo de errado com as portas, mesmo abertas parece ter algo ainda no lugar delas fechadas" (por: brigsd, 2026-12-29). Nenhum corpo de porta tinha ficado no vão. O que ela via era da carroceria: na coluna do para-brisa a aba do batente estava solta, com um rasgo por onde se via o vidro, e em volta do vão a chapa alternava preto, cinza, vermelho e preto, como uma segunda moldura. O antes e o depois estão em `vao-das-portas.png`, feitos por `node vao-das-portas.mjs <raiz de antes>`, com uma cópia do repositório no commit `8b53598d8`.

O rasgo tinha duas causas, e cada uma se provou tirando a outra. A primeira só existia em `interior`: o recorte do para-brisa, que a versão 0.21.0 levou de ponta a ponta da cabine, cruzava a coluna por trás da parede do vão. Com ele passavam 26 raios por porta da frente, e sem ele, 1. A segunda valia também para `portas`: a fundura do batente se contava da chapa mais próxima, e naquela coluna a mais próxima é a do para-brisa. O fundo pedido era de 67 mm, e a 1.056 mm de altura ele ficava 232 mm para dentro do lado do carro.

A fundura agora também se conta do lado, e em volta de cada vão há uma caixa que nenhum recorte de dentro atravessa. A parede e a aba têm a cor da lataria até uma borracha só, na beira da aba, e o suporte da dobradiça tem a cor da aba. O vão preto da janela passou a ser só da porta, porque na carroceria ele deixava uma lasca preta na ponta entre as duas portas. A linha da porta fechada se lia pelo preto da parede do vão; uma fita preta de 3 mm na borda de cada porta faz isso agora.

| Medida nas trinta combinações de construção, perfil e farol | De | Até | Aceito |
| --- | --- | --- | --- |
| Raios que passam pela parede ou pela aba, de 3.348 a 4.356 por carro | 0 | 0 | 0 |
| Cores da chapa à beira da aba | 2 | 2 | lataria e borracha |
| Menor folga da porta no curso, em mm | 0,93 | 1,16 | 0,9 |
| Fresta, com 4,5 pedidos, em mm | 4,35 | 4,66 | 0,3 de desvio |
| Triângulos | 158.010 | 234.772 | 200 mil em `portas`, 250 mil em `interior` |

A conferência está em `conferencia-do-vao.js`. No sedã de base da versão anterior ela acusa 52 raios em `interior` e 34 em `portas`, e a cor errada em 228 dos 340 lugares medidos. Reprovam também o recorte que fura a coluna, a aba de 3 mm sem corpo atrás e a parede pintada de preto.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| Um miolo maciço até a fundura do batente fecha a coluna. | O sedã de base. | A fundura contada da chapa mais próxima punha o miolo no chão e na frente do para-brisa. | A distância se conta do lado do carro. |
| A parede vermelha não muda o carro fechado. | A mesma vista, antes e depois. | A linha das portas sumia no alto, na soleira e atrás. | A fita preta na borda da porta. |
| A fita pode dar a volta inteira na porta. | O curso da porta. | A folga caiu a 0,09 mm no lado da dobradiça, que ao abrir entra na fresta. | Ela para 60 mm antes desse lado. |
| A borracha que serve ao sedã de base serve a todos. | Os cinco perfis. | No `alto` a folga foi de 0,55 mm a 13 graus. | A borracha ao lado da janela fica 6 mm atrás da porta. |
| O vão da janela não toca o da porta. | A conferência no perfil `baixo`. | O canto dele mordia a coluna, em preto. | Ele só se recorta na porta. |

O desvio do `inteiro` ao carro de portas fechadas continua o da tabela das portas: 0,03 mm em 99% dos pontos no `base`, 7,9 mm no pior, dentro da fresta. A forma por fora é a mesma. A linha das portas ficou um pouco mais fina que antes no alto, na soleira e atrás, e perto da dobradiça a fita falta em 60 mm do alto e do pé, onde a linha é vermelha escura.

A conferência da vista olhava o carro de portas fechadas, de dentro, e nenhuma olhava o vão com a porta aberta. É por isso que o defeito passou.

### O hatch, na versão 0.23.0

O hatch sai com `detalhe: 'realista'` nas três construções e com os três faróis, em `hatch-realista.png`. A ferramenta é `carro-do-gerador.mjs`, que mede e desenha qualquer perfil aceito e põe o carro detalhado ao lado do realista. A forma espera a palavra da pessoa.

| Construção | Triângulos, do farol mais leve ao mais pesado | Tempo | Achados nos três faróis |
| --- | --- | --- | --- |
| `inteiro` | 122.420 a 135.682 | 10 a 12 s | 0 |
| `portas` | 164.518 a 177.746 | 20 a 21 s | 0 |
| `interior` | 205.294 a 218.526 | 35 a 36 s | 0 |

As portas abrem 68 graus com folga mínima de 1,15 mm na dianteira, 1,21 na traseira e 1,57 entre as duas. A fresta vai de 4,41 a 4,50 mm. As medidas saem a menos de 0,1 mm das pedidas. Atrás cabe quem tem 1,84 m.

As vinte combinações de perfil, construção e farol do sedã que se compararam saem com o mesmo hash de antes, contado sobre os vértices, os triângulos e as etiquetas de cada corpo, e os 76 carros simples e detalhados também. A ordem em que os sólidos nascem na biblioteca decide a ordem dos vértices: um sólido novo criado antes dos que já existiam muda o hash com a mesma forma. A comparação se faz sobre uma cópia parada do código, porque a corrida lê os arquivos a cada carro.

Os quatro primeiros defeitos da tabela passavam sem que nenhuma conferência os acusasse, e só a imagem os mostrou. As conferências medem agora a maçaneta, o vidro e a prateleira, e os testes do hatch têm um defeito plantado de cada uma.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| A maçaneta pode ficar a uma distância fixa da borda de trás da porta. | O hatch, em que essa borda passa por cima da roda. | Ela ficava a 1,3 mm da linha da porta. | Ela anda para a frente até 30 mm de folga, e a conferência pede 14. Os sedãs têm de 28 a 68. |
| O vidro de trás pode descer até onde descia o do sedã. | O hatch, de tampa em pé. | O vidro dobrava 30 graus no pé. | O pé é o do perfil, e a conferência aceita 15 graus. O hatch tem 6, e os sedãs, até 3,2. |
| A abertura da porta de trás não toca a prateleira. | O hatch, em que a porta passa do encosto. | Ela comia a prateleira por baixo do vidro. | Dali para trás a abertura para no fundo da aba. |
| A prateleira na altura da tampa fecha o canto do vidro. | A mesma vista. | Sobrava uma cunha em cada canto. | A prateleira vai até a borracha do vidro, e a conferência conta os lugares dela que faltam. |
| O limite de 28 mm da aba do vão serve a todos. | O hatch. | Acusava rasgo por 1 ou 2 mm num carro estreito. O rasgo que motivou a medida tinha 232 mm. | O limite é de 34 mm. |

#### Os tamanhos vizinhos do hatch

`node carro-do-gerador.mjs vizinhos hatch 0 190` muda oito medidas ao mesmo tempo, cada uma em até 7% para mais ou para menos, com sorteio que se repete, e descarta o que o contrato recusa. Todos saem com interior, e o farol muda de um para o outro.

Na versão final, 3 dos 190 têm achado, com limite de 5: no 64 a moldura da grade passa 3,57 mm da chapa, com limite de 3,5; no 154 a chapa se afasta 1,52 mm do desenho, com limite de 1,5; no 164 o alto da porta afunda 0,81 mm, com limite de 0,8. Cada carro leva perto de 70 s, contada a conferência, e os 190 levaram 2 h e 40 min em dois processos.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| O alto-falante da porta cabe sempre. | Vizinhos de porta curta embaixo, com a roda perto. | A borda dele batia na aba ao abrir, em 5 dos 35 primeiros. | Ele encolhe no que sobra entre a borda de trás e a dobradiça. |
| Uma tira de chapa ao pé da janela fecha o segundo furo da porta. | Vizinhos em que a janela chega à borda da porta. | O furo aparecia no alto. Com a tira na grossura toda a folga caía a 0,31 mm, e com 18 mm o furo voltava. | A tira vai até o alto, com 24 mm de grossura acima do pé. |
| O apoio de braço curto aceita o puxador no lugar de sempre. | Vizinho de porta curta. | A cava varava a ponta do apoio num túnel. | No apoio curto a cava recua. |
| A raiz do pé do retrovisor acompanha o triângulo da janela. | Vizinhos altos. | Ela encostava na chapa embaixo do vidro. | A raiz tem no máximo 39 mm. |
| A malha de fora com corda de 1 mm serve ao hatch. | Vizinhos. | A chapa se afastava até 1,72 mm do desenho embaixo da placa de trás, com limite de 1,5, e o alto da porta afundava 0,87, com limite de 0,8. | A corda da chapa de fora é de 0,8 mm sem tampa separada. Custa perto de mil triângulos. |
| O banco da frente cabe na parede da cabine. | Vizinho estreito e baixo. | Ele entrava 1,3 mm nela, no pé. | Ele encolhe até deixar 12 mm. |

### O SUV, na versão 0.24.0

O SUV sai com `detalhe: 'realista'` nas três construções e com os três faróis, nos três tamanhos: `suv`, `suv-longo` e `suv-curto`, este com duas portas, porque o número delas vem do perfil. As imagens são `suv-realista.png` e `suv-tres-tamanhos.png`, na mesma escala. A forma espera a palavra da pessoa.

| Perfil | `inteiro` | `portas` | `interior` | Tempo do `interior` | Achados nos três faróis |
| --- | --- | --- | --- | --- | --- |
| `suv-curto` | 121.470 a 142.300 | 148.338 a 169.172 | 189.622 a 210.456 | 38 a 41 s | 0 |
| `suv-longo` | 135.060 a 158.392 | 178.248 a 201.568 | 223.364 a 246.680 | 54 a 56 s | 0 |
| `suv` | 133.430 a 154.808 | 177.222 a 198.620 | 222.312 a 243.706 | 50 a 52 s | 0 |

As portas abrem 68 graus. No `suv` a folga mínima é de 1,17 mm na dianteira, 1,19 na traseira e 1,51 entre as duas; no `suv-longo`, 1,05, 1,19 e 1,43; no `suv-curto`, 1,15. A fresta vai de 4,32 a 4,72 mm.

`node carro-do-gerador.mjs assinar` refaz os carros de `assinaturas-do-realista.json` e compara o hash de cada um. O arquivo guarda os 54 do sedã e do hatch, tirados do código anterior ao SUV, e eles saem iguais; os 27 do SUV entraram com esta versão. O comando roda numa cópia parada do código e leva perto de 20 minutos nos 54. Ele acusou uma correção do SUV que mudava o sedã alto com o farol `refletor`, e a correção ficou só no SUV.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| A face de trás deita o mesmo em todo carro. | O SUV, em que o vidro nasce na própria face. | O vidro de trás dobrava no pé. | Com a janela atrás das portas, a face deita menos e o canto do vidro é mais justo. |
| O pé da porta pode entrar na quina de baixo. | As portas do SUV abrindo. | A folga caía a zero entre 16 e 20 graus. | A quina de baixo acaba antes do pé das portas. |
| A linha da frente da porta segue a janela. | Vizinhos de entre-eixos curto. | A porta passava por cima do para-lama. | A linha recua até deixar 62 mm do arco da roda. |
| A face da cabine entra no corpo a 0,6 por mm logo abaixo da lanterna. | O SUV curto visto de trás. | Um vinco de 10 graus corria a tampa de lado a lado. A face dobrada passava na conferência. | A entrada começa com inclinação zero, e a conferência mede o vinco. |
| A mistura da cabine com o corpo pode acabar a 4 mm da parede. | A quina de trás do SUV curto e do longo, acima da lanterna. | A chapa virava 26 graus em 5 mm, onde o hatch vira 7. | Na quina de trás a mistura vai até a parede: 8 graus. A conferência aceita 14. |
| O vão do teto começa 60 mm acima da cintura. | O canto de trás da cabine visto pelo vidro. | Ele furava a parede de trás embaixo do vidro e deixava um degrau de 48 mm. | O vão começa acima do pé do vidro, e a conferência soma a área de degrau. |
| A malha solta do batente serve a todos. | A beira de cima do vão da porta. | O reflexo saía em facetas, porque ali o batente cruza a dobra do teto. | No SUV ela é mais fina. Custa 600 triângulos. |
| O banco de trás encosta na cabine. | A receita do SUV curto. | Sobravam 6,7 mm em volta dele. | O pé dele vai até a parede plana de trás. |
| O enxugo mede só o vértice que sai. | O vizinho 101, na caixa da lanterna. | Duas faces quase planas se afastavam 0,5 mm cada uma, e as peças se cruzavam 2.738 mm³. | Fora da chapa, o enxugo mede também o meio das arestas novas. |
| A malha de partida se alisa 12 vezes. | Vizinhos do SUV curto. | Quadrados dobrados na quina de trás. | São 30 vezes, e a aresta curta que gira muito ainda se reparte. |
| A malha que separa a pintura do forro pode ser a de sempre. | Vizinhos 108 e 120. | A divisa de cor na borda da porta passava do limite por 0,1 a 0,3 mm. | No SUV essa malha é mais fina. |
| O lado do piso pode ficar rente ao assento de trás. | Vizinhos 148, 169 e 185. | O pé do banco tocava a parede. | Com a prateleira comprida o piso recua. |
| A coluna preta recua inteira para não tocar a do carro. | Vizinhos 149 e 158, com folga de 0,81 e 0,74 mm a 1,5 grau. | O recuo inteiro abria a fresta entre as portas para 5,30 mm, com limite de 4,9. | Recuam 0,5 mm só os 25 mm de cima: folga de 1,12 e 1,21. |
| A borda da porta de trás sempre chega ao arco da roda. | O vizinho 40 do `suv-longo`. | Com a roda longe ela descia, tornava a subir e se cruzava, e o gerador parava com erro. | Ali a borda é quase reta, com uma volta de 260 mm. |
| A borracha do alto fica 6 mm atrás da porta. | O vizinho 10 do `suv-longo`. | Folga de 0,42 mm a 13 graus. | No SUV são 7 mm. |
| O recorte da cabine deixa cada peça inteira. | Vizinhos 25 e 160 do `suv-curto`. | A caixa da roda soltava um canto de 1,2 cm³ do assento de trás, e a porta, um fio da saída de ar. | No SUV o pedaço solto sai: até 3 cm³ nos bancos e 1 mm³ nos comandos. |

#### Os tamanhos vizinhos do SUV

`node carro-do-gerador.mjs vizinhos suv 0 190` faz o mesmo sorteio do hatch. Os 190 correram enquanto o código ainda mudava, 74 numa versão e 116 na seguinte. Os que tinham achado e uma amostra se refizeram depois das correções; os outros não. Com isso 4 dos 190 têm achado, com limite de 5: no 31 há uma fenda de 0,2 por 0,03 mm no nicho da dobradiça; no 48 a ponteira do escapamento fica solta; no 54 sobram 149 mm entre a coxa e o volante, com mínimo de 150; no 109 a linha da porta vira perto de 1 grau. Os vizinhos do `suv` vão de 214.622 a 248.344 triângulos.

O `suv-longo` e o `suv-curto` só têm amostra. Em 15 tamanhos do `suv-longo`, o 5 e o 20 passam do limite do vidro de trás, com 16,1 e 15,9 graus para 15, e o 2 e o 5 passam de 250 mil triângulos, com 255.820 e 251.676. Em cerca de vinte do `suv-curto` nenhum ficou com achado. Os 190 de cada um não correram.

### A traseira lisa do SUV, na versão 0.25.0

A pessoa viu a quina de trás do SUV amassada, em volta da lanterna. A conferência de então a aprovava, porque só media quanto a chapa vira em 4 ou 5 mm, e a onda se espalha por 100 a 250 mm.

A medida nova percorre a chapa pronta, com a normal que a tela mostra, em linhas em pé e de través. Do para-choque ao vidro a normal só pode se deitar para cima, e do meio para o lado só se abrir; o que ela volta atrás, em graus, é a onda.

| Carro | Antes: a pior linha | Antes: linhas acima de 2,5 | Depois: a pior linha | Lado do vidro, antes e depois |
| --- | --- | --- | --- | --- |
| `suv-curto` | 6,82, na quina | 12 de 24 | 0,63 | 4,35 e 0,11 graus |
| `suv` | 4,37, na tampa | 6 de 24 | 0,65 | 2,60 e 0,57 |
| `suv-longo` | 11,70, na quina | 9 de 24 | 1,67 | 4,18 e 0,07 |
| `hatch` | 11,17, na quina | 12 de 22 | igual | 2,67 e igual |

A onda vinha do campo: nas mesmas linhas ele voltava até 12,3 graus antes, e volta até 0,24 depois. A malha fugia da normal do campo até 2 a 4 graus em pontos soltos, e só quebrava o reflexo em blocos.

A medida acusa também o hatch, que tem a tampa em duas faces e que a pessoa aceitou em 2026-12-29. Nele o número sai e não reprova, e a forma não mudou.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| A malha grossa amassa a chapa. | A normal do campo contra a da malha, nas mesmas linhas. | O campo ondulava mais que a malha, que até alisava a onda. | A correção é no campo. |
| Misturar as duas faces de trás numa faixa as junta. | A silhueta do SUV curto, de 20 em 20 mm. | Onde as duas são a mesma chapa a mistura sobe um sexto da faixa, 5 mm: a face ia de 3 a 10 graus e voltava a 1 na cintura, e ia a 2,5 graus para baixo na lanterna. | Uma face só, com um canto só, que a cabine e o corpo dividem; ali não há mistura. |
| O vidro e a face de trás podem se curvar em planta cada um do seu jeito. | O lado do vidro do SUV curto e do longo. | A face passava à frente do vidro nas pontas, e o lado dele ia de 8 graus a zero no meio da altura. | A curva em planta é a da face, e muda por igual do para-choque ao teto. |
| O canto de baixo do vidro se mede 40 mm acima da cintura. | O contorno do vidro. | O pé ficava para fora da linha do lado: dobra de 4,35 graus. | No SUV ele se mede na altura em que o vidro acaba. |
| A malha de sempre basta na tampa lisa. | As listras nos três. | Blocos acima da placa e perto da lanterna; a do SUV curto voltava 2,4 graus. | Ali ela se reparte com um terço do pedido. Custa de 2.500 a 3.400 triângulos, e o `inteiro` acaba com 532 a 2.980 a mais que na versão anterior, contando a lente e o fundo do vão das linhas abaixo. |
| Malha mais fina também na coluna e no para-choque. | O recorte da coluna de trás. | De 700 a 1.400 triângulos a mais, e a coluna ganhava riscos. | Fica só da linha do para-choque ao pé do vidro. |
| O vidro quase em pé pode ter a curva inteira. | Os vizinhos 20 do `suv-longo` e 5 do `suv-curto`. | A tampa ia 3 graus para trás, e o alto do vidro virava 18,1 e 15,5 graus, com limite de 15. | A curva se limita ao quanto o vidro deita, e o que deita menos que 5 graus encontra o teto num raio até um quarto menor: viram 9,6 e 8,8. |
| A conferência pode começar 10 mm acima da curva do para-choque. | Os vizinhos 8 do `suv-longo` e 4 do `suv-curto`. | A última face da curva, de 29 mm, dava 2,51 e 2,85 graus onde o campo não volta nada. | Ela começa 30 mm acima. Os três SUVs de antes continuam com 6 a 12 linhas reprovadas. |
| O contato entre duas peças sobrevive ao enxugo de cada uma. | A receita dos três SUVs contra a malha. | Com a chapa nova a ponteira do curto e o pé do retrovisor do longo ficaram a 0,010 e 0,016 mm de quem os segura; a lente da lanterna do curto entrava 0,43 mm na caixa, e o vidro de trás do médio, 0,401 na chapa, com limite de 0,4. | A ponteira e o pé entram 0,2 mm, a lente perde menos triângulos, e o fundo do vão mede o meio das arestas novas: as entradas da lente e do vidro ficam até 0,15 mm. |

A medida não vê a onda pequena onde a chapa já vira muito para o mesmo lado: um calombo de 5 mm bem na curva da cintura do `suv` dá 1,3 grau. Nos três SUVs de antes ela acusou de sobra em outras linhas.

No código final correram os vizinhos de 0 a 11 de cada tamanho e o 20 do `suv-longo`, 37 carros. Nenhum tem achado na traseira, nem no vidro de trás do 5 e do 20 do `suv-longo`. Quatro têm achados que o código de antes já dava iguais: no 6 do `suv-longo` e no 5 do `suv`, quem senta atrás vê 0,12 e 0,13% de lataria ou rua sem vidro; no 11 do `suv-longo` a óptica do farol entra 0,52 mm na caixa; no 9 do `suv-curto` o banco de trás sai em 3 pedaços. Três do `suv-longo` passam de 250 mil triângulos: o 2, com 258.134, o 5, com 256.322, e o 20, com 250.324. Só os testes cobram esse teto; o comando `vizinhos` não o aponta.

O que ainda se vê: nas listras, o para-choque de trás, que é quase plano, mostra blocos, como no hatch; na pintura quase não aparece.

### O tempo de gerar e de conferir, sem mudar a forma

Em 2026-12-30 a geração e as conferências do carro realista ficaram mais rápidas sem mudar um triângulo. A versão da família não subiu com isso, porque a forma, os parâmetros e as medidas não mudaram e nenhuma regra do repositório pede versão nova nesse caso. A tabela traz os segundos de `medir`, com um carro só na máquina de 4 núcleos, no código de partida e no final.

| Carro | Geração | Contatos e chapa | Portas | Vão | Interior | Total | Memória de pico |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `base`, `interior` | 28,3 → 21,2 | 5,2 → 3,1 | 19,2 → 4,9 | 0,9 → 0,4 | 2,8 → 1,6 | 56,4 → 31,2 | 1,8 → 1,9 GB |
| `hatch`, `interior` | 37,3 → 26,1 | 5,4 → 3,3 | 20,7 → 4,8 | 1,1 → 0,4 | 3,6 → 1,7 | 68,0 → 36,3 | 2,0 → 2,1 GB |
| `suv`, `interior` | 48,5 → 34,4 | 6,1 → 3,7 | 22,2 → 5,5 | 1,3 → 0,5 | 4,4 → 2,1 | 82,5 → 46,1 | 2,6 → 2,7 GB |
| `suv-longo`, `interior` | 53,4 → 36,7 | 6,1 → 3,6 | 21,3 → 5,6 | 1,4 → 0,4 | 5,6 → 1,8 | 87,8 → 48,1 | 2,8 → 3,0 GB |
| `suv`, `portas` | 29,3 → 24,8 | 5,1 → 3,5 | 20,5 → 4,6 | 1,3 → 0,5 | | 56,2 → 33,4 | 1,6 → 1,6 GB |
| `suv`, `inteiro` | 15,5 → 10,1 | 3,8 → 2,8 | | | | 19,3 → 12,9 | 0,8 → 0,9 GB |

O `medir` do `interior` caiu de 44% a 47%, um pouco menos que a metade que se procurava. A corrida de `vizinhos` fazia um carro por vez, e faz dois, ou quantos se pedir com `juntos=n`. No `suv-longo`, o maior carro, ela leva 27,5 s por carro com dois, 21,9 com três e 17,7 com quatro, contra perto de 88 s antes. Com quatro sobraram 2,7 GB livres dos 16, e por isso o comando não passa de um carro para cada 3,5 GB livres.

Em tempo de processador, somado o do sistema, com as duas versões intercaladas duas vezes, o hatch foi de 76,6 e 78,1 s para 44,4 e 47,2, e o `suv`, de 94,3 e 94,6 para 54,3 e 54,6: 41% e 42% a menos. A queda é menor que a do relógio porque a compilação e o coletor correm em paralelo e pesam nas duas versões.

Os 81 carros de `assinaturas-do-realista.json` saíram iguais. As quatro conferências devolveram as mesmas medidas, sem arredondar, em 22 carros, dez deles vizinhos com defeito. Em cada um de dois carros plantaram-se dobradiças fora do lugar e peças deslocadas: a lista de defeitos é a mesma, e em três das centenas de linhas o último algarismo do texto muda. É a grossura ou o lugar da lasca em que a porta atravessa a carroceria. A conferência antiga recortava a carroceria em volta da porta antes de cruzar as duas, a nova cruza a carroceria inteira, e os cantos do corte se arredondam de outro jeito: a diferença medida é de até 0,002 mm³ no volume, 0,002 mm na grossura e 0,06 mm no lugar.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| A Manifold só precisa medir onde alguém pode se tocar. | Uma árvore de caixas por corpo dá a distância em todos os ângulos, e a conta cara corre onde ela não descarta, com 0,05 mm de sobra. | A conferência das portas do hatch cai de 20,7 para 4,8 s. | Fica em `conferencia-da-distancia.js`, com teste próprio. |
| A árvore se guarda pela lista de triângulos do corpo. | As peças deslocadas de propósito, contra o código de partida. | A peça mexida leva a mesma lista e era medida no lugar antigo: 3 defeitos onde havia 21. | Ela se guarda pelos vértices e pelos triângulos, e o caso entrou no teste. |
| O campo refaz contas que não chegam ao resultado. | Os últimos valores de cada curva guardados, e a parede que não alcança a faixa de mistura pulada por um limite que ela nunca passa. | A malha de uma chapa cai perto da metade. | Fica. |
| O limite de uma parede pode ficar para trás quando alguém muda a parede. | O campo com a sobra infinita, em que nenhuma conta se pula, contra o normal, em 24.000 pontos de cada perfil. | Iguais nos nove perfis; com os limites 30 mm aquém, o corpo difere. | `realista-campo.test.mjs` reprova a parede mudada sem o limite dela. |
| Contas curtas não deviam criar listas. | A memória pedida pela geração do hatch. | De 33 para 21 GB ao todo, e 3 s a menos. | Fica na malha e no enxugo. |
| A mesma chapa com outra finura refaz a malha de partida. | Uma malha de partida por nível. | Menos de 1 s por carro. | Fica. |
| Mais memória para o coletor do Node ajuda. | `--max-semi-space-size` em 64 e 128. | Menos de 0,5 s em 30. | Não entrou. |
| O enxugo pode recusar cedo pela forma da face. | Três corridas de cada lado. | Dentro do ruído. | Não entrou. |
| A chapa cortada da mesma malha pode ser um sólido só. | Guardar o sólido entre os cortes. | O hatch cai 1,5 s, e a assinatura muda. | Não entrou. |
| A porta pode sair só da chapa em volta dela. | Recortar a lataria antes de cortar a porta. | Menos de 1 s, e a assinatura muda. | Não entrou. |

O que resta da geração do hatch, 26 s, se divide entre cerca de 10 s de malhas da chapa, 3 s de enxugo, perto de 10 s de cortes da Manifold, sem um corte que pese sozinho, e 2 s de coletor. O vizinho 7 do perfil `alto` para o gerador com erro no código de partida e no final: a linha da porta não acha a chapa num ponto, em `realista.js`. O contrato aceita as medidas dele, e a falha foi corrigida no mesmo dia, na 0.25.1.

### As variações em volta dos sedãs

Até 2026-12-30 só os tamanhos aceitos passavam pelas conferências. Dos vizinhos de cada sedã, sorteados a até 7% nas oito medidas livres, 24 a 37 de 40 tinham algum achado, e 7 de 15 no `base`. A tabela traz os carros com achado antes, no commit `87e523823`, e depois, na família 0.26.0, com `interior`.

| Perfil | Vizinhos | Com achado antes | Com achado depois | O que sobra |
| --- | --- | --- | --- | --- |
| `alto` | 40 | 29 | 0 | |
| `compacto` | 40 | 34 | 0 | |
| `baixo` | 40 | 37 | 0 | |
| `grande` | 40 | 24 | 1 | O 2: a divisa das duas cores na borda da porta da frente anda pouco mais de 1 mm, o limite |
| `base` | 15 | 7 | 0 | |

A coluna de depois é de uma varredura inteira do código final. Uma amostra dos tamanhos sem tampa foi refeita junto: 8 vizinhos do `hatch`, 6 do `suv`, 6 do `suv-curto` e 8 do `suv-longo`, e só o `suv` 5 e o `suv-longo` 6 têm achado, um fio de lataria à vista de trás, de 0,13% e 0,12%, igual no código de antes.

O achado do `grande` 2 já existia e a quebra o escondia. A chapa a 28 mm de fundo, que separa as duas cores, tem uma aresta de 49 mm a 0,9 mm do lugar perto da dobradiça. Nos SUVs ela sai de uma malha mais fina, e usá-la nos sedãs muda as formas aceitas.

Toda correção age só onde o defeito aparece, porque as formas aceitas não podiam mudar. Os 81 carros de `assinaturas-do-realista.json` saíram iguais.

| Achado | Causa | Correção |
| --- | --- | --- |
| Faces viradas, lataria até 73 mm longe, comprimento até 141 mm maior | Com a tampa curta ou o vidro de trás muito deitado, o plano do vidro seguia por dentro do corpo até o pé da cabine e saía pela traseira. | A cabine acaba 60 mm antes da face de trás, quando o plano chega a ela. |
| Lataria longe por pouco, ou face dobrada | A aresta pode estar rente nas pontas e no meio, e o meio da face longe. O corte e o enxugo ainda mexem na face depois. | A malha reparte a face pelo meio dela. No corpo pronto a face ruim passa por um enxugo que gira menos, e a que continua longe ganha um ponto. |
| Quebra do `grande` 2 e 5 | O apoio de braço saía com comprimento negativo. | Abaixo de 60 mm a porta fica sem apoio. |
| Porta com furos a mais | A cava do puxador varava o apoio de menos de 150 mm; a linha da porta passava sobre a ponta da janela; o nicho da dobradiça ficava a um fio da borda do miolo. | O apoio curto sai liso e reto, a ponta da janela recua até ter 8 mm, e o nicho cresce 1 ou 2 mm. |
| Folga da porta que gira | O alto da coluna de porta, o miolo na borda inclinada, a fita no pé e a borracha na quina de trás chegavam cada um à carroceria. | A folga se mede ao separar as portas, e a peça que falta cede de 0,3 a 8 mm. |
| Rasgo no vão da porta de trás | A volta do para-lama começava a menos de 6 mm da linha, e a parede do vão andava com a normal dela. | Ali vale a normal da linha. |
| Ótica na caixa do farol | As peças da mesma caixa se enxugavam cada uma por si. | As que se atravessam prontas saem de novo da malha inteira. |
| Moldura da grade fora da chapa | Perto da linha do para-choque o nível do campo fica mais longe da chapa do que ele diz. | Ela sai menos quando passa de 3,4 mm. |
| Ombro que afunda, no `baixo` | O volume do para-lama chegava à linha do ombro, e a malha tinha faces a 1 mm da chapa nela. | O volume para antes da linha, e a face que a cruza fica a 0,6 mm. |
| Pé do retrovisor na porta | A beira de baixo da raiz varava o triângulo, com o vidro inclinado. | Só fica o pedaço de fora. |
| Vidro de trás que vira 19 graus | Quase em pé, ele entrava na volta do teto. | O alto dele desce até a chapa virar menos de 12 graus. |
| Banco de trás em pedaços, na parede ou com costura cortada | O encosto passava por trás do vidro, o pé acabava no plano do lado do piso, e a caixa da roda cobria a costura. | O encosto baixa, o pé para 5 mm antes, e a costura acaba antes da caixa. |
| Uso fora da faixa | A primeira postura não servia ao tamanho. | O interior procura outra: trilho, altura, encosto e volante. Onde nenhuma serve o contrato recusa, com a medida e o que mudar. |

A recusa atinge 3 dos 200 primeiros sorteios: no `compacto` 3 o joelho de quem vai atrás fica com 451 mm, e no `baixo` 2 e 28 a cabeça de quem dirige fica a 38 e 39 mm do teto. O sorteio passa ao seguinte, e esses três números são hoje outros carros.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| A cabine pode acabar antes da traseira em todo carro. | Os hashes das chapas aceitas. | As recuadas do `compacto`, do `baixo` e do `grande` mudaram. | Só onde o plano do vidro chega à traseira. |
| Encolher o raio da linha da porta a afasta da janela. | A seção da porta do `baixo`. | A linha passou a trocar de sentido mais vezes. | O raio fica em 320 mm e quem recua é a ponta da janela. |
| O meio do maior lado da face, posto na chapa, basta. | A varredura do `alto`. | No 10, junto do vinco da tampa, a face vizinha dobrou 80 graus. | O ponto só vale onde as faces novas ficam retas, e anda metade ou um quarto do caminho se precisar. |
| O banco que atravessa a parede sai certo com a malha cuidadosa. | O `alto` 20. | Os mesmos 0,47 mm: as duas faces estavam no mesmo plano. | O pé do banco para antes. |

Duas folgas das conferências ficam registradas. A fresta da porta do `baixo` aceito chega a 11,1 mm num ponto em (882, 733, 811), sobre a ponta da janela, e a conferência não a vê porque mede um ponto em cada sete da linha. Corrigi-la muda a forma aceita, e por isso ela é a exceção `ACEITO_SOBRE_A_PONTA`. A linha do ombro não se mede onde sobram 60 mm ou menos entre ela e o arco, e no `baixo` 22, com 15 mm, ela tem um vale de 12 mm que a medida deixa passar como desenho.

### A picape, na versão 0.27.0

A picape sai com `detalhe: 'realista'` nas três construções e com os três faróis, nos três tamanhos de cabine: `picape`, a simples, e `picape-estendida`, com duas portas, e `picape-dupla`, com quatro, como cada perfil já declara. As imagens são `picape-realista.png` e `picape-tres-tamanhos.png`, na mesma escala. A forma espera a palavra da pessoa.

| Perfil | `inteiro` | `portas` | `interior` | Tempo do `interior` | Achados nos três faróis |
| --- | --- | --- | --- | --- | --- |
| `picape` | 134.282 a 153.494 | 159.660 a 178.872 | 188.806 a 208.018 | 26 a 28 s | 0 |
| `picape-estendida` | 135.040 a 154.260 | 156.522 a 175.744 | 190.362 a 209.588 | 26 a 29 s | 0 |
| `picape-dupla` | 138.240 a 157.454 | 178.896 a 198.122 | 219.188 a 238.414 | 33 a 36 s | 0 |

A caçamba usa o piso, a borda e a parede da frente do carro simples. As paredes do lado e a tampa seguem a chapa, com 66 e 80 mm pedidos e de 64 a 79 medidos na borda, que tem o canto quebrado dos dois lados. Debaixo do piso há 302 mm de corpo, e sobre a caixa da roda, 40. O piso é escuro e tem nove frisos. A tampa é fixa, com linha própria por fora, na borda e por dentro. A tampa e a quina de trás voltam no máximo 0,5 grau, com limite de 2,5.

Nas cabines simples e estendida não há banco de trás: na estendida sobram perto de 400 mm atrás do encosto, e quem senta precisa de 460 só para os joelhos. O espaço fica livre, com o tapete. Na dupla o banco é inteiriço e o encosto fica a 10 mm da parede.

`conferencia-da-cacamba.js` mede o que só a picape tem, com raios de cima e de dentro para os lados: vão tampado, piso ou parede furados, face vista pelas costas, borda e paredes finas, borda de canto vivo e linha que falta. Os defeitos plantados estão em `realista-picape.test.mjs`. O interior ganhou três medidas: a folga do encosto à parede de trás, a porta de trás sem banco e o degrau pendurado embaixo do vidro.

Os 81 carros de `assinaturas-do-realista.json` saem iguais, e os 27 da picape entraram no arquivo. Os 76 carros simples, detalhados, `brinquedo` e `minimo` saem com o mesmo hash do commit `5207779d7`.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| Um vão reto serve de caçamba. | A espessura da parede na ponta. | A chapa é curva em planta, e a parede afinava para trás. | A parede segue a chapa medida 52 mm abaixo da borda. |
| O piso e a parede podem sair do mesmo sólido de duas cores. | O pé das paredes. | A soma escolhia a cor face a face. | O piso é um sólido à parte, um fio menor em volta. |
| O raio de trás do teto é o mesmo de todo carro. | A cabine simples ao lado da do carro simples, com a parede em pé. | O canto de cima ficava redondo demais. | Na picape ele cai de 0,18 para 0,12 da altura da cabine. |
| A malha de sempre basta na tampa. | A onda da chapa pronta na tampa e na quina. | A face lisa pedia a malha do SUV. | Ali ela se reparte com um terço do pedido, e a conferência da onda vale também na picape. |
| O recorte da cabine alcança a parede de trás. | A estendida vista pela janela de trás. | Sobrava um bloco pendurado no canto, de 4.500 a 17.600 mm² virados para baixo nas três cabines. Nenhuma conferência o via. | O recorte junto da parede vai de canto a canto: até 770 mm². A conferência reprova acima de 1.500. |
| Esse recorte pode correr a cabine inteira. | A receita da dupla. | A ponta do painel ficava no mesmo plano da carroceria, e a receita não declarava o contato. | Ele acaba 75 mm à frente da parede. |

#### Os tamanhos vizinhos da picape

`node carro-do-gerador.mjs vizinhos picape 0 40` e os dois outros perfis, em `interior`, deram 8 achados em 120 carros na primeira corrida e nenhum na final, feita com o código que ficou. A final vai de 180.786 a 240.560 triângulos e leva de 25 a 39 s por carro.

| Achado | Causa | Correção |
| --- | --- | --- |
| Porta que afunda de 1,01 a 1,10 mm, no 16 das três cabines e no 22 de duas | A chapa é reta entre os arcos, e uma face larga a 1,1 mm dela cabia no limite da malha. | Na lateral da picape a face fica a 0,6 mm, como na linha do ombro. |
| Óptica 0,47 mm dentro da caixa do farol, no 35 de duas cabines | O corte da biblioteca deixava na caixa um canto da óptica. Entre os dois sólidos o volume comum dava zero, e entre as malhas deles, 22 mm³. | O pedaço comum das malhas sai da caixa. |
| Vidro de trás 0,44 mm dentro da chapa, no 18 da simples | O vidro curvo perdia no enxugo o ponto do meio do alto. | O vidro que entra na chapa sai de novo da malha inteira, com o meio de cada aresta nova preso à forma. |

O contrato recusa o `interior` em que ninguém cabe. Na `picape` de 4.000 mm com teto de 0,13 a mensagem diz que faltam 39 mm entre o encosto e a parede de trás e manda aumentar o teto, o comprimento ou o entre-eixos.

O que ainda se vê: nas listras, a divisa delas sai serrilhada na porta e na tampa, como nos outros carros; o vidro da porta da cabine simples vira 3,5 graus no canto de cima de trás, onde a cabine começa a se arredondar, e pega ali um reflexo escuro; visto quase de través, o fio claro da borda da caçamba ondula um pouco.

### A picape dupla alongada, na versão 0.27.1

A pessoa pediu mais espaço para as pernas na dupla. Com o carro do mesmo comprimento, a parede da cabine foi para trás:

| Alongamento da cabine | Joelhos de quem vai atrás | Caçamba por dentro, na borda | Resultado |
|---|---|---|---|
| 0 mm | 511 mm | 1.152 mm | a de antes |
| 80 mm | 521 mm | não medida | o banco da frente fica com quase todo o ganho |
| 120 mm | 561 mm | 1.032 mm | escolhida, sem achado e com 238.584 triângulos no `interior` |
| 160 mm | não sai | menos de 1.000 mm | o contrato recusa a caçamba curta |

O perfil é o mesmo nos estilos `atual`, `detalhado` e `minimo`, e os três mudaram juntos, em [`dupla-alongada-estilos.png`](dupla-alongada-estilos.png). O `brinquedo` tem fração de teto e de cabine próprias e saiu com o mesmo hash. Os outros 18 perfis também. As nove assinaturas da dupla realista foram trocadas, as outras 99 saíram iguais, e das 40 variações de até 7% em volta dela nenhuma tem achado.

### Os SUVs nas variações de tamanho, na versão 0.28.0

No commit `5207779d7`, `vizinhos` em `interior` dava achado em 10 de 60 do `suv-longo`, em 2 de 60 do `suv` e em 3 de 59 do `suv-curto`. O teto de triângulos e os contatos que a receita declara não eram cobrados ali. `malhaDesmentida`, em `provas-do-realista.mjs`, passou a cobrar os dois em `medir` e em `vizinhos`: leva 5 s por carro, contra 19 s e 4,1 GB da receita inteira. Com ela o código anterior tem mais três carros reprovados nos mesmos 60 do `suv-longo`, o 10, o 51 e o 56, e o 32 e o 38 ganham outro achado: são 13 de 60.

Nenhuma correção muda um carro aceito, porque cada uma só age onde a medida dela aparece ou, na placa e no canto do banco, dá nos carros aceitos o mesmo número de antes.

| Achado | Causa medida | Correção |
| --- | --- | --- |
| Placa de trás de 2,02 a 2,30 mm fora da chapa, no 13, 22 e 29 do longo e no 47 do curto | A chapa entre o para-choque e a tampa é côncava, e a placa se apoiava nas alturas das duas pontas. | O fundo da placa é o menor de onze alturas. Nos 310 vizinhos ela passa no máximo 1,93 mm. |
| 0,12 e 0,13% de cor da lataria à vista de quem senta atrás, no 6 e no 13 do longo e no 5 do médio | Pelo vão entre a coluna do meio e a porta de trás se via a borda da porta da frente, com 6 mm da cor da chapa por trás da coluna preta. | O gerador mede a mesma vista e, quando ela passa do limite, a borda ali fica da cor da borracha. |
| Porta da frente a 0,72 mm da carroceria, a 13 graus, no 38 | No pé da coluna do para-brisa a borda da porta desce inclinada, e a quina de dentro dela passa pela ponta da borracha. O gerador só conferia a abertura até 10 graus. | Acima da cintura a folga se mede até 24 graus, e a borracha baixa de 1,5 a 4,5 mm onde ela falta. |
| Banco de trás em três pedaços, no 9 do curto | A caixa da roda corta dois cantos do assento, de 24 cm³ cada. O encosto ainda descia até 1.149 mm, à procura de um banco inteiro. | O canto de até 30 cm³ sai do banco e não conta como pedaço. O encosto volta a 1.336 mm. |
| Fresta da lente de 3,08 a 3,62 mm, no 41 do médio e no 32 do curto | Um dos pontos medidos caía a 0,07 mm da emenda de dois pedaços da lente, onde o vidro mais perto é uma quina. Nos carros aceitos o ponto mais perto fica a 0,39 mm ou mais. | Quando um ponto medido cai a menos de 0,3 mm da emenda, ela passa de 2,8 para 2 mm. |
| De 250.272 a 258.134 triângulos, em seis do longo | O farol de refletor e o pneu grande somam mais facetas. | Acima do teto o carro perde triângulos na caixa das luzes, depois na cabine e por fim nas colunas, dobradiças e rodas, e para quando cabe. O 2 vai a 249.230. |
| Chapa da tampa que volta 2,66 e 2,93 graus, no 62 e no 109 | Uma face comprida, deixada pelo enxugo, ia da curva do para-choque ou da borda da lanterna até o meio da tampa. No campo a normal só cresce. | Onde a onda passa de 2,3 graus a tampa se enxuga com 2 graus de giro. São 2 mil triângulos a mais. |
| Ponteira 0,419 mm dentro da carroceria, no 38, janela 0,416 mm dentro da porta, no 10, e vidro de trás 0,422 mm dentro da chapa, no 172 e no 149 | Cada peça perde triângulos por si, e as duas fugas se somam. | O gerador mede o quanto uma entra na outra e refaz a que passa de 0,4 mm. |
| Moldura da entrada de ar 0,548 mm dentro da lataria, no 17 e no 37 do curto | Rente ao pé do para-choque a moldura deixava uma lâmina de 250 mm para trás, com 380 mm³ de cada lado, dentro da lataria. Refazer o enxugo com cuidado não a tira. A regra valendo para toda peça mudou três assinaturas do `compacto` com farol de régua, onde a moldura da grade aceita já entra 0,72 mm, e foi recusada. | A moldura da entrada de ar que entra demais perde o que está dentro da lataria. |
| Pontas de borracha de até 30 mm coladas no vidro de trás, no 1 e no 9 do curto e no 5 do longo | Nenhuma conferência as via: apareceram na imagem do 9. A face de dentro do vidro e o corte da borracha seguem a mesma chapa em malhas diferentes, e entre elas sobrava um filme. | O miolo do vão se corta de novo quando a malha pronta mostra o filme, e a conferência do interior mede a carroceria no vão de cada vidro. A primeira medida procurava até 60 mm atrás do vidro e acusava a beira do forro, que está certa; a de agora procura até 8 mm. |
| Contatos que não se mediam, no 32, 51, 56, 106, 158 e 185 do longo e no 26 do médio | A bancada não mede uma parte com face sem área. Havia pedaços soltos fechados num ponto ou num fio, e faces quase nulas que o último passo do enxugo não conseguia abrir. | O pedaço sem volume sai, e a face fina perde um canto. |

A óptica do 11 e do 158, o vidro de trás do 59 e do 133, a coxa do 42 e a folga do 91 vinham de uma corrida mais antiga e não aparecem mais: os seis carros foram feitos de novo e passam nas conferências, menos os contatos do 158, que estão na tabela.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| Menos giro em toda a carroceria tira a onda da tampa. | O 62 e o 109 com 4, 3 e 2 graus. | Com 4 graus a onda fica; com 3 ela sai e o carro ganha 20 mil triângulos. | O giro menor vale só na tampa. |
| Metade do limite de reflexo tira a onda. | Os mesmos dois. | O 62 cai a 0,41 grau, e o 109 fica em 2,97. | Descartada. |
| Tirar a face fina uma de cada vez basta. | O 106, com três faces finas vizinhas. | Cada troca deixava a vizinha fina, e nenhuma era aceita. | A vizinha que já é fina só não pode piorar, e as voltas se repetem. |
| A emenda mais estreita pode valer a menos de 0,5 mm do ponto medido. | A distância nos carros aceitos. | O `compacto` tem 0,40 e o `suv-longo`, 0,39: os dois mudariam. | O limite é 0,3 mm. |

No código final, `vizinhos` em `interior` passou nos 190 do `suv-longo`, nos 60 do `suv` e nos 60 do `suv-curto` sem nenhum achado, e o carro mais pesado tem 249.762 triângulos. As 108 assinaturas e os 76 carros antigos são os mesmos. Foram vistos em imagem o 6, o 38 e o 109 do longo e o 9 e o 17 do curto.

Sobra um achado antigo numa forma aceita: no `compacto` com farol de régua a moldura da grade entra 0,72 mm na lataria, e `medir compacto interior regua` agora o acusa. Tirá-lo muda três assinaturas, e por isso ficou como está. As variações dos outros perfis não foram medidas de novo com as conferências novas.

### Os para-choques em peças, na versão 0.29.0

Nas construções `portas` e `interior` o para-choque da frente e o de trás saem da carroceria pela linha que o carro já tinha embaixo dos faróis e das lanternas. A linha corta o ombro do arco na horizontal. Valem os 12 perfis e os três faróis, e o `inteiro` continua uma peça só. O corte está em `realista-para-choques.js`, a conferência em `conferencia-dos-para-choques.js`, e as imagens [`para-choques-separados.png`](para-choques-separados.png) e [`para-choques-no-ombro.png`](para-choques-no-ombro.png) saem de `node para-choques.mjs`.

Cada para-choque é uma casca de 12,5 mm. Atrás da fresta a carroceria tem uma aba escura a 15,5 mm da chapa, embaixo da linha e em volta do arco, e depois um bloco de paredes em pé, com uma travessa reta em que dois apoios da peça encostam. O da frente leva a entrada de ar, com a moldura e as barras dela, e a placa quando ela fica abaixo da linha. O escapamento, a placa de trás, as lanternas e os refletores ficam na carroceria. Nenhum dos dois corta porta nem soleira, porque a peça começa depois do arco.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| A fresta de 14 mm das outras linhas basta para separar a chapa. | O sedã de base. | A aba fica a 15,5 mm, e pedaços da parte de cima, até 26 mm acima da linha, saíam com a peça. | A fresta desce até passar da aba, medida ponto a ponto, com a mesma boca. |
| O nível do campo é a distância à chapa. | O `suv-longo`. | Em cima do para-choque, onde a chapa é côncava, a aba está a até 18 mm pela normal, e a chapa não se soltava. | A fundura do corte se mede pela normal, ao longo da linha. |
| O corte pode seguir a normal da chapa em cada ponto. | O ombro do arco do `suv-longo`. | Na beira dele a normal vira 60 graus em 30 mm, e a lâmina se cruzava antes de chegar à aba. | A direção é a média das normais em 70 mm. |
| Seções a cada 5 graus de giro bastam na fresta. | A largura no ombro do `suv-longo`. | A fresta ia de 3,60 mm de um lado do carro a 5,25 do outro. | Uma seção a cada 2 graus: de 4,30 a 4,71 mm nos carros medidos. |
| A parede escura da fresta pode perder triângulos como a parte de trás. | A largura no `baixo`. | Meio milímetro de folga levou a fresta a 5,10 mm. | Só a parte de trás da casca e a aba se enxugam mais. |
| A travessa pode seguir a curva da casca. | O contato medido nos triângulos prontos. | A travessa curva pedia 0,15 mm dentro da casca, e a casca com menos triângulos tirava o contato. | Travessa reta e dois apoios de face plana. |
| A linha serve na altura em que está em todo perfil. | O `compacto`, em que ela passa 10 mm abaixo do alto do vão da roda. | O corte não chegava à borda do arco, e a conta dava um ponto que não existe. | A linha fica pelo menos 22 mm abaixo do alto do vão. No `compacto` a da frente desceu 12 mm; nos outros onze nada mudou. |
| A chapa de 5 mm para fora fecha a peça por fora em toda a altura. | O vizinho 6 do `grande`. | Ela dobrava embaixo do carro, e a peça saía com dois furos de 30 mm. | Ela só vale até 30 mm abaixo da linha. |

A distância do carro montado ao da versão 0.28.0, fora da fresta, da entrada de ar e do fundo do carro, foi medida em um carro de cada perfil. Da superfície antiga à nova são no máximo 1,11 mm, e 99,9% dos pontos ficam a até 0,31 mm. No sentido contrário 99,9% ficam a até 0,32 mm, e o máximo, de 8,6 mm, é a aba vista pela fresta. A fresta do fundo, entre a peça e o bloco, é nova.

Ao lado da divisa a chapa nova foge do campo o mesmo que a antiga. No ombro do arco a maior diferença entre os dois lados foi de 0,52 mm e 4,5 graus nos 12 perfis, e de 0,80 mm nas variações, contra 0,37 mm antes. Numa variação do `suv` uma face de 5 mm no ombro foge 9,8 graus, e os lugares a 8 mm dela, 3,6; por isso ali só conta a quebra que dois lugares vizinhos mostram. Longe do ombro a malha antiga já dava 1,70 mm numa variação do `alto` e 10,6 graus na frente das picapes. O limite é de 1 mm e 8 graus no ombro e de 2 mm e 13 graus fora dele.

As variações de tamanho mostraram o que os tamanhos aceitos não mostravam.

| Achado | Causa | Conserto |
| --- | --- | --- |
| A chapa não se soltava na linha, no 9 do `compacto` e no 26 do `alto` | Dentro do vão da roda não há chapa, e a direção do corte tirada dali torcia a lâmina: sobrava uma língua na borda do arco. | Dentro do vão vale a direção do último ponto da chapa, e a linha segue 24 mm a mais. |
| Peça em dois pedaços, e o reforço da placa dentro da carroceria, no 25, no 28 e no 37 do `compacto` | No carro baixo a linha desce com o arco, e a placa e o reforço dela passavam da divisa. | A placa da frente fica pelo menos 24 mm abaixo da divisa, e a carroceria abre lugar para o reforço. Nos 12 tamanhos aceitos ela não se move. |
| Uma face da chapa virada para dentro, no 1 do `baixo` e no 29 do `alto` | O corte deixa um vértice de três faces com uma delas dobrada sobre as outras. | O vértice sai, e fica uma face só. |
| Colunas, vidros, lanternas, escapamento, molduras, banco e garfo da dobradiça até 0,7 mm dentro de quem os segura | Cada peça perde triângulos por si. Já acontecia na 0.28.0. | O que ainda ocupa o lugar de quem segura sai da peça, medido nas malhas prontas. A mesma regra tirou a moldura da grade do `compacto` com farol de régua, que entrava 0,72 mm. |
| A divisa de duas cores da porta andava 1,01 mm, no 2 do `grande` | A malha das duas chapas que a cortam era mais grossa nos sedãs. | Vale em todo perfil a malha fina que o SUV já usava. |
| Banco de trás em três pedaços, no 26, 27, 35 e 37 do `compacto` | O vidro corta a ponta do apoio de cabeça. | A ponta solta, de até 14 cm³, sai, como já saía no SUV. |

| Pé do banco de trás 0,45 mm dentro do lado do piso, no 20 do `alto` | O banco passa 1 mm por cima da soleira, e o enxugo troca a beirada por uma rampa. | Quando o corte não basta, o pé se afasta 3 mm dos lados e a beirada sobe 0,5 mm. |
| A carroceria sem medida na bancada, no 9 da `picape` e no 14 do `suv-longo` | Um nó de lâminas de menos de 1 mm guardava uma face quase sem área que nenhuma troca aceita tirava. | Na última volta a vizinha miúda pode virar ou ficar fina, e sai na seguinte. |

Antes da mudança foram medidas seis variações de cada um dos cinco sedãs, do hatch e das três picapes, com as conferências da 0.28.0: 14 das 54 tinham achado, todos nos sedãs e no hatch, e nenhum nas picapes.

Depois dela foram medidas 40 variações de cada um dos 12 perfis, em `interior`. A corrida andou junto com os últimos consertos, e os carros que acusavam foram feitos de novo no código final. Das 480 uma tem achado: no 29 do `base` a porta de trás fechada fica a 0,84 mm da borracha do vão, com 0,9 de mínimo. Na 0.28.0 ela encostava, com 0,00 mm. Baixar mais a borracha ali não mudou a medida, e o achado fica registrado.

Os 12 perfis aceitos passam nas duas construções e nos três faróis, sem achado e dentro dos tetos: de 158 a 200 mil triângulos em `portas` e de 199 a 250 mil em `interior`. As 36 assinaturas do `inteiro` e os 76 carros simples, detalhados, `brinquedo` e `minimo` não mudaram. As de `portas` e `interior` foram regravadas porque a carroceria mudou em todos esses carros e o para-choque é peça nova.
