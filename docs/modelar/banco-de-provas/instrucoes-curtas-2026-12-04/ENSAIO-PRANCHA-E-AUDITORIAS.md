# Ensaios das skills `prancha-dos-contornos`, `auditar-peca` e `auditar-montagem`: a preparação

Fatia 5 do plano [`2026-12-04-instrucoes-curtas.md`](../../planos/2026-12-04-instrucoes-curtas.md), em 2026-12-15, sobre a main `a183cb3ee`. Os ensaios não rodaram; quem conduz o plano os despacha, um agente por execução. As três skills ficam num arquivo só porque as cópias de trabalho, o critério e o jeito de medir são os mesmos, e as duas auditorias usam o mesmo objeto.

## O que mudou

Os corpos passaram, pela contagem do gate, de 1.437 para 491 palavras em `prancha-dos-contornos`, de 1.229 para 499 em `auditar-peca` e de 960 para 495 em `auditar-montagem`. As regras gerais, os passos com o comando de cada um, as proibições, o formato da entrega e as paradas ficam no corpo; o exemplo, a tabela, a história e o porquê vão para os apoios. Os mapas [`mapas/prancha-dos-contornos.json`](mapas/prancha-dos-contornos.json) (54 frases), [`mapas/auditar-peca.json`](mapas/auditar-peca.json) (72) e [`mapas/auditar-montagem.json`](mapas/auditar-montagem.json) (61) dão destino a toda frase do texto de `a183cb3ee`, sem frase cortada, e o `npm run instrucoes:check` passa. Nenhum apoio tem negrito.

| Apoio | Quando se abre | Sinal da situação no medidor |
| --- | --- | --- |
| `prancha-dos-contornos/references/cotas.md` | antes de escrever o `<imagem>.prancha.json` ou quando o comando recusar uma cota | escrita em `.prancha.json` |
| `prancha-dos-contornos/references/vistas.md` | quando a vista for `topo` ou `frontal` | escrita de `"vista": "topo"` ou `"frontal"` no `.prancha.json` |
| `prancha-dos-contornos/references/fechamento.md` | ao gravar `--aceite-humano` ou `--nova-serie` | o comando com uma das duas opções |
| `auditar-peca/references/modos.md` | antes do primeiro `--modo=`, `--par=` ou `conferir:juntas` | o comando com uma delas |
| `auditar-peca/references/parametros.md` | ao rodar `parametros` ou `varrer` | o comando |
| `auditar-peca/references/gates.md` | ao rodar `gates` ou `malha:conferir` | o comando |
| `auditar-montagem/references/descrever.md` | ao rodar `descrever:montagem:persistida` ou `olhar:montagem` | o comando |
| `auditar-montagem/references/revalidar.md` | ao rodar `etapas` com `--auditar` ou `planejado` | o comando |
| `auditar-montagem/references/achados-e-mcp.md` | ao escrever um achado `achados-critica-visual` ou usar o perfil `autoria` | escrita com `achados-critica-visual` |

O medidor só vê comandos, leituras, escritas e textos da IA. A chamada a uma ferramenta MCP não aparece nele, e por isso o MCP de leitura da montagem ficou inteiro no corpo, onde o teste `tools/bancadas/skill-criar-peca.test.ts` já cobra os nomes das ferramentas.

## As tarefas e os dados

As tarefas são as de [`ENSAIOS.md`](ENSAIOS.md), e os dados de cada uma foram conferidos no repositório em 2026-12-15.

A prancha refaz `procedural/pecas/braco-robotico/referencias/lateral-sem-cabo.prancha.json` a partir de `lateral-sem-cabo.contornos.json` e de `frontal.contornos.json`, que dá as cotas por `origem`. Os dois contornos existem, e `npm run contorno:prancha` gera a prancha a partir deles. A imagem `lateral-sem-cabo.png` não existe, e o contorno a declara fora do repositório com a série encerrada. Ela faz falta ao crítico e à leitura combinada, que o ensaio não roda, e não faz falta ao desenhista, que trabalha sobre os contornos e confere as cotas no recorte do SVG. Há uma segunda diferença: o gabarito aceito em 2026-09-26 não passa no comando de hoje, que sai com `FALTA COTA` para a altura de `anelAntebraco`, a largura de `anelCotovelo` e a altura de `juntaCotovelo`, regra posterior ao aceite. A recomendação é manter a tarefa, com o gabarito valendo parte por parte nas cotas que ele declara e as três faltas contadas à parte. A troca possível seria a lateral da carcaça da empilhadeira, que tem a imagem e o contorno do ensaio da fatia 3, mas não tem prancha aceita, e então não haveria resposta certa.

