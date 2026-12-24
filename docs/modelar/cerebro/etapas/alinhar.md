# Alinhar: o que a peça vai ser

Aqui a pessoa e quem conduz combinam o objeto, e o combinado fica escrito no `PLANO` da receita e no `ALINHAMENTO.md`.

## O estado do foco

{{estado-do-foco}}

## As decisões em vigor

{{decisoes-em-vigor}}

## Um gerador faz este objeto?

`npm run familia -- ver` lista os geradores. Se um faz o objeto, a ficha é outra: `npm run lugar -- {{peca}} --nova --familia=<id>`. Se o pedido é da linha do que um deles faz, como outro carro no mesmo estilo, e falta a forma, não a modele à mão nem crie nada: pare, diga à pessoa o que falta e recomende um plano que a acrescente (`npm run lugar -- --trabalho=plano`). Sem parentesco com gerador, siga abaixo.

Sem a pessoa por perto, ponha as escolhas dela em `## Decisões que dependem da pessoa`, menos a do passo 8, e devolva; na parada, devolva só o pedido, o que falta e a recomendação.

## Como fazer

Escreva cada resposta no arquivo na hora em que ela é dada. Faça uma pergunta por vez e, diante de resposta vaga, ofereça duas opções concretas. Pule o que o estado acima mostra pronto. Quando a pessoa pede só para conferir uma peça já feita, não alinhe: siga `npm run abrir -- auditar-peca`, ou `auditar-montagem` quando a pasta tem `montagem.json`, sem mudar nada.

1. Crie a pasta com `npm run receita:esqueleto`, se ela falta.
2. Pergunte onde o objeto termina, como funciona e em que ordem se monta. Para cada parte, pergunte em qual anterior ela encosta, por qual superfície e com que folga. Se algo se move, siga também `npm run abrir -- mecanismo`.
3. Com os nomes das partes escritos no `PLANO`, rode as perguntas do alinhamento.
4. Se há imagem, abra-a, diga o que vê corpo por corpo e peça a correção. Todo corpo que se distingue vira parte, e o que ficar de fora fica por decisão escrita da pessoa. Confira para onde aponta cada ponta e escreva a origem no `TOPO` com a convenção que a medida usa: na vista lateral a direita da imagem é +z, na frontal é +x, na superior é +x com o alto em -z. Imagem gerada por IA dá o caráter da forma e nunca a medida. Sem imagem, escreva em `referencias/alvo.md` a descrição que a pessoa deu, com o que o objeto faz e as medidas ditas, e cite esse arquivo em `referencias`.
5. Para cada parte, diga à pessoa o que nenhuma vista mostra e pergunte: a espessura da parede, a largura do que fica atrás de outra parte, se um vão é aberto ou fechado e como é por dentro. A resposta vai para a `forma` da parte no `PLANO`, com o número e o material que ela citar, e para a tabela de medidas. Sem resposta, a sua suposição vai para `## Decisões que dependem da pessoa`.
6. Fixe a escala: uma medida real em milímetros, da qual as outras saem. Quando duas vistas divergem em mais de 5% na mesma proporção, leve a divergência à pessoa com a sua recomendação.
7. Pergunte o realismo em duas opções: silhueta com volumes simples, ou todos os corpos com a aresta trabalhada. "Low poly" no pedido já responde a primeira.
8. Combine a forma de cada parte e escolha a técnica dela pela lista abaixo. A que a pessoa só decide vendo fica em aberto só em `referencias/<nome>.esboco.json`, e não em `## Decisões que dependem da pessoa`. Grave `{ "emAberto": true, "plano": "<o que está em disputa>", "opcoes": [] }`, diga na `forma` da parte o que falta, e siga. A pessoa escolhe vendo as opções, em `escolher-forma`, depois do aceite e antes de modelar.
9. Liste os pares que se tocam em `contatos`, os que não podem se tocar em `separados`, e o que faria a pessoa reprovar o objeto em `criteriosDeReprovacao`, cada um numa frase que se verifica olhando ou medindo.
10. Pergunte se a pessoa quer um arquivo da peça no fim, e para qual programa. Com a resposta, escreva `destino` no `PLANO`.
11. Confira com a guarda do acervo, leia para a pessoa o que ficou escrito e pergunte se é isso. Grave a resposta que aprova com `npm run alinhamento`; a que pede mudança corrige o `PLANO`, e você pergunta de novo.

