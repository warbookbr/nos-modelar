# Booleana conferida por volume: a medida (fatia 1)

Plano: [booleana conferida por volume](../../planos/2026-11-29-booleana-conferida-por-volume.md). Esta pasta guarda a medida da fatia 1: o volume do que o núcleo entrega em cada passo de booleana do acervo e nos três casos do backlog, contra o volume da Manifold direta sobre os mesmos operandos. A medida não recusa nada nem muda a malha de peça alguma. A tabela completa, uma linha por passo, está em [tabela-completa.md](tabela-completa.md).

## Como reproduzir

A ferramenta é `tools/modelar/volume-das-booleanas.mjs` (`npm run volume:booleanas -- --ajuda`). Os operandos vêm de embrulhar, só dentro da ferramenta, as funções estáticas `union`, `difference` e `intersection` da Manifold e rodar a receita até cada passo; `procedural/nucleo/operacoes/booleanas.js` e `nucleo.js` não foram tocados. O volume esperado é o da `volumeEsperadoPelaManifold` (`procedural/nucleo/volume-da-booleana.js`) sobre as malhas que o núcleo entregou à Manifold; o entregue é o volume com sinal das faces que o passo publicou na origem dele.

```
node tools/modelar/volume-das-booleanas.mjs --progresso --exceto=furgao-realista,sedan-chassi-e-lataria/carroceria
node tools/modelar/volume-das-booleanas.mjs --peca=furgao-realista --final
node tools/modelar/volume-das-booleanas.mjs --peca=sedan-chassi-e-lataria/carroceria --final
node tools/modelar/volume-das-booleanas.mjs --peca=furgao-realista --passo=654,657,703,706
node tools/modelar/volume-das-booleanas.mjs --peca=sedan-chassi-e-lataria/carroceria --passo=145,192
```

O primeiro comando mede o acervo inteiro menos duas peças, mais os três casos do backlog (`tools/fixtures/booleana-por-volume/`), com uma execução da receita por passo de booleana (o prefixo da lista de passos, recomeçando do estado que a memória de execução do núcleo guarda depois de cada booleana). As duas peças ficam de fora porque o prefixo por passo não termina nelas em tempo razoável (a de 739 passos e 28 booleanas passou de 25 minutos e 6 GB sem fechar a primeira volta), e o modo `--final` as mede com uma execução só, lendo o entregue do estado final.

## Tempo da medida

O primeiro comando levou 9 min 6 s (546 s dentro da ferramenta), o do `furgao-realista` 41 s e o da carroceria do sedã 159 s, ao todo cerca de 12,5 minutos numa máquina de quatro núcleos. As peças mais caras no primeiro comando foram `disco-de-embreagem` (179 s), `braco-robotico/base` (72 s), `bicicleta-urbana` (65 s), `carro-quadrado/lataria` (59 s) e `empilhadeira/carcaca` (40 s). O custo é de rodar a receita de novo a cada passo, e não da medida em si, que leva milissegundos.

## Resultado no acervo

Foram 601 passos de booleana em 101 peças do acervo (533 no modo por prefixo, 28 no `furgao-realista` e 40 na carroceria do sedã, estes dois no modo `--final`). Nenhum foi recusado pelo núcleo, e nenhum deu erro nem ficou sem captura. Dos 601, 37 saíram `final-parcial` (8 no `furgao-realista`, 29 na carroceria): faces do passo já não existem no estado final, porque um passo seguinte as cortou, e esses não valem como medida. Ficam 564 medidos.

| Limite de diferença relativa | Passos acima dele |
| --- | --- |
| 1e-6 | 458 |
| 1e-5 | 183 |
| 1e-4 | 41 |
| 1e-3 | 7 |
| 1% | 6 (os seis do modo `--final`, todos descartados na medida isolada abaixo) |

No modo por prefixo (533 passos, a medida que vale como prova) 429 passam de 1e-6, 29 passam de 1e-4, só um passa de 1e-3 e nenhum passa de 1%. O passo de 1e-3 é `aviao/fuselagem`, passo 123, `subtrair`, entregue 0,021917 contra 0,021877 esperado (1,8e-3). As peças com passo acima de 1e-4 nesse modo são `aviao/fuselagem` (6 passos), `carro-suv` (3), `picape-compacta` (3), `carro-esportivo-sedan`, `carro-taxi`, `picape-plataforma`, `radiador` e `trator-pa` (2 cada), e `caminhao-entrega`, `carro-esportivo-hatch`, `carro-sedan-classico`, `carro-suv-luxo`, `furgao`, `jipe-aberto` e `junta-do-cabecote` (1 cada). A maior parte dos passos acima de 1e-6 fica entre 1e-6 e 1e-4 e vem de a Manifold calcular sobre a grade de 2^-20 da caixa dos operandos em Float32 enquanto o núcleo entrega os cantos que sobraram em precisão dupla: o piso de ruído da comparação nas peças pequenas é desta ordem, e um limite de 1e-6 acusaria quase metade do acervo sem que haja forma errada.

