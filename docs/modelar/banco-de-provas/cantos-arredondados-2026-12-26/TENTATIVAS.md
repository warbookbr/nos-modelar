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
