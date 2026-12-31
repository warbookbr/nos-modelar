# Passagem: juntas do manequim nas animações

## O tornozelo (esta pasta, `tmp/axila/tornozelo/`)

Esta seção vale sobre o resto do texto, que é o da pasta `joelho/` e descreve o tornozelo antigo. Só o tornozelo e o calcanhar mudaram; `mudancas.diff` traz a diferença contra `joelho/`. A pasta `base/` é idêntica à de lá: a construção usa o `pesosDaVolta` que o joelho trouxe.

Por que a quina aparecia: um anel só, inclinado a 45 graus, passava pelo peito do pé na frente e pela ponta do calcanhar atrás, com peso 0,56 no pé em toda a volta. Parado, a linha de trás tinha ali uma virada só, de 63 a 66 graus (83 a 86 de longe, sem o segundo anel). Na dobra, a ponta do calcanhar, a 68 mm do pivô, ficava entre a posição da canela e a do pé, encolhia a 0,87 e se juntava ao ponto seguinte (de 32 mm para 9 mm a 60 graus), e a virada inteira caía nela. No `queda-c` o pé não está esticado: está dobrado para cima 52 graus, 65 com a torção (`node graus-pe.mjs`). O pé esticado chega a 33 graus nos clipes, no `correr-b`, e a 60 só na pose extrema.

Construção: três anéis em leque em volta do pivô (`PE`, no `manequim.mjs`), cada um dado em milímetro pelo ponto da frente e pelo de trás; `anelDoPe` acha o centro e a inclinação. Atrás eles fazem o arco do calcanhar em três viradas quase iguais. O calcanhar anda inteiro com o pé, e só os cinco pontos da frente do primeiro anel dividem peso com a canela (0,65 no pé nos três do meio, 0,85 nos vizinhos). O `peito-do-pe` foi de 0,36 para 0,41 do osso, com a frente mais baixa, para o peito do pé descer sem ressalto. O segundo anel sai na versão de longe.

| pior dos quatro corpos | antes | depois |
|---|---|---|
| quina do calcanhar parado, perto e longe | 66 e 86 | 36 e 52 |
| quina com o pé esticado, perto e longe | 74 e 99 | 40 e 57 |
| quina na `queda-c`, perto e longe | 81 e 111 | 55 e 72 |
| volume | 0,62 | 0,75 |
| seção | 0,80 | 0,91 |
| largura | 0,749 | 0,744 |
| bico | 57 | 42 |
| estica | 2,07 | 2,07 |
| faces que se cruzam na dobra | 1 | 6 |
| calcanhar acima do chão, parado | 15 | 6 |
| triângulos, perto e longe | 3148 e 1992 | 3196 e 2040 |

As outras juntas medem o mesmo que em `joelho/`. `node tres.mjs` dá zero recusas. Nas fichas 8400 a 8499 (`val-novo.jsonl`) o manequim dá as mesmas recusas que em `joelho/`: a 8479 pelo cotovelo, que o gerador do repositório também recusa, e a 8487 pelo ombro de longe. Nenhuma é do tornozelo.

Chão: o ponto mais baixo do pé em cada clipe de andar e correr é o mesmo de antes (`node calcanhar.mjs chao`). Ele é a sola da frente, que já entrava até 17 mm no chão. O calcanhar, que ficava de 14 a 24 mm acima quando tocava, agora chega a 5 ou 6 mm e nunca passa do chão (`node e-toque.mjs`).

Testes: `calcanhar.test.mjs` mede a quina nas três situações, com teto entre o novo e o antigo, e reprova a versão de `joelho/` e dois defeitos plantados (o calcanhar em bico e o peso antigo). Também confere a sola no chão, o comprimento do pé e que ele não afunda mais. Em `juntas.test.mjs` só subiu o piso de seção do tornozelo. São 74 testes. Os testes comparam com `../joelho/`; quem juntar precisa manter essa pasta ou trocar o caminho.

Imagens em `../imagens-tornozelo/`: `antes-depois.png` e `antes-depois-longe.png` (`node folha-tornozelo.mjs [saida] [det] [corpos] [linhas]`, `LADO=260`). Linhas magro, médio, forte e pesado, cada um de lado e em três quartos por trás; pares de colunas parado, `trote-b`, `correr-b`, `queda-c` 0,867 e 1,133 e pé esticado a 60. `varia.png` (`node e-varia.mjs`) compara pesos e alturas da frente do anel; com 0,50 ou menos no pé a frente se cruza e vira faces. `v1.png`, `v2.png` e `v2-longe.png` são de ensaio.

