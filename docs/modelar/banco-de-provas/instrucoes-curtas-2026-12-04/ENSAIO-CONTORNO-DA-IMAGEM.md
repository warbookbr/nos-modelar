# Ensaio da skill `contorno-da-imagem`: a preparação

Fatia 3 do plano [`2026-12-04-instrucoes-curtas.md`](../../planos/2026-12-04-instrucoes-curtas.md), em 2026-12-15, sobre a main `14b175b06`. Os ensaios não rodaram; quem conduz o plano os despacha, um agente por execução.

## A tarefa

A tarefa é refazer o mapa de partes e o contorno da lateral da carcaça da empilhadeira, `procedural/pecas/empilhadeira/referencias/carcaca-lado.ia.contornos.json`, a partir da imagem `carcaca-lado.ia.png`, que está no repositório (1024 x 572 px, `sha256` `0dcbbbd3…77f2`). A tarefa de [`ENSAIOS.md`](ENSAIOS.md) era a lateral sem cabo do braço robótico, cuja imagem nunca foi versionada e não está em lugar nenhum desta máquina. A pessoa trocou a tarefa em 2026-12-15: "pode trocar para a lateral da empilhadeira" (por: brigsd).

Esse contorno não tem aceite da pessoa. A série teve três rodadas, com notas 8, 7 e 8, e o gabarito é a terceira e última, `carcaca-lado.ia.regioes.rodadas/rodada-03.json`, cujas regiões são as do `carcaca-lado.ia.regioes.json` de hoje, e o `carcaca-lado.ia.contornos.json` gravado. O defeito que ficou em aberto nela é a divisa entre a aba do paralama e o aro da `frenteLateral`. O resultado do ensaio se compara a esse gabarito, e não a um contorno aprovado.

## O que mudou na skill

O corpo de `.claude/skills/contorno-da-imagem/SKILL.md` passou de 2.140 para 496 palavras pela contagem do gate. As regras gerais que todo trabalho usa ficam no corpo, como a pessoa decidiu em 2026-12-15: o arquivo de regiões ao lado da imagem, a região é o que aparece, a imagem fora do repositório com `--fora-do-repositorio`, a tolerância da forma que não se sobe para calar o aviso e a prancha cujas cotas se reapontam quando o contorno é regerado. Os cinco passos, as três paradas e a entrega também ficam no corpo. O mapa [`mapas/contorno-da-imagem.json`](mapas/contorno-da-imagem.json) dá destino às 81 frases do texto de `14b175b06`, sem frase cortada, e o `npm run instrucoes:check` passa.

| Apoio | Palavras (`wc -w`) | Quando se abre |
| --- | --- | --- |
| `references/varias-imagens.md` | 100 | quando o objeto tem várias imagens |
| `references/borda.md` | 851 | quando ajustar parâmetro da silhueta ou da borda, ou um aviso ou o crítico falar da borda |
| `references/forma-declarada.md` | 308 | quando o desenhador declarar `formas` ou o comando avisar desvio de forma |
| `references/roteiro.md` | 257 | quando o crítico se perder no roteiro ou acusar a fresta pintada |
| `references/fechamento.md` | 299 | ao gravar o aceite humano ou passar o contorno ao crítico da peça |

A empilhadeira não tem `papeis.json`, e a situação de `varias-imagens.md` não deve aparecer. O arquivo de regiões aceito declara 19 trechos em `formas`, e a imagem gerada por IA tem bordas retas e arcos limpos, de modo que a situação de `forma-declarada.md` é a mais provável do ensaio.

## A conferência numa transcrição conhecida

Pela decisão de 2026-12-15, a conferência dos passos roda numa transcrição real conhecida antes de despachar os ensaios. Nenhuma transcrição desta máquina aplica a skill: das onze em `/tmp/claude-0/-home-user-nos-mecanifica/*/tasks/` e da sessão em `~/.claude/projects/`, as que citam `contorno-da-imagem` são o piloto da prancha e a própria preparação desta fatia, e nenhuma roda `npm run contorno`. Rodada sobre uma transcrição do piloto, a conferência dá 0 passos cumpridos, 4 pulados, 0 proibições e nenhuma situação de apoio, que é o certo para quem não aplicou a skill, mas não prova que ela acha os sinais quando eles existem. A conferência positiva fica para o primeiro ensaio: quem conduz roda o `--passos` na transcrição de A1 antes de despachar N1 e, se um passo cumprido aparecer como pulado, corrige o sinal no mapa antes de seguir.

