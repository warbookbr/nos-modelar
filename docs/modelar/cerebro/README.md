# O mapa do Cérebro

O Cérebro entrega à IA a ficha do lugar em que o trabalho está. O lugar se lê dos fatos gravados na pasta da peça, e a ficha junta a instrução, as ferramentas, o estado da parte em foco e as decisões em vigor daquele lugar. Este mapa diz quais lugares existem, como se sabe em qual deles a peça está e quais técnicas têm folha. Aprovado pela pessoa em 2026-12-21: "Aprovado" (por: brigsd, 2026-12-21); as técnicas `embutido-rente`, `arranjo` e `subdivisao` entraram depois da reflexão: "sim, pode acrescentar as três e prosseguir" (por: brigsd, 2026-12-21). O plano é o [Cérebro por etapa e técnica](../planos/2026-12-21-cerebro-por-etapa-e-tecnica.md).

## As etapas

As etapas são as mesmas para qualquer peça.

| Etapa | O que se faz | Fato que leva à seguinte |
| --- | --- | --- |
| `alinhar` | entender o objeto com a pessoa e escrever o `PLANO` da receita | o `PLANO` completo e o aceite da pessoa gravado |
| `referencia` | preparar a prancha ou o contorno da imagem, quando a peça tem imagem | a prancha da referência gravada e conferida |
| `escolher-forma` | mostrar as opções lado a lado quando ficou uma escolha em aberto | a escolha da pessoa gravada |
| `modelar-parte` | construir a parte em foco pela técnica dela | a parte com geometria e o pacote da rodada gerado |
| `criticar` | o crítico olha as vistas sem a história da construção | o veredito do crítico registrado na rodada |
| `decidir` | a pessoa vê o resultado e aprova, pede mudança ou escolhe | a decisão da pessoa gravada |
| `montar` | encaixar as partes, quando a peça tem várias | a montagem conferida |
| `absorver-ajuste` | levar à receita o que a pessoa ajustou à mão na bancada | o ajuste absorvido na `TABELA` |
| `exportar` | gerar o arquivo para o destino | o arquivo exportado e conferido |
| `fechada` | nada pendente | uma decisão nova da pessoa reabre a peça |

Os dois lugares de borda são `fora-do-mapa`, para o trabalho que não é modelagem de peça (ferramenta, documento, plano), e `situacao-irregular`, para a pasta cujos fatos se contradizem.

## Os papéis

Cada etapa serve um ou mais papéis, e a ficha muda com o papel só onde o que se entrega muda: quem conduz, o modelador, o crítico e o desenhista de prancha ou contorno. A ficha do crítico nunca traz a história da construção.

## As técnicas

A técnica de cada parte é escolhida no alinhamento e gravada no `PLANO`, no campo `tecnicas`, com nomes desta lista e a principal primeiro; a prosa de `tecnica` continua ao lado, para quem lê. Na etapa `modelar-parte`, a ficha junta o texto da etapa com a folha de cada técnica da parte em foco. A parte de família diz também a técnica de dentro da família, porque a folha de `familia` sozinha não ensina a forma.

| Técnica | Para quê |
| --- | --- |
| `primitivas` | caixa, cilindro, caixa chanfrada, encostadas por relação |
| `extrusao` | um perfil 2D puxado ao longo de um eixo |
| `revolucao` | um perfil girado em torno de um eixo |
| `intersecao-pelas-vistas` | o sólido comum às silhuetas de duas ou três vistas |
| `perfil-varrido` | seções que variam ao longo de um trilho |
| `chapa-de-lataria` | superfície livre de carroceria ou carenagem |
| `familia` | a peça gerada por uma família de `procedural/familias/` |
| `acabamento` | chanfro, furo, recorte e a costura arredondada entre corpos, junto de qualquer outra |
| `embutido-rente` | a peça que enche um recorte da superfície, com a face de fora na face de quem foi recortado (vidro, farol, lanterna) |
| `arranjo` | a mesma parte repetida em volta de um eixo ou ao longo de uma linha (raios, parafusos) |
| `subdivisao` | a malha suavizada por subdivisão |

