# Dossiê: caminhao-entrega

Gerado por `npm run dossie -- caminhao-entrega` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- caminhao-entrega --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

Sem `ALINHAMENTO.md` na pasta: o aceite da pessoa ao alinhamento não está gravado.

## Planos que cobrem a pasta

Nenhum plano na árvore cobre a pasta deste objeto.

## O alvo

- Objeto: caminhão de entrega de 5736 mm de comprimento, 2648 mm de largura com os espelhos e 2912 mm de altura, de cabine lavanda curta na frente, baú verde alto e mais largo atrás, chassi cinza e rodas grandes
- Escala: comprimento total do caminhão, de z -2868 a 2868, com as placas, 5736 mm
- Referências: `referencias/fonte-vistas.png`, `referencias/fonte-partes.json`, `referencias/alvo.md`
- Partes do plano:
  - `chassiMeio`: trilho cinza escuro de 2294 mm de largura, de y 353 a 530, só entre os vãos das rodas, de z -487 a 1282. Técnica declarada: cubo sob o fundo do baú e a saia da cabine
  - `paraChoqueFrente`: barra cinza de 2294 mm de largura, de y 353 a 706 e z 2372 a 2780, com as quinas da planta fechadas até 971 de meia largura. Técnica declarada: extrusao com eixo y da planta de quinas fechadas, sob a saia da cabine
  - `paraChoqueTras`: barra cinza de 2294 mm de largura, de y 530 a 706 e z -2780 a -1722, com as quinas da planta fechadas até 971 de meia largura. Técnica declarada: extrusao com eixo y da planta de quinas fechadas, sob o degrau de trás do baú
  - `placaFrente`: placa clara octogonal de 618 mm de largura e 309 de altura, de y 265 a 574, saindo do para-choque da frente até z 2868. Técnica declarada: extrusao com eixo z de um octógono de cantos chanfrados
  - `placaTras`: placa clara octogonal de 618 mm de largura e 309 de altura, de y 441 a 750, saindo do para-choque de trás até z -2868. Técnica declarada: extrusao com eixo z de um octógono de cantos chanfrados
  - `saiaCabineTras`: bloco escuro de 1942 mm de largura, de y 530 a 882, entre a face da frente do baú e a roda da frente. Técnica declarada: cubo encostado na face da frente do baú
  - `saiaCabineFrente`: bloco escuro de 1942 mm de largura, de y 706 a 882, entre a roda da frente e o nariz em z 2692, com a quina de baixo chanfrada. Técnica declarada: interseção do perfil lateral com a seção frontal trapezoidal
  - `capo`: capô lavanda de 1942 mm de largura, de y 882 ao topo, com nariz até z 2692 e chanfro em y 1236, capô quase plano até y 1412 e arco da roda da frente no perfil. Técnica declarada: extrusao com eixo x de perfil lateral com arco de 545 mm recortado
  - `caixaRodaFrente`: vão escuro da roda da frente, de 1060 mm de largura entre as faces de dentro dos pneus, com o contorno do arco do capô. Técnica declarada: extrusao com eixo x do contorno do arco, sem booleana
  - `caixaRodaTras`: vão escuro da roda de trás, de 1060 mm de largura entre as faces de dentro dos pneus, com o contorno do arco de 690 mm do baú. Técnica declarada: extrusao com eixo x de um meio círculo
  - `cabine`: cabine lavanda de y 1412 a 2294, de 1942 mm de meia largura embaixo e 1588 mm em cima, com frente inclinada até z 1635. Técnica declarada: interseção do perfil lateral com a seção frontal que afunila
  - `tetoCabine`: bloco claro de 1236 mm de largura sobre o teto da cabine, de z 833 a 1456 e y 2294 a 2471, com a frente chanfrada. Técnica declarada: extrusao com eixo x do perfil lateral com chanfro
  - `parabrisa`: placa azul clara de 12 mm sobre a face inclinada da cabine, em trapézio de 1582 mm embaixo e 1296 em cima. Técnica declarada: interseção de uma lâmina do perfil lateral com um trapézio frontal
  - `vidroCabineDir`: placa azul clara de 12 mm sobre a lateral inclinada direita da cabine, recortada em torno do retrovisor. Técnica declarada: interseção de uma tira da seção frontal com o contorno lateral do vidro
  - `vidroCabineEsq`: placa azul clara de 12 mm sobre a lateral inclinada esquerda da cabine, recortada em torno do retrovisor. Técnica declarada: interseção de uma tira da seção frontal com o contorno lateral do vidro
  - `retrovisorDir`: retrovisor claro direito, da lateral da cabine a x 1324, de y 1236 a 1588, de z 1408 a 1585. Técnica declarada: extrusao com eixo z de um pentágono
  - `retrovisorEsq`: retrovisor claro esquerdo, da lateral da cabine a x -1324, de y 1236 a 1588, de z 1408 a 1585. Técnica declarada: extrusao com eixo z de um pentágono
  - `bauCorpo`: baú verde de 2294 mm de largura, de y 530 a 2824, de z -2603 a 833, com o arco da roda de trás de 690 mm, degrau de trás em y 706 e cantos de cima chanfrados 88 mm. Técnica declarada: interseção do perfil lateral com arco e da seção frontal de cantos chanfrados
  - `escotilha`: escotilha verde no teto do baú, tronco de pirâmide de y 2824 a 2912, de 706 por 706 mm na base e 636 por 635 em cima, de z -1815 a -1109. Técnica declarada: interseção de um trapézio em z com um trapézio em x
  - `quadroTras`: quadro verde da traseira, de z -2780 a -2603, com dois pilares de 176 mm e a viga de y 2646 ao teto em volta do vão da porta. Técnica declarada: extrusao com eixo z de um contorno em arco com os cantos de cima chanfrados
  - `soleiraTras`: soleira verde de 1588 mm de largura, de y 706 a 882 e z -2780 a -2603, sob o vão da porta. Técnica declarada: cubo sobre o para-choque de trás
  - `luzTrasDir`: lanterna vermelha direita, de x 794 a 1147, de y 706 a 882 e z -2780 a -2603. Técnica declarada: cubo ao lado da soleira
  - `luzTrasEsq`: lanterna vermelha esquerda, de x -1147 a -794, de y 706 a 882 e z -2780 a -2603. Técnica declarada: cubo ao lado da soleira
  - `portaTras`: porta de enrolar escura de 1942 mm de largura, de y 882 a 2646, em quatro dentes de serra que saem até z -2734, recuada no vão do quadro. Técnica declarada: extrusao com eixo x de um perfil lateral em dentes de serra
  - `paraLamaFrenteDir`: meia coroa escura de 545 a 690 mm de raio em volta da roda da frente à direita, de x 971 a 1147. Técnica declarada: extrusao com eixo x de uma meia coroa de 24 lados por volta
  - `paraLamaFrenteEsq`: meia coroa escura de 545 a 690 mm de raio em volta da roda da frente à esquerda, de x 971 a 1147. Técnica declarada: extrusao com eixo x de uma meia coroa de 24 lados por volta
  - `paraLamaTrasDir`: meia coroa escura de 545 a 690 mm de raio em volta da roda de trás à direita, de x 971 a 1147. Técnica declarada: extrusao com eixo x de uma meia coroa de 24 lados por volta
  - `paraLamaTrasEsq`: meia coroa escura de 545 a 690 mm de raio em volta da roda de trás à esquerda, de x 971 a 1147. Técnica declarada: extrusao com eixo x de uma meia coroa de 24 lados por volta
  - `farolDir`: placa amarela direita de 12 mm sobre a face da frente e o chanfro do nariz, de x 485 a 971 e y 1059 a 1280. Técnica declarada: extrusao com eixo x de um contorno em L
  - `farolEsq`: placa amarela esquerda de 12 mm sobre a face da frente e o chanfro do nariz, de x -971 a -485 e y 1059 a 1280. Técnica declarada: extrusao com eixo x de um contorno em L
  - `rodaFrenteDir`: pneu escuro de 1060 mm de diâmetro e 529 mm de largura, com chanfro e furo de 544 mm para o cubo, centro em y 530 e z 1827, à direita. Técnica declarada: lathe em torno de x, com o chanfro e o furo no perfil
  - `rodaFrenteEsq`: pneu escuro de 1060 mm de diâmetro e 529 mm de largura, com chanfro e furo de 544 mm para o cubo, centro em y 530 e z 1827, à esquerda. Técnica declarada: lathe em torno de x, com o chanfro e o furo no perfil
  - `rodaTrasDir`: pneu escuro de 1060 mm de diâmetro e 529 mm de largura, com chanfro e furo de 544 mm para o cubo, centro em y 530 e z -1032, à direita. Técnica declarada: lathe em torno de x, com o chanfro e o furo no perfil
  - `rodaTrasEsq`: pneu escuro de 1060 mm de diâmetro e 529 mm de largura, com chanfro e furo de 544 mm para o cubo, centro em y 530 e z -1032, à esquerda. Técnica declarada: lathe em torno de x, com o chanfro e o furo no perfil
  - `cuboFrenteDir`: cubo cinza azulado de 544 mm de diâmetro e 176 mm de profundidade, embutido na face de fora do pneu da frente à direita, com recesso e pino no centro. Técnica declarada: lathe em torno de x, com o recesso e o pino no perfil
  - `cuboFrenteEsq`: cubo cinza azulado de 544 mm de diâmetro e 176 mm de profundidade, embutido na face de fora do pneu da frente à esquerda, com recesso e pino no centro. Técnica declarada: lathe em torno de x, com o recesso e o pino no perfil
  - `cuboTrasDir`: cubo cinza azulado de 544 mm de diâmetro e 176 mm de profundidade, embutido na face de fora do pneu de trás à direita, com recesso e pino no centro. Técnica declarada: lathe em torno de x, com o recesso e o pino no perfil
  - `cuboTrasEsq`: cubo cinza azulado de 544 mm de diâmetro e 176 mm de profundidade, embutido na face de fora do pneu de trás à esquerda, com recesso e pino no centro. Técnica declarada: lathe em torno de x, com o recesso e o pino no perfil