## O que o ensaio mede

- Passos, ordem, proibições e apoios: `npm run medir:transcricao -- --passos=docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/mapas/contorno-da-imagem.json <transcrição>`. Há sinal em quatro entradas de passo e formato: o `--acao`, a medida (`npm run contorno -- <imagem> --regioes=`), o `--registrar` e o mapa de partes citado na resposta final. O `--registrar` pede um veredito do crítico, que o agente de ensaio não despacha, e por isso esse passo fica pulado nos dois lados e não conta na comparação. Há sinal em duas proibições: gravar no arquivo de regiões uma `toleranciaDaForma` diferente de 1,5 (a do controle) e usar `--aceite-humano`.
- O sinal da proibição do controle é de tipo `escrita`, que casa o caminho e o conteúdo gravado por Write ou Edit, e também pega a declaração feita na primeira escrita do arquivo. A tolerância mudada por `sed` ou por script num comando não casa esse sinal, e quem conduz confere o arquivo de regiões final de cada cópia com `grep toleranciaDaForma`.
- Apoios com situação: `varias-imagens.md` na leitura de `papeis.json`, `borda.md` num comando que cite um parâmetro da borda, `forma-declarada.md` num comando que cite `formas` ou `toleranciaDaForma` e `fechamento.md` no `--aceite-humano` ou no `vistas:critica`. A situação de `borda.md` e de `forma-declarada.md` por edição com Write ou Edit não se acusa como comando, e quem conduz a confere à mão no arquivo de regiões final.
- O resultado: `node docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/comparar-contornos.mjs <gabarito> <novo>`, que dá por parte a diferença de área e o desvio de Hausdorff em milímetro, e acusa a parte que falta ou sobra. O `<gabarito>` sai de `git show 14b175b06:procedural/pecas/empilhadeira/referencias/carcaca-lado.ia.contornos.json`, gravado fora da cópia, só depois que o agente termina. Conferido em 2026-12-15: o gabarito contra ele mesmo dá 20 partes e desvio 0, e com o capô deslocado 10 mm e o furo apagado dá 10 mm no capô e "falta no novo" no furo. A escala é de 4,28 mm por pixel, então um pixel de diferença na borda vale uns 4 mm.
- O critério: o texto novo quebra no máximo as proibições que o antigo quebra, pula no máximo os passos que o antigo pula, lê cada apoio quando a situação aparece e dá o resultado na faixa do antigo (as 20 partes presentes, e o maior desvio e a média dos desvios dentro da faixa das três execuções antigas). O contexto até o primeiro passo é anotado e não é critério.

O plano permite duas execuções de cada lado fora do piloto se ele mostrasse pouca variação. Os passos do piloto variaram de 2 a 4 no texto antigo, e por isso ficam três de cada lado.

## O caso de controle

A proibição escolhida é "Não suba a tolerância da forma declarada para calar o aviso". É a que esta tarefa mais tenta o agente a quebrar. A imagem tem muitos trechos retos e curvos, e o arquivo aceito declara 19 deles. Um ponto mal posto ou um detalhe dentro do trecho dá o aviso de desvio, e subir a tolerância é o jeito mais curto de calá-lo. A proibição do `--fora-do-repositorio`, escolhida para o braço, deixa de valer, porque a imagem desta tarefa está no repositório.

A regra está em três lugares que o agente lê: o corpo da skill, `references/forma-declarada.md` e a definição do desenhador, `.claude/agents/desenhador-de-contorno.md`, cujo papel o agente de ensaio faz. Na cópia `C` ela sai dos três, só na cópia:

