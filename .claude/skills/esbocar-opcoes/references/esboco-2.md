# O esboço 2.0

A pessoa entende forma vendo, e não lendo medidas. As opções saem das operações do núcleo, as mesmas que a peça usa, e por isso mostram o que a peça consegue ser.

Este apoio vale quando a peça ainda não existe, ou a escolha é de forma e não de valor, antes de escrever o primeiro `.esboco.json` ou `.esboco.mjs`. A referência dos campos está no README do esboço 2.0, em `modulos/esboco-nucleo/README.md`.

Cada opção é uma pequena receita do núcleo, com `passos` crus (todo o catálogo, as gaiolas, `aberturaPorContorno`, as famílias por `chamar`), `topo` com os pontos nomeados e o atalho `formas`, que posiciona formas simples por relação. O exemplo é `docs/modelar/banco-de-provas/esboco-pelo-nucleo-2026-11-05/farol-na-chapa.esboco.mjs`. Os `.esboco.json` de opções de forma escritos antes do 2.0 abrem sem reescrita.

## O atalho de formas

O esboço é em milímetro. Cada forma tem `id` e o gerador, `op` e `args` de um gerador do catálogo ou `ajudante` e `args` de uma gaiola, e a posição sai da malha das outras, sem conta: `encosta: { id, lado }` leva a forma até tocar a outra, `alinha: { "+z": "corpo" }` a deixa rente a uma face, `centro` aceita a âncora `"corpo.+y"`, e `rotacao` com `pivo` gira na junta. `npm run esboco:nucleo -- --ajuda` traz o resto e um exemplo.
