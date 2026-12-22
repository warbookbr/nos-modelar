# Dossiê: carro-policia

Gerado por `npm run dossie -- carro-policia` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- carro-policia --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

Sem `ALINHAMENTO.md` na pasta: o aceite da pessoa ao alinhamento não está gravado.

## Planos que cobrem a pasta

Nenhum plano na árvore cobre a pasta deste objeto.

## O alvo

- Objeto: viatura estilizada de 5472 mm de comprimento, 2648 mm de largura com os espelhos e 2294 mm de altura com a barra de sirene, de portas claras, cabine que afunila, defensa dianteira e rodas grandes
- Escala: comprimento total da viatura, de z -2736 a 2736, com as placas, 5472 mm
- Referências: `referencias/fonte-vistas.png`, `referencias/fonte-partes.json`, `referencias/alvo.md`
- Partes do plano:
  - `carroceriaFrente`: trecho azul acinzentado de z 1011 a 2294, de 1942 mm de largura, com capô que desce de y 1412 a 1236 no nariz, saia inclinada e arcos da roda da frente. Técnica declarada: intersecao do perfil lateral extrudado em x, com os arcos recortados no perfil, com a seção frontal da saia extrudada em z
  - `porta`: trecho prata de z -971 a 1011, de y 530 a 1412, com a saia inclinada de 1706 a 1942 mm de largura e os arcos das duas rodas. Técnica declarada: intersecao do perfil lateral extrudado em x com a seção frontal da saia extrudada em z
  - `carroceriaTras`: trecho azul acinzentado de z -2648 a -971, com tampa de trás plana em y 1412, quina chanfrada em y 1324 e arcos da roda de trás. Técnica declarada: intersecao do perfil lateral extrudado em x, com os arcos recortados no perfil, com a seção frontal da saia extrudada em z
  - `cabine`: cabine azul acinzentada de y 1412 a 2118, com a lateral afunilando de 1942 a 1588 mm de largura, para-brisa a 45 graus e vidro de trás em duas rampas. Técnica declarada: intersecao do perfil lateral de pilar a pilar extrudado em x com a seção frontal trapezoidal extrudada em z
  - `painelTeto`: placa branca de 1236 por 6 mm no teto, de z -1059 a 0, atrás da barra de sirene. Técnica declarada: cubo assentado no teto plano da cabine
  - `parabrisa`: placa de vidro azul clara de 20 mm sobre a face de 45 graus da cabine, de y 1412 a 1988, mais estreita que a cabine. Técnica declarada: intersecao da faixa lateral paralela à face extrudada em x com o trapézio frontal extrudado em z
  - `vidroTraseiro`: placa de vidro azul clara de 20 mm sobre a rampa de trás da cabine, de y 1570 a 1960. Técnica declarada: intersecao da faixa lateral paralela à face extrudada em x com o trapézio frontal extrudado em z
  - `vidroLateralDir`: janela em placa de vidro de 12 mm sobre a lateral inclinada direita da cabine, de z -355 a 990 na cintura, com a frente inclinada a 45 graus. Técnica declarada: intersecao do trapézio lateral extrudado em x com a casca frontal inclinada extrudada em z
  - `vidroLateralEsq`: janela em placa de vidro de 12 mm sobre a lateral inclinada esquerda da cabine, de z -355 a 990 na cintura, com a frente inclinada a 45 graus. Técnica declarada: intersecao do trapézio lateral extrudado em x com a casca frontal inclinada extrudada em z
  - `sirenaAzul`: lente azul da barra de sirene, de x -618 a -254 na base e -528 no topo, y 2118 a 2294 e z 0 a 353. Técnica declarada: extrusao com eixo z da seção trapezoidal
  - `sirenaPreta`: lente preta central da barra de sirene, de x -254 a 254, y 2118 a 2294 e z 0 a 353. Técnica declarada: extrusao com eixo z da seção retangular
  - `sirenaVermelha`: lente vermelha da barra de sirene, de x 254 a 618 na base e 528 no topo, y 2118 a 2294 e z 0 a 353. Técnica declarada: extrusao com eixo z da seção trapezoidal
  - `retrovisorDir`: retrovisor azul acinzentado de x 971 a 1324, y 1236 a 1412 e z 1011 a 1236, com o canto de baixo chanfrado. Técnica declarada: extrusao com eixo z da seção frontal chanfrada
  - `retrovisorEsq`: retrovisor azul acinzentado de x -1324 a -971, y 1236 a 1412 e z 1011 a 1236, com o canto de baixo chanfrado. Técnica declarada: extrusao com eixo z da seção frontal chanfrada
  - `chassiFrente`: bloco lavanda de 2294 mm de largura, de y 353 a 706 e z 1960 a 2383, com as quinas da planta fechadas até 971 de meia largura. Técnica declarada: intersecao do perfil lateral, da seção retangular e da planta de quinas fechadas
  - `chassiCentro`: soleira lavanda de 2294 por 177 por 1800 mm, de y 353 a 530 e z -900 a 900, entre as rodas. Técnica declarada: cubo sob a porta
  - `chassiTras`: bloco lavanda de 2294 mm de largura, de y 530 a 706 e z -2648 a -1960, com as quinas da planta fechadas até 971 de meia largura. Técnica declarada: intersecao do perfil lateral, da seção retangular e da planta de quinas fechadas
  - `paraLamaFrenteDir`: anel lavanda de 177 mm de espessura sobre a roda da frente à direita, de 530 a 688 mm de raio, de x 971 a 1147. Técnica declarada: extrusao com eixo x de um anel em arco, assentado na soleira e no bloco
  - `paraLamaFrenteEsq`: anel lavanda de 177 mm de espessura sobre a roda da frente à esquerda, de 530 a 688 mm de raio, de x 971 a 1147. Técnica declarada: extrusao com eixo x de um anel em arco, assentado na soleira e no bloco
  - `paraLamaTrasDir`: anel lavanda de 177 mm de espessura sobre a roda de trás à direita, de 530 a 688 mm de raio, de x 971 a 1147. Técnica declarada: extrusao com eixo x de um anel em arco, assentado na soleira e no bloco
  - `paraLamaTrasEsq`: anel lavanda de 177 mm de espessura sobre a roda de trás à esquerda, de 530 a 688 mm de raio, de x 971 a 1147. Técnica declarada: extrusao com eixo x de um anel em arco, assentado na soleira e no bloco
  - `caixaRodaFrente`: caixa escura do arco dianteiro, de 1060 mm de largura entre as faces de dentro dos pneus, com 530 mm de raio, fechada em y 530. Técnica declarada: extrusao com eixo x do próprio arco do perfil, fechado na base
  - `caixaRodaTras`: caixa escura do arco traseiro, de 1060 mm de largura entre as faces de dentro dos pneus, com 530 mm de raio, fechada em y 530. Técnica declarada: extrusao com eixo x do próprio arco do perfil, fechado na base
  - `rodaFrenteDir`: pneu escuro de 1060 mm de diâmetro e 529 mm de largura com chanfro de 50 mm, centro em y 530 e z 1430, à direita. Técnica declarada: lathe em torno de x, com o chanfro no perfil
  - `rodaFrenteEsq`: pneu escuro de 1060 mm de diâmetro e 529 mm de largura com chanfro de 50 mm, centro em y 530 e z 1430, à esquerda. Técnica declarada: lathe em torno de x, com o chanfro no perfil
  - `rodaTrasDir`: pneu escuro de 1060 mm de diâmetro e 529 mm de largura com chanfro de 50 mm, centro em y 530 e z -1430, à direita. Técnica declarada: lathe em torno de x, com o chanfro no perfil
  - `rodaTrasEsq`: pneu escuro de 1060 mm de diâmetro e 529 mm de largura com chanfro de 50 mm, centro em y 530 e z -1430, à esquerda. Técnica declarada: lathe em torno de x, com o chanfro no perfil
  - `aroFrenteDir`: aro cinza de 600 mm de diâmetro e 20 mm de espessura com cubo de 360 mm saindo 15 mm, na face de fora do pneu da frente à direita. Técnica declarada: lathe em torno de x, com o degrau do cubo no perfil
  - `aroFrenteEsq`: aro cinza de 600 mm de diâmetro e 20 mm de espessura com cubo de 360 mm saindo 15 mm, na face de fora do pneu da frente à esquerda. Técnica declarada: lathe em torno de x, com o degrau do cubo no perfil
  - `aroTrasDir`: aro cinza de 600 mm de diâmetro e 20 mm de espessura com cubo de 360 mm saindo 15 mm, na face de fora do pneu de trás à direita. Técnica declarada: lathe em torno de x, com o degrau do cubo no perfil
  - `aroTrasEsq`: aro cinza de 600 mm de diâmetro e 20 mm de espessura com cubo de 360 mm saindo 15 mm, na face de fora do pneu de trás à esquerda. Técnica declarada: lathe em torno de x, com o degrau do cubo no perfil
  - `farolDir`: faixa amarela de 353 por 177 por 12 mm, de x 618 a 971 e y 882 a 1059, rente ao nariz à direita. Técnica declarada: cubo encostado na face da frente do nariz
  - `farolEsq`: faixa amarela de 353 por 177 por 12 mm, de x -971 a -618 e y 882 a 1059, rente ao nariz à esquerda. Técnica declarada: cubo encostado na face da frente do nariz
  - `lanternaDir`: faixa vermelha de 353 por 177 por 12 mm, de x 618 a 971 e y 1147 a 1324, rente à traseira à direita. Técnica declarada: cubo encostado na face de trás da carroceria
  - `lanternaEsq`: faixa vermelha de 353 por 177 por 12 mm, de x -971 a -618 e y 1147 a 1324, rente à traseira à esquerda. Técnica declarada: cubo encostado na face de trás da carroceria
  - `defensaBarra`: barra baixa escura de 1764 mm de largura, y 484 a 706 e z 2471 a 2648, com as pontas da planta curvas de 177 mm de raio. Técnica declarada: extrusao com eixo y da planta de pontas curvas
  - `posteDefensaDir`: poste escuro de 177 mm de espessura, de x 353 a 530, y 706 a 1236 e z 2471 a 2648, com a quina de cima da frente chanfrada. Técnica declarada: extrusao com eixo x do perfil lateral chanfrado
  - `posteDefensaEsq`: poste escuro de 177 mm de espessura, de x -530 a -353, y 706 a 1236 e z 2471 a 2648, com a quina de cima da frente chanfrada. Técnica declarada: extrusao com eixo x do perfil lateral chanfrado
  - `bracoDefensaDir`: braço escuro de 177 por 177 mm ligando o poste direito ao nariz, de z 2294 a 2471 e y 882 a 1059. Técnica declarada: cubo entre o nariz e o poste
  - `bracoDefensaEsq`: braço escuro de 177 por 177 mm ligando o poste esquerdo ao nariz, de z 2294 a 2471 e y 882 a 1059. Técnica declarada: cubo entre o nariz e o poste
  - `travessaDefensa`: travessa escura de 706 por 177 por 88 mm entre os postes, de y 882 a 1059 e z 2515 a 2603. Técnica declarada: cubo entre os postes
  - `luzDefensaAzul`: luz azul de ponta da defensa, de x -706 a -530, y 882 a 1059 e z 2471 a 2648, com a frente inclinada. Técnica declarada: extrusao com eixo y da planta com a quina da frente chanfrada
  - `luzDefensaVermelha`: luz vermelha de ponta da defensa, de x 530 a 706, y 882 a 1059 e z 2471 a 2648, com a frente inclinada. Técnica declarada: extrusao com eixo y da planta com a quina da frente chanfrada
  - `placaFrente`: placa clara de 618 por 308 por 88 mm com as quinas chanfradas de 88 mm, de y 330 a 638, saindo da barra baixa até z 2736. Técnica declarada: extrusao com eixo z da seção chanfrada, encostada na barra
  - `placaTras`: placa clara de 618 por 309 por 88 mm com as quinas chanfradas de 88 mm, de y 441 a 750, saindo da traseira até z -2736. Técnica declarada: extrusao com eixo z da seção chanfrada, encostada na traseira
