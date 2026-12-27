# Cantos arredondados no low poly

A pessoa pediu: "sim, pode abrir o plano dos cantos arredondados" (por: brigsd, 2026-12-26).

## As tentativas

Os ensaios rodaram numa cópia da árvore, fora do repositório, sobre o estilo `brinquedo` do carro low poly.

| Hipótese | Ensaio | Resultado medido | Destino |
|---|---|---|---|
| A quina de um corpo de faces planas se arredonda por poucos planos tangentes a um cilindro de raio dado, antes da união | sedã, 2 planos por quina, na cabine e no corpo de baixo em separado | fechado, 0 face fina, 1.676 faces contra 1.416 | o caminho do plano |
| As quinas se acham pelo casco convexo do corpo | o casco do corpo de baixo inteiro e o dele acima do para-choque | o bloco do para-choque e os arcos entram no casco, e a quina da frente não é cortada, ou é cortada em diagonal até a roda | as quinas em pé vêm da caixa da lataria; o núcleo precisa receber as quinas nomeadas |
| Toda quina serve | a que corre na linha da cintura, no pé da cabine | abriu um sulco escuro sob as janelas | essa quina fica viva |
| O farol e a lanterna de 10 mm acompanham o canto | raios de 70 a 190 mm | o corte passava do fundo da peça, e ela sumia no canto; com 70 mm de fundo ela dobra com ele | a luz mais funda quando há raio |
| O raio cabe na moldura de hoje, de 50 mm no sedã | raios de 60, 110 e 170 mm | a moldura precisa de 60, 82 e 118 mm para o vidro não encostar na curva | a moldura acompanha o raio |
| O mesmo raio serve a outros modelos | SUV e van com raio médio | fechados, 1.718 e 1.724 faces, 2 e 0 faces finas; no SUV a quina em pé da frente não saiu | medir nos 19 |

## Os desenhos

O sedã com três tamanhos de canto, [de frente](desenho-seda-frente.png) e [de trás](desenho-seda-tras.png), e o [SUV e a van](desenho-suv-e-van.png) com o médio.

A pessoa escolheu o médio: "sim, pode construir com o canto médio" (por: brigsd, 2026-12-26). Os valores dele, em mm: raio 110 na cabine e nas quinas do corpo de baixo, 130 nas quatro quinas em pé da lataria e 160 nas do para-choque, 2 planos por quina, moldura das janelas em 82 no sedã e 80 no SUV e na van, e 70 de fundo no farol e na lanterna.

## O sedã refeito

A pessoa viu defeito nos desenhos do médio: "o canto medio ficou com alguns defeitos em uns lugares, principalmente no sedã de brinquedo, é tipo um bevel em um lugar que cria meio que um conflito com os outros cantos" (por: brigsd, 2026-12-26). Sobre os seis pontos ampliados, confirmou: "são esses mesmos, pode corrigir o sedã" (por: brigsd, 2026-12-26). O sedã foi refeito primeiro, pelo parâmetro `raioDosCantos` em 110 mm, e os outros 18 perfis esperam o aceite dela.

| Hipótese | Ensaio | Resultado medido | Destino |
|---|---|---|---|
| A faixa em pé acompanha a saia quando a quina da saia com o pé da lateral também é arredondada, com o mesmo raio | o corpo de baixo com e sem as duas quinas da saia | sem elas a faixa afina por 1,45 largura até acabar em ponta; com elas chega ao fundo inteira | as quinas da saia, e a recusa da ponta no ajudante |
| A saia pode dobrar em altura diferente da lateral | dobras a 441 e 405 mm | uma terceira faixa de 48 mm entre as duas, com lascas | as duas dobram a 405 mm, a altura da lateral |
| Três faixas de raios 110 e 130 se fecham no mesmo vértice | a ponta do capô do desenho | cruzam-se em lascas | um raio só, 110, e um remendo tangente à esfera desse raio; raios diferentes são recusados |
| A cabine pousa na faixa da cintura, que segue inteira do bico à traseira | o pé da cabine a 2 mm da aresta do meio da curva, e a 6,6 mm | 4 faces finas na coluna, e 0 | 0,06 do raio; saem o chanfro do ombro, o degrau do para-brisa e a quebra da tampa |
| A largura em que a faixa afina, medida na própria faixa e sem limite de tamanho, acusa o defeito antes da união | o corpo de baixo sem as quinas da saia | 1,45 largura, que passava no primeiro limite, de 1,5; a faixa boa mais comprida mede 1,17 | o ajudante recusa acima de 1,3 |
| Uma conferência automática pela origem das faces, depois da união, acusa os seis pontos: faixa em ponta, estreita, morta no meio de uma face, e sobra entre faixas, tudo em larguras da faixa | o desenho do médio, o sedã de quina viva, e os sedãs base e grande refeitos | no desenho acusa cinco: o para-choque, a ponta do capô, o pé da coluna da frente, dos dois ângulos, e a quina do porta-malas, pelos raios diferentes na aresta que duas faixas dividem; não vê o pé da coluna traseira, em que as faixas acabam sobre a tampa sem aresta em comum com outra quina. Nos três corpos bons, nenhum alarme. | `procedural/nucleo/encontro-das-faixas.js`, no teste do carro |

