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

Ficam em aberto, sem mudança:

- Nada confere que a pessoa viu a imagem: o registro guarda as palavras dela, como em toda peça.
- O registro da rodada ainda imprime a ação do laço, `modelar` ou `revisar`, antes da linha do lugar, que diz `decidir`. A ficha manda valer o lugar.
