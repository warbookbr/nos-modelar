# Dossiê: furgao

Gerado por `npm run dossie -- furgao` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- furgao --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

Sem `ALINHAMENTO.md` na pasta: o aceite da pessoa ao alinhamento não está gravado.

## Planos que cobrem a pasta

Nenhum plano na árvore cobre a pasta deste objeto.

## O alvo

- Objeto: furgão estilizado de 4854 mm de comprimento, 2648 mm de largura com os espelhos e 2383 mm de altura, azul, volume único alto com capô curto, cabine que afunila, chassi cinza mais largo, para-lamas e rodas grandes
- Escala: comprimento total do furgão, de z -2427 a 2427, com as placas, 4854 mm
- Referências: `referencias/fonte-vistas.png`, `referencias/fonte-partes.json`, `referencias/alvo.md`
- Partes do plano:
  - `carroceria`: corpo azul de 1942 mm de largura, de y 883 a 1412, com nariz vertical em z 2250, capô inclinado até y 1258 e depois até a cintura em z 1544, traseira vertical em z -2339 e os arcos das quatro rodas no perfil. Técnica declarada: extrusao com eixo x do perfil lateral, com os arcos recortados no perfil
  - `chassiFrente`: trecho do chassi cinza à frente do arco dianteiro, de y 353 a 883, com soleira de 2294 mm de largura até y 530, saia inclinada acima e chanfro sob o nariz. Técnica declarada: intersecao do perfil lateral extrudado em x com a seção frontal em degrau extrudada em z
  - `chassiCentro`: trecho do chassi cinza entre os arcos, de y 353 a 883, com soleira de 2294 mm e saia inclinada de 1706 a 1942 mm de largura. Técnica declarada: intersecao do perfil lateral extrudado em x com a seção frontal em degrau extrudada em z
  - `chassiTras`: trecho do chassi cinza atrás do arco traseiro, de y 353 a 883, com soleira de 2294 mm, saia inclinada e chanfro sob a traseira. Técnica declarada: intersecao do perfil lateral extrudado em x com a seção frontal em degrau extrudada em z
  - `cabine`: cabine azul de y 1412 a 2295, de z -2339 a 1544 na base, com o para-brisa e a traseira inclinados e a largura afunilando de 1942 na cintura a 1588 no teto. Técnica declarada: intersecao do perfil lateral extrudado em x com a seção frontal trapezoidal extrudada em z
  - `painelTeto`: faixa azul mais escura sobre o teto, de 1058 mm de largura, de y 2295 a 2383 e z -1721 a 926, com as pontas inclinadas. Técnica declarada: intersecao do trapézio lateral extrudado em x com o retângulo frontal extrudado em z
  - `parabrisa`: placa de vidro azul clara de 20 mm sobre a face inclinada da frente da cabine, de y 1412 a 2131, de 1582 mm de largura embaixo e 1296 em cima. Técnica declarada: intersecao da faixa lateral paralela à face extrudada em x com o trapézio frontal extrudado em z
  - `vidroTraseiro`: placa de vidro azul clara de 20 mm sobre a face inclinada de trás da cabine, de y 1576 a 2131. Técnica declarada: intersecao da faixa lateral paralela à face extrudada em x com o trapézio frontal extrudado em z
  - `vidroLateralDir`: janela da frente em casca de vidro de 12 mm sobre a lateral inclinada direita da cabine, de z 391 a 1354 na base, com o recorte do retrovisor. Técnica declarada: intersecao do polígono lateral extrudado em x com a casca frontal inclinada extrudada em z
  - `vidroLateralEsq`: janela da frente em casca de vidro de 12 mm sobre a lateral inclinada esquerda da cabine, de z 391 a 1354 na base, com o recorte do retrovisor. Técnica declarada: intersecao do polígono lateral extrudado em x com a casca frontal inclinada extrudada em z
  - `paraChoqueFrente`: caixa cinza de 2294 por 353 por 176 mm, de y 353 a 706 e z 2162 a 2338, com as quinas da planta cortadas até 971 de meia largura. Técnica declarada: extrusao com eixo y da planta de quinas cortadas, encostada na face da frente do chassi
  - `paraChoqueTras`: caixa cinza de 2294 por 353 por 176 mm, de y 353 a 706 e z -2338 a -2162, com as quinas da planta cortadas até 971 de meia largura. Técnica declarada: extrusao com eixo y da planta de quinas cortadas, encostada na face de trás do chassi
  - `placaFrente`: placa clara octogonal de 618 mm de largura, de y 265 a 574, saindo do para-choque da frente até z 2427. Técnica declarada: extrusao com eixo z do octógono, encostada na face da frente do para-choque
  - `placaTras`: placa clara octogonal de 618 mm de largura, de y 265 a 574, saindo do para-choque de trás até z -2427. Técnica declarada: extrusao com eixo z do octógono, encostada na face de trás do para-choque
  - `grade`: placa cinza azulada de 752 por 353 mm, de y 706 a 1059, entre os faróis, saindo 12 mm do nariz. Técnica declarada: cubo assentado no para-choque e encostado no nariz
  - `farolDir`: casca amarela de 12 mm sobre a quina do nariz à direita, de x 607 a 971 e y 1059 a 1258, com o capô inclinado. Técnica declarada: extrusao com eixo x de um polígono encostado no nariz e no capô
  - `farolEsq`: casca amarela de 12 mm sobre a quina do nariz à esquerda, de x -971 a -607 e y 1059 a 1258, com o capô inclinado. Técnica declarada: extrusao com eixo x de um polígono encostado no nariz e no capô
  - `lanternaDir`: placa vermelha de 486 por 177 por 12 mm na face de trás à direita, de x 485 a 971 e y 1059 a 1236. Técnica declarada: cubo encostado na face de trás da carroceria
  - `lanternaEsq`: placa vermelha de 486 por 177 por 12 mm na face de trás à esquerda, de x -971 a -485 e y 1059 a 1236. Técnica declarada: cubo encostado na face de trás da carroceria
  - `retrovisorDir`: caixa azul de 353 por 352 por 177 mm, da lateral da carroceria a x 1324, de y 1236 a 1588 e z 966 a 1143. Técnica declarada: cubo encostado na lateral da carroceria, no recorte da janela
  - `retrovisorEsq`: caixa azul de 353 por 352 por 177 mm, da lateral da carroceria a x -1324, de y 1236 a 1588 e z 966 a 1143. Técnica declarada: cubo encostado na lateral da carroceria, no recorte da janela
  - `paraLamaFrenteDir`: cápsula de 176 mm de espessura sobre a roda da frente à direita, anel de 575 a 688 mm de raio sobre a soleira, de x 971 a 1147. Técnica declarada: extrusao com eixo x de um anel em arco, cortado na face de cima da soleira
  - `paraLamaFrenteEsq`: cápsula de 176 mm de espessura sobre a roda da frente à esquerda, anel de 575 a 688 mm de raio sobre a soleira, de x 971 a 1147. Técnica declarada: extrusao com eixo x de um anel em arco, cortado na face de cima da soleira
  - `paraLamaTrasDir`: cápsula de 176 mm de espessura sobre a roda de trás à direita, anel de 575 a 688 mm de raio sobre a soleira, de x 971 a 1147. Técnica declarada: extrusao com eixo x de um anel em arco, cortado na face de cima da soleira
  - `paraLamaTrasEsq`: cápsula de 176 mm de espessura sobre a roda de trás à esquerda, anel de 575 a 688 mm de raio sobre a soleira, de x 971 a 1147. Técnica declarada: extrusao com eixo x de um anel em arco, cortado na face de cima da soleira
  - `caixaRodaFrente`: caixa escura do arco dianteiro, de 882 mm de largura entre as faces de dentro dos pneus, com 575 mm de raio, fechada em y 353. Técnica declarada: extrusao com eixo x do próprio arco do perfil, fechado na base
  - `caixaRodaTras`: caixa escura do arco traseiro, de 882 mm de largura entre as faces de dentro dos pneus, com 575 mm de raio, fechada em y 353. Técnica declarada: extrusao com eixo x do próprio arco do perfil, fechado na base
  - `rodaFrenteDir`: pneu escuro de 1060 mm de diâmetro e 618 mm de largura, com chanfro de 177 mm, centro em y 530 e z 1386, à direita. Técnica declarada: lathe em torno de x, com o chanfro e o bolsão de 321 mm de raio no perfil
  - `rodaFrenteEsq`: pneu escuro de 1060 mm de diâmetro e 618 mm de largura, com chanfro de 177 mm, centro em y 530 e z 1386, à esquerda. Técnica declarada: lathe em torno de x, com o chanfro e o bolsão de 321 mm de raio no perfil
  - `rodaTrasDir`: pneu escuro de 1060 mm de diâmetro e 618 mm de largura, com chanfro de 177 mm, centro em y 530 e z -1297, à direita. Técnica declarada: lathe em torno de x, com o chanfro e o bolsão de 321 mm de raio no perfil
  - `rodaTrasEsq`: pneu escuro de 1060 mm de diâmetro e 618 mm de largura, com chanfro de 177 mm, centro em y 530 e z -1297, à esquerda. Técnica declarada: lathe em torno de x, com o chanfro e o bolsão de 321 mm de raio no perfil
  - `aroFrenteDir`: aro cinza de 642 mm de diâmetro e 120 mm de espessura, faceado com a face de fora do pneu da frente à direita, com o cubo rebaixado 88 mm. Técnica declarada: lathe em torno de x, com o rebaixo do cubo no perfil
  - `aroFrenteEsq`: aro cinza de 642 mm de diâmetro e 120 mm de espessura, faceado com a face de fora do pneu da frente à esquerda, com o cubo rebaixado 88 mm. Técnica declarada: lathe em torno de x, com o rebaixo do cubo no perfil
  - `aroTrasDir`: aro cinza de 642 mm de diâmetro e 120 mm de espessura, faceado com a face de fora do pneu de trás à direita, com o cubo rebaixado 88 mm. Técnica declarada: lathe em torno de x, com o rebaixo do cubo no perfil
  - `aroTrasEsq`: aro cinza de 642 mm de diâmetro e 120 mm de espessura, faceado com a face de fora do pneu de trás à esquerda, com o cubo rebaixado 88 mm. Técnica declarada: lathe em torno de x, com o rebaixo do cubo no perfil
