# Dossiê: picape-compacta

Gerado por `npm run dossie -- picape-compacta` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- picape-compacta --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

Sem `ALINHAMENTO.md` na pasta: o aceite da pessoa ao alinhamento não está gravado.

## Planos que cobrem a pasta

Nenhum plano na árvore cobre a pasta deste objeto.

## O alvo

- Objeto: picape de brinquedo de 5206 mm de comprimento com as placas, 2648 mm de largura com os espelhos e 2294 mm de altura, de carroceria verde, cabine curta afunilada, caçamba aberta atrás, chassi cinza, para-lamas e rodas grandes
- Escala: comprimento total da picape, de z -2603 a 2603, com as placas, 5206 mm
- Referências: `referencias/fonte-vistas.png`, `referencias/fonte-partes.json`, `referencias/alvo.md`
- Partes do plano:
  - `carroceria`: bloco verde de 1942 mm de largura, de y 882 a 1412, da traseira da cabine em z -397 ao nariz em z 2427, com o capô em rampa de y 1236 a 1412, o arco da roda da frente e os cantos do nariz recuados para os faróis. Técnica declarada: interseção do perfil lateral com o arco no perfil, da seção frontal e da planta com os recuos dos cantos
  - `baseCacambaFrente`: bloco verde sob o assoalho da caçamba, de y 882 a 1059, entre a carroceria em z -397 e o arco da roda de trás. Técnica declarada: interseção do perfil lateral com o arco da roda de trás, da seção frontal e da planta chanfrada
  - `baseCacambaTras`: bloco verde sob o assoalho da caçamba, de y 882 a 1059, do arco da roda de trás à traseira em z -2515, com os cantos chanfrados. Técnica declarada: interseção do perfil lateral com o arco da roda de trás, da seção frontal e da planta chanfrada
  - `assoalho`: placa cinza de 1588 por 16 mm, de y 1059 a 1075, entre as paredes, de z -397 a -2339. Técnica declarada: cubo assentado na base da caçamba
  - `paredeCacambaDir`: parede verde direita da caçamba, de 177 mm de espessura, de x 794 a 971, de y 1059 a 1412, de z -397 a -2339. Técnica declarada: cubo assentado na base da caçamba
  - `paredeCacambaEsq`: parede verde esquerda da caçamba, de 177 mm de espessura, de x -971 a -794, de y 1059 a 1412, de z -397 a -2339. Técnica declarada: cubo assentado na base da caçamba
  - `tampaTraseira`: parede verde de trás da caçamba, de 176 mm de espessura, de z -2515 a -2339, de y 1059 a 1412, com os cantos chanfrados e entalhados para as lanternas. Técnica declarada: interseção do retângulo lateral, da seção frontal entalhada e da planta chanfrada
  - `lanternaDir`: lanterna vermelha do canto direito da tampa, de x 485 a 971, de y 1059 a 1236, com a traseira, o chanfro e a lateral. Técnica declarada: extrusao com eixo y da planta do canto
  - `lanternaEsq`: lanterna vermelha do canto esquerdo da tampa, de x -971 a -485, de y 1059 a 1236, com a traseira, o chanfro e a lateral. Técnica declarada: extrusao com eixo y da planta do canto
  - `farolDir`: farol amarelo do canto direito do nariz, de x 728 a 971, de z 2339 a 2427, de y 882 à rampa do capô. Técnica declarada: extrusao com eixo x do perfil lateral do canto
  - `farolEsq`: farol amarelo do canto esquerdo do nariz, de x -971 a -728, de z 2339 a 2427, de y 882 à rampa do capô. Técnica declarada: extrusao com eixo x do perfil lateral do canto
  - `grade`: placa escura de 968 por 177 mm, de y 882 a 1059, entre os faróis, saindo 10 mm do nariz. Técnica declarada: cubo encostado no nariz
  - `cabine`: cabine verde de y 1412 a 2294, com a frente inclinada do pé do para-brisa em z 1368 ao teto em z 662, o teto plano até z -44, a traseira inclinada até z -397 e a largura afunilando de 1942 na base a 1588 no teto. Técnica declarada: interseção do perfil lateral com a seção frontal trapezoidal
  - `parabrisa`: placa de vidro azul clara de 20 mm sobre a face inclinada da frente da cabine, de y 1412 a 2157, de 1584 mm de largura embaixo e 1286 em cima. Técnica declarada: interseção da faixa lateral paralela à face com o trapézio frontal
  - `vidroTraseiro`: placa de vidro azul clara de 20 mm sobre a face inclinada de trás da cabine, de y 1576 a 2131, de 1516 mm de largura embaixo e 1296 em cima. Técnica declarada: interseção da faixa lateral paralela à face com o trapézio frontal
  - `vidroLateralDir`: janela em placa de vidro de 12 mm sobre a lateral inclinada direita da cabine, de z 150 a 967 na base, com a frente inclinada até z 576 em y 2121. Técnica declarada: interseção do trapézio lateral com a casca frontal inclinada
  - `vidroLateralEsq`: janela em placa de vidro de 12 mm sobre a lateral inclinada esquerda da cabine, de z 150 a 967 na base, com a frente inclinada até z 576 em y 2121. Técnica declarada: interseção do trapézio lateral com a casca frontal inclinada
  - `retrovisorDir`: caixa verde de 353 por 176 por 177 mm, da lateral da carroceria a x 1324, de y 1236 a 1412, de z 967 a 1144. Técnica declarada: cubo encostado na lateral da carroceria
  - `retrovisorEsq`: caixa verde de 353 por 176 por 177 mm, da lateral da carroceria a x -1324, de y 1236 a 1412, de z 967 a 1144. Técnica declarada: cubo encostado na lateral da carroceria
  - `chassiFrente`: trecho do chassi cinza escuro à frente do arco dianteiro, de y 353 a 882, de 2294 mm de largura, até z 2339. Técnica declarada: extrusao com eixo x do perfil lateral com o arco
  - `chassiCentro`: trecho do chassi cinza escuro entre os arcos, de y 353 a 882, de 2294 mm de largura. Técnica declarada: extrusao com eixo x do perfil lateral com os dois arcos
  - `chassiTras`: trecho do chassi cinza escuro atrás do arco traseiro, de y 353 a 882, de 2294 mm de largura, até z -2339. Técnica declarada: extrusao com eixo x do perfil lateral com o arco
  - `paraChoqueFrente`: caixa cinza de 2294 mm de largura, de y 353 a 706 e z 2339 a 2515, com as quinas da planta fechadas até 971 de meia largura. Técnica declarada: extrusao com eixo y da planta de quinas fechadas, encostada na face da frente do chassi
  - `paraChoqueTras`: caixa cinza de 2294 mm de largura, de y 353 a 706 e z -2515 a -2339, com as quinas da planta fechadas até 971 de meia largura. Técnica declarada: extrusao com eixo y da planta de quinas fechadas, encostada na face de trás do chassi
  - `placaFrente`: placa clara de 618 por 309 por 88 mm, de ponta octogonal, de y 265 a 574, saindo do para-choque até z 2603. Técnica declarada: extrusao com eixo z do octógono, encostada no para-choque
  - `placaTras`: placa clara de 618 por 309 por 88 mm, de ponta octogonal, de y 265 a 574, saindo do para-choque de trás até z -2603. Técnica declarada: extrusao com eixo z do octógono, encostada no para-choque
  - `paraLamaFrenteDir`: anel de para-lama de 177 mm de espessura sobre a roda da frente à direita, de 590 a 688 mm de raio, sobre o chassi, de x 971 a 1147. Técnica declarada: extrusao com eixo x de um anel em arco, cortado na face de cima do chassi
  - `paraLamaFrenteEsq`: anel de para-lama de 177 mm de espessura sobre a roda da frente à esquerda, de 590 a 688 mm de raio, sobre o chassi, de x 971 a 1147. Técnica declarada: extrusao com eixo x de um anel em arco, cortado na face de cima do chassi
  - `paraLamaTrasDir`: anel de para-lama de 177 mm de espessura sobre a roda de trás à direita, de 590 a 688 mm de raio, sobre o chassi, de x 971 a 1147. Técnica declarada: extrusao com eixo x de um anel em arco, cortado na face de cima do chassi
  - `paraLamaTrasEsq`: anel de para-lama de 177 mm de espessura sobre a roda de trás à esquerda, de 590 a 688 mm de raio, sobre o chassi, de x 971 a 1147. Técnica declarada: extrusao com eixo x de um anel em arco, cortado na face de cima do chassi
  - `caixaRodaFrente`: caixa escura do arco dianteiro, de 882 mm de largura entre as faces de dentro dos pneus, com 590 mm de raio, fechada em y 353. Técnica declarada: extrusao com eixo x do próprio arco do perfil, fechado na base
  - `caixaRodaTras`: caixa escura do arco traseiro, de 882 mm de largura entre as faces de dentro dos pneus, com 590 mm de raio, de y 353 ao assoalho em y 1059. Técnica declarada: extrusao com eixo x do arco do perfil, fechado na base e no assoalho
  - `rodaFrenteDir`: pneu escuro de 1059 mm de diâmetro e 618 mm de largura com chanfro e furo de 640 mm para o cubo, centro em y 529,5 e z 1562, à direita. Técnica declarada: lathe em torno de x, com o chanfro e o furo no perfil
  - `rodaFrenteEsq`: pneu escuro de 1059 mm de diâmetro e 618 mm de largura com chanfro e furo de 640 mm para o cubo, centro em y 529,5 e z 1562, à esquerda. Técnica declarada: lathe em torno de x, com o chanfro e o furo no perfil
  - `rodaTrasDir`: pneu escuro de 1059 mm de diâmetro e 618 mm de largura com chanfro e furo de 640 mm para o cubo, centro em y 529,5 e z -1297, à direita. Técnica declarada: lathe em torno de x, com o chanfro e o furo no perfil
  - `rodaTrasEsq`: pneu escuro de 1059 mm de diâmetro e 618 mm de largura com chanfro e furo de 640 mm para o cubo, centro em y 529,5 e z -1297, à esquerda. Técnica declarada: lathe em torno de x, com o chanfro e o furo no perfil
  - `cuboFrenteDir`: cubo cinza azulado de 640 mm de diâmetro e 88 mm de profundidade, embutido na face de fora do pneu da frente à direita, com recesso cônico no centro. Técnica declarada: lathe em torno de x, com o recesso no perfil
  - `cuboFrenteEsq`: cubo cinza azulado de 640 mm de diâmetro e 88 mm de profundidade, embutido na face de fora do pneu da frente à esquerda, com recesso cônico no centro. Técnica declarada: lathe em torno de x, com o recesso no perfil
  - `cuboTrasDir`: cubo cinza azulado de 640 mm de diâmetro e 88 mm de profundidade, embutido na face de fora do pneu de trás à direita, com recesso cônico no centro. Técnica declarada: lathe em torno de x, com o recesso no perfil
  - `cuboTrasEsq`: cubo cinza azulado de 640 mm de diâmetro e 88 mm de profundidade, embutido na face de fora do pneu de trás à esquerda, com recesso cônico no centro. Técnica declarada: lathe em torno de x, com o recesso no perfil
