# Dossiê: empilhadeira

Gerado por `npm run dossie -- empilhadeira` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- empilhadeira --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

- alinhamento: registro anterior ao formato: Decidido pela IA que conduz, por delegação da pessoa em 2026-11-09; cada decisão de forma passa pela crítica visual dela antes de a etapa ficar fixa. ([ALINHAMENTO.md](ALINHAMENTO.md))
- rascunho: registro anterior ao formato: Decidido pela IA que conduz, por delegação da pessoa em 2026-11-09; cada decisão de forma passa pela crítica visual dela antes de a etapa ficar fixa.

## Planos que cobrem a pasta

Nenhum plano na árvore cobre a pasta deste objeto.

## Parte `alca`

Pasta: `procedural/pecas/empilhadeira/partes/alca/`

- Objeto: as alças de acesso de uma empilhadeira de contrapeso de 2,5 t: um tubo de 30 mm atrás de cada coluna da frente do protetor, paralelo a ela, preso por dois braços, numa peça rígida presa ao protetor
- Escala: altura da alça, do braço de baixo ao de cima (rascunho, pela lateral), 670 mm
- Referências: `../../referencias/frente.ia.png`, `../../referencias/cima.ia.png`
- Partes do plano:
  - `alcas`: de cada lado, tubo redondo escuro de Ø 30: dois braços perpendiculares à face de trás da coluna da frente, a 0,2 mm dela, e o trecho paralelo à coluna, 110 mm atrás do eixo dela, com curvas de raio 30. Técnica declarada: tubo de seção redonda de 24 lados varrido por gaiolaVarrida (retas e arcos), fechado e tampado, um de cada lado
- Critérios de reprovação:
  - a alça solta da coluna da frente do protetor, ou entrando nela
  - a alça fora da largura da coluna, ou não paralela a ela
  - uma alça só, ou as duas do mesmo lado
  - cor trocada: a alça laranja ou cinza claro
  - o tubo de seção quadrada, ou o canto entre braço e tubo em quina ou chanfro em vez de curva

### Operações de `alca`

Passos da receita: 9. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `alcas` | subdivisao ×2, parte ×2, pincel ×2, liso ×2, publicarPorta ×1 |

### Rodadas de `alca`

| Rodada | Registrada | Medidas | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- |
| 1 | sem data | passou | 4 | 4 | sem decisão gravada |
| 2 | sem data | passou | 8 | 0 | sem decisão gravada |

Faces e tempo da execução: nenhuma rodada os gravou (`medidas.faces` e `medidas.segundos` entram nas rodadas registradas desde 2026-11-27; as anteriores não são reescritas).

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: A alça é peça própria presa ao protetor por posição, com afastamento 0,2 na normal da face de trás da coluna da frente. O fim de cada braço é a borda… | atrito: o protetor ganhou a concordância da dobra durante o trabalho e o braço de cima passou a cruzá-lo 19 mm: o fim…; o protetor, que está com o crítico, precisou da porta apoioDaAlcaEsquerda (sem mudar a malha) (e mais 3)
- rodada 2: nota: Tubo redondo de Ø 30 e 24 lados, varrido por gaiolaVarrida (reta, arco de raio 30, reta, arco, reta), fechado e tampado, um de cada lado. Os braços s… | atrito: a concordância que o protetor ganhou depois do rascunho ocupa o lugar do braço de cima do rascunho (y 1.820):…; o relato do modelador trouxe quatro pecas num texto so, e a rodada foi montada por quem conduz com o bloco de…

Defeitos da rodada 2, a última com veredito:

- nenhum

Observação do crítico: A forma bate com o prometido, mas as referências não mostram a alça. Na traseira montada ela não se distingue, e na direita pode encostar na caixa da lanterna e no bloco da coluna de direção.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão (`alca`)

<!-- dossie:a-mao:alca:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- Tubo redondo de Ø 30 e 24 lados, varrido por gaiolaVarrida (reta, arco de raio 30, reta, arco, reta), fechado e tampado, um de cada lado. Os braços são perpendiculares à face de trás da coluna, e a tampa de cada um fica paralela a ela, 0,2 mm atrás na normal (medido: 0,207 mm na horizontal) (nota de passagem da rodada 2)
<!-- dossie:a-mao:alca:fim -->

### Dívida conhecida, à mão (`alca`)

<!-- dossie:a-mao:alca.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- nenhuma registrada: o veredito da rodada 2 não lista defeito
<!-- dossie:a-mao:alca.divida:fim -->

## Parte `banco`

Pasta: `procedural/pecas/empilhadeira/partes/banco/`

- Objeto: o banco do operador de uma empilhadeira de contrapeso de 2,5 t: o assento estofado e o encosto, numa peça rígida assentada na tampa do motor da carcaça
- Escala: largura do assento (vista de cima, linhas 232 a 365), 500 mm
- Referências: `../../referencias/cima.ia.png`, `../../referencias/tras.ia.png`, `../../referencias/carcaca-lado.ia.png`
- Partes do plano:
  - `assento`: a almofada escura de 500 mm de largura, de z -725 a -1.210, com o topo em 1.143, cantos e bordas arredondados como estofado, e a base que segue a face de cima da tampa do motor. Técnica declarada: gaiola de laços em z (gaiolaPorLacos), tampada nas pontas, subdividida em dois níveis
  - `encosto`: o encosto escuro de 480 mm, com o pé assentado na almofada, de 1.135 a 1.500 mm, com a frente em curva contínua, a costa quase reta e os cantos e a quina da lateral arredondados. Técnica declarada: gaiola de laços em x (gaiolaPorLacos), cada laço a silhueta de lado com a frente em curva Catmull-Rom, tampada nas pontas, subdividida em dois níveis
- Critérios de reprovação:
  - o banco solto da tampa do motor, ou entrando nela
  - o encosto à frente da almofada, solto dela, ou cruzando as colunas de trás do protetor
  - o banco fora do centro da largura, ou mais largo que a tampa do motor
  - cor trocada: o estofado laranja ou cinza claro
  - a almofada com quina ou chanfro nos cantos, ou a frente do encosto em polígono

### Operações de `banco`

Passos da receita: 9. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `assento` | subdivisao ×1, parte ×1, pincel ×1, liso ×1, publicarPorta ×1 |
| `encosto` | subdivisao ×1, parte ×1, pincel ×1, liso ×1 |

### Rodadas de `banco`

| Rodada | Registrada | Medidas | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- |
| 1 | sem data | passou | 6 | 5 | sem decisão gravada |
| 2 | sem data | passou | 6 | 4 | sem decisão gravada |
| 3 | sem data | passou | 7 | 4 | sem decisão gravada |

Faces e tempo da execução: nenhuma rodada os gravou (`medidas.faces` e `medidas.segundos` entram nas rodadas registradas desde 2026-11-27; as anteriores não são reescritas).

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: A base do assento segue a tampa do motor medida na malha (a reta da lateral entrava 20 mm nela), 0,5 mm acima. O nó de z -950 é o ponto de apoioDoBan… | atrito: não há como cortar a peça pela face curva subdividida da vizinha: a base do assento saiu de sonda vertical na…; porta de plano numa face curva só passa no guarda:acervo com vértice a 0,1 mm: a porta foi para um nó da base… (e mais 3)
- rodada 2: nota: A almofada é uma gaiola de laços em z, subdividida em dois níveis, com laço no nó -950 para a porta. Onde a tampa faz bojo entre laços, a base sobe 1… | atrito: a almofada subdividida entrava 2,6 mm na tampa no nariz, porque a reta entre dois laços passa abaixo do bojo…; a face plana do lado do encosto sai com triângulos de sombra na luz rasante, que suaviza a 30 graus fixos e i… (e mais 5)
- rodada 3: nota: O encosto virou uma gaiola de laços em x, cada laço a silhueta de lado, subdividida em dois níveis. Nas pontas a silhueta encolhe em volta do meio do… | atrito: a gaiola de laços só dá raio largo nos cantos se os laços das pontas forem encolhidos à mão: com laços iguais…; o relato do modelador trouxe duas pecas num texto so, e a rodada foi montada por quem conduz com o bloco dest… (e mais 2)

Defeitos da rodada 3, a última com veredito:

- `assento`, espessura (menor): corpo da almofada, vista de lado
- `assento`, superficie (anguloso): canto inferior da extremidade da frente da almofada
- `assento`, uniao (afastado): base da almofada, extremidade da frente, sobre a tampa do motor
- `encosto`, superficie (segmentado): quina do topo traseiro do encosto

Observação do crítico: Forma coerente com o alvo e sem critério de reprovação acionado, mas abri só parte das vistas, e a comparação é só com referências de IA, que valem como caráter da forma. Confirmar a folga na base com vista mais próxima.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão (`banco`)

<!-- dossie:a-mao:banco:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- O encosto virou uma gaiola de laços em x, cada laço a silhueta de lado, subdividida em dois níveis. Nas pontas a silhueta encolhe em volta do meio do pé (0,85 na face e 0,96 a 20 mm dela), o que dá o raio largo nos cantos de cima e na quina da lateral (nota de passagem da rodada 3)
<!-- dossie:a-mao:banco:fim -->

### Dívida conhecida, à mão (`banco`)

<!-- dossie:a-mao:banco.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- `assento`, espessura: corpo da almofada, vista de lado: aparece no veredito da rodada 3 e nenhuma decisão da pessoa gravada o aceita nem o resolve
- `assento`, superficie: canto inferior da extremidade da frente da almofada: aparece no veredito da rodada 3 e nenhuma decisão da pessoa gravada o aceita nem o resolve
- `assento`, uniao: base da almofada, extremidade da frente, sobre a tampa do motor: aparece no veredito da rodada 3 e nenhuma decisão da pessoa gravada o aceita nem o resolve
- `encosto`, superficie: quina do topo traseiro do encosto: aparece no veredito da rodada 3 e nenhuma decisão da pessoa gravada o aceita nem o resolve
<!-- dossie:a-mao:banco.divida:fim -->

## Parte `canal-interno`

Pasta: `procedural/pecas/empilhadeira/partes/canal-interno/`

- Objeto: o canal interno da torre duplex de 3 m de uma empilhadeira de 2,5 t: os dois canais que sobem dentro dos externos, com a travessa de cima, recolhido
- Escala: altura do canal interno recolhido, do pé ao topo da torre, 1840 mm
- Referências: `../../referencias/frente.ia.png`, `../../referencias/cima.ia.png`
- Partes do plano:
  - `canaisInternos`: dois canais em U cinza de pé, de y 260 a 2.100, de x 198 a 288 e z 124 a 348 de cada lado, abertos para dentro, com a alma entre as abas do canal externo, e a travessa de cima entre as almas, de y 2.030 a 2.100 e z 124…. Técnica declarada: U extrudado em y e o espelho dele, unidos à travessa extrudada em y
- Critérios de reprovação:
  - o canal interno cruzando o canal externo, ou fora do U dele
  - o topo do interno fora do topo do externo, na torre recolhida
  - o canal sem o U aberto para dentro, ou sem a travessa de cima
  - cor trocada: o canal laranja ou escuro

### Operações de `canal-interno`

Passos da receita: 10. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `canaisInternos` | extrusao ×2, espelha ×1, unir ×2, parte ×1, pincel ×1, liso ×1, publicarPorta ×2 |

### Rodadas de `canal-interno`

| Rodada | Registrada | Medidas | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- |
| 1 | sem data | passou | 8 | 0 | sem decisão gravada |