## A regra do lugar

O lugar se lê só de arquivos da pasta da peça, sem executar a receita, nesta ordem, valendo a primeira regra que casa. A conversa não entra na leitura. O aceite do alinhamento é a seção "Aceite" do `ALINHAMENTO.md`, como o `fluxo:objeto` já o lê. A decisão da pessoa sobre a forma fica em `rodadas/decisoes-da-pessoa.json`, ou, na montagem, nos aceites por instância de `montagem.etapas.json`.

1. Contradição entre fatos (rodada sem aceite, montagem que cita parte sem receita, `sem-rodada.json` com um hash que não é o da receita): `situacao-irregular`, com o fato que falta.
2. Sem pasta da peça, sem `receita.js` ou sem `PLANO`: `alinhar`.
3. `PLANO` pronto sem o aceite: `alinhar`, com a ficha que pede só o aceite.
4. Referência de papel `principal` em `referencias/papeis.json` sem a prancha gravada: `referencia`.
5. Esboço com `emAberto: true` e sem `escolha` gravada: `escolher-forma`.
6. Ajuste em `rodadas/ajustes/` sem a marca do hash da receita que o absorveu: `absorver-ajuste`.
7. Sem rodada, ou com a receita mudada desde a última rodada (o hash da receita contra o da rodada e o de `sem-rodada.json`): `criticar`.
8. Rodada parada no limite, sem convergência ou pausada pela pessoa: `decidir`.
9. A última rodada aponta defeito numa parte, ou uma parte do `PLANO` não está nas partes da última rodada: `modelar-parte`, com o foco nessa parte, na ordem do `PLANO`.
10. A última rodada fechou e a forma não tem a decisão da pessoa gravada: `decidir`.
11. A peça tem `montagem.json` e alguma instância citada não tem o aceite da forma atual, como `npm run etapas -- <montagem> --auditar` confere: `montar`.
12. O `PLANO` declara `destino` (formato e caminho do arquivo) e o arquivo não existe: `exportar`. Sem `destino`, a etapa é pulada.
13. Nenhuma das anteriores: `fechada`.

Na pasta de peça feita de partes (`montagem.json` e `partes/`), o alinhamento e as referências se leem na raiz, e as regras 3 a 10 se aplicam a cada parte que a montagem cita, na ordem das `etapas` do `montagem.json`. O primeiro lugar que não for `fechada` é o lugar da peça, com o foco naquela parte; só com todas fechadas a regra 11 se aplica. A parte que a montagem não cita fica de fora.

A etapa de rascunho do `fluxo:objeto` entra em `escolher-forma`: o esboço é uma das formas de mostrar opções.

## A ferramenta do lugar

`npm run lugar -- <peça>` lê só arquivos e responde em uma linha com o lugar, o número da regra que casou, a parte em foco e o fato que falta, com `--json` para montar a ficha. Ela reaproveita as leituras de `tools/modelar/fluxo-do-objeto.mjs` e `tools/modelar/leitura-das-rodadas.mjs`, e um teste fixa o lugar de quatro peças: o carro de base em `decidir`, a garrafa de vidro em `alinhar` pelo aceite, o braço robótico na primeira parte aberta da montagem e a roda esportiva em `decidir`.

Depois da linha vem a ficha do lugar, quando já escrita. A de `alinhar` tem duas versões, a [inteira](etapas/alinhar.md) e a que [pede só o aceite](etapas/alinhar-aceite.md), da regra 3. O que a ficha cita sem trazer se pede por `npm run abrir -- <nome>`. A lista de técnicas que o `PLANO` aceita mora em `src/autoria/tecnicas-de-parte.js`, e o mesmo teste a confere contra a tabela acima.

## A reflexão deste nó

O mapa passou pela reflexão crítica em 2026-12-21, aplicado às quatro peças acima por quem não o escreveu. Os achados e o que se fez com cada um estão no [banco de provas](../banco-de-provas/cerebro-por-etapa-2026-12-21/README.md).
