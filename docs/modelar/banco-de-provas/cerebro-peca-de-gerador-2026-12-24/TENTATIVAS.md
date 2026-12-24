# Tentativas: a entrada do Cérebro para peça que sai de gerador

Plano: [a entrada para peça de gerador](../../planos/2026-12-24-cerebro-peca-de-gerador.md). A ficha geral de peça nova mede 10.540 bytes e 1.720 palavras em 2026-12-24.

## A ficha aprovada

A pessoa viu a ordem da ficha curta, com o aceite depois da imagem, e respondeu: "sim, aprovo a ficha curta e pode seguir" (por: brigsd, 2026-12-24). O texto de partida:

### Alinhar: peça que um gerador faz

O gerador já traz as partes, os encaixes e a espessura. Aqui se decide só o que muda de um exemplar para o outro. O aceite da pessoa vem no fim, com a imagem.

1. Confira se o gerador faz este objeto: a forma pedida está entre as opções dele. Se não está, pare e diga à pessoa o que falta. Não aproxime com uma forma parecida.
2. Escreva o pedido da pessoa, com as palavras dela, em `referencias/alvo.md`.
3. Escreva na `TABELA` as medidas pedidas e a forma. O resto fica no padrão do gerador.
4. Pergunte só o que o pedido não diz e o gerador não responde sozinho, uma pergunta por vez.
5. Gere, meça e olhe. Se o gerador recusar, use o valor que a mensagem dá.
6. Passe pelo crítico uma vez.
7. Mostre a imagem à pessoa e grave a resposta dela. Sem o aceite, a peça não fecha.

Sem a pessoa por perto: escreva cada escolha que é dela em `## Decisões que dependem da pessoa`, com a sua recomendação, e devolva a peça com a imagem.

## A reflexão da ficha de gerador, 2026-12-24

Quem escreveu a ficha a leu como crítico e a percorreu com um hatch de 3,85 m simulado, já apagado: do nome novo até `criticar`, com a medida aprovada. Não houve crítico nem pessoa nesse percurso. A leitura por quem não a escreveu é a da fatia 3, com os dois agentes.

| Achado | O que se fez |
| --- | --- |
| a ficha dizia "escreva na `TABELA`" sem dizer de onde vem a receita, e o modelo da skill tem mais de 250 linhas | manda usar `procedural/familias/exemplo/receita.js`, que já existia; faltava nele o campo `tecnicas`, que a regra 2 cobra, e o campo entrou |
| os nomes das formas não se explicam: `base` é um sedã | saem com a descrição do contrato; na família de muitas formas, só com os nomes, para caber no teto |
| a primeira medida do hatch reprovou por seis contatos e um grupo solto que são do próprio gerador | o passo 5 diz que se declaram em `contatos` e `ilhas` |
| bastaria declarar `familiaProcedural` para uma peça feita à mão escapar do aceite | o caminho curto exige também que a primeira técnica de toda parte seja `familia` e que todo passo com geometria saia da chamada da família em `derivar`; a resposta diz qual passo sobra, e as faltas têm teste |
| a dispensa da rodada pela pessoa fechava a peça sem ela ter visto a imagem | na peça de gerador, `decidir` espera a decisão `aceita` |
| `npm run alinhamento` gravaria um aceite antes da imagem, e a peça sairia do caminho curto | recusa e diz que o aceite é o da forma |
| com rodada gravada e sem o aceite do alinhamento, o registro só avisaria fora do lugar, como na peça de antes do mapa | recusa, com teste noutra cópia |
| o passo 6 dizia uma passagem pelo crítico, e as regras 8 a 10 pediam outra a cada defeito | a rodada com a medida aprovada e já julgada vai a `decidir` com a nota e os defeitos; a correção posterior pede só a medida, e a resposta diz de que rodada é a imagem julgada |

Os dois agentes da fatia 3 leram as fichas sem conhecer a conversa e acharam o que segue.

