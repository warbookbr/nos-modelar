---
name: absorver-ajuste-da-bancada
description: Transforma ajuste da bancada em receita: reescreve TABELA e mede se a receita chega onde a peça ficou. Use ao receber `ajuste-*.json` ou quando a pessoa salvar um ajuste na bancada. Não use para peça nova nem para ajuste só escrito.
tipo: skill
assuntos: [modelagem]
vigencia: vigente
substitui: []
apoia-se: [criar-peca]
abertura: descricao
---

# Absorver o ajuste da bancada

Vale a ficha de `npm run lugar -- <peça>`.

O contrato desta rodada (o que o arquivo salvo contém, por que a tolerância é
meio milímetro e o que `ORIGENS` exige) está em
`docs/modelar/usar/AJUSTE-DA-BANCADA.md`. O que sai é a receita reescrita, sem
nenhum resíduo do gesto.

## O que é proibido

Não escreva id de vértice, índice de array nem posição de passo no arquivo
salvo. Se o ajuste só puder ser expresso assim, a rodada para e você diz isso à
pessoa; não invente uma camada de correções por cima da receita.

Não afrouxe a tolerância para uma rodada passar. Se o ajuste não couber nela,
quem muda é a receita.

Não acrescente parâmetro sem dizer de onde ele veio.

## Fluxo

1. Guarde o arquivo na pasta da peça e meça, no caminho que o primeiro comando
   imprime, onde a receita está em relação ao que a pessoa deixou:

   ```bash
   npm run absorver -- <ajuste.json> --receita=<peca> --guardar
   npm run absorver -- <ajuste guardado> --receita=<peca>
   ```

   A saída diz, parte por parte, quanto o centro e as dimensões estão fora, em
   milímetro, e marca com `->` quem não cabe na tolerância. Comece lendo os
   gestos no topo: eles dizem quais cantos a pessoa puxou e para onde.

2. Decida o que cada gesto significa na receita. Antes de decidir, na primeira
   rodada, leia `.claude/skills/absorver-ajuste-da-bancada/references/gesto-e-receita.md`.
   Quando duas leituras couberem na medida, pergunte à pessoa; quando só uma
   couber, resolva e diga qual escolheu.

3. Reescreva `TABELA`, `derivar` e `gerarPassos`. Prefira mexer em número que já
   existe. Parâmetro novo precisa de entrada em `ORIGENS` dizendo de onde ele
   saiu: medição, norma, padrão de fabricação ou "ajuste da pessoa na bancada, <data>".

4. Meça de novo com o mesmo comando até dar `CHEGOU`. Se as rodadas pararem de
   convergir, ou se acertar exigir termos sem significado físico, pare e leve o
   caso à pessoa.

5. Olhe a peça. Medida dentro da tolerância não aprova forma:

   ```bash
   npm run bancada -- <peca> --vistas=isometrica,frontal,direita,superior --cores
   ```

6. Grave a absorção com `--gravar` no comando de medir e faça o commit da receita
   e do ajuste juntos. A receita mudou, e a rodada dela é a do crítico, no laço:
   a última linha do comando diz o lugar seguinte.

7. Quem conduz roda `npm run gates` antes do envio.

## O que esta rodada não decide

Não decide se a forma ficou boa: quem aprova forma é a pessoa. Não decide
modelar peça nova: para isso vale `.claude/skills/criar-peca/SKILL.md` e o laço
de modelagem. E não trata de pedido escrito sem gesto na bancada, que é ajuste
comum de parâmetro.
