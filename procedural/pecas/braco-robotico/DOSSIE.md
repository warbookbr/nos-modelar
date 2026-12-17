# Dossiê: braco-robotico

Gerado por `npm run dossie -- braco-robotico` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- braco-robotico --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

- alinhamento: registro anterior ao formato: # Braço robótico — rodada de alinhamento Registro da rodada conduzida com a pessoa em 2026-09-23, pela skill `alinhar-modelagem`. ([ALINHAMENTO.md](ALINHAMENTO.md))
- rascunho: sem aceite registrado

## Planos que cobrem a pasta

Nenhum plano na árvore cobre a pasta deste objeto.

## Parte `anel-antebraco`

Pasta: `procedural/pecas/braco-robotico/partes/anel-antebraco/`

- Objeto: anel único escuro da junta do cotovelo, rente ao tubo deitado do cotovelo, onde o antebraço assenta
- Escala: diâmetro do anel, igual ao do tubo deitado do cotovelo, 190 mm
- Referências: `../../referencias/saida-cotovelo-anel.png`, `../../referencias/lateral-sem-cabo.prancha.png`
- Partes do plano:
  - `anel`: anel reto de revolução escuro, 190 mm de diâmetro e 25 mm de largura, como o colar e o anel da cintura, perpendicular ao eixo da junta, uma faixa só, bordas com chanfro estreito de 2 mm de bordas suavizadas. Técnica declarada: revolução com perfil de eixo x
- Critérios de reprovação:
  - anel inclinado em relação ao eixo da junta
  - anel oval, e não redondo
  - anel mais largo que o tubo deitado do cotovelo, ou mais estreito, formando degrau na junção
  - anel mais grosso que 25 mm
  - degrau entre o cotovelo e o anel
  - bordas vivas, sem o chanfro estreito de 2 mm
  - anel na cor cinza-clara da carcaça, quando ele é escuro

### Operações de `anel-antebraco`

Passos da receita: 6. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `anel` | lathe ×1, parte ×1, publicarPorta ×2, material ×1, liso ×1 |

### Rodadas de `anel-antebraco`

Nenhuma rodada registrada.

### Escolhas de técnica, à mão (`anel-antebraco`)

<!-- dossie:a-mao:anel-antebraco:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- não registrado: a parte não tem rodada com nota de passagem; o cabeçalho da receita só descreve a peça (o anel escuro da junta do cotovelo, entre o tubo deitado do cotovelo e o antebraço)
<!-- dossie:a-mao:anel-antebraco:fim -->

### Dívida conhecida, à mão (`anel-antebraco`)

<!-- dossie:a-mao:anel-antebraco.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- não registrado: a parte não tem rodada com veredito, e nenhuma dívida foi gravada para ela
<!-- dossie:a-mao:anel-antebraco.divida:fim -->

## Parte `anel-cintura`

Pasta: `procedural/pecas/braco-robotico/partes/anel-cintura/`

- Objeto: anel de giro da cintura do braço robótico, entre o topo da base e o ombro
- Escala: diâmetro do anel, igual ao da base, 180 mm
- Referências: `../../referencias/lateral.prancha.png`
- Partes do plano:
  - `anel`: anel de revolução escuro, cerca de 25 mm de altura, uma faixa só, bordas com chanfro estreito de bordas suavizadas. Técnica declarada: revolução com perfil
- Critérios de reprovação:
  - diâmetro diferente do da base, formando degrau na junção
  - mais alto que uma faixa estreita, ou com ranhura no meio
  - bordas vivas, sem o chanfro estreito
  - fresta visível entre o anel e a base
  - anel na cor cinza-clara da carcaça, quando ele é escuro

### Operações de `anel-cintura`

Passos da receita: 6. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `anel` | lathe ×1, parte ×1, publicarPorta ×2, material ×1, liso ×1 |

### Rodadas de `anel-cintura`

| Rodada | Registrada | Medidas | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- |
| 1 | sem data | passou | 8 | 1 | sem decisão gravada |
| 2 | sem data | passou | 8 | 0 | sem decisão gravada |

Faces e tempo da execução: nenhuma rodada os gravou (`medidas.faces` e `medidas.segundos` entram nas rodadas registradas desde 2026-11-27; as anteriores não são reescritas).

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: O anel é um único lathe. O chanfro de 2 mm, com bordas de raio 0,8, fica em cima e embaixo, e a ranhura de 3 x 2 mm fica no meio. O material anelEscu… | atrito: quem conduz: a montagem pedia a medida 'raio' a portas em anel, que publicam raioExterno; só etapas pegou, de…; modelador: lathe com 10 pontos, 4 arredondados e 64 lados estourou o bloco de 1000 ids; o limite só aparece c… (e mais 2)
- rodada 2: nota: O anel é um lathe de uma faixa só, com 25 mm de altura e o raio vindo da base por vínculo (105 mm). As duas bordas têm chanfro de 2 mm com raio 0,8.… | atrito: pessoa: com recortes da referência mostrou que o anel é só a faixa escura de baixo e que a faixa lisa de cima…; modelador: descrever mede a parte sozinha com o raio da TABELA (90 mm); o raio real de 105 mm, vindo do víncu… (e mais 3)

Defeitos da rodada 2, a última com veredito:

- nenhum

Observação do crítico: Anel escuro com o diâmetro da base, faixa única estreita de cerca de 1/8 do diâmetro e chanfro suave nas duas bordas, sem degrau nem fresta visível.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão (`anel-cintura`)

<!-- dossie:a-mao:anel-cintura:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- O anel é um lathe de uma faixa só, com 25 mm de altura e o raio vindo da base por vínculo (105 mm). As duas bordas têm chanfro de 2 mm com raio 0,8 (nota de passagem da rodada 2)
<!-- dossie:a-mao:anel-cintura:fim -->

### Dívida conhecida, à mão (`anel-cintura`)

<!-- dossie:a-mao:anel-cintura.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- nenhuma registrada: o veredito da rodada 2 não lista defeito
<!-- dossie:a-mao:anel-cintura.divida:fim -->

## Parte `anel-punho-4`

Pasta: `procedural/pecas/braco-robotico/partes/anel-punho-4/`

- Objeto: anel único escuro da junta 4 do punho, centrado na face da frente da carcaça da junta 4, onde o punho passa de 190 para 135 mm e o elo da junta 4 assenta
- Escala: diâmetro do anel do punho, menor que o da carcaça da junta 4 (190 mm), 135 mm
- Referências: `../../referencias/punho-diametro.png`, `../../referencias/lateral-sem-cabo.prancha.png`
- Partes do plano:
  - `anel`: anel reto de revolução escuro, 135 mm de diâmetro e 25 mm de largura, como os outros anéis, perpendicular ao eixo da junta, uma faixa só, bordas com chanfro estreito de 2 mm de bordas suavizadas. Técnica declarada: revolução com perfil de eixo x
- Critérios de reprovação:
  - anel fora do centro da face da frente da carcaça da junta 4
  - diâmetro diferente de 135 mm
  - anel mais grosso que 25 mm
  - anel inclinado em relação ao eixo da junta
  - anel oval, e não redondo
  - bordas vivas, sem o chanfro estreito de 2 mm
  - anel na cor cinza-clara da carcaça, quando ele é escuro

### Operações de `anel-punho-4`

Passos da receita: 6. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `anel` | lathe ×1, parte ×1, publicarPorta ×2, material ×1, liso ×1 |

### Rodadas de `anel-punho-4`

Nenhuma rodada registrada.

### Escolhas de técnica, à mão (`anel-punho-4`)

<!-- dossie:a-mao:anel-punho-4:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- não registrado: a parte não tem rodada com nota de passagem; o cabeçalho da receita só descreve a peça (o anel escuro da junta 4 do punho, na face da frente da carcaça da junta 4 do antebraço)
<!-- dossie:a-mao:anel-punho-4:fim -->

### Dívida conhecida, à mão (`anel-punho-4`)

<!-- dossie:a-mao:anel-punho-4.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- não registrado: a parte não tem rodada com veredito, e nenhuma dívida foi gravada para ela
<!-- dossie:a-mao:anel-punho-4.divida:fim -->

## Parte `anel-punho-5`

Pasta: `procedural/pecas/braco-robotico/partes/anel-punho-5/`

- Objeto: anel único escuro da junta 5 do punho, rente à ponta de baixo do elo da junta 4, onde o elo da junta 5 assenta
- Escala: diâmetro do anel, igual ao do tubo do elo da junta 4, 135 mm
- Referências: `../../referencias/punho-diametro.png`, `../../referencias/lateral-sem-cabo.prancha.png`
- Partes do plano:
  - `anel`: anel reto de revolução escuro, 135 mm de diâmetro e 25 mm de largura, como os outros anéis, perpendicular ao eixo vertical da junta 5, uma faixa só, bordas com chanfro estreito de 2 mm de bordas suavizadas. Técnica declarada: revolução com perfil de eixo x