Os seis passos que o modo `--final` deu acima de 1% (`furgao-realista` 654, 657, 703 e 706, `subtrair`; `sedan-chassi-e-lataria/carroceria` 145 e 192, `intersectar`) foram medidos de novo, cada um isolado, com `--passo=<n>`: a receita roda só até o passo, sem passar pelas outras booleanas. Nenhum se confirmou. O desvio do `--final` vinha de passos posteriores que mudam as faces que o passo publicou, e o modo por prefixo mede o passo no estado em que ele terminou.

| Peça | Passo | Entregue | Esperado | Diferença absoluta | Diferença relativa | Tempo |
| --- | --- | --- | --- | --- | --- | --- |
| `furgao-realista` | 654 `subtrair` | 0,005603908 | 0,005603909 | 1,32e-9 | 2,35e-7 | 78 s |
| `furgao-realista` | 657 `subtrair` | 0,005194936 | 0,005194936 | 6,15e-11 | 1,18e-8 | 84 s |
| `furgao-realista` | 703 `subtrair` | 0,005603908 | 0,005603909 | 1,40e-9 | 2,50e-7 | 105 s |
| `furgao-realista` | 706 `subtrair` | 0,005194936 | 0,005194936 | 1,95e-10 | 3,76e-8 | 108 s |
| `sedan-chassi-e-lataria/carroceria` | 145 `intersectar` | 0,008789936 | 0,008790338 | 4,02e-7 | 4,57e-5 | 135 s |
| `sedan-chassi-e-lataria/carroceria` | 192 `intersectar` | 0,008789936 | 0,008790338 | 4,02e-7 | 4,57e-5 | 195 s |

Nos quatro do `furgao-realista` a diferença fica abaixo de 1e-6 (ok). Nos dois da carroceria é 4,6e-5, no piso de ruído da grade descrito acima, e longe de 1%. Com isso, nenhum passo medido por prefixo no acervo passa de 1%, e o único acima de 1e-3 continua sendo `aviao/fuselagem` 123 (1,8e-3). O modo `--final` serve só de alerta e dá falso positivo quando um passo seguinte altera as faces do passo; não deve ser citado como prova.

## Os três casos do backlog

| Caso (fixture) | Passos | Resultado medido |
| --- | --- | --- |
| `parede-abaixo-de-15-um-no-subtrair` | 5 (parede de 100, 30, 15, 10 e 5 µm) | os cinco passam de 1e-6 e quatro de 1%: a de 10 µm e a de 5 µm entregam a metade do volume da Manifold (4,76e-1 de diferença); as de 30 e 15 µm erram 1,5% e 1,7% |
| `contato-quase-coincidente-no-intersectar` | 200 (100 deslocamentos de até 100 µm e 100 lâminas de até 100 µm, sementes fixas) | 50 recusados pelo núcleo, 75 acima de 1e-6 e 15 acima de 1%; no grupo das lâminas finas aparecem os maiores erros (até 73%) |
| `contato-por-aresta-parcial` | 4 | os quatro entregam dois sólidos separados com volume 2, igual ao da Manifold: a medida de volume não acusa este caso |

Dois dos três reproduzem a descrição do backlog: a parede fina do `subtrair` e o contato quase coincidente do `intersectar` entregam volume errado acima de 1% sem recusa. A proporção do segundo (15 de 200, e 12 de 1.500 no backlog) não é a mesma porque a família de deslocamentos é outra; o que a fixture prova é que o erro acima de 1% existe e que a medida o enxerga. O contato por aresta parcial não aparece no volume, porque a Manifold devolve o mesmo volume para dois sólidos que só se tocam por uma aresta; para ele vale outra conferência (a topologia do que é entregue), e isso fica para quem decidir a fatia 2.

## Fatia 2: a conferência dentro da booleana

`unir`, `subtrair` e `intersectar` (o caminho comum, não o do `arredondarCostura`) medem o volume dos polígonos que vão escrever, logo depois do portão de casca fechada e antes de reservar id, e o comparam com o `volume()` do resultado que a Manifold devolveu. Se a diferença passa de 0,5% do esperado, ou do piso de 1e-9 do volume da caixa dos operandos (o produto das três extensões) quando o esperado é minúsculo, o passo é recusado, sem alterar a peça, com a mensagem que diz entregue, esperado, diferença e limite. As constantes `TOLERANCIA_DE_VOLUME` e `PISO_DE_VOLUME_DA_CAIXA` ficam no topo de `booleanas.js`. A conferência não custa mais uma booleana: usa o volume que a Manifold já calculou e uma soma sobre as faces do resultado. Nenhuma peça do acervo é recusada, e a malha delas é a mesma, medida por uma impressão numérica de todas as faces. A aresta parcial fica fora (ver a última linha da tabela de tentativas).