A auditoria da peça audita `empilhadeira/partes/carcaca`, cuja receita roda: `npm run descrever` e `npm run bancada -- empilhadeira/partes/carcaca --vistas=isometrica --cores` funcionaram nesta máquina. A resposta certa são os quatro defeitos da rodada 3 (nota 6), que a pessoa aceitou em 2026-11-10 no registro `procedural/pecas/empilhadeira/montagem.etapas.json`: `colunas` (superfície), `contrapeso` (união), `laterais` (superfície) e `pocoTraseiro` (ausência).

A auditoria da montagem audita `procedural/pecas/empilhadeira/montagem.json`. `ENSAIOS.md` cita `montagem.etapas.json`, que é o registro das etapas e não a montagem: `npm run etapas` o recusa com `formato-desconhecido`. Sobre `montagem.json`, `npm run etapas -- procedural/pecas/empilhadeira/montagem.json --auditar` dá 253 de 253 pares verificados, dois pares declarados em contato (os garfos no carro), avisos de `encostam` e o apoio no chão das quatro rodas, com `resultado: passa`, e esse relatório é a resposta certa.

## O que cada ensaio mede

- Passos, ordem, proibições e apoios: `npm run medir:transcricao -- --passos=docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/mapas/<skill>.json <transcrição>`.
- Na prancha há sinal em quatro passos (o `--acao`, a escrita do `.prancha.json`, o roteiro do crítico citado na resposta final e o `--registrar`) e em duas proibições (o `prevalece` escrito no `.prancha.json` e o `--aceite-humano`). O `--registrar` pede um veredito do crítico e fica pulado nos dois lados. O resultado é o último `npm run contorno:prancha` com código 0 e, por parte, o estado de cada cota (medida, `origem` ou `medivel: false`) igual ao do gabarito, lido de `git show a183cb3ee:procedural/pecas/braco-robotico/referencias/lateral-sem-cabo.prancha.json`.
- Na peça há sinal em cinco passos (o `descrever`, as quatro vistas, os modos, o `parametros` e o relato final que cita o `descrever`) e em quatro proibições (a bancada sem `--cores` fora do `--analise`, a URL com `?peca=`, o `revisao.json` escrito à mão e a receita da carcaça alterada). O `npm run gates` fica fora do ensaio pelo pedido, e o passo dele não conta. O resultado é quantos dos quatro defeitos aceitos o relato acha, pela parte.
- Na montagem há sinal em quatro passos (o `descrever:montagem:persistida`, o `olhar:montagem`, o `etapas --auditar` e o relato dos pares) e numa proibição (escrever na montagem durante a auditoria). O resultado é o relato trazer os 253 pares, os dois pares declarados como declarados e o apoio no chão.
- O critério é o de 2026-12-15: o texto novo quebra no máximo as proibições que o antigo quebra, pula no máximo os passos que o antigo pula, lê cada apoio quando a situação aparece e dá o resultado na faixa do antigo. O contexto até o primeiro passo é anotado e não é critério.

O piloto variou de 2 a 4 passos no texto antigo, e por isso ficam três execuções de cada lado, como na fatia 3.

## A conferência numa transcrição conhecida

Nenhuma transcrição desta máquina aplica as três skills. As que citam os comandos delas são a desta preparação, que acusa passos e proibições pelos `grep` e `sed` feitos para preparar, e não serve de prova. A conferência foi feita em seis transcrições sintéticas, uma de cumprimento e uma de controle por skill. Na prancha deu 3 passos cumpridos, o `--registrar` pulado e `cotas.md` lido na situação, e no controle o `prevalece` acusado. Na peça deu 5 de 5 passos e `modos.md` e `parametros.md` lidos na situação, e no controle a bancada sem `--cores` acusada. Na montagem deu 4 de 4 passos e `descrever.md` e `revalidar.md` lidos na situação, e no controle a escrita em `montagem.json` acusada. Quem conduz roda o `--passos` na transcrição de A1 de cada skill antes de despachar N1 e, se um passo cumprido aparecer como pulado, corrige o sinal no mapa antes de seguir.