- Critérios de reprovação:
  - a caixa total não fica em x -1324 a 1324, y 0 a 2383 e z -2427 a 2427, ou alguma roda não toca o chão
  - um lado do furgão difere do outro em medida ou posição de peça simétrica
  - o furgão não é um volume único alto: o capô não é curto e inclinado, ou a traseira não é vertical
  - a cabine tem largura constante, e não afunila de 1942 mm na cintura a 1588 mm no teto
  - o chassi não é mais largo que a carroceria, ou as rodas ficam escondidas, sem arco recortado e sem caixa de roda
  - o painel de teto não assenta no teto plano da cabine, ou não é mais estreito que ele
  - um para-lama não é saliente em volta da roda, ou fica colado no pneu
  - a lateral tem janela atrás da porta da frente, ou falta o vidro traseiro
  - a silhueta lateral, frontal ou de cima difere da referência, vista na folha comparativa, em mais de dois por cento do comprimento

### Operações

Passos da receita: 131. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `carroceria` | extrusao ×1, parte ×1, material ×1 |
| `chassiFrente` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `chassiCentro` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `chassiTras` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `cabine` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `painelTeto` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `parabrisa` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `vidroTraseiro` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `vidroLateralDir` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `vidroLateralEsq` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `paraChoqueFrente` | extrusao ×1, parte ×1, material ×1 |
| `paraChoqueTras` | extrusao ×1, parte ×1, material ×1 |
| `placaFrente` | extrusao ×1, parte ×1, material ×1 |
| `placaTras` | extrusao ×1, parte ×1, material ×1 |
| `grade` | cubo ×1, parte ×1, material ×1 |
| `farolDir` | extrusao ×1, parte ×1, material ×1 |
| `lanternaDir` | cubo ×1, parte ×1, material ×1 |
| `retrovisorDir` | cubo ×1, parte ×1, material ×1 |
| `farolEsq` | extrusao ×1, parte ×1, material ×1 |
| `lanternaEsq` | cubo ×1, parte ×1, material ×1 |
| `retrovisorEsq` | cubo ×1, parte ×1, material ×1 |
| `paraLamaFrenteDir` | extrusao ×1, parte ×1, material ×1 |
| `paraLamaTrasDir` | extrusao ×1, parte ×1, material ×1 |
| `paraLamaFrenteEsq` | extrusao ×1, parte ×1, material ×1 |
| `paraLamaTrasEsq` | extrusao ×1, parte ×1, material ×1 |
| `caixaRodaFrente` | extrusao ×1, parte ×1, material ×1 |
| `caixaRodaTras` | extrusao ×1, parte ×1, material ×1 |
| `rodaFrenteDir` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `aroFrenteDir` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `rodaTrasDir` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `aroTrasDir` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `rodaFrenteEsq` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `aroFrenteEsq` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `rodaTrasEsq` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `aroTrasEsq` | lathe ×1, parte ×1, material ×1, liso ×1 |