### Limites e achados da revisão adversarial da fatia 2

A conferência depende da escala absoluta pela grade de 2^-20 da caixa que a Manifold usa: a mesma parede que é recusada numa escala passa em outra (a parede de 30 µm passa na escala 1e6, e a de 100 µm é recusada na escala 1e-3), porque o que conta é a razão entre a parede e a maior extensão da caixa, e não a medida absoluta. A recusa por volume também não chama a segunda tentativa com `reforco` que a união faz quando a casca sai aberta: o volume errado recusa direto. A conferência cobre `unir`, `subtrair` e `intersectar`; o `aparar` entra no mesmo caminho do núcleo e fica de fora, por escolha mais segura (o resultado dele tem outro significado e a mensagem de "engrosse a parede" não serve a ele), travada por teste.

Se o processo teria pego cada achado sozinho:

1. O `aparar` na conferência sem declaração: não. Nenhum gate listava as operações que a conferência cobre; o teste que as lista é o que falta. Nenhum caso de `aparar` testado era recusado por volume, então o teste trava a escolha, mas não falha sem ela.
2. O piso inflado pelo alongamento da caixa: não. A fixture do plano era cúbica; a fixture esguia `caixa-esguia-oca-no-subtrair` e o teste dela são o que falta, e o teste falha com o piso antigo.
3. O teste de lâminas com `toBeGreaterThanOrEqual(15)`: sim, a revisão adversarial o pegou; agora os 34 nomes estão fixados.
4. A borda do `intersectar` quase vazio: não; entrou teste com os três comportamentos declarados (aceito em 1e-10 e 9e-10 do volume da caixa, recusado como sem volume em comum em 1e-12).
5. A dependência da escala e a ausência da segunda tentativa: não; ficam registradas aqui, sem mudança de código.

