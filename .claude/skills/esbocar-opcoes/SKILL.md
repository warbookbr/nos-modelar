---
name: esbocar-opcoes
description: Mostra à pessoa as opções de forma em disputa, lado a lado, feitas pelas operações da peça (esboço 2.0 ou variantes da receita), e pergunta qual se parece mais. Use quando houver escolha de forma. Não use para a peça final.
tipo: skill
assuntos: [modelagem, critica]
vigencia: vigente
substitui: []
apoia-se: [critico-visual]
abertura: roteiro
---

# Esboçar opções de forma

Sempre que houver uma escolha de forma (em pé ou deitado, a ponta em bico ou
arredondada), mostre as opções em imagem em vez de descrevê-las em texto.

## Passos

1. Procure a escolha no ALINHAMENTO e no PLANO da receita; se já está
   registrada como decisão da pessoa, siga-a sem mostrar as opções.
2. Antes de escrever, decida por escrito, o
   que está em disputa e o que fica igual em todas as opções, quantas opções
   (duas ou três, cada uma com uma diferença que se vê), a vista que mostra a
   diferença e a parte da peça que entra. Esboce só o que está em disputa. A
   opção que o núcleo recusa, com o motivo, não é opção para a peça.
3. Quando a peça já existe e a escolha é de valores (a espessura do tampo, o
   raio da ponta, a altura do vão), declare as opções como variantes da
   receita: a receita exporta `VARIANTES: [{ nome, nota, tabela: { chave: valor } }]`,
   cada variante troca valores da `TABELA`, e `npm run variantes -- <peça>`
   roda a receita com cada troca e junta as capturas numa imagem, com a mesma
   câmera. Antes de escrever `VARIANTES` na receita, leia
   `.claude/skills/esbocar-opcoes/references/variantes.md`.
4. Quando a peça ainda não existe, ou a escolha é de forma e não de valor,
   escreva um esboço do 2.0, em milímetro, e rode
   `npm run esboco:nucleo -- <arquivo>`; o arquivo é um `.esboco.json` ou um
   módulo `.mjs` cujo default é o esboço, para a opção que precisa de código.
   Antes de escrever o primeiro `.esboco.json` ou `.esboco.mjs`, leia
   `.claude/skills/esbocar-opcoes/references/esboco-2.md`.
5. Antes de mostrar, `--so-montar` monta e confere as receitas e
   imprime, por opção, as partes, a caixa em milímetro e o relato de contatos,
   sem abrir a bancada; `--estrito` recusa a travessia que a forma não declarou
   em `contato`. Depois rode sem ele, abra a imagem com `Read` e confira que
   cada opção mostra a diferença, que a câmera é a mesma (a ferramenta imprime
   onde a caixa comum caiu) e que nada foi cortado. Quando a escolha é de medida, meça a malha
   (`--so-montar` dá a caixa; `npm run descrever` dá o resto) em vez de confiar
   na imagem.
6. Rascunho que segue referência: antes de mostrar, rode
   `npm run conferir:vistas` (com prancha, a leitura combinada com `--modelo`)
   e leve cada `pedido.md` a um crítico.
7. Mostre à pessoa a referência e a imagem das opções juntas, uma frase curta
   por opção dizendo o que muda entre elas, e termine com a pergunta "qual se
   parece mais com o objeto?". A resposta vira decisão escrita no PLANO, como
   na skill `.claude/skills/alinhar-modelagem/SKILL.md`, e a variante escolhida
   vira o valor da `TABELA`.

