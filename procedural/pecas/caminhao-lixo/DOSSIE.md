# Dossiê: caminhao-lixo

Gerado por `npm run dossie -- caminhao-lixo` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- caminhao-lixo --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

Sem `ALINHAMENTO.md` na pasta: o aceite da pessoa ao alinhamento não está gravado.

## Planos que cobrem a pasta

Nenhum plano na árvore cobre a pasta deste objeto.

## O alvo

- Objeto: caminhão de lixo de brinquedo de 6088 mm de comprimento, 2648 mm de largura com espelhos e 2824 mm de altura, de cabine clara com teto verde, caçamba verde aberta com pedras, braços sobre a cabine e rodas grandes
- Escala: comprimento total do caminhão, de z -3045 a 3044, com as placas e a barra de levantamento, 6089 mm
- Referências: `referencias/fonte-vistas.png`, `referencias/fonte-partes.json`, `referencias/alvo.md`
- Partes do plano:
  - `chassiCentro`: trecho do chassi cinza escuro de y 353 a 529,5 entre os arcos das rodas, de 2294 mm de largura. Técnica declarada: extrusao com eixo x do perfil lateral com os dois arcos
  - `chassiTras`: trecho do chassi cinza escuro atrás do arco traseiro, de y 353 a 706, até z -2239, de 2294 mm de largura. Técnica declarada: extrusao com eixo x do perfil lateral com o arco
  - `paraChoqueFrente`: caixa cinza de 2294 mm de largura, de y 353 a 765 e z 2505 a 2956, com as quinas da frente cortadas. Técnica declarada: extrusao com eixo y da planta de quinas cortadas
  - `placaFrente`: placa clara de 618 por 265 por 88 mm, de y 309 a 574, saindo do para-choque da frente até z 3044. Técnica declarada: cubo encostado na face da frente do para-choque
  - `placaTras`: placa clara de 618 por 264 por 88 mm, de y 221 a 485, saindo da traseira do chassi até z -2327. Técnica declarada: cubo encostado na face de trás do chassi
  - `saiaCabine`: saia cinza de 2294 mm de largura, de y 529,5 a 1059, entre a caçamba em z 921 e o arco da roda dianteira. Técnica declarada: extrusao com eixo x do perfil lateral com a borda do arco
  - `saiaNariz`: saia cinza de 2294 mm de largura, de y 765 a 1059, do arco dianteiro ao nariz em z 2780, sobre o para-choque. Técnica declarada: extrusao com eixo x do perfil lateral com a borda do arco
  - `cabineBaixa`: corpo claro da cabine e do capô de 1942 mm de largura, de y 1059 a 1413, do nariz em z 2610 à caçamba em z 921, com o capô em rampa de y 1283 a 1413. Técnica declarada: interseção do perfil lateral com a seção frontal retangular
  - `cabineAlta`: cabine cinza de y 1413 a 2296, com a frente inclinada de z 2067 a 1719, vertical até y 1590 e afunilando de 1942 mm a 1600 mm no teto. Técnica declarada: interseção do perfil lateral com a seção frontal que afunila
  - `tetoCabine`: teto verde de 1600 mm de largura, de y 2296 a 2470, com a frente inclinada até z 1328. Técnica declarada: interseção do perfil lateral inclinado com a seção frontal retangular
  - `parabrisa`: placa de vidro azul clara de 20 mm sobre a frente inclinada da cabine, de y 1413 a 2150, de 1520 mm de largura embaixo e 1280 em cima. Técnica declarada: interseção da faixa lateral paralela à face com o trapézio frontal
  - `vidroLateralDir`: janela em placa de vidro de 12 mm sobre a lateral direita da cabine alta, de z 921 a 1880 na base, com a frente inclinada até z 1590 em y 2100. Técnica declarada: interseção do trapézio lateral com a casca frontal que acompanha a lateral da cabine
  - `vidroLateralEsq`: janela em placa de vidro de 12 mm sobre a lateral esquerda da cabine alta, de z 921 a 1880 na base, com a frente inclinada até z 1590 em y 2100. Técnica declarada: interseção do trapézio lateral com a casca frontal que acompanha a lateral da cabine
  - `farolDir`: farol amarelo do canto direito do nariz, de x 480 a 971, de z 2610 a 2780, de y 1059 a 1283 com a face de cima inclinada. Técnica declarada: extrusao com eixo x do perfil lateral do farol
  - `farolEsq`: farol amarelo do canto esquerdo do nariz, de x 480 a 971, de z 2610 a 2780, de y 1059 a 1283 com a face de cima inclinada. Técnica declarada: extrusao com eixo x do perfil lateral do farol
  - `grade`: grade escura de 960 mm de largura entre os faróis, com o mesmo perfil deles, de z 2610 a 2780. Técnica declarada: extrusao com eixo x do mesmo perfil lateral dos faróis, encostada neles
  - `retrovisorDir`: caixa cinza azulada de 353 por 173 por 179 mm, da lateral da cabine a x 1324, de y 1240 a 1413. Técnica declarada: cubo encostado na lateral da cabine
  - `retrovisorEsq`: caixa cinza azulada de 353 por 173 por 179 mm, da lateral da cabine a x -1324, de y 1240 a 1413. Técnica declarada: cubo encostado na lateral da cabine
  - `paredeCacambaDir`: parede direita da caçamba, verde, de 176 mm de espessura, com o topo plano em y 2824, o ombro, a rampa a 45 graus até a traseira em z -2692 e o arco de 688 mm da roda de trás. Técnica declarada: extrusao com eixo x do perfil da silhueta com o arco recortado
  - `paredeCacambaEsq`: parede esquerda da caçamba, verde, de 176 mm de espessura, com o topo plano em y 2824, o ombro, a rampa a 45 graus até a traseira em z -2692 e o arco de 688 mm da roda de trás. Técnica declarada: extrusao com eixo x do perfil da silhueta com o arco recortado
  - `miolo`: miolo verde da caçamba entre as paredes, de 1942 mm de largura, do fundo com o arco da roda de trás ao piso em y 2411, com o lábio traseiro em y 1593. Técnica declarada: extrusao com eixo x do perfil do fundo, do piso em rampa e do lábio
  - `piso`: piso cinza azulado de 60 mm sobre o miolo, plano em y 2471 e depois em rampa a 45 graus até z -2318, entre as paredes. Técnica declarada: extrusao com eixo x do perfil do piso, com os mesmos vértices da face de cima do miolo
  - `paredeFrenteCacamba`: parede verde da frente da caçamba, de 1942 por 2294 por 177 mm, de y 529,5 a 2824, de z 744 a 921, atrás da cabine. Técnica declarada: cubo encostado na frente do miolo e nas paredes laterais
  - `pedraA`: pedra de lixo cinza azulada, prisma de seis lados de 660 mm, de y 2471 a 2824, sobre o piso. Técnica declarada: extrusao com eixo y de um hexágono, assentada no piso
  - `pedraB`: pedra de lixo cinza azulada, prisma de seis lados de 550 mm, de y 2471 a 2700, sobre o piso. Técnica declarada: extrusao com eixo y de um hexágono, assentada no piso
  - `pedraD`: pedra de lixo cinza azulada, prisma de seis lados de 366 mm, de y 2471 a 2650, sobre o piso. Técnica declarada: extrusao com eixo y de um hexágono, assentada no piso
  - `pedraE`: pedra de lixo cinza azulada, prisma de seis lados de 518 mm, de y 2471 a 2824, sobre o piso. Técnica declarada: extrusao com eixo y de um hexágono, assentada no piso
  - `pedraF`: pedra de lixo cinza azulada, prisma de seis lados de 366 mm, de y 2471 a 2750, sobre o piso. Técnica declarada: extrusao com eixo y de um hexágono, assentada no piso
  - `pedraG`: pedra de lixo cinza azulada, prisma de seis lados de 274 mm, de y 2471 a 2620, sobre o piso. Técnica declarada: extrusao com eixo y de um hexágono, assentada no piso
  - `bracoDir`: barra cinza do braço direito, de 146 mm de espessura, de x 1266 a 1412, do cubo em z 529 sobe até y 2452, segue pela cabine e desce até a dobra em z 2163. Técnica declarada: extrusao com eixo x do perfil dobrado da barra
  - `pontaBracoDir`: ponta verde do braço direito, trecho descendente a 45 graus de z 2044 a 2787, de y 2133 a 1390. Técnica declarada: extrusao com eixo x do trecho final da barra, encostada na barra pela face da dobra
  - `cuboBracoDir`: disco cinza de 354 mm de diâmetro e 119 mm de espessura na parede direita da caçamba, em z 529 e y 850, onde nasce o braço. Técnica declarada: lathe em torno de x de um disco
  - `bracoEsq`: barra cinza do braço esquerdo, de 146 mm de espessura, de x -1412 a -1266, do cubo em z 529 sobe até y 2452, segue pela cabine e desce até a dobra em z 2163. Técnica declarada: extrusao com eixo x do perfil dobrado da barra
  - `pontaBracoEsq`: ponta verde do braço esquerdo, trecho descendente a 45 graus de z 2044 a 2787, de y 2133 a 1390. Técnica declarada: extrusao com eixo x do trecho final da barra, encostada na barra pela face da dobra
  - `cuboBracoEsq`: disco cinza de 354 mm de diâmetro e 119 mm de espessura na parede esquerda da caçamba, em z 529 e y 850, onde nasce o braço. Técnica declarada: lathe em torno de x de um disco
  - `travessaBraco`: travessa cinza de 2532 mm entre os dois braços, de seção inclinada de 84 por 168 mm, em z 2430 a 2609 e y 1509 a 1687, na frente do capô. Técnica declarada: extrusao com eixo x de um paralelogramo inclinado a 45 graus
  - `posteTrasDir`: poste cinza direito da barra de levantamento, de x 790 a 974, de y 529 a 1790, de z -2870 a -2692, colado na traseira da caçamba. Técnica declarada: cubo encostado na traseira da caçamba e assentado no pé
  - `peTrasDir`: pé claro direito da barra de levantamento, de x 617 a 974, de y 441 a 529, de z -3045 a -2692. Técnica declarada: cubo sob o poste
  - `posteTrasEsq`: poste cinza esquerdo da barra de levantamento, de x 790 a 974, de y 529 a 1790, de z -2870 a -2692, colado na traseira da caçamba. Técnica declarada: cubo encostado na traseira da caçamba e assentado no pé
  - `peTrasEsq`: pé claro esquerdo da barra de levantamento, de x 617 a 974, de y 441 a 529, de z -3045 a -2692. Técnica declarada: cubo sob o poste
  - `paraLamaFrenteDir`: faixa de para-lama de 176 mm de espessura sobre a roda da frente à direita, de 590 a 688 mm de raio, de x 971 a 1147, no plano da lateral. Técnica declarada: extrusao com eixo x de uma faixa em arco entre os raios 590 e 688
  - `paraLamaTrasDir`: faixa de para-lama de 176 mm de espessura sobre a roda de trás à direita, de 590 a 688 mm de raio, de x 971 a 1147, no plano da lateral. Técnica declarada: extrusao com eixo x de uma faixa em arco entre os raios 590 e 688
  - `paraLamaFrenteEsq`: faixa de para-lama de 176 mm de espessura sobre a roda da frente à esquerda, de 590 a 688 mm de raio, de x 971 a 1147, no plano da lateral. Técnica declarada: extrusao com eixo x de uma faixa em arco entre os raios 590 e 688
  - `paraLamaTrasEsq`: faixa de para-lama de 176 mm de espessura sobre a roda de trás à esquerda, de 590 a 688 mm de raio, de x 971 a 1147, no plano da lateral. Técnica declarada: extrusao com eixo x de uma faixa em arco entre os raios 590 e 688
  - `suporteAltoDir`: bloco cinza de cima do suporte direito da barra de levantamento, de x 1147 a 1235, de y 1413 a 1596, de z -2787 a -2537. Técnica declarada: cubo encostado na lateral da caçamba
  - `suporteBaixoDir`: bloco cinza de baixo do suporte direito da barra de levantamento, de x 1147 a 1235, de y 713 a 887, de z -2787 a -2537. Técnica declarada: cubo encostado na lateral da caçamba
  - `suporteAltoEsq`: bloco cinza de cima do suporte esquerdo da barra de levantamento, de x -1235 a -1147, de y 1413 a 1596, de z -2787 a -2537. Técnica declarada: cubo encostado na lateral da caçamba
  - `suporteBaixoEsq`: bloco cinza de baixo do suporte esquerdo da barra de levantamento, de x -1235 a -1147, de y 713 a 887, de z -2787 a -2537. Técnica declarada: cubo encostado na lateral da caçamba
  - `caixaRodaFrente`: caixa escura do arco dianteiro, de 1059 mm de largura entre as faces de dentro dos pneus, com 590 mm de raio, de y 353 a 1059. Técnica declarada: extrusao com eixo x do arco do perfil, fechado em y 353 e em y 1059
  - `caixaRodaTras`: caixa escura do arco traseiro, de 1059 mm de largura entre as faces de dentro dos pneus, com 590 mm de raio, fechada em y 353. Técnica declarada: extrusao com eixo x do próprio arco do perfil, fechado na base
  - `rodaFrenteDir`: pneu escuro de 1059 mm de diâmetro e 530 mm de largura com chanfro e furo de 500 mm para o cubo, centro em y 529,5 e z 1915, à direita. Técnica declarada: lathe em torno de x, com o chanfro e o furo no perfil
  - `cuboFrenteDir`: cubo cinza azulado de 500 mm de diâmetro e 88 mm de profundidade, embutido na face de fora do pneu da frente à direita, com recesso cônico no centro. Técnica declarada: lathe em torno de x, com o recesso no perfil
  - `rodaTrasDir`: pneu escuro de 1059 mm de diâmetro e 530 mm de largura com chanfro e furo de 500 mm para o cubo, centro em y 529,5 e z -944, à direita. Técnica declarada: lathe em torno de x, com o chanfro e o furo no perfil
  - `cuboTrasDir`: cubo cinza azulado de 500 mm de diâmetro e 88 mm de profundidade, embutido na face de fora do pneu de trás à direita, com recesso cônico no centro. Técnica declarada: lathe em torno de x, com o recesso no perfil
  - `rodaFrenteEsq`: pneu escuro de 1059 mm de diâmetro e 530 mm de largura com chanfro e furo de 500 mm para o cubo, centro em y 529,5 e z 1915, à esquerda. Técnica declarada: lathe em torno de x, com o chanfro e o furo no perfil
  - `cuboFrenteEsq`: cubo cinza azulado de 500 mm de diâmetro e 88 mm de profundidade, embutido na face de fora do pneu da frente à esquerda, com recesso cônico no centro. Técnica declarada: lathe em torno de x, com o recesso no perfil
  - `rodaTrasEsq`: pneu escuro de 1059 mm de diâmetro e 530 mm de largura com chanfro e furo de 500 mm para o cubo, centro em y 529,5 e z -944, à esquerda. Técnica declarada: lathe em torno de x, com o chanfro e o furo no perfil
  - `cuboTrasEsq`: cubo cinza azulado de 500 mm de diâmetro e 88 mm de profundidade, embutido na face de fora do pneu de trás à esquerda, com recesso cônico no centro. Técnica declarada: lathe em torno de x, com o recesso no perfil
