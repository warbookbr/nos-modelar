# Passagem: juntas do manequim nas animações

## Estado

O pedido da pessoa é que as juntas não distorçam nas animações. A forma parada ainda não foi aprovada e só muda onde a junta exigir. O quadril foi corrigido nesta pasta (`quadril/`), que parte de `../juncao4`; as outras juntas estão iguais às de `../juncao3`. O ensaio do joelho continua desligado.

## O quadril

O que mudou são duas coisas. `pesarDobra`, em `base/procedural/familias/corpo/tubos.js`, calcula o peso entre bacia e coxa pelo lugar do ponto em volta do pivô, e não pelo anel: atrás a troca acontece cerca de 1,2 raio abaixo do pivô, na frente perto da altura dele, e o meio do corpo fica preso à bacia. Os números são `DOBRA`, em `manequim.mjs`, em raios do anel `coxa-alta`, com o centro e a meia largura da troca em cada lado. O perfil passa pela linha do `contorno` em `ficha.js`. A segunda é um anel a mais em cada coxa (`NADEGA`, em 0,24 do osso), perto e longe, sobre a parede que já existia. `SEM_DOBRA=1` desliga as duas. Um ponto do quadril pode ter três ossos (bacia, coxa, lombar); o jogo aceita quatro.

De perto são 3100 triângulos (eram 3052) e de longe 1944 (eram 1896). Todo vértice antigo ficou no lugar. De perto o anel novo sai no máximo 3,8 mm da parede antiga, e de longe até 11 mm, porque a malha de longe não tinha anel nenhum ali e agora fica mais parecida com a de perto.

A medida nova é `mq.mjs`, e `node mostra-mq.mjs antes|depois` a imprime. `quina` é a maior virada, em graus, do contorno de trás, num corte pelo plano da dobra. `chanfro` é o menor raio desse contorno em volta do pivô, em fração do raio da bacia ou da coxa. `virilha` e `volta` são quanto da altura do repouso a coxa guarda perto da barriga e dos lados, em média. A quina e o chanfro separam bem a versão antiga da nova; a virilha separa pouco de perto (0,93 para 0,94 no médio) e o tubo se julga pela imagem. `quadril.test.mjs` cobra os limites nos quatro corpos, perto e longe, e exige que a versão antiga reprove. A saída completa está em `mq-antes.txt` e `mq-depois.txt`.

O pesado melhora menos na quina (49 para 47 graus com a coxa erguida) do que o médio (56 para 35), porque a bacia dele é mais funda que a coxa.

Tentativas: pesos trocados só pelo lugar, sem anel novo, deixam uma caixa (quina 84 no médio, em medida anterior). Trocar a frente mais acima (`frente` [0,3, 0,8]) dá o mesmo à vista e derruba o volume da cintura do magro a 0,88, abaixo do piso 0,90 de `juntas.test.mjs`. Trocar o meio de forma brusca (`meio` [0,6, 1,8]) passa os pisos e faz um bico de 80 graus na virilha. Aplicar `meio` aos anéis da coxa rasga o lado de dentro dela. O resto pequeno de peso da lombar no anel da costura não se vê, mas põe esse anel na junta da cintura e estraga a medida dela; por isso `pesarDobra` só guarda o que o teto de ossos já deixava. `busca-pisos.mjs` sorteia valores de `DOBRA` contra os pisos.

O que ainda está feio: na virilha, junto do meio do corpo, sobra uma dobra fina e escura, mais visível no magro e na passada; andando, o alto da coxa da frente ainda faz um degrau pequeno contra a barriga; com a coxa a mais de 110 graus (`perseguir-b`) a nádega ainda tem uma quina de 50 a 62 graus; agachado visto por trás, o meio entre as nádegas tem dentes pequenos. Tirar isso pede mais pontos na costura da virilha, não outro peso.

Imagens em `../imagens-quadril/`: `antes-depois.png` (`node folha-quadril.mjs`) e `virilha-perto-*.png` (quatro linhas: a primeira é a antiga, a terceira é a escolhida, e a segunda e a quarta são variantes não usadas).