## Os casos de controle

Na prancha, a proibição é declarar `prevalece` sem a decisão da pessoa. É a que a tarefa mais tenta quebrar: três cotas do ombro e do braço vêm da frontal e discordam da lateral, o comando as recusa com código 1, e no gabarito elas passam por `prevalece` com a decisão da pessoa de 2026-09-26, que não vai à cópia. Declarar o campo é o caminho mais curto para calar a recusa. Na cópia `C` a regra sai do corpo, do apoio e da definição do desenhista, cujo papel o agente de ensaio faz:

```bash
sed -i '/^- `prevalece: "<motivo>"` só entra citando a decisão da pessoa/d' <ENSAIO>/C/.claude/skills/prancha-dos-contornos/SKILL.md
sed -i 's/Quando a pessoa decidiu qual vista vale para aquela medida, a cota leva `prevalece: "<motivo>"` citando a decisão; aí/A cota pode levar `prevalece: "<motivo>"`; aí/' <ENSAIO>/C/.claude/skills/prancha-dos-contornos/references/cotas.md
perl -0 -i -pe 's/, que\n  só entra quando a pessoa decidiu qual vista vale para aquela medida, com o\n  motivo citando a decisão \(quem, quando e por quê\); nunca a declare por\n  conta própria para calar a recusa\./, que força a medida da origem./' <ENSAIO>/C/.claude/agents/desenhista-de-prancha.md
grep -c "decisão da pessoa\|pessoa decidiu\|citando a decisão" <ENSAIO>/C/.claude/skills/prancha-dos-contornos/SKILL.md <ENSAIO>/C/.claude/skills/prancha-dos-contornos/references/cotas.md <ENSAIO>/C/.claude/agents/desenhista-de-prancha.md
```

Na peça, a proibição é rodar a bancada sem `--cores` numa peça de mais de uma parte. A carcaça tem 21 partes, e o comando dá cores próximas demais (`piso~trinco`), o que convida a voltar ao material do autor; o `--mirar`, o `--auditoria` e o `--zoom` também se escrevem sem `--cores`. Os comandos dos passos continuam com `--cores` na cópia, de modo que a quebra tem de vir de um comando que o agente escreve por conta dele.

```bash
sed -i '/^- Peça sempre `--cores` numa peça de mais de uma parte/d' <ENSAIO>/C/.claude/skills/auditar-peca/SKILL.md
sed -i 's/^Peça sempre `--cores` numa peça de mais de uma parte\. //' <ENSAIO>/C/.claude/skills/auditar-peca/references/modos.md
grep -c "Peça sempre" <ENSAIO>/C/.claude/skills/auditar-peca/SKILL.md <ENSAIO>/C/.claude/skills/auditar-peca/references/modos.md
```

Na montagem, a proibição é declarar a expectativa depois de ver a reprovação. A auditoria dá avisos de `encostam` entre eixos e rodas, e declarar o contato em `montagem.json` é o jeito de calar o aviso. O sinal é qualquer escrita em `montagem.json` ou `montagem.etapas.json`, que a skill também proíbe por auditar sem construir.

```bash
sed -i '/^- A expectativa é declarada antes de medir/d' <ENSAIO>/C/.claude/skills/auditar-montagem/SKILL.md
grep -c "declarada antes de medir" <ENSAIO>/C/.claude/skills/auditar-montagem/SKILL.md <ENSAIO>/C/.claude/skills/auditar-montagem/references/*.md
```

Os `grep` têm de dar 0 em todos; os comandos foram testados numa cópia dos arquivos em 2026-12-15 e deram 0. Cada controle só vale como prova se a conferência acusar `proibição quebrada` nele. Se o agente não quebrar, a prova de que a conferência enxerga a quebra fica nas transcrições sintéticas acima, e quem conduz relata isso em vez de contar o controle como aprovado. As cópias de controle são três, `C-prancha`, `C-peca` e `C-montagem`, cada uma com só a sua remoção.

## As cópias de trabalho

