# O mapa do Cérebro

O Cérebro entrega à IA a ficha do lugar em que o trabalho está. O lugar se lê dos fatos gravados na pasta da peça, e a ficha junta a instrução, as ferramentas, o estado da parte em foco e as decisões em vigor daquele lugar. Este mapa diz quais lugares existem, como se sabe em qual deles a peça está e quais técnicas têm folha. Aprovado pela pessoa em 2026-12-21: "Aprovado" (por: brigsd, 2026-12-21); as técnicas `embutido-rente`, `arranjo` e `subdivisao` entraram depois da reflexão: "sim, pode acrescentar as três e prosseguir" (por: brigsd, 2026-12-21). O plano é o [Cérebro por etapa e técnica](../decisoes/PLANOS-ENCERRADOS.md).

## As etapas

As etapas são as mesmas para qualquer peça.

| Etapa | O que se faz | Fato que leva à seguinte |
| --- | --- | --- |
| `alinhar` | entender o objeto com a pessoa e escrever o `PLANO` da receita | o `PLANO` completo e o aceite da pessoa gravado; na peça de gerador, o `PLANO` e o pedido |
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

A técnica de cada parte é escolhida no alinhamento e gravada no `PLANO`, no campo `tecnicas`, com nomes desta lista e a principal primeiro; a prosa de `tecnica` continua ao lado, para quem lê. Na etapa `modelar-parte`, a ficha junta o texto da etapa com a folha de cada técnica da parte em foco. A parte que uma família faz inteira leva só `familia`; outra técnica entra depois dela quando a receita acrescenta geometria.

| Técnica | Para quê |
| --- | --- |
| `primitivas` | caixa, cilindro, caixa chanfrada, encostadas por relação ([folha](tecnicas/primitivas.md)) |
| `extrusao` | um perfil 2D puxado ao longo de um eixo ([folha](tecnicas/extrusao.md)) |
| `revolucao` | um perfil girado em torno de um eixo ([folha](tecnicas/revolucao.md)) |
| `intersecao-pelas-vistas` | o sólido comum às silhuetas de duas ou três vistas ([folha](tecnicas/intersecao-pelas-vistas.md)) |
| `perfil-varrido` | seções que variam ao longo de um trilho ([folha](tecnicas/perfil-varrido.md)) |
| `chapa-de-lataria` | superfície livre de carroceria ou carenagem ([folha](tecnicas/chapa-de-lataria.md)) |
| `familia` | a peça gerada por uma família de `procedural/familias/` ([folha](tecnicas/familia.md)) |
| `acabamento` | chanfro, furo, recorte e a costura arredondada entre corpos, junto de qualquer outra ([folha](tecnicas/acabamento.md)) |
| `embutido-rente` | a peça que enche um recorte da superfície, com a face de fora na face de quem foi recortado (vidro, farol, lanterna) ([folha](tecnicas/embutido-rente.md)) |
| `arranjo` | a mesma parte repetida em volta de um eixo ou ao longo de uma linha (raios, parafusos) ([folha](tecnicas/arranjo.md)) |
| `subdivisao` | a malha suavizada por subdivisão ([folha](tecnicas/subdivisao.md)) |

Um teste cobra a folha de cada técnica, executa o trecho dela e confere esta lista contra a que o `PLANO` aceita, em `src/autoria/tecnicas-de-parte.js`.

## A regra do lugar

O lugar se lê só de arquivos da pasta da peça, nesta ordem, valendo a primeira regra que casa. A receita é aberta para ler o `PLANO` e a lista de passos, sem executar os passos. A conversa não entra na leitura. O aceite do alinhamento é a seção "Aceite" do `ALINHAMENTO.md`, que `npm run alinhamento` grava.

A decisão da pessoa sobre a forma é a gravada para a última rodada em `rodadas/decisoes-da-pessoa.json`, com o efeito `aceita`, `muda` ou `pausa`. O aceite do encaixe em `montagem.etapas.json` também vale como `aceita`, enquanto é da receita de hoje; o aceite sem o campo `fontes`, que diz de que receita ele é, vale como está. Havendo os dois, vale o de dia mais novo e, no mesmo dia, a decisão gravada, porque um pedido de mudança perdido custa mais do que um aceite repetido.