Ainda se vê: o calcanhar é um arco de três facetas, e de longe de duas, com chanfro visível; na pose de 60 graus aparece uma dobra curta no tendão, logo acima do calcanhar, que os clipes não alcançam; na `queda-c` a frente do tornozelo faz um vinco pequeno; e o tornozelo não tem maléolo.

## O joelho (pasta `tmp/axila/joelho/`)

Esta seção vale sobre o resto do texto, que é o da pasta `juncao4/` e descreve o joelho antigo. Só o joelho mudou; as outras juntas medem o mesmo que lá. `mudancas.diff` traz a diferença contra `juncao4/`.

Construção: os anéis `joelho-alto` e `joelho-baixo` ficam a 30 mm do pivô e, entre eles, há dois anéis novos, `joelho-coxa` e `joelho-canela`, a 4 mm acima e abaixo, com a frente 1 mm mais saliente. O estudo pedia 5 mm; com eles aparece um friso horizontal no joelho parado (a frente do pesado vira 21 graus, contra 7 antes e 12 com 1 mm), e a dobra só ganha 2 graus (`node varia-joelho.mjs`, folha `varia-parado.png`). Neles os três pontos da frente têm 0,70 no osso do próprio lado e 0,30 no outro, o seguinte de cada lado 0,85 e 0,15, e os sete restantes são rígidos. É igual de perto e de longe, sem osso novo. Os números estão em `JOELHO`, no `manequim.mjs`, no lugar do ensaio `JOELHO_S2`, que saiu; `busca-c.mjs`, `busca-l.mjs`, `cand.mjs` e a variante do `e-semente.mjs` com as chaves antigas de `JOELHO` não servem mais (com `'{}'` o `e-semente.mjs` funciona).

A ferramenta geral é a opção `pesosDaVolta` de uma seção em `base/procedural/familias/corpo/tubos.js`: uma lista de `{ ate, pesos }`, com o ângulo desde a frente. Sem uso, a malha é idêntica: `node igual.mjs` compara 48 malhas (Zumbi B, as outras fichas salvas e oito sorteadas) com `juncao4/` e com o gerador do repositório.

| joelho, pior dos quatro corpos | antes | depois |
|---|---|---|
| canto, em graus | 82 | 50 |
| bico, em graus | 37 | 30 |
| volume | 0,75 | 0,93 |
| frente (distância ao eixo da dobra) | 0,00 | 0,29 |
| seção | 0,93 | 0,75 |
| largura | 0,81 | 0,74 |
| estica | 2,98 | 3,44 |
| faces que se cruzam na dobra | 22 | 34 |
| triângulos, perto e longe | 3052 e 1896 | 3148 e 1992 |

A seção e a largura pioram porque o anel novo encolhe na frente quando dobra; o piso é 0,60. O cruzamento fica dentro da dobra, atrás do joelho.

Fichas sorteadas 8400 a 8499 (`val-novo.jsonl`): nenhuma recusa no joelho. O gerador do repositório recusa três (8441, 8479 e 8482), e o manequim, duas: a 8479 pelo cotovelo, que o repositório também recusa, e a 8487 pelo ombro de longe no `braco-190` (volume 0,49, piso 0,60), que o repositório não recusa. As duas saem iguais em `juncao4/`, então não vêm do joelho; a 8487 fica para quem mexe no ombro. As oito sementes difíceis (8406, 8409, 8423, 8440, 8457, 8463, 8478 e 8482) passam sem recusa. `val-rotula5.jsonl` é a mesma prova com a rótula de 5 mm, com o mesmo resultado. `node tres.mjs` dá zero recusas nos quatro corpos, perto e longe.

Testes: o teto do canto do joelho é 60 (o novo mede de 41 a 50, o antigo de 73 a 82) e o piso da frente é 0,15 (0,29 contra 0,03 ou menos), e o canto parado do pesado tem teto 15, que a rótula de 5 mm reprova. São 60 testes, todos aprovados. O joelho antigo reprova nas duas medidas da dobra; o defeito plantado `frenteRigida` reprova pelo canto. `node cal-joelho.mjs` imprime a calibração.

Imagens em `../imagens-joelho/`: `antes-depois.png` e `antes-depois-longe.png` (`node folha-joelho.mjs [saida] [det]`; linhas magro, médio, forte e pesado, cada um de lado e em três quartos; pares de colunas perseguir-b, agachado, correr-a e arrastado-a, antes à esquerda). No perseguir-b o quadro usa o joelho em 125 graus, porque no de 144 o antebraço o tapa. `perto-*.png` (`node perto-joelho.mjs`) mostra só a perna nos 144 graus, antes, depois e depois com arestas. `parado.png` (`node repouso-joelho.mjs`) é o joelho parado.

