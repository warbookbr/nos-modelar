# Técnica: `perfil-varrido`

Uma seção que anda por um caminho e pode mudar de tamanho e de forma: alça, punho, cabo, tubo curvo, bico, lâmina.

Não serve para o caminho reto de seção constante (`extrusao`), o corpo redondo de eixo reto (`revolucao`), nem a chapa recortada, que varrida ganha uma quina na face: a que afina sai em `inflate` (`npm run abrir -- armadilhas-do-loft`). A pele aberta é `chapa-de-lataria`.

## As operações

- `loft`, em metro: `secoes` são os pontos do caminho, em ordem, cada um `{ pos, raio }`, redondo, ou `{ pos, contorno }`, `[u, w]` em sentido anti-horário. A ponta fecha no polo, `raio: 0`, ou em quina reta, `aresta: [[u, w], [u, w]]`.
- `lados`: quantos pontos toda seção tem, 8 se não vier.
- `orientacao`: a direção do mundo para onde o `u` aponta em todas as seções; o `w` é `u` × caminho. Declare-a sempre com `contorno`, transversal ao caminho inteiro: na alça num plano, a normal do plano.
- `curvaCentripeta(pontos)`: a curva pelos pontos lidos, `[x, y]` ou `[x, y, z]`; `naFracao(f)` dá o ponto `[x, y, z]` à fração `f` do comprimento.
- Seção constante com raio nos cantos: `gaiolaVarrida`, com `fechada` e `tampas`, que alimenta uma `subdivisao`. Corpo oco: `passosDaCascaDoLoft`. A ficha: `npm run capacidade -- <nome>`.

## O trecho que roda

Uma alça de eixo lido, mais estreita no meio, presa num corpo de eixo y, raio 40 e parede de 3:

```js
import { curvaCentripeta } from '../../nucleo/gaiola-interpolada.js';
export const TABELA = { eixo: [[38.5, 25], [50, 25], [66, 32], [73, 48], [66, 66], [52, 75], [38.5, 75]], larguraNaPonta: 16, larguraNoMeio: 12, espessura: 8, trechos: 24, lados: 16 };
export function derivar(T = TABELA) {
  const curva = curvaCentripeta(T.eixo, 'alca');
  const volta = Array.from({ length: T.lados }, (_, k) => (2 * Math.PI * k) / T.lados);
  const oval = (largura) => volta.map((a) => [(largura / 2) * Math.cos(a), (T.espessura / 2) * Math.sin(a)]);
  const secoes = Array.from({ length: T.trechos + 1 }, (_, k) => {
    const f = k / T.trechos;
    return { pos: curva.naFracao(f), contorno: oval(T.larguraNaPonta + (T.larguraNoMeio - T.larguraNaPonta) * Math.sin(Math.PI * f)) };
  });
  const polo = ([x, y]) => ({ pos: [x - 0.5, y, 0], raio: 0 });
  return { secoes: [polo(T.eixo[0]), ...secoes, polo(T.eixo.at(-1))] };
}
export function gerarPassos(T = TABELA) {
  const secoes = derivar(T).secoes.map((s) => ({ ...s, pos: s.pos.map(m), ...(s.contorno ? { contorno: s.contorno.map((p) => p.map(m)) } : {}) }));
  return [
    ['loft', { origemId: 1, lados: T.lados, orientacao: [0, 0, 1], secoes }],
    ['liso', { sel: { origem: { op: 'loft', id: 1 } }, angulo: 40 }],
    ['parte', { nome: 'alca', sel: { origem: { op: 'loft', id: 1 } } }],
  ];
}
```

## A relação com as partes prontas

O caminho começa e acaba dentro da outra parte: no corpo oco, no meio da parede. Num corpo redondo, `√(x² + (largura / 2)²)`, a borda da seção, também fica entre o raio de dentro e o de fora. Os dois pontos de cada ponta seguem a normal da superfície.

A ponta que chega inclinada fura a parede fina. Prolongue o caminho para dentro e apare-a: `['subtrair', { origemId: 4, solidos: [{ origem: { op: 'loft', id: 1 } }, { origem: { op: 'lathe', id: 3 } }] }]`, onde o `lathe` 3 é o corpo cheio, recuado meia parede. `liso` e `parte` citam só a origem do `subtrair`; com a do `loft` ou a do `lathe` são recusados, também num alias.

## Os erros conhecidos

- "Comprimento zero": o polo está na posição da seção vizinha. Afaste-o 0,5 mm para fora do caminho.
- Seção girada: só a caixa da parte mostra. Troque o `u` pelo `w` no contorno.
- "`orientacao` fica a 12 graus do caminho", ou "paralela à tangente": ela está no plano da curva; use a normal dele.
- "Casca aberta": falta o polo ou a `aresta` numa ponta.
- "O corpo volta 2,1 mm sobre si": a curva dobra mais fechado que meia espessura. Abra-a ali.

## Como conferir

A caixa da parte no `descrever`: na alça em xy, o tamanho em z é a largura maior da seção. Compare a vista de frente para o plano com a imagem; a curva facetada pede mais `trechos`. O corte `--corte=z:0` mostra a ponta por dentro.