## Tabela de tentativas

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| a medida distingue a forma certa da errada | `npx vitest run procedural/nucleo/volume-da-booleana.test.mjs`: cubo (8), cubo menos canto (7), união e interseção de dois cubos que se cruzam, contra uma pirâmide com um terço do volume e um sólido virado do avesso | os casos certos dão diferença relativa abaixo de 1e-6; a pirâmide dá 0,83 e o sólido virado dá 2 | ficou |
| obter os operandos exige mexer em `booleanas.js` ou `nucleo.js` | embrulhar `Manifold.union`, `difference` e `intersection` dentro da ferramenta e rodar o prefixo da receita com `aoRastrear` marcando o fim de cada passo | os operandos saem sem tocar nos dois arquivos | ficou |
| a malha lida de volta da Manifold (`getMesh`) serve como operando | reconstruir a Manifold com os vértices do `getMesh` | `Not manifold`, porque o vértice sai duplicado quando a propriedade extra difere | descartada; os vértices de mesma posição voltam a ser um só (ficou) |
| rodar o prefixo da receita a cada booleana é viável no acervo | `node tools/modelar/volume-das-booleanas.mjs` sem memória, no acervo inteiro | mais de 590 s sem terminar, parado em `furgao-realista` | descartada |
| a memória de execução do núcleo reduz o custo do prefixo | `criarMemoriaDeExecucao` guardando o estado depois de cada booleana | acervo menos duas peças em 9 min 6 s; `furgao-realista` ainda passou de 25 min e 6 GB, e a carroceria do sedã travou por mais de 20 min | ficou (parcial); as duas peças vão pelo modo `--final` |
| uma execução só, lendo o estado final, mede as peças caras | `--peca=furgao-realista --final` e `--peca=sedan-chassi-e-lataria/carroceria --final` | 41 s e 159 s, com 8 e 29 passos `final-parcial` (faces cortadas por passo seguinte) | ficou (parcial); só vale como alerta: os seis passos acima de 1% que ele deu não se confirmaram na medida isolada |
| os seis passos acima de 1% do `--final` são desvio real | `--peca=<peça> --passo=<n>` (roda a receita só até o passo) nos passos 654, 657, 703 e 706 do `furgao-realista` e 145 e 192 da carroceria | `furgao-realista`: 2,35e-7, 1,18e-8, 2,50e-7 e 3,76e-8; carroceria: 4,57e-5 nos dois; 78 a 195 s por passo | descartada: o `--final` lê faces que passos posteriores mudaram; `--passo` ficou na ferramenta |
| a parede abaixo de ~15 µm entrega volume errado | fixture `parede-abaixo-de-15-um-no-subtrair`, cinco paredes | 10 µm e 5 µm entregam 52% do volume esperado (diferença de 0,476); 100 µm erra 1,4e-3 | ficou |
| o contato quase coincidente do `intersectar` entrega volume errado sem recusa | fixture `contato-quase-coincidente-no-intersectar`, 200 passos | 15 acima de 1% (até 0,73), 50 recusados pelo núcleo | ficou |
| o contato por aresta parcial aparece no volume | fixture `contato-por-aresta-parcial`, quatro posições | diferença 0 nos quatro: o volume não o acusa | ficou como limite da medida; pede conferência de topologia |
| o limite de 1e-6 serve para recusar | tabela do acervo | 429 de 533 passos por prefixo passam de 1e-6, quase todos entre 1e-6 e 1e-4 (grade Float32) | descartada para a recusa; a escolha do limite fica para a fatia 2 e a tabela de tolerâncias da fatia 3 |
| a conferência de 0,5% dentro da booleana recusa os casos conhecidos e não recusa o acervo | `unir`, `subtrair` e `intersectar` comparam o volume dos polígonos que vão escrever (antes de escrever) com `resultado.volume()` da Manifold, com piso absoluto de 1e-9 do cubo da caixa; `npm run volume:booleanas` no acervo (menos as duas peças pesadas), mais `--final` nas duas, e `vitest run procedural/nucleo/operacoes/booleanas.test.ts` | acervo: 0 passos recusados em 101 peças (a maior diferença é 1,83e-3, `aviao/fuselagem` 123); parede fina: 30, 15, 10 e 5 µm recusadas, 100 µm (0,14%) passa; lâminas do contato quase coincidente: 34 recusadas por volume, 50 por casca aberta como antes, 41 passam com erro até 4,9e-3 e 75 abaixo de 1e-6 | ficou |
| a malha do acervo não muda e o custo é desprezível | impressão numérica das faces e vértices de todas as receitas do acervo (uma execução de cada), com a conferência ligada e com ela desligada no código | mesma impressão nos dois (1801715482); tempo 347,8 s com a conferência e 349,6 s sem ela (a diferença está no ruído; o limite do plano é 10%) | ficou |
| o número de componentes conexas, comparado ao da Manifold, recusa o contato por aresta parcial | `union` da Manifold sobre dois cubos: aresta parcial, só um vértice, afastados e por face | aresta parcial, vértice e afastados dão 2 componentes e volume 2, a face dá 1: a Manifold e o núcleo dão o mesmo número, e a topologia do resultado não separa o contato por aresta da união de dois sólidos afastados, que é legítima no acervo; uma conferência que o recusasse teria de olhar os operandos, e recusaria peças separadas que se encostam por aresta | descartada; o caso fica aceito, com teste que registra isso (`booleanas.test.ts`) |
| a revisão adversarial acha falhas na conferência da fatia 2 | tubo esguio, `aparar`, escala e borda, em `booleanas.test.ts` e na fixture `caixa-esguia-oca-no-subtrair` | piso pelo cubo da maior extensão deixava passar 2,3% num tubo de 2000 x 0,5 x 0,5 (parede de 20, 10 e 5 mm): agora o piso é 1e-9 do produto das três extensões da caixa, e as três são recusadas; o `aparar` (mesmo caminho do núcleo, `op` diferente) ficou fora da conferência por `op in OPERACOES_DA_BOOLEANA`, e nenhuma receita de `aparar` testada (folga de 1e-5 a 0,3) foi recusada por volume mesmo com a conferência ligada; a impressão do acervo continua 1801715482 e nenhuma peça é recusada | ficou |

## Fatia 3: a tabela única de tolerâncias

O levantamento das tolerâncias numéricas de `procedural/nucleo/operacoes/booleanas.js` achou 63 decisões de tolerância, uma linha por decisão (uma mesma constante usada em papéis de natureza diferente, como o cosseno de plano repetido, foi separada) de precisão espalhados em literais, cada um calibrado numa peça: 1e-9 (cosseno de plano repetido, seno e plano da fusão, empate de área, parada da bisseção, vetor nulo, folga da tampa, piso da guarda de malha), 2^-15 (teto da correção do vértice e solda de cantos novos), 2^-19 (aresta curta da união), 2^-20 (a grade da Manifold e a razão máxima entre a caixa e a menor aresta), 1e-6 (direção independente, ângulo diedro mínimo, encosto de costuras, eixos paralelos, operando sumido, escala do polígono coplanar), 1e-12 (volume nulo, sobreposição de caixas, parada do Newton, piso de área) e os do arredondamento (1e-7, 1e-3, 0,005, 6e-6). Todos agora moram em `procedural/nucleo/operacoes/tolerancias-da-booleana.js` (`TOLERANCIAS`, com o valor, a natureza, a unidade e o que cada um decide; `T`, com os números; `derivarDaCaixa(meiaCaixa)`, com o que deriva da escala da peça). O arquivo das booleanas só lê a tabela. Nenhum literal em notação científica fica em `booleanas.js` fora de comentário e de texto, e um teste o garante, com lista de exceções vazia; ficam nas contas só os fatores de passo (0,5, 2, 0,25, 0,15), que não são limite de precisão.