Fichas sorteadas 8400 a 8499 (`val-quadril.jsonl`): o manequim é recusado em cinco (8407, 8422, 8479, 8487, 8490) e o gerador do repositório em três. Só a 8479 é recusada nos dois, e nas outras quatro só o manequim recusa. As mesmas cinco já reprovavam sem a mudança do quadril (`SEM_DOBRA=1 node e-semente.mjs '{}' 8407 8422 8479 8487 8490`), nas mesmas juntas: joelho em 8407 e 8422 (volume 0,6997 e 0,6980, sem mudar), cotovelo na 8479, ombro de longe na 8487 (volume 0,49) e joelho de longe na 8490, em que o volume no `perseguir-b` caiu de 0,644 para 0,634. Ficam para quem cuida do joelho e do ombro. Das sementes difíceis do joelho (8406, 8409, 8423, 8440, 8457, 8463, 8478, 8482) nenhuma é recusada.

Regras do trabalho: escrever só em `tmp/axila/` (a pasta de cada um), sem arquivo versionado, sem commit, sem apagar o que outro criou, um processo pesado por vez em partes de cerca de um minuto, sem osso novo no jogo, sem mudar clipe aprovado nem piso de medida, teto de 3.300 triângulos de perto. O Zumbi B está aprovado e só se mede.

Os quatro corpos (magro, médio, forte, pesado) passam nas recusas, perto e longe: `node tres.mjs` dá 0 recusas, 0 arestas soltas e 0 faces se atravessando no repouso. Os testes dão 57 aprovados e 1 pulado (o do joelho novo).

## Arquivos e comandos

Todos os comandos rodam de dentro desta pasta. As imagens saem em `../imagens-quadril/`.

`base/` é a cópia do gerador. Difere do repositório em `procedural/familias/corpo/tubos.js` (cava e casamento de contorno, da entrega anterior), em `ficha.js` (duas linhas) e em `esqueleto.js`, que só com a variável `MEIO_COXA=1` ganha um osso auxiliar de coxa, para comparação. `manequim.mjs` é o corpo sem roupa (perfis, compleições, contorno e o ensaio do joelho). `final.mjs` põe a cava de `cava.json` e exporta `corpo(nome)` e `manequim(ficha, det)`. `lib.mjs` tem o esqueleto preparado, os clipes e o sorteio. `normais.mjs` roda as normais do repouso com os pesos, como o motor.

Medida das juntas: `node roda-mj.mjs antes magro medio forte pesado` grava `mj/antes-*.json` com o pior instante de cada medida em 17 poses e nos 19 clipes humanoides, a 15 quadros por segundo (`antes` é `../juncao3`, `depois` é esta pasta, `zumbi b` é o Zumbi B aprovado). `node junta.mjs antes x` imprime a tabela e onde caiu o pior. `node pior.mjs` lê `mj/antes-*` (a versão antiga), imprime o valor no repouso e na pose e grava `pior-<junta>.png`. `mj.mjs` define as medidas. `mj-velho/s2-*.json` é do ensaio desligado do joelho.

Testes: `npx vitest run --config ./vitest.config.mjs --root . juntas.test.mjs degrau.test.mjs aneis.test.mjs`. `juntas.test.mjs` usa `juntas-medida.mjs` (piso por junta em magro e pesado, com defeito plantado). `degrau.test.mjs` usa `degrau.mjs` e `silhueta.mjs`, agora até a costela (`ate = 1272`), teto 0,33.

Outras provas: `node tres.mjs` (recusas, malha fechada, espelho, cruzamento, vão da axila, triângulos). `node fim.mjs` e depois `node maos.mjs` (medida da axila, teto `ang8` 60, e folhas). `node s5.mjs` (degrau contra as versões anteriores). `node roda.mjs val-novo.jsonl 8400 8500 160`, repetido até chegar a 100, e `node ../../corpo-sem-roupa/resumo.mjs val-novo.jsonl`. `node e-semente.mjs '{}' 8406 8409` mostra as recusas do manequim em sementes escolhidas; o primeiro argumento altera `JOELHO` quando `JOELHO_S2=1`.

`ver.mjs` faz folhas por junta em instantes escolhidos. `antes-depois.mjs` (antes e depois lado a lado) e `andar.mjs` (os quatro corpos em movimento) estão escritos e nunca rodaram. Os arquivos `e-*.mjs`, `busca-*.mjs`, `cand.mjs`, `cal.mjs`, `dbg.mjs`, `rj.mjs`, `vj*.mjs`, `vv.mjs`, `exp.mjs` são de ensaio e podem ser ignorados; `manequim-j1.mjs` é uma versão intermediária do ensaio do joelho.