Faces e tempo da execução: nenhuma rodada os gravou (`medidas.faces` e `medidas.segundos` entram nas rodadas registradas desde 2026-11-27; as anteriores não são reescritas).

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: As medidas saem da TABELA da torre com as folgas de 2 mm na alma e 4 mm em cada aba, o que reproduz o rascunho (x 198 a 288, z 124 a 348). A posição… | atrito: a montagem v5 só mede encaixe cilíndrico e assento anular: a guia vertical do canal interno não tem relação m…; o relato do modelador trouxe tres pecas num texto so, e a rodada foi montada por quem conduz com o bloco dest…

Defeitos da rodada 1, a última com veredito:

- nenhum

Observação do crítico: A forma bate com o prometido e com a referência frontal, sem defeito estrutural. A lista vazia não é aprovação, e o critério do topo do interno contra o do externo não pôde ser conferido nas vistas.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão (`canal-interno`)

<!-- dossie:a-mao:canal-interno:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- As medidas saem da TABELA da torre com as folgas de 2 mm na alma e 4 mm em cada aba, o que reproduz o rascunho (x 198 a 288, z 124 a 348). A posição põe a face da alma do canal esquerdo na face da alma do externo, afastada 2 mm (nota de passagem da rodada 1)
<!-- dossie:a-mao:canal-interno:fim -->

### Dívida conhecida, à mão (`canal-interno`)

<!-- dossie:a-mao:canal-interno.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- nenhuma registrada: o veredito da rodada 1 não lista defeito
<!-- dossie:a-mao:canal-interno.divida:fim -->

## Parte `carcaca`

Pasta: `procedural/pecas/empilhadeira/partes/carcaca/`

- Objeto: carcaça de empilhadeira de contrapeso a GLP, classe 2,5 t: o corpo rígido com chassi, contrapeso, capô, laterais, piso e paralamas, onde eixos, torre e protetor se prendem
- Escala: entre-eixos, do centro do cubo dianteiro ao do traseiro (ficha da classe 2,5 t), 1700 mm
- Referências: `../../referencias/carcaca-lado.ia.png`, `../../referencias/carcaca-cima.ia.png`, `../../referencias/carcaca-frente.ia.png`, `../../referencias/carcaca-tras.ia.png`
- Partes do plano:
  - `chassi`: duas chapas cinza do chassi atrás dos cubos dianteiros, de 266 a 327 mm do centro, até 100 mm à frente do eixo, e a travessa fina entre elas que recebe os pinos da torre. Técnica declarada: silhueta lateral extrudada em x e cruzada com o limite da frente, unida à travessa extrudada
  - `laterais`: o corpo laranja dos dois lados, com o arco da roda dianteira, o arco da traseira em círculo, a borda de cima em diagonal, o pé de canto redondo e o vão escuro sob o piso. Técnica declarada: silhueta lateral com arcos ajustados, extrudada e cruzada com a planta e a seção de frente; poços e vãos por subtrair
  - `furo`: o fundo escuro do furo elíptico da tampa de combustível, só do lado esquerdo de quem dirige (+x), 35 mm para dentro da face da lateral. Técnica declarada: elipse extrudada em x, chapa de 16 mm
  - `tunel`: o fundo escuro do vão sob o piso, entre as chapas do chassi (z -300 a -1.100, y 195 a 472), que de frente aparece entre os montantes do pé da torre. Técnica declarada: retângulo extrudado em z, chapa de 12 mm no fundo do vão
  - `paralamas`: as abas laranja de 37 mm sobre as rodas dianteiras, de 327 a 606 mm, com o canto da frente arredondado em planta e a ponta redonda de frente, a faixa da frente e a beira sobre o arco. Técnica declarada: silhueta lateral cruzada com a planta e a seção de frente, unida à faixa e às beiras extrudadas
  - `piso`: o piso cinza do operador a 765 mm, entre os tapetes de 400 mm de meia largura, com a rampa até o painel e o rebaixo dos cilindros de inclinação. Técnica declarada: silhueta lateral extrudada em x, rebaixos por subtrair
  - `tapete`: o tapete escuro do piso, chapa de 10 mm de z -340 a -667, 5 mm por dentro do piso de cada lado. Técnica declarada: quadrilátero lateral extrudado em x
  - `degraus`: os dois degraus cinza antiderrapantes dos lados, a 490 mm, e a rampa que sobe da borda diagonal da lateral até as colunas, com a planta da vista de cima. Técnica declarada: silhueta lateral extrudada em x, a rampa cruzada com a planta
  - `painel`: o anteparo escuro inclinado à frente do posto, de 760 a 915 mm, com a planta que recolhe para trás, os cantos da frente recolhidos a 415 mm e o rebaixo dos cilindros. Técnica declarada: corpo de laços pelas três vistas, subdividido, com cortes por subtrair
  - `tampaMotor`: a tampa cinza arredondada sobre o motor, base do banco, com o nariz redondo em planta, o ombro redondo de frente e o encosto até as colunas. Técnica declarada: corpo de laços pelas três vistas, subdividido, com vinco na base e nas quinas de trás
  - `colunas`: os montantes cinza atrás da tampa do motor, de 516 mm de meia largura, onde se apoiam os pés de trás do protetor. Técnica declarada: silhueta lateral extrudada em x
  - `pocoTraseiro`: o fundo escuro do poço traseiro entre as rodas de trás e o forro escuro de 15 mm por dentro do arco das laterais, de 360 a 590 mm do centro. Técnica declarada: retângulo lateral extrudado unido ao anel do arco cruzado com a seção do corpo
  - `capo`: a caixa laranja de trás, de 1.193 mm, com o canto traseiro arredondado em planta, o ombro chanfrado, o vão da grade e a borda rebaixada de 16 mm em volta dele. Técnica declarada: corpo de laços pelas três vistas, subdividido, com o vão e a borda por subtrair
  - `grade`: a moldura cinza em U da grade do radiador no vão do capô, logo abaixo da tampa, com as aletas entre os quatro furos, acompanhando a curva da planta. Técnica declarada: corpo de laços pela rampa do vão, subdividido, com os furos por subtrair
  - `fundoGrade`: o fundo escuro atrás da moldura da grade, a mesma rampa recuada 70 a 320 mm, visível pelos furos. Técnica declarada: corpo de laços pela rampa do vão, subdividido
  - `tampa`: a tampa cinza do alto do capô, a 1.150 mm, com a aba de trás que acompanha a curva da planta e passa sobre a grade. Técnica declarada: corpo de laços pelas três vistas, subdividido, com a face de trás no recuo inteiro da planta
  - `contrapeso`: o bloco cinza de baixo, atrás, de 221 a 645 mm, com os lados côncavos, a faixa de cima reta, o rasgo do pino de reboque, os rebaixos e o poço das rodas traseiras. Técnica declarada: corpo de laços pelas três vistas, subdividido, com vinco na faixa; rebaixos e poços por subtrair
  - `fundoRasgo`: o fundo escuro do rasgo do pino de reboque, 90 mm para dentro da face de trás do contrapeso. Técnica declarada: contorno de cantos redondos extrudado em z, chapa de 12 mm
  - `fundoNicho`: o fundo escuro do nicho do pino, abaixo do rasgo, 95 mm para dentro da face de trás do contrapeso. Técnica declarada: contorno de cantos redondos extrudado em z, chapa de 12 mm
  - `pino`: o pino cinza de reboque, de 28 mm de lado, em pé no nicho do contrapeso. Técnica declarada: quadrado extrudado em y
  - `trinco`: o trinco cinza do contrapeso, de 242 mm de largura, que sai do rebaixo de cima. Técnica declarada: retângulo extrudado em y
- Critérios de reprovação:
  - proporção que não lê como carcaça de empilhadeira de 2,5 t: capô estreito, contrapeso raso ou piso alto demais
  - arco de roda que não deixa o pneu com folga em volta, ou o poço que não chega ao lado de dentro do pneu
  - parte que sai por fora da caixa do capô ou da aba do paralama na vista de frente ou de trás
  - fresta aberta entre as partes da carcaça, que é uma peça rígida (capô e laterais, colunas e capô, contrapeso e capô)
  - o canto de trás do capô reto em planta, ou as faces da lataria com amassado ou ondulação na luz rasante
  - cor de parte trocada: o laranja da lataria no piso, no chassi ou no contrapeso, ou o fundo escuro aparecendo laranja
  - o furo da tampa de combustível do lado direito de quem dirige, ou dos dois lados

### Operações de `carcaca`

Passos da receita: 181. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `chassi` | extrusao ×4, unir ×2, intersectar ×1, parte ×1, pincel ×1, liso ×1 |
| `paralamas` | extrusao ×9, intersectar ×2, unir ×1, parte ×1, pincel ×1, liso ×1, publicarPorta ×2 |
| `laterais` | extrusao ×15, intersectar ×3, arredondarCostura ×1, parte ×3, unir ×1, subtrair ×1, pincel ×1, liso ×1, publicarPorta ×1 |
| `furo` | extrusao ×1, parte ×1, pincel ×1, liso ×1 |
| `tunel` | extrusao ×1, parte ×1, pincel ×1, liso ×1 |
| `piso` | extrusao ×3, subtrair ×1, parte ×1, pincel ×1, liso ×1 |
| `tapete` | extrusao ×1, parte ×1, pincel ×1, liso ×1 |
| `degraus` | extrusao ×6, intersectar ×2, unir ×1, parte ×1, pincel ×1, liso ×1 |
| `painel` | extrusao ×4, subdivisao ×1, subtrair ×1, parte ×1, pincel ×1, liso ×1, publicarPorta ×1 |
| `tampaMotor` | subdivisao ×1, parte ×1, pincel ×1, liso ×1, publicarPorta ×1 |
| `colunas` | extrusao ×1, parte ×1, pincel ×1, liso ×1, publicarPorta ×2 |
| `pocoTraseiro` | extrusao ×9, subtrair ×2, intersectar ×2, unir ×1, parte ×1, pincel ×1, liso ×1 |
| `capo` | subdivisao ×2, extrusao ×3, subtrair ×2, parte ×1, pincel ×1, liso ×1 |
| `grade` | extrusao ×4, subdivisao ×1, subtrair ×1, parte ×1, pincel ×1, liso ×1 |
| `fundoGrade` | subdivisao ×1, parte ×1, pincel ×1, liso ×1 |
| `tampa` | subdivisao ×1, parte ×1, pincel ×1, liso ×1, publicarPorta ×2 |
| `contrapeso` | subdivisao ×1, extrusao ×7, subtrair ×1, parte ×1, pincel ×1, liso ×1, publicarPorta ×1 |
| `fundoRasgo` | extrusao ×1, parte ×1, pincel ×1, liso ×1 |
| `fundoNicho` | extrusao ×1, parte ×1, pincel ×1, liso ×1 |
| `pino` | extrusao ×1, parte ×1, pincel ×1, liso ×1 |
| `trinco` | extrusao ×1, parte ×1, pincel ×1, liso ×1 |

### Rodadas de `carcaca`

| Rodada | Registrada | Medidas | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- |
| 1 | sem data | passou | 6 | 5 | sem decisão gravada |
| 2 | sem data | passou | 6 | 5 | sem decisão gravada |
| 3 | sem data | passou | 6 | 4 | sem decisão gravada |