A tabela, na ordem do arquivo. Natureza: relativa é fração de uma escala da peça (meia caixa, tamanho do sólido, volume ou área) dada na hora; adimensional é razão, cosseno ou seno; absoluta é precisão numérica pura ou piso que só vale com a escala minúscula.

| Nome | Valor | Natureza | Unidade | O que decide |
| --- | --- | --- | --- | --- |
| `volumeRelativo` | 0.005 | relativa | fração do volume esperado | a diferença entre o volume entregue e o da Manifold direta acima da qual o passo é recusado |
| `volumePisoDaCaixa` | 1e-9 | relativa | fração do volume da caixa (produto das três extensões) | piso absoluto da conferência de volume quando o volume esperado é minúsculo |
| `semVolume` | 1e-12 | relativa | fração do cubo da caixa dos operandos | volume do resultado abaixo do qual a casca é tratada como sem volume |
| `volumeDoSumico` | 0.000001 | relativa | fração do volume do operando | diferença de volume que acusa operando que sumiu da união sem deixar face |
| `fracaoDaGrade` | 2^-20 | relativa | fração do tamanho da caixa | a grade de potência de dois em que a coordenada local entra na Manifold, e a razão máxima entre a caixa e a menor aresta |
| `tamanhoMinimoDaGrade` | 1e-12 | absoluta | unidade do modelo | piso do tamanho que escolhe a grade, só para o logaritmo não explodir num tamanho nulo |
| `fracaoDoTetoDeCorrecao` | 2^-15 | relativa | fração da meia caixa | quanto o vértice da costura pode andar para voltar aos planos das faces |
| `fracaoDaSolda` | 2^-15 | relativa | fração da meia caixa | distância abaixo da qual dois cantos novos são o mesmo |
| `fracaoDaArestaCurta` | 2^-19 | relativa | fração da meia caixa | aresta de canto novo abaixo da qual a união repete com reforço |
| `pisoDaMeiaCaixa` | 1e-9 | absoluta | unidade do modelo | piso da meia caixa nas três frações acima, só para uma caixa degenerada não zerar a tolerância |
| `solda` | 1000000000 | absoluta | divisões por unidade do modelo | a grade de arredondamento da solda de cantos repetidos (1e-9 da unidade), precisão de ponto flutuante |
| `amortecimentoMaximo` | 1000000000000 | adimensional | razão ao maior termo da matriz de planos | o amortecimento do ajuste dos vértices para de crescer aqui, quando nem assim o passo cabe no teto |
| `paradaDaBissecao` | 1e-9 | adimensional | fração do intervalo | parada da bisseção do amortecimento do ajuste dos vértices |
| `direcaoIndependente` | 0.000001 | adimensional | comprimento de um vetor unitário | resto abaixo do qual um plano não acrescenta direção nova ao ajuste do vértice |
| `empateDeArea` | 1e-9 | relativa | fração da maior área | áreas que empatam na escolha do pedaço que fica com o id da face cortada |
| `escalaDoPoligono` | 0.000001 | relativa | fração da meia caixa | tolerância do ponto dentro de polígono coplanar na atribuição de triângulos; tinha piso de 1 unidade (max(meia caixa, 1)), tirado na fatia 3 do plano da booleana por volume depois de medir 147 peças iguais bit a bit |
| `sobreposicaoDeCaixas` | 1e-12 | relativa | fração da meia caixa | sobreposição mínima das caixas de dois operandos para valerem como se cruzando |
| `escalaMinimaDaPeca` | 1e-9 | absoluta | unidade do modelo | piso da escala do sólido (o dobro da meia caixa), só para uma caixa degenerada |
| `pisoDaLasca` | 2e-9 | relativa | fração do quadrado da escala do sólido | área abaixo da qual um triângulo é lasca, o dobro do piso da guarda de malha |
| `pisoDaGuardaDeMalha` | 1e-9 | relativa | fração do quadrado da escala do sólido | área do triângulo do leque abaixo da qual o portão de lasca grita nas classes do arredondamento |
| `fracaoDaFaceSemArea` | 0.2 | adimensional | fração do piso da lasca | face feita só de triângulos abaixo disto é degenerada |
| `faceSemAreaAbsoluta` | 1e-12 | absoluta | quadrado da unidade do modelo | piso de área da face sem área, quando o piso relativo é menor |
| `fracaoDaFaceFundida` | 0.001 | adimensional | fração do piso da lasca | área do pedaço abaixo da qual ele não conta na fusão dos pedaços de uma face |
| `planoDaFusao` | 1e-9 | relativa | fração da escala do sólido | quanto o polígono fundido pode sair do próprio plano |
| `senoDaFusao` | 1e-9 | adimensional | seno do ângulo | curva para dentro que ainda se aceita num canto do polígono fundido |
| `cossenoDoPlanoDoOperando` | 1e-9 | adimensional | 1 menos o cosseno | duas normais de operandos são o mesmo plano ao escolher o plano candidato de um triângulo |
| `cossenoDaQuina` | 1e-9 | adimensional | cosseno somado a raiz de 1/2 | folga do cosseno máximo de 45 graus que define a quina entre duas faces |
| `cossenoDoPlanoDaCostura` | 1e-9 | adimensional | 1 menos o cosseno | duas arestas de costura têm a mesma normal ao procurar o plano que têm em comum |
| `distanciaDoPlanoDaCostura` | 1e-9 | relativa | fração de max(1, |p|), p a posição do plano | duas arestas de costura têm o mesmo plano, na distância dele à origem |
| `cossenoDoMesmoPlano` | 1e-9 | adimensional | 1 menos o cosseno | duas normais são o mesmo plano ao agrupar faces |
| `distanciaDoMesmoPlano` | 1e-9 | relativa | fração de max(1, |p|), p a posição do plano | dois planos de mesma normal são o mesmo, na distância à origem |
| `cossenoDaCurvaSuave` | 1e-9 | adimensional | 1 menos o cosseno | o encontro de duas faces é plano demais para pedir concordância |
| `cossenoDoPlanoLimitante` | 1e-9 | adimensional | 1 menos o cosseno | um plano da concordância já é um dos planos limitantes |
| `cossenoDaFace` | 1e-9 | adimensional | 1 menos o cosseno | uma face da tampa está no plano da face de referência |
| `parametroDoTrecho` | 1e-9 | adimensional | parâmetro de 0 a 1 | folga do parâmetro de um ponto sobre o trecho de uma quebra |
| `distanciaAoTrecho2` | 1e-14 | absoluta | quadrado da unidade do modelo (distância ao quadrado) | distância mínima de um ponto ao trecho da quebra para valer como sobre ele; absoluta, mantida como estava |
| `parametroDaVarredura` | 1e-9 | adimensional | parâmetro de 0 a 1 | folga do parâmetro da interseção da varredura com um segmento |
| `parametroDoFimDaCurva` | 1e-9 | adimensional | parâmetro de 0 a 1 | o ponto está no fim ou no começo de um segmento da curva da concordância |
| `multiploDaFolga` | 1000 | adimensional | múltiplo de folgaDoPlano vezes a escala | quantas folgas separam dois pontos ou planos distintos na concordância |
| `cruzamentoNulo` | 1e-18 | adimensional | fração do quadrado do comprimento do segmento | produto vetorial de segmento e direção abaixo disto: paralelos, sem interseção |
| `bissetrizNula` | 1e-9 | absoluta | unidade do modelo | comprimento abaixo do qual a bissetriz de uma costura é nula |
| `bissetrizDaConcordanciaNula` | 1e-9 | absoluta | unidade do modelo | comprimento abaixo do qual a bissetriz da concordância é nula |
| `bissetrizCurta` | 1e-9 | adimensional | fração do produto dos comprimentos | o resto da bissetriz é curto demais para dar direção |
| `denominadorNulo` | 1e-9 | adimensional | determinante de vetores unitários | denominador abaixo do qual dois eixos são paralelos na interseção de planos |
| `senoDoArcoMinimo` | 0.000001 | adimensional | seno do ângulo | arco de concordância abaixo do qual a estação é pulada |
| `escalaMinimaDaSuperficie` | 1e-12 | absoluta | unidade do modelo | piso da diagonal da caixa da superfície da concordância, só para a caixa degenerada |
| `raioMinimoDaBusca` | 0.001 | relativa | fração do raio | o menor raio que a busca por bisseção do arredondamento tenta |
| `volumeMinimoDoOperando` | 1e-30 | absoluta | unidade do modelo ao cubo | piso do volume do operando na razão do operando sumido, só contra divisão por zero |
| `empateDaNota` | 1e-12 | adimensional | soma de produtos escalares de vetores unitários | a nota de um emparelhamento só ganha se for menor que a anterior por mais que isto |
| `senoDaRotacao` | 1e-12 | adimensional | seno do ângulo | rotação abaixo da qual o vetor não gira |
| `frenteDaAresta` | 1e-9 | adimensional | seno do ângulo diedro | a aresta é plana, ou do outro tipo, abaixo disto |
| `anguloMinimoDaAresta` | 0.000001 | adimensional | radiano | ângulo diedro abaixo disto, ou acima de pi menos isto, não vira costura |
| `cruzamentoDeEixos` | 0.000001 | adimensional | comprimento do produto vetorial de vetores unitários | eixos paralelos nas arestas encontradas |
| `encosto` | 0.000001 | relativa | fração da soma dos recuos | folga do encosto de duas costuras |
| `paraleloDaBissetriz` | 0.000001 | adimensional | razão entre componentes | a bissetriz paralela ao eixo da costura |
| `paradaDoNewton` | 1e-12 | relativa | fração da diagonal da superfície | parada do Newton da concordância, que acompanha a precisão da coordenada |
| `determinanteDoNewton` | 1e-12 | adimensional | determinante | sistema singular no Newton da concordância |
| `folgaDoPlano` | 1e-9 | relativa | fração da diagonal da superfície | tolerância dos planos limitantes da concordância |
| `mergulhoDoArco` | 0.001 | relativa | fração do raio | quanto o arco mergulha na parede, medido de 8 a 30 mm no ombro |
| `planoDaFace` | 1e-7 | relativa | fração de max(1, |q|) | ponto de tampa que ainda vale como dentro do plano da face |
| `folgaDaTampa` | 1e-9 | relativa | fração de max(1, |v|) | folga do ponto da tampa em relação à face |
| `limparDoRaio` | 0.005 | relativa | fração do raio | tolerância de limpeza de lascas do arredondar, quando `limpar` é true |
| `limparDaDiagonal` | 0.000006 | relativa | fração da diagonal do sólido aparado | tolerância de limpeza de lascas do aparar, quando `limpar` é true |

