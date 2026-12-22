# Dossiê: carro-taxi

Gerado por `npm run dossie -- carro-taxi` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- carro-taxi --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

Sem `ALINHAMENTO.md` na pasta: o aceite da pessoa ao alinhamento não está gravado.

## Planos que cobrem a pasta

Nenhum plano na árvore cobre a pasta deste objeto.

## O alvo

- Objeto: táxi estilizado de 4854 mm de comprimento, 2648 mm de largura com os espelhos e 2648 mm de altura com o luminoso, de frente alta e vertical, chassi cinza mais largo que a carroceria, para-lamas em cápsula, cabine que afunila e rodas grandes
- Escala: comprimento total do táxi, de z -2427 a 2427, com as placas, 4854 mm
- Referências: `referencias/fonte-vistas.png`, `referencias/fonte-partes.json`, `referencias/alvo.md`
- Partes do plano:
  - `carroceria`: corpo amarelo de 1950 mm de largura, de y 880 a 1412, com nariz vertical em z 2260, capô plano, tampa de trás em rampa até y 1250 e os arcos das quatro rodas no perfil. Técnica declarada: extrusao com eixo x do perfil lateral, com os arcos recortados no perfil
  - `chassiFrente`: trecho do chassi cinza escuro à frente do arco dianteiro, de y 350 a 880, com soleira de 2294 mm de largura até y 520 e painel de 1950 acima. Técnica declarada: intersecao do perfil lateral extrudado em x com a seção frontal em degrau extrudada em z
  - `chassiCentro`: trecho do chassi cinza escuro entre os arcos, de y 350 a 880, com soleira de 2294 mm e painel de 1950. Técnica declarada: intersecao do perfil lateral extrudado em x com a seção frontal em degrau extrudada em z
  - `chassiTras`: trecho do chassi cinza escuro atrás do arco traseiro, de y 350 a 880, com soleira de 2294 mm e painel de 1950. Técnica declarada: intersecao do perfil lateral extrudado em x com a seção frontal em degrau extrudada em z
  - `cabine`: cabine amarela de y 1412 a 2295, com pilares inclinados, teto plano e a largura afunilando de 1950 na cintura a 1610 no teto. Técnica declarada: intersecao do perfil lateral extrudado em x com a seção frontal trapezoidal extrudada em z
  - `luminoso`: caixa clara sobre o teto, de y 2295 a 2648 e z -758 a 152, de 370 mm de largura na base e 200 no topo. Técnica declarada: intersecao do retângulo lateral extrudado em x com o trapézio frontal extrudado em z
  - `parabrisa`: placa de vidro azul clara de 20 mm sobre a face inclinada da frente da cabine, de y 1500 a 2140, mais estreita que a cabine. Técnica declarada: intersecao da faixa lateral paralela à face extrudada em x com o trapézio frontal extrudado em z
  - `vidroTraseiro`: placa de vidro azul clara de 20 mm sobre a face inclinada de trás da cabine, de y 1508 a 2173. Técnica declarada: intersecao da faixa lateral paralela à face extrudada em x com o trapézio frontal extrudado em z
  - `vidroLateralDir`: janela da frente em placa de vidro de 12 mm sobre a lateral inclinada direita da cabine, de z -33 a 950. Técnica declarada: intersecao do trapézio lateral extrudado em x com a casca frontal inclinada extrudada em z
  - `vidroLateralEsq`: janela da frente em placa de vidro de 12 mm sobre a lateral inclinada esquerda da cabine, de z -33 a 950. Técnica declarada: intersecao do trapézio lateral extrudado em x com a casca frontal inclinada extrudada em z
  - `paraChoqueFrente`: caixa cinza de 2294 por 355 por 116 mm, de y 350 a 705 e z 2260 a 2376, com as quinas da planta fechadas até 1002 de meia largura. Técnica declarada: extrusao com eixo y da planta de quinas fechadas, encostada na face da frente do chassi
  - `paraChoqueTras`: caixa cinza de 2294 por 355 por 37 mm, de y 350 a 705 e z -2376 a -2339, com as quinas da planta fechadas até 1002 de meia largura. Técnica declarada: extrusao com eixo y da planta de quinas fechadas, encostada na face de trás do chassi
  - `placaFrente`: placa clara de 620 por 306 por 51 mm, de y 264 a 570, saindo do para-choque até z 2427. Técnica declarada: cubo encostado na face da frente do para-choque
  - `placaTras`: placa clara de 620 por 306 por 88 mm, de y 264 a 570, saindo do para-choque de trás até z -2427. Técnica declarada: cubo encostado na face de trás do chassi
  - `grade`: placa cinza azulada de 986 por 354 mm, de y 880 a 1234, entre os faróis, saindo 20 mm do nariz. Técnica declarada: cubo encostado no nariz
  - `blocoFarolDir`: bloco amarelo de 476 por 354 por 50 mm, de x 493 a 969 e y 880 a 1234, saindo do nariz à direita. Técnica declarada: cubo encostado no nariz
  - `blocoFarolEsq`: bloco amarelo de 476 por 354 por 50 mm, de x -969 a -493 e y 880 a 1234, saindo do nariz à esquerda. Técnica declarada: cubo encostado no nariz
  - `farolDir`: faixa dourada de 476 por 178 por 50 mm, de y 1234 a 1412, sobre o bloco do farol direito. Técnica declarada: cubo assentado no bloco
  - `farolEsq`: faixa dourada de 476 por 178 por 50 mm, de y 1234 a 1412, sobre o bloco do farol esquerdo. Técnica declarada: cubo assentado no bloco
  - `lanternaDir`: caixa vermelha de 470 por 150 por 12 mm na face de trás à direita, posição suposta. Técnica declarada: cubo encostado na face de trás da carroceria
  - `lanternaEsq`: caixa vermelha de 470 por 150 por 12 mm na face de trás à esquerda, posição suposta. Técnica declarada: cubo encostado na face de trás da carroceria
  - `frisoDir`: friso claro de 10 mm sobre a lateral direita da carroceria, de y 880 a 1142 e z -476 a 580. Técnica declarada: cubo encostado na lateral da carroceria
  - `frisoEsq`: friso claro de 10 mm sobre a lateral esquerda da carroceria, de y 880 a 1142 e z -476 a 580. Técnica declarada: cubo encostado na lateral da carroceria
  - `retrovisorDir`: caixa amarela de 349 por 175 por 203 mm, da lateral da carroceria a x 1324, de y 1230 a 1405. Técnica declarada: cubo encostado na lateral da carroceria
  - `retrovisorEsq`: caixa amarela de 349 por 175 por 203 mm, da lateral da carroceria a x -1324, de y 1230 a 1405. Técnica declarada: cubo encostado na lateral da carroceria
  - `paraLamaFrenteDir`: cápsula de 172 mm de espessura sobre a roda da frente à direita, anel de 590 a 680 mm de raio sobre a soleira, de x 975 a 1147. Técnica declarada: extrusao com eixo x de um anel em arco, cortado na face de cima da soleira
  - `paraLamaFrenteEsq`: cápsula de 172 mm de espessura sobre a roda da frente à esquerda, anel de 590 a 680 mm de raio sobre a soleira, de x 975 a 1147. Técnica declarada: extrusao com eixo x de um anel em arco, cortado na face de cima da soleira
  - `paraLamaTrasDir`: cápsula de 172 mm de espessura sobre a roda de trás à direita, anel de 590 a 680 mm de raio sobre a soleira, de x 975 a 1147. Técnica declarada: extrusao com eixo x de um anel em arco, cortado na face de cima da soleira
  - `paraLamaTrasEsq`: cápsula de 172 mm de espessura sobre a roda de trás à esquerda, anel de 590 a 680 mm de raio sobre a soleira, de x 975 a 1147. Técnica declarada: extrusao com eixo x de um anel em arco, cortado na face de cima da soleira
  - `caixaRodaFrente`: caixa escura do arco dianteiro, de 1060 mm de largura entre as faces de dentro dos pneus, com 590 mm de raio, fechada em y 350. Técnica declarada: extrusao com eixo x do próprio arco do perfil, fechado na base
  - `caixaRodaTras`: caixa escura do arco traseiro, de 1060 mm de largura entre as faces de dentro dos pneus, com 590 mm de raio, fechada em y 350. Técnica declarada: extrusao com eixo x do próprio arco do perfil, fechado na base
  - `rodaFrenteDir`: pneu escuro de 1060 mm de diâmetro e 529 mm de largura com chanfro de 50 mm, centro em y 530 e z 1386, à direita. Técnica declarada: lathe em torno de x, com o chanfro no perfil
  - `rodaFrenteEsq`: pneu escuro de 1060 mm de diâmetro e 529 mm de largura com chanfro de 50 mm, centro em y 530 e z 1386, à esquerda. Técnica declarada: lathe em torno de x, com o chanfro no perfil
  - `rodaTrasDir`: pneu escuro de 1060 mm de diâmetro e 529 mm de largura com chanfro de 50 mm, centro em y 530 e z -1297, à direita. Técnica declarada: lathe em torno de x, com o chanfro no perfil
  - `rodaTrasEsq`: pneu escuro de 1060 mm de diâmetro e 529 mm de largura com chanfro de 50 mm, centro em y 530 e z -1297, à esquerda. Técnica declarada: lathe em torno de x, com o chanfro no perfil
  - `aroFrenteDir`: aro cinza de 660 mm de diâmetro e 20 mm de espessura com cubo de 340 mm saindo 15 mm, na face de fora do pneu da frente à direita. Técnica declarada: lathe em torno de x, com o degrau do cubo no perfil
  - `aroFrenteEsq`: aro cinza de 660 mm de diâmetro e 20 mm de espessura com cubo de 340 mm saindo 15 mm, na face de fora do pneu da frente à esquerda. Técnica declarada: lathe em torno de x, com o degrau do cubo no perfil
  - `aroTrasDir`: aro cinza de 660 mm de diâmetro e 20 mm de espessura com cubo de 340 mm saindo 15 mm, na face de fora do pneu de trás à direita. Técnica declarada: lathe em torno de x, com o degrau do cubo no perfil
  - `aroTrasEsq`: aro cinza de 660 mm de diâmetro e 20 mm de espessura com cubo de 340 mm saindo 15 mm, na face de fora do pneu de trás à esquerda. Técnica declarada: lathe em torno de x, com o degrau do cubo no perfil