- Critérios de reprovação:
  - a caixa total não fica em x -1412 a 1412, y 0 a 2824 e z -3045 a 3044, ou alguma roda não toca o chão
  - um lado do caminhão difere do outro em medida ou posição de peça simétrica
  - a cabine e a caçamba saem de um perfil só: a caçamba precisa ser mais larga (2294 contra 1942 mm) e subir de y 2470 a 2824 atrás da cabine
  - a caçamba é um bloco maciço fechado no topo: ela precisa de bordas de 176 mm, piso em y 2471 com rampa a 45 graus atrás e pedras sobre o piso
  - os braços não sobem pelos lados da caçamba, passam sobre a cabine e descem até a travessa na frente do capô
  - as rodas ficam escondidas, sem arco recortado no perfil, sem caixa de roda e sem anel de para-lama saliente em volta do pneu
  - a silhueta lateral, frontal ou de cima difere da referência, vista na folha comparativa, em mais de dois por cento do comprimento

### Operações

Passos da receita: 194. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `chassiCentro` | extrusao ×1, parte ×1, material ×1 |
| `chassiTras` | extrusao ×1, parte ×1, material ×1 |
| `paraChoqueFrente` | extrusao ×1, parte ×1, material ×1 |
| `placaFrente` | cubo ×1, parte ×1, material ×1 |
| `placaTras` | cubo ×1, parte ×1, material ×1 |
| `saiaCabine` | extrusao ×1, parte ×1, material ×1 |
| `saiaNariz` | extrusao ×1, parte ×1, material ×1 |
| `cabineBaixa` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `cabineAlta` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `tetoCabine` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `parabrisa` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `vidroLateralDir` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `vidroLateralEsq` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `farolDir` | extrusao ×1, parte ×1, material ×1 |
| `farolEsq` | extrusao ×1, parte ×1, material ×1 |
| `grade` | extrusao ×1, parte ×1, material ×1 |
| `retrovisorDir` | cubo ×1, parte ×1, material ×1 |
| `retrovisorEsq` | cubo ×1, parte ×1, material ×1 |
| `paredeCacambaDir` | extrusao ×1, parte ×1, material ×1 |
| `paredeCacambaEsq` | extrusao ×1, parte ×1, material ×1 |
| `miolo` | extrusao ×1, parte ×1, material ×1 |
| `piso` | extrusao ×1, parte ×1, material ×1 |
| `paredeFrenteCacamba` | cubo ×1, parte ×1, material ×1 |
| `pedraA` | extrusao ×1, parte ×1, material ×1 |
| `pedraB` | extrusao ×1, parte ×1, material ×1 |
| `pedraD` | extrusao ×1, parte ×1, material ×1 |
| `pedraE` | extrusao ×1, parte ×1, material ×1 |
| `pedraF` | extrusao ×1, parte ×1, material ×1 |
| `pedraG` | extrusao ×1, parte ×1, material ×1 |
| `bracoDir` | extrusao ×1, parte ×1, material ×1 |
| `pontaBracoDir` | extrusao ×1, parte ×1, material ×1 |
| `cuboBracoDir` | lathe ×1, parte ×1, material ×1 |
| `bracoEsq` | extrusao ×1, parte ×1, material ×1 |
| `pontaBracoEsq` | extrusao ×1, parte ×1, material ×1 |
| `cuboBracoEsq` | lathe ×1, parte ×1, material ×1 |
| `travessaBraco` | extrusao ×1, parte ×1, material ×1 |
| `posteTrasDir` | cubo ×1, parte ×1, material ×1 |
| `peTrasDir` | cubo ×1, parte ×1, material ×1 |
| `posteTrasEsq` | cubo ×1, parte ×1, material ×1 |
| `peTrasEsq` | cubo ×1, parte ×1, material ×1 |
| `paraLamaFrenteDir` | extrusao ×1, parte ×1, material ×1 |
| `paraLamaTrasDir` | extrusao ×1, parte ×1, material ×1 |
| `paraLamaFrenteEsq` | extrusao ×1, parte ×1, material ×1 |
| `paraLamaTrasEsq` | extrusao ×1, parte ×1, material ×1 |
| `suporteAltoDir` | cubo ×1, parte ×1, material ×1 |
| `suporteBaixoDir` | cubo ×1, parte ×1, material ×1 |
| `suporteAltoEsq` | cubo ×1, parte ×1, material ×1 |
| `suporteBaixoEsq` | cubo ×1, parte ×1, material ×1 |
| `caixaRodaFrente` | extrusao ×1, parte ×1, material ×1 |
| `caixaRodaTras` | extrusao ×1, parte ×1, material ×1 |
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