Faces e tempo da execução: nenhuma rodada os gravou (`medidas.faces` e `medidas.segundos` entram nas rodadas registradas desde 2026-11-27; as anteriores não são reescritas).

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: A forma ficou igual a do rascunho aprovado, sem redesenho; cada medida esta na TABELA com a fonte, e os rascunhos chamam montarCarcacaEmMm. A carcaca… | atrito: npm run etapas quebra em assinaturaDaForma: o subtrair sobre a gaiola subdividida deixa face.quebras com vert…; o formato v5 recusa instancia sem receita, e a montagem nao pode nomear as etapas seguintes antes de elas ter… (e mais 5)
- rodada 2: nota: A carcaca segue sem porta. Os encaixes do eixo dianteiro foram mantidos: o teto do vao do chassi e o mesmo e a parede da frente foi a 88 mm, longe do… | atrito: arredondarCostura convexas e fragil: raio 25 com 8 paineis deixava lasca, e 24 paineis so passa com raio 22 o…; depois do arredondarCostura a origem do intersectar nao inclui a concordancia; para a booleana seguinte foi p… (e mais 8)
- rodada 3: nota: tampaMotor: as estacoes acabam em 1060 e pulam de 1000 para 1030 porque, no banco quase plano, laco a cada 6 mm com a frente andando 200 mm dava degr… | atrito: lacosPelasVistas so faz lacos horizontais; um topo quase plano e inclinado vira degraus, e nada avisa a dista…; cantos 'fixos' resolvia a ponta dos lacos curtos do encosto mas achatava o nariz redondo da frente; nao ha op… (e mais 6)

Defeitos da rodada 3, a última com veredito:

- `colunas`, superficie (anguloso): laje atrás da tampa do motor
- `contrapeso`, uniao (afastado): borda de cima do contrapeso sob a borda de baixo do capô
- `laterais`, superficie (facetado): painel da rampa diagonal e anel do arco da roda dianteira
- `pocoTraseiro`, ausencia (faltando): poço atrás do arco da lateral, onde o alvo mostra eixo e roda

Observação do crítico: Lê como carcaça de empilhadeira e a silhueta lateral bate, mas capô e contrapeso estão separados, o poço traseiro está vazio e a chapa da lateral mostra triangulação na luz rasante.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão (`carcaca`)

<!-- dossie:a-mao:carcaca:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- tampaMotor: as estacoes acabam em 1060 e pulam de 1000 para 1030 porque, no banco quase plano, laco a cada 6 mm com a frente andando 200 mm dava degraus, e o laco estreito de 1068 dobrava a borda de trás. A tampa ficou 8 mm mais baixa. vincoDeTras esvai de 1000 a 1045 e cantoDeTras de 40 mm arredonda o canto de trás em planta. cantos 'fixos' foi testado e achatou o nariz, entao ficou o padrao. pocoTraseiro nao mudou: o forro de 15 mm, de x 360 a 590, ja existe (nota de passagem da rodada 3)
<!-- dossie:a-mao:carcaca:fim -->

### Dívida conhecida, à mão (`carcaca`)

<!-- dossie:a-mao:carcaca.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- `colunas`, superficie: laje atrás da tampa do motor: aparece no veredito da rodada 3 e nenhuma decisão da pessoa gravada o aceita nem o resolve
- `contrapeso`, uniao: borda de cima do contrapeso sob a borda de baixo do capô: aparece no veredito da rodada 3 e nenhuma decisão da pessoa gravada o aceita nem o resolve
- `laterais`, superficie: painel da rampa diagonal e anel do arco da roda dianteira: aparece no veredito da rodada 3 e nenhuma decisão da pessoa gravada o aceita nem o resolve
- `pocoTraseiro`, ausencia: poço atrás do arco da lateral, onde o alvo mostra eixo e roda: aparece no veredito da rodada 3 e nenhuma decisão da pessoa gravada o aceita nem o resolve
<!-- dossie:a-mao:carcaca.divida:fim -->

## Parte `carro`

Pasta: `procedural/pecas/empilhadeira/partes/carro/`

- Objeto: o carro porta-garfos da torre duplex de uma empilhadeira de 2,5 t, com a grade de carga, embaixo, na pose de transporte: a placa à frente da torre, os montantes que correm por dentro dos canais internos e a grade sobre a placa
- Escala: largura do carro porta-garfos (TABELA do alinhamento, classe II), 1000 mm
- Referências: `../../referencias/frente.ia.png`, `../../referencias/cima.ia.png`
- Partes do plano:
  - `placaGarfos`: placa quase preta de 1.000 mm em z 430 a 480: barras em y 170 a 240 e 540 a 640, chapas de 30 mm nas pontas, montantes em x 140 a 195 e z 235 a 430, de y 170 a 640, e a travessa entre eles em z 235 a 300, y 590 a 640. Técnica declarada: caixas extrudadas em y: as duas barras, o montante unido à chapa da ponta e o espelho dele, e a travessa, unidos
  - `gradeCarga`: o quadro quase preto de 1.000 mm sobre a barra de cima, de z 445 a 480, com os montantes de 30 mm nas pontas, de y 640 a 1.230, a barra de cima de 1.200 a 1.230 e a do meio de 890 a 910. Técnica declarada: caixas extrudadas em y: o montante e o espelho dele unidos às duas barras
- Critérios de reprovação:
  - o carro fora do centro da largura, ou mais estreito que a torre
  - os montantes de trás cruzando os canais internos ou fora deles
  - a grade solta da placa, ou mais estreita que ela
  - o carro alto demais para a pose de transporte, com os garfos fora do chão
  - cor trocada: o carro laranja ou cinza claro

### Operações de `carro`

Passos da receita: 24. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `placaGarfos` | extrusao ×5, unir ×3, espelha ×1, parte ×1, pincel ×1, liso ×1, publicarPorta ×3 |
| `gradeCarga` | extrusao ×3, espelha ×1, unir ×2, parte ×1, pincel ×1, liso ×1 |

### Rodadas de `carro`

| Rodada | Registrada | Medidas | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- |
| 1 | sem data | passou | 7 | 2 | sem decisão gravada |

Faces e tempo da execução: nenhuma rodada os gravou (`medidas.faces` e `medidas.segundos` entram nas rodadas registradas desde 2026-11-27; as anteriores não são reescritas).

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: Referencial da máquina, pose identidade. As chapas das pontas entram 1 mm nas barras para a malha fechar. O montante sai da ponta da aba do canal int… | atrito: a placa do rascunho tinha as chapas das pontas encostadas face a face nas barras e a união deixava 24 arestas…; a auditoria da montagem dá a face de trás da haste sobre a face das barras como interpenetração sem profundid… (e mais 3)

Defeitos da rodada 1, a última com veredito:

- `gradeCarga`, superficie (anguloso): montantes e barras do quadro, em todas as arestas
- `placaGarfos`, uniao (afastado): montantes traseiros, trecho que entra na torre (z 235 a 353)

Observação do crítico: Estrutura, centro, largura e cor batem com a referência. Ficou sem confirmação visual o posicionamento dos montantes nos canais, e a superfície é só caixa de aresta viva.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão (`carro`)

<!-- dossie:a-mao:carro:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- Referencial da máquina, pose identidade. As chapas das pontas entram 1 mm nas barras para a malha fechar (nota de passagem da rodada 1)
<!-- dossie:a-mao:carro:fim -->

### Dívida conhecida, à mão (`carro`)

<!-- dossie:a-mao:carro.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- `gradeCarga`, superficie: montantes e barras do quadro, em todas as arestas: aparece no veredito da rodada 1 e nenhuma decisão da pessoa gravada o aceita nem o resolve
- `placaGarfos`, uniao: montantes traseiros, trecho que entra na torre (z 235 a 353): aparece no veredito da rodada 1 e nenhuma decisão da pessoa gravada o aceita nem o resolve
<!-- dossie:a-mao:carro.divida:fim -->

## Parte `cilindro-elevacao`

Pasta: `procedural/pecas/empilhadeira/partes/cilindro-elevacao/`

- Objeto: o cilindro de elevação livre, no centro da torre de uma empilhadeira de 2,5 t, entre os canais: camisa, haste e cabeça das correntes, recolhido
- Escala: altura do cilindro recolhido, do fundo da camisa ao topo da cabeça, 1230 mm
- Referências: `../../referencias/frente.ia.png`, `../../referencias/cima.ia.png`
- Partes do plano:
  - `cilindroElevacao`: a camisa escura de Ø 60, de pé, do fundo plano a 840 mm. Técnica declarada: círculo de 96 lados extrudado em y
  - `hasteElevacao`: a haste cromada de Ø 36, do topo da camisa a 1.190 mm do fundo. Técnica declarada: círculo de 96 lados extrudado em y
  - `cabecaElevacao`: a cabeça cinza em caixa de 160 mm de largura, 40 de altura e 90 de fundo (30 atrás e 60 à frente do eixo), sobre a ponta da haste. Técnica declarada: retângulo extrudado em y
- Critérios de reprovação:
  - o cilindro fora do centro da largura da torre, ou cruzando a travessa de baixo ou o bojo do diferencial
  - a camisa sem assentar na travessa de baixo
  - a haste tão grossa quanto a camisa, ou a cabeça mais estreita que ela
  - cor trocada: a camisa clara ou a haste escura

### Operações de `cilindro-elevacao`

Passos da receita: 14. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `cilindroElevacao` | extrusao ×1, parte ×1, pincel ×1, liso ×1, publicarPorta ×1 |
| `hasteElevacao` | extrusao ×1, parte ×1, pincel ×1, liso ×1 |
| `cabecaElevacao` | extrusao ×1, parte ×1, pincel ×1, liso ×1, publicarPorta ×1 |

### Rodadas de `cilindro-elevacao`

| Rodada | Registrada | Medidas | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- |
| 1 | sem data | passou | 8 | 0 | sem decisão gravada |

Faces e tempo da execução: nenhuma rodada os gravou (`medidas.faces` e `medidas.segundos` entram nas rodadas registradas desde 2026-11-27; as anteriores não são reescritas).

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: Receita por operações, com origem no centro do fundo da camisa; a montagem a põe no assento da torre (0, 210, 190). A porta é só o assento; a cabeça,… | atrito: a família cilindro-hidraulico não cobre o cilindro de elevação livre: exige olhal nas duas pontas, eixo em x…; o relato do modelador trouxe tres pecas num texto so, e a rodada foi montada por quem conduz com o bloco dest…

Defeitos da rodada 1, a última com veredito:

- nenhum

Observação do crítico: Proporções, cores, centralização e assentamento na travessa batem; cabeça e topo da camisa são lisos, sem a roldana e o ressalto da referência, e as vistas não mostram a profundidade em relação ao bojo do diferencial.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão (`cilindro-elevacao`)

<!-- dossie:a-mao:cilindro-elevacao:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- Receita por operações, com origem no centro do fundo da camisa; a montagem a põe no assento da torre (0, 210, 190). A porta é só o assento; a cabeça, onde as correntes se prendem, ainda não tem porta e fica para a etapa das correntes (nota de passagem da rodada 1)
<!-- dossie:a-mao:cilindro-elevacao:fim -->

### Dívida conhecida, à mão (`cilindro-elevacao`)

<!-- dossie:a-mao:cilindro-elevacao.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- nenhuma registrada: o veredito da rodada 1 não lista defeito
<!-- dossie:a-mao:cilindro-elevacao.divida:fim -->

## Parte `cilindro-inclinacao`

Pasta: `procedural/pecas/empilhadeira/partes/cilindro-inclinacao/`

