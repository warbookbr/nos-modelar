# Prova das skills `alinhar-modelagem` e `laco-de-modelagem`: a preparação

Fatia 4 do plano [`2026-12-04-instrucoes-curtas.md`](../../planos/2026-12-04-instrucoes-curtas.md), em 2026-12-15, sobre a main `e914c4760`. Pelo plano, estas duas skills não têm ensaio pareado: a prova é a primeira rodada real de um plano de modelagem ativo depois da troca, hoje o do robô humanoide ([`2026-11-14-modelagem-de-robo.md`](../../planos/congelados/2026-11-14-modelagem-de-robo.md)).

## O que mudou

O corpo de `.claude/skills/alinhar-modelagem/SKILL.md` passou de 1.590 para 498 palavras pela contagem do gate, e o de `.claude/skills/laco-de-modelagem/SKILL.md` de 1.526 para 500. As regras gerais, os passos, a ordem, as proibições, o formato e as paradas ficam no corpo; o exemplo, a tabela, a história e o porquê vão para os apoios. Os dois corpos ganharam a proibição do atrito de 2026-12-06: não tratar como linha de base um veredito que reprova. Os mapas [`mapas/alinhar-modelagem.json`](mapas/alinhar-modelagem.json) (57 frases) e [`mapas/laco-de-modelagem.json`](mapas/laco-de-modelagem.json) (66 frases) dão destino a toda frase do texto de `e914c4760`, sem frase cortada, e o `npm run instrucoes:check` passa.

| Apoio | Quando se abre | Sinal da situação no medidor |
| --- | --- | --- |
| `alinhar-modelagem/references/imagem-e-escala.md` | ao abrir a primeira imagem de referência | leitura de `referencias/…png/jpg/webp` |
| `alinhar-modelagem/references/pasta-e-plano.md` | depois do `receita:esqueleto` | comando `receita:esqueleto` |
| `alinhar-modelagem/references/familia-e-lataria.md` | ao rodar `perguntas-do-alinhamento` | comando `perguntas-do-alinhamento` |
| `alinhar-modelagem/references/sem-pessoa.md` | ao escrever o `ALINHAMENTO.md` | escrita em `ALINHAMENTO.md` |
| `laco-de-modelagem/references/despacho.md` | ao despachar o modelador ou o crítico | comando `vistas:critica` |
| `laco-de-modelagem/references/registro.md` | ao `--registrar` | comando `rodada-de-modelagem.mjs … --registrar` |
| `laco-de-modelagem/references/limite.md` | ao gravar `limite.json` ou `--decisao-da-pessoa` | escrita em `limite.json` |
| `laco-de-modelagem/parte-por-parte.md` (já existia) | mais de uma parte, antes da primeira etapa | comando `npm run etapas` |
| `laco-de-modelagem/refino.md` (já existia) | quando a ação pedir refino | comando com `--refino` ou `refinador` |

Os cinco apoios do laço que já estavam na raiz da pasta continuam lá, porque os roteiros de `docs/modelar/roteiros/roteiros.json` os leem por esse caminho. `processo-leve.md`, `pacote-e-referencia.md` e `registro-a-mao.md` não têm situação que o medidor veja num comando, e quem conduz os confere à mão.

## Como a rodada será medida

Quem conduz a rodada do robô grava a transcrição da própria sessão (a de quem conduz, em `~/.claude/projects/<projeto>/<sessão>.jsonl`) e roda:

```bash
npm run medir:transcricao -- --passos=docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/mapas/laco-de-modelagem.json <transcrição>
npm run medir:transcricao -- --passos=docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/mapas/alinhar-modelagem.json <transcrição>
```

O segundo só vale se a rodada tiver alinhamento novo. No laço, os passos com sinal são o `--acao`, o `vistas:critica` e o `--registrar`, nessa ordem; as proibições com sinal são o `--decisao-da-pessoa`, que acusa toda gravação e por isso pede a conferência de que a pessoa pediu, com as palavras dela. No alinhamento, os passos são o `receita:esqueleto`, o `perguntas-do-alinhamento` e o `guarda:acervo`, e a proibição é a seção `## Aceite` escrita no `ALINHAMENTO.md`.

Além do medidor, contam os sinais que o plano dá para o laço: o registro aceito de primeira pelo `--registrar`, o `pedido.md` mandado ao crítico sem reescrita, o crítico despachado sem a história da construção e os atritos de conduta da rodada, lidos no registro gravado em `rodadas/`.

## A conferência do medidor antes

Nenhuma transcrição desta máquina conduz o laço ou o alinhamento. Das vinte em `/tmp/claude-0/-home-user-nos-mecanifica/*/tasks/*.output` e `~/.claude/projects/`, procuradas com `grep` por `rodada-de-modelagem.mjs`, `receita:esqueleto` e `perguntas-do-alinhamento`, a única que casa é a desta preparação. Sobre a transcrição do ensaio N3 da prancha (`agent-a1420d9bd0988ca86.jsonl`), a conferência dá 0 passos cumpridos, 3 pulados e 0 proibições nos dois mapas, que é o certo para quem não aplicou as skills. A primeira versão do mapa do alinhamento acusou ali as situações de `sem-pessoa.md` e de `imagem-e-escala.md`, porque o sinal casava qualquer menção a `ALINHAMENTO.md` e qualquer imagem; os dois sinais foram estreitados para o caminho escrito e para imagens de `referencias/`.

A conferência positiva foi feita numa transcrição sintética com a sequência do laço (ler `despacho.md`, `--acao`, `vistas:critica`, ler `registro.md`, `--registrar` e um `--decisao-da-pessoa`): 3 passos cumpridos, 0 pulados, a proibição do `--decisao-da-pessoa` acusada e os dois apoios lidos na situação. Antes de valer a rodada como prova, quem conduz roda o `--passos` na transcrição dela e, se um passo cumprido aparecer como pulado, corrige o sinal no mapa antes de contar o resultado.

## A conferência com o plano do robô

A Coordenação do plano manda conferir que nenhuma rodada que lê estes arquivos está aberta antes da junção. Conferido em 2026-12-15 sobre `e914c4760`: `procedural/pecas/robo-humanoide/` não tem pasta `rodadas/` em nenhuma parte, e `procedural/pecas/esqueleto-humanoide/rodadas/` tem só o `sem-rodada.json` de 2026-11-29 (`31ecc3540`). O último commit do robô é `e9398d6f9`, de 2026-11-29, não há ramo nem cópia de trabalho do robô nesta máquina, e o Andamento do plano do robô não registra rodada em curso. Nenhuma rodada do robô está aberta. O plano dos polígonos na origem não está entre os planos ativos de hoje.

## A base de comparação

O plano compara a rodada real com as rodadas do mesmo objeto feitas com o texto de antes, e o robô não tem rodada gravada. Decidido pela pessoa em 2026-12-15, pela recomendação: a base são as rodadas mais recentes feitas com o texto antigo, as das peças do jogo de 2026-12-10, medidas pelos mesmos sinais, sem rodar uma rodada do robô com o texto antigo só para ter base, e a fatia 5 segue enquanto a rodada real não acontece: "pode" (por: brigsd). Quem conduz a rodada real roda o `--passos` dos dois mapas também nas transcrições de quem conduziu as rodadas do jogo de 2026-12-10, quando existirem, e compara pelo registro gravado em `rodadas/` dessas peças (`jogo-casa`, `jogo-gondola`, `jogo-caixa-registradora` e `jogo-carrinho`) quando a transcrição não existir.
