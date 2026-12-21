# Técnica: `acabamento`

O que se faz num corpo que outra técnica já deu: quebrar a aresta, furar, recortar e arredondar o encontro entre dois corpos. Vem depois da técnica principal.

Não serve para dar a forma. O arredondado de um corpo de revolução entra no perfil, em `revolucao`; o da planta, em `extrusao`; e a peça que enche o recorte é `embutido-rente`.

## As operações

Todos os números em metro, salvo os de `furoPassante`, em milímetro.

- `arredondarAresta`: `raio` e `paineis` (2 ou mais) numa aresta só, por `sel` com `onde`; `cadeia: true` segue pelas que continuam em tangência. `filete` faz o chanfro plano, com `raio` como recuo.
- `subtrair`: `solidos`, o primeiro é a peça e os outros saem dela. `unir` funde os sólidos.
- `arredondarCostura`: `raio` e `paineis` (padrão 8) no encontro que `unir` ou `subtrair` deixou, citado em `de`. O padrão é o canto côncavo; `arestas: 'convexas'` é a borda do recorte e `'internas'`, o fundo dele.
- `furoPassante`: devolve `passos` e `aliases` de um furo em qualquer superfície. `furo` abre o cego numa face plana, com `de`, `centro`, `raio` e `profundidade`.

## O trecho que roda

Uma base com a aresta da frente arredondada, uma coluna fundida com a costura arredondada e um furo que atravessa as duas:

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

`sel: { tudo: true }` só serve à receita de uma parte só. Com outras, cite as origens: a do `unir` ou do `subtrair` mais nova e a da costura.

## A relação com as partes prontas

O corpo que se funde começa dentro do outro (aqui, na metade da altura da base). O furo tira o centro do eixo da parte que passa por ele e o raio dela mais a folga. O raio da costura cabe na face vizinha: menos que a distância do encontro até a borda dela.

## Os erros conhecidos

- "O sólido não é fechado" no `unir`: a origem do cilindro traz só a lateral. Junte as tampas num alias.
- "Exatamente uma aresta": a seleção pegou várias. Acrescente `extremo` ou `regiao`.
- "O raio não cabe": baixe o raio ou afaste o encontro da borda.
- "Não tem aresta côncava": é a borda ou o fundo de um recorte. Peça `arestas`.
- Costura em zigue-zague, com sombra manchada: as faces se encontram quase rentes. Faça uma entrar inteira na outra ou cruzar em ângulo franco.
- Parte com faces a menos depois da booleana: cite a origem da booleana, e não a dos sólidos que entraram nela.

## Como conferir

Os órfãos do `descrever` têm de ser zero. O corte pelo eixo do furo mostra se ele atravessa, e a vista de arame, leques compridos perto da costura. A peça com um furo passante declara `formas: { corpo: 'anel' }`.
