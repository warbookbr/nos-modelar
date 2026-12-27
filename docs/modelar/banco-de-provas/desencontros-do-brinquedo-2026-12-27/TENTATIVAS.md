# Tentativas: os detalhes do carro de brinquedo nas linhas do canto

O [plano](../../planos/2026-12-27-desencontros-do-brinquedo.md) corrige quatro desencontros que sobraram dos [cantos arredondados](../cantos-arredondados-2026-12-26/TENTATIVAS.md). A pessoa aprovou abrir o plano: "sim" (por: brigsd, 2026-12-27).

## Os quatro detalhes em quatro carros

Sedã, minivan, van e conversível, contra o commit e88b707aa. A linha do canto tem três arestas: o começo da curva, na face da ponta, a do meio, entre as duas faces dela, e o fim, onde começa a lateral plana.

| Hipótese | Ensaio | Resultado medido | Destino |
|---|---|---|---|
| Farol, lanterna e para-choque acabam no fim da curva | os 19 | os três alinhados e o para-choque sem parede na ponta, mas a lataria até o arco da roda fica de 26 a 62 mm em 19 das 38 pontas, abaixo de 0,145 do raio do pneu, a menor que a pessoa aceitou em [2026-12-24](../para-choque-perto-do-arco-2026-12-24/TENTATIVAS.md); nos quatro carros, as duas do sedã (47 e 33 mm) e da van (56 e 39) e a de trás da minivan (37) e do conversível (34) | recusada: o teste dos extremos a reprova |
| Os três acabam na linha do meio, com o para-choque cortado ali | os quatro | alinhados, mas a ponta do para-choque mostra uma parede de través, a faceta diagonal que o crítico apontou | recusada |
| Os três acabam na linha do meio, e a curva do para-choque se fecha nela | os 19 | as 38 pontas alinhadas, a faceta some, e a lataria até o arco tem ao menos 0,18 do raio do pneu em todas | adotada |
| O capô da van e da minivan vai reto do nariz ao pé do para-brisa | van, furgão e minivan | a mudança de inclinação, de 26,4 graus na van e no furgão e 18,2 na minivan, some; o capô desce até 58 mm na van e 49 na minivan, no ponto em que quebrava; o canto continua com 110 mm. Nos outros 16 a mudança vai até 12 graus, a três raios da ponta, e o capô fica | adotada para quebra acima de 15 graus |
| A lataria entre cada vidro e a curva da coluna tem ao menos 0,33 do raio pedido, 36,3 mm, a mesma da tira embaixo das janelas | os 19 | última janela de 5,7 para 36,3 mm na minivan e de 6,4 na van; para-brisa de 8,7, 8,9 e 9,4 no sedã, na minivan e na van, e vidro de trás de 8,4, 5,6 e 6,4, todos para 36,3; a primeira janela tem 50,7 no sedã, 43,5 na van e 36,3 na minivan (eram 35,3). A curva e o lugar da coluna não mudam | adotada, também no para-brisa e no vidro de trás, onde o filete era o mesmo |
| A saia desce até o fundo da lateral | os 19 | a de trás acabava 17,9 mm acima do fundo no sedã, 17,5 na minivan e 16,0 na van, e por baixo aparecia a parede da caixa de roda; no conversível já acabava no fundo. A da frente tinha a mesma diferença, 5,6 e 7,4 mm, na minivan e na van | adotada nas duas pontas |

Os dois caminhos das pontas estão [lado a lado](caminhos-das-pontas.png), e o adotado, [ampliado](antes-depois-detalhes.png) e nos [carros inteiros](antes-depois-inteiros.png). No conversível só mudam as pontas: ele não tem janela do lado, e a coluna do para-brisa dele não tem curva.

Os 19 saem fechados, com 0 face fina na lataria, 0 recusa, 0 achado de `conferirFaixas` e `conferirPousos` e de 1.498 a 1.642 triângulos, ou de 2.322 a 2.570 nos conversíveis; o sedã tem 1.588, a minivan 1.624, a van 1.610 e o conversível 2.510. Nos tamanhos vizinhos, 1 de 190 tem uma face fina, o SUV de 2.830 x 1.850 x 1.950 mm, que já tinha (eram 2 de 190), e 0 de 114 com uma medida por vez a 5% (era 1). Os 38 carros do estilo atual e do `minimo` saem iguais.

A conferência nova, `conferirPontas` em `procedural/familias/carro-lowpoly/pontas.js`, lê as linhas na malha pronta e dá 9 achados no sedã de antes, 15 na minivan, 13 na van e 6 no conversível, e nenhum nos 19 novos nem nos 304 vizinhos. O teste planta cinco defeitos: a ponta, a parede, a quebra do capô, o filete e a saia. Ela não vê a altura nem o comprimento dos detalhes, a luz que não chega ao canto, o vidro perto de uma quina viva e o que sai da linha por menos de 0,5 mm; a folga até o arco é do teste dos extremos.

Fica a rever que, de lado, o farol e a lanterna aparecem com 29 mm de largura, contra 55 antes, e que o para-choque dos carros compridos, que corria pela lateral até perto do arco, agora acaba no canto como o dos outros.

A pessoa aprovou os quatro carros e a regra: "sim, aprovo no meio da curva e pode levar aos outros 15" (por: brigsd, 2026-12-27). Depois aceitou os 19: "sim, aceito os 19 e pode enviar" (por: brigsd, 2026-12-27).

## A regra nos 19

| Hipótese | Ensaio | Resultado medido | Destino |
|---|---|---|---|
| A regra das pontas serve aos sete carros em que o para-choque seguia pela lateral | sedã grande, sedã baixo, perua, as três picapes e SUV longo | as três pontas alinhadas nos sete; a lataria até o arco cresce, no de trás, de 56 a 71 mm para 171 a 227 mm, e no da frente, de 64 a 113 para 121 a 216; a maior é a de trás da picape de cabine estendida, 227 mm, 0,57 do raio do pneu | sem ajuste por carro; a forma vai à pessoa |
| O corte da janela junto da coluna serve a toda janela | os 19 | na perua, cujo lado de trás da janela não é paralelo à coluna, só o alto dele era cortado, e ficava uma quebra de 85 mm de comprimento por 13 de fundo | recusada para o lado que passa em parte |
| O lado que passa em parte anda inteiro, com a mesma inclinação | os 19 e 190 vizinhos | toda janela com quatro lados; só a perua muda, com a janela de trás 13 mm mais curta | adotada, com a contagem dos lados no teste |

O para-choque [antes e depois](para-choque-antes-depois.png) nesses sete; os 19, [de frente](brinquedo-19-frente.png) e [de trás](brinquedo-19-tras.png); e os encontros ampliados dos [sedãs](encontros-19-sedas.png), do [hatch, da perua e das picapes](encontros-19-hatch-perua-picapes.png), dos [SUVs e vans](encontros-19-suvs-e-vans.png) e da [minivan e dos conversíveis](encontros-19-minivan-e-conversiveis.png). As contas dos 19 e dos vizinhos são as da seção de cima, com a perua em 1.586 triângulos. A janela de trás da picape de cabine estendida, que já era a mais estreita, foi de 152 para 121 mm no meio da altura.
