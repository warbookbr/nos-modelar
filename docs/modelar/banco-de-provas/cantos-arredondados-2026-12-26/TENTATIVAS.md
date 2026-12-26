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
