# Alinhar: o que a peça vai ser

Aqui a pessoa e quem conduz combinam o objeto, e o combinado fica escrito no `PLANO` da receita e no `ALINHAMENTO.md`. O lugar entrega esses dois arquivos e o aceite da pessoa. Nenhuma geometria nasce aqui.

## O estado do foco

{{estado-do-foco}}

## As decisões em vigor

{{decisoes-em-vigor}}

## Como fazer

Escreva cada resposta no arquivo na hora em que ela é dada. Faça uma pergunta por vez e, diante de resposta vaga, ofereça duas opções concretas. Pule o que o estado acima mostra pronto.

1. Crie a pasta com `npm run receita:esqueleto`, se ela falta. O `PLANO` nasce vazio e é recusado até estar completo.
2. Pergunte onde o objeto termina, como funciona e em que ordem se monta. Para cada parte, pergunte em qual anterior ela encosta, por qual superfície e com que folga. No mecanismo, pergunte também o curso de cada movimento, o eixo de cada junta em relação ao da junta anterior, o que não pode se tocar em nenhuma posição, e o que envolve o eixo e quanto ocupa em volta dele, para o eixo não nascer rente a uma parede. Confira cada eixo contra o movimento que a junta deve fazer, e não só contra a imagem.
3. Com os nomes das partes escritos no `PLANO`, rode as perguntas do alinhamento. A resposta de cada uma vai para o `PLANO`.
4. Se há imagem, abra-a, diga o que vê corpo por corpo e peça a correção. Todo corpo que se distingue vira parte, e o que ficar de fora fica por decisão escrita da pessoa. Confira para onde aponta cada ponta e escreva a origem no `TOPO` com a convenção que a medida usa: na vista lateral a direita da imagem é +z, na frontal é +x, na superior é +x com o alto em -z. Imagem gerada por IA dá o caráter da forma e nunca a medida. Sem imagem, escreva em `referencias/alvo.md` a descrição que a pessoa deu, com o que o objeto faz e as medidas ditas, e cite esse arquivo em `referencias`.
5. Fixe a escala: uma medida real em milímetros, da qual as outras saem. Quando duas vistas divergem em mais de 5% na mesma proporção, leve a divergência à pessoa com a sua recomendação.
6. Pergunte o grau de realismo em duas opções: silhueta com volumes simples, ou todos os corpos com a aresta trabalhada.
7. Combine a forma de cada parte e escolha a técnica dela pela lista abaixo. A escolha de forma se mostra em imagem, lado a lado, e se resolve aqui, antes do aceite.
8. Liste os pares que se tocam em `contatos`, os que não podem se tocar em `separados`, e o que faria a pessoa reprovar o objeto em `criteriosDeReprovacao`, cada critério numa frase que se possa verificar olhando ou medindo.
9. Confira com a guarda do acervo, leia para a pessoa o que ficou escrito e pergunte se é isso. Grave a resposta que aprova com `npm run alinhamento`; a que pede mudança corrige o `PLANO`, e você pergunta de novo.

### A técnica de cada parte

O campo `tecnicas` de cada parte recebe um ou mais destes nomes, a técnica principal primeiro. O campo `tecnica`, ao lado, diz em prosa curta como ela se aplica àquela parte. Outro nome é recusado; se nenhum serve, leve a falta à pessoa.

- `primitivas`: caixa, cilindro e caixa chanfrada, encostadas por relação.
- `extrusao`: um perfil 2D puxado ao longo de um eixo.
- `revolucao`: um perfil girado em torno de um eixo.
- `intersecao-pelas-vistas`: o sólido comum às silhuetas de duas ou três vistas.
- `perfil-varrido`: seções que variam ao longo de um trilho.
- `chapa-de-lataria`: superfície livre de carroceria ou carenagem.
- `familia`: a peça gerada por uma família de `procedural/familias/`. Ponha depois dela a técnica usada dentro da família. `npm run familia -- ver` lista as famílias, e com o nome e o perfil diz as partes que saem: o `PLANO` leva todas.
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

O nome da parte é o que o passo da receita vai usar: letras e dígitos, sem espaço. Os caminhos de `referencias` são relativos à pasta da receita. `contatos` e `separados` ficam na receita, fora do `PLANO`: `contatos: [{ par: ['base', 'coluna'], motivo: 'a coluna assenta na face de cima da base' }]` e `separados: [{ par: ['roda', 'garfo'], folgaMinima: 0.003, motivo: 'a roda gira livre' }]`, com a folga em metros. Declare `familia` quando o objeto é assento, veículo ou móvel de caixa, `familiaProcedural` quando ele nasce de uma família, e `lataria` quando tem chapa de superfície livre. O campo opcional `medidas` liga uma medida combinada ao número da `TABELA` que a produz.

