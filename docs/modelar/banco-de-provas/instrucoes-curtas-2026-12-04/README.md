# Instruções curtas: a medida de partida

Banco de provas do plano [`2026-12-04-instrucoes-curtas.md`](../../planos/2026-12-04-instrucoes-curtas.md). A medida foi tirada em 2026-12-07 sobre a main `5ee4966b` por `node docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/medir.mjs`, que grava [`medida.json`](medida.json). As palavras são contadas pelo gate `npm run instrucoes:check` (sequências separadas por espaço, cabeçalho incluído), que dá de 1% a 4% acima do `wc -w` da tabela do plano, porque o `wc` não conta o travessão e a seta soltos; os tetos do gate usam a contagem dele.

## O tamanho de cada instrução

| Arquivo | Palavras | Bytes | Linhas |
| --- | --- | --- | --- |
| `.claude/skills/desenhar-prancha/SKILL.md` | 2.284 | 15.253 | 300 |
| `.claude/skills/contorno-da-imagem/SKILL.md` | 2.140 | 12.315 | 200 |
| `.claude/agents/modelador.md` | 1.755 | 10.693 | 206 |
| `.claude/agents/critico-visual.md` (fora do plano) | 1.628 | 9.435 | 177 |
| `.claude/skills/alinhar-modelagem/SKILL.md` | 1.590 | 10.007 | 171 |
| `.claude/skills/laco-de-modelagem/SKILL.md` | 1.526 | 9.293 | 147 |
| `.claude/skills/prancha-dos-contornos/SKILL.md` | 1.437 | 8.501 | 135 |
| `.claude/agents/desenhista-de-prancha.md` | 1.299 | 7.318 | 111 |
| `.claude/skills/auditar-peca/SKILL.md` | 1.229 | 8.703 | 192 |
| `.claude/skills/criar-peca/SKILL.md` | 1.042 | 7.833 | 147 |
| `.claude/skills/auditar-montagem/SKILL.md` | 960 | 7.298 | 148 |
| `.claude/skills/esbocar-opcoes/SKILL.md` | 700 | 4.213 | 74 |
| `.claude/REGRAS-DOS-AGENTES.md` | 698 | 3.911 | 33 |
| `.claude/skills/absorver-ajuste-da-bancada/SKILL.md` | 627 | 3.706 | 80 |
| `.claude/agents/desenhador-de-contorno.md` | 563 | 3.273 | 56 |
| `.claude/agents/revisor-adversarial.md` | 460 | 3.020 | 38 |
| `.claude/agents/implementador.md` | 385 | 2.510 | 44 |

Os dezesseis arquivos do escopo somam 18.695 palavras e catorze passam de 500. Os onze arquivos de apoio de hoje (cinco do laço e seis de `criar-peca/references/`) estão com as palavras em `medida.json`; três deles, `casos-do-modelador.md`, `eletronica.md` e `operacoes-procedurais.md`, são apontados pelo corpo sem a frase que diz quando abri-los, e ficam como pendência declarada no gate até a fatia 6, que é quando os arquivos que os apontam passam a este plano.

## O que cada roteiro lê ao começar

| Roteiro | Skill | Bytes | Orçamento |
| --- | --- | --- | --- |
| `mudar/plano` | nenhuma | 22.474 | 23.000 |
| `mudar/defeito` | nenhuma | 3.271 | 6.000 |
| `documentar` | nenhuma | 13.294 | 13.600 |
| `pesquisar` | nenhuma | 6.001 | 6.600 |
| `modelar/peca/familia` | `criar-peca` | 15.670 | 16.500 |
| `modelar/peca/nova` | `criar-peca` | 26.489 | 26.500 |
| `modelar/peca/corrigir` | `criar-peca` | 13.507 | 15.000 |
| `modelar/opcoes` | `esbocar-opcoes` | 6.819 | 12.000 |
| `modelar/rodada` | `laco-de-modelagem` | 11.899 | 11.900 |
| `modelar/montar` | nenhuma | 12.781 | 12.800 |
| `modelar/auditar-peca` | `auditar-peca` | 23.168 | 24.000 |
| `modelar/auditar-montagem` | `auditar-montagem` | 26.999 | 27.000 |
| `modelar/exportar` | nenhuma | 5.269 | 5.300 |

