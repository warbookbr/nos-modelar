# Dossiê: carro-esportivo-sedan

Gerado por `npm run dossie -- carro-esportivo-sedan` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- carro-esportivo-sedan --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

Sem `ALINHAMENTO.md` na pasta: o aceite da pessoa ao alinhamento não está gravado.

## Planos que cobrem a pasta

Nenhum plano na árvore cobre a pasta deste objeto.

## O alvo

- Objeto: sedã esportivo estilizado de 4500 mm de comprimento, 2294 mm de largura e 1941 mm de altura, laranja, baixo, de cabine afunilada, nariz inclinado, para-lamas em arco, chassi cinza e aerofólio traseiro em duas hastes
- Escala: comprimento total do carro, de z -2250 a 2250, com as placas, 4500 mm
- Referências: `referencias/fonte-vistas.png`, `referencias/fonte-partes.json`, `referencias/alvo.md`
- Partes do plano:
  - `carroceria`: corpo laranja de 1942 mm de largura, de y 882 a 1412, com nariz em duas retas, capô longo, tampa de trás em rampa até y 1059 e os arcos das quatro rodas no perfil. Técnica declarada: extrusao com eixo x do perfil lateral, com os arcos recortados no perfil
  - `chassiFrente`: trecho do chassi cinza escuro à frente do arco dianteiro, de y 353 a 882, com soleira de 2294 mm de largura até y 706 e painel de 1942 acima. Técnica declarada: intersecao do perfil lateral extrudado em x com a seção frontal em degrau extrudada em z
  - `chassiCentro`: trecho do chassi cinza escuro entre os arcos, de y 353 a 882, com soleira de 2294 mm e painel de 1942. Técnica declarada: intersecao do perfil lateral extrudado em x com a seção frontal em degrau extrudada em z
  - `chassiTras`: trecho do chassi cinza escuro atrás do arco traseiro, de y 353 a 882, com soleira de 2294 mm e painel de 1942. Técnica declarada: intersecao do perfil lateral extrudado em x com a seção frontal em degrau extrudada em z
  - `painelFrente`: painel cinza escuro de 1942 por 176 por 88 mm, de y 706 a 882 e z 1986 a 2074, sob o nariz. Técnica declarada: cubo entre o chassi, o para-choque e a carroceria
  - `painelTras`: painel cinza escuro de 1942 por 176 por 176 mm, de y 706 a 882 e z -2162 a -1986, sob a traseira. Técnica declarada: cubo entre o chassi, o para-choque e a carroceria
  - `cabine`: cabine laranja rebaixada de y 1412 a 1941, com para-brisa e traseira inclinados a 37 graus, teto plano e a largura afunilando de 1942 na cintura a 1588 no teto. Técnica declarada: intersecao do perfil lateral extrudado em x com a seção frontal de dois trechos extrudada em z
  - `parabrisa`: placa de vidro azul clara de 10 mm sobre a face inclinada da frente da cabine, de y 1412 a 1836, mais estreita que a cabine. Técnica declarada: intersecao da faixa lateral paralela à face extrudada em x com o trapézio frontal extrudado em z
  - `vidroTraseiro`: placa de vidro azul clara de 10 mm sobre a face inclinada de trás da cabine, de y 1537 a 1817. Técnica declarada: intersecao da faixa lateral paralela à face extrudada em x com o trapézio frontal extrudado em z
  - `vidroLateralDir`: janela em placa de vidro de 10 mm sobre a lateral inclinada direita da cabine, de z -302 a 730 na base e a 247 no alto. Técnica declarada: intersecao do trapézio lateral extrudado em x com a casca frontal inclinada extrudada em z
  - `vidroLateralEsq`: janela em placa de vidro de 10 mm sobre a lateral inclinada esquerda da cabine, de z -302 a 730 na base e a 247 no alto. Técnica declarada: intersecao do trapézio lateral extrudado em x com a casca frontal inclinada extrudada em z
  - `paraChoqueFrente`: caixa cinza de 2294 por 353 por 176 mm, de y 353 a 706 e z 1986 a 2162, com as quinas da planta fechadas até 1942 de largura. Técnica declarada: extrusao com eixo y da planta de quinas fechadas, encostada na face da frente do chassi
  - `paraChoqueTras`: caixa cinza de 2294 por 353 por 176 mm, de y 353 a 706 e z -2162 a -1986, com as quinas da planta fechadas até 1942 de largura. Técnica declarada: extrusao com eixo y da planta de quinas fechadas, encostada na face de trás do chassi
  - `placaFrente`: placa clara de 618 por 309 por 88 mm, de y 265 a 574, de seção octogonal, saindo do para-choque da frente até z 2250. Técnica declarada: extrusao com eixo z de uma seção octogonal, encostada na face da frente do para-choque
  - `placaTras`: placa clara de 618 por 309 por 88 mm, de y 265 a 574, de seção octogonal, saindo do para-choque de trás até z -2250. Técnica declarada: extrusao com eixo z de uma seção octogonal, encostada na face de trás do para-choque
  - `farolDir`: placa amarela de 486 por 12 mm sobre a rampa do nariz, de x 485 a 971 e z 1853 a 2074, à direita. Técnica declarada: intersecao da faixa lateral paralela à rampa extrudada em x com o retângulo frontal extrudado em z
  - `farolEsq`: placa amarela de 486 por 12 mm sobre a rampa do nariz, de x -971 a -485 e z 1853 a 2074, à esquerda. Técnica declarada: intersecao da faixa lateral paralela à rampa extrudada em x com o retângulo frontal extrudado em z
  - `lanternaDir`: placa vermelha de 226 por 12 mm sobre a rampa de trás, de x 745 a 971 e z -2162 a -2050, à direita, posição suposta pela vista de cima. Técnica declarada: intersecao da faixa lateral paralela à rampa extrudada em x com o retângulo frontal extrudado em z
  - `lanternaEsq`: placa vermelha de 226 por 12 mm sobre a rampa de trás, de x -971 a -745 e z -2162 a -2050, à esquerda, posição suposta pela vista de cima. Técnica declarada: intersecao da faixa lateral paralela à rampa extrudada em x com o retângulo frontal extrudado em z
  - `retrovisorDir`: caixa laranja de 176 por 176 por 176 mm, da lateral da carroceria a x 1147, de y 1236 a 1412. Técnica declarada: cubo encostado na lateral da carroceria
  - `retrovisorEsq`: caixa laranja de 176 por 176 por 176 mm, da lateral da carroceria a x -1147, de y 1236 a 1412. Técnica declarada: cubo encostado na lateral da carroceria
  - `asa`: asa laranja de 1942 mm de largura, de z -2052 a -1633, de y 1412 a 1500 na frente e 1589 atrás, com a metade da frente inclinada. Técnica declarada: extrusao com eixo x do perfil lateral da asa
  - `pernaDir`: haste cinza escura de 176 mm de largura, de x 376 a 552 e z -1947 a -1737, da rampa de trás à asa. Técnica declarada: extrusao com eixo x de um quadrilátero apoiado na rampa de trás
  - `pernaEsq`: haste cinza escura de 176 mm de largura, de x -552 a -376 e z -1947 a -1737, da rampa de trás à asa. Técnica declarada: extrusao com eixo x de um quadrilátero apoiado na rampa de trás
  - `paraLamaFrenteDir`: cápsula de 176 mm de espessura sobre a roda da frente à direita, anel de 600 a 688 mm de raio sobre a soleira, de x 971 a 1147. Técnica declarada: extrusao com eixo x de um anel em arco, cortado na face de cima da soleira
  - `paraLamaFrenteEsq`: cápsula de 176 mm de espessura sobre a roda da frente à esquerda, anel de 600 a 688 mm de raio sobre a soleira, de x 971 a 1147. Técnica declarada: extrusao com eixo x de um anel em arco, cortado na face de cima da soleira
  - `paraLamaTrasDir`: cápsula de 176 mm de espessura sobre a roda de trás à direita, anel de 600 a 688 mm de raio sobre a soleira, de x 971 a 1147. Técnica declarada: extrusao com eixo x de um anel em arco, cortado na face de cima da soleira
  - `paraLamaTrasEsq`: cápsula de 176 mm de espessura sobre a roda de trás à esquerda, anel de 600 a 688 mm de raio sobre a soleira, de x 971 a 1147. Técnica declarada: extrusao com eixo x de um anel em arco, cortado na face de cima da soleira
  - `caixaRodaFrente`: caixa escura do arco dianteiro, de 882 mm de largura entre as faces de dentro dos pneus, com 600 mm de raio, fechada em y 353. Técnica declarada: extrusao com eixo x do próprio arco do perfil, fechado na base
  - `caixaRodaTras`: caixa escura do arco traseiro, de 882 mm de largura entre as faces de dentro dos pneus, com 600 mm de raio, fechada em y 353. Técnica declarada: extrusao com eixo x do próprio arco do perfil, fechado na base
  - `rodaFrenteDir`: pneu escuro de 1060 mm de diâmetro e 618 mm de largura com chanfro de 50 mm, centro em y 530 e z 1209, à direita. Técnica declarada: lathe em torno de x, com o chanfro no perfil
  - `rodaFrenteEsq`: pneu escuro de 1060 mm de diâmetro e 618 mm de largura com chanfro de 50 mm, centro em y 530 e z 1209, à esquerda. Técnica declarada: lathe em torno de x, com o chanfro no perfil
  - `rodaTrasDir`: pneu escuro de 1060 mm de diâmetro e 618 mm de largura com chanfro de 50 mm, centro em y 530 e z -1121, à direita. Técnica declarada: lathe em torno de x, com o chanfro no perfil
  - `rodaTrasEsq`: pneu escuro de 1060 mm de diâmetro e 618 mm de largura com chanfro de 50 mm, centro em y 530 e z -1121, à esquerda. Técnica declarada: lathe em torno de x, com o chanfro no perfil
  - `aroFrenteDir`: aro cinza de 660 mm de diâmetro e 20 mm de espessura com cubo de 340 mm saindo 15 mm, na face de fora do pneu da frente à direita. Técnica declarada: lathe em torno de x, com o degrau do cubo no perfil
  - `aroFrenteEsq`: aro cinza de 660 mm de diâmetro e 20 mm de espessura com cubo de 340 mm saindo 15 mm, na face de fora do pneu da frente à esquerda. Técnica declarada: lathe em torno de x, com o degrau do cubo no perfil
  - `aroTrasDir`: aro cinza de 660 mm de diâmetro e 20 mm de espessura com cubo de 340 mm saindo 15 mm, na face de fora do pneu de trás à direita. Técnica declarada: lathe em torno de x, com o degrau do cubo no perfil
  - `aroTrasEsq`: aro cinza de 660 mm de diâmetro e 20 mm de espessura com cubo de 340 mm saindo 15 mm, na face de fora do pneu de trás à esquerda. Técnica declarada: lathe em torno de x, com o degrau do cubo no perfil