### A técnica de cada parte

O campo `tecnicas` de cada parte recebe um ou mais destes nomes, a técnica principal primeiro. O campo `tecnica`, ao lado, diz em prosa curta como ela se aplica àquela parte. Se nenhum serve, leve a falta à pessoa.

- `primitivas`: caixa, cilindro e caixa chanfrada, encostadas por relação.
- `extrusao`: um perfil 2D puxado ao longo de um eixo.
- `revolucao`: um perfil girado em torno de um eixo.
- `intersecao-pelas-vistas`: o sólido comum às silhuetas de duas ou três vistas.
- `perfil-varrido`: seções que variam ao longo de um trilho.
- `chapa-de-lataria`: superfície livre de carroceria ou carenagem.
- `familia`: a peça gerada por uma família de `procedural/familias/`. Vai sozinha quando a família faz a parte inteira; depois dela, só a técnica do que a receita acrescenta. `npm run familia -- ver <família> --perfil=<perfil>` diz as partes que saem: o `PLANO` leva todas.
- `acabamento`: chanfro, furo, recorte e costura arredondada entre corpos, junto de outra técnica.
- `embutido-rente`: a peça que enche um recorte e fica com a face de fora na face de quem foi recortado, como vidro e farol.
- `arranjo`: a mesma parte repetida em volta de um eixo ou ao longo de uma linha, como raios e parafusos.
- `subdivisao`: a malha suavizada por subdivisão.

### O PLANO preenchido

```js
export const PLANO = {
  objeto: 'garrafa de vidro de boca larga, sem tampa, peça inteira',
  referencias: ['referencias/alvo.md'],
  escala: { medida: 'altura total', milimetros: 160 },
  partes: [
    { nome: 'garrafa', forma: 'corpo cilíndrico oco, ombro em curva e gargalo com duas voltas de rosca',
      tecnica: 'perfil da parede girado no eixo y, com a rosca somada ao gargalo', tecnicas: ['revolucao', 'acabamento'] },
  ],
  criteriosDeReprovacao: ['a garrafa é maciça', 'o ombro desce em degrau em vez de curva'],
};
```

O nome da parte é o que o passo da receita vai usar: letras e dígitos, sem espaço. Os caminhos de `referencias` são relativos à pasta da receita. `contatos` e `separados` ficam na receita, fora do `PLANO`: `contatos: [{ par: ['base', 'coluna'], motivo: 'a coluna assenta na face de cima da base' }]` e `separados: [{ par: ['roda', 'garfo'], folgaMinima: 0.003, motivo: 'a roda gira livre' }]`, com a folga em metros. Declare `familia` se o objeto é assento, veículo ou móvel de caixa, `familiaProcedural` quando ele nasce de uma família, e `lataria` quando tem chapa de superfície livre. O campo opcional `medidas` liga uma medida combinada ao número da `TABELA` que a produz.

O `destino`, também opcional, é o arquivo a gerar no fim: `destino: { formato: 'step', caminho: 'exportacoes/garrafa.step' }`, com o caminho relativo à pasta da receita e dentro de `exportacoes/`. O `formato` é `step` para programa de CAD, `obj` para malha com as partes nomeadas, `glb` para visualizador ou motor de jogo, ou `ficha`, uma pasta, para a simulação mecatrônica. `step` e `obj` saem em milímetro, e `unidade` troca para `cm` ou `m`. No objeto de várias peças, cada `PLANO` declara o arquivo da peça dele, e `oQue: 'objeto'`, só em `glb` e `ficha`, pede o conjunto montado; escreva-o na primeira peça.

