# Dossiê: esqueleto-humanoide

Gerado por `npm run dossie -- esqueleto-humanoide` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- esqueleto-humanoide --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

Sem `ALINHAMENTO.md` na pasta: o aceite da pessoa ao alinhamento não está gravado.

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

## O alvo

- Objeto: esqueleto de proporção esqueleto-humanoide: uma bola por junta e um bastão por membro, na pose zero
- Escala: altura da raiz, 930 mm
- Referências: `./proporcoes.json`
- Partes do plano:
  - `bolaBacia`: bola de 45 mm de raio na raiz. Técnica declarada: esfera
  - `bolaTronco`: bola de 45 mm de raio na junta tronco. Técnica declarada: esfera
  - `bastaoTronco`: bastão de 52 mm de raio e 505 mm de comprimento, do pai até tronco. Técnica declarada: cilindro girado
  - `bolaPescoco`: bola de 22 mm de raio na junta pescoco. Técnica declarada: esfera
  - `bastaoPescoco`: bastão de 18 mm de raio e 90 mm de comprimento, do pai até pescoco. Técnica declarada: cilindro girado
  - `bolaCabeca`: bola de 98 mm de raio na junta cabeca. Técnica declarada: esfera
  - `bastaoCabeca`: bastão de 18 mm de raio e 127 mm de comprimento, do pai até cabeca. Técnica declarada: cilindro girado
  - `bolaOmbroDireito`: bola de 40 mm de raio na junta ombro-direito. Técnica declarada: esfera
  - `bastaoOmbroDireito`: bastão de 28 mm de raio e 250 mm de comprimento, do pai até ombro-direito. Técnica declarada: cilindro girado
  - `bolaCotoveloDireito`: bola de 32 mm de raio na junta cotovelo-direito. Técnica declarada: esfera
  - `bastaoCotoveloDireito`: bastão de 26 mm de raio e 330 mm de comprimento, do pai até cotovelo-direito. Técnica declarada: cilindro girado
  - `bolaPunhoDireito`: bola de 26 mm de raio na junta punho-direito. Técnica declarada: esfera
  - `bastaoPunhoDireito`: bastão de 22 mm de raio e 230 mm de comprimento, do pai até punho-direito. Técnica declarada: cilindro girado
  - `bolaMaoDireito`: bola de 28 mm de raio na junta mao-direito. Técnica declarada: esfera
  - `bastaoMaoDireito`: bastão de 18 mm de raio e 190 mm de comprimento, do pai até mao-direito. Técnica declarada: cilindro girado
  - `bolaOmbroEsquerdo`: bola de 40 mm de raio na junta ombro-esquerdo. Técnica declarada: esfera
  - `bastaoOmbroEsquerdo`: bastão de 28 mm de raio e 250 mm de comprimento, do pai até ombro-esquerdo. Técnica declarada: cilindro girado
  - `bolaCotoveloEsquerdo`: bola de 32 mm de raio na junta cotovelo-esquerdo. Técnica declarada: esfera
  - `bastaoCotoveloEsquerdo`: bastão de 26 mm de raio e 330 mm de comprimento, do pai até cotovelo-esquerdo. Técnica declarada: cilindro girado
  - `bolaPunhoEsquerdo`: bola de 26 mm de raio na junta punho-esquerdo. Técnica declarada: esfera
  - `bastaoPunhoEsquerdo`: bastão de 22 mm de raio e 230 mm de comprimento, do pai até punho-esquerdo. Técnica declarada: cilindro girado
  - `bolaMaoEsquerdo`: bola de 28 mm de raio na junta mao-esquerdo. Técnica declarada: esfera
  - `bastaoMaoEsquerdo`: bastão de 18 mm de raio e 190 mm de comprimento, do pai até mao-esquerdo. Técnica declarada: cilindro girado
  - `bolaQuadrilDireito`: bola de 40 mm de raio na junta quadril-direito. Técnica declarada: esfera
  - `bastaoQuadrilDireito`: bastão de 35 mm de raio e 100 mm de comprimento, do pai até quadril-direito. Técnica declarada: cilindro girado
  - `bolaJoelhoDireito`: bola de 42 mm de raio na junta joelho-direito. Técnica declarada: esfera
  - `bastaoJoelhoDireito`: bastão de 40 mm de raio e 431 mm de comprimento, do pai até joelho-direito. Técnica declarada: cilindro girado
  - `bolaTornozeloDireito`: bola de 38 mm de raio na junta tornozelo-direito. Técnica declarada: esfera
  - `bastaoTornozeloDireito`: bastão de 30 mm de raio e 431 mm de comprimento, do pai até tornozelo-direito. Técnica declarada: cilindro girado
  - `bolaPontaDoPeDireito`: bola de 30 mm de raio na junta ponta-do-pe-direito. Técnica declarada: esfera
  - `bastaoPontaDoPeDireito`: bastão de 30 mm de raio e 190 mm de comprimento, do pai até ponta-do-pe-direito. Técnica declarada: cilindro girado
  - `bolaQuadrilEsquerdo`: bola de 40 mm de raio na junta quadril-esquerdo. Técnica declarada: esfera
  - `bastaoQuadrilEsquerdo`: bastão de 35 mm de raio e 100 mm de comprimento, do pai até quadril-esquerdo. Técnica declarada: cilindro girado
  - `bolaJoelhoEsquerdo`: bola de 42 mm de raio na junta joelho-esquerdo. Técnica declarada: esfera
  - `bastaoJoelhoEsquerdo`: bastão de 40 mm de raio e 431 mm de comprimento, do pai até joelho-esquerdo. Técnica declarada: cilindro girado
  - `bolaTornozeloEsquerdo`: bola de 38 mm de raio na junta tornozelo-esquerdo. Técnica declarada: esfera
  - `bastaoTornozeloEsquerdo`: bastão de 30 mm de raio e 431 mm de comprimento, do pai até tornozelo-esquerdo. Técnica declarada: cilindro girado
  - `bolaPontaDoPeEsquerdo`: bola de 30 mm de raio na junta ponta-do-pe-esquerdo. Técnica declarada: esfera
  - `bastaoPontaDoPeEsquerdo`: bastão de 30 mm de raio e 190 mm de comprimento, do pai até ponta-do-pe-esquerdo. Técnica declarada: cilindro girado
