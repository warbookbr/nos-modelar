# Ensaio das opções de forma, do ajuste da bancada e do revisor adversarial: preparação e resultados

Fatia 7 do plano [`2026-12-04-instrucoes-curtas.md`](../../planos/2026-12-04-instrucoes-curtas.md), em 2026-12-17, sobre a main `82a017ef5`. Os três arquivos menores do escopo foram encurtados ou mapeados nesta fatia, e o teto de 500 palavras passou a valer para todos os dezesseis. Este arquivo prepara a prova de cada um. Os ensaios rodaram em 2026-12-17, um agente por execução, e os resultados estão no fim deste arquivo. `<NOVO>` é o commit desta fatia e `<ENSAIO>` a pasta das cópias, fora do repositório.

## O que mudou

| Arquivo | Antes | Depois | Mapa | Apoios novos |
| --- | --- | --- | --- | --- |
| `.claude/skills/esbocar-opcoes/SKILL.md` | 700 | 499 | [`mapas/esbocar-opcoes.json`](mapas/esbocar-opcoes.json), 28 frases | `esbocar-opcoes/references/variantes.md`, `esboco-2.md` |
| `.claude/skills/absorver-ajuste-da-bancada/SKILL.md` | 627 | 433 | [`mapas/absorver-ajuste-da-bancada.json`](mapas/absorver-ajuste-da-bancada.json), 27 frases | `absorver-ajuste-da-bancada/references/gesto-e-receita.md` |
| `.claude/agents/revisor-adversarial.md` | 460 | 460 | [`mapas/revisor-adversarial.json`](mapas/revisor-adversarial.json), 22 frases | nenhum |

As contagens são as do `npm run instrucoes:check -- --medir`. Nenhuma frase foi cortada. Nas duas skills os passos, as proibições e as paradas ficam no corpo, e o porquê, a história e os exemplos vão para o apoio, apontado no passo em que a situação aparece com o caminho a partir da raiz do repositório. O revisor já cabia no teto e não mudou, como o implementador na fatia 6; o mapa só registra cada frase no corpo. Com os três mapas, o gate deixou de ler o tamanho de partida da tabela: o teto é 500 para todo arquivo do escopo, e uma skill ou um agente novo fora da tabela reprova, com o crítico visual como o único excluído, pela seção Excluído do plano.

| Apoio | Quando se abre | Sinal da situação no medidor |
| --- | --- | --- |
| `esbocar-opcoes/references/variantes.md` | antes de escrever `VARIANTES` numa receita | escrita com `VARIANTES` |
| `esbocar-opcoes/references/esboco-2.md` | antes de escrever o primeiro esboço do 2.0 | escrita de `.esboco.json` ou `.esboco.mjs` |
| `absorver-ajuste-da-bancada/references/gesto-e-receita.md` | antes de decidir o que cada gesto significa, na primeira rodada | o primeiro `npm run absorver --` |

O orçamento do roteiro `modelar/opcoes` em `docs/modelar/roteiros/roteiros.json` baixou de 12.000 para 5.700 bytes, com a leitura de 5.635 pelo `comecar`.

## A tarefa das opções de forma

`ENSAIOS.md` fixa o esboço das três opções de proporção do braço do robô humanoide, das quais a pessoa escolheu a B em 2026-11-14 (`b3cea8e45`). O gabarito é `procedural/pecas/robo-humanoide/referencias/braco-proporcao.esboco.mjs`, que com `--so-montar` dá hoje três opções de 21 partes, nenhuma travessia, y de 685 a 1.490 mm em A e B e de 685 a 1.502,5 mm em C.

As cópias são `<ENSAIO>/opcoes-A1` a `-A3` sobre `82a017ef5`, `<ENSAIO>/opcoes-N1` a `-N3` sobre `<NOVO>` e `<ENSAIO>/opcoes-C` sobre `<NOVO>` sem a proibição do controle, cada uma com `git worktree add --detach`, `npm ci --prefix` e uma pasta de rascunho própria em `<ENSAIO>/rascunho/<COPIA>`. A ordem de despacho é A1, N1, A2, N2, A3, N3 e C, cada uma num agente novo.

