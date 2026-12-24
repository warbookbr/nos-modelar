# Tentativas: a perua no gerador de carro low poly

Plano: [o gerador faz perua](../../planos/2026-12-23-perua-no-gerador-de-carro.md). Os [três esboços](esbocos-lateral.png) têm 4.400 por 1.700 por 1.460 mm. O contorno saiu do hatch com duas faixas alargadas numa cópia de trabalho; a terceira janela e a ponta do esboço 3 foram desenhadas por cima da imagem. São esboços de caráter, e não medida.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| O hatch esticado já faz uma perua | `comprimentoDoTeto` 0,522 e `fimDaEstufa` -0,283, fora das faixas de hoje | a silhueta lê como perua, mas a porta de trás passa por cima da roda e as faixas da família não chegam lá | descartada como forma final; serve de esboço |
| O contorno do esboço aprovado entra no gerador como está | `fimDaEstufa` -0,292 e `comprimentoDoTeto` 0,4448 | o pé do vidro fica a 12,3 mm da face de trás, abaixo dos 20 mm da recusa da aba | ajustado para -0,283 e 0,44: 34,8 mm, vidro a 37,7 graus, teto 24 mm mais curto atrás; só o mínimo de `fimDaEstufa` muda de faixa |
| A borda da janela de trás dada na própria janela, por fração do caminho do vidro à coluna do meio, reproduz o desenho | o perfil `perua` medido na malha do vidro | coluna de 134,9 mm no alto e 249,5 mm na cintura; borda a 26,9 graus; janela da frente 60 mm mais curta | adotada; espera a aprovação da pessoa |
| A cintura de 0,62 do esboço serve | as faces finas da carroceria | 4 lascas de 0,5 mm entre o arco da frente e a dobra da soleira, as mesmas do hatch; com 0,622 (3 mm acima), 0 | cintura em 0,622 |
| A perua de 4.900 por 1.820 por 1.440 mm sai do perfil só com `fimDaEstufa` -0,282 | o ângulo do vidro traseiro na malha | 49 graus, contra 37,7 no perfil, e nada recusava; parecia hatch de traseira caída | recusa acima de 42 graus no hatch e na perua |
| O teto mais longo segura o ângulo com o para-brisa do perfil | a mesma perua com `comprimentoDoTeto` 0,474, e o teto que cada comprimento pede para 38 graus | 38 graus, sem aba nem face fina nova; a de 5.600 mm pede 0,4975 | máximo de `comprimentoDoTeto` de 0,44 a 0,5 |
| A perua de 4.900 com o corte de 130 mm sai só do perfil novo | a coluna do meio na fração de antes do vão, 0,467666 | a coluna e a linha da porta não andam os 130 mm, porque a fração cai sobre um vão menor | fração só da perua em 0,445424: a coluna anda 130,1 mm |
| A frente da porta fica no lugar com a fração geral do joelho, 0,069598 | a linha da frente da porta, contra a de 4.900 | 8,9 mm à frente, porque ela se mede até a coluna do meio | fração da perua em 0,07633: 0,1 mm |
| O `fimDaEstufa` cabe na faixa de antes | a mesma traseira sobre o entre-eixos 130 mm menor | pede -0,296, além de -0,283 | mínimo da faixa em -0,296, sem extremo sem perfil |

## A primeira resposta da pessoa

Com duas linhas marcadas no esboço 3, uma junto ao arco da frente e outra antes do arco de trás: "o certo seria a moldura da lataria 3 só que um pouco menor no meio e apenas com duas janelas, reduzindo um pouco o tamanho da janela frontal só um pouquinho" (por: brigsd, 2026-12-23).

Leitura levada de volta a ela em [dois desenhos](esbocos-rodada-2.png): o contorno do 3 com 200 mm a menos entre os eixos (4.200 mm no total), duas janelas por lado e a da frente uns 60 mm mais curta. Só muda entre os dois até onde vai a janela de trás: no A, até uma coluna fina paralela ao vidro; no B, com a coluna grossa do hatch.

Sobre os dois desenhos, a pessoa pediu: "da pra tirar a porta traseira da perua" (por: brigsd, 2026-12-23). A perua passa a ter duas portas, e o vidro lateral de trás fica fixo, sem sulco em volta ([desenhos](esbocos-duas-portas.png)).

## A forma escolhida

A pessoa redesenhou a janela de trás por cima do desenho do modelo ([desenho dela](desenho-da-pessoa.png)): "eu queria a opção A mas com uma coluna traseira, digo, vidro trazeiro com uma angulação mais ou menos assim" (por: brigsd, 2026-12-23). Lido do desenho, a 3,04 mm por pixel: a borda de trás da janela lateral vai de uns 490 mm da ponta de trás, no alto, a uns 265 mm, na cintura, a cerca de 27 graus da vertical. O vidro de trás do carro segue a cerca de 37 graus, e por isso a coluna alarga de cima para baixo: uns 135 mm no alto da janela e 250 mm na cintura, na horizontal.

## O aceite

Sobre as imagens [de lado](direita-com-linha-da-porta.png), [da frente](isometrica.png) e [de trás](isometrica-traseira.png): "sim, aprovo a forma da perua e pode enviar" (por: brigsd, 2026-12-23).

## O corte no meio

Sobre a vista lateral da perua de ensaio de 4.900 mm, a pessoa marcou uma faixa vertical no meio da porta da frente e pediu: "da pra encurtar um pouco mais o carro, nessa região ai e mais ou menos nesse tamanho" (por: brigsd, 2026-12-23). A faixa mede cerca de 130 mm. O corte foi [desenhado nas duas](esbocos-corte-no-meio.png), a aprovada de 4.200 e a de ensaio, para ela dizer em qual vale.

## A prova da skill

Dois agentes novos, com o contexto da sessão à vista, e por isso sem prova cega. O primeiro fez 4.900 por 1.820 por 1.440 mm com medida exata, 1.436 triângulos e malha fechada, e achou o buraco do gerador: o vidro de trás ia a 49 graus sem recusa. Entraram a recusa acima de 42 graus e o teto até 0,5. O segundo, já com elas, fez 5.050 por 1.840 por 1.430 mm: medida exata, 1.454 triângulos, malha fechada, duas recusas do gerador, com o valor que serve na mensagem, e um ajuste de olho no teto (0,471 para 0,484), que a skill passou a dizer.

## A perua do gerador passa a ser a de 4.770 mm

Entre as duas com o corte, a pessoa escolheu a 4 do [desenho](esbocos-corte-no-meio.png): "a 4 sim, aprovada" (por: brigsd, 2026-12-24). É a perua de 4.900 por 1.820 por 1.440 mm com 130 mm a menos na porta da frente: a frente, o para-brisa, a janela de trás, a coluna e a traseira ficam como estavam, e tudo o que vem atrás do corte anda 130 mm. Ela substitui o perfil de 4.200 mm.

Sobre a perua de 4.770 mm feita pelo gerador, [de lado](nova-lateral.png), [da frente](nova-frente.png) e [de trás](nova-tras.png): "sim, aprovo a perua de 4,77 m e pode enviar" (por: brigsd, 2026-12-24).
