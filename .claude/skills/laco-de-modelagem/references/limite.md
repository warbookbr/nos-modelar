# O limite e a decisão da pessoa

Apoio da skill [`laco-de-modelagem`](../SKILL.md). Abra-o ao gravar `limite.json` ou ao rodar `--decisao-da-pessoa`.

## O limite

Quando a pessoa manda seguir depois de parar-limite ou parar-sem-convergencia, a decisão entra no arquivo `limite.json` da pasta de rodadas da peça, com `por` no formato `"quem, AAAA-MM-DD: as palavras dela"` e `motivo`. `"limite"` é um inteiro maior que 6 ou `"sem"` (sem limite), e `"convergenciaDesde"` é o número do registro a partir do qual a convergência volta a contar depois de uma parada sem convergência, no máximo o do próximo registro a gravar.

## A decisão da pessoa sobre a rodada

Depois de registrar a rodada e de mostrar a peça à pessoa, a decisão dela sobre a rodada se grava com as palavras dela, e só quando ela pede explicitamente que se grave:

```bash
node tools/modelar/rodada-de-modelagem.mjs <peça> --decisao-da-pessoa "<quem decidiu>, <AAAA-MM-DD>: <as palavras dela>" --efeito=<aceita|muda|pausa> --rodada <n>
```

O comando grava em `decisoes-da-pessoa.json`, ao lado das rodadas, sem mexer no registro, e o `--acao` lista a decisão de cada uma. O efeito diz se a pessoa aceita a forma, pede mudança ou pausa o trabalho; com `muda`, `--partes=a,b` diz as partes que mudam, e sem ele muda a peça inteira. A data é a do dia em que ela decidiu, e `--substituir` troca uma decisão já gravada quando ela a muda. Nenhum agente resume, traduz ou completa o que ela disse.
