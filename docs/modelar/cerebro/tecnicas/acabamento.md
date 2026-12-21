# Técnica: `acabamento`

Quebrar aresta, furar, recortar e arredondar o encontro entre corpos que outra técnica já deu.

Não serve para dar a forma: o arredondado da revolução entra no perfil dela; o da planta, em `extrusao`; a peça que enche o recorte é `embutido-rente`.

## As operações

Números em metro, salvo os de `furoPassante`, em milímetro.

- `arredondarAresta`: `raio` e `paineis` (2 ou mais) numa aresta só, por `sel` com `onde`; `cadeia: true` segue pelas que continuam em tangência. `filete` faz o chanfro plano, com `raio` como recuo. `chamferBox` chanfra todas as arestas; só as de cima de um `cubo` pedem quatro `filete`, com `extremo` `max` e `min` em z e em x, e um alias das cinco origens.
- `subtrair`: do primeiro de `solidos` saem os outros. `unir` funde todos.
- `arredondarCostura`: `raio` e `paineis` (padrão 8) no encontro que `unir` ou `subtrair` deixou, citado em `de`. O padrão é o canto côncavo; `arestas: 'convexas'` é a borda do recorte e `'internas'`, o fundo dele.
- `furoPassante`: `posicao` é o meio do cilindro, e `comprimento` passa do sólido dos dois lados. Cada furo leva `nome` e `ids` próprios; o `solido` do segundo é o `subtrair` do primeiro, e a `parte` cita o último.
- `furo`, na face plana `de`: o cego, com `profundidade`, ou o passante, com `saida`; vários com `centros`. A `parte` vem antes dele, porque a face furada deixa de existir e citá-la depois é recusado.

## O trecho que roda

Base de aresta arredondada, coluna fundida e furo nas duas:

```js
import { furoPassante } from '../../nucleo/furo-passante.js';
export const TABELA = { largura: 80, altura: 12, fundo: 50, raioDaAresta: 3, raioDaColuna: 14, alturaDaColuna: 40, raioDaCostura: 4, raioDoFuro: 5 };
export function derivar(T = TABELA) { return { comecoDaColuna: T.altura / 2, topo: T.altura + T.alturaDaColuna }; }
const furar = (T) => furoPassante({ solido: { alias: 'corpoUnido' }, posicao: [0, T.altura, 0], direcao: 'y', raio: T.raioDoFuro,
  comprimento: 4 * derivar(T).topo, lados: 32, ids: { cilindro: 6, subtrair: 7 } });
export const ALIASES = [
  ['baseInteira', { unir: [{ origem: { op: 'cubo', id: 1 } }, { origem: { op: 'arredondarAresta', id: 2 } }] }],
  ['colunaInteira', { unir: [{ origem: { op: 'cilindro', id: 3 } }, { origem: { op: 'cilindro', id: 3, tampa: 'fundo' } }, { origem: { op: 'cilindro', id: 3, tampa: 'topo' } }] }],
  ['corpoUnido', { unir: [{ origem: { op: 'unir', id: 4 } }, { origem: { op: 'arredondarCostura', id: 5 } }] }],
  ...furar(TABELA).aliases,
];
export function gerarPassos(T = TABELA) {
  const D = derivar(T);
  return [
    ['cubo', { origemId: 1, larg: m(T.largura), alt: m(T.altura), prof: m(T.fundo) }],
    ['arredondarAresta', { origemId: 2, raio: m(T.raioDaAresta), paineis: 4,
      sel: { origem: { op: 'cubo', id: 1 }, onde: { alvo: 'aresta', normal: { dir: [0, 1, 0], ate: 5 }, extremo: { eixo: 'z', lado: 'max' } } } }],
    ['cilindro', { origemId: 3, raio: m(T.raioDaColuna), altura: m(D.topo - D.comecoDaColuna), lados: 48, em: [0, m(D.comecoDaColuna), 0] }],
    ['unir', { origemId: 4, solidos: [{ alias: 'baseInteira' }, { alias: 'colunaInteira' }] }],
    ['arredondarCostura', { origemId: 5, de: { op: 'unir', id: 4 }, raio: m(T.raioDaCostura), paineis: 6 }],
    ...furar(T).passos,
    ['liso', { sel: { tudo: true }, angulo: 30 }],
    ['parte', { nome: 'corpo', sel: { tudo: true } }],
  ];
}
```

`sel: { tudo: true }` só serve à receita de uma parte. Com outras, cite a origem mais nova do `unir` ou do `subtrair` e a da costura.

## A relação com as partes prontas

O corpo que se funde começa dentro do outro. O furo tem o eixo da parte que passa por ele e o raio dela mais a folga. O raio da costura é menor que a distância do encontro até a borda da face vizinha.

## Os erros conhecidos

- "O sólido não é fechado" no `unir`: junte ao cilindro as tampas, num alias.
- "Exatamente uma aresta": acrescente `extremo` ou `regiao` à seleção.
- "O raio não cabe": baixe-o ou afaste o encontro da borda.
- "Não tem aresta côncava": é a borda ou o fundo do recorte; peça `arestas`.
- Costura em zigue-zague: as faces se encontram quase rentes. Faça uma entrar na outra ou cruzar em ângulo franco.
- "Alias duplicado": dois furos com o mesmo `nome`.
- Faces sem parte depois da booleana: cite a origem dela, e não a dos sólidos que entraram.

## Como conferir

Declare `formas: { corpo: { furos: 2 } }` com o número de furos passantes (`'anel'` é o caso de um): sem isso a medida não vê o furo que ficou cego. O arame mostra os leques perto da costura.