- Critérios de reprovação:
  - a caixa total não fica em x -1147 a 1147, y 0 a 1941 e z -2250 a 2250, ou alguma roda não toca o chão
  - um lado do carro difere do outro em medida ou posição de peça simétrica
  - a cabine tem largura constante, e não afunila de 1942 mm na cintura a 1588 mm no teto, ou o teto não é plano
  - o nariz é uma face vertical até o capô, e não uma rampa em duas retas com os faróis amarelos sobre ela
  - o chassi não é mais largo que a carroceria, ou as rodas ficam escondidas, sem arco recortado e sem caixa de roda
  - um para-lama não é saliente em volta da roda, ou fica colado no pneu
  - o aerofólio não tem as duas hastes escuras sob a asa, ou a asa não fica acima da rampa de trás
  - a silhueta lateral, frontal ou de cima difere da referência, vista na folha comparativa, em mais de dois por cento do comprimento

### Operações

Passos da receita: 146. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `carroceria` | extrusao ×1, parte ×1, material ×1 |
| `chassiFrente` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `chassiCentro` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `chassiTras` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `painelFrente` | cubo ×1, parte ×1, material ×1 |
| `painelTras` | cubo ×1, parte ×1, material ×1 |
| `cabine` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `parabrisa` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `vidroTraseiro` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `vidroLateralDir` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `vidroLateralEsq` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `paraChoqueFrente` | extrusao ×1, parte ×1, material ×1 |
| `paraChoqueTras` | extrusao ×1, parte ×1, material ×1 |
| `placaFrente` | extrusao ×1, parte ×1, material ×1 |
| `placaTras` | extrusao ×1, parte ×1, material ×1 |
| `farolDir` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `lanternaDir` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `retrovisorDir` | cubo ×1, parte ×1, material ×1 |
| `farolEsq` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `lanternaEsq` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `retrovisorEsq` | cubo ×1, parte ×1, material ×1 |
| `asa` | extrusao ×1, parte ×1, material ×1 |
| `pernaDir` | extrusao ×1, parte ×1, material ×1 |
| `pernaEsq` | extrusao ×1, parte ×1, material ×1 |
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

