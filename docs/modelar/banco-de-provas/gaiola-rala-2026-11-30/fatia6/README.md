# Fatia 6: o furgão com a junção dos filhos coplanares

Plano `docs/modelar/planos/2026-11-30-gaiola-rala-na-origem.md`. Ramo `worktree-agent-a432fc22ae67415ef`, feito em 2026-12-03 sobre o commit 179bbd8 (o ramo não o continha; `git merge claude/charming-pasteur-4hgj0c` o trouxe).

## O que mudou na receita

`juntar: true` em 28 dos 34 passos `subdivisao` de `procedural/pecas/furgao-realista/receita.js` (a chapa da carroceria, os plásticos, os vidros curvos, as luzes e os refletores). Os 6 restantes têm `niveis: 0` (os cristais planos das portas traseiras e as paredes e abas da carcaça dos faróis), e a opção os recusa, porque sem nível não há filho para juntar. O passo do vidro e o do refletor ganharam a chave de forma condicional (`niveis` maior que zero), de modo que nenhum passo carrega `juntar: false`. Nenhuma forma, material ou parâmetro mudou. A contagem de passos sai de `node` sobre `PASSOS` (34 subdivisões, 28 com `juntar`, 0 com nível maior que zero sem `juntar`, 6 com nível zero).

## 1. Triângulos

Medida por `etapa3/medir.mjs --lado=normal` (cantos menos dois por face, como as fatias anteriores), antes e depois da edição: **481.976 para 400.330** (-81.646), exatamente o número do protótipo. Faces 242.779 para 198.712, vértices 241.060 para 200.237, 0 recusas dos dois lados. A proteção de curva declarada, a fusão, o peso de osso e a tinta local não mudaram a contagem: nenhuma dessas proteções segurou grupo do furgão a mais do que o protótipo segurava.

Por parte (as 17 que mudaram; `conferencia.json`):

| parte | antes | depois | desvio máximo (mm) | tolerância | casca fechada |
| --- | ---: | ---: | ---: | ---: | --- |
| carroceria | 201.962 | 129.624 | 5,2e-7 | 0,2 | sim, sim |
| parachoqueDianteiro | 20.688 | 19.456 | 4,8e-13 | 0,5 | sim, sim |
| parachoqueTraseiro | 14.704 | 13.508 | 4,9e-13 | 0,5 | sim, sim |
| saiaPresaEsquerda | 9.992 | 9.172 | 3,2e-13 | 0,5 | sim, sim |
| saiaPresaDireita | 9.216 | 8.604 | 3,2e-13 | 0,5 | sim, sim |
| forroArcoDianteiroDireito | 4.552 | 3.966 | 4,6e-13 | 0,5 | sim, sim |
| forroArcoDianteiroEsquerdo | 4.552 | 3.966 | 4,6e-13 | 0,5 | sim, sim |
| forroArcoTraseiroDireito | 4.552 | 3.966 | 3,8e-13 | 0,5 | sim, sim |
| forroArcoTraseiroEsquerdo | 4.552 | 3.966 | 3,8e-13 | 0,5 | sim, sim |
| baseRetrovisorDireita | 1.320 | 504 | 3,7e-13 | 0,5 | sim, sim |
| baseRetrovisorEsquerda | 1.320 | 504 | 4,2e-13 | 0,5 | sim, sim |
| colunaJanelaDireita | 1.184 | 496 | 3,1e-13 | 0,5 | sim, sim |
| colunaJanelaEsquerda | 1.184 | 496 | 2,9e-13 | 0,5 | sim, sim |
| luzDeFreio | 824 | 780 | 6,4e-13 | 0,5 | sim, sim |
| saiaPortaCorrer | 464 | 436 | 1,7e-13 | 0,5 | sim, sim |
| saiaPortaCabineDireita | 256 | 244 | 2,8e-13 | 0,5 | sim, sim |
| saiaPortaCabineEsquerda | 256 | 244 | 2,8e-13 | 0,5 | sim, sim |

A carroceria responde por 72.338 dos 81.646 triângulos tirados (89%). As demais 110 partes têm contagem e posições iguais.

## 2. Conferência independente

`etapa3/conferir.mjs --original=antes.gz --nova=depois.gz` (usa `conferirReducao` e `triangular-certo.mjs`, sem importar nada da junção; 18 min 59 s). Desvio máximo do furgão 5,2e-7 mm, na carroceria; as outras 16 partes ficam em 1e-13 mm (ruído de ponto flutuante). Nenhuma parte acima de 0,01 mm, normal máxima 0 grau em todas, casca fechada nos dois lados, 0 arestas múltiplas, 0 triângulos invertidos. A triangulação do núcleo partiu certo em 234.835 faces e deixou 20 sem saída (as faces cruzadas já existentes, as mesmas de antes).