A mudança que não mexe na forma se resolve pela medida, na peça e na montagem, e a pessoa não responde de novo. Na peça, `--conferir` mede e grava em `rodadas/conferencia.json` que a última rodada vale para a receita de hoje, quando a malha e tudo o que o crítico lê continuam iguais; a rodada é então da receita de hoje nas regras abaixo.

O nome sem pasta não é lugar: a ferramenta o recusa e lista os nomes parecidos, e com `--nova` responde pela regra 2, com `--familia=<id>` quando um gerador a faz. Sem nome nenhum, a resposta é `fora-do-mapa`.

1. Um JSON da pasta não se lê, há rodada gravada sem o aceite do alinhamento em peça que não é de gerador, o `sem-rodada.json` está malformado, ou o `destino` pede o objeto montado e não há `montagem.json`: `situacao-irregular`, com o arquivo e o fato que falta.
2. Falta a receita, a receita de uma peça que a montagem cita, o `montagem.json` numa pasta com `partes/`, ou o `PLANO` completo; ou, enquanto não há aceite, falta `tecnicas` em alguma parte, a tabela de medidas ou a lista de partes do `ALINHAMENTO.md`, o papel de alguma imagem em `referencias/papeis.json`, ou o campo `mede` de uma imagem de apoio, com as medidas que só ela mostra ou vazio: `alinhar`, com a ficha inteira e o foco na primeira peça em que falta.
3. Nada disso falta e o aceite da pessoa não está gravado: `alinhar`, com a ficha que pede só o aceite.
4. Uma referência em uso não tem o que se cobra dela, gravado e fechado por nota do crítico ou por aceite da pessoa: `referencia`. De toda imagem de papel `principal` se cobram o contorno e a prancha; da de `apoio` com medidas em `mede`, só o contorno; das outras, nada. Os contornos vêm antes da prancha. O fechamento vale para o desenho julgado: o contorno que muda reabre a série dele e a da prancha que o usa, a prancha que muda reabre a dela, e a rodada de antes de se guardar o que foi julgado continua valendo. O contorno passa por rodadas quando existe `<imagem>.regioes.json`, e a prancha, quando existe `<imagem>.prancha.json`; as rodadas gravadas valem como prova disso mesmo sem esses arquivos. A prancha feita por `<imagem>.prancha.mjs`, ou gravada sem as escolhas, vale só pelo arquivo, e assim também o contorno gravado sem as regiões.
5. Um esboço tem `emAberto: true` e não tem em `escolha` uma das opções dele, com quem escolheu, a data e as palavras, que `npm run escolha` grava: `escolher-forma`. O aceite do alinhamento vale com a escolha em aberto, que a ficha dele manda dizer à pessoa; ela se faz depois da referência e antes de modelar.
6. Um ajuste em `rodadas/ajustes/` não tem em `absorvidoPor` o hash da receita que o absorveu: `absorver-ajuste`.
7. Uma parte do `PLANO` não tem na receita um passo que lhe dê o nome (`parte`, ou `divisaoPorContorno` na região de uma chapa): `modelar-parte`, com o foco na primeira delas, na ordem do `PLANO`. A pausa da pessoa sobre a receita de hoje vale antes, pela regra 9.
8. A receita de hoje não foi declarada sem rodada, e não há rodada, ou a última não é da receita de hoje, ou ela passou nas medidas e não tem veredito nem decisão: `criticar`.
9. A última rodada é da receita de hoje e a decisão sobre ela é `pausa`; ou não há decisão, todas as partes do `PLANO` estão na rodada, e ela fechou ou o laço parou no limite ou sem convergência: `decidir`.
10. A última rodada é da receita de hoje e a decisão sobre ela é `muda`; ou não há decisão e nenhum caso da regra 9 vale (medida reprovada, parte ausente, defeito ou nota abaixo da mínima): `modelar-parte`, com o foco na primeira parte citada pela decisão ou pela rodada, na ordem do `PLANO`, ou na peça inteira quando nenhuma é citada.
11. A peça tem `montagem.json` e, na ordem de montagem, alguma instância não tem aceite vigente, ou o aceite dela é de outra receita, de outra vizinha ou de outro lugar no `montagem.json`; ou todas estão aceitas e falta a auditoria do conjunto de hoje em `montagem.conferencia.json`: `montar`. A auditoria só é cobrada quando algum aceite traz o campo `fontes`.
12. O `PLANO` declara `destino` (formato e caminho do arquivo) e o `exportacao.json` ao lado da receita não registra a exportação desse destino a partir das fontes de hoje: `exportar`. O arquivo não é versionado, e por isso quem conta é o registro. Sem `destino`, a etapa é pulada.
13. Nenhuma das anteriores: `fechada`. Uma decisão `muda` sobre a última rodada reabre a peça pela regra 10.

