# Técnica: `subdivisao`

Uma gaiola de poucas faces que a operação alisa até virar um corpo macio: tampa abaulada, almofada, empunhadura, corpos que se fundem sem emenda.

Não serve para o redondo em volta de um eixo (`revolucao`), o de faces planas e quinas vivas (`intersecao-pelas-vistas`) nem o que só tem a aresta quebrada (`acabamento`). A chapa fina e aberta é `chapa-de-lataria`.

## As operações

- `subdivisao`: `vertices`, `faces` em sentido anti-horário vistas de fora, `niveis` (3 basta; cada um multiplica as faces por quatro) e `vincos`, com `nitidez` de 0 (liso) a 1 ou `'viva'`; com 3 níveis, de 0,55 para cima já sai viva.
- `gaiolaPorLacos`, em milímetro, escreve a gaiola: `eixo` é a direção em que os contornos se empilham; `lacos`, os contornos em ordem crescente de `em`; `trechos`, os lados que todo contorno tem, e quantos pontos em cada um. O ponto é `[x, z]` no eixo y, `[y, z]` no x e `[x, y]` no z. `tampa` diz os dois trechos opostos entre os quais as pontas se fecham.
- O raio de um vinco vai em milímetro, `raio: 6` no lugar de `nitidez`.
- `aberta: 'inicio'` ou `'fim'` deixa a ponta sem tampa, e `espessura` no passo, em metro, faz dela uma cuba. Na gaiola, `espessura` é em milímetro e só confere os cantos.
- `compensar: { trechos: [...] }` leva a superfície aos pontos. Em peça nova, declare-o nos trechos de canto e de curva (a pessoa, 2026-11-05).
- `corpoDeSecaoVariavel` escreve o corpo de seção oval que engrossa e afina ao longo de um eixo.

## O trecho que roda

Uma tampa de topo abaulado e fundo plano:

```js
import { gaiolaPorLacos } from '../../nucleo/gaiola-por-lacos.js';
export const TABELA = { largura: 120, fundo: 80, altura: 24, recuoDoTopo: 10, raioDaBorda: 6, niveis: 3 };
export function derivar(T = TABELA) {
  const laco = (nome, em, recuo) => {
    const x = T.largura / 2 - recuo; const z = T.fundo / 2 - recuo;
    return { nome, em, trechos: { esquerda: [[-x, -z], [-x, z]], frente: [[-x, z], [x, z]], direita: [[x, z], [x, -z]], tras: [[x, -z], [-x, -z]] } };
  };
  return gaiolaPorLacos({ nome: 'tampa', eixo: 'y', tampa: { de: 'esquerda', ate: 'direita' },
    trechos: [{ nome: 'esquerda', pontos: 4 }, { nome: 'frente', pontos: 5 }, { nome: 'direita', pontos: 4 }, { nome: 'tras', pontos: 5 }],
    lacos: [laco('base', 0, 0), laco('meio', T.altura * 0.6, 0), laco('topo', T.altura, T.recuoDoTopo)],
    vincos: [{ nome: 'assento', laco: 'base', nitidez: 'viva' }, { nome: 'borda', laco: 'topo', raio: T.raioDaBorda }] });
}
export function gerarPassos(T = TABELA) {
  return [
    ['subdivisao', { origemId: 1, ...derivar(T).passo, niveis: T.niveis }],
    ['parte', { nome: 'tampa', sel: { origem: { op: 'subdivisao', id: 1 } } }],
  ];
}
```

Os pontos vão no `TOPO` do objeto exportado: `get TOPO() { return { origem: '<o que já estava>', ...derivar(this.PARAMS).pontos }; }`.

## A relação com as partes prontas

A face que assenta noutra parte leva vinco `'viva'` no laço dela, para ficar plana e na altura escrita. A medida do laço vem da parte em que esta encaixa, mais ou menos a folga, pela `TABELA`.

## Os erros conhecidos

- "Não está em PARAMS nem em TOPO": falta a linha do `TOPO` acima.
- O corpo sai menor que a gaiola, porque a superfície lisa fica por dentro dos pontos: um bojo redondo de 160 mm, com 5 pontos por quarto de volta, sai com 143, e com `compensar`, com 160,4. Ponha vinco no laço da ponta que tem de chegar à medida.
- "Com compensar, a superfície passa 2,4 mm do pedido": o trecho reto que acaba em quina incha, e a tampa de 120 mm sai com 127,8. Desenhe o canto como um trecho em arco e compense só ele.
- "Abaixo do mínimo de 2,5 mm": dois laços perto demais. Tire um e use vinco com `raio`.
- O canto da planta sai redondo: a quina viva é o vinco `{ nome: 'quina', entre: ['frente', 'direita'], nitidez: 'viva' }`. Se ele cruza um laço de vinco com `raio`, sai "não formam aresta da gaiola"; limite-o por `lacos: ['base', 'meio']`.

## Como conferir

A caixa do `descrever` contra a medida combinada, nos três eixos. Leia `derivar().avisos`, que nenhuma medida mostra. `npm run ondulacao -- {{foco}}` diz onde ela ondula e quais pontos mexer.
