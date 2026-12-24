# O que grava, e o que acontece fora do lugar

Todo comando citado numa ficha, num trabalho ou numa técnica está numa das duas tabelas, com as opções que as fichas usam. A opção `--ajuda` todo comando tem. Um teste as lê, `tools/cerebro/outra-copia.test.mjs`: ele falha quando aparece comando ou opção que não está aqui, e roda cada linha da primeira tabela numa peça que está noutro lugar.

A recusa e o aviso dizem o lugar da peça, o fato que falta e o comando que traz a ficha. Quatro casos trocam a recusa por aviso: a peça de antes do mapa, que já tem rodada e não tem o aceite do alinhamento; a de `partes/` que o `montagem.json` não cita; e, no registro da rodada, a receita que a pessoa aceitou sem rodada e a que ainda não foi julgada quando um ajuste da pessoa chega antes do veredito. A peça antiga sem nenhuma rodada se alinha antes da primeira, porque a rodada sem o aceite a poria em `situacao-irregular`; a mudança que a pessoa aceita sem crítico sai por `--sem-rodada`. Arquivo fora de `procedural/pecas/` não tem lugar, e nada se diz dele.

## Gravam na peça

| Comando | Opções | Onde serve | Fora dali | Por quê |
| --- | --- | --- | --- | --- |
| `npm run receita:esqueleto` | `--escala`, `--partes`, `--pecas` | `alinhar`, em peça que não existe | recusa | sobrescreveria a receita e o alinhamento |
| `npm run alinhamento --aceite` | `--delegacao` | `alinhar`, com tudo escrito | recusa | a pessoa só aceita o que está escrito, e uma vez; na peça de gerador, o aceite é o da forma |
| `npm run escolha --opcao` | `--por` | `escolher-forma` | recusa | não há esboço em aberto que receba a escolha |
| `npm run contorno --registrar` | `--regioes`, `--por`, `--aceite-humano` | `referencia` | recusa | o contorno julgado depois do aceite mudaria o alvo da peça |
| `npm run contorno:prancha --registrar` | `--por`, `--aceite-humano` | `referencia` | recusa | o mesmo, para a prancha |
| `npm run contorno --regioes` | `--saida`, `--fora-do-repositorio` | `referencia` | avisa | o contorno serve também para comparar uma foto nova; só o julgamento muda o alvo |
| `npm run contorno:prancha` | | `referencia` | avisa | a prancha se gera de novo sem se julgar |
| `node tools/modelar/rodada-de-modelagem.mjs --registrar` | `--modelador`, `--critico`, `--atrito` | `criticar` e `modelar-parte` | recusa | a rodada de receita já julgada contaria duas vezes |
| `node tools/modelar/rodada-de-modelagem.mjs --conferir` | | `criticar`, com a receita mudada só no texto | recusa | sem rodada julgada não há a que comparar |
| `node tools/modelar/rodada-de-modelagem.mjs --sem-rodada` | `--motivo` | `criticar` | avisa | a pessoa aceita a mudança a qualquer hora |
| `node tools/modelar/rodada-de-modelagem.mjs --limite` | `--por`, `--motivo` | `decidir` | avisa | a pessoa pode dar mais rodadas antes de o limite chegar |
| `node tools/modelar/rodada-de-modelagem.mjs --decisao-da-pessoa` | `--rodada`, `--efeito`, `--substituir` | `decidir`, e a peça pronta | avisa | um segundo pedido de mudança chega em qualquer lugar |
| `npm run absorver --guardar` | `--receita` | da `criticar` em diante | avisa | o ajuste que a pessoa mandou não pode se perder |
| `npm run absorver --gravar` | `--receita` | `absorver-ajuste` | recusa | não há ajuste à espera |
| `npm run etapas --fixar` | `--por`, `--aceite-humano` | `montar` e `decidir`, pelo lugar daquela peça | recusa | o encaixe de peça sem forma julgada seria refeito |
| `npm run etapas --reabrir` | `--por` | `montar` | avisa | a pessoa reabre um encaixe a qualquer hora |
| `npm run etapas --gravar` | `--auditar` | `montar`, com toda peça fixa | recusa | a auditoria que reprova não se dá por feita |
| `npm run exportar:destino` | | `exportar` e `fechada` | recusa | o arquivo registrado seria de forma não aceita |
| `npm run exportar:step`, `npm run exportar:obj`, `npm run exportar:gltf`, `npm run exportar:ficha` | | `exportar` e `fechada` | avisa | o arquivo avulso, para ver noutro programa, não registra nada |
| `npm run vistas:critica` | | `criticar` e `modelar-parte` | avisa | a pessoa pode pedir para ver uma peça pronta |
| `npm run folha:decisao` | `--referencia` | `decidir` | avisa | a folha serve para mostrar a peça de novo |

## Não gravam na peça

Leem, medem, desenham fora do repositório gravam o que não é de peça nenhuma ou refazem um arquivo gerado, como o `DOSSIE.md`. Servem em qualquer lugar.

| Comando | Opções |
| --- | --- |
| `npm run lugar` | `--nova`, `--familia`, `--papel`, `--parte`, `--trabalho`, `--json` |
| `npm run abrir` | |
| `npm run bancada` | `--analise`, `--vistas`, `--corte`, `--cores` |
| `npm run capacidade` | `--objeto` |
| `npm run contorno` | `--ampliar` |
| `npm run descrever` | |
| `npm run descrever:gesto` | `--receita` |
| `npm run absorver` | |
| `npm run dossie` | |
| `npm run esboco:nucleo` | `--so-montar`, `--vista`, `--referencia`, `--saida` |
| `npm run etapas` | `--olhar`, `--curso`, `--foco`, `--vistas` |
| `npm run familia` | `--perfil` |
| `npm run guarda:acervo` | |
| `npm run ondulacao` | |
| `npm run receita:mapa` | |
| `npm run variantes` | `--vista` |
| `npm run vista:rapida` | `--vista`, `--saida` |
| `npm run vistas:critica --antes-e-depois` | |
| `npm run vistas:fidelidade` | |
| `node tools/modelar/perguntas-do-alinhamento.mjs` | |
| `node tools/modelar/rodada-de-modelagem.mjs --acao` | |
| `npm run docs:citacoes:check`, `npm run docs:estrutura:check`, `npm run docs:links:check` | |
| `npm run gates` | `--completo` |
| `npm run mapa` | |
| `npm run pedido` | `--fatia` |
| `npm run planos:encerrar` | `--linha` |
| `npm run ramos:parados` | |
