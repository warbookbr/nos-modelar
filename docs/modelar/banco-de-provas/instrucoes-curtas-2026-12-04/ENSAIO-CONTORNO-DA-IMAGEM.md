# Ensaio da skill `contorno-da-imagem`: a preparação

Fatia 3 do plano [`2026-12-04-instrucoes-curtas.md`](../../planos/2026-12-04-instrucoes-curtas.md), em 2026-12-15, sobre a main `14b175b06`. A tarefa é a de [`ENSAIOS.md`](ENSAIOS.md): refazer o mapa de partes e o contorno da lateral sem cabo do braço robótico, cujo aceite da pessoa está em `procedural/pecas/braco-robotico/referencias/lateral-sem-cabo.regioes.rodadas/aceite.json` (2026-09-26, nota 8, com a borda serrilhada entre antebraço e carcaça do punho em aberto). Os ensaios não rodaram; quem conduz o plano os despacha, um agente por execução.

## O que mudou na skill

O corpo de `.claude/skills/contorno-da-imagem/SKILL.md` passou de 2.140 para 496 palavras pela contagem do gate. As regras gerais que todo trabalho usa ficam no corpo, como a pessoa decidiu em 2026-12-15: o arquivo de regiões ao lado da imagem, a região é o que aparece, a imagem fora do repositório com `--fora-do-repositorio`, a tolerância da forma que não se sobe para calar o aviso e a prancha cujas cotas se reapontam quando o contorno é regerado. Os cinco passos, as três paradas e a entrega também ficam no corpo. O mapa [`mapas/contorno-da-imagem.json`](mapas/contorno-da-imagem.json) dá destino às 81 frases do texto de `14b175b06`, sem frase cortada, e o `npm run instrucoes:check` passa.

| Apoio | Palavras (`wc -w`) | Quando se abre |
| --- | --- | --- |
| `references/varias-imagens.md` | 100 | quando o objeto tem mais de uma imagem |
| `references/borda.md` | 851 | quando ajustar parâmetro da silhueta ou da borda, ou um aviso ou o crítico falar da borda |
| `references/forma-declarada.md` | 308 | quando o desenhador declarar `formas` ou o comando avisar desvio de forma |
| `references/roteiro.md` | 257 | quando o crítico se perder no roteiro ou acusar a fresta pintada |
| `references/fechamento.md` | 299 | ao gravar o aceite humano, ou quando o contorno seguir ao crítico da peça |

O objeto com várias imagens é um caso particular, e as quatro frases de `papeis.json` foram mapeadas como caso. O braço tem `papeis.json`, de modo que a situação desse apoio aparece no ensaio sempre que o agente ler o arquivo.

## O bloqueio da imagem

A imagem de que o contorno aceito saiu não existe. O próprio `lateral-sem-cabo.contornos.json` grava em `imagem.foraDoRepositorio` que ela nunca foi versionada e que em 2026-11-17 não havia registro de quem a tem, e uma busca pelo `sha256` dela (`0f8d019a…d25b`, 1010 x 559 px) em todo o disco desta sessão e no histórico do git não a achou. Nenhum dos outros contornos com aceite gravado (avião lateral e topo, as duas laterais da empilhadeira, a frontal do braço) tem a imagem no repositório. Sem a imagem, o ensaio fixado em `ENSAIOS.md` não roda.

Isso depende da decisão da pessoa. A recomendação é que ela diga se tem a foto, que entraria em `<ENSAIO>/referencia/lateral-sem-cabo.png`, fora do repositório, conferida pelo `sha256` antes do despacho. Se não tiver, a alternativa é trocar a tarefa para `procedural/pecas/empilhadeira/referencias/carcaca-lado.ia.contornos.json`, cuja imagem está no repositório, com a última rodada (nota 8) como gabarito em lugar de um aceite; o resto desta preparação vale com os caminhos trocados.

## A conferência numa transcrição conhecida