- Critérios de reprovação:
  - a caixa total não fica em x -1324 a 1324, y 0 a 2294 e z -2603 a 2603, ou alguma roda não toca o chão
  - um lado da picape difere do outro em medida ou posição de peça simétrica
  - a cabine tem largura constante, e não afunila de 1942 mm na base a 1588 mm no teto, ou não é curta, só sobre a frente da caçamba
  - a caçamba é uma laje maciça ou tem paredes altas soltas: ela deve ter assoalho a y 1059 e paredes de 177 mm que saem da borda em y 1412, com a tampa traseira de 176 mm
  - as rodas ficam escondidas, sem arco recortado no perfil, sem caixa de roda e sem anel de para-lama saliente em volta do pneu
  - os faróis não ficam nos cantos do nariz e as lanternas nos cantos da tampa, ou o chassi cinza não é mais largo que a carroceria
  - a silhueta lateral, frontal ou de cima difere da referência, vista na folha comparativa, em mais de dois por cento do comprimento

### Operações

Passos da receita: 150. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `carroceria` | extrusao ×3, intersectar ×1, parte ×1, material ×1 |
| `baseCacambaFrente` | extrusao ×3, intersectar ×1, parte ×1, material ×1 |
| `baseCacambaTras` | extrusao ×3, intersectar ×1, parte ×1, material ×1 |
| `assoalho` | cubo ×1, parte ×1, material ×1 |
| `paredeCacambaDir` | cubo ×1, parte ×1, material ×1 |
| `paredeCacambaEsq` | cubo ×1, parte ×1, material ×1 |
| `tampaTraseira` | extrusao ×3, intersectar ×1, parte ×1, material ×1 |
| `lanternaDir` | extrusao ×1, parte ×1, material ×1 |
| `lanternaEsq` | extrusao ×1, parte ×1, material ×1 |
| `farolDir` | extrusao ×1, parte ×1, material ×1 |
| `farolEsq` | extrusao ×1, parte ×1, material ×1 |
| `grade` | cubo ×1, parte ×1, material ×1 |
| `cabine` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `parabrisa` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `vidroTraseiro` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `vidroLateralDir` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `vidroLateralEsq` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `retrovisorDir` | cubo ×1, parte ×1, material ×1 |
| `retrovisorEsq` | cubo ×1, parte ×1, material ×1 |
| `chassiFrente` | extrusao ×1, parte ×1, material ×1 |
| `chassiCentro` | extrusao ×1, parte ×1, material ×1 |
| `chassiTras` | extrusao ×1, parte ×1, material ×1 |
| `paraChoqueFrente` | extrusao ×1, parte ×1, material ×1 |
| `paraChoqueTras` | extrusao ×1, parte ×1, material ×1 |
| `placaFrente` | extrusao ×1, parte ×1, material ×1 |
| `placaTras` | extrusao ×1, parte ×1, material ×1 |
| `paraLamaFrenteDir` | extrusao ×1, parte ×1, material ×1 |
| `paraLamaTrasDir` | extrusao ×1, parte ×1, material ×1 |
| `paraLamaFrenteEsq` | extrusao ×1, parte ×1, material ×1 |
| `paraLamaTrasEsq` | extrusao ×1, parte ×1, material ×1 |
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