Ainda se vê: de lado a frente é um arco de poucas facetas, com quina embaixo da rótula na dobra máxima; e a dobra de trás segue como risca reta entre coxa e panturrilha, igual à de antes. Falta ver o joelho com roupa.

## Estado

O pedido da pessoa é que as juntas não distorçam nas animações. A forma parada ainda não foi aprovada e só muda onde a junta exigir. A medição está feita. A única correção tentada foi a do joelho, e ela não passou nas recusas, por isso ficou desligada. A geometria gerada por esta pasta é igual, vértice a vértice e peso a peso, à de `../juncao3` (a entrega anterior) nos quatro corpos, perto e longe.

Regras do trabalho: escrever só em `tmp/axila/` (`juncao4/` e `imagens-4/`), sem arquivo versionado, sem commit, sem apagar o que outro criou, um processo pesado por vez em partes de cerca de um minuto, sem osso novo no jogo, sem mudar clipe aprovado nem piso de medida, teto de 3.300 triângulos de perto. O Zumbi B está aprovado e só se mede.

Os quatro corpos (magro, médio, forte, pesado) passam nas recusas, perto e longe: `node tres.mjs` dá 0 recusas, 0 arestas soltas, 0 faces se atravessando no repouso, 3052 triângulos de perto e 1896 de longe. Os testes dão 41 aprovados e 1 pulado (o do joelho novo).

Nas fichas sorteadas, a mesma geometria foi conferida nas sementes 8300 a 8399 (`../juncao3/val.jsonl`): nenhuma recusa que o gerador do repositório não tenha. As sementes 8400 a 8499 não foram rodadas com esta geometria. A 8479 recusa o cotovelo (`cotovelo-130`, volume 0,69, piso 0,70), e o gerador do repositório recusa a mesma ficha. O `val.jsonl` desta pasta é do ensaio do joelho; apague-o ou use outro nome antes de rodar de novo, porque `roda.mjs` continua de onde o arquivo parou.

## Arquivos e comandos

Todos os comandos rodam de dentro de `juncao4/`.

`base/` é a cópia do gerador. Difere do repositório em `procedural/familias/corpo/tubos.js` (cava e casamento de contorno, da entrega anterior), em `ficha.js` (duas linhas) e em `esqueleto.js`, que só com a variável `MEIO_COXA=1` ganha um osso auxiliar de coxa, para comparação. `manequim.mjs` é o corpo sem roupa (perfis, compleições, contorno e o ensaio do joelho). `final.mjs` põe a cava de `cava.json` e exporta `corpo(nome)` e `manequim(ficha, det)`. `lib.mjs` tem o esqueleto preparado, os clipes e o sorteio. `normais.mjs` roda as normais do repouso com os pesos, como o motor.

Medida das juntas: `node roda-mj.mjs antes magro medio forte pesado` grava `mj/antes-*.json` com o pior instante de cada medida em 17 poses e nos 19 clipes humanoides, a 15 quadros por segundo (`antes` é `../juncao3`, `depois` é esta pasta, `zumbi b` é o Zumbi B aprovado). `node junta.mjs antes x` imprime a tabela e onde caiu o pior. `node pior.mjs` lê `mj/antes-*`, imprime o valor no repouso e na pose e grava `../imagens-4/pior-<junta>.png`. `mj.mjs` define as medidas. `mj/s2-*.json` é do ensaio desligado do joelho.

Testes: `npx vitest run --config ./vitest.config.mjs --root . juntas.test.mjs degrau.test.mjs aneis.test.mjs`. `juntas.test.mjs` usa `juntas-medida.mjs` (piso por junta em magro e pesado, com defeito plantado). `degrau.test.mjs` usa `degrau.mjs` e `silhueta.mjs`, agora até a costela (`ate = 1272`), teto 0,33.

Outras provas: `node tres.mjs` (recusas, malha fechada, espelho, cruzamento, vão da axila, triângulos). `node fim.mjs` e depois `node maos.mjs` (medida da axila, teto `ang8` 60, e folhas). `node s5.mjs` (degrau contra as versões anteriores). `node roda.mjs val-novo.jsonl 8400 8500 160`, repetido até chegar a 100, e `node ../../corpo-sem-roupa/resumo.mjs val-novo.jsonl`. `node e-semente.mjs '{}' 8406 8409` mostra as recusas do manequim em sementes escolhidas; o primeiro argumento altera `JOELHO` quando `JOELHO_S2=1`.

