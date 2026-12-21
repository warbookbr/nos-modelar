# Técnica: `intersecao-pelas-vistas`

O corpo de faces planas que é o volume comum às silhuetas de lado, de frente e de cima. Cada face coincide com um traço do desenho: gabinete, móvel, carcaça facetada.

Não serve para corpo de canto arredondado em toda a volta, que é `subdivisao` ou `chapa-de-lataria`, nem para o que só tem um contorno, que é `extrusao`. A largura de frente vale no comprimento inteiro e a planta na altura inteira: o corpo que afina para cima e para a frente ao mesmo tempo sai em camadas, uma interseção por camada, juntas por `unir`.

## As operações

- `solidoPelasVistas({ lado, frente, planta, cortes })`, em milímetro. Cada vista é `{ trechos: { nome: [[a, b], ...] } }`, e os trechos seguem em volta, cada um começando onde o anterior acaba. Os eixos: `lado` em `[z, y]`, `frente` em `[x, y]`, `planta` em `[x, z]`.
- `cortes: [{ nome, pontos: [['a', [x, y, z]], ['b', [x, y, z]], ['c', [x, y, z]]] }]` tira o canto que não é perpendicular a vista nenhuma. Os três pontos vão em sentido anti-horário vistos do lado que sai.
- `subdivisao` com `niveis: 0` e `liso: false` leva o sólido à receita, em metro, sem alisar.
- Só com duas vistas: duas `extrusao` e um `intersectar`, sem o nome das faces.

## O trecho que roda

Um gabinete de tampa inclinada, com a frente em +z e os dois cantos da frente cortados na planta:

```js
import { solidoPelasVistas } from '../../nucleo/lacos-pelas-vistas.js';
export const TABELA = { largura: 500, fundo: 400, altura: 700, alturaDaFrente: 550, canto: 60 };
export function derivar(T = TABELA) {
  const x = T.largura / 2; const z = T.fundo / 2; const c = T.canto;
  return solidoPelasVistas({
    lado: { trechos: { base: [[-z, 0], [z, 0]], frente: [[z, 0], [z, T.alturaDaFrente]], tampa: [[z, T.alturaDaFrente], [-z, T.altura]], costas: [[-z, T.altura], [-z, 0]] } },
    frente: { trechos: { base: [[-x, 0], [x, 0]], direita: [[x, 0], [x, T.altura]], topo: [[x, T.altura], [-x, T.altura]], esquerda: [[-x, T.altura], [-x, 0]] } },
    planta: { trechos: { costas: [[-x, -z], [x, -z]], direita: [[x, -z], [x, z - c]], cantoDireito: [[x, z - c], [x - c, z]], frente: [[x - c, z], [-x + c, z]], cantoEsquerdo: [[-x + c, z], [-x, z - c]], esquerda: [[-x, z - c], [-x, -z]] } },
  });
}
export function gerarPassos(T = TABELA) {
  const { vertices, triangulos } = derivar(T);
  return [
    ['subdivisao', { origemId: 1, vertices: vertices.map((p) => p.map(m)), faces: triangulos, niveis: 0, liso: false }],
    ['parte', { nome: 'corpo', sel: { origem: { op: 'subdivisao', id: 1 } } }],
  ];
}
```

Na peça de montagem, que mora em `partes/<peça>/`, o import é `'../../../../nucleo/lacos-pelas-vistas.js'`.

## A relação com as partes prontas

A medida comum às vistas é uma chave só da `TABELA`, e por isso as três concordam. A parte que assenta numa face tira a altura do mesmo traço: na tampa inclinada, a altura em `z` sai da reta entre `altura` e `alturaDaFrente`, calculada em `derivar`.

## Os erros conhecidos

- O traço de uma vista não aparece no corpo: outra vista corta antes. O nome dele sai em `semFace`. No trecho acima, `frente.topo` está lá com razão, porque a tampa inclinada passa por baixo; o que não tem essa razão é medida errada numa das vistas.
- "Começa onde o anterior acaba": um trecho saiu da ordem ou não fecha no primeiro.
- A frente sai para trás: a frente do objeto fica do lado de `z` maior quando `TOPO` diz que ela olha para +z.
- O corte tira o corpo inteiro: a ordem dos três pontos está invertida.

## Como conferir

Compare as vistas `frontal`, `direita` e `superior` com os três desenhos; a caixa do `descrever` é a maior medida de cada vista. Em `derivar`, `semFace` diz os traços perdidos e `numeroDeTriangulos`, o orçamento.