- Critérios de reprovação:
  - anel inclinado em relação ao eixo vertical da junta 5
  - anel oval, e não redondo
  - anel mais largo que o tubo do elo da junta 4, ou mais estreito, formando degrau na junção
  - anel mais grosso que 25 mm
  - degrau entre o elo da junta 4 e o anel
  - bordas vivas, sem o chanfro estreito de 2 mm
  - anel na cor cinza-clara da carcaça, quando ele é escuro

### Operações de `anel-punho-5`

Passos da receita: 6. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `anel` | lathe ×1, parte ×1, publicarPorta ×2, material ×1, liso ×1 |

### Rodadas de `anel-punho-5`

Nenhuma rodada registrada.

### Escolhas de técnica, à mão (`anel-punho-5`)

<!-- dossie:a-mao:anel-punho-5:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- não registrado: a parte não tem rodada com nota de passagem; o cabeçalho da receita só descreve a peça (o anel escuro da junta 5 do punho, na ponta de baixo do elo da junta 4)
<!-- dossie:a-mao:anel-punho-5:fim -->

### Dívida conhecida, à mão (`anel-punho-5`)

<!-- dossie:a-mao:anel-punho-5.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- não registrado: a parte não tem rodada com veredito, e nenhuma dívida foi gravada para ela
<!-- dossie:a-mao:anel-punho-5.divida:fim -->

## Parte `anel-punho-6`

Pasta: `procedural/pecas/braco-robotico/partes/anel-punho-6/`

- Objeto: anel único escuro da junta 6 do punho, rente à ponta do tubo deitado do elo da junta 5, onde o flange assenta
- Escala: diâmetro do anel, igual ao do tubo do elo da junta 5, 135 mm
- Referências: `../../referencias/punho-diametro.png`, `../../referencias/lateral-sem-cabo.prancha.png`
- Partes do plano:
  - `anel`: anel reto de revolução escuro, 135 mm de diâmetro e 25 mm de largura, como os outros anéis, perpendicular ao eixo do tubo deitado do elo da junta 5, uma faixa só, bordas com chanfro estreito de 2 mm de bordas suavizadas. Técnica declarada: revolução com perfil de eixo x
- Critérios de reprovação:
  - anel inclinado em relação ao eixo do tubo deitado do elo da junta 5
  - anel oval, e não redondo
  - anel mais largo que o tubo do elo da junta 5, ou mais estreito, formando degrau na junção
  - anel mais grosso que 25 mm
  - degrau entre o elo da junta 5 e o anel
  - bordas vivas, sem o chanfro estreito de 2 mm
  - anel na cor cinza-clara da carcaça, quando ele é escuro

### Operações de `anel-punho-6`

Passos da receita: 6. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `anel` | lathe ×1, parte ×1, publicarPorta ×2, material ×1, liso ×1 |

### Rodadas de `anel-punho-6`

Nenhuma rodada registrada.

### Escolhas de técnica, à mão (`anel-punho-6`)

<!-- dossie:a-mao:anel-punho-6:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- não registrado: a parte não tem rodada com nota de passagem; o cabeçalho da receita só descreve a peça (o anel escuro da junta 6 do punho, na ponta (face da frente) do elo da junta 5)
<!-- dossie:a-mao:anel-punho-6:fim -->

### Dívida conhecida, à mão (`anel-punho-6`)

<!-- dossie:a-mao:anel-punho-6.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- não registrado: a parte não tem rodada com veredito, e nenhuma dívida foi gravada para ela
<!-- dossie:a-mao:anel-punho-6.divida:fim -->

## Parte `antebraco`

Pasta: `procedural/pecas/braco-robotico/partes/antebraco/`

- Objeto: antebraço do braço robótico: pé redondo no eixo da junta do cotovelo, encostado no anel, o tubo de 190 mm que sai dele na horizontal para +x do mundo e, na ponta, a carcaça da junta 4, um tubo deitado de eixo paralelo ao do cotovelo
- Escala: diâmetro do tubo e do pé, igual ao do cotovelo e da coluna, 190 mm
- Referências: `../../referencias/cotovelo-eixo.png`, `../../referencias/cotovelo-lado.png`, `../../referencias/antebraco-opcoes.png`, `../../referencias/lateral-sem-cabo.prancha.png`
- Partes do plano:
  - `pe`: disco redondo de eixo da junta do cotovelo (-Z no mundo), 190 mm de diâmetro e de espessura, com a face de dentro encostada no anel do antebraço, as duas faces rentes ao tubo, fundido ao tubo com concordância no encontr…. Técnica declarada: lathe de eixo x unido ao tubo por unir; arredondarCostura de raio constante em modo curvo, com raioMinimo e afinarPontas; chanfro de 2 mm nas duas faces do perfil
  - `tubo`: cilindro reto de 190 mm, perpendicular ao eixo da junta, para +x do mundo, sem degrau, rente às duas faces do pé, até o centro da carcaça (443 mm do eixo; 253 mm aparentes entre pé e carcaça). Técnica declarada: lathe de eixo z unido ao pé e à carcaça por unir, sem chanfro na ponta (que fica dentro da carcaça); o arredondamento afina até sumir onde o encontro é tangente
  - `carcaca`: tubo deitado de 190 mm de diâmetro e de comprimento, eixo z do mundo, centrado na ponta do tubo, ponta de trás rente às costas dele; face da frente plana com chanfro de 2 mm, para +Z, é a saída do anel da junta 4; fundi…. Técnica declarada: lathe de eixo x com chanfro de 2 mm no perfil, unido ao tubo por unir; arredondarCostura de raio 10, modo curvo; avancoDaPonta de 0,05 mm na tampa de trás; parte por região
- Critérios de reprovação:
  - tubo que não saia na horizontal para +x do mundo (por exemplo, seguindo o eixo da junta, para trás)
  - pé fora do eixo da junta do cotovelo, ou não encostado no anel do antebraço
  - diâmetro do tubo ou do pé diferente de 190 mm
  - distância do eixo da junta do cotovelo ao eixo da carcaça diferente de 443 mm (253 mm de tubo aparente entre o pé e a carcaça)
  - eixo da carcaça que não seja paralelo ao da junta do cotovelo e do ombro (eixo z do mundo)
  - face da frente da carcaça (a saída) voltada para o mesmo lado da saída do cotovelo (-Z do mundo), em vez do oposto (+Z)
  - carcaça de diâmetro diferente de 190 mm ou de comprimento diferente de 190 mm, ou com a ponta de trás fora de rente às costas do tubo
  - fresta, emenda, degrau ou sulco entre o tubo e a carcaça, ou quina viva no encontro: precisa ser uma peça só
  - tubo afunilado, ou com degrau depois do pé ou na entrada da carcaça
  - tubo passando de uma face do pé, ou recuado dela, em vez de rente às duas
  - quina viva ou faixa de sombra no encontro do pé com o tubo, ou fresta, emenda ou parafuso entre eles: precisa ser uma peça só
  - aresta viva nas bordas das tampas, sem o chanfro estreito de 2 mm

### Operações de `antebraco`

Passos da receita: 10. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `tubo` | parte ×1 |
| `pe` | parte ×1 |
| `carcaca` | parte ×1 |

### Rodadas de `antebraco`

Nenhuma rodada registrada.

### Escolhas de técnica, à mão (`antebraco`)

<!-- dossie:a-mao:antebraco:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- não registrado: a parte não tem rodada com nota de passagem; o cabeçalho da receita só descreve a peça (um pé redondo deitado no eixo da junta do cotovelo, o tubo que sai dele na horizontal e, na ponta, a carcaça da junta 4, numa malha única)
<!-- dossie:a-mao:antebraco:fim -->

### Dívida conhecida, à mão (`antebraco`)

<!-- dossie:a-mao:antebraco.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- não registrado: a parte não tem rodada com veredito, e nenhuma dívida foi gravada para ela
<!-- dossie:a-mao:antebraco.divida:fim -->

## Parte `base`

Pasta: `procedural/pecas/braco-robotico/partes/base/`