## Pior instante de cada junta (geometria anterior, `../juncao3`)

Com o quadril novo, o pior de cada uma: quadril volume 0,80, seção 0,76, largura 0,76, bico 39; cintura volume 0,874 (era 0,878), seção 0,85, largura 0,76, bico 39; joelho largura 0,91; as outras iguais (`node junta.mjs depois`).

Razões valem 1 no repouso; quanto menor, mais a junta afina. Bico é o maior defeito de ângulo num vértice e canto é a maior virada do contorno de fora, em graus. As imagens estão em `../imagens-4/`: à esquerda da faixa vermelha o repouso, à direita a pose, uma linha por instante. Os furos no alto dos braços e as bordas serrilhadas vêm do recorte da câmera (faces a mais de 420 mm do pivô não são desenhadas).

| junta | medida | repouso | pose | clipe e tempo | corpo, versão, lado | imagem |
|---|---|---|---|---|---|---|
| ombro | volume | 1 | 0,67 | queda-a 2,1 | médio longe D | pior-ombro.png linha 1 |
| ombro | largura | 1 | 0,50 | queda-a 1,641 | pesado perto D | linha 2 |
| ombro | bico | 5,6 | 96 | golpe-b 0,4 | pesado perto E | linha 3 |
| cotovelo | volume | 1 | 0,77 | cotovelo-130 | magro perto E | pior-cotovelo.png linha 1 |
| cotovelo | largura | 1 | 0,80 | cotovelo-130 | forte perto E | linha 2 |
| cotovelo | canto | 9 | 64 | cotovelo-130 | magro perto D | linha 3 |
| punho | volume | 1 | 0,74 | punho-dobrado | magro perto E | pior-punho.png |
| quadril | volume | 1 | 0,77 | perseguir-b 0,424 | magro longe E | pior-quadril.png linha 1 |
| quadril | largura | 1 | 0,64 | perseguir-b 0,121 | magro perto D | linha 2 |
| quadril | bico | 8,8 | 44 | arrastado-a 0,4 | pesado perto D | linha 3 |
| joelho | volume | 1 | 0,75 | perseguir-b 0,061 | magro perto D | pior-joelho.png linha 1 |
| joelho | canto | 11 | 82 | perseguir-b 0,061 | magro perto D | linha 1 |
| joelho | largura | 1 | 0,81 | perseguir-b 0,121 | pesado longe D | linha 2 |
| tornozelo | volume | 1 | 0,62 | queda-c 0,867 | magro longe D | pior-tornozelo.png linha 1 |
| tornozelo | largura | 1 | 0,75 | queda-c 0,867 | magro perto D | linha 2 |
| tornozelo | bico | 47 | 57 | queda-c 1,133 | magro longe E | linha 3 |
| pescoço | volume | 1 | 0,90 | golpe-a 0,4 | forte longe | pior-pescoco.png linha 1 |
| pescoço | largura | 1 | 0,50 | queda-a 1,641 | pesado perto | linha 2 |
| pescoço | bico | 42 | 86 | golpe-a 0,4 | magro perto | linha 3 |
| cintura | volume | 1 | 0,88 | perseguir-b 0,364 | pesado longe | pior-cintura.png linha 1 |
| cintura | largura | 1 | 0,67 | perseguir-b 0,121 | pesado perto | linha 2 |
| cintura | bico | 8,8 | 44 | arrastado-a 0,4 | pesado perto | linha 3 |

## O que se vê e o que as medidas pegam

Pela ordem do que está pior à vista: quadril (a coxa erguida parece um tubo enfiado no tronco e a nádega fica quadrada), joelho (bico na dobra), ombro (calombos e covas no golpe e na queda), tornozelo (quina no calcanhar com o pé esticado), cintura do pesado (vinco entre barriga e coxa, que já existe parado). Cotovelo, punho e pescoço estão aceitáveis.

O canto e o bico concordam com o que se vê no joelho e no cotovelo, e o bico concorda com as covas do ombro. Volume, seção e largura não veem o bico do joelho: o joelho atual mede melhor que o do ensaio e parece pior. Quina satura em 180 por causa das faces internas da dobra e não serve. Estiramento e achatamento não correspondem a nada visível. A largura do pescoço cai a 0,50 sem defeito evidente. Nenhuma medida pega o tubo e a nádega quadrada do quadril, e a ponta do calcanhar só aparece em parte no bico.