### O que mudou de absoluta para relativa e o que ficou como estava

Uma só mudou de natureza: a tolerância do ponto dentro do polígono coplanar na atribuição de triângulos (`escalaDoPoligono`), que era `max(meia caixa, 1) * 1e-6`, com piso absoluto de uma unidade, e agora é `meia caixa * 1e-6`. Numa peça com meia caixa abaixo de 1 a tolerância passa a ser menor que antes. A medida (`npm run malha:motores -- gerar --posicoes`, antes e depois, e `comparar`) deu 147 peças iguais, 0 divergentes e 0 partes divergentes, tanto com o piso trocado por 1e-9 quanto com a forma final. O teste de propriedade, em escalas de 1e-3 a 1e3, também passa. A evidência cobre o acervo e a geometria gerada, e não prova a forma em toda peça pequena; a mudança está numa linha só da tabela, que volta a `mista` com o piso de 1 se a pessoa preferir.

Ficaram como estavam, sem mudança de valor nem de conta: as relativas, que já eram frações da meia caixa, do tamanho do sólido, do volume ou da área (2^-15, 2^-19, 2^-20, 0,5% e 1e-9 do volume da caixa, 1e-12 do cubo, 1e-9 e 2e-9 do quadrado da escala, 6e-6 da diagonal, 0,005 e 1e-3 do raio); as adimensionais, que são cossenos, senos, ângulos e razões de vetores unitários, sem escala; e as absolutas (a grade da solda 1e-9, o piso da meia caixa 1e-9, o piso da escala do sólido 1e-9, o piso de área 1e-12 e o tamanho mínimo da grade 1e-12), que são precisão de ponto flutuante ou guarda de caixa degenerada e não têm de acompanhar a peça. O piso de 1 unidade do `planoDaFace` e da `folgaDaTampa` (`max(1, |q|)`) vale para a coordenada do ponto, e não para a escala da peça: acompanha a posição absoluta, na mesma precisão de ponto flutuante das absolutas, e não foi mexido.

