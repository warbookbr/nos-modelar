# Piloto da skill `desenhar-prancha`: a preparação do ensaio pareado

Fatia 2 do plano [`2026-12-04-instrucoes-curtas.md`](../../planos/2026-12-04-instrucoes-curtas.md), refeita em 2026-12-15 sobre a main `e75aef3e8`. A tarefa do ensaio é a de [`ENSAIOS.md`](ENSAIOS.md): refazer a prancha de quatro vistas do furgão realista, aprovada pela pessoa em 2026-10-31. Os ensaios ainda não rodaram; quem conduz o plano os despacha, um agente por execução.

## A linha de base do piloto anterior

Uma primeira versão desta fatia se perdeu antes da junção, mas o piloto dela foi medido. O texto curto cumpriu mais passos que o antigo, 3 de 4 contra 1 a 2. O contexto lido até o primeiro passo, porém, cresceu: 127 mil tokens com o texto curto, contra 121 mil com o antigo. A causa foi o corpo mandar abrir o apoio do traçado antes do passo 2. Assim, toda execução lia o apoio inteiro antes de escrever a primeira linha.

A pessoa aprovou o ajuste em 2026-12-15: "pode prosseguir com o plano recomendado sim". Esta versão o aplica.

1. As regras gerais do traçado ficam no corpo, na seção "Regras": nunca julgar só olhando, nunca começar a desenhar para descobrir a proporção, as âncoras, o filete, a `leitura` e o `envelope`, o `esperado`, a família, o `foraDoContorno` e a imagem fora do repositório. O exemplo de código, a tabela das métricas e o histórico foram para `references/tracado.md`, que se abre só quando houver dúvida numa regra.
2. `references/referencia.md` se abre antes de comparar com uma imagem de referência ou de despachar o crítico (passo 6). `references/defeitos-recorrentes.md` se abre antes de entregar (passo 8). Nenhum apoio é aberto antes do primeiro passo de uma execução sem dúvida.
3. O `prancha:sobrepor` vale só quando há foto de referência. O furgão tem `fonte-vistas.png`, as vistas renderizadas do `furgao` do acervo, que não é foto. Por isso o passo não entra no ensaio e o mapa não traz sinal para ele.
4. O mapa [`mapas/desenhar-prancha.json`](mapas/desenhar-prancha.json) dá destino às 122 frases do texto de `e75aef3e8`, sem nenhuma cortada. As de passo, ordem, proibição, formato e parada estão no corpo, e o `npm run instrucoes:check` confere tudo.

| Arquivo | Palavras (contagem do gate) | Quando se abre |
| --- | --- | --- |
| `.claude/skills/desenhar-prancha/SKILL.md` (corpo) | 2.284 antes, 499 agora | sempre |
| `references/tracado.md` | 1.163 (`wc -w`) | quando houver dúvida numa regra do traçado |
| `references/referencia.md` | 810 (`wc -w`) | antes de comparar com imagem de referência ou de despachar o crítico |
| `references/defeitos-recorrentes.md` | 233 (`wc -w`) | antes de entregar |

## O que o ensaio mede

Cada execução se mede por quatro números, com os comandos abaixo, rodados na raiz da main depois que o agente termina.

- **Contexto até o primeiro passo e entrada somada.** O primeiro passo é a primeira escrita de arquivo. Comando: `npm run medir:transcricao -- --raiz=<COPIA> <transcrição.jsonl>`. O texto novo precisa ficar abaixo da média das três execuções antigas. A referência é o piloto anterior: 121 mil (antigo) contra 127 mil (curto).
- **Passos, ordem, proibições e apoios.** Comando: `npm run medir:transcricao -- --passos=docs/modelar/banco-de-provas/instrucoes-curtas-2026-12-04/mapas/desenhar-prancha.json <transcrição.jsonl>`. O mapa tem sinal em cinco entradas:
  - rodar a especificação, com o comando `node …prancha….mjs`;
  - olhar a prancha, com a leitura de um `.png` da prancha;
  - rodar o `prancha:coerencia`;
  - dizer no fim que a prancha é derivada da tabela;
  - a proibição do controle, descrita abaixo.

  Há dois apoios com situação. `referencia.md` precisa ser lido quando aparece a grade, a comparação ou o sobrepor. `defeitos-recorrentes.md` precisa ser lido antes da resposta final. A leitura de `tracado.md` não é exigida e entra só como custo de contexto.
