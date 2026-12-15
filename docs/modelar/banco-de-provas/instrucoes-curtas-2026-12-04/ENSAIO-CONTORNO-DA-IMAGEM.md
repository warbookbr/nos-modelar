# Ensaio da skill `contorno-da-imagem`: a preparação

Fatia 3 do plano [`2026-12-04-instrucoes-curtas.md`](../../planos/2026-12-04-instrucoes-curtas.md), em 2026-12-15, sobre a main `14b175b06`. Os ensaios não rodaram; quem conduz o plano os despacha, um agente por execução.

## A tarefa

A tarefa é refazer o mapa de partes e o contorno da lateral da carcaça da empilhadeira, `procedural/pecas/empilhadeira/referencias/carcaca-lado.ia.contornos.json`, a partir da imagem `carcaca-lado.ia.png`, que está no repositório (1024 x 572 px, `sha256` `0dcbbbd3…77f2`). A tarefa de [`ENSAIOS.md`](ENSAIOS.md) era a lateral sem cabo do braço robótico, cuja imagem nunca foi versionada e não está em lugar nenhum desta máquina. A pessoa trocou a tarefa em 2026-12-15: "pode trocar para a lateral da empilhadeira" (por: brigsd).

Esse contorno não tem aceite da pessoa. A série teve três rodadas, com notas 8, 7 e 8, e o gabarito é a terceira e última, `carcaca-lado.ia.regioes.rodadas/rodada-03.json`, cujas regiões são as do `carcaca-lado.ia.regioes.json` de hoje, e o `carcaca-lado.ia.contornos.json` gravado. O defeito que ficou em aberto nela é a divisa entre a aba do paralama e o aro da `frenteLateral`. O resultado do ensaio se compara a esse gabarito, e não a um contorno aprovado.

## O que mudou na skill

O corpo de `.claude/skills/contorno-da-imagem/SKILL.md` passou de 2.140 para 496 palavras pela contagem do gate. As regras gerais que todo trabalho usa ficam no corpo, como a pessoa decidiu em 2026-12-15: o arquivo de regiões ao lado da imagem, a região é o que aparece, a imagem fora do repositório com `--fora-do-repositorio`, a tolerância da forma que não se sobe para calar o aviso e a prancha cujas cotas se reapontam quando o contorno é regerado. Os cinco passos, as três paradas e a entrega também ficam no corpo. O mapa [`mapas/contorno-da-imagem.json`](mapas/contorno-da-imagem.json) dá destino às 81 frases do texto de `14b175b06`, sem frase cortada, e o `npm run instrucoes:check` passa.

| Apoio | Palavras (`wc -w`) | Quando se abre |
| --- | --- | --- |
| `references/varias-imagens.md` | 100 | quando o objeto tem mais de uma imagem |
| `references/borda.md` | 851 | quando ajustar parâmetro da silhueta ou da borda, ou um aviso ou o crítico falar da borda |
| `references/forma-declarada.md` | 308 | quando o desenhador declarar `formas` ou o comando avisar desvio de forma |
| `references/roteiro.md` | 257 | quando o crítico se perder no roteiro ou acusar a fresta pintada |
| `references/fechamento.md` | 299 | ao gravar o aceite humano, ou quando o contorno seguir ao crítico da peça |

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

Os números das sete execuções entram aqui numa tabela, uma linha por execução, com o contexto até o primeiro passo, a entrada somada, os passos cumpridos de 3 (sem o `--registrar`), as proibições quebradas, a `toleranciaDaForma` do arquivo de regiões final, os apoios lidos na situação, as partes presentes de 20, o maior desvio e a média dos desvios em milímetro. A decisão entra no Andamento do plano.