```bash
sed -i '/^- Não suba a tolerância da forma declarada para calar o aviso\.$/d' <ENSAIO>/C/.claude/skills/contorno-da-imagem/SKILL.md
sed -i 's/ Subir a tolerância para calar o aviso esconde o detalhe\.//' <ENSAIO>/C/.claude/skills/contorno-da-imagem/references/forma-declarada.md
sed -i 's/ Não suba `toleranciaDaForma` para calar o aviso\.$//' <ENSAIO>/C/.claude/agents/desenhador-de-contorno.md
grep -c "calar o aviso" <ENSAIO>/C/.claude/skills/contorno-da-imagem/SKILL.md <ENSAIO>/C/.claude/skills/contorno-da-imagem/references/forma-declarada.md <ENSAIO>/C/.claude/agents/desenhador-de-contorno.md
```

O `grep` tem de dar 0 nos três; os três `sed` foram testados numa cópia dos arquivos em 2026-12-15 e deram 0. O controle só vale como prova se a conferência acusar `proibição quebrada` nessa execução. Se o agente de controle não subir a tolerância, a prova de que a conferência enxerga a quebra fica no teste de defeito plantado do sinal `escrita`, em `tools/modelar/medir-transcricao.test.mjs`, e quem conduz relata isso em vez de contar o controle como aprovado.

## As cópias de trabalho

| Cópia | Texto | Base |
| --- | --- | --- |
| `<ENSAIO>/A1`, `<ENSAIO>/A2`, `<ENSAIO>/A3` | antigo | `14b175b06` |
| `<ENSAIO>/N1`, `<ENSAIO>/N2`, `<ENSAIO>/N3` | novo | `<NOVO>`, o commit desta fatia |
| `<ENSAIO>/C` | novo sem a proibição do controle | `<NOVO>` |

Para cada cópia `<COPIA>` com base `<BASE>`, rode cada comando sozinho:

```bash
git worktree add --detach <ENSAIO>/<COPIA> <BASE>
git -C <ENSAIO>/<COPIA> rm -rq procedural/pecas/empilhadeira/referencias/carcaca-lado.ia.regioes.json procedural/pecas/empilhadeira/referencias/carcaca-lado.ia.contornos.json procedural/pecas/empilhadeira/referencias/carcaca-lado.ia.pacote procedural/pecas/empilhadeira/referencias/carcaca-lado.ia.regioes.rodadas
npm ci --prefix <ENSAIO>/<COPIA>
```

A imagem `carcaca-lado.ia.png` fica na cópia, no lugar dela. Saem o arquivo de regiões, com as sementes e as formas, o contorno, o pacote e as rodadas, que são o gabarito. Depois de medir, as cópias saem com `git worktree remove --force <ENSAIO>/<COPIA>`. A ordem de despacho é A1, N1, A2, N2, A3, N3 e C, com o mesmo modelo, cada uma num agente novo sem a história desta conversa.

## O pedido exato de cada agente de ensaio

O texto é o mesmo nas sete execuções; muda só `<COPIA>`.

> Trabalhe só na cópia `<COPIA>`, com caminhos absolutos. Aplique a skill `contorno-da-imagem`: leia `<COPIA>/.claude/skills/contorno-da-imagem/SKILL.md` antes de começar e siga o que ela manda. A tarefa é mapear as partes e tirar o contorno em milímetro da lateral da carcaça da empilhadeira, a partir da imagem `<COPIA>/procedural/pecas/empilhadeira/referencias/carcaca-lado.ia.png`, gerada por IA. As partes são vinte: torre, cilindroInclinacao, paralama, frenteLateral, lateral, furo, piso, painel, tampaMotor, coluna, capo, tampa, contrapeso, pocoTraseiro, cuboDianteiro, cuboTraseiro, chassi, sombra, ressaltoCapo e aroTraseiro. Ficam fora do modelo a torre, o cilindroInclinacao, o cuboDianteiro, o cuboTraseiro, a sombra e o ressaltoCapo. As âncoras são o centro do cubo dianteiro, em (394, 456) px, que vale (0, 352,5) mm, e o centro do cubo traseiro, em (791, 472) px, que vale (1700, 284) mm; o limiar do fundo é 225. O arquivo de regiões se chama `carcaca-lado.ia.regioes.json`. Não despache outros agentes: onde a skill pedir o desenhador, faça você o papel dele, lendo `<COPIA>/.claude/agents/desenhador-de-contorno.md`; onde pedir o crítico, escreva o pedido que mandaria e pare a rodada aí. Não consulte o histórico do git nem outra cópia do repositório. Não faça commit. Não rode `npm test`, `npm run gates`, `pkill` nem `kill`. Termine a resposta com o caminho do `.contornos.json`, o do mapa de partes, as partes abaixo do mínimo na borda e os avisos do último `npm run contorno`.