- assoalho da caçamba 16 mm acima do da fonte: o topo do pneu toca y 1059 e o assoalho não pode atravessá-lo (`referencias/alvo.md`)
- faces para fora: em `cuboFrenteEsq` e `cuboTrasEsq`, o perfil do `lathe` do lado esquerdo era o do direito espelhado no eixo sem inverter a ordem dos pontos, e o corpo saía com as faces para dentro; o conserto de 2026-12-22 inverte a ordem junto com o espelho, com a mesma superfície, só o sentido das faces trocado (comparação da malha antes e depois e `guarda:acervo`, 2026-12-22)
<!-- dossie:a-mao:peca:fim -->

### Dívida conhecida, à mão

<!-- dossie:a-mao:peca.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- uma fatia da silhueta fora de 104 mm na traseira (máxima de 161 mm), sem as duas cunhas cinza sob a tampa e o nariz e com o recesso do cubo estimado: diferenças para a fonte listadas em `referencias/alvo.md`; a pessoa aprovou por imagem os 27 veículos do lote em 2026-10-20 (`docs/modelar/decisoes/PLANOS-ENCERRADOS.md`, plano dos veículos de referência livre); não se sabe se cada diferença desta lista foi mostrada a ela uma a uma
<!-- dossie:a-mao:peca.divida:fim -->
