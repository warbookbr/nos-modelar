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