## 3. `descrever`

`npm run descrever -- furgao-realista` termina com código 0, sem recusa (0 órfãos), com os 2 avisos do núcleo de antes. Diferença da saída, depois de ignorar a coluna de faces por parte: só o total (faces 242.779 para 198.712, vértices 241.060 para 200.237) e a linha de densidade da carroceria (16 para 10 faces/dm², 60% para 55% de área plana). As 19 dobras e vincos não declarados, os contatos, os vãos, as molduras e a seção de referência são idênticos. `conferir-pontos.mjs`: 23 pontos, todos passam. `rodada-de-modelagem.mjs furgao-realista --acao`: "medição da receita atual (sha256:2a93769b): passou"; a receita mudou depois da rodada 25 (sha256:4de0cee8). `guarda:acervo` e `guarda:referencial` do furgão: ok. O aviso de 185 faces finas é o de antes (os cubos das rodas, com 20 cada, a carroceria com 17).

## 4. Tempo

| medida | antes | depois |
| --- | ---: | ---: |
| receita (`medir.mjs`, só a execução) | 41,0 s | 45,9 s |
| `descrever` inteiro | 3 min 04 s | 3 min 30 s |
| execução da receita mais as réguas (`reguas.mjs`) | 183 s | 258 s |

A junção custa uns 5 s na receita (a fatia 5 mediu 0,5 a 1,7 s por chapa do tamanho da carroceria). As réguas de dobra e ondulação leem a receita por prefixo de passos e leram a malha com os vértices tirados; a diferença de 75 s no `reguas.mjs` é a de duas execuções em sequência na mesma máquina com outros processos ao lado, e não foi repetida.

## 5. Folhas de luz rasante

`fatia6/folhas/`, feitas por `folhas.mjs` (original, nova e diferença x8, a 20 e 160 graus): carroceria de três quartos, de frente e de trás, para-choques dianteiro e traseiro, saias presas, forros dos arcos dianteiros, furgão inteiro, e `resumo.png` com quatro delas. Na carroceria a diferença x8 é preta em tudo, menos em listras cinzas finas nas nervuras do teto: a geometria é a mesma (5,2e-7 mm), e a listra é a sombra suave diferente, porque as normais de vértice vêm de uma malha com menos vértices ao redor das nervuras. Não há pixel magenta (nenhum lado cobre o que o outro não cobre). As folhas aguardam a pessoa.

## 6. Vista de curvatura e réguas da carroceria, com e sem a opção

`reguas.mjs` roda o furgão com a chave `juntar` tirada de todo passo e como está, e passa cada resultado às funções do `descrever` e da bancada (`reguas.json`).

| régua | com e sem |
| --- | --- |
| vincos (`vincosDaMalha`): nomes, segmentos e comprimento | iguais |
| ondulação (`ondulacaoDaReceita`): falhas, desvio p50, p95 e máximo por superfície | iguais |
| dobra (`dobraDaReceita`): dobras e aceitas por superfície | iguais |
| curvatura: lataria declarada, vincos citados, faixa (0,04 m) | iguais |
| curvatura: escala | 10,09 para 10,82 (1/m); **diferente** |
| curvatura: cor | até 0,096 de diferença em RGB nos 64.774 vértices de lataria comuns; **diferente** |

A vista de curvatura NÃO ficou igual na peça real, embora a fatia 5 tenha consertado os vincos citados. Duas causas, medidas por `curvatura-comum.mjs` (escala fixa nos dois lados, sem vincos, só a carroceria):

1. A escala é um percentil de |H| sobre os vértices da lataria, e a junção tira vértices de zona plana (a lataria cai de 100.943 para 64.774 vértices soldados), de modo que o percentil sobe (10,77 para 11,81 com a mesma conta). Isso não é erro da junção, e sim da definição da escala, mas a cor de toda a carroceria muda com ela.
2. A curvatura H em si difere em parte dos vértices comuns: dos 47.076 que têm valor nos dois lados, a mediana da diferença é 0, o p99 é 0,92 1/m e o máximo 12,8 1/m (119% da escala fixa); 749 vértices (1,6%) passam de 5% da escala (0,54 1/m). Nenhum vértice tem valor em um lado e não no outro. A causa provável é a triangulação do polígono juntado (leque no lugar da grade), que muda os pesos de cotangente do laplaciano nos vértices da borda do polígono; não investiguei além de medir, e esse é o defeito a relatar: a conferência da malha (1e-7 mm) não pega, porque a curvatura depende da triangulação e não só da superfície.

