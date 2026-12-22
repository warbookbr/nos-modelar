# Dossiê: trator-pa

Gerado por `npm run dossie -- trator-pa` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- trator-pa --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

Sem `ALINHAMENTO.md` na pasta: o aceite da pessoa ao alinhamento não está gravado.

## Planos que cobrem a pasta

Nenhum plano na árvore cobre a pasta deste objeto.

## O alvo

- Objeto: trator verde com pá frontal de 4360 mm de comprimento, 2931 mm de largura e 2669 mm de altura: rodas de trás grandes, as da frente pequenas, capô, cabine e pá com dentes
- Escala: comprimento total do trator, da barra de reboque (z -2180) à ponta dos dentes da pá (z 2180), 4360 mm
- Referências: `referencias/fonte-vistas.png`, `referencias/fonte-partes.json`, `referencias/alvo.md`
- Partes do plano:
  - `chassi`: viga central cinza de 990 mm de largura, de y 303 a 501, com o bloco de trás até y 897 e a ponta da frente chanfrada. Técnica declarada: extrusao em x de perfil lateral em L
  - `barraDeTracao`: caixa cinza de 396 mm de largura saindo atrás da viga, de y 303 a 501 e de z -2180 a -2003. Técnica declarada: cubo encostado na face de trás da viga
  - `engateTras`: barra de reboque cinza de 618 por 308 mm, de quinas chanfradas, de z -2092 a -2003. Técnica declarada: extrusao em z de seção octogonal
  - `engateFrente`: caixa cinza de 618 por 309 mm, de quinas chanfradas, de z 1170 a 1258, sob o focinho. Técnica declarada: extrusao em z de seção octogonal
  - `blocoCabine`: bloco cinza de 1722 mm de largura, de y 501 a 1392 e de z -1827 a -45, sob a cabine. Técnica declarada: cubo assentado na viga
  - `capo`: capô verde de 1386 mm de largura de y 501 a 1392, com ombros chanfrados, de z -45 a 1170. Técnica declarada: extrusao em z da seção frontal
  - `focinhoDoCapo`: moldura verde em U em volta da grade, de z 1170 a 1346, de baixo chanfrado, aberta embaixo. Técnica declarada: interseção do perfil lateral com a seção frontal em U
  - `grade`: placa cinza de 990 por 516 mm no fundo do vão do focinho. Técnica declarada: cubo encostado na face da frente do capô
  - `cabine`: cabine cinza alta, de 1722 mm de largura na base e 1518 no topo, de y 1392 a 2580, de frente e traseira inclinadas. Técnica declarada: interseção do perfil lateral com a seção frontal
  - `teto`: teto verde de 89 mm de espessura, saliente à frente e atrás, de z -1739 a -232. Técnica declarada: extrusao em x de perfil lateral com viseira chanfrada
  - `parabrisa`: placa de vidro de 12 mm sobre a face inclinada da frente da cabine, de 1386 mm na base e 1162 no topo. Técnica declarada: interseção de uma placa lateral com uma seção frontal trapezoidal
  - `vidroTraseiro`: placa de vidro de 12 mm sobre a face de trás da cabine, de y 1535 a 2438. Técnica declarada: interseção de uma placa lateral com uma seção frontal trapezoidal
  - `vidroLateralDir`: placa de vidro de 12 mm sobre a lateral direita da cabine, de y 1560 a 2413. Técnica declarada: interseção do contorno da janela com uma placa frontal inclinada
  - `vidroLateralEsq`: placa de vidro de 12 mm sobre a lateral esquerda da cabine, de y 1560 a 2413. Técnica declarada: interseção do contorno da janela com uma placa frontal inclinada
  - `retrovisorDir`: caixa verde de 228 por 396 por 198 mm ao lado da frente da cabine, à direita. Técnica declarada: cubo encostado na lateral do bloco
  - `retrovisorEsq`: caixa verde de 228 por 396 por 198 mm ao lado da frente da cabine, à esquerda. Técnica declarada: cubo encostado na lateral do bloco
  - `escapamento`: tubo vertical cinza de 634 mm, com base larga de 306 mm de diâmetro e boca saliente, à direita do capô. Técnica declarada: lathe em torno de y
  - `tampaDoFiltro`: tampa cinza de 154 mm de altura, de 204 mm de diâmetro na base, sobre o capô. Técnica declarada: lathe em torno de y
  - `pivoDir`: disco cinza de 290 mm de diâmetro e 174 mm na lateral direita do capô, onde o braço da pá se prende. Técnica declarada: cilindro com eixo x
  - `pivoEsq`: disco cinza de 290 mm de diâmetro e 174 mm na lateral esquerda do capô, onde o braço da pá se prende. Técnica declarada: cilindro com eixo x
  - `bracoDir`: braço cinza diagonal de 144 mm de largura do pivô até a placa da pá, descendo de y 1263 a 424. Técnica declarada: extrusao em x de perfil lateral
  - `bracoEsq`: braço cinza diagonal de 144 mm de largura do pivô até a placa da pá, descendo de y 1263 a 424. Técnica declarada: extrusao em x de perfil lateral
  - `placaDaPa`: placa verde de 2312 mm de largura, de y 72 a 1237, em cunha de 45 graus embaixo, de z 1717 a 2108. Técnica declarada: extrusao em x de perfil lateral
  - `tampoDaPa`: faixa cinza de 20 mm sobre a placa da pá, de z 1717 a 1894. Técnica declarada: extrusao em x de perfil lateral
  - `denteCentro`: dente cinza de 210 mm de largura na borda de baixo da pá, de 45 graus, até z 2180. Técnica declarada: extrusao em x de paralelogramo
  - `denteDir1`: dente cinza de 210 mm de largura na borda de baixo da pá, à direita do centro. Técnica declarada: extrusao em x de paralelogramo
  - `denteEsq1`: dente cinza de 210 mm de largura na borda de baixo da pá, à esquerda do centro. Técnica declarada: extrusao em x de paralelogramo
  - `denteDir2`: dente cinza de 210 mm de largura na borda de baixo da pá, à direita, o segundo. Técnica declarada: extrusao em x de paralelogramo
  - `denteEsq2`: dente cinza de 210 mm de largura na borda de baixo da pá, à esquerda, o segundo. Técnica declarada: extrusao em x de paralelogramo
  - `denteDir3`: dente cinza de 210 mm de largura na ponta direita da pá. Técnica declarada: extrusao em x de paralelogramo
  - `denteEsq3`: dente cinza de 210 mm de largura na ponta esquerda da pá. Técnica declarada: extrusao em x de paralelogramo
  - `paraLamaTrasDir`: arco cinza de 199 mm de espessura sobre a roda de trás direita, de x 861 a 1287, com a cauda inclinada atrás e a ponta da frente que desce até y 501. Técnica declarada: extrusao em x de arco de 15 em 15 graus
  - `paraLamaTrasEsq`: arco cinza de 199 mm de espessura sobre a roda de trás esquerda, de x -1287 a -861, com a cauda inclinada atrás e a ponta da frente que desce até y 501. Técnica declarada: extrusao em x de arco de 15 em 15 graus
  - `paraLamaFrenteDir`: saia cinza de y 501 a 798 que sobe em arco de 199 mm de espessura sobre a roda da frente direita, de x 693 a 1089. Técnica declarada: extrusao em x de arco de 15 em 15 graus
  - `paraLamaFrenteEsq`: saia cinza de y 501 a 798 que sobe em arco de 199 mm de espessura sobre a roda da frente esquerda, de x -1089 a -693. Técnica declarada: extrusao em x de arco de 15 em 15 graus
  - `degrauDir`: bloco cinza de 228 mm entre o para-lama de trás e o da frente, à direita, de y 501 a 798. Técnica declarada: cubo encostado no bloco da cabine
  - `degrauEsq`: bloco cinza de 228 mm entre o para-lama de trás e o da frente, à esquerda, de y 501 a 798. Técnica declarada: cubo encostado no bloco da cabine
  - `eixoFrenteDir`: haste cinza de 44 mm de diâmetro da viga à face de dentro do pneu da frente direita. Técnica declarada: cilindro com eixo x
  - `eixoFrenteEsq`: haste cinza de 44 mm de diâmetro da viga à face de dentro do pneu da frente esquerda. Técnica declarada: cilindro com eixo x
  - `rodaTrasDir`: pneu escuro de 1544 mm de diâmetro e 604 de largura, de ombros chanfrados e vão cônico na face de fora, de trás à direita. Técnica declarada: lathe em torno de x
  - `rodaTrasEsq`: pneu escuro de 1544 mm de diâmetro e 604 de largura, de ombros chanfrados e vão cônico na face de fora, de trás à esquerda. Técnica declarada: lathe em torno de x
  - `rodaFrenteDir`: pneu escuro de 948 mm de diâmetro e 436 de largura, de ombros chanfrados e vão cônico na face de fora, da frente à direita. Técnica declarada: lathe em torno de x
  - `rodaFrenteEsq`: pneu escuro de 948 mm de diâmetro e 436 de largura, de ombros chanfrados e vão cônico na face de fora, da frente à esquerda. Técnica declarada: lathe em torno de x
  - `aroTrasDir`: forro laranja do vão do pneu de trás direito, de 1032 mm de diâmetro na boca. Técnica declarada: lathe em torno de x
  - `aroTrasEsq`: forro laranja do vão do pneu de trás esquerdo, de 1032 mm de diâmetro na boca. Técnica declarada: lathe em torno de x
  - `aroFrenteDir`: forro laranja do vão do pneu da frente direito, de 522 mm de diâmetro na boca. Técnica declarada: lathe em torno de x
  - `aroFrenteEsq`: forro laranja do vão do pneu da frente esquerdo, de 522 mm de diâmetro na boca. Técnica declarada: lathe em torno de x
  - `cuboTrasDir`: cubo cinza cônico de 402 mm de diâmetro na base, saindo do fundo do aro de trás direito. Técnica declarada: lathe em torno de x
  - `cuboTrasEsq`: cubo cinza cônico de 402 mm de diâmetro na base, saindo do fundo do aro de trás esquerdo. Técnica declarada: lathe em torno de x
  - `cuboFrenteDir`: cubo cinza cônico de 264 mm de diâmetro na base, saindo do fundo do aro da frente direito. Técnica declarada: lathe em torno de x
  - `cuboFrenteEsq`: cubo cinza cônico de 264 mm de diâmetro na base, saindo do fundo do aro da frente esquerdo. Técnica declarada: lathe em torno de x