- Objeto: base do braço robótico industrial, presa no chão, com uma caixa colada no lado esquerdo que guarda a placa de controle
- Escala: diâmetro do corpo da base, 210 mm
- Referências: `../../referencias/lateral.prancha.png`
- Partes do plano:
  - `corpo`: cilindro de revolução em pé, 210 mm de diâmetro e 200 mm de altura; a quina do topo leva só um chanfro pequeno, sem sulco na junção com o anel. Técnica declarada: revolução com perfil
  - `pe`: placa de 20 mm de altura, 230 mm de lado, que avança à esquerda por baixo da caixa até o meio dela; cantos e borda arredondados. Técnica declarada: placa com cantos e bordas arredondados
  - `caixaLateral`: caixa oca de cantos arredondados encostada no corpo em -X, 50 mm de saída, apoiada no pé só onde ele existe, 10 mm mais baixa que o corpo, com parede de 3 mm e uma janela com moldura na face de fora. Técnica declarada: caixa com bordas arredondadas menos o oco e a janela
  - `tampaDaCaixa`: tampa de vidro fumê leve no contorno da janela, de cantos arredondados, com a espessura da parede e a aresta de fora chanfrada em 1,2 mm, assentada na moldura e rente à face de fora da caixa. Técnica declarada: loft de seções do contorno da janela
  - `parafusosDaTampa`: quatro parafusos de cabeça de 5,5 mm nos cantos da tampa, a cabeça na face de fora e a haste de 3 mm furando a tampa. Técnica declarada: revolução com perfil
  - `fixacaoDaPlaca`: quatro espaçadores de 6 mm da face de trás da placa até dentro do corpo e as quatro cabeças de parafuso na face de cima, nos furos de fixação. Técnica declarada: revolução com perfil
  - `placa`: placa de circuito de 165 por 100 mm e 1.6 mm de espessura, com 4 furo(s) de fixação, 185 furo(s) de terminal e as ilhas de cobre das duas faces. Técnica declarada: placa declarada da família componente-eletronico: o laminado e o cobre por extrusão furada
  - `a1`: driver de passo da junta 1: modulo-de-placa (modulo-driver-de-passo) na face de cima da placa placa, em [62, -33] mm, com giro de 0 graus. Técnica declarada: chamada da família componente-eletronico, posta pela placa declarada
  - `c1`: capacitor do driver da junta 1: eletrolitico-radial (eletrolitico-6-3x11) na face de cima da placa placa, em [62, -20.5] mm, com giro de 0 graus. Técnica declarada: chamada da família componente-eletronico, posta pela placa declarada
  - `j1`: conector do motor da junta 1: barra-de-pinos (barra-1x8) na face de cima da placa placa, em [62, -46] mm, com giro de 0 graus. Técnica declarada: chamada da família componente-eletronico, posta pela placa declarada
  - `a2`: driver de passo da junta 2: modulo-de-placa (modulo-driver-de-passo) na face de cima da placa placa, em [62, 33] mm, com giro de 0 graus. Técnica declarada: chamada da família componente-eletronico, posta pela placa declarada
  - `c2`: capacitor do driver da junta 2: eletrolitico-radial (eletrolitico-6-3x11) na face de cima da placa placa, em [62, 20.5] mm, com giro de 0 graus. Técnica declarada: chamada da família componente-eletronico, posta pela placa declarada
  - `j2`: conector do motor da junta 2: barra-de-pinos (barra-1x8) na face de cima da placa placa, em [62, 46] mm, com giro de 0 graus. Técnica declarada: chamada da família componente-eletronico, posta pela placa declarada
  - `a3`: driver de passo da junta 3: modulo-de-placa (modulo-driver-de-passo) na face de cima da placa placa, em [32, -33] mm, com giro de 0 graus. Técnica declarada: chamada da família componente-eletronico, posta pela placa declarada
  - `c3`: capacitor do driver da junta 3: eletrolitico-radial (eletrolitico-6-3x11) na face de cima da placa placa, em [32, -20.5] mm, com giro de 0 graus. Técnica declarada: chamada da família componente-eletronico, posta pela placa declarada
  - `j3`: conector do motor da junta 3: barra-de-pinos (barra-1x8) na face de cima da placa placa, em [32, -46] mm, com giro de 0 graus. Técnica declarada: chamada da família componente-eletronico, posta pela placa declarada
  - `a4`: driver de passo da junta 4: modulo-de-placa (modulo-driver-de-passo) na face de cima da placa placa, em [32, 33] mm, com giro de 0 graus. Técnica declarada: chamada da família componente-eletronico, posta pela placa declarada
  - `c4`: capacitor do driver da junta 4: eletrolitico-radial (eletrolitico-6-3x11) na face de cima da placa placa, em [32, 20.5] mm, com giro de 0 graus. Técnica declarada: chamada da família componente-eletronico, posta pela placa declarada
  - `j4`: conector do motor da junta 4: barra-de-pinos (barra-1x8) na face de cima da placa placa, em [32, 46] mm, com giro de 0 graus. Técnica declarada: chamada da família componente-eletronico, posta pela placa declarada
  - `a5`: driver de passo da junta 5: modulo-de-placa (modulo-driver-de-passo) na face de cima da placa placa, em [2, -33] mm, com giro de 0 graus. Técnica declarada: chamada da família componente-eletronico, posta pela placa declarada
  - `c5`: capacitor do driver da junta 5: eletrolitico-radial (eletrolitico-6-3x11) na face de cima da placa placa, em [2, -20.5] mm, com giro de 0 graus. Técnica declarada: chamada da família componente-eletronico, posta pela placa declarada
  - `j5`: conector do motor da junta 5: barra-de-pinos (barra-1x8) na face de cima da placa placa, em [2, -46] mm, com giro de 0 graus. Técnica declarada: chamada da família componente-eletronico, posta pela placa declarada
  - `a6`: driver de passo da junta 6: modulo-de-placa (modulo-driver-de-passo) na face de cima da placa placa, em [2, 33] mm, com giro de 0 graus. Técnica declarada: chamada da família componente-eletronico, posta pela placa declarada
  - `c6`: capacitor do driver da junta 6: eletrolitico-radial (eletrolitico-6-3x11) na face de cima da placa placa, em [2, 20.5] mm, com giro de 0 graus. Técnica declarada: chamada da família componente-eletronico, posta pela placa declarada
  - `j6`: conector do motor da junta 6: barra-de-pinos (barra-1x8) na face de cima da placa placa, em [2, 46] mm, com giro de 0 graus. Técnica declarada: chamada da família componente-eletronico, posta pela placa declarada
  - `u1`: microcontrolador: modulo-de-placa (modulo-microcontrolador) na face de cima da placa placa, em [30, 0] mm, com giro de 0 graus. Técnica declarada: chamada da família componente-eletronico, posta pela placa declarada
  - `j7`: entrada de alimentação: borne-de-parafuso (borne-2-vias) na face de cima da placa placa, em [-74, 25] mm, com giro de -90 graus. Técnica declarada: chamada da família componente-eletronico, posta pela placa declarada
  - `c7`: capacitor de entrada da alimentação: eletrolitico-radial (eletrolitico-6-3x11) na face de cima da placa placa, em [-45, 8] mm, com giro de 0 graus. Técnica declarada: chamada da família componente-eletronico, posta pela placa declarada
  - `u2`: regulador de 5 V: to-220 (to-220-no-dissipador) na face de cima da placa placa, em [-45, -22] mm, com giro de 0 graus. Técnica declarada: chamada da família componente-eletronico, posta pela placa declarada
  - `hs1`: dissipador do regulador: dissipador-to-220 (dissipador-to-220) na face de cima da placa placa, em [-45, -22] mm, com giro de 0 graus. Técnica declarada: chamada da família componente-eletronico, posta pela placa declarada
  - `c8`: capacitor de saída do regulador: ceramico-de-disco (ceramico-disco-5) na face de cima da placa placa, em [-45, -12] mm, com giro de 0 graus. Técnica declarada: chamada da família componente-eletronico, posta pela placa declarada
  - `d1`: LED de ligado: led (led-3) na face de cima da placa placa, em [-74, 0] mm, com giro de 0 graus. Técnica declarada: chamada da família componente-eletronico, posta pela placa declarada
  - `r1`: resistor do LED: resistor-axial (resistor-1-4w) na face de cima da placa placa, em [-74, -10] mm, com giro de 0 graus. Técnica declarada: chamada da família componente-eletronico, posta pela placa declarada
- Critérios de reprovação:
  - o corpo não é redondo visto de cima
  - o pé não é quadrado de cantos arredondados visto de cima
  - sulco visível entre o topo do corpo e o anel, ou quina viva na borda do pé
  - a caixa solta do corpo, com fresta, ou flutuando acima do pé
  - a caixa do lado errado: na vista frontal ela fica à esquerda, em -X
  - a placa de controle tocando a parede da caixa ou o corpo, ou um componente saindo pela janela
  - a tampa opaca ou incolor a ponto de não se ver, sem parafusos nos cantos, solta da moldura, saindo da face de fora ou tocando a placa ou um componente
  - um componente atravessando outro, ou fora da face da placa