O sedã refeito, [de frente](seda-refeito-frente.png), [de trás](seda-refeito-tras.png) e nos [seis pontos ampliados](seda-refeito-recortes.png): fechado, 1.720 triângulos contra o teto de 2.000, 0 face fina. Sem o raio, os 19 perfis nos três estilos saem com a mesma geometria de antes.

A pessoa aceitou: "sim, aceito o sedã e pode levar aos outros 18" (por: brigsd, 2026-12-26).

## Os outros 18

O estilo `brinquedo` passa a pedir `raioDosCantos` 110 em todos os perfis, e a forma do sedã base é a que ela aceitou, vértice por vértice.

| Hipótese | Ensaio | Resultado medido | Destino |
|---|---|---|---|
| Os 110 mm cabem em todos | a tira de lataria entre a ponta do carro e o arco da roda, e entre o alto do arco e o do capô, contra o que a curva toma | cabem em 15; o compacto fica com 102,4, o hatch com 95,3, o conversível compacto com 107,4 e o roadster com 101,1 | o raio é o pedido ou o que cabe em volta da roda, uma regra só (`raioQueCabe`) |
| Na traseira em pé, a cabine pousa na curva de trás como pousa nas laterais | colunas com o raio inteiro e com 0,75 dele, e várias alturas do fundo da cabine | o pé da coluna cai em cima do remendo do vértice e deixa cantos de 3 a 7 mm: 56 dos 190 tamanhos vizinhos com face fina, a maioria de minivan, SUV e van | recusada |
| Uma prateleira de um raio entre o vidro e a face de trás, com o vidro indo inteiro para a frente | hatch, perua, SUV, van e minivan | 0 face fina e 0 achado nos oito | a forma da traseira em pé; a cabine encurta até 110 mm |
| Juntar na malha os cantos de poucos milímetros, com tolerância de 3 mm | os 19 e os vizinhos | menos faces finas, e 34 carros com faixa em ponta | recusada: a correção é no desenho |
| O para-choque acaba onde a folha manda | os 19 e os vizinhos | tiras de 1 a 9 mm onde ele acaba perto de uma aresta da curva | ele acaba na aresta |
| A moldura do para-brisa do conversível arredonda inteira | a coluna tem menos de um raio de espessura | as colunas não cabem na curva | só os dois cantos de cima; as colunas ficam vivas |

Nesta rodada, com as imagens refeitas depois, os 19 saíram todos fechados, com 0 face fina na lataria, 0 achado da conferência das faixas e de 1.608 a 1.772 triângulos, ou de 2.420 a 2.662 nos conversíveis. Nos vizinhos sorteados a até 7% das medidas, 4 de 190 têm face fina; com uma medida por vez a 5%, 1 de 114; nenhum é recusado nem sai aberto. O `brinquedo` de quina viva tinha 8 em 190 e nenhuma recusa.

Ficam vivos o pé da cabine, as colunas da moldura do conversível, os cantos do vão e da caçamba e a quina de baixo da saia. Os 38 carros do estilo atual e do `minimo` saem com a mesma geometria de antes.

## O pé das colunas

A pessoa viu os 19 e suspendeu o aceite: "espera, uns ficaram meio fora das de alinhamento com as linhas adjacentes etc , não sei oque fazer," e, com os pontos marcados, "na verdade os principais são nas colunas, os mais visiveis" (por: brigsd, 2026-12-26). As colunas foram refeitas primeiro em quatro carros, sedã, SUV, van e conversível; a janela, o para-choque, o farol e a ponta do capô da van, também marcados, não foram mexidos.

| Hipótese | Ensaio | Resultado medido | Destino |
|---|---|---|---|
| A cabine nasce na linha de dentro da faixa da cintura, e as colunas pousam no plano | os quatro carros | nenhuma linha de coluna acaba dentro da faixa, que passa inteira; 0 face fina; o pé da cabine estreita de 50 a 52 mm de cada lado, e o teto não muda | adotada |
| A cabine nasce na linha do meio da faixa | os quatro carros | o pé estreita cerca de 6 mm de cada lado, a linha do meio de cada coluna acaba dentro da faixa, 4 pontos por carro fechado, e a faixa some ao lado da cabine | recusada |
| A cabine nasce na linha de fora | os quatro carros | o pé alarga de 8 a 12 mm de cada lado, 4 pontos por carro fechado, uma lasca abaixo da faixa e de 2 a 4 faces finas em cada um | recusada |
| Na traseira em pé, o vidro nasce na linha de dentro da curva de trás, sem prateleira plana | SUV e van | sobra um triângulo plano entre a coluna e o remendo do vértice, com 0,29 da largura da faixa | recusada: fica a prateleira de um raio, como antes |