- Critérios de reprovação:
  - o conjunto não mede 4360 mm de comprimento, 2931 mm de largura ou 2669 mm de altura, ou alguma roda não toca o chão
  - um lado do trator difere do outro em medida ou posição de peça simétrica
  - as rodas de trás não são bem maiores que as da frente (1544 contra 948 mm de diâmetro), ou alguma está dentro de um arco recortado no corpo
  - a cabine não afunila da base ao teto, não tem teto verde saliente ou os vidros não são placas sobre as faces
  - o capô não é estreito e longo na frente da cabine, sem grade no focinho, escapamento vertical ou tampa de filtro
  - a pá não é uma placa inclinada em cunha de 45 graus embaixo, com sete dentes na borda e dois braços diagonais até o capô
  - os para-lamas não são arcos sobre as quatro rodas, ou o da frente não tem a saia baixa que o liga ao degrau
  - a silhueta lateral, frontal ou de cima não confere com a referência em mais de cinco por cento do comprimento

### Operações

Passos da receita: 183. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `chassi` | extrusao ×1, parte ×1, material ×1 |
| `barraDeTracao` | cubo ×1, parte ×1, material ×1 |
| `engateTras` | extrusao ×1, parte ×1, material ×1 |
| `engateFrente` | extrusao ×1, parte ×1, material ×1 |
| `blocoCabine` | cubo ×1, parte ×1, material ×1 |
| `capo` | extrusao ×1, parte ×1, material ×1 |
| `focinhoDoCapo` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `grade` | cubo ×1, parte ×1, material ×1 |
| `cabine` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `teto` | extrusao ×1, parte ×1, material ×1 |
| `parabrisa` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `vidroTraseiro` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `vidroLateralDir` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `vidroLateralEsq` | extrusao ×2, intersectar ×1, parte ×1, material ×1 |
| `retrovisorDir` | cubo ×1, parte ×1, material ×1 |
| `retrovisorEsq` | cubo ×1, parte ×1, material ×1 |
| `escapamento` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `tampaDoFiltro` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `pivoDir` | parte ×1 |
| `bracoDir` | extrusao ×1, parte ×1, material ×1 |
| `pivoEsq` | parte ×1 |
| `bracoEsq` | extrusao ×1, parte ×1, material ×1 |
| `placaDaPa` | extrusao ×1, parte ×1, material ×1 |
| `tampoDaPa` | extrusao ×1, parte ×1, material ×1 |
| `denteCentro` | extrusao ×1, parte ×1, material ×1 |
| `denteDir1` | extrusao ×1, parte ×1, material ×1 |
| `denteEsq1` | extrusao ×1, parte ×1, material ×1 |
| `denteDir2` | extrusao ×1, parte ×1, material ×1 |
| `denteEsq2` | extrusao ×1, parte ×1, material ×1 |
| `denteDir3` | extrusao ×1, parte ×1, material ×1 |
| `denteEsq3` | extrusao ×1, parte ×1, material ×1 |
| `paraLamaTrasDir` | extrusao ×1, parte ×1, material ×1 |
| `paraLamaTrasEsq` | extrusao ×1, parte ×1, material ×1 |
| `paraLamaFrenteDir` | extrusao ×1, parte ×1, material ×1 |
| `paraLamaFrenteEsq` | extrusao ×1, parte ×1, material ×1 |
| `degrauDir` | cubo ×1, parte ×1, material ×1 |
| `degrauEsq` | cubo ×1, parte ×1, material ×1 |
| `eixoFrenteDir` | parte ×1 |
| `eixoFrenteEsq` | parte ×1 |
| `rodaTrasDir` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `aroTrasDir` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `cuboTrasDir` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `rodaTrasEsq` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `aroTrasEsq` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `cuboTrasEsq` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `rodaFrenteDir` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `aroFrenteDir` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `cuboFrenteDir` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `rodaFrenteEsq` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `aroFrenteEsq` | lathe ×1, parte ×1, material ×1, liso ×1 |
| `cuboFrenteEsq` | lathe ×1, parte ×1, material ×1, liso ×1 |