`ver.mjs` faz folhas por junta em instantes escolhidos. `antes-depois.mjs` (antes e depois lado a lado) e `andar.mjs` (os quatro corpos em movimento) estão escritos e nunca rodaram. Os arquivos `e-*.mjs`, `busca-*.mjs`, `cand.mjs`, `cal.mjs`, `dbg.mjs`, `rj.mjs`, `vj*.mjs`, `vv.mjs`, `exp.mjs` são de ensaio e podem ser ignorados; `manequim-j1.mjs` é uma versão intermediária do ensaio do joelho.

## Pior instante de cada junta (geometria atual)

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

Nada de junta mudou. O ensaio do joelho está em `manequim.mjs` atrás de `JOELHO_S2=1`: um anel a mais no pivô (largura 56, frente 64, trás 54, pesos 0,18 coxa e 0,82 canela), anel de cima em `em` 0,93 e de baixo em 0,12 da canela, `empina` 14 e -14, transição 1,2. Baixa o canto de 82 para 72 e o bico de 37 para 33, mas derruba volume de 0,75 para 0,70, seção de 0,93 para 0,68 e largura de 0,81 para 0,61. Os quatro corpos passam por 0,001 a 0,01, e 52 das 83 fichas sorteadas 8400 a 8482 reprovam, quase todas no `perseguir-a/b`: volume da canela 0,67 a 0,70 de longe (piso 0,70) e cintura 0,59 a 0,60 de perto (piso 0,60). Em oito dessas sementes, variar o peso para 0,88, o anel de cima para 0,91 ou a seção para trás 58 e largura 54 deixou de 34 a 45 recusas; tirar o anel do meio da versão longe (`soPerto`) deu 107. Um só anel no pivô com peso meio a meio derruba a seção a 0,33. A primeira versão do anel (0,91, 0,12, `empina` 6, frente 68) dava volume 0,705 e canto 82, sem ganho. As recusas de longe vêm de a versão longe não ter o anel `abaixo-do-joelho`; o caminho não tentado é construir o joelho de longe diferente do de perto, o que pede passar o nível de detalhe a `baseManequim`.

Quadril: redistribuir pesos quase não muda a imagem e fura o piso de seção; um anel intermediário amassa (seção 0,44). O osso auxiliar de coxa (`MEIO_COXA=1`) melhora a largura de 0,65 para 0,87 e a seção de 0,72 para 0,89, mas a silhueta e o canto da nádega ficam quase iguais; muda o esqueleto do jogo e é decisão da pessoa (imagem `v-quadril-aux.png`).

Calcanhar: encurtar, arredondar ou pesar no pivô deixou mais pontudo; `tras` 80 criou um esporão; ficou em 74.

`imagens-4/depois-joelho.png`, `depois-tornozelo.png` e `v-*.png` são de ensaios intermediários e não mostram a geometria atual; use as `pior-*.png`.

## O que falta, em ordem

1. Quadril: mexer na forma dos anéis em volta do pivô e do lado de fora da dobra; achar uma medida que veja o tubo e a nádega (por exemplo o canto do contorno de trás, como `canto` em `mj.mjs` faz para joelho e cotovelo). Levar à pessoa a decisão do osso auxiliar só com a comparação.
2. Joelho: suavizar o canto sem perder volume nem cintura, tratando a versão longe à parte, e conferir folga nas sementes 8406, 8409, 8423, 8440, 8457, 8463, 8478 e 8482 antes das 100 fichas.
3. Ombro: covas no `golpe-b` pesado e no `queda-a`.
4. Tornozelo: quina do calcanhar com o pé esticado.
5. Canto entre barriga e coxa do pesado (é forma parada, então pede aviso à pessoa).
6. Testes por junta: `juntas.test.mjs` tem piso e defeito plantado, mas os pisos vigiam só piora, porque não há versão nova para calibrar entre antiga e nova; o teto de canto do joelho é 83 sem o ensaio.
7. Na versão final: `tres.mjs`, `fim.mjs`, `maos.mjs`, testes, 100 fichas 8400 a 8499, `antes-depois.mjs` e `andar.mjs`, abrindo todas as imagens.

O clipe de quatro apoios usa outro esqueleto (`palito-quatro-apoios`) e não se aplica ao corpo humanoide, então não entra na medida.