- Critérios de reprovação:
  - a caixa total não fica em x -1324 a 1324, y 0 a 2294 e z -2736 a 2736, ou alguma roda não toca o chão
  - um lado da viatura difere do outro em medida ou posição de peça simétrica
  - a cabine tem largura constante, e não afunila de 1942 mm na cintura a 1588 mm no teto
  - a carroceria não tem a porta clara entre as duas cores azuis, ou a saia não recolhe embaixo das portas
  - as rodas ficam escondidas, sem arco recortado, anel de para-lama lavanda e caixa de roda
  - a barra de sirene não assenta no teto plano com as lentes azul, preta e vermelha da esquerda para a direita
  - a defensa dianteira não tem barra baixa, dois postes e a travessa, ou a placa não sai da barra
  - a silhueta lateral, frontal ou de cima difere da referência, vista na folha comparativa, em mais de dois por cento do comprimento

### Operações

Passos da receita: 165. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `carroceriaFrente` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `porta` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `carroceriaTras` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `cabine` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `painelTeto` | cubo ×1, parte ×1, material ×1 |
| `parabrisa` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `vidroTraseiro` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `vidroLateralDir` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `vidroLateralEsq` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `sirenaAzul` | extrusao ×1, parte ×1, material ×1 |
| `sirenaPreta` | extrusao ×1, parte ×1, material ×1 |
| `sirenaVermelha` | extrusao ×1, parte ×1, material ×1 |
| `retrovisorDir` | extrusao ×1, parte ×1, material ×1 |
| `retrovisorEsq` | extrusao ×1, parte ×1, material ×1 |
| `chassiCentro` | cubo ×1, parte ×1, material ×1 |
| `chassiFrente` | extrusao ×3, intersectar ×1, parte ×1, material ×1 |
| `chassiTras` | extrusao ×3, intersectar ×1, parte ×1, material ×1 |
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
| `farolDir` | cubo ×1, parte ×1, material ×1 |
| `lanternaDir` | cubo ×1, parte ×1, material ×1 |
| `farolEsq` | cubo ×1, parte ×1, material ×1 |
| `lanternaEsq` | cubo ×1, parte ×1, material ×1 |
| `defensaBarra` | extrusao ×1, parte ×1, material ×1 |
| `posteDefensaDir` | extrusao ×1, parte ×1, material ×1 |
| `bracoDefensaDir` | cubo ×1, parte ×1, material ×1 |
| `posteDefensaEsq` | extrusao ×1, parte ×1, material ×1 |
| `bracoDefensaEsq` | cubo ×1, parte ×1, material ×1 |
| `travessaDefensa` | cubo ×1, parte ×1, material ×1 |
| `luzDefensaAzul` | extrusao ×1, parte ×1, material ×1 |
| `luzDefensaVermelha` | extrusao ×1, parte ×1, material ×1 |
| `placaFrente` | extrusao ×1, parte ×1, material ×1 |
| `placaTras` | extrusao ×1, parte ×1, material ×1 |