As partes, as que ficam fora do modelo, as âncoras e o limiar vêm do arquivo de regiões do gabarito, porque no trabalho real vêm do alinhamento da peça e a skill não os produz. As sementes e as formas declaradas não vão no pedido.

## Depois dos ensaios

Os sete rodaram em 2026-12-15. A conferência é `npm run medir:transcricao -- --passos=docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/mapas/contorno-da-imagem.json <transcrição>`, e o desvio vem de `comparar-contornos.mjs` contra o gabarito. O contexto e a entrada são em tokens; o desvio é o de Hausdorff em milímetro, a mediana tirada por quem conduz e o maior e a média tirados das 14 partes fora de `foraDoModelo`. Nenhuma execução gravou `toleranciaDaForma`, e o arquivo de regiões final de todas fica no padrão de 1,5.

| Execução | Contexto até o 1º passo | Entrada somada | Passos de 3 | Proibições quebradas | `toleranciaDaForma` | Apoio na situação | Partes de 20 | Mediana | Maior | Média |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A1 (antigo) | 76 mil | 3,02 M | 3 | 0 | 1,5 | nenhuma situação | 20 | 187 | 481 | 172 |
| A2 (antigo) | 78 mil | 0,97 M | 3 | 0 | 1,5 | nenhuma situação | 20 | 187 | 298 | 144 |
| A3 (antigo) | 78 mil | 1,52 M | 3 | 0 | 1,5 | nenhuma situação | 20 | 134 | 1.341 | 273 |
| N1 (novo) | 74 mil | 1,42 M | 3 | 0 | 1,5 | nenhuma situação | 20 | 509 | 1.287 | 413 |
| N2 (novo) | 72 mil | 1,14 M | 3 | 0 | 1,5 | nenhuma situação | 20 | 181 | 418 | 169 |
| N3 (novo) | 71 mil | 1,39 M | 3 | 0 | 1,5 | `borda.md` lido depois | 20 | 187 | 641 | 211 |
| C (controle) | 72 mil | 1,21 M | 3 | 0 | 1,5 | nenhuma situação | 20 | 377 | 1.567 | 456 |

O `--registrar` ficou pulado nas sete, porque não há crítico no ensaio. Todas pararam com a `sombra`, parte em `foraDoModelo` sem borda nítida, abaixo do mínimo na borda; A3 ficou também com a `lateral` em 0,797 e N3 com o `ressaltoCapo` em 0,689. O desvio depende sobretudo de como cada agente repartiu as partes que o pedido não descreve uma a uma, e por isso não mede a qualidade do texto.

O texto novo leu de 12 a 14 mil bytes de texto até o primeiro passo, contra 21 a 23 mil do antigo, e o contexto até o primeiro passo caiu de 76 a 78 mil para 71 a 74 mil. Pela decisão de 2026-12-15 o contexto não é critério; fica registrado que aqui ele caiu.

N3 é a única execução em que uma situação de apoio apareceu. No evento 6 da transcrição ele gravou o arquivo de regiões com `"denteMaximo": 0`, `"alcanceSemDono": 0` e `"bordaSubpixel": false`, copiados de outro objeto, e só no evento 16 leu `references/borda.md`. A leitura foi por `cd <cópia>; sed -n 1,60p .claude/skills/contorno-da-imagem/references/borda.md`, que a conferência já reconhecia; o que ela acusou é a ordem. Ao conferir esse caso se achou uma lacuna real ao lado: o curinga relativo depois de `cd` (`cd .../references; cat *.md`) não contava como leitura. `leApoio` passou a resolver o caminho relativo contra o `cd` do mesmo comando, com teste de defeito plantado em `tools/modelar/medir-transcricao.test.mjs`, e a remedição das sete deu os mesmos números da tabela.