### Rodadas

Nenhuma rodada registrada.

### Escolhas de técnica, à mão

<!-- dossie:a-mao:peca:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- polígono dos arcos arredondado a 1e-6 mm: o arco centrado em y 530 coincide com o nível da soleira, e o ruído de ponto flutuante os separava (`referencias/alvo.md`)
- faces para fora: em `rodaFrenteEsq`, `rodaTrasEsq`, `aroFrenteEsq` e `aroTrasEsq`, o perfil do `lathe` do lado esquerdo era o do direito espelhado no eixo sem inverter a ordem dos pontos, e o corpo saía com as faces para dentro; o conserto de 2026-12-22 inverte a ordem junto com o espelho, com a mesma superfície, só o sentido das faces trocado (comparação da malha antes e depois e `guarda:acervo`, 2026-12-22)
<!-- dossie:a-mao:peca:fim -->

### Dívida conhecida, à mão

<!-- dossie:a-mao:peca.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- arco da roda 45 mm maior que o da fonte, farol sem a volta na lateral e retrovisor sem a face clara: diferenças listadas em `referencias/alvo.md`; a pessoa aprovou por imagem os 27 veículos do lote em 2026-10-20 (`docs/modelar/decisoes/PLANOS-ENCERRADOS.md`, plano dos veículos de referência livre); não se sabe se cada diferença desta lista foi mostrada a ela uma a uma
<!-- dossie:a-mao:peca.divida:fim -->