### O teste de propriedade e o acervo

`procedural/nucleo/operacoes/booleanas-por-escala.test.mjs` gera, por um mulberry32 de sementes fixas (11, 23, 37, 41, 59, 61, 73, 89), pares de caixas e cilindros deslocados em escalas de 1e-3, 1 e 1e3, e roda `unir`, `subtrair` e `intersectar`: 72 booleanas, todas aceitas, com casca fechada (nenhuma aresta dirigida sem par nas faces do passo) e volume dentro de 0,5% do da Manifold direta sobre os operandos (ou recusa com motivo, que não ocorreu). Os defeitos plantados são a casca com uma face a menos, que o teste acusa pelas arestas sem par, e o sólido com um vértice puxado, que acusa pelo volume. Os quatro arquivos `booleanas*`, `volume-da-booleana` e `volume-das-booleanas` passam (125 testes), com `npm run arquitetura:check`, `npm run catalogo:check` e a guarda de `carro-suv`, `aviao/fuselagem` e `radiador`. A malha das 147 peças do acervo, com posições, gerada antes e depois (cerca de 6 minutos cada), compara igual: 147 iguais, 0 divergem. A comparação mede só a malha neutra canônica (impressão sha256 e posições dos vértices), e não os avisos, as recusas ou as medidas de cada peça; e das 147 peças, 0 estão em erro na geração dos dois lados (a ferramenta imprime "147 peças impressas (0 com erro)").

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| juntar as tolerâncias numa tabela, repetindo as contas, não muda a malha | `npm run malha:motores -- gerar --posicoes` antes e depois, e `comparar` | 147 peças iguais, 0 divergem, 0 partes divergentes | ficou |
| a escala do polígono coplanar sem o piso de 1 unidade (`meia caixa * 1e-6`) muda alguma peça | o mesmo ensaio, com o piso em 1e-9 e depois com a forma final | 147 iguais nos dois, 0 divergem | ficou (a única mudança de absoluta para relativa) |
| a booleana de caixas e cilindros deslocados é fechada e dentro de 0,5% do volume da Manifold em qualquer escala | `booleanas-por-escala.test.mjs`, 72 casos, escalas 1e-3, 1 e 1e3 | 72 aceitas, 0 recusadas, nenhuma aresta sem par, todas dentro de 0,5% | ficou |
| a medida pega casca aberta e volume torto | a casca sem uma face e um vértice puxado, no mesmo teste | as duas são acusadas | ficou |
| o cilindro entra como sólido pela origem, sem alias | a primeira versão do teste | 36 arestas sem par, o `unir` recusa; os casos ficavam recusados e o teste passava vazio | descartada; alias de laterais e tampas, e o teste exige 90% de aceitas |

