# Técnica: `embutido-rente`

A peça que enche um recorte da superfície, com a face de fora na face de quem foi recortado: visor, vidro, farol, botão rente, plaqueta.

Não serve para o que fica saltado ou só encostado, que é `primitivas` ou `extrusao`; para o recorte que fica vazio, `acabamento`; nem para a chapa fina de lataria com vão de vidro, `chapa-de-lataria`.

## As operações

Tudo em metro. O recorte e a peça saem do mesmo contorno, por duas `extrusao` que começam no fundo do bolsão e passam da superfície:

- `subtrair` tira do corpo a primeira, no tamanho do vão.
- `intersectar` fica com a cópia do corpo dentro da segunda, recuada por `deslocar: { para: 'dentro', distancia, canto: 'redondo' }`, que é a folga em toda a volta. A face de fora sai do próprio corpo, e por isso é rente também na superfície curva.
- `arranja` com `modo: 'linear'`, `total: 2` e `coincidente: true` faz a cópia do corpo no lugar, antes do `subtrair`, que consome o original.

Na face plana a cópia é dispensável: a segunda `extrusao` acaba na altura da face e já é a peça.

## O trecho que roda

Um visor num corpo cilíndrico, com a frente em +z:

```js
export const TABELA = { raio: 40, altura: 100, larguraDoVao: 30, alturaDoVao: 40, canto: 5, meioDoVao: 55, profundidade: 6, folga: 0.3, passa: 5 };
export function derivar(T = TABELA) { return { fundoDoVao: T.raio - T.profundidade, comprimento: T.profundidade + T.passa }; }
const CORPO = { op: 'lathe', id: 1 };
export function gerarPassos(T = TABELA) {
  const D = derivar(T);
  const vao = (origemId, folga) => ['extrusao', { origemId, eixo: 'z', altura: m(D.comprimento), segmentosArco: 6, em: [0, m(T.meioDoVao), m(D.fundoDoVao)],
    perfil: { retangulo: { largura: m(T.larguraDoVao), profundidade: m(T.alturaDoVao), cantos: m(T.canto) } },
    ...(folga ? { deslocar: { para: 'dentro', distancia: m(folga), canto: 'redondo' } } : {}) }];
  return [
    ['lathe', { origemId: 1, perfil: [[0, 0], [T.raio, 0], [T.raio, T.altura], [0, T.altura]].map((p) => p.map(m)), lados: 64 }],
    ['arranja', { origemId: 2, modo: 'linear', total: 2, coincidente: true, derivaDe: CORPO, sel: { origem: CORPO } }],
    vao(3, 0),
    ['subtrair', { origemId: 4, solidos: [{ origem: CORPO }, { origem: { op: 'extrusao', id: 3 } }] }],
    vao(5, T.folga),
    ['intersectar', { origemId: 6, solidos: [{ origem: { op: 'arranja', id: 2, de: CORPO } }, { origem: { op: 'extrusao', id: 5 } }] }],
    ['liso', { sel: { tudo: true }, angulo: 30 }],
    ['parte', { nome: 'corpo', sel: { origem: { op: 'subtrair', id: 4 } } }],
    ['parte', { nome: 'visor', sel: { origem: { op: 'intersectar', id: 6 } } }],
  ];
}
```

## A relação com as partes prontas

O fundo do bolsão é a face do corpo menos a profundidade e a peça assenta nele: esse é o contato. A folga é só nos lados.

O fundo que fica à vista olha para o mesmo lado da superfície e some se tiver a cor dela. Dê um material escuro à ferramenta antes do `subtrair`, com `['material', { usa: 'fundo', sel: { origem: { op: 'extrusao', id: 3 } } }]`, e o bolsão o herda. O do corpo também vai antes, porque depois cobriria o do bolsão; o da peça, depois do `intersectar`.

## Os erros conhecidos

- "O sólido 0 não é fechado" no `intersectar`: ele citou o corpo que o `subtrair` consumiu. Cite a cópia.
- A peça não aparece por fora, e a medida passa: a ferramenta parou antes da superfície e o vão ficou por dentro, com o corpo em 2 na coluna `corpos` do `descrever`. Aumente `passa`.
- "Atravessa a outra", entrando a profundidade inteira: faltou o `subtrair`, e a peça está dentro do corpo cheio.
- "Contatos declarados que não acontecem": a profundidade passou da parede e o fundo sumiu. Baixe-a.
- A fresta ficou larga, ou não se vê com folga zero: a medida passa nos dois casos. A caixa da peça é a do vão menos duas vezes a folga.

## Como conferir

No `descrever`, a peça encosta no corpo, e a espessura dela é a profundidade do bolsão. O `--corte` pelo meio do vão mostra as duas faces de fora em linha. Na `vista:rapida`, `--cores=visor:#c3dcef` separa a peça.