- Objeto: um cilindro de inclinação da torre de uma empilhadeira de 2,5 t, deitado ao longo da máquina, da carcaça à orelha da torre, na pose de transporte: camisa e haste
- Escala: comprimento do cilindro, do fundo da camisa à ponta da haste, 210 mm
- Referências: `../../referencias/carcaca-lado.ia.png`, `../../referencias/carcaca-frente.ia.png`, `../../referencias/cima.ia.png`
- Partes do plano:
  - `cilindroInclinacao`: a camisa cinza de Ø 90 e 165 mm, deitada ao longo de z, atrás da haste. Técnica declarada: círculo de 96 lados extrudado em z
  - `hasteInclinacao`: a haste cromada de Ø 44 e 45 mm, no eixo da camisa, da face da frente dela à ponta reta. Técnica declarada: círculo de 96 lados extrudado em z
- Critérios de reprovação:
  - o cilindro fora do rebaixo do painel da carcaça, ou cruzando o painel, o piso ou a lateral
  - a ponta da haste solta da orelha da torre, ou atravessando-a
  - o cilindro inclinado ou fora do comprimento da máquina na pose de transporte
  - a haste tão grossa quanto a camisa
  - cor trocada: a camisa laranja ou a haste escura

### Operações de `cilindro-inclinacao`

Passos da receita: 9. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `cilindroInclinacao` | extrusao ×1, parte ×1, pincel ×1, liso ×1 |
| `hasteInclinacao` | extrusao ×1, parte ×1, pincel ×1, liso ×1, publicarPorta ×1 |

### Rodadas de `cilindro-inclinacao`

| Rodada | Registrada | Medidas | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- |
| 1 | sem data | passou | 7 | 2 | sem decisão gravada |

Faces e tempo da execução: nenhuma rodada os gravou (`medidas.faces` e `medidas.segundos` entram nas rodadas registradas desde 2026-11-27; as anteriores não são reescritas).

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: Receita por operações, eixo em z, origem sob a ponta da haste e y igual ao raio da camisa, para nada ficar abaixo do chão. Posto pela ponta da haste… | atrito: a família cilindro-hidraulico tem 32 lados fixos, olhal nas duas pontas e exige 341 mm entre pinos para o cur…; a porta de origem espelhada leva a mão espelhada e o assento anular a recusa; a orelha direita não tinha orig… (e mais 3)

Defeitos da rodada 1, a última com veredito:

- `cilindroInclinacao`, uniao (atravessando): fundo da camisa, onde entra na parede escura da carcaça
- `hasteInclinacao`, uniao (atravessando): ponta da haste, no encontro com a orelha da torre

Observação do crítico: A peça isolada bate com as medidas e as cores prometidas, mas as vistas montadas escondem quase toda a camisa; as referências não mostram o cilindro, então a comparação com o alvo é só de caráter e posição geral.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão (`cilindro-inclinacao`)

<!-- dossie:a-mao:cilindro-inclinacao:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- Receita por operações, eixo em z, origem sob a ponta da haste e y igual ao raio da camisa, para nada ficar abaixo do chão. Posto pela ponta da haste na face de trás da orelha, de cada lado transladado (nota de passagem da rodada 1)
<!-- dossie:a-mao:cilindro-inclinacao:fim -->

### Dívida conhecida, à mão (`cilindro-inclinacao`)

<!-- dossie:a-mao:cilindro-inclinacao.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- `cilindroInclinacao`, uniao: fundo da camisa, onde entra na parede escura da carcaça: aparece no veredito da rodada 1 e nenhuma decisão da pessoa gravada o aceita nem o resolve
- `hasteInclinacao`, uniao: ponta da haste, no encontro com a orelha da torre: aparece no veredito da rodada 1 e nenhuma decisão da pessoa gravada o aceita nem o resolve
<!-- dossie:a-mao:cilindro-inclinacao.divida:fim -->

## Parte `coluna-direcao`

Pasta: `procedural/pecas/empilhadeira/partes/coluna-direcao/`

- Objeto: a coluna de direção de uma empilhadeira de contrapeso de 2,5 t, inclinada 36 graus para trás desde o painel, com os três pedais na rampa do painel e as três alavancas do sistema hidráulico, numa peça rígida presa à carcaça
- Escala: comprimento da coluna, da face de cima do painel (y 915, z -110) ao meio do cubo do volante (y 1.410, z -473), 614 mm
- Referências: `../../referencias/cima.ia.png`, `../../referencias/frente.ia.png`, `../../referencias/carcaca-lado.ia.png`
- Partes do plano:
  - `colunaDirecao`: a capa escura de 110 por 110 mm, cantos de 20, que sai da face de cima do painel em z -110 inclinada 36 graus para trás, e o eixo de raio 22 até o cubo do volante. Técnica declarada: contorno de cantos redondos e círculo de 96 lados extrudados em y, unidos, girados em torno de x no pivô, menos o bloco abaixo da face do painel
  - `pedais`: três pedais escuros na rampa do painel: sapatas de 140 mm ao longo dela e 22 de espessura, 8 mm acima dela, com a haste até ela; o acelerador à direita (-x), o freio e a aproximação à esquerda. Técnica declarada: quadriláteros laterais na rampa extrudados em x, unidos
  - `alavancas`: três alavancas escuras à direita do volante, hastes de 14 mm de pé na face de cima do painel até 1.130 mm, com o manípulo de 36 mm. Técnica declarada: quadrado e contorno de cantos redondos extrudados em y, unidos
- Critérios de reprovação:
  - a coluna de pé na vertical, inclinada para a frente, ou fora do meio da largura
  - a coluna entrando no painel ou solta dele
  - os pedais fora da rampa do painel, entrando nela, ou o acelerador do lado esquerdo
  - as alavancas à esquerda do volante, ou soltas da face de cima do painel
  - cor trocada: a coluna, os pedais ou as alavancas laranja

### Operações de `coluna-direcao`

Passos da receita: 37. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `colunaDirecao` | extrusao ×3, unir ×1, rotaciona ×1, subtrair ×1, parte ×1, pincel ×1, liso ×1, publicarPorta ×2 |
| `pedais` | extrusao ×6, unir ×4, parte ×1, pincel ×1, liso ×1 |
| `alavancas` | extrusao ×6, unir ×4, parte ×1, pincel ×1, liso ×1 |

### Rodadas de `coluna-direcao`

| Rodada | Registrada | Medidas | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- |
| 1 | sem data | passou | 8 | 0 | sem decisão gravada |

Faces e tempo da execução: nenhuma rodada os gravou (`medidas.faces` e `medidas.segundos` entram nas rodadas registradas desde 2026-11-27; as anteriores não são reescritas).

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: Pedais e alavancas ficaram aqui pela regra da peça rígida: não há junta entre eles e a coluna. O pé da coluna é cortado 0,5 mm acima do apoio do pain… | atrito: rotaciona não leva a interface da porta junto (só espelha e arranja levam): as portas da coluna girada são de…; a porta de cilindro precisa de vértice no plano do centro: o centro do eixoDoVolante ficou no topo do eixo, c… (e mais 1)

Defeitos da rodada 1, a última com veredito:

- nenhum

Observação do crítico: Nenhum defeito estrutural visto nas vistas abertas; o encontro capa-eixo na luz rasante parece vão mas aparece encostado nas vistas normais, e as referências não dão medida da coluna isolada.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão (`coluna-direcao`)

<!-- dossie:a-mao:coluna-direcao:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- Pedais e alavancas ficaram aqui pela regra da peça rígida: não há junta entre eles e a coluna. O pé da coluna é cortado 0,5 mm acima do apoio do painel (914,6 medido; o mais alto sob a capa é 914,7) (nota de passagem da rodada 1)
<!-- dossie:a-mao:coluna-direcao:fim -->

### Dívida conhecida, à mão (`coluna-direcao`)

<!-- dossie:a-mao:coluna-direcao.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- nenhuma registrada: o veredito da rodada 1 não lista defeito
<!-- dossie:a-mao:coluna-direcao.divida:fim -->

## Parte `correntes`

Pasta: `procedural/pecas/empilhadeira/partes/correntes/`

- Objeto: as correntes de elevação da torre duplex de uma empilhadeira de 2,5 t, com o carro embaixo, na pose de transporte: as do cilindro de elevação livre e as do canal interno, de pé, até o carro
- Escala: comprimento das correntes do canal, da travessa de cima do canal interno ao topo dos montantes do carro, 1460 mm
- Referências: `../../referencias/frente.ia.png`
- Partes do plano:
  - `correntes`: quatro fitas escuras de pé: duas de 15 x 12 mm em x 143 a 158 de cada lado, de y 640 a 2.100, na frente da travessa do canal interno (z 350), e duas de 12 x 12 mm em x 54 a 66, de y 640 a 1.440, na frente da cabeça do c…. Técnica declarada: caixas extrudadas em y, cada uma unida ao espelho dela, e os dois pares unidos
- Critérios de reprovação:
  - as correntes soltas do carro, da cabeça do cilindro ou da travessa do canal interno
  - as correntes atravessando os canais, o cilindro ou a grade
  - as correntes fora do centro da largura, ou grossas como uma barra
  - cor trocada: as correntes claras ou laranja

### Operações de `correntes`

Passos da receita: 11. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `correntes` | extrusao ×2, espelha ×2, unir ×3, parte ×1, pincel ×1, liso ×1, publicarPorta ×1 |

### Rodadas de `correntes`

| Rodada | Registrada | Medidas | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- |
| 1 | sem data | passou | 8 | 0 | sem decisão gravada |

Faces e tempo da execução: nenhuma rodada os gravou (`medidas.faces` e `medidas.segundos` entram nas rodadas registradas desde 2026-11-27; as anteriores não são reescritas).

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: Referencial da máquina, posta pela face de trás das fitas do cilindro na porta cabeca. Todas as alturas e faces vêm das receitas do canal interno, do… | atrito: a cabeça do cilindro de elevação não tinha porta; ganhou a porta plana cabeca sem mudar a malha; o pedido fala em duas correntes da cabeça ao carro e o rascunho tem quatro fitas; ficaram as quatro (e mais 1)

Defeitos da rodada 1, a última com veredito:

- nenhum

Observação do crítico: Quatro fitas escuras no lugar certo, sem travessia nem ponta no ar; só falta a textura de elos do alvo, e lista vazia não é aprovação.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão (`correntes`)

<!-- dossie:a-mao:correntes:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- Referencial da máquina, posta pela face de trás das fitas do cilindro na porta cabeca. Todas as alturas e faces vêm das receitas do canal interno, do cilindro, da torre e do carro (nota de passagem da rodada 1)
<!-- dossie:a-mao:correntes:fim -->

### Dívida conhecida, à mão (`correntes`)

<!-- dossie:a-mao:correntes.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- nenhuma registrada: o veredito da rodada 1 não lista defeito
<!-- dossie:a-mao:correntes.divida:fim -->

## Parte `eixo-dianteiro`

Pasta: `procedural/pecas/empilhadeira/partes/eixo-dianteiro/`

- Objeto: eixo dianteiro motriz de empilhadeira de contrapeso de 2,5 t: o tubo com o diferencial, preso sob as chapas do chassi, e os dois cubos onde as rodas dianteiras giram
- Escala: distância entre as faces de fora dos dois flanges dos cubos (bitola do assento das rodas), 926 mm
- Referências: `../../referencias/carcaca-frente.ia.png`, `../../referencias/carcaca-lado.ia.png`, `../../referencias/frente.ia.png`
- Partes do plano:
  - `eixoDianteiro`: tubo escuro de Ø 150 de -404 a 404 mm com o bojo do diferencial de Ø 300 (de -120 a 120, em cone até 190) e, de cada lado, o assento de 270 a 323 mm que sobe do tubo até 0,5 mm do teto do entalhe do chassi. Técnica declarada: revolução em torno de x (96 lados) unida aos dois assentos extrudados em x
  - `cubosDianteiros`: de cada lado, o flange cinza de Ø 220 de 404 a 463 mm do centro e a tampa de Ø 100 de 463 a 516. Técnica declarada: revolução em torno de x (96 lados), uma por lado, unidas
