# O mapa do Cérebro

O Cérebro entrega à IA a ficha do lugar em que o trabalho está. O lugar se lê dos fatos gravados na pasta da peça, e a ficha junta a instrução, as ferramentas, o estado da parte em foco e as decisões em vigor daquele lugar. Este mapa diz quais lugares existem, como se sabe em qual deles a peça está e quais técnicas têm folha. Aprovado pela pessoa em 2026-12-21: "Aprovado" (por: brigsd, 2026-12-21); as técnicas `embutido-rente`, `arranjo` e `subdivisao` entraram depois da reflexão: "sim, pode acrescentar as três e prosseguir" (por: brigsd, 2026-12-21). O plano é o [Cérebro por etapa e técnica](../planos/2026-12-21-cerebro-por-etapa-e-tecnica.md).

## As etapas

As etapas são as mesmas para qualquer peça.

| Etapa | O que se faz | Fato que leva à seguinte |
| --- | --- | --- |
| `alinhar` | entender o objeto com a pessoa e escrever o `PLANO` da receita | o `PLANO` completo e o aceite da pessoa gravado |
| `referencia` | preparar a prancha ou o contorno da imagem, quando a peça tem imagem | a prancha da referência gravada e conferida |
| `escolher-forma` | mostrar as opções lado a lado quando ficou uma escolha em aberto | a escolha da pessoa gravada |
| `modelar-parte` | construir a parte em foco pela técnica dela | todas as partes do `PLANO` com passo na receita, e a receita diferente da última rodada |
| `criticar` | o crítico olha as vistas sem a história da construção | o veredito do crítico registrado na rodada |
| `decidir` | a pessoa vê o resultado e aprova, pede mudança ou escolhe | a decisão da pessoa gravada |
| `montar` | encaixar as partes, quando a peça tem várias | o encaixe de cada uma aceito pela pessoa e o conjunto auditado |
| `absorver-ajuste` | levar à receita o que a pessoa ajustou à mão na bancada | o ajuste absorvido na `TABELA` |
| `exportar` | gerar o arquivo para o destino | o registro da exportação, com o arquivo conferido |
| `fechada` | nada pendente | uma decisão nova da pessoa reabre a peça |

Os dois lugares de borda são `fora-do-mapa`, para o trabalho que não é modelagem de peça (ferramenta, documento, plano), e `situacao-irregular`, para a pasta cujos fatos se contradizem.

O passo escrito não prova geometria: `criticar` começa pela medida, e a receita que ela reprova volta a `modelar-parte` com a rodada registrada sem veredito. O pacote da rodada é entrega de `modelar-parte`, e não o fato que leva adiante. Aprovado pela pessoa: "sim, aprovo e pode seguir assim" (por: brigsd, 2026-12-21).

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

O lugar se lê só de arquivos da pasta da peça, nesta ordem, valendo a primeira regra que casa. A receita é aberta para ler o `PLANO` e a lista de passos, sem executar os passos. A conversa não entra na leitura. O aceite do alinhamento é a seção "Aceite" do `ALINHAMENTO.md`, que `npm run alinhamento` grava. "Decisão" é a gravada para a última rodada em `rodadas/decisoes-da-pessoa.json`, com o efeito `aceita`, `muda` ou `pausa`; sem ela, o aceite vigente da instância em `montagem.etapas.json` vale como `aceita`, desde que seja da receita de hoje. O aceite gravado antes de 2026-12-22 não guardava de que receita era, e vale como está. Havendo os dois, vale o de dia mais novo; no mesmo dia vale a decisão gravada, porque um pedido de mudança perdido custa mais do que um aceite repetido, e ela se troca com `--substituir`.

O nome sem pasta não é lugar: a ferramenta o recusa e lista os nomes parecidos, e com `--nova` responde pela regra 2. Sem nome nenhum, a resposta é `fora-do-mapa`.