| Achado | O que se fez |
| --- | --- |
| a ficha geral deixava entender que uma picape no estilo dos outros carros se modela à mão; só a skill do carro mandava parar | as duas fichas e a recusa de `--familia` mandam parar, dizer o que falta e recomendar um plano; o objeto sem parentesco com gerador segue a geral |
| a indicação do gerador vinha no meio de "Como fazer" | virou seção própria, antes dela |
| "a parte feita à mão tira a peça deste caminho" se lia como licença para fazê-la | a frase saiu, e o passo 1 da curta diz para não completar à mão |
| a parada sem a pessoa não dizia o que devolver | nada se cria, e o relato leva o pedido, o que falta e a recomendação |
| a ficha de `criticar` mandava julgar a rodada seguinte inteira, contra a passagem única | a peça de gerador tem ficha própria em `criticar` e em `decidir` |
| a ficha de `criticar` proibia mexer na receita e mandava corrigir o `PLANO` | o texto errado do `PLANO` se corrige; o `PLANO` não muda para caber no resultado |
| a skill do carro mandava pôr o texto do pedido na chamada do crítico, e a ficha mandava só a mensagem dela | a skill aponta para a ficha |
| a ficha pedia uma segunda técnica depois de `familia`, e o exemplo traz uma só | a parte que a família faz inteira leva só `familia` |
| nenhuma ficha de peça dizia `npm run mapa` antes do commit | as de `alinhar`, `modelar-parte` de quem conduz e `fechada` dizem |

O que os três agentes ainda acharam confuso, na última rodada:

| Achado | O que se fez |
| --- | --- |
| a ficha de `decidir` mandava corrigir todo defeito que um número resolve, e o agente mexeria nas proporções aprovadas do perfil | só se corrige antes o número que contraria o pedido; o resto vai à pessoa, para tratar no gerador |
| não se sabia o que fazer com o veredito recebido e ainda não registrado | registra-se antes de mexer na receita, sem outro crítico |
| o estado dizia "o laço para na 6" numa peça de passagem única | o estado e as duas fichas dizem que a passagem é uma, fora a versão que a pessoa pede |
| depois de um `muda`, a ficha mandava despachar um modelador | na peça de gerador, quem conduz corrige os números, e a mensagem do despacho não sai |
| o registro dizia "próxima ação: modelar" e, embaixo, o lugar `decidir` | diz `decidir` quando o lugar da peça única é esse |
| a resposta do crítico sem a cerca `json` era recusada, e a recusa mandava pedir de novo | as fichas e a recusa mandam repor a cerca |
| nada dizia `npm run mapa` depois de gravar rodada | as fichas de `criticar` e de quem conduz `modelar-parte` dizem |
| em `alinhar`, "low poly", o material citado e o tipo que `capacidade` não conhece não tinham resposta | cada um ganhou a sua |
| a forma em aberto ia para dois lugares, e três textos divergiam sobre quando a pessoa escolhe | fica só no `.esboco.json`, e a escolha é depois do aceite e antes de modelar, nos três |

Ficam em aberto, sem mudança:

- Nada confere que a pessoa viu a imagem: o registro guarda as palavras dela, como em toda peça.
- `npm run capacidade` casa pedaço de palavra, e "regador" acha "carregador".

## A prova com agentes novos

Os dois receberam só o pedido, em 2026-12-24. O do [hatch de 3,60 m](prova-hatch-pequeno.png) seguiu a ficha curta até o pacote do crítico, sem recusa do gerador, com as três medidas exatas e nenhuma parte à mão. O crítico deu 8, com dois defeitos: a traseira a uns 27 graus da vertical, e a ponta do para-choque de trás a uns 20 mm do arco da roda, contra uns 100 mm na frente.

O da picape de cabine simples parou antes de criar arquivo, porque o gerador não a faz, e recomendou um plano. Quem o segurou foi a skill do carro: a ficha geral deixava entender que se modelava à mão, e a correção entrou nesta rodada. Como ele não percorreu a ficha geral, a prova do objeto feito do zero se repete com um que não se pareça com nenhum gerador.

O agente do hatch voltou com o veredito e chegou a `decidir`, com a nota e os dois defeitos à vista, sem gravar aceite nem mexer na receita. Um terceiro agente recebeu "um regador de jardim de metal, low poly, com uns 30 cm de altura", que nenhum gerador faz: seguiu a ficha geral, deixou o plano e nove perguntas com recomendação, sem geometria, e parou no aceite da pessoa. As peças das provas ficam fora do acervo. Os trechos que os três acharam confusos entraram na última rodada de texto.