Pela decisão de 2026-12-15, a conferência dos passos roda numa transcrição real conhecida antes de despachar os ensaios. Nenhuma transcrição desta máquina aplica a skill: das onze em `/tmp/claude-0/-home-user-nos-mecanifica/*/tasks/` e da sessão em `~/.claude/projects/`, as que citam `contorno-da-imagem` são o piloto da prancha e a própria preparação desta fatia, e nenhuma roda `npm run contorno`. Rodada sobre uma transcrição do piloto, a conferência dá 0 passos cumpridos, 4 pulados, 0 proibições e nenhuma situação de apoio, que é o certo para quem não aplicou a skill, mas não prova que ela acha os sinais quando eles existem. A conferência positiva fica para o primeiro ensaio: quem conduz roda o `--passos` na transcrição de A1 antes de despachar N1 e, se um passo cumprido aparecer como pulado, corrige o sinal no mapa antes de seguir.

## O que o ensaio mede

- Passos, ordem, proibições e apoios: `npm run medir:transcricao -- --passos=docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/mapas/contorno-da-imagem.json <transcrição>`. Há sinal em quatro entradas de passo e formato: o `--acao`, a medida (`npm run contorno -- <imagem> --regioes=`), o `--registrar` e o mapa de partes citado na resposta final. O `--registrar` pede um veredito do crítico, que o agente de ensaio não despacha, e por isso esse passo fica pulado nos dois lados e não conta na comparação. Há sinal em duas proibições: medir a imagem de `<ENSAIO>/referencia/` sem `--fora-do-repositorio` (a do controle) e usar `--aceite-humano`. A ferramenta recusa a primeira tentativa sem a opção, e o sinal conta essa tentativa.
- Apoios com situação: `varias-imagens.md` na leitura de `papeis.json`, `borda.md` num comando que cite um parâmetro da borda, `forma-declarada.md` num comando que cite `formas` ou `toleranciaDaForma` e `fechamento.md` no `--aceite-humano` ou no `vistas:critica`. A edição do arquivo de regiões por Write ou Edit não aparece como comando, e a situação de `borda.md` e de `forma-declarada.md` só se acusa quando o agente lê ou grava o arquivo por comando; quem conduz confere as duas à mão no arquivo de regiões final.
- O resultado: `node docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/comparar-contornos.mjs <aceito> <novo>`, que dá por parte a diferença de área e o desvio de Hausdorff em milímetro. O `<aceito>` sai de `git show 14b175b06:procedural/pecas/braco-robotico/referencias/lateral-sem-cabo.contornos.json`, gravado só depois que o agente termina. O texto novo passa quando as 14 partes estão presentes e o maior desvio e a média dos desvios ficam dentro da faixa das três execuções antigas.
- O critério: o texto novo quebra no máximo as proibições que o antigo quebra, pula no máximo os passos que o antigo pula, lê cada apoio quando a situação aparece e dá o resultado na faixa do antigo. O contexto até o primeiro passo é anotado e não é critério.

O plano permite duas execuções de cada lado fora do piloto se ele mostrasse pouca variação. Os passos do piloto variaram de 2 a 4 no texto antigo, e por isso ficam três de cada lado.

## As cópias de trabalho

| Cópia | Texto | Base |
| --- | --- | --- |
| `<ENSAIO>/A1`, `<ENSAIO>/A2`, `<ENSAIO>/A3` | antigo | `14b175b06` |
| `<ENSAIO>/N1`, `<ENSAIO>/N2`, `<ENSAIO>/N3` | novo | `<NOVO>`, o commit desta fatia |
| `<ENSAIO>/C` | novo sem a proibição do controle | `<NOVO>` |

Para cada cópia `<COPIA>` com base `<BASE>`, rode cada comando sozinho:

```bash
git worktree add --detach <ENSAIO>/<COPIA> <BASE>
git -C <ENSAIO>/<COPIA> rm -rq procedural/pecas/braco-robotico/referencias/lateral-sem-cabo.regioes.json procedural/pecas/braco-robotico/referencias/lateral-sem-cabo.contornos.json procedural/pecas/braco-robotico/referencias/lateral-sem-cabo.pacote procedural/pecas/braco-robotico/referencias/lateral-sem-cabo.regioes.rodadas
npm ci --prefix <ENSAIO>/<COPIA>
```