1. Um JSON da pasta não se lê, há rodada gravada sem o aceite do alinhamento, o `sem-rodada.json` está malformado, ou o `destino` pede o objeto montado e não há `montagem.json`: `situacao-irregular`, com o arquivo e o fato que falta.
2. Falta a receita, a receita de uma peça que a montagem cita, o `montagem.json` numa pasta com `partes/`, ou o `PLANO` completo; ou, enquanto não há aceite, falta `tecnicas` em alguma parte, a tabela de medidas ou a lista de partes do `ALINHAMENTO.md`, o papel de alguma imagem em `referencias/papeis.json`, ou o campo `mede` de uma imagem de apoio, com as medidas que só ela mostra ou vazio: `alinhar`, com a ficha inteira e o foco na primeira peça em que falta.
3. Nada disso falta e o aceite da pessoa não está gravado: `alinhar`, com a ficha que pede só o aceite.
4. Uma referência em uso não tem o que se cobra dela, gravado e fechado por nota do crítico ou por aceite da pessoa: `referencia`. De toda imagem de papel `principal` se cobram o contorno e a prancha; da de `apoio` com medidas em `mede`, só o contorno; das outras, nada. Os contornos vêm antes da prancha. O fechamento vale para o desenho julgado: o contorno que muda reabre a série dele e a da prancha que o usa, a prancha que muda reabre a dela, e a rodada de antes de se guardar o que foi julgado continua valendo. O contorno passa por rodadas quando existe `<imagem>.regioes.json`, e a prancha, quando existe `<imagem>.prancha.json`; as rodadas gravadas valem como prova disso mesmo sem esses arquivos. A prancha feita por `<imagem>.prancha.mjs`, ou gravada sem as escolhas, vale só pelo arquivo, e assim também o contorno gravado sem as regiões.
5. Um esboço tem `emAberto: true` e não tem em `escolha` uma das opções dele, com quem escolheu, a data e as palavras, que `npm run escolha` grava: `escolher-forma`. O aceite do alinhamento vale com a escolha em aberto, que a ficha dele manda dizer à pessoa; ela se faz depois da referência e antes de modelar.
6. Um ajuste em `rodadas/ajustes/` não tem em `absorvidoPor` o hash da receita que o absorveu: `absorver-ajuste`.
7. Uma parte do `PLANO` não tem na receita um passo que lhe dê o nome (`parte`, ou `divisaoPorContorno` na região de uma chapa): `modelar-parte`, com o foco na primeira delas, na ordem do `PLANO`. A pausa da pessoa sobre a receita de hoje vale antes, pela regra 9.
8. A receita de hoje não foi declarada sem rodada, e não há rodada, ou a receita mudou desde a última, ou a última passou nas medidas e não tem veredito nem decisão: `criticar`.
9. A última rodada é da receita de hoje e a decisão sobre ela é `pausa`; ou não há decisão, todas as partes do `PLANO` estão na rodada, e ela fechou ou o laço parou no limite ou sem convergência: `decidir`.
10. A última rodada é da receita de hoje e a decisão sobre ela é `muda`; ou não há decisão e nenhum caso da regra 9 vale (medida reprovada, parte ausente, defeito ou nota abaixo da mínima): `modelar-parte`, com o foco na primeira parte citada pela decisão ou pela rodada, na ordem do `PLANO`, ou na peça inteira quando nenhuma é citada.
11. A peça tem `montagem.json` e, na ordem de montagem, alguma instância não tem aceite vigente, ou o aceite dela é de outra receita, de outra vizinha ou de outro lugar no `montagem.json`; ou todas estão aceitas e falta a auditoria do conjunto de hoje em `montagem.conferencia.json`: `montar`. A mudança que não mexeu na forma nem no encaixe se confere pela medida, sem novo aceite da pessoa. O objeto cujos aceites são todos de antes de 2026-12-22 não tem a auditoria cobrada.
12. O `PLANO` declara `destino` (formato e caminho do arquivo) e o `exportacao.json` ao lado da receita não registra a exportação desse destino a partir das fontes de hoje: `exportar`. O arquivo não é versionado, e por isso quem conta é o registro. Sem `destino`, a etapa é pulada.
13. Nenhuma das anteriores: `fechada`. Uma decisão `muda` sobre a última rodada reabre a peça pela regra 10.

A receita de hoje está declarada sem rodada quando o `sem-rodada.json` traz o hash dela e nenhuma rodada é dela; então as regras 8 a 10 não se aplicam. A mudança ou a pausa que a pessoa pede depois de declarar se grava na própria declaração e vale nas regras 9 e 10 como a decisão de uma rodada, sem comparar datas. A declaração de uma receita anterior não é irregular: a peça cai na regra 8.

A mudança do `PLANO` depois do aceite não o invalida: a ficha manda perguntar de novo à pessoa. A receita que mudou só no texto volta a `criticar`, e a saída, se a pessoa quiser, é o `sem-rodada.json`.

Na pasta de peça feita de partes (`montagem.json` e `partes/`), o alinhamento e as referências se leem na raiz, e as regras 6 a 10 se aplicam a cada peça que a montagem cita, na ordem das `etapas` do `montagem.json`. O primeiro lugar que não for `fechada` é o lugar do objeto, com o foco naquela peça; só com todas fechadas a regra 11 se aplica. A peça que a montagem não cita fica de fora.

A etapa de rascunho do `fluxo:objeto` entra em `escolher-forma`: o esboço é uma das formas de mostrar opções.

## A ferramenta do lugar

`npm run lugar -- <peça>` lê só arquivos e responde em uma linha com o lugar, o número da regra que casou, a parte em foco e o fato que falta, com `--json` para montar a ficha. Ela reaproveita as leituras de `tools/modelar/fluxo-do-objeto.mjs` e `tools/modelar/leitura-das-rodadas.mjs`. Um teste prova cada regra numa peça montada para ela e confere que toda peça do acervo recebe um lugar deste mapa.