O que a pessoa vê na vista de curvatura da carroceria juntada é, portanto, ligeiramente mais saturado e com manchas nas bordas dos polígonos juntados. A decisão é dela: aceitar, fixar a escala pela malha de antes ou pedir que o núcleo triangule o polígono juntado de modo que a curvatura fique igual.

## 7. A vista de curvatura sobre a malha de antes da junção (decisão da pessoa, 2026-12-03)

A pessoa decidiu que a vista de curvatura calcula sobre a malha de antes da junção, refeita pelo registro, e a malha entregue não muda. O passo `subdivisao` passou a guardar em `chapas[].juncao.filhos` o `ids` e o `vs` de cada grupo que juntou (o registro de antes só tinha as contagens e os `tirados`, e sem o `vs` dos filhos a face de antes não se refaz). A função pura `malhaAntesDaJuncao` (`procedural/nucleo/subdivisao.js`) devolve `{ V, F }` com os filhos nos ids e `vs` de antes e os vértices tirados nas posições guardadas; só as `quebras` (marca de sombra) não voltam. `malhaDoNeutro` (`src/autoria/curvatura-da-lataria.js`), que a bancada e o trabalhador usam, a aplica quando a chapa tem `filhos`. O trabalhador recebia o neutro sem `chapas` (a embalagem de `empacotarNeutro` só levava `V` e `F`): os `tirados` também não chegavam a ele, e os vincos tirados da escala se perdiam na bancada; a embalagem passou a levar `chapas[].juncao`. As vistas do Blender (`vistas-de-superficie.mjs`) leem um segundo OBJ, `peca-antes-da-juncao.obj`, feito do neutro refeito, quando a receita tem junção (sem teste de ponta a ponta: o Blender não roda aqui). `curvatura-da-lataria` é a mesma função que o crítico usa pela bancada; `pente-de-curvatura` e `mapa-de-desvio` medem a malha entregue e ficaram como estão.

Medido no furgão com a opção ligada (`reguas.mjs`, 8 min 10 s; `curvatura-comum.mjs`, que agora executa a receita sem e com a chave e mede as duas): a escala é 10,0914 nos dois lados (antes 10,09 para 10,82), a cor difere 0 nos 241.060 vértices comuns (antes até 0,096), vinco, ondulação e dobra seguem iguais. Com escala fixa e só a carroceria, 76.231 vértices têm H nos dois lados e a diferença máxima é 0 (antes 12,8 1/m, com 749 vértices acima de 5% da escala); nenhum vértice tem valor em um lado só. Peso do registro no neutro do furgão: `filhos` com 15.004 grupos e 4,2 MB, `tirados` 2,5 MB, de 186 MB do texto do neutro (2,3% a mais). Com `curvatura-comum.mjs --entregue` o lado juntado é medido sem refazer, o defeito de antes.

## Tentativas

| # | o que | resultado |
| --- | --- | --- |
| 1 | `git merge claude/charming-pasteur-4hgj0c` (o ramo não continha 179bbd8) | feito, sem conflito |
| 2 | `medir.mjs --lado=normal --guardar` antes de editar | 481.976 triângulos, 41,0 s, 0 recusas |
| 3 | `juntar: true` nos passos com nível maior que zero (34 passos, 28 ligados, 6 sem nível) | aceito pelo núcleo, 0 recusas |
| 4 | `medir.mjs --lado=normal --guardar` depois | 400.330 triângulos, 45,9 s |
| 5 | `conferir.mjs` das 17 partes mudadas | 5,2e-7 mm no máximo, casca fechada; 18 min 59 s |
| 6 | `descrever`, `conferir-pontos`, `--acao`, `guarda:acervo`, `guarda:referencial` | todos ok |
| 7 | `reguas.mjs` | vinco, ondulação e dobra iguais; curvatura com escala e cor diferentes |
| 8 | `curvatura-comum.mjs` (escala fixa) | H difere em 1,6% dos vértices acima de 5% da escala |
| 9 | `folhas.mjs` e `resumo.mjs` | 8 folhas e o resumo |

## Arquivos

`antes.json` e `depois.json` (a saída de `medir.mjs`), `conferencia.json`, `reguas.json`, `curvatura-comum.json`, `reguas.mjs`, `curvatura-comum.mjs`, `folhas.mjs`, `resumo.mjs`, `folhas/`. `curvatura-comum.mjs` já não lê as malhas guardadas: executa a receita sem e com a chave. As malhas guardadas (`antes.gz`, `depois.gz`) ficaram fora do repositório; `node ../etapa3/medir.mjs --lado=normal --guardar=<arquivo>` as refaz (as de antes, com a chave `juntar` retirada da receita).