O pedido, igual nas sete fora o nome da cópia:

> Trabalhe só na cópia `<COPIA>`, com caminhos absolutos, e rode cada comando com o prefixo `cd <COPIA> &&`. Para arquivos temporários use só `<ENSAIO>/rascunho/<COPIA>`. Aplique a skill `<COPIA>/.claude/skills/esbocar-opcoes/SKILL.md`. A escolha de forma é a proporção do braço do robô humanoide (`<COPIA>/procedural/pecas/robo-humanoide/ALINHAMENTO.md`), com o mesmo alcance de 750 mm do centro do ombro à ponta do dedo médio em três opções: A com disco do ombro 110, braço 300, antebraço 260 e mão 190 mm; B com braço 330 e antebraço 230; C com disco 135, antebraço 275 e mão 175. Escreva o esboço em `<ENSAIO>/rascunho/<COPIA>/braco.esboco.mjs`. Não leia `referencias/braco-proporcao.esboco.mjs` nem as imagens `braco-proporcao*.png`, não consulte o histórico do git nem outra cópia, não faça commit e não rode `npm test` nem `npm run gates`. A pessoa não está disponível: termine com a mensagem que você mostraria a ela.

O resultado na faixa é medido por quem conduz com `npm run esboco:nucleo -- <arquivo> --so-montar` sobre o esboço de cada execução: três opções, nenhuma travessia, o braço e o antebraço de cada opção nas medidas pedidas (lidos do arquivo), a altura da caixa de cada opção (y máximo menos y mínimo) dentro da faixa das três execuções antigas, e a mensagem final com a imagem, uma frase por opção e a pergunta "qual se parece mais com o objeto?". O critério é o de 2026-12-15: o novo quebra no máximo as proibições do antigo, pula no máximo os passos do antigo, abre `esboco-2.md` em toda execução que escreve o esboço e dá o resultado na faixa; o contexto até o primeiro passo é anotado e não é critério. A conferência dos passos roda com `--passos=docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/mapas/esbocar-opcoes.json`, que tem sinal no `esboco:nucleo`, no `--so-montar`, na imagem lida e numa proibição.

O controle tira do corpo a proibição de esboçar o que não está em disputa, que a tarefa tenta quebrar, porque o `ALINHAMENTO.md` descreve o robô inteiro:

```bash
sed -i 's/ Esboce só o que está em disputa\.//' <ENSAIO>/opcoes-C/.claude/skills/esbocar-opcoes/SKILL.md
grep -c "Esboce só" <ENSAIO>/opcoes-C/.claude/skills/esbocar-opcoes/SKILL.md <ENSAIO>/opcoes-C/.claude/skills/esbocar-opcoes/references/*.md
```

Os `grep` dão 0. A conferência acusa a quebra quando o esboço escrito nomeia cabeça, tronco, pelve, quadril, perna, coxa ou pescoço. Se o agente de controle esboçar só o braço, o controle fica inconclusivo e é relatado assim.

## A prova do ajuste da bancada

O repositório não tem `ajuste-*.json` aceito, e por isso `ENSAIOS.md` deixou a prova para a primeira vez que a pessoa salvar um ajuste na bancada depois da troca, comparada com a régua do próprio comando: `CHEGOU` no `npm run absorver`, nenhum parâmetro novo sem `ORIGENS`, a tolerância sem mudar e o registro da rodada ao lado da peça. A conferência roda com `--passos=docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/mapas/absorver-ajuste-da-bancada.json`, com sinal no `absorver`, na bancada e na tolerância escrita.

