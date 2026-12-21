# Técnica: `subdivisao`

Uma gaiola de poucas faces que a operação alisa até virar um corpo macio: tampa abaulada, almofada, empunhadura, carcaça de cantos suaves, corpos que se fundem sem emenda.

Não serve para o redondo em volta de um eixo (`revolucao`), o de faces planas e quinas vivas (`intersecao-pelas-vistas`) nem o que só tem a aresta quebrada (`acabamento`). A chapa fina e aberta é `chapa-de-lataria`.

## As operações

- `subdivisao`: `vertices`, `faces` em sentido anti-horário vistas de fora, `niveis` (3 basta; cada um multiplica as faces por quatro) e `vincos`, com `nitidez` de 0 (liso) a 1 ou `'viva'`; com 3 níveis, de 0,55 para cima já sai viva.
- `gaiolaPorLacos`, em milímetro, escreve a gaiola: `eixo` é a direção em que os contornos se empilham; `lacos`, os contornos em ordem crescente de `em`; `trechos`, os lados que todo contorno tem, e quantos pontos em cada um. O ponto é `[x, z]` no eixo y, `[y, z]` no x e `[x, y]` no z. `tampa` diz os dois trechos opostos entre os quais as pontas se fecham.
- O raio de um vinco vai em milímetro, `raio: 6` no lugar de `nitidez`.
- `aberta: 'inicio'` ou `'fim'` deixa a ponta sem tampa, e `espessura`, em metro no passo, faz dela uma cuba.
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
- O corpo sai menor que a gaiola: a superfície lisa fica por dentro dos pontos. Sem o vinco do topo, a tampa de 24 mm sai com 23,6. Ponha vinco no laço que tem de chegar à medida, ou aumente o laço; `medidas` nos pontos acerta a altura e incha entre eles.
- "Cada trecho começa onde o anterior acaba": um trecho foi escrito ao contrário.
- "A escada pede o mesmo número de pontos": `tampa` liga trechos vizinhos; escolha os dois opostos.
- "Abaixo do mínimo de 2,5 mm": dois laços perto demais. Tire um e use vinco com `raio`.
- O canto da planta sai redondo: a quina viva é o vinco `{ nome: 'quina', entre: ['frente', 'direita'], nitidez: 'viva' }`. Se ele cruza um laço de vinco com `raio`, sai "não formam aresta da gaiola"; limite-o por `lacos: ['base', 'meio']`.

## Como conferir

A caixa do `descrever` contra a medida combinada, nos três eixos. Leia `derivar().avisos`, que nenhuma medida mostra. `npm run ondulacao -- {{foco}}` diz onde a superfície ondula e quais pontos mexer.