- Critérios de reprovação:
  - membro com comprimento diferente do declarado em proporcoes.json
  - junta fora da posição que a pose dá

### Operações

Passos da receita: 156. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `bolaBacia` | esfera ×1, parte ×1, material ×1 |
| `bolaTronco` | esfera ×1, parte ×1, material ×1 |
| `bastaoTronco` | parte ×1 |
| `bolaPescoco` | esfera ×1, parte ×1, material ×1 |
| `bastaoPescoco` | parte ×1 |
| `bolaCabeca` | esfera ×1, parte ×1, material ×1 |
| `bastaoCabeca` | parte ×1 |
| `bolaOmbroDireito` | esfera ×1, parte ×1, material ×1 |
| `bastaoOmbroDireito` | parte ×1 |
| `bolaCotoveloDireito` | esfera ×1, parte ×1, material ×1 |
| `bastaoCotoveloDireito` | parte ×1 |
| `bolaPunhoDireito` | esfera ×1, parte ×1, material ×1 |
| `bastaoPunhoDireito` | parte ×1 |
| `bolaMaoDireito` | esfera ×1, parte ×1, material ×1 |
| `bastaoMaoDireito` | parte ×1 |
| `bolaOmbroEsquerdo` | esfera ×1, parte ×1, material ×1 |
| `bastaoOmbroEsquerdo` | parte ×1 |
| `bolaCotoveloEsquerdo` | esfera ×1, parte ×1, material ×1 |
| `bastaoCotoveloEsquerdo` | parte ×1 |
| `bolaPunhoEsquerdo` | esfera ×1, parte ×1, material ×1 |
| `bastaoPunhoEsquerdo` | parte ×1 |
| `bolaMaoEsquerdo` | esfera ×1, parte ×1, material ×1 |
| `bastaoMaoEsquerdo` | parte ×1 |
| `bolaQuadrilDireito` | esfera ×1, parte ×1, material ×1 |
| `bastaoQuadrilDireito` | parte ×1 |
| `bolaJoelhoDireito` | esfera ×1, parte ×1, material ×1 |
| `bastaoJoelhoDireito` | parte ×1 |
| `bolaTornozeloDireito` | esfera ×1, parte ×1, material ×1 |
| `bastaoTornozeloDireito` | parte ×1 |
| `bolaPontaDoPeDireito` | esfera ×1, parte ×1, material ×1 |
| `bastaoPontaDoPeDireito` | parte ×1 |
| `bolaQuadrilEsquerdo` | esfera ×1, parte ×1, material ×1 |
| `bastaoQuadrilEsquerdo` | parte ×1 |
| `bolaJoelhoEsquerdo` | esfera ×1, parte ×1, material ×1 |
| `bastaoJoelhoEsquerdo` | parte ×1 |
| `bolaTornozeloEsquerdo` | esfera ×1, parte ×1, material ×1 |
| `bastaoTornozeloEsquerdo` | parte ×1 |
| `bolaPontaDoPeEsquerdo` | esfera ×1, parte ×1, material ×1 |
| `bastaoPontaDoPeEsquerdo` | parte ×1 |

### Rodadas

Nenhuma rodada registrada.

### Escolhas de técnica, à mão

<!-- dossie:a-mao:peca:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- as pernas geradas dos encaixes, e não as bolas e bastões, são a geometria da bacia para baixo: a perna direita tem a mesma impressão de malha da perna estreita aprovada, o eixo executado cai sobre a junta do esqueleto e o joelho desliza 57 mm ao longo do eixo (`npx vitest run tools/fixtures/elo-entre-juntas/perna-gerada.test.mjs`, plano 2026-11-14-modelagem-de-robo, fatia 2 do método dos encaixes)
- o arquivo gerado se chama `montagem-gerada.json`, e não `montagem.json`: as peças são receitas de família, que uma montagem persistida do acervo não referencia, e o nome `montagem.json` é o que o fluxo do objeto lê como a montagem do acervo (`tools/modelar/fluxo-do-objeto.mjs`)
<!-- dossie:a-mao:peca:fim -->

### Dívida conhecida, à mão

<!-- dossie:a-mao:peca.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- a perna esquerda é o reflexo exato da direita só com o giro de 180° nas carcaças e o sentido -1 nos eixos: se a família do atuador mudar a posição do cabo ou ganhar uma referência nas portas cilíndricas, o teste de reflexo de `tools/fixtures/elo-entre-juntas/perna-gerada.test.mjs` acusa
- a variante de pernas longas repete a seção `encaixes` de `proporcoes.json` em vez de herdá-la da base, e não declara o deslocamento da raiz na pose sentado: a leitura do esqueleto como base é decisão de 2026-11-29 ainda por fazer (plano 2026-11-14-modelagem-de-robo)
<!-- dossie:a-mao:peca.divida:fim -->