- arcos das rodas recortados no perfil lateral antes de extrudar: nenhuma booleana corta a peça (cabeçalho da receita; interseção sobre união de 0,981 a 0,993, `referencias/alvo.md`)
- `penetracaoMaxima` nos encaixes embutidos de propósito e retrovisores só na quina do vidro (commit `e9113e409`, 2026-11-14)
- faces para fora: em `cuboFrenteEsq` e `cuboTrasEsq`, o perfil do `lathe` do lado esquerdo era o do direito espelhado no eixo sem inverter a ordem dos pontos, e o corpo saía com as faces para dentro; o conserto de 2026-12-22 inverte a ordem junto com o espelho, com a mesma superfície, só o sentido das faces trocado (comparação da malha antes e depois e `guarda:acervo`, 2026-12-22)
<!-- dossie:a-mao:peca:fim -->

### Dívida conhecida, à mão

<!-- dossie:a-mao:peca.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- caçamba 66 mm mais larga entre y 1712 e 2180, sem os dois braços curtos da barra de levantamento, sem a barra diagonal das janelas e com o recesso do cubo estimado: diferenças para a fonte listadas em `referencias/alvo.md`; a pessoa aprovou por imagem os 27 veículos do lote em 2026-10-20 (`docs/modelar/decisoes/PLANOS-ENCERRADOS.md`, plano dos veículos de referência livre); não se sabe se cada diferença desta lista foi mostrada a ela uma a uma
<!-- dossie:a-mao:peca.divida:fim -->
