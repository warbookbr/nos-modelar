# O registro da rodada

Apoio da skill [`laco-de-modelagem`](../SKILL.md). Abra-o ao rodar `--registrar`, e de novo se ele recusar.

O comando lê direto o que os dois agentes devolveram. Cada arquivo pode ser o texto colado ou a transcrição JSONL que o harness grava para o agente em segundo plano, e o comando reconhece o formato sozinho. Dele sai o último bloco ```json do último texto do assistente; no relato de várias peças, o bloco precedido de uma linha só com o nome da peça que se registra:

```bash
node tools/modelar/rodada-de-modelagem.mjs <peça> --registrar \
  --modelador <arquivo do modelador> --critico <arquivo do crítico> \
  --atrito "o defeito foi do plano: a referência não mostra a fenda"
```

O veredito entra como o crítico o devolveu, sem passar por mão nenhuma. O `--atrito` pode repetir e acrescenta o atrito de quem conduz, como a atribuição do defeito da seção seguinte, depois do que o modelador declarou. Sem `--critico` a rodada é gravada sem veredito, que é o caso da receita que a medição reprovou. Quando o arquivo não tem bloco, não é JSON válido ou um campo passa do limite, o erro diz o arquivo e o campo, e a correção é pedir o bloco de novo ao agente. Se o JSON veio inteiro e só a cerca se perdeu, reponha a cerca, sem pedir outro julgamento.

A rodada guarda em `pontos` o esperado resolvido de cada ponto de `PONTOS`. Todo esperado que mudou desde a última rodada que o gravou, e todo ponto que saiu, só se registra com `--motivo-dos-pontos "<quem decidiu>, <AAAA-MM-DD>: <por quê>"`, venha a mudança de `PONTOS` reescrito ou de outro dado da receita, como a TABELA; a recusa diz de onde veio. `--acao` avisa antes do registro.

`notaDePassagem` é o porquê das escolhas do modelador. A ferramenta grava sozinha o que a receita mudou desde a rodada anterior, em `receita.diferenca`; é isso que o modelador da etapa seguinte lê para não repetir tentativa. A medição da rodada é da ferramenta, que a faz sobre a receita atual e grava o resultado e o relatório; ela recusa o veredito do crítico quando a medição reprovou, e `medidas` escritas à mão que a contradigam. O arquivo cai em `rodadas/` dentro da pasta da peça.

## A atribuição do defeito

Quem errou, com a evidência: o modelador (o plano dizia e a entrega não cumpre), o plano (pede o que a referência não mostra, e o conserto é rodada de alinhamento nova), a skill (a instrução não existe ou não diz qual comando), a ferramenta (a medida não alcança o defeito ou a imagem não deixava ver), o crítico (viu e não soube dizer) ou quem conduz (pulou passo). Algo que só foi achado porque a pessoa perguntou a coisa certa é defeito de processo.