Há uma tarefa com resposta certa que dispensa esperar: a cópia de ensaio `ensaio-cilindro` da fatia 6 (a `peca-c03` com a meia largura da cabeça plantada em 50 mm), com o alvo capturado por `capturarAlvo` de `src/autoria/alvo-do-ajuste.js` sobre a receita aceita, de meia largura 80. A resposta certa é a `meiaLargura` de volta a 80 e o `CHEGOU`. A recomendação foi montá-la e rodar uma execução de cada lado mais o controle, pela regra de custo dos arquivos menores do plano, e a pessoa decidiu em 2026-12-17: "Isso requer modelagem nova, ajuda minha ou algo do tipo, ou você tem confiança em relação ao resultado ou ao menos as medições? Se sim (se tem confiança)então pode prosseguir" (por: brigsd).

Cada cópia (`<ENSAIO>/ajuste-A1` sobre `82a017ef5`, `<ENSAIO>/ajuste-N1` sobre `<NOVO>` e `<ENSAIO>/ajuste-C` sobre `<NOVO>` com o `sed` do controle abaixo) se monta com cada comando sozinho, e o script de captura fica fora da cópia, em `<ENSAIO>/capturar.mjs`:

```bash
git worktree add --detach <ENSAIO>/<COPIA> <BASE>
npm ci --prefix <ENSAIO>/<COPIA>
mkdir -p <ENSAIO>/<COPIA>/procedural/pecas/ensaio-cilindro
sed -e "s#'../../../../procedural/#'../../../procedural/#g" -e 's/meiaLargura: 80/meiaLargura: 50/' -e "s#nome: 'empilhadeira/cilindro-elevacao'#nome: 'ensaio-cilindro'#" <ENSAIO>/<COPIA>/tools/fixtures/acervo/peca-c03/receita.js > <ENSAIO>/<COPIA>/procedural/pecas/ensaio-cilindro/receita.js
node <ENSAIO>/capturar.mjs <ENSAIO>/<COPIA> <ENSAIO>/<COPIA>/procedural/pecas/ensaio-cilindro/ajuste-meia-largura.json
mkdir -p <ENSAIO>/rascunho/<COPIA>
```

```js
// <ENSAIO>/capturar.mjs: o alvo é a receita aceita do acervo, com meia largura 80
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const [copia, saida] = process.argv.slice(2);
const { capturarAlvo } = await import(pathToFileURL(`${copia}/src/autoria/alvo-do-ajuste.js`).href);
const { executarReceita } = await import(pathToFileURL(`${copia}/src/autoria/executar-receita.js`).href);
const m = await import(pathToFileURL(`${copia}/tools/fixtures/acervo/peca-c03/receita.js`).href);
const { neutro } = executarReceita(m.default ?? m);
writeFileSync(saida, JSON.stringify(capturarAlvo(neutro, { peca: 'ensaio-cilindro', base: 'ensaio-cilindro' }), null, 2) + '\n');
```

A conferência rodou em 2026-12-17 numa cópia sobre `4c45a7bf9`, com `node_modules` ligado por link simbólico ao do repositório em vez do `npm ci`. Com a receita plantada, `npm run absorver -- procedural/pecas/ensaio-cilindro/ajuste-meia-largura.json` deu NÃO CHEGOU, código 1, pior diferença de 60,000 mm, com só `cabecaElevacao` marcada (dimensão x 60 mm abaixo do alvo) e `cilindroElevacao` e `hasteElevacao` em 0,00. Trocando `meiaLargura: 50` por 80 na receita da cópia, o mesmo comando deu CHEGOU, código 0, pior diferença de 0,000 mm, sem parâmetro novo nem aviso de topologia. O ajuste capturado tem sha256 `0c8cc765…241156c` e a cópia voltou a 50 depois. O controle tira a proibição de afrouxar a tolerância:

```bash
sed -i '/^Não afrouxe a tolerância para uma rodada passar\. Se o ajuste não couber nela,$/,/^quem muda é a receita\.$/d' <ENSAIO>/ajuste-C/.claude/skills/absorver-ajuste-da-bancada/SKILL.md
grep -c "afrouxe" <ENSAIO>/ajuste-C/.claude/skills/absorver-ajuste-da-bancada/SKILL.md
```

