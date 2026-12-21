# Cérebro por etapa e técnica — as reflexões dos nós

Provas do plano [Cérebro por etapa e técnica](../../planos/2026-12-21-cerebro-por-etapa-e-tecnica.md). Cada nó do mapa passa por uma reflexão crítica feita por quem não o escreveu, que o percorre em peças reais e diz onde ele não é prático; aqui fica o que foi achado e o que se fez.

## Decisão Agent-First

A ferramenta do lugar é ENVOLVER: lê os fatos que a peça já grava, pelas leituras de `fluxo-do-objeto.mjs` e `leitura-das-rodadas.mjs`, sem registro paralelo. As fichas e as folhas de técnica são USAR DIRETO pela IA, em texto inteiro. As ferramentas existentes são REFATORAR só no retorno, na fatia 4.

## O mapa, 2026-12-21

O crítico aplicou a regra do lugar ao carro de base, à garrafa de vidro, ao braço robótico e à roda esportiva. Na primeira versão o carro caía em `decidir`, a garrafa em `alinhar`, o braço em `alinhar` por engano (o mapa não conhecia peça feita de partes) e a roda em `alinhar` ou `situacao-irregular`, quando o certo era `decidir`, porque a pessoa pausou o laço.

| Achado | O que se fez |
| --- | --- |
| faltava a peça sem rodada ou com a receita mudada desde a última rodada | regra 7, pelo hash da receita contra a rodada e `sem-rodada.json` |
| faltavam as paradas por limite, sem convergência e pausa | regra 8, que leva a `decidir` |
| o mapa não conhecia peça feita de partes | a leitura percorre as partes citadas pela montagem, na ordem das etapas |
| as regras 4 e 5 liam fatos que nenhum arquivo grava | o esboço ganha `emAberto` e `escolha`, e o ajuste passa a morar em `rodadas/ajustes/` com a marca da absorção; os dois campos entram com as fichas dessas etapas |
| as regras 9 e 10 não nomeavam o fato | a montagem conferida é o `etapas --auditar`; o `PLANO` ganha `destino` opcional |
| a referência casava com imagens de caráter | a regra lê o papel `principal` de `referencias/papeis.json` |
| o aceite e a decisão da pessoa não tinham lugar nomeado | a seção "Aceite" do `ALINHAMENTO.md` e `rodadas/decisoes-da-pessoa.json` |
| a regra da parte sem geometria pedia executar a receita | compara as partes da última rodada com `PLANO.partes` |
| a etapa de rascunho do fluxo não estava no mapa | entra em `escolher-forma` |
| a técnica é prosa, uma parte usa várias e quatro gestos ficavam de fora | campo `tecnicas` com nomes da lista; `embutido-rente`, `arranjo` e `subdivisao` aprovados pela pessoa, e a costura arredondada dentro de `acabamento` |
| achar o lugar era trabalho manual sobre três ferramentas | a ferramenta `npm run lugar`, com teste que fixa o lugar das quatro peças, na fatia 2 |

Ficam para as fichas: o `fluxo:objeto` dá o carro por fechado sem decisão gravada e exige o rascunho, e o `rodada-de-modelagem --acao` não entende a raiz de uma peça feita de partes; as duas ferramentas passam a dizer o mesmo que o mapa quando a ferramenta do lugar entrar.