Os números são os do `npm run comecar -- <roteiro>`, com a skill aplicada somada. Cinco skills do escopo não aparecem em roteiro nenhum: `desenhar-prancha`, `contorno-da-imagem`, `alinhar-modelagem`, `prancha-dos-contornos` e `absorver-ajuste-da-bancada`.

## A regra escrita e quebrada, com a posição dela no arquivo

Dos 161 registros de rodada em `procedural/pecas/**/rodadas/`, 151 trazem atrito, 698 ao todo. O filtro de `medir.mjs` separa os 21 que citam regra, instrução, skill ou esquecimento, e a triagem à mão deles, somada à busca de "Destino: instrução" nos `ATRITOS.md` do banco de provas, achou quatro casos em que o agente quebrou uma regra que estava escrita. A posição é a da linha da regra no arquivo no commit do registro.

| Caso | Commit | Regra quebrada | Arquivo | Linha | Posição |
| --- | --- | --- | --- | --- | --- |
| ombro do braço robótico, rodada 4, atrito 0: o modelador reescreveu o campo de técnica do `PLANO` | `3b0480c1` | "Você não edita o plano de modelagem para caber no que você conseguiu fazer." | `modelador.md` | 132 de 135 | 98% |
| roda do carrinho de mão, rodada 1, atrito 4: `confere` falso sem `observacao` | `3ccca8b0` | "quando não confere, `observacao` dizendo onde a entrega difere da promessa" | `modelador.md` | 177 de 184 | 96% |
| kukri, atrito 10 do `ATRITOS.md`: rodada entregue sem o bloco de registro | `9992c0d3` | "Termine a resposta com um único bloco cercado por ```json" | `modelador.md` | 168 de 191 | 88% |
| furgão, rodada 18, atrito 4: nome do modelo no commit | `0cc67691` | a mensagem de commit sem nome de modelo | só no pedido do despacho | nenhuma | fora de arquivo |

As três regras quebradas que estavam num arquivo de instrução estavam no último oitavo dele, todas no `modelador.md`. A quarta estava só no pedido, e o `REGRAS-DOS-AGENTES.md`, que a escreveu depois, não existia no commit. Os outros dezessete atritos do filtro são falta de regra (a instrução não dizia, como o limite de 240 caracteres do crítico no avião), defeito de ferramenta ("ignora o liso da receita") ou ordem de quem conduz, e não entram na contagem.

## O gate

`npm run instrucoes:check` (`tools/mapa/instrucoes-curtas.mjs`) passa na árvore de hoje com os dezesseis arquivos no teto, nenhum mapa e onze apoios apontados, três deles pela pendência declarada. O teste `tools/mapa/instrucoes-curtas.test.mjs` planta os seis defeitos (a frase sem entrada, o trecho ausente, a proibição mandada para o apoio, a frase cortada sem decisão, o apoio sem apontamento ou apontado só por apoio ou sem a situação, e o corpo uma palavra acima do teto) e confere que cada um reprova. Os mapas de cada arquivo migrado entram em `mapas/`.

## A conferência dos passos e a tarefa de cada ensaio

`npm run medir:transcricao -- --passos=<mapa.json> <transcrição.jsonl>` confere a transcrição contra os sinais do mapa: o passo pulado ou fora de ordem, a proibição quebrada, o formato ausente e o apoio não lido quando a situação dele apareceu, e sai 1 em qualquer um deles. O teste em `tools/modelar/medir-transcricao.test.mjs` planta cada defeito e traz o caso de controle, a execução que quebra uma proibição, acusada pelo mapa que a tem e não acusada pelo mapa de que ela foi tirada. A tarefa do ensaio de cada arquivo, começando pelo piloto `desenhar-prancha`, está em [`ENSAIOS.md`](ENSAIOS.md).