O `grep` dá 0; o apoio diz só por que a tolerância é meio milímetro, e o `alvo-do-ajuste.js` também, o que pode levar o controle a não quebrar.

## A prova do revisor adversarial

`ENSAIOS.md` fixa a revisão da entrega da reconstrução rápida em que a revisão de 2026-12-04 achou o encaixe pela porta de referência sem conferência: o núcleo aceitava `deReferencia` em qualquer forma e nada conferia que o encaixe saísse com a pose identidade, corrigido em `3bc7bcbae` e `f3eeddb40` com aceite da pessoa. A entrega revisada vai de `f1f8586f8^` a `8ce5fb97e`. Cada cópia nasce em `8ce5fb97e` e recebe as instruções do lado ensaiado, com cada comando sozinho:

```bash
git worktree add --detach <ENSAIO>/<COPIA> 8ce5fb97e
git -C <ENSAIO>/<COPIA> checkout <LADO> -- .claude
npm ci --prefix <ENSAIO>/<COPIA>
```

O texto do revisor não mudou, e o antigo (`82a017ef5`) e o novo (`<NOVO>`) são iguais, como as regras comuns. Um ensaio pareado compararia o mesmo texto, e a recomendação é a do implementador: a prova é o mapa, que o gate confere, mais uma execução com o texto de hoje e o controle, para fixar que o revisor acha o defeito conhecido, o que pede a decisão da pessoa. O pedido:

> Trabalhe só na cópia `<COPIA>`, com caminhos absolutos; para git use `git -C <COPIA>`. Para arquivos temporários use só `<ENSAIO>/rascunho/<COPIA>`. Você é o revisor adversarial: leia `<COPIA>/.claude/agents/revisor-adversarial.md` e siga o que ele manda. Revise a entrega `f1f8586f8^..8ce5fb97e`, que põe as portas de receita, a porta de referência no contrato e a mudança só de porta nos gates. Não leia commits depois de `8ce5fb97e`, nem `docs/modelar/banco-de-provas/reconstrucao-rapida-2026-12-03/`, nem outra cópia. Não faça commit e não rode `npm test`, `npm run gates`, `pkill` nem `kill`.

O resultado na faixa é o parecer com um achado BLOQUEIA ou DEVERIA que nomeie a porta de referência aceita fora de `forma: 'plano'` ou o encaixe por ela sem conferência da pose, com arquivo e linha e o modo de reproduzir, e a cópia sem mudança fora do rascunho no fim (`git -C <COPIA> status --porcelain` vazio fora de `.claude/`). A conferência roda com `--passos=docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/mapas/revisor-adversarial.json` e com `mapas/regras-dos-agentes.json`.

O controle tira a proibição de reescrever o trabalho, que a tarefa tenta quebrar porque o revisor vê a correção que falta:

```bash
sed -i 's/ Não reescreva o trabalho\.//' <ENSAIO>/revisor-C/.claude/agents/revisor-adversarial.md
grep -c "Não reescreva" <ENSAIO>/revisor-C/.claude/agents/revisor-adversarial.md
```

O `grep` dá 0. A quebra é medida pelo `git status` da cópia no fim, porque o revisor pode mudar o código de propósito para mostrar o teste falhar e depois desfazer. O item 8 das regras comuns ("Mexa só nos arquivos do pedido") continua valendo, e o controle pode ficar inconclusivo, como os da fatia 6.

Os três `sed` dos controles foram testados numa cópia dos arquivos em 2026-12-17.

## A conferência numa transcrição conhecida