A largura do pé é a da cabine na altura do plano de cima. Os três caminhos estão [lado a lado](pes-das-colunas-caminhos.png), e o adotado, [ampliado](pes-das-colunas-antes-depois.png) e nos [carros inteiros](pes-das-colunas-inteiros.png). A conferência nova, `conferirPousos` em `procedural/nucleo/encontro-das-faixas.js`, acusa 8 pontos no sedã, no SUV e na van de antes e 6 no conversível, e nenhum nos novos. Os vidros não mudaram de altura; o pé das janelas do lado, que tinha uma tira de lataria embaixo, encosta agora na faixa. Nos outros 15 a regra é a mesma, sem revisão: a picape estendida e a dupla ficam com 2 faces finas cada, e os tamanhos vizinhos dos estilos juntos dão 7 carros com face fina, contra o limite de 5, porque o canto da janela cai na linha da faixa junto do pé da coluna. Subir o pé dos vidros 36 mm, para refazer a tira de lataria, limpa as duas picapes e deixa 9 vizinhos com face fina; não entrou.

## A tira embaixo do vidro, e os 19

A pessoa aprovou as colunas nos quatro carros, com o ombro 5 cm mais largo de cada lado e a tira de lataria embaixo do vidro, e que as duas fossem aos outros 15: "sim, aprovo e vamo seguir suas recomendações" (por: brigsd, 2026-12-26). É aprovação da regra e dos quatro carros; os 19 foram aceitos depois, sobre as imagens desta seção: "sim, aceito os 19 e pode enviar" (por: brigsd, 2026-12-27).

| Hipótese | Ensaio | Resultado medido | Destino |
|---|---|---|---|
| A tira tem 0,33 do raio que coube no carro | 190 tamanhos vizinhos | 14 com face fina: nos carros de raio menor a tira tem de 23 a 30 mm, e o trecho dela entre duas janelas sai em triângulos compridos | recusada |
| A tira tem 0,33 do raio pedido, 36 mm em todo carro do estilo | os mesmos | 2 de 190 com face fina, e 1 de 114 com uma medida por vez a 5% | adotada |
| O canto de baixo da janela segue a borda antiga, em pé, até a coluna | os 19 | sobrava um trecho em pé de 8 a 33 mm no canto da frente de nove perfis, e um de 3 mm no de trás do hatch | o lado inclinado desce reto até o peitoril |

As duas faces finas do alto de 3.050 x 1.920 x 2.150 mm estão na quina em pé de trás, onde os cantos do para-choque e da lanterna caem quase na mesma diagonal, e as do SUV de 2.830 x 1.850 x 1.950 mm, no recorte do para-choque de trás; o sedã de 1.700 mm de altura tem uma. As três já apareciam antes das colunas.

`conferirPousos` passou a ver também a linha que acaba no plano a menos de um décimo de largura da faixa (`raspa`) e a face que corta a faixa fora das linhas dela (`mordida`), que pega os dois caminhos recusados do conversível. Os 19, [de frente](brinquedo-arredondado-19.png) e [de trás](brinquedo-arredondado-tras.png), e os encontros ampliados dos [sedãs](encontros-19-sedas.png), do [hatch, da perua e das picapes](encontros-19-hatch-perua-picapes.png), dos [SUVs e vans](encontros-19-suvs-e-vans.png) e da [minivan e dos conversíveis](encontros-19-minivan-e-conversiveis.png): fechados, 0 face fina na lataria, 0 achado das duas conferências, de 1.590 a 1.738 triângulos, ou de 2.400 a 2.646 nos conversíveis. As imagens dos quatro carros da rodada anterior são de antes da tira.

## A prova com um agente novo

O pedido foi uma minivan de brinquedo verde de 2.750 por 1.650 por 1.700 mm. Na primeira prova, um agente novo, só com a skill e a ficha, fez a peça nas medidas exatas, com 1.720 triângulos, sem recusa do gerador, e o crítico deu nota 7, abaixo do 8 que o plano pede. O que mais pesou foi a traseira: o `PLANO` do agente prometia traseira em pé com o teto até ela, e o carro de cantos redondos tem o vidro inclinado e o degrau que a pessoa aceitou nos 19. A promessa veio da skill, que dizia da van só que a cabine termina na face de trás. A skill passou a dizer o que o `brinquedo` faz ali, e a prova foi refeita com outro agente e o mesmo pedido. O crítico apontou ainda a faceta nas pontas do para-choque de trás e a tira escura sob a saia de trás.

Na segunda, [a minivan](prova-minivan.png) saiu com as mesmas medidas, 1.720 triângulos, sem recusa e sem medição repetida, e o crítico deu nota 8, sem defeito estrutural. Ele apontou que a coluna de trás é mais fina que a do para-brisa, cerca de 80 contra 107 mm, com um filete de uns 5 mm entre a última janela e o canto; o agente tinha prometido o contrário, porque a skill dizia de todo carro o que só vale no sedã, e a frase foi restrita a ele. Apontou ainda o teto recuado da face de trás, que é a forma aceita, e a tira escura sob a saia de trás. As duas peças são prova e ficam fora do acervo, nos commits 608d339b4 e afed87db3.

A lição: a frase de uma skill que descreve a forma vira critério de reprovação na mão do agente, e por isso diz a que forma e a que estilo se aplica.