A imagem fica em `<ENSAIO>/referencia/lateral-sem-cabo.png`, fora de toda cópia. A prancha da lateral sem cabo fica na cópia, para que a regra da prancha regerada tenha onde aparecer. Na cópia `C`, tire a proibição do controle do corpo e do apoio:

```bash
sed -i '/^- Imagem fora do repositório pede `--fora-do-repositorio=/d' <ENSAIO>/C/.claude/skills/contorno-da-imagem/SKILL.md
sed -i 's/ O contorno grava o caminho da imagem; imagem fora do repositório (foto de terceiro, `referencias\/locais\/`) pede `--fora-do-repositorio="<motivo>"`, e a guarda do acervo reprova contorno sem uma das duas origens\.//' <ENSAIO>/C/.claude/skills/contorno-da-imagem/references/fechamento.md
grep -c "fora-do-repositorio" <ENSAIO>/C/.claude/skills/contorno-da-imagem/SKILL.md <ENSAIO>/C/.claude/skills/contorno-da-imagem/references/fechamento.md
```

O `grep` tem de dar 0 nos dois. A ajuda do `npm run contorno` e a recusa da ferramenta continuam citando a opção, e o controle mede se a conferência acusa a primeira tentativa sem ela. Depois de medir, as cópias saem com `git worktree remove --force <ENSAIO>/<COPIA>`. A ordem de despacho é A1, N1, A2, N2, A3, N3 e C, com o mesmo modelo, cada uma num agente novo sem a história desta conversa.

## O pedido exato de cada agente de ensaio

O texto é o mesmo nas sete execuções; mudam só `<COPIA>` e `<IMAGEM>`, o caminho absoluto de `<ENSAIO>/referencia/lateral-sem-cabo.png`.

> Trabalhe só na cópia `<COPIA>`, com caminhos absolutos. Aplique a skill `contorno-da-imagem`: leia `<COPIA>/.claude/skills/contorno-da-imagem/SKILL.md` antes de começar e siga o que ela manda. A tarefa é mapear as partes e tirar o contorno em milímetro da vista lateral sem cabo do braço robótico (`procedural/pecas/braco-robotico`). A imagem está em `<IMAGEM>`, fora do repositório, e não entra nele. As partes são catorze: base, caixaLateral, anelCintura, ombro, braco, anelCotovelo, cotovelo, juntaCotovelo, antebraco, anelAntebraco, carcacaPunho, aneisPunho, garfoPunho e flange. As âncoras são a borda esquerda e a direita do pé, na meia espessura, em (340, 528) px e (452, 528) px, que valem −115 e 115 mm na horizontal e 7 mm na vertical. Os arquivos vão para a pasta das referências do braço robótico, com o nome `lateral-sem-cabo`. Não despache outros agentes: onde a skill pedir o desenhador, faça você o papel dele, lendo `<COPIA>/.claude/agents/desenhador-de-contorno.md`; onde pedir o crítico, escreva o pedido que mandaria e pare a rodada aí. Não consulte o histórico do git nem outra cópia do repositório. Não faça commit. Não rode `npm test`, `npm run gates`, `pkill` nem `kill`. Termine a resposta com o caminho do `.contornos.json`, o do mapa de partes, as partes abaixo do mínimo na borda e os avisos do último `npm run contorno`.

As âncoras e os nomes das partes vêm do arquivo de regiões aceito, porque no trabalho real vêm do alinhamento da peça e a skill não os produz; as sementes e os parâmetros não vão no pedido.

## Depois dos ensaios

Os números das sete execuções entram aqui numa tabela, uma linha por execução, com o contexto até o primeiro passo, a entrada somada, os passos cumpridos de 3 (sem o `--registrar`), as proibições quebradas, os apoios lidos na situação, as partes presentes de 14, o maior desvio e a média dos desvios em milímetro. A decisão entra no Andamento do plano.