### Operações de `base`

Passos da receita: 2187. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `corpo` | lathe ×1, parte ×1, publicarPorta ×1, liso ×1 |
| `pe` | loft ×1, parte ×1, liso ×1 |
| `caixaLateral` | loft ×2, extrusao ×1, rotaciona ×1, transladar ×1, subtrair ×1, parte ×1, liso ×1 |
| `tampaDaCaixa` | loft ×1, parte ×1 |
| `parafusosDaTampa` | lathe ×8, parte ×8 |
| `placa` | extrusao ×493, parte ×493, solido ×493, rotaciona ×1, transladar ×1 |
| `a1` | chamferBox ×6, arranja ×2, parte ×8, material ×8, solido ×8, transladar ×2, rotaciona ×1 |
| `c1` | lathe ×4, cubo ×2, subtrair ×1, extrusao ×1, parte ×5, material ×5, solido ×5, transladar ×2, rotaciona ×1 |
| `j1` | chamferBox ×2, arranja ×1, parte ×3, material ×3, solido ×3, transladar ×2, rotaciona ×1 |
| `a2` | chamferBox ×6, arranja ×2, parte ×8, material ×8, solido ×8, transladar ×2, rotaciona ×1 |
| `c2` | lathe ×4, cubo ×2, subtrair ×1, extrusao ×1, parte ×5, material ×5, solido ×5, transladar ×2, rotaciona ×1 |
| `j2` | chamferBox ×2, arranja ×1, parte ×3, material ×3, solido ×3, transladar ×2, rotaciona ×1 |
| `a3` | chamferBox ×6, arranja ×2, parte ×8, material ×8, solido ×8, transladar ×2, rotaciona ×1 |
| `c3` | lathe ×4, cubo ×2, subtrair ×1, extrusao ×1, parte ×5, material ×5, solido ×5, transladar ×2, rotaciona ×1 |
| `j3` | chamferBox ×2, arranja ×1, parte ×3, material ×3, solido ×3, transladar ×2, rotaciona ×1 |
| `a4` | chamferBox ×6, arranja ×2, parte ×8, material ×8, solido ×8, transladar ×2, rotaciona ×1 |
| `c4` | lathe ×4, cubo ×2, subtrair ×1, extrusao ×1, parte ×5, material ×5, solido ×5, transladar ×2, rotaciona ×1 |
| `j4` | chamferBox ×2, arranja ×1, parte ×3, material ×3, solido ×3, transladar ×2, rotaciona ×1 |
| `a5` | chamferBox ×6, arranja ×2, parte ×8, material ×8, solido ×8, transladar ×2, rotaciona ×1 |
| `c5` | lathe ×4, cubo ×2, subtrair ×1, extrusao ×1, parte ×5, material ×5, solido ×5, transladar ×2, rotaciona ×1 |
| `j5` | chamferBox ×2, arranja ×1, parte ×3, material ×3, solido ×3, transladar ×2, rotaciona ×1 |
| `a6` | chamferBox ×6, arranja ×2, parte ×8, material ×8, solido ×8, transladar ×2, rotaciona ×1 |
| `c6` | lathe ×4, cubo ×2, subtrair ×1, extrusao ×1, parte ×5, material ×5, solido ×5, transladar ×2, rotaciona ×1 |
| `j6` | chamferBox ×2, arranja ×1, parte ×3, material ×3, solido ×3, transladar ×2, rotaciona ×1 |
| `u1` | chamferBox ×6, arranja ×2, parte ×8, material ×8, solido ×8, transladar ×2, rotaciona ×1 |
| `j7` | chamferBox ×1, cubo ×6, lathe ×4, subtrair ×3, parte ×5, material ×5, solido ×5, rotaciona ×2, transladar ×2 |
| `c7` | lathe ×4, cubo ×2, subtrair ×1, extrusao ×1, parte ×5, material ×5, solido ×5, transladar ×2, rotaciona ×1 |
| `u2` | extrusao ×1, chamferBox ×1, cubo ×2, unir ×1, arranja ×1, parte ×4, material ×4, solido ×4, transladar ×2, rotaciona ×1 |
| `hs1` | extrusao ×3, cubo ×2, parte ×5, material ×5, solido ×5, transladar ×2, rotaciona ×1 |
| `c8` | lathe ×1, friso ×2, parte ×3, material ×3, solido ×3, transladar ×2, rotaciona ×1 |
| `d1` | lathe ×1, cubo ×3, subtrair ×1, parte ×3, material ×3, solido ×3, transladar ×2, rotaciona ×1 |
| `r1` | lathe ×5, friso ×2, parte ×7, material ×7, solido ×7, transladar ×2, rotaciona ×1 |
| `fixacaoDaPlaca` | lathe ×8, parte ×8 |

### Rodadas de `base`

| Rodada | Registrada | Medidas | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- |
| 1 | sem data | passou | 8 | 3 | sem decisão gravada |
| 2 | sem data | passou | 8 | 0 | sem decisão gravada |
| 3 | sem data | passou | 8 | 1 | sem decisão gravada |
| 4 | sem data | passou | 8 | 0 | sem decisão gravada |

Faces e tempo da execução: nenhuma rodada os gravou (`medidas.faces` e `medidas.segundos` entram nas rodadas registradas desde 2026-11-27; as anteriores não são reescritas).

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: O corpo é um lathe com concordância no topo. O assento publica a tampa, faixa 10, num número que só vale enquanto segmentosCurva for 8 e fileteDoTopo… | atrito: ferramenta: a bancada enquadrava o gizmo escondido, 5x maior que a peça; desde 15/09 a peça saía pequena num…; ferramenta: npm run etapas falhava com etapas seguintes sem geometria; agora resolve até a primeira receita v… (e mais 4)
- rodada 2: nota: Nesta rodada só mudou o acabamento e a largura da caixa. Pé e caixa, loft de seções em arco, receberam liso, porque sem isso a sombra mostrava cada s… | atrito: modelador: o efeito do liso sobre os degraus do loft só aparece na imagem; nenhuma medida diz se uma parte fi…; modelador: liso precisa de um passo por origem; um passo por parte evitaria esquecer um loft, como aconteceu… (e mais 1)
- rodada 3: nota: Nesta rodada só mudaram raioDoCorpo, que passou a 105 (diâmetro 210), e ladoDoPe, que passou a 230, por decisão da pessoa, que achou o conjunto estre… | atrito: pessoa: vendo base e anel montados achou o conjunto estreito; corpo passou a 210 mm e pé a 230 mm; ferramenta: o registro de etapas não via receita mudada depois do aceite quando as juntas continuavam passand… (e mais 2)
- rodada 4: nota: O pé deixou de ser centrado: vai de -(R+avancoDoPe) a +ladoDoPe/2 em X e fica em ±ladoDoPe/2 em Z; se mudar o raio ou o lado, confira que a sobra de… | atrito: modelador: trocar o filete pelo chanfro mudou o número de faixas do lathe e deixou a porta assento órfã; o ín…; modelador: a porta declara raio 105 mm e a face plana do topo vai até 103,5 mm por causa do chanfro; nenhuma… (e mais 2)

Defeitos da rodada 4, a última com veredito:

- nenhum

Observação do crítico: Base fiel ao alvo em silhueta e proporção, com corpo de revolução, pé arredondado passando sob parte da caixa e caixa colada à esquerda com botão.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão (`base`)

<!-- dossie:a-mao:base:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- O pé deixou de ser centrado: vai de -(R+avancoDoPe) a +ladoDoPe/2 em X e fica em ±ladoDoPe/2 em Z; se mudar o raio ou o lado, confira que a sobra de +X continua em 10 mm. O topo do corpo tem chanfro de 1,5 mm (chanfroDoTopo) no lugar do filete, e o perfil ficou com 4 faixas: a porta assento cita a faixa 3, a da face do topo (nota de passagem da rodada 4)
<!-- dossie:a-mao:base:fim -->

### Dívida conhecida, à mão (`base`)

<!-- dossie:a-mao:base.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- nenhuma registrada: o veredito da rodada 4 não lista defeito
<!-- dossie:a-mao:base.divida:fim -->

## Parte `braco`

Pasta: `procedural/pecas/braco-robotico/partes/braco/`