### Rodadas

Nenhuma rodada registrada.

### Escolhas de técnica, à mão

<!-- dossie:a-mao:peca:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- para-lama de trás a partir de x 861, contra 693 na fonte: não atravessa o bloco nem a cabine (`referencias/alvo.md`)
- eixos dianteiros de 44 mm, que a fonte não tem: prendem a roda da frente (`referencias/alvo.md`)
- faces para fora: em rodas, aros e cubos do lado esquerdo, na frente e atrás (seis corpos), o perfil do `lathe` do lado esquerdo era o do direito espelhado no eixo sem inverter a ordem dos pontos, e o corpo saía com as faces para dentro; o conserto de 2026-12-22 inverte a ordem junto com o espelho, com a mesma superfície, só o sentido das faces trocado (comparação da malha antes e depois e `guarda:acervo`, 2026-12-22)
<!-- dossie:a-mao:peca:fim -->

### Dívida conhecida, à mão

<!-- dossie:a-mao:peca.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- cabine e bloco 30 mm mais estreitos de cada lado na base, vão da roda da frente estimado e placas claras não modeladas: diferenças para a fonte listadas em `referencias/alvo.md`; a pessoa aprovou por imagem os 27 veículos do lote em 2026-10-20 (`docs/modelar/decisoes/PLANOS-ENCERRADOS.md`, plano dos veículos de referência livre); não se sabe se cada diferença desta lista foi mostrada a ela uma a uma
<!-- dossie:a-mao:peca.divida:fim -->