- Critérios de reprovação:
  - a caixa total não fica em x -1324 a 1324, y 0 a 2648 e z -2427 a 2427, ou alguma roda não toca o chão
  - um lado do táxi difere do outro em medida ou posição de peça simétrica
  - o nariz é uma rampa até o para-choque, e não uma face vertical em z 2260 com faróis, grade e bloco
  - a cabine tem largura constante, e não afunila de 1950 mm na cintura a 1610 mm no teto
  - o chassi não é mais largo que a carroceria, ou as rodas ficam escondidas, sem arco recortado e sem caixa de roda
  - o luminoso não assenta no teto plano da cabine, ou não é mais estreito no topo que na base
  - um para-lama não é saliente em volta da roda, ou fica colado no pneu
  - a silhueta lateral, frontal ou de cima difere da referência, vista na folha comparativa, em mais de dois por cento do comprimento

### Operações

Passos da receita: 146. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `carroceria` | extrusao ×1, parte ×1, material ×1 |
| `chassiFrente` | extrusao ×3, intersectar ×1, parte ×1, material ×1 |
| `chassiCentro` | extrusao ×3, intersectar ×1, parte ×1, material ×1 |
| `chassiTras` | extrusao ×3, intersectar ×1, parte ×1, material ×1 |
| `cabine` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `luminoso` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `parabrisa` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `vidroTraseiro` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `vidroLateralDir` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `vidroLateralEsq` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `paraChoqueFrente` | extrusao ×1, parte ×1, material ×1 |
| `placaFrente` | cubo ×1, parte ×1, material ×1 |
| `paraChoqueTras` | extrusao ×1, parte ×1, material ×1 |
| `placaTras` | cubo ×1, parte ×1, material ×1 |
| `grade` | cubo ×1, parte ×1, material ×1 |
| `blocoFarolDir` | cubo ×1, parte ×1, material ×1 |
| `farolDir` | cubo ×1, parte ×1, material ×1 |
| `lanternaDir` | cubo ×1, parte ×1, material ×1 |
| `frisoDir` | cubo ×1, parte ×1, material ×1 |
| `retrovisorDir` | cubo ×1, parte ×1, material ×1 |
| `blocoFarolEsq` | cubo ×1, parte ×1, material ×1 |
| `farolEsq` | cubo ×1, parte ×1, material ×1 |
| `lanternaEsq` | cubo ×1, parte ×1, material ×1 |
| `frisoEsq` | cubo ×1, parte ×1, material ×1 |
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

- carroceria por extrusão do perfil lateral com os arcos recortados, e cabine por interseção com a seção frontal: a caixa da fonte sai a menos de 1 mm (`referencias/alvo.md`)
- faces para fora: em `aroFrenteEsq` e `aroTrasEsq`, o perfil do `lathe` do lado esquerdo era o do direito espelhado no eixo sem inverter a ordem dos pontos, e o corpo saía com as faces para dentro; o conserto de 2026-12-22 inverte a ordem junto com o espelho, com a mesma superfície, só o sentido das faces trocado (comparação da malha antes e depois e `guarda:acervo`, 2026-12-22)
<!-- dossie:a-mao:peca:fim -->

### Dívida conhecida, à mão

<!-- dossie:a-mao:peca.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- grade sem recuo real, relevo do capô plano e lanternas supostas: diferenças para a fonte listadas em `referencias/alvo.md`; a pessoa aprovou por imagem os 27 veículos do lote em 2026-10-20 (`docs/modelar/decisoes/PLANOS-ENCERRADOS.md`, plano dos veículos de referência livre); não se sabe se cada diferença desta lista foi mostrada a ela uma a uma
<!-- dossie:a-mao:peca.divida:fim -->