### Revisão adversarial: o que mudou depois dela

O teste de propriedade original não discriminava a tabela: `escalaDoPoligono` igual a 0, `fracaoDaSolda` 256 vezes maior, `volumeRelativo` igual a 0,5 e `pisoDaLasca` 1e6 vezes maior deixavam verdes os 9 casos de escala e operação, e o limite de volume do teste lia `T.volumeRelativo`. O teste agora tem um limite fixo de 1e-4 relativo (acima do piso de ruído medido, que fica abaixo de 1e-4 salvo um passo de 1,8e-3 em 601), uma família de pares coplanares (mesma altura e mesma base em y) além dos deslocados, nas três escalas (72 corridas deslocadas e 72 coplanares, todas aceitas), e a contagem de recusadas esperadas (lista vazia) num teste que roda sozinho com `-t`. Mudando uma linha por vez na tabela e rodando o arquivo, cada uma das quatro mudanças derruba pelo menos um teste: `escalaDoPoligono = 0` derruba quatro (os cubos idênticos unidos em 1e-3, 1 e 1e3, a proporção da escala, a tabela e as derivadas), `fracaoDaSolda` 256 vezes maior derruba três (a parede de 15 µm, que passa a ser aceita, as derivadas e os números fixos de 2^-15 e 2^-19), `volumeRelativo = 0,5` derruba a recusa da parede de 15 µm, e `pisoDaLasca` 1e6 vezes maior derruba os casos deslocados e coplanares. Com as quatro suítes das booleanas, as mesmas mudanças derrubam também a parede, as lâminas e os cubos idênticos de `booleanas.test.ts` e `booleanas-varreduras.test.ts`. Nenhuma das quatro derruba os casos coplanares pelo caminho geométrico da `escalaDoPoligono` ou da solda: a geometria gerada, sozinha, não os distingue, e quem os distingue é o par de cubos idênticos (coplanar em todas as faces) e a parede fina, que são casos construídos, não sorteados.

Os literais que ainda tinham papel de tolerância (o parâmetro do trecho 1e-9 e a distância ao quadrado 1e-14 da quebra, o 1e-12 da nota do emparelhamento, o 1e-12 do seno da rotação, o 1e-18 do produto vetorial, o 1e-30 do volume do operando, o 1e12 do amortecimento, o 1e-3 do raio mínimo da busca e o 1e3 da folga) entraram na tabela, e as linhas que serviam a mais de uma decisão (`planoRepetido`, `parametroNoSegmento`, `vetorNulo`, `determinante`, `paradaDoNewton` e `cruzamentoDeEixos`) foram separadas, com o mesmo valor. A distância ao trecho (1e-14, absoluta, ao quadrado) fica como estava e declarada como absoluta: não a tornei relativa. A malha das 147 peças continua igual (147 iguais, 0 divergem, 0 em erro).

Tentativas desta rodada:

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| cada mudança de tabela da revisão derruba um teste | cada uma aplicada à tabela e o arquivo de propriedade rodado | as quatro derrubam (3, 4, 1 e 8 ou mais testes) | ficou |
| separar as linhas reusadas e pôr os literais restantes na tabela não muda a malha | `malha:motores gerar --posicoes` e `comparar` | 147 iguais, 0 divergem | ficou |
| um teste acha literal numérico solto em `booleanas.js` | regex sobre o código sem comentários nem texto, lista de exceções vazia | acha o `1e12` de uma primeira passada; sem achados depois de movido para a tabela | ficou |
