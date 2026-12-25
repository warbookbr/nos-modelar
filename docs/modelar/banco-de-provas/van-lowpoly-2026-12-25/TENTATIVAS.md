# Tentativas: a van low poly

Plano: [o gerador de carro low poly faz van](../../planos/2026-12-25-van-no-gerador-de-carro.md).

## Os desenhos de lado

Três desenhos, na [mesma escala](esbocos-lateral.png), já com o que a pessoa corrigiu no SUV: a coluna da frente fina e paralela à porta (75 mm até a linha da porta e mais 55 até o vidro), a traseira sem sobra e a linha da porta no centro da coluna (50 mm de cada lado). A porta da frente começa em cima da roda e contorna o arco dela, a 1,15 do raio.

Em mm, com z contado da ponta da frente da lataria e sem os para-choques, que somam 165:

| | A, minivan | B, furgão de carga | C, van de passageiros |
|---|---|---|---|
| lataria | 4.450 | 4.750 | 4.750 |
| altura | 1.720 | 2.000 | 2.000 |
| entre-eixos | 2.780 | 2.900 | 2.900 |
| eixo dianteiro | 860 | 880 | 880 |
| pneu | 670 | 690 | 690 |
| soleira | 230 | 250 | 250 |
| ponta do capô e cintura | 860 e 1.030 | 960 e 1.130 | 960 e 1.130 |
| base do para-brisa e começo do teto | 830 e 1.640 | 600 e 1.180 | 600 e 1.180 |
| fim do teto e pé da traseira | 4.200 e 4.450 | 4.660 e 4.750 | 4.660 e 4.750 |
| divisa das portas e fim da de trás | 2.330 e 3.330 | 1.980 e 3.130 | 1.980 e 3.130 |
| janelas de cada lado | três | só a da frente | três |

Diante deles, a pessoa respondeu: "sim, aprovo os três desenhos e pode construir" (por: brigsd, 2026-12-25).

## Os três modelos

A forma `van` do gerador sai em três perfis, com a lataria do desenho e o comprimento total escolhido para ela.

| | `minivan` (A) | `van-furgao` (B) | `van` (C) |
|---|---|---|---|
| comprimento, largura e altura, em mm | 4.600, 1.800 e 1.720 | 4.920, 1.896 e 2.000 | 4.920, 1.896 e 2.000 |
| triângulos | 1.916 | 1.736 | 1.848 |
| maior desvio das posições da tabela, em mm | 8,6 | 2,9 | 3,6 |
| faces finas no padrão | 0 | 0 | 0 |
| largura do teto e da cintura, em mm | 1.426 e 1.690 | 1.520 e 1.782 | 1.520 e 1.782 |

De lado: [minivan](minivan-lateral.png), [van-furgao](van-furgao-lateral.png), [van](van-lateral.png). De frente, em perspectiva isométrica: [minivan](minivan-frente.png), [van-furgao](van-furgao-frente.png), [van](van-frente.png). De trás: [minivan](minivan-tras.png), [van-furgao](van-furgao-tras.png), [van](van-tras.png). Vista frontal: [minivan](minivan-frontal.png), [van-furgao](van-furgao-frontal.png), [van](van-frontal.png). Contra o desenho, na mesma escala: [minivan](minivan-desenho-e-modelo.png), [van-furgao](van-furgao-desenho-e-modelo.png), [van](van-desenho-e-modelo.png).

O que difere do desenho vem das regras que os irmãos já seguem: as pontas dos para-choques param antes do arco, e os faróis e as lanternas têm outra altura e largura. O capô é 37 a 44 mm mais alto que o do desenho na dobra do meio e cerca de 30 no pé do para-brisa, e na van e no furgão o alto das portas e das janelas fica 15 a 19 mm mais baixo. O furgão tem o vidro de trás, que o desenho de lado não mostra.

A van repete as três correções que a pessoa fez no SUV. `van.test.mjs` confere, em cada perfil, em vários tamanhos e nos extremos de faixa, essas três, a distância das linhas das portas aos dois arcos, a linha do ombro e a aba da estufa, cada uma com defeito plantado. A conferência da aba serve também ao SUV.

| Hipótese | Ensaio | Resultado medido | Destino |
|---|---|---|---|
| A volta da porta da frente em torno do arco pode valer também no SUV | a mesma função nas duas formas | mudou a malha do `suv` e do `suv-longo`, já aceitos | descartada; é opção declarada da van |
| Um plano por trecho do ombro, do pé do para-brisa ao nariz, faz a linha descer com o capô | cortes na camada do corpo, os do teto | malha fechada, linha a menos de 0,5 mm da reta e nada cortado atrás do pé do para-brisa | ficou |
| O ombro nivelado até a ponta, como nos outros, serve à van | a altura do ombro, 989 mm, contra a do nariz, 960 | o ombro passa 29 mm por cima do nariz | descartada; no nariz ele desce a 916 |
| As medidas redondas do desenho servem à van e ao furgão | largura 1.900 e afunilamento de 175 mm | 4 e 3 faces finas no padrão | largura 1.896, afunilamento 176 e moldura 51; 0 faces finas |
| As medidas redondas do desenho servem à minivan | pneu de 670 e soleira de 230, com 6.019 combinações das outras medidas | nenhuma sem face fina: a quina da lataria acima da soleira cai a 3 mm da quina da linha da porta | pneu de 664 e soleira de 238; 563 de 3.404 combinações sem face fina |
| O afunilamento da estufa da cabine alta precisa ser menor que o do SUV | vistas de frente e de trás com 173 e 176 mm | o teto fica com 79 e 80% da largura do carro, e o vidro de trás ocupa a cabine com a moldura de 51 mm em volta | ficou |
| O mínimo de 0,09 em `baseDoParaBrisa` e o máximo de 0,58 em `comprimentoDoTeto` bastam | os perfis `van` e `van-furgao` | pedem −0,09 e 0,712 | a faixa vai a −0,12 e a 0,72; nas outras formas uma recusa mantém o 0,09 |

A lição está na família: a linha da porta que passa por cima da roda se descreve pela distância ao arco, para valer em outro tamanho, e a regra nova entra como opção da forma quando muda a malha de um irmão já aceito.

## O aceite da pessoa

Sobre os três modelos, com o vidro atrás no furgão, e sobre as faixas de `baseDoParaBrisa` até -0,12 na van e de `comprimentoDoTeto` até 0,72: "sim, aceito as três vans e os dois limites novos" (por: brigsd, 2026-12-25).

## A prova com um agente novo

Pedida uma van de passageiros de 4.600 por 1.850 por 1.950 mm, um agente novo, só com a ficha e a skill, [fez a peça](prova-van-media.png) com as três medidas exatas e 1.854 triângulos, na primeira tentativa e sem recusa. O crítico deu nota 8 numa rodada e leu a van de capô curto e teto plano. Apontou a tira estreita entre o sulco da porta e o arco da frente, que é o contorno desenhado e aprovado, a assimetria leve dos arcos e o desnível da borda de baixo atrás da roda traseira, que os irmãos também têm. A peça é prova e fica fora do acervo, no commit 2065a3858.

Nesse tamanho sobram 4 faces finas na carroceria, avisadas pela medição da peça. O 0 do gate vale nos três perfis, e a família não o promete em medida intermediária; o caso está no backlog.

O agente mostrou que o texto do para-choque copiado do carro de base diz que ele é rente à lataria, e na van ele sai uns 80 mm. A skill passou a mandar conferir cada texto copiado contra a imagem.