- Critérios de reprovação:
  - a caixa total não fica em x -1324 a 1324, y 0 a 2912 e z -2868 a 2868, ou alguma roda não toca o chão
  - um lado do caminhão difere do outro em medida ou posição de peça simétrica
  - cabine e baú saem de um perfil só: o baú deve ser uma caixa mais larga (2294 mm) e mais alta que a cabine, com o degrau visível sobre ela e encostada na traseira dela
  - a cabine não afunila para o teto, ou o para-brisa e os vidros não são placas azul claras encostadas na cabine
  - o baú não tem a escotilha no teto, os cantos de cima chanfrados, a porta de enrolar recuada atrás e as lanternas vermelhas nos cantos de baixo
  - o chassi cinza não é mais largo que a cabine, ou falta o para-choque com a placa clara na frente e atrás
  - uma roda não tem pneu escuro com cubo cinza azulado, ou não aparece no arco recortado com a caixa de roda escura atrás e o para-lama em volta
  - a silhueta lateral, frontal ou de cima difere da referência, vista na folha comparativa, em mais de dois por cento do comprimento

### Operações

Passos da receita: 136. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `chassiMeio` | cubo ×1, parte ×1, material ×1 |
| `paraChoqueFrente` | extrusao ×1, parte ×1, material ×1 |
| `paraChoqueTras` | extrusao ×1, parte ×1, material ×1 |
| `placaFrente` | extrusao ×1, parte ×1, material ×1 |
| `placaTras` | extrusao ×1, parte ×1, material ×1 |
| `saiaCabineTras` | cubo ×1, parte ×1, material ×1 |
| `saiaCabineFrente` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `capo` | extrusao ×1, parte ×1, material ×1 |
| `caixaRodaFrente` | extrusao ×1, parte ×1, material ×1 |
| `caixaRodaTras` | extrusao ×1, parte ×1, material ×1 |
| `cabine` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `tetoCabine` | extrusao ×1, parte ×1, material ×1 |
| `parabrisa` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `vidroCabineDir` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `vidroCabineEsq` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `retrovisorDir` | extrusao ×1, parte ×1, material ×1 |
| `retrovisorEsq` | extrusao ×1, parte ×1, material ×1 |
| `bauCorpo` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `escotilha` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `quadroTras` | extrusao ×1, parte ×1, material ×1 |
| `soleiraTras` | cubo ×1, parte ×1, material ×1 |
| `luzTrasDir` | cubo ×1, parte ×1, material ×1 |
| `luzTrasEsq` | cubo ×1, parte ×1, material ×1 |
| `portaTras` | extrusao ×1, parte ×1, material ×1 |
| `paraLamaFrenteDir` | extrusao ×1, parte ×1, material ×1 |
| `paraLamaTrasDir` | extrusao ×1, parte ×1, material ×1 |
| `paraLamaFrenteEsq` | extrusao ×1, parte ×1, material ×1 |
| `paraLamaTrasEsq` | extrusao ×1, parte ×1, material ×1 |
| `farolDir` | extrusao ×1, parte ×1, material ×1 |
| `farolEsq` | extrusao ×1, parte ×1, material ×1 |
| `rodaFrenteDir` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `cuboFrenteDir` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `rodaTrasDir` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `cuboTrasDir` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `rodaFrenteEsq` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `cuboFrenteEsq` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `rodaTrasEsq` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `cuboTrasEsq` | lathe ×1, parte ×1, material ×1, liso ×1 |

