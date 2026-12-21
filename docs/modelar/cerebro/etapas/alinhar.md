# Alinhar: o que a peça vai ser

Aqui a pessoa e quem conduz combinam o objeto, e o combinado fica escrito no `PLANO` da receita e no `ALINHAMENTO.md`. O lugar entrega esses dois arquivos e o aceite da pessoa. Nenhuma geometria nasce aqui.

## O estado do foco

{{estado-do-foco}}

## As decisões em vigor

{{decisoes-em-vigor}}

## Como fazer

Escreva cada resposta no arquivo na hora em que ela é dada. Faça uma pergunta por vez e, diante de resposta vaga, ofereça duas opções concretas. Pule o que o estado acima mostra pronto.

1. Crie a pasta com `npm run receita:esqueleto`, se a receita falta. Ela nasce com o `PLANO` vazio, que é recusado até estar completo.
2. Pergunte onde o objeto termina, como funciona e em que ordem se monta. Para cada parte, pergunte em qual anterior ela encosta, por qual superfície e com que folga. No mecanismo, pergunte também o curso de cada movimento e o eixo de cada junta em relação ao da junta anterior.
3. Se há imagem, abra-a, diga o que vê corpo por corpo e peça a correção. Todo corpo que se distingue vira parte, e o que ficar de fora fica por decisão escrita da pessoa. Confira a orientação de cada ponta na imagem. Imagem gerada por IA dá o caráter da forma e nunca a medida.
4. Fixe a escala: uma medida real em milímetros, da qual as outras saem. Quando duas vistas divergem em mais de 5% na mesma proporção, leve a divergência à pessoa com a sua recomendação.
5. Pergunte o grau de realismo em duas opções: silhueta com volumes simples, ou todos os corpos com a aresta trabalhada.
6. Combine a forma de cada parte e escolha a técnica dela pela lista abaixo. Escolha de forma se mostra em imagem, lado a lado.
7. Rode as perguntas do alinhamento e escreva a resposta de cada uma no `PLANO`.
8. Liste os pares que se tocam em `contatos`, os que não podem se tocar em `separados`, e o que faria a pessoa reprovar o objeto em `criteriosDeReprovacao`, cada critério numa frase que se possa verificar olhando ou medindo.
9. Confira com a guarda do acervo, leia para a pessoa o que ficou escrito e pergunte se é isso. A resposta dela é o aceite.

### A técnica de cada parte

O campo `tecnicas` de cada parte recebe um ou mais destes nomes, a técnica principal primeiro. O campo `tecnica`, ao lado, diz em prosa curta como ela se aplica àquela parte. Outro nome é recusado; se nenhum serve, leve a falta à pessoa.

- `primitivas`: caixa, cilindro e caixa chanfrada, encostadas por relação.
- `extrusao`: um perfil 2D puxado ao longo de um eixo.
- `revolucao`: um perfil girado em torno de um eixo.
- `intersecao-pelas-vistas`: o sólido comum às silhuetas de duas ou três vistas.
- `perfil-varrido`: seções que variam ao longo de um trilho.
- `chapa-de-lataria`: superfície livre de carroceria ou carenagem.
- `familia`: a peça gerada por uma família de `procedural/familias/`. Ponha depois dela a técnica usada dentro da família.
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

O nome da parte é o mesmo que o passo `parte` da receita vai usar: letras e dígitos, sem espaço. Os caminhos de `referencias` são relativos à pasta da peça. `contatos` e `separados` ficam na receita, fora do `PLANO`: `contatos: [{ par: ['base', 'coluna'], motivo: 'a coluna assenta na face de cima da base' }]` e `separados: [{ par: ['roda', 'garfo'], folgaMinima: 0.003, motivo: 'a roda gira livre' }]`, com a folga em metros. Declare `familia` quando o objeto é assento, veículo ou móvel de caixa, `familiaProcedural` quando ele nasce de uma família, e `lataria` quando tem chapa de superfície livre.

