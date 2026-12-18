# Dossiê: robo-humanoide

Gerado por `npm run dossie -- robo-humanoide` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- robo-humanoide --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

- alinhamento: registro anterior ao formato: A rodada foi conduzida com a pessoa em 2026-11-14 pela sessão que coordena o plano, e este arquivo foi escrito por um agente despachado a partir das decisões que ela relatou. ([ALINHAMENTO.md](ALINHAMENTO.md))
- rascunho: sem aceite registrado

## Planos que cobrem a pasta

- [Modelagem de robô humanoide: o que já serve, o que falta na montagem e por onde começar](../../../docs/modelar/planos/congelados/2026-11-14-modelagem-de-robo.md) (congelado)
  - banco de provas: [robo-humanoide-2026-11-14](../../../docs/modelar/banco-de-provas/robo-humanoide-2026-11-14); tabela de tentativas: [README.md](../../../docs/modelar/banco-de-provas/robo-humanoide-2026-11-14/README.md); sem ATRITOS.md
    - as quatro contas de pose dão a mesma pose | ensaio: os testes que já existiam da perna de prova, da perna estreita, do cabo e da articulação, rodados sobre o módulo novo:… | resultado: 212 testes passam sem mudar o esperado, e `npm run familias:check` confere os hashes aprovados de atuador-de-junta, elo-entre-juntas e cabo… | destino: ficou
    - a perna na pose sentado bate com as bolas do esqueleto | ensaio: `npx vitest run tools/fixtures/elo-entre-juntas/perna-estreita-pose.test.mjs` | resultado: seis testes passam; diferença menor que 0,0001 mm em y e z nas quatro poses; joelho a 80° passa de 10 vezes a tolerância | destino: ficou
    - a composição não supõe um eixo por ponto | ensaio: `npx vitest run src/autoria/pose-de-montagem.test.js`, com duas juntas de centro coincidente (eixos x e z) | resultado: a ordem declarada decide o resultado e as duas ordens diferem em mais de 0,3 m no ponto medido | destino: ficou
    - o esqueleto aceita junta de comprimento zero | ensaio: leitura de `tools/modelar/esqueleto.mjs` (`numeroDe(..., { positivo: true })` no comprimento da junta) | resultado: recusa: o comprimento tem de ser maior que zero, então um ombro de dois eixos no mesmo ponto não se declara hoje como duas juntas | destino: ficou (relatado, o esqueleto não foi mudado)
    - a perna gerada dos encaixes é a perna estreita aprovada | ensaio: `npx vitest run tools/fixtures/elo-entre-juntas/perna-gerada.test.mjs`: `hashDaMalha` da gerada contra a da fixture `re… | resultado: impressões iguais (sha256:68fbc179...); a coxa de 450 mm muda a impressão | destino: ficou
    - o eixo executado cai sobre a junta do esqueleto | ensaio: o mesmo comando, o desvio por junta impresso por `npm run esqueleto` | resultado: 0 mm fora do eixo e 0 graus nas seis juntas; 57 mm ao longo do eixo no joelho das duas pernas | destino: ficou
    - as duas pernas cabem nos limites da perna estreita | ensaio: largura e folga lidas dos vértices no mundo | resultado: largura 85 mm (limite 180); folga 86 mm na direita e 29 mm na esquerda (limite 20) | destino: ficou
    - a perna esquerda sai só com rotação própria e é o reflexo da direita (primeira versão, eixo executado no mesmo sentido… | ensaio: `pecasForaDoReflexoComARotacao` sobre os vértices no mundo, plano x | resultado: rotação própria sim (mesma da direita, determinante +1); reflexo não: os seis atuadores ficam fora do reflexo mesmo com o deslize em x e as… | destino: ficou (relatado: a perna esquerda é a direita deslocada)
    - comparar as posições absolutas mede a quiralidade da peça | ensaio: primeira versão da medida do reflexo, sem tirar o deslize | resultado: as oito peças pediam reflexão, porque o deslize de 200 mm em x as separava do reflexo; a versão com o deslize tirado separou as chapas dos… | destino: descartada
    - trocar uma medida só move as duas pernas | ensaio: `comprimentoDaCoxa` de 431 para 450 em cópia de `proporcoes.json` | resultado: quadril 19 mm acima e coxa de 450,000 mm nas duas pernas; tornozelo e joelho no lugar do esqueleto | destino: ficou
    - a conta de pose única aceita as juntas geradas | ensaio: `posarMontagem` com os ângulos de `sentado` contra `posarEsqueleto` | resultado: menos de 0,01 mm em y e z nas duas pernas; ordem trocada recusada | destino: ficou
    - aceitar o eixo executado ao contrário no lado espelhado faz a perna esquerda sair como reflexo da direita com as mesmas… | ensaio: `npx vitest run tools/fixtures/elo-entre-juntas/perna-gerada.test.mjs`: vértices no mundo da esquerda contra os da dire… | resultado: folga 86 mm nas duas (antes 86 e 29); cinco peças coincidem a menos de 0,01 mm; as três carcaças diferem em 69 vértices cada, na saída do c… | destino: ficou (parcial): a saída do cabo pedia giro de 180° da carc…
    - o ângulo negado e o curso trocado fazem a mesma pose por nome dobrar as duas pernas | ensaio: `posarMontagem` com `valoresDaPose` contra `posarEsqueleto`, pose `sentado` | resultado: menos de 0,01 mm em y e z nas duas pernas | destino: ficou
    - o braço com os três eixos em −x passa com o sentido declarado | ensaio: `encaixes-em-arvore.test.mjs`: sem o campo recusa (180 graus), com `sentido: -1` no cotovelo aceita; pose braço erguido… | resultado: sentidos [1, -1, 1] na direita e [-1, 1, -1] na esquerda; y e z a menos de 0,01 mm | destino: ficou
    - carregar as famílias só quando há encaixes reduz a importação | ensaio: `require()` do grafo de famílias | resultado: recusado pelo Node: o grafo tem await no topo (`ERR_REQUIRE_ASYNC_MODULE`); só a API assíncrona resolveria, e `conferirEsqueleto` e o `prop… | destino: descartada
    - o giro da carcaça em torno do eixo leva a saída do cabo ao lado refletido | ensaio: `npx vitest run tools/fixtures/elo-entre-juntas/perna-gerada.test.mjs`: vértices no mundo da esquerda contra os da dire… | resultado: as oito peças coincidem a menos de 0,01 mm (antes cinco, com 69 vértices de cada carcaça fora); `reflexoExato` verdadeiro; sem os giros as… | destino: ficou
    - a montagem gravada resolve, em outro resolvedor, para as poses que o gerador calculou | ensaio: resolução do arquivo gravado do zero pela posição por porta, comparada às poses calculadas | resultado: falhou na primeira versão (o elo saía em z, e o joelho a 0 mm do quadril em y): o giro da porta cilíndrica depende do referencial; com o `g… | destino: ficou
    - o campo `giro` é recusado quando inválido e não muda a pose sem ele | ensaio: `npx vitest run src/autoria/portas-estendidas.test.js` | resultado: texto, NaN, infinito, acima de 360 e nulo recusados com o campo; sem giro e com 0 a pose é igual bit a bit; o giro de 90, 180 e -30 gira a… | destino: ficou
    - o giro sem referência vale em qualquer referencial | ensaio: `npx vitest run tools/fixtures/elo-entre-juntas/perna-gerada.test.mjs`, submontagem sob um pai girado 0,9 rad | resultado: falhava: a rotação relativa de `carcaca-joelho-direito` diferia 0,40; com o encaixe no referencial do pai, menos de 1e-9 | destino: ficou
    - o giro numa furação com referência desalinha os furos | ensaio: `npx vitest run src/autoria/portas-estendidas.test.js` | resultado: 20, 44 e 100 graus recusados com os passos (45 e 45); 45, 90, 180 e -135 aceitos; seis furos contra oito só aceita múltiplo de 180; plano e… | destino: ficou

## Parte `antebraco`

Pasta: `procedural/pecas/robo-humanoide/partes/antebraco/`

- Objeto: antebraço direito do robô humanoide de 1.750 mm: segmento de 230 mm do centro do cotovelo ao centro do punho, em casca cinza de parede fina aberta por baixo, com duas hastes paralelas expostas
- Escala: distância do centro do cotovelo ao centro do punho, 230 mm
- Referências: `../../referencias/alvo.md`, `../../referencias/locais/frontal.jpg`, `../../referencias/locais/traseira.jpg`
- Partes do plano:
  - `casca`: casca cinza de parede fina sobre o lado de fora do antebraço, mais larga junto ao cotovelo e afinando até o punho, aberta no lado de dentro. Técnica declarada: subdivisão de gaiola por estações com espessura e vincos nas bordas
  - `hasteA`: haste cilíndrica de 12 mm exposta no lado aberto, do cotovelo ao punho. Técnica declarada: cilindro entre dois pontos com terminal em cada ponta
  - `hasteB`: segunda haste, paralela à primeira e afastada 30 mm dela. Técnica declarada: cilindro entre dois pontos com terminal em cada ponta
  - `estrutura`: núcleo interno do cotovelo ao punho, que segura a casca e os terminais das hastes e termina no assento do anel do punho. Técnica declarada: corpo de seção variável com assento de revolução na ponta
- Critérios de reprovação:
  - segmento que não gira em torno do centro da sua junta (disco, pino do cotovelo ou anel do punho fora do eixo)
  - duas partes que se atravessam em qualquer ponto do curso da junta
  - medida do segmento com mais de 5% de diferença da medida fixada na TABELA
  - casca sem parede fina visível nas bordas, ou segmento maciço onde deveria haver casca
  - faltar uma das duas hastes, ou hastes escondidas pela casca
  - o antebraço entra no braço com o cotovelo dobrado a 140 graus

### Operações de `antebraco`

Passos da receita: 0. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):
A receita não nomeia partes (nenhum passo `parte`).

### Rodadas de `antebraco`

Nenhuma rodada registrada.

### Escolhas de técnica, à mão (`antebraco`)

<!-- dossie:a-mao:antebraco:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- a parte passa de receita própria a instância da família `elo-entre-juntas`: decisão da pessoa de 2026-11-29 sobre o método dos encaixes sobre o esqueleto, no plano `docs/modelar/planos/2026-11-14-modelagem-de-robo.md`, depois de a perna estreita provar atuador e elo em membro
<!-- dossie:a-mao:antebraco:fim -->

### Dívida conhecida, à mão (`antebraco`)

<!-- dossie:a-mao:antebraco.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- a receita ainda não tem passos (`PASSOS: []`): o plano parou na fatia 1 em 2026-11-16 e foi reativado em 2026-11-29, com a parte para a fatia 3
<!-- dossie:a-mao:antebraco.divida:fim -->

## Parte `braco`

Pasta: `procedural/pecas/robo-humanoide/partes/braco/`

- Objeto: braço direito do robô humanoide de 1.750 mm: segmento de 330 mm do centro do ombro ao centro do cotovelo, em casca cinza de parede fina com um painel escuro separado por costura
- Escala: distância do centro do ombro ao centro do cotovelo, 330 mm
- Referências: `../../referencias/alvo.md`, `../../referencias/locais/frontal.jpg`, `../../referencias/locais/traseira.jpg`
- Partes do plano:
  - `casca`: casca cinza de parede fina que envolve o segmento, mais larga no alto, junto ao ombro, e afinando até o cotovelo, com a borda de cima e a de baixo abertas mostrando a espessura. Técnica declarada: subdivisão de gaiola por laços aberta nas duas pontas, com espessura e vincos nas bordas
  - `painel`: painel escuro liso na face de dentro e de trás do braço, separado da casca por um vão constante de costura. Técnica declarada: painel cortado da mesma casca por linha de vão, com material escuro liso da paleta
  - `estrutura`: haste interna que liga o furo do eixo de abdução, no alto, ao garfo do pino do cotovelo, embaixo, e segura a casca. Técnica declarada: corpo por laços com furos passantes nas duas pontas
- Critérios de reprovação:
  - segmento que não gira em torno do centro da sua junta (disco, pino do cotovelo ou anel do punho fora do eixo)
  - duas partes que se atravessam em qualquer ponto do curso da junta
  - medida do segmento com mais de 5% de diferença da medida fixada na TABELA
  - casca sem parede fina visível nas bordas, ou segmento maciço onde deveria haver casca
  - painel escuro feito só como cor, sem costura ou degrau de borda que o separe da casca cinza
  - o antebraço entra no braço com o cotovelo dobrado a 140 graus

### Operações de `braco`

Passos da receita: 0. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):
A receita não nomeia partes (nenhum passo `parte`).

### Rodadas de `braco`

Nenhuma rodada registrada.

### Escolhas de técnica, à mão (`braco`)

<!-- dossie:a-mao:braco:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- a parte passa de receita própria a instância da família `elo-entre-juntas`: decisão da pessoa de 2026-11-29 sobre o método dos encaixes sobre o esqueleto, no plano `docs/modelar/planos/2026-11-14-modelagem-de-robo.md`, depois de a perna estreita provar atuador e elo em membro
<!-- dossie:a-mao:braco:fim -->

### Dívida conhecida, à mão (`braco`)

<!-- dossie:a-mao:braco.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- a receita ainda não tem passos (`PASSOS: []`): o plano parou na fatia 1 em 2026-11-16 e foi reativado em 2026-11-29, com a parte para a fatia 3
<!-- dossie:a-mao:braco.divida:fim -->

## Parte `cotovelo`

Pasta: `procedural/pecas/robo-humanoide/partes/cotovelo/`

- Objeto: cotovelo direito do robô humanoide de 1.750 mm: dobradiça com um cilindro central de eixo lateral, paralelo ao eixo de flexão do ombro, que dobra o antebraço de 0 a 140 graus
- Escala: diâmetro do cilindro do cotovelo, 76 mm
- Referências: `../../referencias/alvo.md`, `../../referencias/locais/frontal.jpg`, `../../referencias/locais/traseira.jpg`
- Partes do plano:
  - `cilindro`: cilindro de eixo lateral (x) com discos de tampa nas duas faces, como as juntas escuras da referência. Técnica declarada: revolução de um perfil com degraus e chanfros
  - `garfo`: garfo que sai do cilindro para baixo e recebe o antebraço, com as duas orelhas abraçando o cilindro. Técnica declarada: corpo por laços unido ao cilindro, com costura arredondada
- Critérios de reprovação:
  - eixo do cilindro que não é paralelo ao eixo de flexão do ombro
  - segmento que não gira em torno do centro da sua junta (disco, pino do cotovelo ou anel do punho fora do eixo)
  - duas partes que se atravessam em qualquer ponto do curso da junta
  - cotovelo que dobra para trás de 0 grau ou passa de 140 graus sem tocar batente

### Operações de `cotovelo`

Passos da receita: 0. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):
A receita não nomeia partes (nenhum passo `parte`).

### Rodadas de `cotovelo`

Nenhuma rodada registrada.

### Escolhas de técnica, à mão (`cotovelo`)

<!-- dossie:a-mao:cotovelo:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- a parte passa de receita própria a instância da família `atuador-de-junta`: decisão da pessoa de 2026-11-29 sobre o método dos encaixes sobre o esqueleto, no plano `docs/modelar/planos/2026-11-14-modelagem-de-robo.md`, depois de a perna estreita provar atuador e elo em membro
<!-- dossie:a-mao:cotovelo:fim -->

### Dívida conhecida, à mão (`cotovelo`)

<!-- dossie:a-mao:cotovelo.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- a receita ainda não tem passos (`PASSOS: []`): o plano parou na fatia 1 em 2026-11-16 e foi reativado em 2026-11-29, com a parte para a fatia 3
<!-- dossie:a-mao:cotovelo.divida:fim -->

## Parte `falange-distal`

Pasta: `procedural/pecas/robo-humanoide/partes/falange-distal/`

- Objeto: falange distal dos dedos da mão direita do robô humanoide de 1.750 mm: terceira falange, a da ponta do dedo, com a ponta arredondada, de 19 mm entre eixos, que dobra de 0 a 90 graus para dentro da palma
- Escala: comprimento entre o eixo da raiz e o eixo ou a ponta da falange, 19 mm
- Referências: `../../referencias/alvo.md`, `../../referencias/locais/frontal.jpg`, `../../referencias/locais/traseira.jpg`
- Partes do plano:
  - `elo`: elo de 19 mm com garfo na raiz e ponta arredondada, costas em casca cinza e face de dentro lisa. Técnica declarada: corpo de seção variável com o garfo cortado e furo passante do pino
- Critérios de reprovação:
  - falange fundida à vizinha, sem a fresta da junta que as separa
  - falange que dobra para fora da palma, ou passa de 90 graus
  - segmento que não gira em torno do centro da sua junta (disco, pino do cotovelo ou anel do punho fora do eixo)
  - duas partes que se atravessam em qualquer ponto do curso da junta
  - medida do segmento com mais de 5% de diferença da medida fixada na TABELA

### Operações de `falange-distal`

Passos da receita: 0. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):
A receita não nomeia partes (nenhum passo `parte`).

### Rodadas de `falange-distal`

Nenhuma rodada registrada.

### Escolhas de técnica, à mão (`falange-distal`)

<!-- dossie:a-mao:falange-distal:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- a parte segue como receita livre do robô, presa a um encaixe do esqueleto: decisão da pessoa de 2026-11-29 no plano `docs/modelar/planos/2026-11-14-modelagem-de-robo.md`, porque nenhuma família cobre a mão
<!-- dossie:a-mao:falange-distal:fim -->

### Dívida conhecida, à mão (`falange-distal`)

<!-- dossie:a-mao:falange-distal.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- a receita ainda não tem passos (`PASSOS: []`): o plano parou na fatia 1 em 2026-11-16 e foi reativado em 2026-11-29, com a parte para a fatia 3
<!-- dossie:a-mao:falange-distal.divida:fim -->

## Parte `falange-media`

Pasta: `procedural/pecas/robo-humanoide/partes/falange-media/`

- Objeto: falange media dos dedos da mão direita do robô humanoide de 1.750 mm: segunda falange, entre a proximal e a distal, de 24 mm entre eixos, que dobra de 0 a 90 graus para dentro da palma
- Escala: comprimento entre o eixo da raiz e o eixo ou a ponta da falange, 24 mm
- Referências: `../../referencias/alvo.md`, `../../referencias/locais/frontal.jpg`, `../../referencias/locais/traseira.jpg`
- Partes do plano:
  - `elo`: elo de 24 mm com garfo na raiz e nó na ponta, costas em casca cinza e face de dentro lisa. Técnica declarada: corpo de seção variável com o garfo cortado e furo passante do pino
- Critérios de reprovação:
  - falange fundida à vizinha, sem a fresta da junta que as separa
  - falange que dobra para fora da palma, ou passa de 90 graus
  - segmento que não gira em torno do centro da sua junta (disco, pino do cotovelo ou anel do punho fora do eixo)
  - duas partes que se atravessam em qualquer ponto do curso da junta
  - medida do segmento com mais de 5% de diferença da medida fixada na TABELA

### Operações de `falange-media`

Passos da receita: 0. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):
A receita não nomeia partes (nenhum passo `parte`).

### Rodadas de `falange-media`

Nenhuma rodada registrada.

### Escolhas de técnica, à mão (`falange-media`)

<!-- dossie:a-mao:falange-media:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- a parte segue como receita livre do robô, presa a um encaixe do esqueleto: decisão da pessoa de 2026-11-29 no plano `docs/modelar/planos/2026-11-14-modelagem-de-robo.md`, porque nenhuma família cobre a mão
<!-- dossie:a-mao:falange-media:fim -->

### Dívida conhecida, à mão (`falange-media`)

<!-- dossie:a-mao:falange-media.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- a receita ainda não tem passos (`PASSOS: []`): o plano parou na fatia 1 em 2026-11-16 e foi reativado em 2026-11-29, com a parte para a fatia 3
<!-- dossie:a-mao:falange-media.divida:fim -->

## Parte `falange-proximal`

Pasta: `procedural/pecas/robo-humanoide/partes/falange-proximal/`

- Objeto: falange proximal dos dedos da mão direita do robô humanoide de 1.750 mm: primeira falange, a que gira no nó da palma, de 32 mm entre eixos, que dobra de 0 a 90 graus para dentro da palma
- Escala: comprimento entre o eixo da raiz e o eixo ou a ponta da falange, 32 mm
- Referências: `../../referencias/alvo.md`, `../../referencias/locais/frontal.jpg`, `../../referencias/locais/traseira.jpg`
- Partes do plano:
  - `elo`: elo de 32 mm com garfo na raiz e nó na ponta, costas em casca cinza e face de dentro lisa. Técnica declarada: corpo de seção variável com o garfo cortado e furo passante do pino
- Critérios de reprovação:
  - falange fundida à vizinha, sem a fresta da junta que as separa
  - falange que dobra para fora da palma, ou passa de 90 graus
  - segmento que não gira em torno do centro da sua junta (disco, pino do cotovelo ou anel do punho fora do eixo)
  - duas partes que se atravessam em qualquer ponto do curso da junta
  - medida do segmento com mais de 5% de diferença da medida fixada na TABELA

### Operações de `falange-proximal`

Passos da receita: 0. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):
A receita não nomeia partes (nenhum passo `parte`).

### Rodadas de `falange-proximal`

Nenhuma rodada registrada.

### Escolhas de técnica, à mão (`falange-proximal`)

<!-- dossie:a-mao:falange-proximal:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- a parte segue como receita livre do robô, presa a um encaixe do esqueleto: decisão da pessoa de 2026-11-29 no plano `docs/modelar/planos/2026-11-14-modelagem-de-robo.md`, porque nenhuma família cobre a mão
<!-- dossie:a-mao:falange-proximal:fim -->

### Dívida conhecida, à mão (`falange-proximal`)

<!-- dossie:a-mao:falange-proximal.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- a receita ainda não tem passos (`PASSOS: []`): o plano parou na fatia 1 em 2026-11-16 e foi reativado em 2026-11-29, com a parte para a fatia 3
<!-- dossie:a-mao:falange-proximal.divida:fim -->

## Parte `ombro`

Pasta: `procedural/pecas/robo-humanoide/partes/ombro/`

- Objeto: ombro direito do robô humanoide de 1.750 mm: disco de junta de 110 mm de diâmetro preso ao tronco, primeira etapa do braço direito, com o eixo de flexão ao longo do disco e o eixo de abdução perpendicular a ele
- Escala: diâmetro do disco do ombro, 110 mm
- Referências: `../../referencias/alvo.md`, `../../referencias/locais/frontal.jpg`, `../../referencias/locais/traseira.jpg`
- Partes do plano:
  - `disco`: disco de 110 mm de diâmetro, eixo lateral (x), com anel externo, rebaixo e tampa central como nas juntas da referência, arestas com chanfro. Técnica declarada: revolução de um perfil com degraus e chanfros
  - `garfoDeAbducao`: garfo curto sob o disco que carrega o eixo de abdução, perpendicular ao do disco e apontado para a frente (z), de onde o braço pende. Técnica declarada: corpo por laços unido ao disco, com furo passante do eixo e costura arredondada
- Critérios de reprovação:
  - diâmetro do disco diferente de 110 mm em mais de 5%
  - eixo de abdução que não é perpendicular ao eixo do disco, ou que não cruza o centro do disco
  - segmento que não gira em torno do centro da sua junta (disco, pino do cotovelo ou anel do punho fora do eixo)
  - duas partes que se atravessam em qualquer ponto do curso da junta

### Operações de `ombro`

Passos da receita: 0. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):
A receita não nomeia partes (nenhum passo `parte`).

### Rodadas de `ombro`

Nenhuma rodada registrada.

### Escolhas de técnica, à mão (`ombro`)

<!-- dossie:a-mao:ombro:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- a parte passa de receita própria a instância da família `atuador-de-junta`: decisão da pessoa de 2026-11-29 sobre o método dos encaixes sobre o esqueleto, no plano `docs/modelar/planos/2026-11-14-modelagem-de-robo.md`, depois de a perna estreita provar atuador e elo em membro
<!-- dossie:a-mao:ombro:fim -->

### Dívida conhecida, à mão (`ombro`)

<!-- dossie:a-mao:ombro.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- a receita ainda não tem passos (`PASSOS: []`): o plano parou na fatia 1 em 2026-11-16 e foi reativado em 2026-11-29, com a parte para a fatia 3
<!-- dossie:a-mao:ombro.divida:fim -->

## Parte `palma`

Pasta: `procedural/pecas/robo-humanoide/partes/palma/`

- Objeto: palma da mão direita do robô humanoide de 1.750 mm: placa de 90 mm de largura e 115 mm do centro do punho à linha dos nós, com um nó para cada um dos quatro dedos e a saída do polegar em eixo inclinado
- Escala: largura da palma, 90 mm
- Referências: `../../referencias/alvo.md`, `../../referencias/locais/frontal.jpg`, `../../referencias/locais/traseira.jpg`
- Partes do plano:
  - `placa`: placa de 90 mm de largura, mais espessa junto ao punho, com as costas cobertas por casca cinza e a face de dentro lisa, terminando em quatro nós de dobradiça em linha. Técnica declarada: corpo por fatias com os nós de garfo cortados e furo passante dos pinos
  - `saidaDoPolegar`: ressalto na borda da frente da palma, perto do punho, com o eixo do polegar inclinado em relação ao plano da palma. Técnica declarada: corpo por laços unido à placa, com furo passante inclinado
- Critérios de reprovação:
  - largura da palma diferente de 90 mm em mais de 5%
  - saída do polegar no mesmo plano dos quatro dedos
  - menos de quatro nós de dedo na borda da palma
  - segmento que não gira em torno do centro da sua junta (disco, pino do cotovelo ou anel do punho fora do eixo)
  - duas partes que se atravessam em qualquer ponto do curso da junta

### Operações de `palma`

Passos da receita: 0. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):
A receita não nomeia partes (nenhum passo `parte`).

### Rodadas de `palma`

Nenhuma rodada registrada.

### Escolhas de técnica, à mão (`palma`)

<!-- dossie:a-mao:palma:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- a parte segue como receita livre do robô, presa a um encaixe do esqueleto: decisão da pessoa de 2026-11-29 no plano `docs/modelar/planos/2026-11-14-modelagem-de-robo.md`, porque nenhuma família cobre a mão
<!-- dossie:a-mao:palma:fim -->

### Dívida conhecida, à mão (`palma`)

<!-- dossie:a-mao:palma.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- a receita ainda não tem passos (`PASSOS: []`): o plano parou na fatia 1 em 2026-11-16 e foi reativado em 2026-11-29, com a parte para a fatia 3
<!-- dossie:a-mao:palma.divida:fim -->

## Parte `polegar-base`

Pasta: `procedural/pecas/robo-humanoide/partes/polegar-base/`

- Objeto: base do polegar da mão direita do robô humanoide de 1.750 mm: elo curto que gira no eixo inclinado da saída da palma e carrega as duas falanges do polegar fora do plano dos outros dedos
- Escala: comprimento entre os dois eixos da base do polegar, 40 mm
- Referências: `../../referencias/alvo.md`, `../../referencias/locais/frontal.jpg`, `../../referencias/locais/traseira.jpg`
- Partes do plano:
  - `base`: elo curto com garfo nas duas pontas, a de trás no eixo inclinado da palma e a da frente no eixo da primeira falange do polegar. Técnica declarada: corpo de seção variável com os dois garfos cortados e furos passantes
- Critérios de reprovação:
  - polegar no mesmo plano dos outros dedos
  - segmento que não gira em torno do centro da sua junta (disco, pino do cotovelo ou anel do punho fora do eixo)
  - duas partes que se atravessam em qualquer ponto do curso da junta

### Operações de `polegar-base`

Passos da receita: 0. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):
A receita não nomeia partes (nenhum passo `parte`).

### Rodadas de `polegar-base`

Nenhuma rodada registrada.

### Escolhas de técnica, à mão (`polegar-base`)

<!-- dossie:a-mao:polegar-base:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- a parte segue como receita livre do robô, presa a um encaixe do esqueleto: decisão da pessoa de 2026-11-29 no plano `docs/modelar/planos/2026-11-14-modelagem-de-robo.md`, porque nenhuma família cobre a mão
<!-- dossie:a-mao:polegar-base:fim -->

### Dívida conhecida, à mão (`polegar-base`)

<!-- dossie:a-mao:polegar-base.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- a receita ainda não tem passos (`PASSOS: []`): o plano parou na fatia 1 em 2026-11-16 e foi reativado em 2026-11-29, com a parte para a fatia 3
<!-- dossie:a-mao:polegar-base.divida:fim -->

## Parte `punho`

Pasta: `procedural/pecas/robo-humanoide/partes/punho/`

- Objeto: punho direito do robô humanoide de 1.750 mm: anel que gira de -90 a 90 graus em torno do eixo do antebraço e carrega o eixo de flexão da mão, de -60 a 60 graus
- Escala: diâmetro externo do anel do punho, 64 mm
- Referências: `../../referencias/alvo.md`, `../../referencias/locais/frontal.jpg`, `../../referencias/locais/traseira.jpg`
- Partes do plano:
  - `anel`: anel de eixo ao longo do antebraço, com chanfro nas bordas e duas orelhas para baixo que carregam o eixo de flexão da mão, perpendicular ao do anel. Técnica declarada: revolução de um perfil com furo, unida às orelhas com furo passante
- Critérios de reprovação:
  - anel fora do eixo do antebraço
  - eixo de flexão da mão que não é perpendicular ao eixo do anel
  - segmento que não gira em torno do centro da sua junta (disco, pino do cotovelo ou anel do punho fora do eixo)
  - duas partes que se atravessam em qualquer ponto do curso da junta

### Operações de `punho`

Passos da receita: 0. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):
A receita não nomeia partes (nenhum passo `parte`).

### Rodadas de `punho`

Nenhuma rodada registrada.

### Escolhas de técnica, à mão (`punho`)

<!-- dossie:a-mao:punho:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- a parte passa de receita própria a instância da família `atuador-de-junta`: decisão da pessoa de 2026-11-29 sobre o método dos encaixes sobre o esqueleto, no plano `docs/modelar/planos/2026-11-14-modelagem-de-robo.md`, depois de a perna estreita provar atuador e elo em membro
<!-- dossie:a-mao:punho:fim -->

### Dívida conhecida, à mão (`punho`)

<!-- dossie:a-mao:punho.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- a receita ainda não tem passos (`PASSOS: []`): o plano parou na fatia 1 em 2026-11-16 e foi reativado em 2026-11-29, com a parte para a fatia 3
<!-- dossie:a-mao:punho.divida:fim -->