### O ALINHAMENTO.md

As ferramentas leem as seções pelo título:

- `## Medidas`: a linha do grau de realismo e a tabela que diz a fonte de cada medida.
- `## Partes`: a lista numerada na ordem de montagem.
- `## Juntas`, no mecanismo: a tabela com a junta, as peças, o eixo em relação à junta anterior, o curso, a folga, com o espaço ocupado em volta do eixo, e o que não pode se tocar em nenhuma posição.
- `## Aceite`: quem escreve é `npm run alinhamento`.

### O objeto de várias peças

`npm run receita:esqueleto` com `--pecas` cria a receita de cada peça em `partes/<peça>/receita.js`, o `montagem.json` com a ordem de montagem e o `ALINHAMENTO.md`, que fica na raiz com as referências. Cada peça tem o seu `PLANO` e cita a referência como `../../referencias/alvo.md`. O que liga uma peça a outra vai em `## Juntas`, porque `contatos` e `separados` são de dentro de uma receita.

### Sem a pessoa na rodada

O agente despachado não faz perguntas nem escreve o aceite. Ele põe cada escolha que a referência não decide na seção `## Decisões que dependem da pessoa`, um parágrafo por escolha, com a recomendação dele, e devolve o trabalho a quem conduz.

## As ferramentas daqui

- Criar uma peça só: `npm run receita:esqueleto -- {{peca}} --escala="altura total:160" --partes=corpo,alca`
- Criar um objeto de várias peças: `npm run receita:esqueleto -- {{peca}} --escala="altura total:450" --pecas=base,braco,cupula`
- Imprimir as perguntas do alinhamento: `node tools/modelar/perguntas-do-alinhamento.mjs {{foco}}`
- Conferir o `PLANO`: `npm run guarda:acervo -- {{peca}}`. A peça ainda sem geometria passa como esperando a etapa.
- Gravar o aceite: `npm run alinhamento -- {{peca}} --aceite "<quem>, <AAAA-MM-DD>: <palavras>"`, ou `--delegacao` quando a pessoa deixa a escolha com você.
- Saber onde a peça está: `npm run lugar -- {{peca}}`

## O que se pode gravar

Tudo dentro de `procedural/pecas/{{peca}}/`:

- `receita.js`, ou `partes/<peça>/receita.js` e `montagem.json` no objeto de várias peças: o `PLANO`, `contatos`, `separados` e a origem em `TOPO`. Os `PASSOS` ficam vazios.
- `ALINHAMENTO.md`.
- `referencias/alvo.md`, e `referencias/<nome>.esboco.json` com as opções de forma.
- `referencias/`: as imagens sem marca, logotipo ou nome de fabricante. A imagem com marca e a prancha de terceiro ficam em `referencias/locais/`, que não é versionada.
- `referencias/papeis.json`, com toda imagem, porque o aceite é recusado sem o papel de cada uma: `{ "imagens": { "lateral": { "papel": "principal" }, "frente": { "papel": "apoio", "motivo": "mostra a grade" } } }`, com o nome da imagem sem a extensão. A principal é a que vai virar prancha.

Não grave rodada nem julgue resultado aqui. Quem conduziu o alinhamento não aprova o que sair dele.

## A saída

A peça sai daqui quando o `PLANO` está completo e o aceite está gravado. O comando que grava o aceite já diz o lugar seguinte.

## O que existe e não veio

Peça pelo nome, com `npm run abrir -- <nome>`:

- `imagem-e-escala`: quando a referência é imagem e há dúvida de proporção, de vista ou de eixo de junta.
- `referencia-da-parte`: quando uma parte aparece pequena, incompleta ou escondida na imagem.
- `opcoes-de-forma`: quando a pessoa precisa escolher entre formas e é hora de mostrá-las lado a lado.
- `familia-e-lataria`: quando o objeto é de uma família com critérios ou tem chapa de superfície livre.
- `pasta-e-plano`: quando as peças dividem um módulo comum ou há medidas a ligar à `TABELA`.
- `exemplo-de-alinhamento`: quando quiser ver os arquivos preenchidos de um objeto com junta.
- `mapa`: quando a peça parecer estar no lugar errado e for preciso ler as regras.