### O ALINHAMENTO.md

Ele precisa de três seções, que as ferramentas leem pelo título: `## Medidas`, com uma tabela que diz a fonte de cada medida; `## Partes`, com uma lista numerada na ordem de montagem; e `## Aceite`.

A linha do aceite é `- alinhamento: aceito pela pessoa em AAAA-MM-DD, "as palavras dela"`. Se a pessoa delegar, a linha é `- delegação: pela pessoa em AAAA-MM-DD, "as palavras dela"`.

### O objeto de várias partes

Cada peça do objeto tem a sua receita com `PLANO`, em `partes/<peça>/receita.js`, com o nome da pasta em minúsculas e hífen. O `ALINHAMENTO.md` e as referências ficam na raiz, e o `montagem.json` cita as peças na ordem de montagem, no campo `etapas`. A peça citada sem receita deixa o objeto em situação irregular: crie as receitas antes de citá-las.

### Sem a pessoa na rodada

O agente despachado não faz perguntas nem escreve o aceite. Ele põe cada escolha que a referência não decide na seção `## Decisões que dependem da pessoa`, um parágrafo por escolha, com a recomendação dele, e devolve o trabalho a quem conduz.

## As ferramentas daqui

- Criar a peça: `npm run receita:esqueleto -- garrafa-de-vidro --escala="altura total:160" --partes=garrafa`
- Imprimir as perguntas do alinhamento: `node tools/modelar/perguntas-do-alinhamento.mjs garrafa-de-vidro`. Antes de a receita existir, `node tools/modelar/perguntas-do-alinhamento.mjs --familia veiculo`; as famílias são `assento`, `veiculo` e `movel-de-caixa`.
- Conferir o `PLANO`: `npm run guarda:acervo -- garrafa-de-vidro`. A peça ainda sem geometria passa como esperando a etapa.
- Saber onde a peça está: `npm run lugar -- garrafa-de-vidro`

## O que se pode gravar

Tudo dentro de `procedural/pecas/<peça>/`:

- `receita.js`: o `PLANO`, `contatos`, `separados` e a origem em `TOPO`. Os `PASSOS` ficam vazios.
- `ALINHAMENTO.md`.
- `referencias/`: as imagens sem marca, logotipo ou nome de fabricante. A imagem com marca e a prancha de terceiro ficam em `referencias/locais/`, que não é versionada.
- `referencias/papeis.json`, quando há imagem: `{ "imagens": { "lateral": { "papel": "principal" }, "frente": { "papel": "apoio", "motivo": "mostra a grade" } } }`, com o nome da imagem sem a extensão. A principal é a que vai virar prancha.

Não grave rodada nem julgue resultado aqui.

## A saída

A peça sai daqui quando o `PLANO` está completo e a linha do aceite está no `ALINHAMENTO.md`, com a data e as palavras da pessoa. Com os dois gravados, rode `npm run lugar` de novo: a primeira linha diz o lugar seguinte.

## O que existe e não veio

Peça pelo nome, com `npm run abrir -- <nome>`:

- `imagem-e-escala`: quando a referência é imagem e há dúvida de proporção, de vista ou de eixo de junta.
- `referencia-da-parte`: quando uma parte aparece pequena, incompleta ou escondida na imagem.
- `opcoes-de-forma`: quando a pessoa precisa escolher entre formas e é hora de mostrá-las lado a lado.
- `familia-e-lataria`: quando o objeto é de uma família com critérios ou tem chapa de superfície livre.
- `pasta-e-plano`: quando o objeto tem várias peças, um módulo comum a elas ou medidas a ligar à `TABELA`.
- `exemplo-de-alinhamento`: quando for a primeira rodada que você conduz e quiser ver uma inteira respondida.
- `mapa`: quando a peça parecer estar no lugar errado e for preciso ler as regras.