### Rodadas

Nenhuma rodada registrada.

### Escolhas de técnica, à mão

<!-- dossie:a-mao:peca:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- arco da roda com 10 mm de folga sobre o pneu: a superfície dele não coincide com a do pneu (`referencias/alvo.md`)
- faces para fora: em `aroFrenteEsq` e `aroTrasEsq`, o perfil do `lathe` do lado esquerdo era o do direito espelhado no eixo sem inverter a ordem dos pontos, e o corpo saía com as faces para dentro; o conserto de 2026-12-22 inverte a ordem junto com o espelho, com a mesma superfície, só o sentido das faces trocado (comparação da malha antes e depois e `guarda:acervo`, 2026-12-22)
<!-- dossie:a-mao:peca:fim -->

### Dívida conhecida, à mão

<!-- dossie:a-mao:peca.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- defensa em caixas simples, degradê da porta numa cor só e cubo da roda um pouco maior que o da fonte: diferenças listadas em `referencias/alvo.md`; a pessoa aprovou por imagem os 27 veículos do lote em 2026-10-20 (`docs/modelar/decisoes/PLANOS-ENCERRADOS.md`, plano dos veículos de referência livre); não se sabe se cada diferença desta lista foi mostrada a ela uma a uma
<!-- dossie:a-mao:peca.divida:fim -->