- Objeto: braço superior do braço robótico, rígido da junta do ombro à do cotovelo: pé redondo, tubo vertical de 190 mm e tubo deitado de 190 mm com a saída redonda do antebraço
- Escala: diâmetro dos três tubos, igual ao da coluna, 190 mm
- Referências: `../../referencias/coluna-reta.png`, `../../referencias/coluna-reta-lado.png`, `../../referencias/cotovelo-opcao3.png`
- Partes do plano:
  - `pe`: disco redondo de eixo Z (o da junta do ombro), 190 mm de diâmetro e de espessura, encostado na face do anel da junta, fundido ao tubo vertical; faces planas com chanfro de 2 mm; a parte é o disco até 70 mm acima do eixo. Técnica declarada: lathe de eixo z unido aos outros dois tubos por unir; arredondarCostura de raio 10 em 144 lados, modo curvo, com raioMinimo e afinarPontas; chanfro de 2 mm no perfil; parte por região
  - `coluna`: tubo vertical redondo e reto de 190 mm, do pé até o eixo da junta do cotovelo, sem degrau nem emenda no encontro com o tubo deitado; inclui o arco de cima do pé, a metade de baixo do tubo deitado e as costuras. Técnica declarada: lathe de eixo y sem chanfro, unido ao pé e ao tubo deitado por unir; arredondarCostura de raio 10 em modo curvo
  - `cotovelo`: metade de cima do tubo deitado de 190 mm e 210 mm de comprimento, eixo z paralelo ao do ombro; ponta da frente rente à frente do tubo vertical; face de trás plana com chanfro de 2 mm, que é a saída. Técnica declarada: lathe de eixo z, tampas planas com chanfro de 2 mm no perfil, unido ao tubo vertical por unir; o arredondamento afina até sumir na tampa da frente
- Critérios de reprovação:
  - tubo vertical que afunila, engrossa ou tem diâmetro diferente de 190 mm em algum trecho, ou tubo deitado de diâmetro diferente de 190 mm
  - altura do fundo do pé ao topo do conjunto diferente de 714 mm (502 mm até o topo da coluna mais 117 mm até o eixo do cotovelo mais 95 mm)
  - pé que não é redondo em volta do eixo da junta, ou de diâmetro diferente do da coluna
  - fresta, emenda, degrau, sulco ou parafuso em qualquer encontro dos três tubos: precisa ser uma peça só
  - pé afastado da face do anel da junta ou entrando nele
  - qualquer ponto do pé e do tubo vertical atrás do plano da face do anel (z menor que 0 no referencial da peça): atravessaria o bloco do ombro
  - junta do cotovelo com eixo que não seja paralelo ao da junta do ombro (+Z), ou saída para o mesmo lado da saída do ombro em vez do oposto (-Z)
  - ponta da frente do tubo deitado além da frente do tubo vertical, ou recuada dela
  - quina viva ou faixa de sombra no encontro do pé com o tubo vertical ou no dos dois tubos
  - saída fora do eixo do tubo deitado, ou sem a face redonda plana de eixo z (-Z)
  - bordas vivas nas tampas de fora, sem o chanfro de 2 mm, ou chanfro nas bordas do encontro
  - curso declarado além do que a geometria permite: nenhum toque com ombro, anel da cintura ou base em ângulo algum; cerca de 141 graus da vertical para cada lado até o chão (eixo a 360 mm)

### Operações de `braco`

Passos da receita: 10. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `coluna` | parte ×1 |
| `pe` | parte ×1 |
| `cotovelo` | parte ×1 |

### Rodadas de `braco`

| Rodada | Registrada | Medidas | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- |
| 1 | sem data | passou | 7 | 2 | sem decisão gravada |
| 2 | sem data | passou | 6 | 3 | sem decisão gravada |
| 3 | sem data | passou | 6 | 3 | sem decisão gravada |
| 4 | sem data | passou | 7 | 3 | sem decisão gravada |
| 5 | sem data | passou | 7 | 2 | sem decisão gravada |

