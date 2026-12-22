# O limite e a decisão da pessoa

Apoio da skill [`laco-de-modelagem`](../SKILL.md). Abra-o ao gravar `limite.json` ou ao rodar `--decisao-da-pessoa`.

## O limite

Quando a pessoa manda seguir depois de parar-limite ou parar-sem-convergencia, a ordem dela se grava em `limite.json`, na pasta de rodadas da peça, pelo comando:

```bash
node tools/modelar/rodada-de-modelagem.mjs <peça> --limite=<n, ou sem> --por "<quem>, <AAAA-MM-DD>: <as palavras dela>" --motivo "<por quê>"
```

O número é a rodada em que o laço volta a parar, `sem` tira o limite e 6 mantém o de sempre. Na peça parada sem convergência, o comando faz a conta recomeçar na próxima rodada (`convergenciaDesde`).

## A decisão da pessoa sobre a rodada

Depois de registrar a rodada e de mostrar a peça à pessoa, a resposta dela se grava com as palavras dela. Silêncio e elogio solto não são resposta:

```bash
node tools/modelar/rodada-de-modelagem.mjs <peça> --decisao-da-pessoa "<quem decidiu>, <AAAA-MM-DD>: <as palavras dela>" --efeito=<aceita|muda|pausa> --rodada <n>
```

O comando grava em `decisoes-da-pessoa.json`, ao lado das rodadas, sem mexer no registro, e o `--acao` lista a decisão de cada uma. O efeito diz se a pessoa aceita a forma, pede mudança ou pausa o trabalho; com `muda`, `--partes=a,b` diz as partes que mudam, e sem ele muda a peça inteira. A data é a do dia em que ela decidiu, o nome tem de ser o de uma pessoa, e `--substituir` troca uma decisão já gravada quando ela a muda. Na receita declarada sem rodada, o mesmo comando sem `--rodada` grava a mudança ou a pausa na própria declaração. Nenhum agente resume, traduz ou completa o que ela disse.