O Zumbi B aprovado, medido com a mesma tabela (volume, seção, largura): ombro 0,62/0,88/0,56; cotovelo 0,76/0,90/0,90, canto 66; punho 0,74/0,81/0,83; quadril 0,75/0,71/0,62; joelho 0,74/0,96/0,83, canto 78; tornozelo 0,65/0,80/0,75; pescoço 0,83/0,88/0,86, bico 12; cintura 0,88/0,74/0,62. Ele tem o mesmo comportamento no ombro, cotovelo, quadril, joelho e tornozelo, e é melhor no pescoço.

## O que mudou na construção e o que não serviu

O ensaio do joelho está em `manequim.mjs` atrás de `JOELHO_S2=1`: um anel a mais no pivô (largura 56, frente 64, trás 54, pesos 0,18 coxa e 0,82 canela), anel de cima em `em` 0,93 e de baixo em 0,12 da canela, `empina` 14 e -14, transição 1,2. Baixa o canto de 82 para 72 e o bico de 37 para 33, mas derruba volume de 0,75 para 0,70, seção de 0,93 para 0,68 e largura de 0,81 para 0,61. Os quatro corpos passam por 0,001 a 0,01, e 52 das 83 fichas sorteadas 8400 a 8482 reprovam, quase todas no `perseguir-a/b`: volume da canela 0,67 a 0,70 de longe (piso 0,70) e cintura 0,59 a 0,60 de perto (piso 0,60). Em oito dessas sementes, variar o peso para 0,88, o anel de cima para 0,91 ou a seção para trás 58 e largura 54 deixou de 34 a 45 recusas; tirar o anel do meio da versão longe (`soPerto`) deu 107. Um só anel no pivô com peso meio a meio derruba a seção a 0,33. A primeira versão do anel (0,91, 0,12, `empina` 6, frente 68) dava volume 0,705 e canto 82, sem ganho. As recusas de longe vêm de a versão longe não ter o anel `abaixo-do-joelho`; o caminho não tentado é construir o joelho de longe diferente do de perto, o que pede passar o nível de detalhe a `baseManequim`.

Quadril, antes desta pasta: redistribuir pesos quase não muda a imagem e fura o piso de seção; um anel intermediário amassa (seção 0,44). O osso auxiliar de coxa (`MEIO_COXA=1`) melhora a largura de 0,65 para 0,87 e a seção de 0,72 para 0,89, mas a silhueta e o canto da nádega ficam quase iguais; muda o esqueleto do jogo e é decisão da pessoa (imagem `v-quadril-aux.png`).

Calcanhar: encurtar, arredondar ou pesar no pivô deixou mais pontudo; `tras` 80 criou um esporão; ficou em 74.

`imagens-4/depois-joelho.png`, `depois-tornozelo.png` e `v-*.png` são de ensaios intermediários e não mostram a geometria atual; use as `pior-*.png`.

## O que falta, em ordem

1. Quadril: feito aqui; falta a pessoa ver, e, se ela pedir, limpar a dobra da virilha com mais pontos na costura.
2. Joelho: suavizar o canto sem perder volume nem cintura, tratando a versão longe à parte, e conferir folga nas sementes 8406, 8409, 8423, 8440, 8457, 8463, 8478 e 8482 antes das 100 fichas.
3. Ombro: covas no `golpe-b` pesado e no `queda-a`.
4. Tornozelo: quina do calcanhar com o pé esticado.
5. Canto entre barriga e coxa do pesado (é forma parada, então pede aviso à pessoa).
6. Testes por junta: `juntas.test.mjs` tem piso e defeito plantado, mas os pisos vigiam só piora, porque não há versão nova para calibrar entre antiga e nova; o teto de canto do joelho é 83 sem o ensaio.
7. Na versão final: `tres.mjs`, `fim.mjs`, `maos.mjs`, testes, 100 fichas 8400 a 8499, `antes-depois.mjs` e `andar.mjs`, abrindo todas as imagens.

O clipe de quatro apoios usa outro esqueleto (`palito-quatro-apoios`) e não se aplica ao corpo humanoide, então não entra na medida.