- Critérios de reprovação:
  - o eixo fora do eixo dos poços dianteiros da carcaça, ou as rodas que ele leva cruzando o poço ou a aba do paralama
  - o assento atravessando o teto do entalhe das chapas do chassi, ou o tubo cruzando as chapas
  - cubo sem o flange largo onde a roda assenta, ou sem a tampa saindo pelo furo do disco da roda
  - o bojo do diferencial fora do meio, entre as chapas do chassi
  - cor trocada: o tubo cinza ou o cubo escuro

### Operações de `eixo-dianteiro`

Passos da receita: 18. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `eixoDianteiro` | lathe ×1, extrusao ×2, unir ×1, parte ×1, pincel ×1, liso ×1, publicarPorta ×3 |
| `cubosDianteiros` | lathe ×2, unir ×1, parte ×1, pincel ×1, liso ×1, publicarPorta ×2 |

### Rodadas de `eixo-dianteiro`

| Rodada | Registrada | Medidas | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- |
| 1 | sem data | passou | 7 | 3 | sem decisão gravada |
| 2 | sem data | passou | 6 | 2 | sem decisão gravada |

Faces e tempo da execução: nenhuma rodada os gravou (`medidas.faces` e `medidas.segundos` entram nas rodadas registradas desde 2026-11-27; as anteriores não são reescritas).

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: Porta da carcaca na parede do poco direito (tampa do corte, x -377), da parede a parede; o vinculo leva 754 ao eixo, que poe um anel colinear no tubo… | atrito: familia roda-pneu limita o ombro a 9 mm (CHANFRO_MAXIMO_DO_OMBRO_MM) e faz o flanco reto: o pneu industrial a…; desvio da familia vai so ate -0,6: para o offset de 79 mm foi preciso um cubo de 30 mm; com cubo mais estreit… (e mais 7)
- rodada 2: nota: O defeito facetado pedia mais lados na revolucao: so lados mudou, de 48 para 96, e a caixa das duas partes ficou identica. O assento ficou como estav… | atrito: rodada 2, assento sem contato visivel: mesma atribuicao da rodada 1, a ferramenta; o perfil segue o teto do e…; rodada 2, cubo liso sem porca: atribuido ao plano; o PLANO promete flange e tampa, e a referencia de IA mostr… (e mais 1)

Defeitos da rodada 2, a última com veredito:

- `cubosDianteiros`, superficie (anguloso): tampa e flange, ponta externa de cada lado
- `eixoDianteiro`, uniao (afastado): assentos em x=±270..323, topo do bloco sobre o tubo

Observação do crítico: Conjunto coerente em proporção e cor, mas assento sem contato verificável com o chassi e cubo simplificado; cruzamento roda/paralama e a maior parte das rasantes não foram avaliados.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão (`eixo-dianteiro`)

<!-- dossie:a-mao:eixo-dianteiro:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- O defeito facetado pedia mais lados na revolucao: so lados mudou, de 48 para 96, e a caixa das duas partes ficou identica. O assento ficou como estava, porque os dois defeitos dele foram atribuidos a ferramenta (nota de passagem da rodada 2)
<!-- dossie:a-mao:eixo-dianteiro:fim -->

### Dívida conhecida, à mão (`eixo-dianteiro`)

<!-- dossie:a-mao:eixo-dianteiro.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- `cubosDianteiros`, superficie: tampa e flange, ponta externa de cada lado: aparece no veredito da rodada 2 e nenhuma decisão da pessoa gravada o aceita nem o resolve
- `eixoDianteiro`, uniao: assentos em x=±270..323, topo do bloco sobre o tubo: aparece no veredito da rodada 2 e nenhuma decisão da pessoa gravada o aceita nem o resolve
<!-- dossie:a-mao:eixo-dianteiro.divida:fim -->

## Parte `eixo-traseiro`

Pasta: `procedural/pecas/empilhadeira/partes/eixo-traseiro/`

- Objeto: eixo traseiro direcional de empilhadeira de 2,5 t, articulado no meio sob o contrapeso: a viga com o olhal e o suporte do pino de articulação, as mangas que esterçam, os cubos e a barra de direção, rodas retas
- Escala: distância entre as faces de fora dos dois flanges dos cubos traseiros (o assento das rodas traseiras), 1100 mm
- Referências: `../../referencias/carcaca-tras.ia.png`, `../../referencias/carcaca-lado.ia.png`, `../../referencias/tras.ia.png`
- Partes do plano:
  - `eixoTraseiro`: viga escura de seção 120 (em z) por 100 mm (em y) de -360 a 360 mm, com o olhal do pino de articulação no meio: cilindro de Ø 140 ao longo de z, de -110 a 110 mm. Técnica declarada: seção retangular extrudada em x unida ao círculo de 96 lados extrudado em z
  - `suporteTraseiro`: bloco cinza de 180 mm de largura, de z 60 a 105 mm, que sobe do topo do olhal (70 mm acima do eixo) até o fundo do poço traseiro da carcaça (428 mm do chão). Técnica declarada: seção retangular em x e y extrudada em z
  - `mangas`: de cada lado, a manga escura: o pino-mestre vertical de Ø 80 em x 400, de 95 mm abaixo a 95 acima do eixo, a ponta de eixo de Ø 90 de 400 a 480 mm e o braço de direção de x 375 a 420, z 20 a 165 e 40 mm de altura, à fre…. Técnica declarada: círculo de 96 lados extrudado em y, revolução em torno de x (96 lados) e retângulo extrudado em y, unidos; a direita é o espelho da esquerda
  - `cubosTraseiros`: de cada lado, o flange cinza de Ø 170 de 480 a 550 mm do centro e a tampa de Ø 100 de 550 a 625. Técnica declarada: revolução em torno de x (96 lados) e o espelho dela, unidos
  - `barraDirecao`: tubo cinza de Ø 44 de -375 a 375 mm, 140 mm à frente do eixo, de braço a braço das mangas. Técnica declarada: revolução em torno de x (96 lados)
- Critérios de reprovação:
  - os cubos fora do eixo dos poços traseiros da carcaça, ou as rodas que eles levam cruzando o contrapeso
  - o suporte do pino de articulação sem tocar o fundo do poço traseiro, ou atravessando-o
  - manga sem o pino-mestre vertical por dentro do pneu, ou sem o braço que leva à barra de direção
  - a barra de direção solta dos braços, ou atrás do eixo
  - cor trocada: a viga e as mangas cinza, ou o suporte, os cubos e a barra escuros

### Operações de `eixo-traseiro`

Passos da receita: 39. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `eixoTraseiro` | extrusao ×2, unir ×1, parte ×1, pincel ×1, liso ×1 |
| `suporteTraseiro` | extrusao ×1, parte ×1, pincel ×1, liso ×1 |
| `mangas` | extrusao ×2, unir ×2, espelha ×1, parte ×3, pincel ×3, liso ×3, lathe ×2, publicarPorta ×1 |
| `cubosTraseiros` | lathe ×2, unir ×1, parte ×1, pincel ×1, liso ×1, publicarPorta ×2 |
| `barraDirecao` | lathe ×1, parte ×1, pincel ×1, liso ×1 |

### Rodadas de `eixo-traseiro`

| Rodada | Registrada | Medidas | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- |
| 1 | sem data | passou | 8 | 1 | sem decisão gravada |

Faces e tempo da execução: nenhuma rodada os gravou (`medidas.faces` e `medidas.segundos` entram nas rodadas registradas desde 2026-11-27; as anteriores não são reescritas).

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: Pinos-mestres em x = +-400, z = 0, verticais de y -95 a 95 no referencial do eixo, que fica no cubo traseiro, em y 284 e z -1700 da carcaca. O pino d… | atrito: a montagem v5 so aceita encaixaCilindrico e assentaAnular: o suporte assenta plano sob o fundo do poco, e a j…; a carcaca nao publica o fundo do poco traseiro: a altura do suporte importa pocoTraseiro.fundo e rodas.trasei… (e mais 4)

Defeitos da rodada 1, a última com veredito:

- `mangas`, espessura (menor): região do pino-mestre e da ponta de eixo, em volta do cubo

Observação do crítico: As cinco partes têm a forma prometida e nenhum critério de reprovação aparece nas vistas; o que fica é falta de caráter de fundição, e as rodas traseiras não aparecem para conferir o cruzamento com o contrapeso.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão (`eixo-traseiro`)

<!-- dossie:a-mao:eixo-traseiro:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- Pinos-mestres em x = +-400, z = 0, verticais de y -95 a 95 no referencial do eixo, que fica no cubo traseiro, em y 284 e z -1700 da carcaca. O pino de articulacao e o eixo z pelo centro do olhal (nota de passagem da rodada 1)
<!-- dossie:a-mao:eixo-traseiro:fim -->

### Dívida conhecida, à mão (`eixo-traseiro`)

<!-- dossie:a-mao:eixo-traseiro.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- `mangas`, espessura: região do pino-mestre e da ponta de eixo, em volta do cubo: aparece no veredito da rodada 1 e nenhuma decisão da pessoa gravada o aceita nem o resolve
<!-- dossie:a-mao:eixo-traseiro.divida:fim -->

## Parte `escape`

Pasta: `procedural/pecas/empilhadeira/partes/escape/`

- Objeto: o tubo de escape de uma empilhadeira de contrapeso de 2,5 t a GLP, de 90 mm, de pé na tampa do capô atrás da coluna de trás direita do protetor, com a ponta inclinada para trás até 2.070 mm
- Escala: topo do escape (TABELA do alinhamento, rascunho; lateral, linha 58), 2070 mm
- Referências: `../../referencias/tras.ia.png`, `../../referencias/cima.ia.png`
- Partes do plano:
  - `escape`: o tubo escuro de 90 mm de pé em x -355 e z -1.567, do pé na tampa do capô ao pivô em 1.960, curva contínua de raio 100 que o vira 35 graus para trás e a ponta reta até 2.076. Técnica declarada: gaiolaVarrida de seção redonda de 96 lados (reta, arco, reta), fechada e tampada; o pé cortado pelas duas superfícies da face da tampa (perfis de frente e de lado extrudados, cruzados)
- Critérios de reprovação:
  - o escape solto da tampa do capô, ou entrando nela
  - o cotovelo em degrau ou em corte reto, em vez da curva contínua do tubo
  - o escape do lado esquerdo (+x), ou cruzando a coluna de trás do protetor
  - a ponta inclinada para a frente, ou o escape abaixo de 2.000 mm
  - cor trocada: o escape laranja ou cinza claro

### Operações de `escape`

Passos da receita: 9. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `escape` | subdivisao ×1, extrusao ×2, intersectar ×1, subtrair ×1, parte ×1, pincel ×1, liso ×1, publicarPorta ×1 |

### Rodadas de `escape`

| Rodada | Registrada | Medidas | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- |
| 1 | sem data | passou | 7 | 2 | sem decisão gravada |
| 2 | sem data | passou | 8 | 1 | sem decisão gravada |