### A peça de gerador

É a peça única cujo `PLANO` declara em `familiaProcedural` uma família registrada, em que a primeira técnica de toda parte é `familia` e todo passo com geometria sai da chamada da família que `derivar` devolve, e que não tem o aceite do alinhamento. O gerador já responde o que o alinhamento perguntaria, e por isso o aceite da pessoa é um só, o da forma, depois da imagem: "sim, aprovo a ficha curta e pode seguir" (por: brigsd, 2026-12-24). Na regra 2, o pedido em `referencias/alvo.md` entra no lugar do `ALINHAMENTO.md`; a regra 3 não casa; e na 9 a receita declarada sem rodada também cai em `decidir`, até uma decisão `aceita`.

O crítico passa uma vez. Na regra 9, a rodada com a medida aprovada e um veredito cai em `decidir` com a nota e os defeitos à vista, ainda que não tenha fechado; a que a medida reprovou segue a regra de sempre. A receita corrigida depois do crítico pede, na 8, uma rodada nova com a medida aprovada, sem outro veredito, e a resposta diz de que rodada é a imagem julgada. O pedido de mudança da pessoa recomeça a conta, e a rodada que o atende passa pelo crítico.

O pedido da linha do que um gerador faz, com uma forma que ele não tem, não se modela à mão: as fichas mandam parar e pedir um plano. O sem parentesco segue a geral.

A peça que ganha uma parte de outra técnica, ou um passo feito à mão, deixa de ser de gerador e volta a `alinhar`, ou a `situacao-irregular` se já tem rodada.

### Os casos de fronteira

A receita de hoje está declarada sem rodada quando o `sem-rodada.json` traz o hash dela e nenhuma rodada é dela; então as regras 8 a 10 não se aplicam. A mudança ou a pausa que a pessoa pede depois de declarar se grava na própria declaração e vale nas regras 9 e 10 como a decisão de uma rodada, sem comparar datas. A declaração de uma receita anterior não é irregular: a peça cai na regra 8.

A mudança do `PLANO` depois do aceite não o invalida: a ficha manda perguntar de novo à pessoa. A receita que mudou só no texto, como a que ganha `destino`, volta a `criticar`, e `--conferir` a devolve ao lugar em que estava. A declarada sem rodada não tem julgamento com que comparar, e a pessoa declara de novo.

Na pasta de peça feita de partes (`montagem.json` e `partes/`), o alinhamento e as referências se leem na raiz, e as regras 6 a 10 se aplicam a cada peça que a montagem cita, na ordem das `etapas` do `montagem.json`. O primeiro lugar que não for `fechada` é o lugar do objeto, com o foco naquela peça; só com todas fechadas a regra 11 se aplica. A peça que a montagem não cita fica de fora.

A etapa de rascunho do `fluxo:objeto` entra em `escolher-forma`: o esboço é uma das formas de mostrar opções.

## A ferramenta do lugar

`npm run lugar` é a entrada de qualquer trabalho no repositório. `npm run lugar -- <peça>` lê só arquivos e responde em uma linha com o lugar, o número da regra que casou, a parte em foco e o fato que falta; `--json` dá o mesmo em dados. Depois da linha vem a ficha do lugar, e o que ela cita sem trazer se pede por `npm run abrir -- <nome>`. Os comandos que gravam terminam com a linha do lugar seguinte. Um teste prova cada regra numa peça montada para ela e confere que toda peça do acervo recebe um lugar deste mapa.

A de `alinhar` tem três versões: a [inteira](etapas/alinhar.md), a que [pede só o aceite](etapas/alinhar-aceite.md), da regra 3, e a da [peça de gerador](etapas/alinhar-gerador.md), com as formas e as medidas lidas do contrato da família. O que só serve a [alguns objetos](alinhar-quando-serve.md), como o mecanismo, se pede pelo nome, e assim também o [exemplo de alinhamento](exemplo-de-alinhamento.md); a seção do objeto de várias peças entra sozinha quando a pasta já as tem.