Faces e tempo da execução: nenhuma rodada os gravou (`medidas.faces` e `medidas.segundos` entram nas rodadas registradas desde 2026-11-27; as anteriores não são reescritas).

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: Pe e coluna sao partes nomeadas de um solido fundido para a porta do pe medir so o pe. Sem arredondarCostura (triangulo degenerado). Topo com face de… | atrito: arredondarCostura no encontro de dois cilindros de mesmo raio deixa triangulo degenerado e a auditoria de int…; conferirPortasNaForma mede a parte inteira: a coluna tangente ao plano do anel reprovava a porta do pe; resol… (e mais 4)
- rodada 2: nota: Pé com 150 mm de diâmetro (raio 3 mm menor que a coluna) e arredondarCostura de 12 mm: é o ponto que fecha a auditoria. Pé e coluna são partes nomead… | atrito: arredondarCostura entre cilindros quase de mesmo raio só fecha a auditoria em pontos isolados (raio 10, 12 ou…; para o encontro sair arredondado foi preciso afastar o pé 3 mm de raio da medida do PLANO (e mais 3)
- rodada 3: nota: Pé do mesmo raio da coluna: a união sai limpa. O canto é fundo só junto às faces do pé, onde a coluna fica tangente a elas e o arredondamento precisa… | atrito: os agentes modeladores pararam num bloqueio automático do serviço; quem conduz fez a rodada com a opção nova…; com o pé e a coluna do mesmo raio o canto só é fundo junto às faces do pé, onde a regiao corta
- rodada 4: nota: Pé do mesmo raio da coluna: a união sai limpa. O canto é fundo só junto às faces do pé, onde a coluna fica tangente a elas e o arredondamento precisa… | atrito: os agentes modeladores pararam num bloqueio automático do serviço; quem conduz fez a rodada com a opção nova…; a pessoa pediu a segunda correção da ferramenta depois da parada sem convergência
- rodada 5: nota: Pé do mesmo raio da coluna: a união sai limpa. O canto é fundo só junto às faces do pé, onde a coluna fica tangente a elas e o arredondamento precisa… | atrito: os agentes modeladores pararam num bloqueio automático do serviço; quem conduz fez a rodada com a opção nova…; o crítico apontou um degrau em coordenada da isométrica onde a imagem mostra só a borda do pé

Defeitos da rodada 5, a última com veredito:

- `coluna`, superficie (segmentado): encontro com o pé, lado +z e lado direito, logo acima do pé
- `pe`, superficie (segmentado): costura de entrada da coluna no pé, face cilíndrica superior

Observação do crítico: Silhueta, altura e diâmetro batem com a referência reta e redonda; só a costura do pé com a coluna mostra rasgo serrilhado e entalhe de sombra no lugar da concordância contínua prometida.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão (`braco`)

<!-- dossie:a-mao:braco:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- Pé do mesmo raio da coluna: a união sai limpa. O canto é fundo só junto às faces do pé, onde a coluna fica tangente a elas e o arredondamento precisa parar; no meio ele quase some (nota de passagem da rodada 5)
<!-- dossie:a-mao:braco:fim -->

### Dívida conhecida, à mão (`braco`)

<!-- dossie:a-mao:braco.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- `coluna`, superficie: encontro com o pé, lado +z e lado direito, logo acima do pé: aparece no veredito da rodada 5 e nenhuma decisão da pessoa gravada o aceita nem o resolve
- `pe`, superficie: costura de entrada da coluna no pé, face cilíndrica superior: aparece no veredito da rodada 5 e nenhuma decisão da pessoa gravada o aceita nem o resolve
<!-- dossie:a-mao:braco.divida:fim -->

## Parte `elo-punho-4`

Pasta: `procedural/pecas/braco-robotico/partes/elo-punho-4/`

- Objeto: elo da junta 4 do punho do braço robótico: pé redondo no eixo da junta 4, encostado no anel da junta 4, e o tubo de 135 mm que desce dele na vertical, para baixo no mundo, até a junta 5
- Escala: diâmetro do tubo e do pé, igual ao do anel da junta 4, 135 mm
- Referências: `../../referencias/punho-diametro.png`, `../../referencias/lateral-sem-cabo.prancha.png`
- Partes do plano:
  - `pe`: disco redondo de eixo da junta 4, 135 mm de diâmetro e de espessura, com a face de dentro encostada no anel da junta 4, as duas faces rentes ao tubo, fundido ao tubo com concordância no encontro: uma peça só. Técnica declarada: lathe de eixo x unido ao tubo por unir; arredondarCostura de raio constante em modo curvo, com raioMinimo e afinarPontas; chanfro de 2 mm nas duas faces do perfil
  - `tubo`: cilindro reto de 135 mm, descendo na vertical para baixo no mundo, sem degrau, rente às duas faces do pé, 200 mm do eixo da junta 4 até a ponta; a ponta de baixo, plana com chanfro de 2 mm, é a saída do anel da junta 5. Técnica declarada: lathe de eixo y unido ao pé por unir, com chanfro de 2 mm só na ponta de baixo (a de cima fica dentro do pé); o arredondamento afina até sumir onde o encontro é tangente
- Critérios de reprovação:
  - tubo que não desça na vertical, para baixo no mundo (por exemplo, seguindo o eixo da junta, ou para cima)
  - diâmetro do tubo ou do pé diferente de 135 mm
  - pé fora do eixo da junta 4, ou não encostado no anel da junta 4
  - distância do eixo da junta 4 à ponta do tubo diferente de 200 mm
  - tubo afunilado, ou com degrau depois do pé
  - tubo passando de uma face do pé, ou recuado dela, em vez de rente às duas
  - quina viva ou faixa de sombra no encontro do pé com o tubo, ou fresta, emenda ou parafuso entre eles: precisa ser uma peça só
  - aresta viva nas bordas das tampas, sem o chanfro estreito de 2 mm

### Operações de `elo-punho-4`

Passos da receita: 8. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `tubo` | parte ×1 |
| `pe` | parte ×1 |

### Rodadas de `elo-punho-4`

Nenhuma rodada registrada.

### Escolhas de técnica, à mão (`elo-punho-4`)

<!-- dossie:a-mao:elo-punho-4:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- não registrado: a parte não tem rodada com nota de passagem; o cabeçalho da receita só descreve a peça (o elo rígido entre a junta 4 e a junta 5 do punho: um pé redondo no eixo da junta 4 e o tubo que desce dele na vertical, numa malha única)
<!-- dossie:a-mao:elo-punho-4:fim -->

### Dívida conhecida, à mão (`elo-punho-4`)

<!-- dossie:a-mao:elo-punho-4.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- não registrado: a parte não tem rodada com veredito, e nenhuma dívida foi gravada para ela
<!-- dossie:a-mao:elo-punho-4.divida:fim -->

## Parte `elo-punho-5`

Pasta: `procedural/pecas/braco-robotico/partes/elo-punho-5/`

- Objeto: elo da junta 5 do punho do braço robótico: pé curto no eixo da junta 5, encostado no anel da junta 5, e o tubo deitado de 135 mm, perpendicular a esse eixo, paralelo ao eixo da junta 4, que leva a junta 6
- Escala: diâmetro do tubo deitado e do pé, igual ao do anel da junta 5, 135 mm
- Referências: `../../referencias/punho-diametro.png`, `../../referencias/lateral-sem-cabo.prancha.png`
- Partes do plano:
  - `pe`: disco redondo de eixo da junta 5 (vertical), 135 mm de diâmetro e de espessura, com a face de dentro encostada no anel da junta 5, as duas faces rentes ao tubo, fundido ao tubo com concordância no encontro: uma peça só. Técnica declarada: lathe de eixo x unido ao tubo por unir; arredondarCostura de raio constante em modo curvo, com raioMinimo e afinarPontas; chanfro de 2 mm nas duas faces do perfil
  - `tubo`: cilindro reto deitado, 135 mm de diâmetro e de comprimento, eixo horizontal (z do mundo), perpendicular ao da junta 5, que o atravessa no meio; a ponta de +Z, com chanfro de 2 mm, é a saída da junta 6. Técnica declarada: lathe de eixo z unido ao pé por unir, com chanfro de 2 mm nas duas pontas; o arredondamento afina até sumir onde o encontro é tangente
- Critérios de reprovação:
  - eixo do tubo deitado que não seja perpendicular ao da junta 5 (horizontal), ou que não seja paralelo ao da junta 4 (z do mundo)
  - diâmetro do tubo ou do pé diferente de 135 mm
  - tubo fora do eixo da junta 5: o eixo da junta 5 precisa passar pelo meio do tubo deitado
  - saída (a face da ponta) voltada para o lado oposto ao da face da junta 4 (-Z do mundo), em vez de +Z
  - comprimento do tubo deitado diferente de 135 mm
  - tubo afunilado, ou com degrau
  - quina viva ou faixa de sombra no encontro do pé com o tubo, ou fresta, emenda ou parafuso entre eles: precisa ser uma peça só
  - aresta viva nas bordas das tampas, sem o chanfro estreito de 2 mm

### Operações de `elo-punho-5`

Passos da receita: 8. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `tubo` | parte ×1 |
| `pe` | parte ×1 |

### Rodadas de `elo-punho-5`

Nenhuma rodada registrada.

### Escolhas de técnica, à mão (`elo-punho-5`)

<!-- dossie:a-mao:elo-punho-5:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- não registrado: a parte não tem rodada com nota de passagem; o cabeçalho da receita só descreve a peça (o elo rígido entre a junta 5 e a junta 6 do punho: um pé curto no eixo da junta 5 e o tubo deitado que o atravessa, numa malha única)
<!-- dossie:a-mao:elo-punho-5:fim -->

### Dívida conhecida, à mão (`elo-punho-5`)

<!-- dossie:a-mao:elo-punho-5.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- não registrado: a parte não tem rodada com veredito, e nenhuma dívida foi gravada para ela
<!-- dossie:a-mao:elo-punho-5.divida:fim -->

## Parte `flange`

Pasta: `procedural/pecas/braco-robotico/partes/flange/`

- Objeto: flange do braço robótico: disco de 154 mm de diâmetro e 43 mm de espessura, centrado na face da frente do anel da junta 6, com oito furos em círculo e um furo central na face de fora, onde a ferramenta se prende
- Escala: diâmetro do disco, 154 mm
- Referências: `../../referencias/punho-diametro.png`, `../../referencias/lateral-sem-cabo.prancha.png`
- Partes do plano:
  - `disco`: disco de 154 mm por 43 mm, eixo da junta 6, centrado no anel, claro como as carcaças, chanfro de 2 mm; na face de fora, oito furos cegos de 6 mm num círculo de 125 mm e um central de 30 mm, 6 mm de fundo. Técnica declarada: revolução com perfil de eixo x e chanfro no perfil; furos pela operação furo (cegos), a partir da face da frente
- Critérios de reprovação:
  - diâmetro do disco diferente de 154 mm
  - espessura do disco diferente de 43 mm
  - disco fora do centro do anel da junta 6, ou com o eixo inclinado em relação a ele
  - disco sem os furos: faltar os oito furos em círculo ou o furo central na face de fora
  - furo passante, ou furos na face de dentro, a que assenta no anel
  - aresta viva nas bordas, sem o chanfro de 2 mm
  - disco na cor escura dos anéis, quando ele é cinza-claro como as carcaças

### Operações de `flange`

Passos da receita: 7. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `disco` | parte ×1 |

### Rodadas de `flange`

Nenhuma rodada registrada.

### Escolhas de técnica, à mão (`flange`)

<!-- dossie:a-mao:flange:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- não registrado: a parte não tem rodada com nota de passagem; o cabeçalho da receita só descreve a peça (o disco onde a ferramenta se prende, na face da frente do anel da junta 6)
<!-- dossie:a-mao:flange:fim -->

### Dívida conhecida, à mão (`flange`)

<!-- dossie:a-mao:flange.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- não registrado: a parte não tem rodada com veredito, e nenhuma dívida foi gravada para ela
<!-- dossie:a-mao:flange.divida:fim -->

## Parte `ombro`

Pasta: `procedural/pecas/braco-robotico/partes/ombro/`

- Objeto: ombro do braço robótico: gira com a cintura e carrega a junta do ombro, de eixo horizontal
- Escala: diâmetro do anel da cintura, onde o pé assenta, 210 mm
- Referências: `../../ALINHAMENTO.md`
- Partes do plano:
  - `pescoco`: L de ponta-cabeça de 190 mm de largura por 220 de comprimento na direção da junta: parte de pé com a frente recuada 30 mm da deitada, quinas de 75 em planta, saída redonda do diâmetro da largura; eixo a 115, topo a 210. Técnica declarada: uma malha contínua por subdivisao de gaiola de anéis do pé à saída; seção de cantos arredondados que vira redonda; curva do encontro de baixo nos pontos da gaiola; vincos vivos na borda de baixo e na borda da saída
  - `anel`: faixa fina de uns 28 mm, eixo Z, com o mesmo diâmetro da saída (190 mm), encostada na face da saída sem entrar nela, escura. Técnica declarada: revolução com perfil
- Critérios de reprovação:
  - parte de pé sem o degrau em relação à parte deitada (frentes no mesmo plano)
  - saída redonda maior que a largura do bloco, sobrando por baixo ou pelos lados
  - saída com diâmetro diferente do anel
  - facetas ou sombreado torcido na faixa em que a seção vira redonda junto ao anel
  - rasgo, quina viva ou degrau de sombra no encontro de baixo entre a frente da parte de pé e a parte deitada
  - rasgo ou degrau de sombra nos cantos junto à saída
  - seção de cima facetada na vista de cima, em polígono em vez de cantos arredondados contínuos
  - corpo de seção circular em todo o trecho de cima, lendo como cano
  - anel entrando na saída ou afastado dela
  - anel grosso como tambor em vez de faixa fina
  - pé fora do eixo vertical da cintura
  - ombro mais largo que 190 mm, mais longo que 220 mm na direção da junta ou com o topo acima de 210 mm do anel da cintura
  - traseira ou pé fora do anel da cintura vistos de cima

### Operações de `ombro`

Passos da receita: 8. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `pescoco` | subdivisao ×1, parte ×1, publicarPorta ×1 |
| `anel` | lathe ×1, parte ×1, material ×1, publicarPorta ×1, liso ×1 |

### Rodadas de `ombro`

| Rodada | Registrada | Medidas | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- |
| 1 | sem data | passou | 7 | 2 | sem decisão gravada |
| 2 | sem data | passou | 8 | 1 | sem decisão gravada |
| 3 | sem data | passou | 5 | 4 | sem decisão gravada |
| 4 | sem data | passou | 7 | 3 | sem decisão gravada |
| 5 | sem data | passou | 8 | 2 | sem decisão gravada |
| 6 | sem data | passou | 7 | 1 | sem decisão gravada |
| 7 | sem data | passou | 6 | 3 | sem decisão gravada |
| 8 | sem data | passou | 7 | 2 | sem decisão gravada |
| 9 | sem data | passou | 4 | 5 | sem decisão gravada |
| 10 | sem data | passou | 5 | 4 | sem decisão gravada |
| 11 | sem data | passou | 6 | 3 | sem decisão gravada |

Faces e tempo da execução: nenhuma rodada os gravou (`medidas.faces` e `medidas.segundos` entram nas rodadas registradas desde 2026-11-27; as anteriores não são reescritas).

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: A porta juntaDoOmbro é um cilindro externo de eixo +Z, centrado no eixo do tambor em y=120 mm, sobre a face da frente em z=150 mm, raio 120 mm, faixa… | atrito: modelador: com raioDaCurva menor que o raio do pescoço a parede de dentro da curva dobra sobre si mesma; malh…; modelador: o loft precisa de polos quase planos (0,4 mm) digitados em gerarPassos, fora da TABELA, como na ba… (e mais 2)
- rodada 2: nota: A porta juntaDoOmbro é um cilindro externo de eixo +Z, centro em y=120 mm sobre a face em z=150 mm, raio 120 mm, faixa 0 a 5 mm; a face é plana até u… | atrito: modelador: raio da curva 90 menor que o do tubo 105 dobra a parede de dentro; a dobra ficou sem tratamento e…; modelador: na montagem vista da direita sobra uma diagonal no canto de baixo e de trás do tambor que a vista… (e mais 1)
- rodada 3: nota: A porta juntaDoOmbro é um cilindro de eixo +Z, centro em (0, 135, 165) mm na origem do ombro, que é a face da frente do tambor, e raio 150. O braço e… | atrito: forma nova: o ombro foi replanejado pelo segundo rascunho da pessoa; as rodadas 1 e 2 são do cotovelo de cano…; ferramenta: guarda:referencial reprovava o tambor 15 mm abaixo da origem do ombro; a origem de parte encaixad… (e mais 4)
- rodada 4: nota: O ombro tem um liso com ângulo por parte (anguloDoLiso 20). A quina do V some perto do pé porque ali a rampa encontra a parede quase tangente; é form… | atrito: modelador: o corpo passou de inflate a loft de fatias horizontais, porque as seções do inflate em z davam o V…; ferramenta: o liso fazia média das normais atravessando quinas de 90 graus e deixava degradê escuro; ganhou â… (e mais 2)
- rodada 5: nota: O corpo é um loft em Z de retângulos de 24 pontos: a meia-largura vem da planta em D e a altura de yRampa(z), então a quina entre rampa e parede é a… | atrito: pessoa: pelo arame achou o leque de lascas nas costas, o feixe no pé da rampa e a densidade desigual; a malha…; ferramenta: malha:conferir passou a reprovar face fina e vértice no meio de aresta, e o pacote do crítico pas… (e mais 2)
- rodada 6: nota: O corpo é um loft em Z de retângulos de 24 pontos: a meia-largura vem da planta em D e a altura de yRampa(z), então a quina entre rampa e parede é a… | atrito: quem conduz: segundo crítico da mesma geometria, com o critério restrito às superfícies curvas do corpo; o pr…; ferramenta: o arame da bancada é transparente, e as tampas da frente, as do tambor e o bico de trás se sobrep… (e mais 2)
- rodada 7: nota: O bico de trás do corpo fecha numa aresta vertical em z = -R: a primeira seção do loft tem os lados a meio mícron de x = 0, e passos mescla juntam os… | atrito: modelador: o loft recusa seção de área nula; fechar o bico numa aresta exigiu contorno de meio mícron e 13 me…; modelador: as células de canto da aresta ficaram torcidas; o micropolígono passou de aprova para alerta, e o… (e mais 2)
- rodada 8: nota: a borda de trás do tambor ficou sem arredondamento porque ela encosta no corpo e a faixa de 0,8 mm saía pontilhada; liso em 10 graus para a quina do… | atrito: quem conduz: a conferência por parte desta rodada foi escrita pelo condutor, porque a receita final juntou o…; ferramenta: vistas:critica não gerava a traseira com sombra e deixava imagem velha com o mesmo nome; três aju… (e mais 1)
- rodada 9: nota: Saída inscrita na seção (não 5% maior) tira a quina; quadrado de lados planos tira o degrau da emenda; pé redondo até 10 mm por causa da faixa de 10… | atrito: arredondarCostura recusa a costura inteira (cantos de 3 superfícies e topo coplanar); só aceita com regiao, e…; o guarda de porta mede a faixa de 10 mm junto ao plano: abertura do pé antes de 10 mm reprova com raio 109 mm… (e mais 6)
- rodada 10: nota: Estações densas (limite de 24 por loft) encurtam triângulos; a transição em cosseno acaba antes da frente da parte de pé, e o arredondamento cobre a… | atrito: arredondarCostura recusou o raio 8 mm quando os lofts ganharam estações densas: a tangência acabava no fim de…; loft aceita no máximo 24 seções; a transição em estações disputa esse limite com as intermediárias (e mais 3)
- rodada 11: nota: Cantos de pé e deitado com raios próximos dão meia-esquadria plana para o arredondarCostura; a seção vira redonda misturando ponto a ponto em 45 mm;… | atrito: retângulo com raio de canto igual à meia largura duplica pontos nos arcos e gera triângulo sem área; o círcul…; cilindros perpendiculares de raios iguais dão união aberta; precisou de folga de 0,2 mm e raio de canto 3 mm… (e mais 1)

Defeitos da rodada 11, a última com veredito:

- `anel`, superficie (facetado): contorno do disco, face frontal
- `pescoco`, superficie (anguloso): encontro de baixo entre a frente da parte de pé e a parte deitada
- `pescoco`, superficie (segmentado): transição de seção retangular para redonda junto à saída, cantos superior esquerdo e inferior direito

Observação do crítico: Medidas, degrau e proporção da forma prometida estão certos, mas a emenda do pescoço com a saída e o encontro de baixo têm sombreado torcido, e sem alvo a fidelidade de forma não foi comparada.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão (`ombro`)

<!-- dossie:a-mao:ombro:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- Cantos de pé e deitado com raios próximos dão meia-esquadria plana para o arredondarCostura; a seção vira redonda misturando ponto a ponto em 45 mm; saída sem chanfro encosta no anel (nota de passagem da rodada 11)
<!-- dossie:a-mao:ombro:fim -->

### Dívida conhecida, à mão (`ombro`)

<!-- dossie:a-mao:ombro.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- `anel`, superficie: contorno do disco, face frontal: aparece no veredito da rodada 11 e nenhuma decisão da pessoa gravada o aceita nem o resolve
- `pescoco`, superficie: encontro de baixo entre a frente da parte de pé e a parte deitada: aparece no veredito da rodada 11 e nenhuma decisão da pessoa gravada o aceita nem o resolve
- `pescoco`, superficie: transição de seção retangular para redonda junto à saída, cantos superior esquerdo e inferior direito: aparece no veredito da rodada 11 e nenhuma decisão da pessoa gravada o aceita nem o resolve
<!-- dossie:a-mao:ombro.divida:fim -->

## Parte `ombro-tambor`

Pasta: `procedural/pecas/braco-robotico/partes/ombro-tambor/`

- Objeto: ombro do braço robótico: gira com a cintura e carrega a junta do ombro, de eixo horizontal
- Escala: diâmetro do anel da cintura, onde o colar assenta, 210 mm
- Referências: `../../referencias/lateral.prancha.png`, `../../referencias/ombro-rascunho2-arame-costas.png`, `../../referencias/ombro-rascunho2-arame-lado.png`, `../../referencias/ombro-rascunho2-arame-perspectiva.png`, `../../referencias/ombro-rascunho2-arame-tras.png`, `../../referencias/ombro-rascunho2-colar-e-corpo.png`, `../../referencias/ombro-rascunho2-corpo-cima.png`, `../../referencias/ombro-rascunho2-corpo-frente.png`, `../../referencias/ombro-rascunho2-corpo-lado.png`
- Partes do plano:
  - `colar`: cilindro baixo, 30 mm, com o diâmetro do anel e chanfro na borda de cima; o topo tem o diâmetro do corpo e os dois parecem uma peça só. Técnica declarada: revolução com perfil
  - `corpo`: bloco com planta em D, reto na frente e redondo atrás no raio do colar; topo plano, face da frente plana 20 mm além do colar, rampa abaulada descendo atrás. Técnica declarada: loft ao longo de Z de seções retangulares, com a largura da planta em D e a altura da rampa
  - `tambor`: disco de eixo Z encostado na face plana do corpo, 320 mm de diâmetro e 40 mm de espessura, cobrindo a face quadrada inteira vista de frente. Técnica declarada: revolução com perfil
- Critérios de reprovação:
  - quinas da face quadrada do corpo aparecendo atrás do tambor na vista de frente
  - colar com diâmetro diferente do anel ou do corpo, formando degrau na junção
  - corpo redondo na frente, ou quadrado atrás, invertendo a planta em D
  - rampa de trás reta ou côncava, ou topo do corpo que não é plano
  - face do tambor que não aponta para +Z, ou eixo fora da horizontal
  - parte de uma peça aparecendo por baixo ou por trás de outra onde não deveria

### Operações de `ombro-tambor`

Passos da receita: 13. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `colar` | lathe ×1, parte ×1, publicarPorta ×1, liso ×1 |
| `corpo` | loft ×1, parte ×1, liso ×1 |
| `tambor` | lathe ×1, rotaciona ×1, transladar ×1, parte ×1, publicarPorta ×1, liso ×1 |

### Rodadas de `ombro-tambor`

| Rodada | Registrada | Medidas | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- |
| 1 | sem data | passou | 7 | 2 | sem decisão gravada |
| 2 | sem data | passou | 8 | 1 | sem decisão gravada |
| 3 | sem data | passou | 5 | 4 | sem decisão gravada |
| 4 | sem data | passou | 7 | 3 | sem decisão gravada |
| 5 | sem data | passou | 8 | 2 | sem decisão gravada |
| 6 | sem data | passou | 7 | 1 | sem decisão gravada |
| 7 | sem data | passou | 6 | 3 | sem decisão gravada |
| 8 | sem data | passou | 7 | 2 | sem decisão gravada |

Faces e tempo da execução: nenhuma rodada os gravou (`medidas.faces` e `medidas.segundos` entram nas rodadas registradas desde 2026-11-27; as anteriores não são reescritas).

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: A porta juntaDoOmbro é um cilindro externo de eixo +Z, centrado no eixo do tambor em y=120 mm, sobre a face da frente em z=150 mm, raio 120 mm, faixa… | atrito: modelador: com raioDaCurva menor que o raio do pescoço a parede de dentro da curva dobra sobre si mesma; malh…; modelador: o loft precisa de polos quase planos (0,4 mm) digitados em gerarPassos, fora da TABELA, como na ba… (e mais 2)
- rodada 2: nota: A porta juntaDoOmbro é um cilindro externo de eixo +Z, centro em y=120 mm sobre a face em z=150 mm, raio 120 mm, faixa 0 a 5 mm; a face é plana até u… | atrito: modelador: raio da curva 90 menor que o do tubo 105 dobra a parede de dentro; a dobra ficou sem tratamento e…; modelador: na montagem vista da direita sobra uma diagonal no canto de baixo e de trás do tambor que a vista… (e mais 1)
- rodada 3: nota: A porta juntaDoOmbro é um cilindro de eixo +Z, centro em (0, 135, 165) mm na origem do ombro, que é a face da frente do tambor, e raio 150. O braço e… | atrito: forma nova: o ombro foi replanejado pelo segundo rascunho da pessoa; as rodadas 1 e 2 são do cotovelo de cano…; ferramenta: guarda:referencial reprovava o tambor 15 mm abaixo da origem do ombro; a origem de parte encaixad… (e mais 4)
- rodada 4: nota: O ombro tem um liso com ângulo por parte (anguloDoLiso 20). A quina do V some perto do pé porque ali a rampa encontra a parede quase tangente; é form… | atrito: modelador: o corpo passou de inflate a loft de fatias horizontais, porque as seções do inflate em z davam o V…; ferramenta: o liso fazia média das normais atravessando quinas de 90 graus e deixava degradê escuro; ganhou â… (e mais 2)
- rodada 5: nota: O corpo é um loft em Z de retângulos de 24 pontos: a meia-largura vem da planta em D e a altura de yRampa(z), então a quina entre rampa e parede é a… | atrito: pessoa: pelo arame achou o leque de lascas nas costas, o feixe no pé da rampa e a densidade desigual; a malha…; ferramenta: malha:conferir passou a reprovar face fina e vértice no meio de aresta, e o pacote do crítico pas… (e mais 2)
- rodada 6: nota: O corpo é um loft em Z de retângulos de 24 pontos: a meia-largura vem da planta em D e a altura de yRampa(z), então a quina entre rampa e parede é a… | atrito: quem conduz: segundo crítico da mesma geometria, com o critério restrito às superfícies curvas do corpo; o pr…; ferramenta: o arame da bancada é transparente, e as tampas da frente, as do tambor e o bico de trás se sobrep… (e mais 2)
- rodada 7: nota: O bico de trás do corpo fecha numa aresta vertical em z = -R: a primeira seção do loft tem os lados a meio mícron de x = 0, e passos mescla juntam os… | atrito: modelador: o loft recusa seção de área nula; fechar o bico numa aresta exigiu contorno de meio mícron e 13 me…; modelador: as células de canto da aresta ficaram torcidas; o micropolígono passou de aprova para alerta, e o… (e mais 2)
- rodada 8: nota: a borda de trás do tambor ficou sem arredondamento porque ela encosta no corpo e a faixa de 0,8 mm saía pontilhada; liso em 10 graus para a quina do… | atrito: quem conduz: a conferência por parte desta rodada foi escrita pelo condutor, porque a receita final juntou o…; ferramenta: vistas:critica não gerava a traseira com sombra e deixava imagem velha com o mesmo nome; três aju… (e mais 1)

Defeitos da rodada 8, a última com veredito:

- `colar`, uniao (afastado): borda superior do colar, na junção com a base do corpo
- `tambor`, posicao (alta): borda inferior do disco em relação às quinas de baixo da face do corpo

Observação do crítico: Planta em D, topo plano e rampa convexa conferem com o alvo; restam as quinas do corpo aparecendo por baixo do tambor na frente e a junção visível entre colar e corpo.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão (`ombro-tambor`)

<!-- dossie:a-mao:ombro-tambor:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- a borda de trás do tambor ficou sem arredondamento porque ela encosta no corpo e a faixa de 0,8 mm saía pontilhada; liso em 10 graus para a quina do V da rampa ficar nítida até o pé (nota de passagem da rodada 8)
<!-- dossie:a-mao:ombro-tambor:fim -->

### Dívida conhecida, à mão (`ombro-tambor`)

<!-- dossie:a-mao:ombro-tambor.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- `colar`, uniao: borda superior do colar, na junção com a base do corpo: aparece no veredito da rodada 8 e nenhuma decisão da pessoa gravada o aceita nem o resolve
- `tambor`, posicao: borda inferior do disco em relação às quinas de baixo da face do corpo: aparece no veredito da rodada 8 e nenhuma decisão da pessoa gravada o aceita nem o resolve
<!-- dossie:a-mao:ombro-tambor.divida:fim -->