- para-lama com 70 mm de folga até o pneu, contra zero na fonte: o pneu não toca o anel (`referencias/alvo.md`)
- faces para fora: em `aroFrenteEsq` e `aroTrasEsq`, o perfil do `lathe` do lado esquerdo era o do direito espelhado no eixo sem inverter a ordem dos pontos, e o corpo saía com as faces para dentro; o conserto de 2026-12-22 inverte a ordem junto com o espelho, com a mesma superfície, só o sentido das faces trocado (comparação da malha antes e depois e `guarda:acervo`, 2026-12-22)
- faces para fora: o `painelTras` era um `cubo` com `prof` negativa (-176 mm), porque a conta somava `chassi_z` a `traseira_z`, que é negativo, e o corpo saía com as faces para dentro; o conserto de 2026-12-22 troca o sinal da conta, com a mesma superfície, só o sentido das faces trocado (comparação da malha antes e depois e `guarda:acervo`, 2026-12-22)
<!-- dossie:a-mao:peca:fim -->

### Dívida conhecida, à mão

<!-- dossie:a-mao:peca.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- uma cor só por parte, posição das lanternas suposta e fresta escura em volta do pneu: diferenças para a fonte listadas em `referencias/alvo.md`; a pessoa aprovou por imagem os 27 veículos do lote em 2026-10-20 (`docs/modelar/decisoes/PLANOS-ENCERRADOS.md`, plano dos veículos de referência livre); não se sabe se cada diferença desta lista foi mostrada a ela uma a uma
<!-- dossie:a-mao:peca.divida:fim -->