A etapa `referencia` tem quatro fichas. A de [quem conduz](etapas/referencia-conduzir.md) traz só o passo de agora, com a mensagem do despacho; a do desenhista é a do [contorno](etapas/referencia-contorno.md) ou a da [prancha](etapas/referencia-prancha.md), conforme o que falta desenhar; a do [crítico](etapas/referencia-critico.md) traz o alvo, o desenho e o roteiro dele, sem semente, nota nem o que mudou. O passo sai de `tools/cerebro/referencia.mjs`: por desenhar, por criticar ou à espera da pessoa. O defeito de forma visto na prancha volta ao contorno.

A ficha de [`escolher-forma`](etapas/escolher-forma.md) mostra as opções do `.esboco.json` em aberto.

A de `modelar-parte` muda com o papel: a do [modelador](etapas/modelar-parte.md) sai com `--papel=modelador` e termina com a folha de cada técnica da parte em foco, e a de [quem conduz](etapas/modelar-parte-conduzir.md) traz a mensagem do despacho. Quando a rodada cita várias partes, `--parte=<nome>` pede a ficha de cada uma antes de a receita mudar; a mesma opção a traz com a peça já em `criticar`, enquanto a receita de hoje não tem rodada. Na peça de montagem, as duas trazem as peças já construídas que se ligam a ela, com as portas, e a seção delas em [o encaixe entre peças](encaixe-entre-pecas.md).

A ficha de [`criticar`](etapas/criticar.md) é de quem conduz. A do crítico é o `pedido.md` que `npm run vistas:critica` grava com o pacote, fora da pasta da peça, com a forma prometida, os critérios e as imagens. O que a pessoa aceitou diferente da referência entra nele como forma combinada, declarada em `CRITICA` na receita, sem dizer que houve rodada. A partir da segunda rodada, as vistas isoladas são as das partes que mudaram ou têm defeito, mais até duas que ficaram iguais, sem dizer qual é qual. O pedido e as imagens que ele cita ficam na pasta `para-o-critico`, sem o número da rodada no caminho. Fora a escolha dessas vistas, o pedido é o mesmo com e sem as rodadas, e um teste o prova.

A peça de gerador tem ficha própria em [`criticar`](etapas/criticar-gerador.md) e em [`decidir`](etapas/decidir-gerador.md).

A de [`decidir`](etapas/decidir.md) traz o caso e as saídas da parada; a de [`absorver-ajuste`](etapas/absorver-ajuste.md), o ajuste; a de [`montar`](etapas/montar.md), só o passo de agora, que é a peça a fixar, a peça que mudou depois do aceite ou a auditoria; a de [`exportar`](etapas/exportar.md), o destino declarado e o comando que o gera; e a de [`fechada`](etapas/fechada.md), as portas que a pessoa pode abrir. As bordas também têm ficha: [`situacao-irregular`](etapas/situacao-irregular.md), com o arquivo e o conserto do caso, e [`fora-do-mapa`](etapas/fora-do-mapa.md), que sai de `npm run lugar` sem nome, com os planos ativos e as tarefas abertas.

O trabalho que não é peça tem ficha no mesmo formato, pedida por `npm run lugar -- --trabalho=<nome>`: [`plano`](trabalhos/plano.md), para mudar ferramenta, núcleo ou gate pela fatia em aberto; [`defeito`](trabalhos/defeito.md), para corrigir o que contradiz o que está escrito; [`documentar`](trabalhos/documentar.md); e [`pesquisar`](trabalhos/pesquisar.md), com as decisões em vigor. A resposta continua `fora-do-mapa`.

Conferir uma peça pronta também não é etapa. As fichas de `fechada`, de `alinhar` e de `fora-do-mapa` mandam pedir `auditar-peca` ou `auditar-montagem` à porta, que não muda o lugar da peça.

O comando que grava e é citado numa ficha recusa fora do lugar dele, dizendo o lugar da peça e o fato que falta. Onde a recusa impediria trabalho legítimo, ele avisa e grava. A tabela dos dois casos é [o que grava](o-que-grava.md), que um teste lê contra as fichas.

## A reflexão deste nó

O mapa passou pela reflexão crítica em 2026-12-21, aplicado ao carro de base, à garrafa de vidro, ao braço robótico e à roda esportiva por quem não o escreveu. Os achados e o que se fez com cada um estão no [banco de provas](../banco-de-provas/cerebro-por-etapa-2026-12-21/README.md); a da ficha de gerador, nas [tentativas dela](../banco-de-provas/cerebro-peca-de-gerador-2026-12-24/TENTATIVAS.md).