### Rodadas

Nenhuma rodada registrada.

### Escolhas de técnica, à mão

<!-- dossie:a-mao:peca:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- volumes por interseção de prismas, sem booleana de subtração: as faces onde duas partes se encontram saem do mesmo plano de corte (cabeçalho da receita; silhueta com média de 1 mm em z, `referencias/alvo.md`)
- faces para fora: em `cuboFrenteEsq` e `cuboTrasEsq`, o perfil do `lathe` do lado esquerdo era o do direito espelhado no eixo sem inverter a ordem dos pontos, e o corpo saía com as faces para dentro; o conserto de 2026-12-22 inverte a ordem junto com o espelho, com a mesma superfície, só o sentido das faces trocado (comparação da malha antes e depois e `guarda:acervo`, 2026-12-22)
<!-- dossie:a-mao:peca:fim -->

### Dívida conhecida, à mão

<!-- dossie:a-mao:peca.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- porta de trás sólida em dentes de serra e sem a alça, faróis em placa de 12 mm, folga de 15 mm entre o pneu e o para-lama e cores aproximadas: diferenças para a fonte listadas em `referencias/alvo.md`; a pessoa aprovou por imagem os 27 veículos do lote em 2026-10-20 (`docs/modelar/decisoes/PLANOS-ENCERRADOS.md`, plano dos veículos de referência livre); não se sabe se cada diferença desta lista foi mostrada a ela uma a uma
<!-- dossie:a-mao:peca.divida:fim -->