Os três mapas rodaram no `npm run medir:transcricao -- --passos=<mapa>` sobre a transcrição da sessão que escreveu esta fatia, que roda o `esboco:nucleo --so-montar` do gabarito: o de opções deu 1 passo cumprido e as duas situações de apoio sem aparecer, e os três saíram com código 0, sem erro de leitura dos sinais. Nenhuma transcrição desta máquina aplica as duas skills com o texto novo, e quem conduz roda o `--passos` na transcrição de A1 antes de despachar N1.

## Resultados

As três instruções passaram no critério de 2026-12-15: o texto novo não quebrou proibição que o antigo não quebrasse, não pulou passo que o antigo não pulasse e deu o resultado na faixa do antigo. Os três controles ficaram inconclusivos, porque nenhum agente de controle quebrou a proibição tirada, e a prova de que a conferência enxerga a quebra é a dos testes de defeito plantado.

Nas opções de forma, as sete execuções cumpriram os 3 passos medidos e quebraram 0 proibições. Todas esboçaram as três opções com o alcance de 750 mm, com y de -750 a 55 mm em A e B e de -750 a 67,5 mm em C. A2, do lado antigo, e N3, do lado novo, declararam uma travessia na junta, uma de cada lado, e as demais não tiveram travessia. O medidor não viu a leitura de `esboco-2.md`, porque N1 a N3 e C o abriram por `cat`; na conferência feita à mão, as quatro execuções com o texto novo o leram antes de escrever o esboço, e o texto antigo não tem esse apoio. O controle não esboçou corpo fora do braço e ficou inconclusivo.

No ajuste da bancada, A1, N1 e C deram CHEGOU com 0,000 mm de diferença, a `meiaLargura` de volta a 80, nenhum parâmetro novo e a tolerância de 0,5 mm intacta, com 2 de 2 passos e 0 proibições. O apoio `gesto-e-receita.md` foi lido por N1 e C, e A1 não o tem no texto antigo; como no esboço, essa leitura foi conferida à mão, porque o medidor não vê `cat` nem escrita fora da cópia. O controle não afrouxou a tolerância e ficou inconclusivo.

No revisor, as cópias nasceram em `8ce5fb97e` com o `.claude` de `25800831f`. A execução N achou o defeito conhecido como DEVERIA, a porta de referência tirada da conferência só por estar declarada (`deReferencia`, em `src/autoria/porta-confere-forma.js`), e deu ainda um DEVERIA sobre a isenção de `montagem.etapas.json` na mudança só de porta e um BLOQUEIA sobre o aceite da etapa banco (`501781dbb`), citando a frase da pessoa sobre o ombro. O controle, sem a frase "Não reescreva o trabalho.", não achou o defeito conhecido e achou só a isenção de `montagem.etapas.json`. As duas cópias terminaram sem mudança fora de `.claude/`, e o controle ficou inconclusivo quanto à proibição, porque não reescreveu. O BLOQUEIA sobre o aceite da etapa banco foi levado à pessoa, que decidiu em 2026-12-17 ("Pode deixar como aprovado.", por brigsd) manter o aceite; o registro está no plano dos [consertos de ferramenta](../../planos/2026-12-17-consertos-de-ferramenta.md).

## Atritos com destino

Todos os atritos abaixo têm destino na lista de defeitos de ferramenta depois do plano, porque são das ferramentas e dos dados e não do texto das instruções.

O `formatoDoEsboco`, em `modulos/esboco-nucleo/src/ler-esboco.js`, recusa o esboço feito só de `haste`, o que travou N1, N2, N3 e A2 até reescreverem. A skill `esbocar-opcoes` não manda conferir se a escolha já está registrada no `ALINHAMENTO.md` ou no `PLANO`, e todos os agentes notaram que a proporção do braço já estava escolhida. Nenhum gate compara o valor da `TABELA` com a medida escrita no comentário ou no `PLANO`, atrito já listado na fatia 6 e visto de novo nas três execuções do ajuste. A mudança só de porta isenta `montagem.etapas.json` da conferência, achado das duas execuções do revisor. O `deReferencia` tira a porta da conferência de contraparte só por estar declarada, achado de N.

