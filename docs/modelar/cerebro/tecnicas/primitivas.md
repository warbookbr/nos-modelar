# Técnica: `primitivas`

Caixa, caixa chanfrada, cilindro e cone, postos no lugar por relação com a parte vizinha.

Não serve quando o contorno não é retângulo nem círculo (`extrusao`), quando o corpo redondo tem ressalto, oco ou borda arredondada (`revolucao`) nem quando a caixa tem faces inclinadas (`extrusao` numa vista só; `intersecao-pelas-vistas` em mais de uma). Furo, recorte e aresta arredondada entram por `acabamento`.

## As operações

Toda medida em metro. A que você omite vale 1 metro.

- `cubo`: `larg` (x), `alt` (y) e `prof` (z).
- `chamferBox`: as três e `chanfro`, o recuo em todas as arestas, menor que a metade da menor medida.
- `cilindro`: `raio`, `altura`, `lados` e `eixo` (`'y'` é o padrão). A `parte` cita a lateral e as duas tampas, por alias.
- `cone`: os mesmos campos. O tronco sai em `revolucao`.
- `filete`: o chanfro plano de uma aresta só, com `raio` como recuo. O chanfro só de cima de um `cubo` são quatro, como no trecho.
- `encostar`: leva `sel` na `direcao` até tocar a `referencia`, com `folga` opcional.

`em` soma ao lugar de nascença: o `cilindro` com `eixo: 'x'` vai de `em[0]` a `em[0] + altura`, com o centro em `em[1]` e `em[2]`.

## O trecho que roda

Uma base chanfrada só em cima e uma coluna que entra nela:

```js
export const TABELA = { largura: 80, altura: 12, fundo: 50, chanfro: 2, raioDaColuna: 8, alturaDaColuna: 30, entra: 1, lados: 48 };
export function derivar(T = TABELA) { return { comecoDaColuna: T.altura - T.entra, comprimentoDaColuna: T.alturaDaColuna + T.entra }; }
const DE_CIMA = [[2, 'z', 'max'], [3, 'z', 'min'], [4, 'x', 'max'], [5, 'x', 'min']];
export const ALIASES = [
  ['baseInteira', { unir: [{ origem: { op: 'cubo', id: 1 } }, ...DE_CIMA.map(([id]) => ({ origem: { op: 'filete', id } }))] }],
  ['colunaInteira', { unir: [{ origem: { op: 'cilindro', id: 6 } }, ...['fundo', 'topo'].map((tampa) => ({ origem: { op: 'cilindro', id: 6, tampa } }))] }],
];
export function gerarPassos(T = TABELA) {
  const D = derivar(T);
  return [
    ['cubo', { origemId: 1, larg: m(T.largura), alt: m(T.altura), prof: m(T.fundo) }],
    ...DE_CIMA.map(([origemId, eixo, lado]) => ['filete', { origemId, raio: m(T.chanfro),
      sel: { origem: { op: 'cubo', id: 1 }, onde: { alvo: 'aresta', normal: { dir: [0, 1, 0], ate: 5 }, extremo: { eixo, lado } } } }]),
    ['cilindro', { origemId: 6, raio: m(T.raioDaColuna), altura: m(D.comprimentoDaColuna), lados: T.lados, em: [0, m(D.comecoDaColuna), 0] }],
    ['liso', { sel: { alias: 'colunaInteira' }, angulo: 40 }],
    ['parte', { nome: 'base', sel: { alias: 'baseInteira' } }],
    ['parte', { nome: 'coluna', sel: { alias: 'colunaInteira' } }],
  ];
}
```

## A relação com as partes prontas

A face de cima de uma caixa é o `em[1]` dela mais `alt`; as de lado são `em[0]` mais ou menos `larg / 2`. A parte seguinte começa ali menos o que entra, em `derivar`. Use `encostar` quando a face da vizinha não sai de uma conta: a direção é a do movimento, e quem assenta por cima desce, `[0, -1, 0]`. Ele para no contato, sem entrar.

## Os erros conhecidos

- "Argumento desconhecido": o campo tem outro nome; a mensagem lista os aceitos.
- Uma parte com 1.000 mm na caixa: falta uma medida no passo, que a medição avisa, ou falta `m()`.
- "Chanfro precisa ser > 0 e <": baixe-o ou aumente a menor medida.
- "Exatamente uma aresta" no `filete`: falta `normal` ou `extremo` na seleção.
- O `raio` do `filete` maior que a altura: com um ou dois filetes a caixa desce abaixo do chão, sem recusa; com os quatro do trecho, "o raio não cabe".
- Faces sem parte: a `parte` citou só o `cubo` ou só a lateral do `cilindro`. Cite o alias.

## Como conferir

O `descrever` dá a caixa de cada parte, com o canto onde ela começa e o tamanho, igual a `larg`, `alt` e `prof`; na coluna, a altura inclui o que entra. O `chamferBox` não muda a caixa: o chanfro se vê na vista.
