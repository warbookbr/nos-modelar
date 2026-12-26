# Tentativas: o conversível low poly

Plano: [o gerador de carro low poly faz conversível](../../planos/2026-12-25-conversivel-no-gerador-de-carro.md).

## Os desenhos de lado e de cima

Três desenhos, na [mesma escala](esbocos.png). A coluna do para-brisa é fina e paralela a si mesma, com 85 mm no pé e 75 no alto. A vista de cima entrou porque a de lado não mostra os bancos.

Em mm, com z contado da ponta da frente da lataria e sem os para-choques, que somam 155:

| | A, roadster | B, quatro lugares | C, compacto |
|---|---|---|---|
| lataria e largura | 3.800 e 1.660 | 4.350 e 1.740 | 3.850 e 1.650 |
| altura | 1.230 | 1.370 | 1.400 |
| entre-eixos e eixo dianteiro | 2.330 e 750 | 2.600 e 790 | 2.420 e 730 |
| pneu | 600 | 630 | 600 |
| soleira | 200 | 220 | 220 |
| ponta do capô e cintura | 720 e 850 | 800 e 920 | 810 e 930 |
| base e alto do para-brisa | 1.290 e 1.720 | 1.290 e 1.790 | 1.090 e 1.560 |
| fim da porta | 2.330 | 2.520 | 2.230 |
| pé do encosto dos bancos | 2.160 | 2.180 e 2.990 | 1.920 e 2.760 |
| fim do vão | 2.560 | 3.330 | 3.080 |
| capota recolhida | não tem | 3.230 a 3.640 | 2.990 a 3.380 |
| barra | 2.400 | não tem | 2.230 |

Diante deles, a pessoa respondeu: "sim, aprovo os três desenhos e pode construir, só precisa melhorar o volante, painel, marcha etc" (por: brigsd, 2026-12-25). A forma por fora fica a do desenho; o interior do desenho não serve de alvo e ganha volante, painel, console, marcha e freio de mão com volume próprio.

## Os três modelos

As imagens de cada perfil trazem o carro de lado, de frente, de trás, de cima, o interior de perto e o modelo contra o desenho: [conversível](conversivel-desenho-e-modelo.png), [roadster](roadster-desenho-e-modelo.png) e [compacto](conversivel-compacto-desenho-e-modelo.png). As medidas com os para-choques são 4.508 × 1.740 × 1.370, 3.935 × 1.660 × 1.230 e 3.981 × 1.650 × 1.400 mm.

| Triângulos | conversivel | roadster | conversivel-compacto |
|---|---|---|---|
| lataria, rodas, vidro, para-choques e luzes | 1.448 | 1.452 | 1.456 |
| bancos | 420 | 248 | 420 |
| volante, marcha, freio de mão e saídas de ar | 396 | 396 | 404 |
| painel, mostradores e forro | 212 | 212 | 212 |
| barra e capota | 48 | 44 | 92 |
| total | 2.524 | 2.352 | 2.584 |

O total passa dos 2.000 dos irmãos. Diante das imagens, a pessoa respondeu: "sim, aceito os três conversíveis e o limite de 2.700" (por: brigsd, 2026-12-26). Os testes comuns da família cobram os 2.000 do carro sem a cabine.

`conversivel.test.mjs` confere, em cada perfil, em vários tamanhos e nos extremos de faixa, o que se apoia e o que se atravessa, o volante, a coluna do para-brisa e os bancos, cada um com defeito plantado. Uma busca de 1.106 pedidos ao acaso construiu 815 carros, nenhum com esses defeitos.

| Hipótese | Ensaio | Resultado medido | Destino |
|---|---|---|---|
| O vão da cabine se faz com o recorte da caçamba da picape | o mesmo recorte pelas vistas no corpo de baixo, sem a estufa | malha fechada, com a borda de 60 mm em volta | ficou |
| As medidas redondas do desenho servem ao conversível | pneu 0,46, soleira 0,70 e cintura 0,6715 | 4 faces finas: o vértice do arco de trás cai a 0,4 mm da quina da lateral | soleira 0,69, cintura 0,6745 e folga do arco 0,185, a 4 mm do desenho; 0 faces finas |
| O sulco do fim da porta pode acabar perto da borda do vão | uma ponta a 8 mm da borda | face fina na borda | ele atravessa a borda inteira |
| A linha da tampa tem a largura das outras | 8 mm, e 10 mm nos carros de 5.600 de comprimento ou 2.100 de largura | até 18 faces finas no carro grande | 10 mm, crescendo com o lado da tampa |
| O sulco da frente da porta sobe até a moldura do para-brisa | a linha da porta contra o pé da coluna | o sulco cortava a moldura | acaba na borda do vão, embaixo da moldura, cuja face de trás desce a prumo |
| O forro acaba no fim da porta | os três perfis | no roadster ele entrava na parede atrás dos bancos | acaba no que vier antes |
| O encosto do banco de trás fica onde o desenho o pôs | o arco da roda de trás, com a chapa de 35 mm | o encosto cairia dentro do arco | 57 a 70 mm à frente do desenho |

A lição está na família: o interior é um conjunto de corpos com posição derivada, e a conferência dele é de contato e de volume comum entre os corpos, que vale para qualquer cabine aberta.

## A prova com um agente novo

Pedido um conversível de quatro lugares de 4.650 por 1.800 por 1.400 mm, um agente novo, só com a ficha e a skill, [fez a peça](prova-conversivel-medio.png) com as três medidas exatas e 2.528 triângulos, na primeira chamada do gerador e sem recusa. O crítico deu nota 8 numa rodada e leu um conversível de duas portas e quatro lugares, sem defeito estrutural. Apontou o capô sem fresta, que os irmãos também não têm, o vidro opaco, que o plano exclui, e o sulco de baixo da porta perto da quina da soleira. A peça é prova e fica fora do acervo, no commit 774894fa1. Nesse tamanho sobram 2 faces finas na carroceria, à altura do pé do para-brisa; o caso é o do backlog, que a van já tinha.

A prova mostrou três falhas da instrução, corrigidas. O gerador dizia "portas: quatro" num carro de duas, e o agente copiou o erro para o texto da peça: os três perfis passam a dizer duas, sem mudar a malha. A medida acusava furo a mais na carroceria e no volante sem dizer onde declará-lo: a mensagem passa a trazer o campo e a sintaxe. A skill não avisava das duas portas nem dos contatos e furos do interior, e passa a avisar.
