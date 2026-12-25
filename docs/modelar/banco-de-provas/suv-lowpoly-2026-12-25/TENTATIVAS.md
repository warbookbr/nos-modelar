# Tentativas: o SUV low poly

Plano: [o gerador de carro low poly faz SUV](../../planos/2026-12-25-suv-no-gerador-de-carro.md).

## Os desenhos de lado

Três desenhos, na [mesma escala](esbocos-lateral.png), com a roda nova da família, maior, e a soleira a 330 mm do chão. A linha da porta e a borda da janela da frente são paralelas ao para-brisa, como a pessoa pediu na picape, e a porta de trás contorna o arco.

Em mm, com z contado da ponta da frente da lataria e sem os para-choques, que somam 165:

| | A, médio | B, longo | C, jipe curto |
|---|---|---|---|
| lataria | 4.400 | 4.750 | 3.850 |
| altura | 1.700 | 1.780 | 1.780 |
| entre-eixos | 2.680 | 2.850 | 2.350 |
| eixo dianteiro | 840 | 860 | 740 |
| pneu | 740 | 760 | 760 |
| cintura | 1.080 | 1.100 | 1.100 |
| base do para-brisa e começo do teto | 1.250 e 1.820 | 1.280 e 1.820 | 1.230 e 1.530 |
| fim do teto e pé da traseira | 4.010 e 4.400 | 4.590 e 4.750 | 3.750 e 3.850 |
| divisa das portas e fim da de trás | 2.370 e 3.200 | 2.450 e 3.300 | 2.330, só uma |
| janela fixa, no alto e embaixo | 3.250 a 3.870 e 4.140 | 3.350 a 4.470 e 4.570 | 2.380 a 3.630 e 3.690 |

Diante da primeira versão, a pessoa escreveu: "a coluna frontal esta muito grossa nas 3. E acho que não deveria ter essa sobra trazeira nos 3 carros, aonde a coluna trazeira não fica alinhada com a traseira do carro por ter uma sobrinha" (por: brigsd, 2026-12-25). A linha da porta passou de 190 para 75 mm atrás do pé do para-brisa e a borda da janela, de 70 para 55 mm atrás dela, medidos na horizontal; com isso a chapa entre o para-brisa e o vidro da porta foi de 260 para 130 mm. O pé da traseira passou a cair na face de trás do carro, que ficava 60 a 110 mm depois dele, e a quina de cima da cauda deixou de ser recuada.

Sobre a segunda versão: "a coluna entre janelas esta pendendo mais para a janela de traz (tem mais lataria/ esta desigual)" (por: brigsd, 2026-12-25). A linha da porta tinha 50 mm de chapa até o vidro da frente e 100 até a janela fixa. Passou a ter 50 de cada lado, como a coluna entre as duas portas já tinha. A tabela e a imagem são as da terceira versão.

Sobre a terceira: "sim, aprovo os três desenhos e pode construir" (por: brigsd, 2026-12-25).

## Os modelos

A família ganhou a opção `suv` e os perfis `suv` (A), `suv-longo` (B) e `suv-curto` (C). Os comprimentos não foram comprimidos como na picape: o total de cada um foi escolhido para a lataria sair com a medida do desenho.

| | `suv` | `suv-longo` | `suv-curto` |
|---|---|---|---|
| comprimento, largura e altura, em mm | 4.560, 1.820 e 1.700 | 4.920, 1.880 e 1.780 | 3.990, 1.760 e 1.780 |
| triângulos | 1.808 | 1.828 | 1.588 |
| maior desvio das posições da tabela, em mm | 4,4 | 4,6 | 3,1 |

De lado: [suv](suv-lateral.png), [suv-longo](suv-longo-lateral.png), [suv-curto](suv-curto-lateral.png). De frente: [suv](suv-frente.png), [suv-longo](suv-longo-frente.png), [suv-curto](suv-curto-frente.png). De trás: [suv](suv-tras.png), [suv-longo](suv-longo-tras.png), [suv-curto](suv-curto-tras.png). Contra o desenho, na mesma escala: [suv](suv-desenho-e-modelo.png), [suv-longo](suv-longo-desenho-e-modelo.png), [suv-curto](suv-curto-desenho-e-modelo.png).

O que difere do desenho vem das regras que os irmãos já seguem: as pontas dos para-choques param antes do arco e são mais curtas, os para-choques saem um pouco menos no `suv-curto`, os faróis e as lanternas têm outra altura e largura, e o capô chega ao para-brisa cerca de 20 mm mais alto.

As três correções da pessoa são conferidas em `suv.test.mjs`, nos três perfis, em dez tamanhos e nos extremos de faixa, cada uma com defeito plantado: a coluna da frente de 75 mais 55 mm com lados paralelos, a traseira sem sobra e a linha da porta no centro da coluna. O hatch e a perua continuam com a sobra.

| Hipótese | Ensaio | Resultado medido | Destino |
|---|---|---|---|
| A coluna da frente sai fina se a porta seguir o pé do para-brisa | a linha da porta a 190 e a 75 mm dele, e o vidro a 70 e a 55 mm dela | a chapa foi de 260 para 130 mm | ficou, por construção em todo tamanho |
| Comprimir o comprimento do desenho, como na picape | manter a lataria do desenho e escolher o total | posições a até 4,6 mm do desenho | ficou sem comprimir |
| O máximo de 0,5 em `comprimentoDoTeto` basta | o teto do `suv-longo` | pede mais que 0,5 | o máximo subiu a 0,58, e o perfil o constrói |
| O afunilamento da estufa de 175 mm serve aos três | a contagem de faces finas em B e C | havia faces finas; com 165 mm, 0 | ficou 165, cobrado em `suv.test.mjs` |
| A estufa cabe no corpo com o canto chanfrado | o `suv-curto` com ombro reto e canto chanfrado | passava 2 mm do corpo | corrigido: a estufa acompanha o chanfro |

A lição está na família: a medida que a pessoa corrige no desenho vira relação entre linhas, e não número de um perfil, para valer em outro tamanho.

## O aceite da pessoa

Sobre os três modelos e o máximo de `comprimentoDoTeto` em 0,58: "sim, aceito os três SUVs e o novo limite do teto" (por: brigsd, 2026-12-25).

## A prova com um agente novo

Pedido um SUV de quatro portas de 4.350 por 1.780 por 1.750 mm, um agente novo, só com a ficha e a skill, [fez a peça](prova-suv-medio.png) com as três medidas exatas e 1.804 triângulos, em duas tentativas: o gerador recusou a primeira, com a porta perto demais do arco da frente, e o valor que a recusa deu serviu. O crítico deu nota 8 numa rodada. Ele leu a silhueta entre perua e SUV, pelo capô de 28% do comprimento e pela traseira a 27 graus da vertical, que são as proporções do desenho A aprovado pela pessoa; apontou também a tira estreita entre a porta de trás e o arco e o sulco fino das portas, que some de lado sem as linhas de aresta. A peça é prova e fica fora do acervo, no commit 666dbb7dc.

O agente mostrou que a skill não dizia qual dos três perfis usar quando o pedido só traz medidas, nem que o pacote do crítico apaga as capturas anteriores da peça. As duas coisas entraram na skill.
