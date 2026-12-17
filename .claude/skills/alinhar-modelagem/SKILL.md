---
name: alinhar-modelagem
description: Conduz o alinhamento antes de modelar: levanta com a pessoa objeto, referências, escala, partes, contatos e critérios de reprovação, e fecha no PLANO da receita. Use ANTES de qualquer passo de peça nova. Não use para ajustar peça já modelada.
tipo: skill
assuntos: [modelagem, processo]
vigencia: vigente
substitui: []
apoia-se: []
abertura: roteiro
---

# Alinhar antes de modelar

## Regras

- Escreva cada coisa decidida direto no `PLANO`, na hora em que se decide.
- Uma pergunta por vez; à resposta vaga, ofereça duas opções concretas.
- Escolha de forma vai lado a lado pela skill `esbocar-opcoes`, com a foto.
- Não modele no meio da rodada nem escolha operação do motor; a técnica entra como descrição curta.
- Todo corpo que se distingue na referência vira parte; o que ficar de fora fica por decisão escrita.
- Confira orientação de extremidade e eixo de junta contra a imagem e o movimento, não contra o que parece natural.
- Não trate como linha de base um veredito que reprova: corrija-o ou declare-o com a decisão da pessoa.

## Passos

1. `npm run receita:esqueleto -- <peça> [--objeto=<texto>] [--escala=<medida>:<mm>] [--partes=a,b,c]`. A peça nasce como PASTA: `procedural/pecas/<peça>/receita.js` e `referencias/` (a `sobreposicao`; estudo em `referencias/locais/`, só os derivados versionados).
2. Pergunte como o objeto funciona e em que ordem se monta; para cada parte, qual anterior ela toca, por qual superfície e com que folga.
3. Com imagem, abra com `Read`, diga o que vê corpo por corpo, peça correção e, antes de modelar, confira por medida a referência de cada parte por `criar-peca/references/referencia-e-rodadas.md`.
4. Perguntas fixas, nesta ordem: `objeto` (o recorte); `referencias` (vista de cada uma); `escala` (medida real em mm; divergência entre vistas acima de 5% vai à pessoa); `partes` (cada item do `ALINHAMENTO.md` com o nome da pasta `partes/<peça>/`); grau de realismo; forma e técnica por parte; `contatos` e `separados` (com `folgaMinima` em metros e motivo); `criteriosDeReprovacao` (frases verificáveis). Em mecanismo, o curso de cada movimento.
5. `node tools/modelar/perguntas-do-alinhamento.mjs <peça>` (sem receita, `--familia <família>`); escreva no `PLANO` a resposta de cada pergunta impressa.
6. Feche o `PLANO` com os cinco campos, os `contatos` ao lado e `familia`, `familiaProcedural` ou `lataria` quando couber, e `medidas`.
7. Rode e mostre `npm run guarda:acervo` (peça em arquivo solto reprova em `npm run guarda:acervo`); leia em voz alta o que ficou escrito e pergunte se é isso.

## Sem pessoa na rodada

O agente despachado não pergunta; escreve o `ALINHAMENTO.md` e põe cada escolha que a referência não decide em `## Decisões que dependem da pessoa`, com a recomendação. Não escreve `## Aceite`, mesmo que o brief diga que a pessoa vai concordar. Só vale como aceite a linha de `## Aceite` com data e palavras da pessoa, ou a delegação escrita por ela.

## Parar

Não escreva passo nem julgue resultado; se você conduziu a rodada, não é você quem aprova o que sair dela.

## Apoios

- `references/imagem-e-escala.md`: ao abrir a primeira imagem de referência.
- `references/pasta-e-plano.md`: depois do `receita:esqueleto`.
- `references/familia-e-lataria.md`: ao rodar `perguntas-do-alinhamento`.
- `references/sem-pessoa.md`: ao escrever o `ALINHAMENTO.md`.