Faces e tempo da execução: nenhuma rodada os gravou (`medidas.faces` e `medidas.segundos` entram nas rodadas registradas desde 2026-11-27; as anteriores não são reescritas).

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: O pé é o tubo menos o cruzamento de duas extrusões: abaixo do perfil de frente (o mais alto da tampa em cada x) e abaixo do perfil de lado (o mais al… | atrito: o pé está na borda redonda da tampa, que desce 24 mm de lado e 13 na frente: o corte é o mais baixo de dois p…; o relato do modelador trouxe seis pecas num texto so, e a rodada foi montada por quem conduz com o bloco dest… (e mais 2)
- rodada 2: nota: O escape é um tubo só, varrido por gaiolaVarrida: reta de pé até o pivô em 1.960, curva de raio 100 que vira 35 graus para trás, e a ponta reta até 1… | atrito: a seção da varredura é uma só: a ponta passou de Ø 80 para Ø 90, a do tubo; o relato do modelador trouxe quatro pecas num texto so, e a rodada foi montada por quem conduz com o bloco de… (e mais 1)

Defeitos da rodada 2, a última com veredito:

- `escape`, ausencia (faltando): fuste, entre o pé e o cotovelo

Observação do crítico: Os critérios de reprovação não se cumprem: o escape fica atrás à direita, a ponta recua, passa de 2.000 mm, é preto e a curva é contínua; só vi a luva perfurada em falta e a ponta afiada no pé.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão (`escape`)

<!-- dossie:a-mao:escape:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- O escape é um tubo só, varrido por gaiolaVarrida: reta de pé até o pivô em 1.960, curva de raio 100 que vira 35 graus para trás, e a ponta reta até 110 mm do pivô, o fim da ponta do rascunho. O pé continua cortado pelas duas superfícies medidas da tampa, 0,5 mm acima dela (nota de passagem da rodada 2)
<!-- dossie:a-mao:escape:fim -->

### Dívida conhecida, à mão (`escape`)

<!-- dossie:a-mao:escape.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- `escape`, ausencia: fuste, entre o pé e o cotovelo: aparece no veredito da rodada 2 e nenhuma decisão da pessoa gravada o aceita nem o resolve
<!-- dossie:a-mao:escape.divida:fim -->

## Parte `garfo`

Pasta: `procedural/pecas/empilhadeira/partes/garfo/`

- Objeto: um garfo de uma empilhadeira de 2,5 t, pendurado no carro porta-garfos, abaixado na pose de transporte: a haste de pé, o calcanhar e a lâmina com a ponta afinada
- Escala: comprimento da lâmina, da face da haste à ponta (TABELA do alinhamento, a ficha), 1070 mm
- Referências: `../../referencias/frente.ia.png`, `../../referencias/cima.ia.png`, `../../referencias/lateral.contornos.json`
- Partes do plano:
  - `garfo`: L quase preto de 100 mm de largura: haste de 40 mm de pé até 600 mm, calcanhar em canto vivo e lâmina de 1.070 x 40 que afina na ponta, de lado de 40 a 12 mm nos últimos 200 e de cima de 100 a 70 nos últimos 60. Técnica declarada: o L de lado extrudado em x cruzado com a planta extrudada em y, por intersectar
- Critérios de reprovação:
  - o garfo fora do carro, solto da face da frente das barras
  - a lâmina atravessando o chão, ou alta demais para a pose de transporte (a face de baixo a 50 mm do chão)
  - a lâmina curta ou fina demais para 2,5 t, ou sem afinar na ponta
  - o garfo cruzando o pneu dianteiro
  - cor trocada: o garfo laranja ou cinza claro

### Operações de `garfo`

Passos da receita: 7. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `garfo` | extrusao ×2, intersectar ×1, parte ×1, pincel ×1, liso ×1, publicarPorta ×1 |

### Rodadas de `garfo`

| Rodada | Registrada | Medidas | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- |
| 1 | sem data | passou | 9 | 0 | sem decisão gravada |

Faces e tempo da execução: nenhuma rodada os gravou (`medidas.faces` e `medidas.segundos` entram nas rodadas registradas desde 2026-11-27; as anteriores não são reescritas).

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: Uma parte, porque haste, calcanhar e lâmina são um corpo só no rascunho: o L de lado cruzado com a planta. A origem fica atrás da haste, no pé da lâm… | atrito: a montagem v5 não mede plano sobre plano: o garfo pendurado na barra vai só por posição; o relato do modelador trouxe quatro pecas num texto so, e a rodada foi montada por quem conduz com o bloco de…

Defeitos da rodada 1, a última com veredito:

- nenhum

Observação do crítico: Garfo em L escuro, com afinação de ponta, folga de cerca de 50 mm ao chão e encosto na face das barras conferindo com a referência. Sem defeito estrutural; lista vazia não é aprovação.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão (`garfo`)

<!-- dossie:a-mao:garfo:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- Uma parte, porque haste, calcanhar e lâmina são um corpo só no rascunho: o L de lado cruzado com a planta. A origem fica atrás da haste, no pé da lâmina, e os dois lados são a mesma peça transladada (nota de passagem da rodada 1)
<!-- dossie:a-mao:garfo:fim -->

### Dívida conhecida, à mão (`garfo`)

<!-- dossie:a-mao:garfo.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- nenhuma registrada: o veredito da rodada 1 não lista defeito
<!-- dossie:a-mao:garfo.divida:fim -->

## Parte `glp`

Pasta: `procedural/pecas/empilhadeira/partes/glp/`

- Objeto: o cilindro de GLP de uma empilhadeira de contrapeso de 2,5 t, de Ø 320 por 700 mm, deitado de través sobre a tampa do capô, preso por duas cintas num berço, numa peça rígida
- Escala: comprimento do cilindro de GLP, do fim da cúpula ao fim da válvula (ficha da classe), 700 mm
- Referências: `../../referencias/tras.ia.png`, `../../referencias/cima.ia.png`
- Partes do plano:
  - `berco`: o berço cinza: a chapa de 520 por 350 mm e 16 de espessura que segue a face de cima da tampa do capô, e dois apoios de 50 mm sob as cintas, que sobem a 1.262 e recebem o cilindro pelo círculo dele. Técnica declarada: silhueta lateral extrudada em x, unida aos retângulos dos apoios extrudados em x, menos o círculo do cilindro
  - `cilindroGlp`: o cilindro cinza claro de Ø 320, deitado de través em z -1.840 e y 1.345, com as duas cúpulas abauladas e contínuas e a válvula do lado direito (-x). Técnica declarada: revolução em x (lathe de 96 lados) do perfil do corpo com as meias elipses das cúpulas, unida à válvula, círculo extrudado em x
  - `cintas`: duas cintas escuras de 40 mm, a 120 mm do meio do cilindro, que o abraçam pela metade de cima. Técnica declarada: anel de 96 lados extrudado em x cruzado com o bloco da metade de cima
- Critérios de reprovação:
  - o cilindro de GLP sem berço, solto dele, ou entrando na tampa do capô
  - o cilindro deitado ao comprido, ou fora do meio da largura do capô
  - as cintas soltas do cilindro, ou fora dos apoios do berço
  - a válvula do lado esquerdo (+x), do lado oposto ao escape
  - cor trocada: o cilindro laranja ou escuro
  - as cúpulas em degraus ou discos planos, ou a chapa do berço em degrau sob os apoios

### Operações de `glp`

Passos da receita: 31. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `cilindroGlp` | lathe ×1, extrusao ×1, unir ×1, parte ×1, pincel ×1, liso ×1 |
| `cintas` | extrusao ×6, subtrair ×2, intersectar ×2, unir ×1, parte ×1, pincel ×1, liso ×1 |
| `berco` | extrusao ×5, unir ×1, subtrair ×1, parte ×1, pincel ×1, liso ×1, publicarPorta ×1 |

### Rodadas de `glp`

| Rodada | Registrada | Medidas | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- |
| 1 | sem data | passou | 8 | 2 | sem decisão gravada |
| 2 | sem data | passou | 8 | 4 | sem decisão gravada |

Faces e tempo da execução: nenhuma rodada os gravou (`medidas.faces` e `medidas.segundos` entram nas rodadas registradas desde 2026-11-27; as anteriores não são reescritas).

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: O círculo do cilindro é tirado do berço depois de os apoios se unirem à chapa. Tirado de cada apoio antes da união, as diagonais da face de lado do a… | atrito: o descrever, o conferir-pontos e o guarda:acervo passaram com a face degenerada; só o exportador OBJ do vista…; o relato do modelador trouxe quatro pecas num texto so, e a rodada foi montada por quem conduz com o bloco de… (e mais 2)
- rodada 2: nota: O cilindro é uma revolução em x: o corpo de raio 160 e as cúpulas em meia elipse até as pontas do rascunho, mais a válvula extrudada. O entalhe dos a… | atrito: o lathe recusa como perfil aberto a ponta com raio 6e-15 que o cosseno de 90 graus dá; foi preciso zerar o po…; o descrever dá berço e cilindro como interpenetra, embora a sonda mostre o entalhe no círculo do cilindro, se… (e mais 3)

Defeitos da rodada 2, a última com veredito:

- `cilindroGlp`, ausencia (faltando): colar e conexões da válvula, extremidade -x
- `cilindroGlp`, superficie (anguloso): transição entre cúpula e corpo, sobretudo no lado da válvula
- `cintas`, ausencia (faltando): fivela e tensor nas cintas
- `cintas`, uniao (afastado): borda interna de cada cinta, junto ao corpo do cilindro

Observação do crítico: A forma e a posição do conjunto batem com a referência e nenhum critério de reprovação foi disparado; as diferenças são de detalhe (fivela, válvula, arredondado das cúpulas, fresta das cintas).

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão (`glp`)

<!-- dossie:a-mao:glp:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- O cilindro é uma revolução em x: o corpo de raio 160 e as cúpulas em meia elipse até as pontas do rascunho, mais a válvula extrudada. O entalhe dos apoios é uma extrusão sem o arredondamento de 0,1 mm, para cair nos vértices da revolução (nota de passagem da rodada 2)
<!-- dossie:a-mao:glp:fim -->

### Dívida conhecida, à mão (`glp`)

<!-- dossie:a-mao:glp.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- `cilindroGlp`, ausencia: colar e conexões da válvula, extremidade -x: aparece no veredito da rodada 2 e nenhuma decisão da pessoa gravada o aceita nem o resolve
- `cilindroGlp`, superficie: transição entre cúpula e corpo, sobretudo no lado da válvula: aparece no veredito da rodada 2 e nenhuma decisão da pessoa gravada o aceita nem o resolve
- `cintas`, ausencia: fivela e tensor nas cintas: aparece no veredito da rodada 2 e nenhuma decisão da pessoa gravada o aceita nem o resolve
- `cintas`, uniao: borda interna de cada cinta, junto ao corpo do cilindro: aparece no veredito da rodada 2 e nenhuma decisão da pessoa gravada o aceita nem o resolve
<!-- dossie:a-mao:glp.divida:fim -->

## Parte `protetor`

Pasta: `procedural/pecas/empilhadeira/partes/protetor/`

- Objeto: o protetor do operador de uma empilhadeira de contrapeso de 2,5 t: as quatro colunas, o teto em grade, as luzes de trabalho, o espelho e as lanternas do alto, numa peça rígida presa à carcaça pelos quatro pés
- Escala: altura do protetor do operador, no topo do quadro do teto (TABELA do alinhamento, rascunho; 2.150 na ficha, com as lanternas), 2135 mm
- Referências: `../../referencias/tras.ia.png`, `../../referencias/frente.ia.png`, `../../referencias/cima.ia.png`
- Partes do plano:
  - `quadro`: quatro colunas cinza e o quadro do teto a 2.135 mm, 960 de largura: a da frente, tubo de 55 por 70 inclinado 14,5 graus para trás, dobra com raio 60 e segue como perfil do teto; a de trás, chapa que se afina para cima;…. Técnica declarada: tubo por gaiolaVarrida fechada e tampada, subdividido, unido ao perfil do teto extrudado em x e à coluna de trás (silhueta em x cruzada com a seção em z); cada pé cortado pelo plano do apoio; travessas extrudadas
  - `gradeTeto`: a grade cinza do teto: seis barras de 30 mm ao comprido, a 60, 180 e 300 mm do centro, e duas atravessadas em z -814 e -969, de 2.095 a 2.130 mm, apoiadas nas travessas. Técnica declarada: retângulos laterais extrudados em x, unidos
  - `luzesTrabalho`: duas luzes de trabalho escuras, caixas de 90 mm de lado de 1.750 a 1.940 mm, presas na face da frente de cada coluna da frente e inclinadas como ela, de 445 a 530 mm do centro. Técnica declarada: quadrilátero lateral extrudado em x, um de cada lado
  - `espelho`: o espelho escuro do lado esquerdo (+x), de 70 por 160 mm, de 356 a 426 mm do centro, atrás da coluna da frente e preso à face de trás dela por um braço. Técnica declarada: retângulos laterais extrudados em x, unidos
  - `lanternas`: duas lanternas vermelhas na face de trás da travessa de trás, de 205 a 410 mm do centro e de 2.075 a 2.130 mm. Técnica declarada: retângulos laterais extrudados em x, um de cada lado
- Critérios de reprovação:
  - o protetor estreito ou baixo para uma empilhadeira de 2,5 t: o teto com menos de 960 mm de largura ou abaixo de 2.100 mm
  - um pé fora do apoio: o da frente fora da aba do paralama ou o de trás fora das colunas da carcaça, ou um pé cruzando a carcaça
  - a coluna da frente de pé na vertical, ou sem a dobra que a leva ao perfil de lado do teto
  - o teto sem a grade de barras, ou a grade solta das travessas
  - a luz, o espelho ou a lanterna solta da coluna ou da travessa, ou o espelho do lado direito de quem dirige
  - cor trocada: o quadro laranja, ou a lanterna que não é vermelha

### Operações de `protetor`

Passos da receita: 63. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `quadro` | subdivisao ×2, extrusao ×13, intersectar ×3, unir ×3, subtrair ×4, parte ×1, pincel ×1, liso ×1, publicarPorta ×5 |
| `gradeTeto` | extrusao ×8, unir ×1, parte ×1, pincel ×1, liso ×1 |
| `luzesTrabalho` | extrusao ×2, unir ×1, parte ×1, pincel ×1, liso ×1 |
| `lanternas` | extrusao ×2, unir ×1, parte ×1, pincel ×1, liso ×1 |
| `espelho` | extrusao ×2, unir ×1, parte ×1, pincel ×1, liso ×1 |

### Rodadas de `protetor`

| Rodada | Registrada | Medidas | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- |
| 1 | sem data | passou | 7 | 4 | sem decisão gravada |
| 2 | sem data | passou | 6 | 4 | sem decisão gravada |

Faces e tempo da execução: nenhuma rodada os gravou (`medidas.faces` e `medidas.segundos` entram nas rodadas registradas desde 2026-11-27; as anteriores não são reescritas).

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: Referencial da maquina, pose identidade: a porta do pe traseiro esquerdo usa o ponto e a normal do apoio da carcaca (apoiosDoProtetor), afastamento 0… | atrito: porta de plano num bloco de corte por extrusao: o lado que vira a face cortada tem indice instavel (0 num pe,…; triangularSemDegenerado nao serve face convexa com vertices colineares nos quatro lados (corte de tubo subdiv… (e mais 4)
- rodada 2: nota: Travessa da frente cruzada com a silhueta do perfil, para seguir o canto redondo de cima. O arco de dentro troca os dois últimos pontos por uma Bézie… | atrito: o degrau e o toco vinham do rascunho aprovado, e nenhuma medida da peça os apontava; só o crítico, pela vista…; o arco medido da lateral não encontra a coluna (o alvo tem a alça ali, da fatia 7); a concordância teve de fi… (e mais 3)

Defeitos da rodada 2, a última com veredito:

- `quadro`, espessura (maior): colunas de trás, de cima a baixo
- `quadro`, espessura (maior): sob a dobra da coluna da frente, junto ao perfil do teto
- `quadro`, posicao (externa): colunas de trás, pés e meio da altura
- `quadro`, superficie (segmentado): contorno da coluna de trás, trecho médio

Observação do crítico: A forma geral e as cores batem com o alvo; o que se afasta é a coluna de trás, uma placa larga e facetada onde o alvo tem tubo, e o inchaço sob a dobra da coluna da frente.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão (`protetor`)

<!-- dossie:a-mao:protetor:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- Travessa da frente cruzada com a silhueta do perfil, para seguir o canto redondo de cima. O arco de dentro troca os dois últimos pontos por uma Bézier até a face de trás da coluna em y 1.790, 5 mm dentro do tubo, acima do espelho (y 1.800) (nota de passagem da rodada 2)
<!-- dossie:a-mao:protetor:fim -->

### Dívida conhecida, à mão (`protetor`)

<!-- dossie:a-mao:protetor.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- `quadro`, espessura: colunas de trás, de cima a baixo: aparece no veredito da rodada 2 e nenhuma decisão da pessoa gravada o aceita nem o resolve
- `quadro`, espessura: sob a dobra da coluna da frente, junto ao perfil do teto: aparece no veredito da rodada 2 e nenhuma decisão da pessoa gravada o aceita nem o resolve
- `quadro`, posicao: colunas de trás, pés e meio da altura: aparece no veredito da rodada 2 e nenhuma decisão da pessoa gravada o aceita nem o resolve
- `quadro`, superficie: contorno da coluna de trás, trecho médio: aparece no veredito da rodada 2 e nenhuma decisão da pessoa gravada o aceita nem o resolve
<!-- dossie:a-mao:protetor.divida:fim -->

## Parte `roda-dianteira`

Pasta: `procedural/pecas/empilhadeira/partes/roda-dianteira/`

- Objeto: roda dianteira motriz de empilhadeira de contrapeso de 2,5 t: pneu pneumático industrial alto e largo num aro pequeno de aço, presa ao cubo do eixo dianteiro, onde gira
- Escala: diâmetro do pneu (7.00-12 da ficha da classe 2,5 t), 705 mm
- Referências: `../../referencias/frente.ia.png`, `../../referencias/cima.ia.png`, `../../referencias/carcaca-frente.ia.png`
- Partes do plano:
  - `pneu`: pneu preto de Ø 705 e 250 mm de banda, banda lisa, flanco em curva até o bojo e ombro largo em curva de 62 mm até a banda, sem quina, do talão de Ø 320 à banda. Técnica declarada: família roda-pneu, banda 0 com ombro redondo e ombro largo: revolução em torno de x, 192 lados
  - `aro`: barril cinza do aro de 12 polegadas, de 18 mm de parede e 234 mm de largura, que o talão do pneu abraça. Técnica declarada: família roda-pneu: revolução em torno de x de um tubo
  - `cubo`: anel cinza de Ø 200 e 30 mm, com o furo de Ø 110 e seis furos de Ø 14, cuja face de dentro fica 79 mm para dentro do meio do pneu. Técnica declarada: família roda-pneu: revolução do anel menos o furo central e os seis furos repetidos em volta do eixo
  - `disco`: chapa cinza de 15 mm do cubo ao aro, recuada para dentro do pneu. Técnica declarada: família roda-pneu, tipo 0: revolução em torno de x de um anel
- Critérios de reprovação:
  - o pneu fora de Ø 705 por 250 mm de banda, ou o aro grande demais para um pneu industrial alto
  - a roda fora do chão, ou cruzando o poço, a aba do paralama ou a lateral da carcaça
  - a roda fora do eixo do cubo, ou com o cubo dela sem assentar na face do flange do eixo
  - a tampa do cubo do eixo sem passar pelo furo do disco
  - o disco por fora do pneu em vez de recuado para dentro

### Operações de `roda-dianteira`

Passos da receita: 26. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `pneu` | lathe ×1, parte ×1, material ×1, solido ×1, publicarPorta ×1, liso ×1 |
| `aro` | lathe ×1, parte ×1, material ×1, solido ×1, liso ×1 |
| `cubo` | lathe ×2, arranja ×1, subtrair ×1, parte ×1, material ×1, solido ×1, publicarPorta ×2, liso ×1 |
| `disco` | lathe ×1, parte ×1, material ×1, solido ×1, liso ×1 |

### Rodadas de `roda-dianteira`

| Rodada | Registrada | Medidas | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- |
| 1 | sem data | passou | 6 | 4 | sem decisão gravada |
| 2 | sem data | passou | 7 | 1 | sem decisão gravada |

Faces e tempo da execução: nenhuma rodada os gravou (`medidas.faces` e `medidas.segundos` entram nas rodadas registradas desde 2026-11-27; as anteriores não são reescritas).

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: revisar: medição passa, sem rodada | atrito: o ombro da família tinha teto de 9 mm por causa da conferência da porta; a porta passou a declarar o raio do…; rodada 1, banda para fora do paralama: atribuido ao plano; o pneu vai de 417 a 667 mm pela TABELA e a aba do… (e mais 1)
- rodada 2: nota: revisar: medição passa, rodada 2 a julgar | atrito: o ombro largo saía em 3 facetas de 30° e o flanco como parede reta: a família ganhou a curva sem quina (compo…; 1104 composições: o registro passa de 1,1 s a 1,5 s (e mais 2)

Defeitos da rodada 2, a última com veredito:

- `pneu`, uniao (atravessando): metade de dentro da banda, na altura do eixo, e topo do pneu sob a aba do paralama

Observação do crítico: A roda isolada tem as quatro partes prometidas e superfície contínua; o defeito está na relação com a carcaça (profundidade a confirmar) e no flanco plano sem bojo.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão (`roda-dianteira`)

<!-- dossie:a-mao:roda-dianteira:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- revisar: medição passa, rodada 2 a julgar (nota de passagem da rodada 2)
<!-- dossie:a-mao:roda-dianteira:fim -->

### Dívida conhecida, à mão (`roda-dianteira`)

<!-- dossie:a-mao:roda-dianteira.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- `pneu`, uniao: metade de dentro da banda, na altura do eixo, e topo do pneu sob a aba do paralama: aparece no veredito da rodada 2 e nenhuma decisão da pessoa gravada o aceita nem o resolve
<!-- dossie:a-mao:roda-dianteira.divida:fim -->

## Parte `roda-traseira`

Pasta: `procedural/pecas/empilhadeira/partes/roda-traseira/`

- Objeto: roda traseira direcional de empilhadeira de contrapeso de 2,5 t: pneu pneumático industrial alto e largo num aro pequeno de aço, presa ao cubo da manga do eixo traseiro, onde gira
- Escala: diâmetro do pneu traseiro (o raio é a altura do cubo traseiro da carcaça), 568 mm
- Referências: `../../referencias/tras.ia.png`, `../../referencias/cima.ia.png`, `../../referencias/carcaca-tras.ia.png`
- Partes do plano:
  - `pneu`: pneu preto de Ø 568 e 208 mm de banda, banda lisa, flanco em curva até o bojo e ombro largo em curva de 62 mm até a banda, sem quina, do talão de Ø 240 à banda. Técnica declarada: família roda-pneu, banda 0 com ombro redondo e ombro largo: revolução em torno de x, 192 lados
  - `aro`: barril cinza do aro de 9 polegadas, de 18 mm de parede e 192 mm de largura, que o talão do pneu abraça. Técnica declarada: família roda-pneu: revolução em torno de x de um tubo
  - `cubo`: anel cinza de Ø 140 e 30 mm, com o furo de Ø 106 e seis furos de Ø 6 livres da chapa, cuja face de dentro fica 1 mm por fora do meio do pneu. Técnica declarada: família roda-pneu: revolução do anel menos o furo central e os seis furos repetidos em volta do eixo
  - `disco`: chapa cinza de 15 mm do cubo ao aro, perto do meio do pneu. Técnica declarada: família roda-pneu, tipo 0: revolução em torno de x de um anel
- Critérios de reprovação:
  - o pneu fora de Ø 568 por 208 mm de banda, ou o aro grande demais para um pneu industrial alto
  - a roda fora do chão, ou cruzando o poço do contrapeso ou a lateral da carcaça
  - a roda fora do eixo do cubo, ou com o cubo dela sem assentar na face do flange do cubo traseiro
  - a tampa do cubo do eixo sem passar pelo furo do cubo da roda, ou saindo do aro
  - o ombro do pneu em canto vivo, de bloco, no lugar do arco largo do rascunho

### Operações de `roda-traseira`

Passos da receita: 26. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `pneu` | lathe ×1, parte ×1, material ×1, solido ×1, publicarPorta ×1, liso ×1 |
| `aro` | lathe ×1, parte ×1, material ×1, solido ×1, liso ×1 |
| `cubo` | lathe ×2, arranja ×1, subtrair ×1, parte ×1, material ×1, solido ×1, publicarPorta ×2, liso ×1 |
| `disco` | lathe ×1, parte ×1, material ×1, solido ×1, liso ×1 |

### Rodadas de `roda-traseira`

| Rodada | Registrada | Medidas | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- |
| 1 | sem data | passou | 6 | 5 | sem decisão gravada |
| 2 | sem data | passou | 7 | 2 | sem decisão gravada |

Faces e tempo da execução: nenhuma rodada os gravou (`medidas.faces` e `medidas.segundos` entram nas rodadas registradas desde 2026-11-27; as anteriores não são reescritas).

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: revisar: medição passa, sem rodada | atrito: o cubo não passa de Ø 145 num aro de Ø 240, então fica menor que o flange de Ø 170; o ombro de 62 está perto…; rodada 1, roda coberta pelo contrapeso: atribuido ao plano; a borda de fora em 653 mm vem de tres fontes da T… (e mais 2)
- rodada 2: nota: revisar: medição passa, rodada 2 a julgar | atrito: a chapa entra até o meio da parede do cubo (61,5 mm) e tapava os furos de Ø 10 em 124; os furos agora são de…; rodada 2, pneu encostando ou entrando na carcaca: a auditoria de intersecoes da montagem nao acha par entre a… (e mais 1)

Defeitos da rodada 2, a última com veredito:

- `pneu`, superficie (anguloso): ombro, crista iluminada no alto e cantos da silhueta alto-direito e baixo-esquerdo
- `pneu`, uniao (atravessando): face de dentro do pneu, alto-direito, junto à lateral da carcaça

Observação do crítico: Proporção e partes batem com o prometido; a dúvida é o encontro do pneu com a carcaça e a sombra do ombro, e a banda lisa é mais simples que a esculpida da referência.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão (`roda-traseira`)

<!-- dossie:a-mao:roda-traseira:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- revisar: medição passa, rodada 2 a julgar (nota de passagem da rodada 2)
<!-- dossie:a-mao:roda-traseira:fim -->

### Dívida conhecida, à mão (`roda-traseira`)

<!-- dossie:a-mao:roda-traseira.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- `pneu`, superficie: ombro, crista iluminada no alto e cantos da silhueta alto-direito e baixo-esquerdo: aparece no veredito da rodada 2 e nenhuma decisão da pessoa gravada o aceita nem o resolve
- `pneu`, uniao: face de dentro do pneu, alto-direito, junto à lateral da carcaça: aparece no veredito da rodada 2 e nenhuma decisão da pessoa gravada o aceita nem o resolve
<!-- dossie:a-mao:roda-traseira.divida:fim -->

## Parte `torre`

Pasta: `procedural/pecas/empilhadeira/partes/torre/`

- Objeto: a torre duplex de 3 m de uma empilhadeira de contrapeso de 2,5 t, na parte que inclina presa ao eixo dianteiro: os canais externos com as travessas e os pés com o olhal, de pé, na pose de transporte
- Escala: altura da torre abaixada (TABELA do alinhamento), 2100 mm
- Referências: `../../referencias/frente.ia.png`, `../../referencias/cima.ia.png`, `../../referencias/carcaca-lado.ia.png`, `../../referencias/carcaca-frente.ia.png`
- Partes do plano:
  - `canaisExternos`: dois canais em U cinza de pé, y 150 a 2.100, x 261 a 310 e z 100 a 372, abertos para dentro; travessas de trás em y 1.150 e 2.030 e a de baixo até z 220; a orelha por fora da alma, x 310 a 400, y 830 a 890. Técnica declarada: U extrudado em y unido à orelha e ao espelho dele, unido às três travessas extrudadas em y; o disco de Ø 60 do assento do cilindro dentro da travessa de baixo, rente à face de cima
  - `peTorre`: de cada lado, de x 215 a 262, o olhal de raio 95 no centro do eixo dianteiro (y 352,5, z 0) com o furo de raio 77, unido à chapa que desce à frente até a face de trás da travessa de baixo, em z 100. Técnica declarada: círculo de 96 lados e chapa extrudados em x, unidos, menos o círculo do furo extrudado em x; um de cada lado, sem espelho
- Critérios de reprovação:
  - a torre baixa ou fina demais para uma empilhadeira de 2,5 t, ou fora da vertical na pose de transporte
  - o olhal do pé fora do eixo do tubo do eixo dianteiro, ou o furo cruzando o tubo
  - o canal externo atravessando a aba do paralama ou as chapas do chassi
  - o canal sem o U aberto para dentro onde o canal interno corre, ou sem as travessas de trás
  - cor trocada: a torre laranja ou escura

### Operações de `torre`

Passos da receita: 38. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `peTorre` | extrusao ×6, unir ×2, subtrair ×2, parte ×2, pincel ×2, liso ×2, publicarPorta ×2 |
| `canaisExternos` | extrusao ×6, unir ×3, espelha ×1, parte ×2, pincel ×2, liso ×2, publicarPorta ×4 |

### Rodadas de `torre`

| Rodada | Registrada | Medidas | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- |
| 1 | sem data | passou | 8 | 0 | sem decisão gravada |

Faces e tempo da execução: nenhuma rodada os gravou (`medidas.faces` e `medidas.segundos` entram nas rodadas registradas desde 2026-11-27; as anteriores não são reescritas).

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: Referencial da máquina, origem no chão sob o eixo dianteiro, então a pose sai identidade. Pés sem espelho para as portas dos furos saírem do lado cer… | atrito: a porta de anel confere o raio pela face inteira da origem; o assento na travessa pediu um disco escondido só…; o eixo não tinha anel de vértices no trecho do olhal: as portas do pino saem da ponta do tubo e a posição ped… (e mais 3)

Defeitos da rodada 1, a última com veredito:

- nenhum

Observação do crítico: Nao achei defeito estrutural: canais em U abertos para dentro, travessas, olhais no eixo e cor cinza batem; o disco do assento do cilindro nao aparece nas vistas e a lista vazia nao e aprovacao.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão (`torre`)

<!-- dossie:a-mao:torre:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- Referencial da máquina, origem no chão sob o eixo dianteiro, então a pose sai identidade. Pés sem espelho para as portas dos furos saírem do lado certo (nota de passagem da rodada 1)
<!-- dossie:a-mao:torre:fim -->

### Dívida conhecida, à mão (`torre`)

<!-- dossie:a-mao:torre.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- nenhuma registrada: o veredito da rodada 1 não lista defeito
<!-- dossie:a-mao:torre.divida:fim -->

## Parte `volante`

Pasta: `procedural/pecas/empilhadeira/partes/volante/`

- Objeto: o volante de uma empilhadeira de contrapeso de 2,5 t, de 340 mm, no alto da coluna de direção e perpendicular a ela, que gira em torno do eixo dela
- Escala: diâmetro do aro do volante (rascunho; a lateral dá 330 de corda), 340 mm
- Referências: `../../referencias/cima.ia.png`, `../../referencias/tras.ia.png`, `../../referencias/frente.ia.png`
- Partes do plano:
  - `volante`: o volante escuro de 340 mm: o aro de 25 mm de largura e 30 de altura, o cubo de 90 mm com o furo do eixo, e três raios de 24 mm a 90, 210 e 330 graus, perpendicular à coluna, com o centro em z -479 e y 1.408. Técnica declarada: anel e círculos de 96 lados e retângulos extrudados em y, unidos, menos o furo, girados em torno de x como a coluna
- Critérios de reprovação:
  - o volante fora do eixo da coluna, ou não perpendicular a ela
  - o eixo da coluna cruzando o cubo, ou o volante solto do eixo
  - o volante do tamanho errado: o aro com menos de 300 mm ou mais de 400
  - cor trocada: o volante laranja ou cinza claro

### Operações de `volante`

Passos da receita: 15. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `volante` | extrusao ×7, subtrair ×2, unir ×1, rotaciona ×1, parte ×1, pincel ×1, liso ×1, publicarPorta ×1 |

### Rodadas de `volante`

| Rodada | Registrada | Medidas | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- |
| 1 | sem data | passou | 8 | 1 | sem decisão gravada |

Faces e tempo da execução: nenhuma rodada os gravou (`medidas.faces` e `medidas.segundos` entram nas rodadas registradas desde 2026-11-27; as anteriores não são reescritas).

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: Este volante é o do rascunho com 96 lados e o furo do eixo. O raio do furo, raioDoFuro, vem do vínculo volanteNoEixoDaColuna (22 + 0,5). O fundo do f… | atrito: a montagem v5 não gira instância: a junta do volante é só medida parada, sem curso; o relato do modelador trouxe seis pecas num texto so, e a rodada foi montada por quem conduz com o bloco dest… (e mais 1)

Defeitos da rodada 1, a última com veredito:

- `volante`, superficie (anguloso): seção do aro e encontros raio-aro

Observação do crítico: Volante escuro, centrado no eixo da coluna, perpendicular a ela, de tamanho certo e com a forma prometida; a referência mostra o volante pequeno demais para julgar a seção do aro.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão (`volante`)

<!-- dossie:a-mao:volante:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- Este volante é o do rascunho com 96 lados e o furo do eixo. O raio do furo, raioDoFuro, vem do vínculo volanteNoEixoDaColuna (22 + 0,5) (nota de passagem da rodada 1)
<!-- dossie:a-mao:volante:fim -->

### Dívida conhecida, à mão (`volante`)

<!-- dossie:a-mao:volante.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- `volante`, superficie: seção do aro e encontros raio-aro: aparece no veredito da rodada 1 e nenhuma decisão da pessoa gravada o aceita nem o resolve
<!-- dossie:a-mao:volante.divida:fim -->