Depois da linha vem a ficha do lugar, quando já escrita. A de `alinhar` tem duas versões, a [inteira](etapas/alinhar.md) e a que [pede só o aceite](etapas/alinhar-aceite.md), da regra 3. O que só serve a [alguns objetos](alinhar-quando-serve.md), como o mecanismo, se pede pelo nome, e a seção do objeto de várias peças entra sozinha quando a pasta já as tem. O que a ficha cita sem trazer se pede por `npm run abrir -- <nome>`, inclusive o [exemplo de alinhamento](exemplo-de-alinhamento.md). A de `modelar-parte` muda com o papel: a do [modelador](etapas/modelar-parte.md) sai com `--papel=modelador` e termina com a folha de cada técnica da parte em foco, e a de [quem conduz](etapas/modelar-parte-conduzir.md) traz a mensagem do despacho. Quando a rodada cita várias partes, `--parte=<nome>` pede a ficha de cada uma antes de a receita mudar. Na peça de montagem, as duas trazem ainda as peças já construídas que se ligam a ela, com as portas, e a seção delas em [o encaixe entre peças](encaixe-entre-pecas.md). A mesma opção traz a ficha de `modelar-parte` com a peça já em `criticar`, enquanto a receita de hoje não tem rodada.

A etapa `referencia` tem quatro fichas. A de [quem conduz](etapas/referencia-conduzir.md) diz em que ponto a imagem está e traz só o passo de agora, com a mensagem do despacho; a do desenhista é a do [contorno](etapas/referencia-contorno.md) ou a da [prancha](etapas/referencia-prancha.md), conforme o que falta desenhar; a do [crítico](etapas/referencia-critico.md) traz o alvo, o desenho e o roteiro dele, sem semente, nota nem o que mudou. O ponto sai de `tools/cerebro/referencia.mjs`: por desenhar, por criticar ou à espera da pessoa, no contorno de cada imagem em uso e depois na prancha. O defeito de forma visto na prancha volta ao contorno. O apoio que diz em `mede`, no `papeis.json`, as medidas que só ele mostra também passa pelo contorno, e o fechamento só vale para o desenho que foi julgado.

A ficha de [`escolher-forma`](etapas/escolher-forma.md) mostra as opções do `.esboco.json` em aberto, e `npm run escolha` grava nele a opção da pessoa.

A ficha de [`criticar`](etapas/criticar.md) é de quem conduz. A do crítico é o `pedido.md` que `npm run vistas:critica` grava com o pacote: ele só lê arquivos, o pacote mora fora da pasta da peça, e o pedido já traz a forma prometida, os critérios e as imagens. O que a pessoa aceitou diferente da referência entra nele como forma combinada, declarada em `CRITICA` na receita, sem dizer que houve rodada. A partir da segunda rodada, as vistas isoladas são as das partes que mudaram ou têm defeito, mais até duas que ficaram iguais, sem dizer qual é qual. Fora a escolha dessas vistas e o número na pasta do pacote, o pedido é o mesmo com e sem as rodadas, e um teste o prova. A de [`decidir`](etapas/decidir.md) traz o caso, as saídas da parada e o comando que grava a resposta da pessoa, e a de [`absorver-ajuste`](etapas/absorver-ajuste.md), o arquivo do ajuste nos comandos. Os comandos que gravam a rodada, a decisão e a absorção terminam com a linha do lugar.

A ficha de [`montar`](etapas/montar.md) traz só o passo de agora: a peça a fixar, a peça que mudou depois do aceite, ou a auditoria. A peça ainda por modelar não chega a ela, porque as regras 7 a 10 vêm antes. A de [`exportar`](etapas/exportar.md) diz o destino declarado e o comando que o gera, `npm run exportar:destino`, e a de [`fechada`](etapas/fechada.md) diz que não há passo e quais são as portas. As bordas também têm ficha: [`situacao-irregular`](etapas/situacao-irregular.md), com o arquivo e o conserto do caso, e [`fora-do-mapa`](etapas/fora-do-mapa.md), que sai de `npm run lugar` sem nome. O que o lugar lê nelas está em `tools/cerebro/montar-e-exportar.mjs`.

As folhas moram em `tecnicas/`, uma por técnica, e toda técnica da lista tem a sua: [`revolucao`](tecnicas/revolucao.md), [`intersecao-pelas-vistas`](tecnicas/intersecao-pelas-vistas.md), [`acabamento`](tecnicas/acabamento.md), [`primitivas`](tecnicas/primitivas.md), [`extrusao`](tecnicas/extrusao.md), [`arranjo`](tecnicas/arranjo.md), [`embutido-rente`](tecnicas/embutido-rente.md), [`perfil-varrido`](tecnicas/perfil-varrido.md), [`subdivisao`](tecnicas/subdivisao.md), [`chapa-de-lataria`](tecnicas/chapa-de-lataria.md) e [`familia`](tecnicas/familia.md). Um teste cobra a folha de cada técnica, executa o trecho dela e cobra que ele feche a malha.

A lista de técnicas que o `PLANO` aceita mora em `src/autoria/tecnicas-de-parte.js`, e o mesmo teste a confere contra a tabela acima.

## A reflexão deste nó

O mapa passou pela reflexão crítica em 2026-12-21, aplicado ao carro de base, à garrafa de vidro, ao braço robótico e à roda esportiva por quem não o escreveu. Os achados e o que se fez com cada um estão no [banco de provas](../banco-de-provas/cerebro-por-etapa-2026-12-21/README.md).