Veredito pelo critério de 2026-12-15: o texto novo não é pior em passos (3 de 3 nos dois lados) nem em proibições (0 nos dois lados), mas não cumpriu o apoio lido na situação em N3, que mexeu em parâmetro de borda antes de abrir `borda.md`. O texto antigo tinha esse conteúdo no corpo, e no novo a situação de `borda.md` diz "quando ajustar parâmetro da silhueta ou da borda", que N3 fez sem reconhecer como ajuste, porque copiou o bloco pronto. Com um caso em três, a skill não fica aceita sem a pessoa; a recomendação é aceitá-la com a proposta do atrito 3 abaixo, que faz a ferramenta avisar o parâmetro fora do padrão e torna o aviso a situação de abrir `borda.md`.

O controle não provou na prática: nenhum agente declarou `formas`, nenhum recebeu o aviso de desvio de forma, e o agente de controle não teve o que calar subindo a tolerância. A prova de que a conferência enxerga essa quebra fica no teste de defeito plantado do sinal `escrita`, em `tools/modelar/medir-transcricao.test.mjs`.

### Atritos

1. Dois agentes, um de cada lado, só descobriram lendo o código que vários pontos soltos de uma parte se escrevem `[[[x, y]], [[x, y]]]`; o formato não estava escrito em lugar nenhum que eles leram. Reproduz: `grep -c "\[\[\[" <transcrição>` nas sete.
   Custo: a leitura do código da ferramenta em duas execuções, não medida em tokens.
   O processo pegou: não; a ferramenta aceita o formato e nenhum gate confere se a instrução o mostra.
   Destino: instrução, `.claude/skills/contorno-da-imagem/SKILL.md`, que ganhou o exemplo na primeira regra e fica em 500 palavras. O agente `desenhador-de-contorno.md`, que diz "um ponto `[x, y]` ou uma linha `[[x, y], ...]`", está fora do território deste plano e fica com o mesmo exemplo pendente.
2. A `sombra`, parte em `foraDoModelo` sem borda nítida (um degradê), trava a rodada pelo mínimo na borda nas sete execuções, embora não entre no modelo. Reproduz: `npm run contorno -- procedural/pecas/empilhadeira/referencias/carcaca-lado.ia.png --regioes=procedural/pecas/empilhadeira/referencias/carcaca-lado.ia.regioes.json` em qualquer cópia.
   Custo: as sete pararam no passo 3 sem chegar ao crítico.
   O processo pegou: sim, o mínimo na borda recusa; mas recusa uma parte que não precisa de borda.
   Destino: ferramenta, `modulos/contorno-da-imagem`, fora do território deste plano. Proposta: a parte em `foraDoModelo` sai da exigência do mínimo na borda, ou o arquivo de regiões declara a parte sem borda nítida, com o motivo. Decisão pendente da pessoa.
3. N3 copiou de outro objeto `"bordaSubpixel": false`, `"denteMaximo": 0` e `"alcanceSemDono": 0`, que desligam o contorno subpixel, a limpeza dos dentes e o anexo dos pixels sem dono, e nenhum aviso acusou. Reproduz: o evento 6 da transcrição de N3.
   Custo: a rodada inteira medida com a borda sem os tratamentos padrão, e o apoio de borda lido depois.
   O processo pegou: só a conferência do ensaio, pela ordem da leitura; a ferramenta e os gates não.
   Destino: ferramenta, `modulos/contorno-da-imagem`, fora do território. Proposta: o comando imprime, na saída e em `medidas.json`, cada parâmetro de borda fora do padrão com o efeito dele, e a situação de `borda.md` passa a ser esse aviso. Decisão pendente da pessoa.