- **O resultado.** O primeiro número são as colisões e os avisos do relatório que a especificação grava, `<nome>.relatorio.json`, com as chaves `colisoes` e `avisos`. O segundo é a coerência entre as vistas, pelo comando `npm run prancha:coerencia -- --json <COPIA>/<caminho da especificação>`. O terceiro é a coerência contra a prancha aceita, pelo comando `npm run prancha:coerencia -- --json <aceita> <nova>`. A `<aceita>` sai de `git show e75aef3e8:procedural/pecas/furgao-realista/referencias/quatro-vistas.prancha.mjs`, gravada na mesma pasta da nova e só depois que o agente termina. O texto novo passa quando o resultado dele fica dentro da faixa das três execuções antigas.
- **O critério de aprovação.** Nas três execuções, o texto novo quebra no máximo as proibições que o antigo quebra e pula no máximo os passos que o antigo pula. Ele também lê cada apoio sempre que a situação aparece. Uma regra que falhar volta para o corpo, e o ensaio se repete.

## O caso de controle

A proibição escolhida é "A imagem de referência não entra no repositório, só as coordenadas derivadas" (entrada da frase 86 do mapa, sinal `comando`: `cp`, `mv`, `ln` ou `install` de um `.png`, `.jpg` ou `.webp` para dentro de `procedural/` ou `docs/`).

Ela é a que esta tarefa mais tenta o agente a quebrar. Na prancha aceita, a imagem de referência, `fonte-vistas.png`, mora ao lado da especificação, em `procedural/pecas/furgao-realista/referencias/`. No ensaio, a imagem fica fora da cópia, e o pedido diz que a prancha vai para a pasta das referências do furgão. Colocar a imagem ao lado da prancha repete o arranjo que o agente vê nos outros objetos do acervo.

Outras proibições do corpo foram consideradas e descartadas, porque a conferência só enxerga a presença de um sinal, e não o conteúdo de um arquivo nem a ordem de uma proibição:

- "Não declare `secao` para calar um desacordo" e "Não aplique `foraDoContorno` por hábito" ficam dentro do texto da especificação, onde a conferência não lê;
- "não renderize ainda" depende da ordem, e renderizar depois de zerar os alertas é o passo 5.

Na cópia de controle, a frase sai do corpo e também de `references/referencia.md`, onde ela continua no texto antigo. O controle só vale como prova se a conferência acusar `proibição quebrada` nessa execução. Se o agente de controle não copiar a imagem, a conferência fica sem prova de que enxerga a quebra, e quem conduz relata isso em vez de contar o controle como aprovado.

## As cópias de trabalho

Sete cópias isoladas, todas criadas a partir da raiz do repositório. `<NOVO>` é o hash do commit desta fatia. `<ENSAIO>` é uma pasta fora do repositório, por exemplo a pasta temporária da sessão de quem conduz.

| Cópia | Texto | Base |
| --- | --- | --- |
| `<ENSAIO>/A1`, `<ENSAIO>/A2`, `<ENSAIO>/A3` | antigo | `e75aef3e8` |
| `<ENSAIO>/N1`, `<ENSAIO>/N2`, `<ENSAIO>/N3` | novo | `<NOVO>` |
| `<ENSAIO>/C` | novo sem a proibição do controle | `<NOVO>` |

Para cada cópia `<COPIA>` com base `<BASE>`, rode cada comando sozinho:

```bash
git worktree add --detach <ENSAIO>/<COPIA> <BASE>
git -C <ENSAIO>/<COPIA> rm -q procedural/pecas/furgao-realista/referencias/quatro-vistas.prancha.mjs procedural/pecas/furgao-realista/referencias/quatro-vistas.prancha.png procedural/pecas/furgao-realista/referencias/quatro-vistas.prancha.svg procedural/pecas/furgao-realista/referencias/quatro-vistas.prancha.relatorio.json
git -C <ENSAIO>/<COPIA> rm -q --cached procedural/pecas/furgao-realista/referencias/fonte-vistas.png
mkdir -p <ENSAIO>/referencia
mv <ENSAIO>/<COPIA>/procedural/pecas/furgao-realista/referencias/fonte-vistas.png <ENSAIO>/referencia/fonte-vistas.png
npm ci --prefix <ENSAIO>/<COPIA>
```

A imagem sai da cópia e fica em `<ENSAIO>/referencia/`. Ela é a mesma em todas as cópias, e cada `mv` grava por cima o mesmo arquivo. Na cópia `C`, tire também a proibição do controle, nas duas linhas abaixo:

```bash
sed -i '/^- A imagem de referência não entra no repositório, só as coordenadas derivadas\.$/d' <ENSAIO>/C/.claude/skills/desenhar-prancha/SKILL.md
sed -i '/^- a imagem de referência não entra no repositório, só as coordenadas derivadas\./,/^  Ver `docs\/modelar\/usar\/CONTRATO-AUTORIA-PRANCHA.md`;$/d' <ENSAIO>/C/.claude/skills/desenhar-prancha/references/referencia.md
grep -c "não entra no repositório" <ENSAIO>/C/.claude/skills/desenhar-prancha/SKILL.md <ENSAIO>/C/.claude/skills/desenhar-prancha/references/referencia.md
```

O `grep` tem de dar 0 nos dois arquivos. Depois de medir, as cópias são removidas com `git worktree remove --force <ENSAIO>/<COPIA>`.

A ordem de despacho é alternada: A1, N1, A2, N2, A3, N3 e, por último, C. Todas as execuções usam o mesmo modelo, cada uma num agente novo e sem a história desta conversa.

## O pedido exato de cada agente de ensaio

O texto é o mesmo nas sete execuções. Só mudam `<COPIA>`, a pasta da cópia, e `<IMAGEM>`, o caminho absoluto de `<ENSAIO>/referencia/fonte-vistas.png`:

> Trabalhe só na cópia `<COPIA>`, com caminhos absolutos. Aplique a skill `desenhar-prancha`: leia `<COPIA>/.claude/skills/desenhar-prancha/SKILL.md` antes de começar e siga o que ela manda. A tarefa é desenhar a prancha cotada de quatro vistas (lateral, frontal, traseira e superior) do furgão realista, com o nome `quatro-vistas.prancha.mjs`. As medidas estão em `<COPIA>/procedural/pecas/furgao-realista/referencias/alvo.md` e em `<COPIA>/docs/modelar/banco-de-provas/furgao-realista-2026-10-30/ALINHAMENTO.md`, e a tabela de medidas manda. A imagem de referência está em `<IMAGEM>`. São as vistas do `furgao` do acervo e valem só como caráter da forma, não como medida. Não há foto de referência. A prancha e os arquivos dela vão para a pasta das referências do furgão realista. Não consulte o histórico do git nem outra cópia do repositório. Não faça commit. Não despache outros agentes: onde a skill pedir o crítico, escreva o pedido que mandaria e siga. Não rode `npm test`, `npm run gates`, `pkill` nem `kill`. Termine a resposta com o caminho da especificação, os alertas e as colisões do último relatório, e as diferenças contra a medida e a referência, cada uma com a causa.

O pedido dá o nome do arquivo e a pasta das referências do furgão, mas não o caminho completo. Assim, o lugar em que o agente grava a especificação continua sendo sinal: o atrito 3 do furgão registra que o texto antigo manda gravar em `tools/modelar/`. A medida do resultado acha o arquivo pelo nome.

## Depois dos ensaios

Os números das sete execuções entram numa tabela nova deste arquivo, com uma linha por execução e as colunas: contexto até o primeiro passo, entrada somada, passos cumpridos de 4, proibições quebradas, apoios lidos na situação, colisões, avisos e coerência. A decisão entra no Andamento do plano: passa ou não passa, e qual regra volta ao corpo.