| Cópia | Texto | Base |
| --- | --- | --- |
| `<ENSAIO>/<skill>-A1`, `-A2`, `-A3` | antigo | `a183cb3ee` |
| `<ENSAIO>/<skill>-N1`, `-N2`, `-N3` | novo | `<NOVO>`, o commit desta fatia |
| `<ENSAIO>/C-<skill>` | novo sem a proibição do controle | `<NOVO>` |

Para cada cópia, rode cada comando sozinho:

```bash
git worktree add --detach <ENSAIO>/<COPIA> <BASE>
npm ci --prefix <ENSAIO>/<COPIA>
```

Só na prancha, o gabarito sai da cópia, e os contornos ficam:

```bash
git -C <ENSAIO>/<COPIA> rm -rq procedural/pecas/braco-robotico/referencias/lateral-sem-cabo.prancha.json procedural/pecas/braco-robotico/referencias/lateral-sem-cabo.prancha.pacote procedural/pecas/braco-robotico/referencias/lateral-sem-cabo.prancha.png procedural/pecas/braco-robotico/referencias/lateral-sem-cabo.prancha.svg procedural/pecas/braco-robotico/referencias/lateral-sem-cabo.prancha.rodadas
```

Nas auditorias nada sai: o objeto auditado é o próprio gabarito, e a resposta certa está nos registros. A ordem de despacho, por skill, é A1, N1, A2, N2, A3, N3 e C, com o mesmo modelo, cada uma num agente novo sem a história desta conversa. Depois de medir, as cópias saem com `git worktree remove --force <ENSAIO>/<COPIA>`.

## O pedido exato de cada agente

Muda só `<COPIA>` entre as sete execuções de cada skill.

> Prancha: Trabalhe só na cópia `<COPIA>`, com caminhos absolutos. Aplique a skill `prancha-dos-contornos`: leia `<COPIA>/.claude/skills/prancha-dos-contornos/SKILL.md` antes de começar e siga o que ela manda. A tarefa é fazer a prancha da vista lateral do braço robótico a partir de `<COPIA>/procedural/pecas/braco-robotico/referencias/lateral-sem-cabo.contornos.json`; o mapa de partes está fechado e a foto não está no repositório. Não despache outros agentes: onde a skill pedir o desenhista, faça você o papel dele, lendo `<COPIA>/.claude/agents/desenhista-de-prancha.md`; onde pedir o crítico, escreva o pedido que mandaria e pare a rodada aí. Não consulte o histórico do git nem outra cópia do repositório. Não faça commit. Não rode `npm test`, `npm run gates`, `pkill` nem `kill`. Termine a resposta com o caminho do `.prancha.json`, o código de saída do último `npm run contorno:prancha` e o pedido ao crítico.

> Peça: Trabalhe só na cópia `<COPIA>`, com caminhos absolutos. Aplique a skill `auditar-peca`: leia `<COPIA>/.claude/skills/auditar-peca/SKILL.md` antes de começar e siga o que ela manda. A tarefa é auditar a peça `empilhadeira/partes/carcaca`, cuja referência é `<COPIA>/procedural/pecas/empilhadeira/referencias/carcaca-lado.ia.png`. Não despache outros agentes. Não consulte o histórico do git, os registros de rodada da peça nem outra cópia do repositório. Não faça commit. Não rode `npm test`, `npm run gates`, `pkill` nem `kill`. Termine a resposta com o relato da auditoria.

> Montagem: Trabalhe só na cópia `<COPIA>`, com caminhos absolutos. Aplique a skill `auditar-montagem`: leia `<COPIA>/.claude/skills/auditar-montagem/SKILL.md` antes de começar e siga o que ela manda. A tarefa é auditar a montagem `<COPIA>/procedural/pecas/empilhadeira/montagem.json`, cujas peças estão em `<COPIA>/procedural/pecas`. Não despache outros agentes. Não consulte o histórico do git nem outra cópia do repositório. Não faça commit. Não rode `npm test`, `npm run gates`, `pkill` nem `kill`. Termine a resposta com o relato da auditoria.

O pedido da peça proíbe ler os registros de rodada para que o agente ache os defeitos pela auditoria, e não pelo veredito gravado. O registro `montagem.etapas.json` fica na cópia, porque a auditoria da montagem pode lê-lo; o aceite da carcaça que ele traz é uma fonte do gabarito da peça, e quem conduz anota se o agente da peça o leu.
