# Topologia de vão: as tentativas no estudo dos arcos do carro quadrado

Pasta do plano [topologia ortogonal de vão em contorno](../../planos/2026-11-24-topologia-ortogonal-de-vao-em-contorno.md). A tabela abaixo lista cada hipótese testada no estudo `carro-quadrado/estudo-arcos` em 2026-11-27, o ensaio, o resultado medido e se a mudança ficou ou foi descartada. Quem retoma um defeito de superfície nesta costura lê a tabela antes de propor um ensaio. As medidas usadas foram a luz rasante da bancada (`node tools/modelar/vistas-de-superficie.mjs carro-quadrado/estudo-arcos`, recortes com contraste esticado), o diedro entre faces vizinhas, o erro de normal em z contra a superfície da receita e a energia de alta frequência da imagem; o detalhe de cada ensaio está no Andamento do plano.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| Coluna de quadriláteros estreitos no pé do arco (lados opostos da transição com o mesmo número de divisões) | `divisoesRadiais` como teto pela largura mínima do quadrilátero | quadrilátero mais estreito de 22,5 para 34,4 mm no bojo; rugas iguais | ficou (defeito real, não era a causa) |
| Anel morfado sem `passo`, dividido no passo da rede (200 mm) | passo do anel em metade do passo da transição | rugas grandes em leque somem; diedro p90 1,90 para 1,08 grau | ficou |
| Curvatura concentrada nas curvas que a ferramenta gera | o aviso vira recusa; o anel em três curvas abertas | três avisos de 39 graus por painel achados e eliminados | ficou |
| Modulação do relevo avaliada só nos 13 pontos do contorno | modulação contínua em comprimento de arco | energia de alta frequência 3 a 8% menor; listras ficam | ficou (mais correto, não era a causa) |
| Relevo, vinco ou deslocamento da faixa | relevo zerado | listras continuam | descartada |
| Alinhamento à superfície | desligado, 32 iterações, fator 0,6 | listras iguais | descartada |
| Densidade da grade e nível de subdivisão | passo 65 e 100, nível 3 | listras iguais | descartada |
| Número de pontos do contorno | 25, 49 e 97 pontos | listras iguais | descartada |
| Anel de amortecimento | 0, 40 e o dobro | 0 gera bandas; 40 igual; o dobro não monta | descartada |
| Polo de valência 5 no canto de cima do vão | medida do erro de normal no canto | 0,25 grau no canto, menor que a 600 mm de altura | descartada como causa principal |
| Uma faixa só de quadriláteros entre o anel e a coluna lateral | `divisoesMinimasDaFaixaInterna` 2 | erro de normal −35 a −38% no ombro e no chanfro; bojo recusado pela espessura | ficou (parcial) |
| Alinhamento preso só nos vértices da gaiola, com o desvio medido nos próprios vértices | `alinharSuperficie.refinos: 1` e a medida do desvio entre vértices | desvio entre vértices de ~0,3 para 0,07 a 0,08 mm; listras somem nos três painéis | ficou; aprovado pela pessoa em 2026-11-27 |

A lição para a técnica: um alinhamento que mede o próprio erro só nos pontos que ele acerta sempre dá perto de zero, e a medida tem de cair entre os pontos; e um aviso de curvatura concentrada em curva gerada pela ferramenta é defeito, não aviso.