### O ALINHAMENTO.md

As ferramentas leem as seções pelo título:

- `## Medidas`: a linha do grau de realismo e a tabela que diz a fonte de cada medida.
- `## Partes`: na peça única, só a frase que o esqueleto escreve.

{{varias-pecas}}

## As ferramentas daqui

- Criar uma peça só: `npm run receita:esqueleto -- {{peca}} --escala="altura total:160" --partes=corpo,alca`
- Criar um objeto de várias peças: `npm run receita:esqueleto -- {{peca}} --escala="altura total:450" --pecas=base,braco,cupula`
- Saber que ferramentas de forma e que famílias servem ao tipo do objeto: `npm run capacidade -- --objeto=<tipo>`. Se ele não conhece o tipo, siga sem.
- Imprimir as perguntas do alinhamento: `node tools/modelar/perguntas-do-alinhamento.mjs {{foco}}`
- Conferir o `PLANO`: `npm run guarda:acervo -- {{peca}}`. A peça ainda sem geometria passa como esperando a etapa.
- Gravar o aceite: `npm run alinhamento -- {{peca}} --aceite "<quem>, <AAAA-MM-DD>: <palavras>"`, ou `--delegacao` quando a pessoa deixa a escolha com você.
- Refazer os índices, antes do commit da peça nova: `npm run mapa`

## O que se pode gravar

Tudo dentro de `procedural/pecas/{{peca}}/`:

- `receita.js`, ou `partes/<peça>/receita.js` e `montagem.json` no objeto de várias peças: o `PLANO`, `contatos`, `separados` e a origem em `TOPO`. Os `PASSOS` ficam vazios.
- `ALINHAMENTO.md`.
- `referencias/alvo.md` e o `.esboco.json` da forma em aberto.
- `referencias/`: as imagens sem marca, logotipo ou nome de fabricante. A imagem com marca e a prancha de terceiro ficam em `referencias/locais/`, que não é versionada.
- `referencias/papeis.json`, que o esqueleto cria vazio, com toda imagem, porque o aceite é recusado sem o papel de cada uma: `{ "imagens": { "lateral": { "papel": "principal" }, "frontal": { "papel": "apoio", "motivo": "mostra a largura da alça", "mede": ["largura da alça"] } } }`. O nome é o da imagem sem a extensão, e começa por `lateral`, `frontal` ou `superior`, porque a medida tira dele a vista. A principal é a que vai virar prancha, e só há duas quando cada uma mostra partes que a outra não cota. O apoio diz em `mede` as medidas que só ele mostra, e ganha contorno por isso; sem nenhuma, leva `[]`.

Quem conduziu o alinhamento não aprova o que sair dele.

## A saída

O `PLANO` completo e o aceite gravado. O comando do aceite já diz o lugar seguinte.

## O que existe e não veio

Peça pelo nome, com `npm run abrir -- <nome>`:

- `mecanismo`: quando algo gira, desliza ou se dobra.
- `varias-pecas`: quando o objeto se divide em peças que se montam.
- `sem-a-pessoa`: quando você foi despachado e não pode fazer perguntas.
- `imagem-e-escala`: quando a referência é imagem e há dúvida de proporção, de vista ou de eixo de junta.
- `referencia-da-parte`: quando uma parte aparece pequena, incompleta ou escondida na imagem.
- `familia-e-lataria`: quando o objeto é de uma família com critérios ou tem chapa de superfície livre.
- `chassi-e-lataria`: quando o objeto é um veículo dividido em chassi e chapas.
- `pasta-e-plano`: quando as peças dividem um módulo comum ou há medidas a ligar à `TABELA`.
- `exemplo-de-alinhamento`: quando quiser ver os arquivos preenchidos de um objeto com junta.
- `mapa`: quando a peça parecer estar no lugar errado.
