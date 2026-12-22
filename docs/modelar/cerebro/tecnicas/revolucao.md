# Técnica: `revolucao`

Um perfil desenhado em `[raio, altura]` e girado em torno de um eixo pela operação `lathe`: copo, pote, pino com ressalto, anel, polia.

Não serve quando a seção não é redonda: de seção constante, `extrusao`; que muda ao longo de um trilho, `perfil-varrido`. O cilindro reto sem ressalto sai em `primitivas`.

## As operações

- `lathe`: `perfil` em metro, com `[raio, y]` ou `[raio, y, concordancia]`, onde o terceiro número é o raio que arredonda aquele canto; `lados` é a resolução em volta, `segmentosCurva` a de cada concordância; `eixo` é `'x'`, `'y'` (padrão) ou `'z'`, e o segundo número do ponto corre nele; `em` desloca.
- `espessura`, em metro: o perfil aberto é só a parede de fora, a operação faz a de dentro e decide o sentido sozinha. A borda sai reta, sem raio: para arredondá-la, escreva as duas paredes, como no trecho.
- O corpo maciço ou oco começa e acaba no eixo, com raio 0. O anel e o tubo aberto repetem o primeiro ponto no fim.
- `contornoPorTrechos`: a curva que passa pelos pontos lidos da imagem, já em lista de pontos para o perfil. `segmentosSpline` diz quantos trechos retos há entre dois lidos, 8 se não vier.
- `liso` com `angulo` em graus: a quina mais fechada que ele fica nítida.

## O trecho que roda

Um pote oco de parede curva, com o pé e a borda arredondados:

```js
import { contornoPorTrechos } from '../../nucleo/curva2d.js';
export const TABELA = { paredeDeFora: [[26, 0], [36, 20], [31, 45], [34, 60]], parede: 3, raioDoPe: 1.5, raioDaBorda: 1.4, lados: 64, segmentosDoCanto: 6 };
export function derivar(T = TABELA) {
  const [inicio, ...pontos] = T.paredeDeFora;
  const fora = contornoPorTrechos({ inicio, trechos: [{ spline: { pontos, tangente: 'livre' } }] });
  const dentro = fora.map(([raio, y], i) => { // a mesma altura, com a parede medida na normal
    const [a, b] = [fora[Math.max(0, i - 1)], fora[Math.min(fora.length - 1, i + 1)]];
    return [raio - T.parede * Math.hypot(b[0] - a[0], b[1] - a[1]) / (b[1] - a[1]), y];
  }).filter(([, y]) => y > T.parede + 1).reverse();
  return { perfil: [
    [0, 0], [...fora[0], T.raioDoPe], ...fora.slice(1, -1), [...fora.at(-1), T.raioDaBorda],
    [...dentro[0], T.raioDaBorda], ...dentro.slice(1), [dentro.at(-1)[0], T.parede], [0, T.parede],
  ] };
}
export function gerarPassos(T = TABELA) {
  return [
    ['lathe', { origemId: 1, perfil: derivar(T).perfil.map((p) => p.map(m)), lados: T.lados, segmentosCurva: T.segmentosDoCanto }],
    ['liso', { sel: { origem: { op: 'lathe', id: 1 } }, angulo: 40 }],
    ['parte', { nome: 'corpo', sel: { origem: { op: 'lathe', id: 1 } } }],
  ];
}
```

O perfil sobe por fora e desce por dentro. Na parede reta, bastam os cantos, cada um com o seu raio. O arredondado não pede passo de `acabamento`.

## A relação com as partes prontas

O eixo é o da parte em que esta encaixa. O furo é o raio do pino mais a folga, os dois da `TABELA`. A parte presa na lateral começa no meio da parede, e assim não aparece por dentro.

## Os erros conhecidos

- "Corpo ao avesso" na medida, ou "a união saiu vazia": o perfil foi escrito descendo, e as imagens não mostram. Escreva-o subindo por fora, ou use `espessura`.
- "Perfil aberto": uma ponta ficou fora do eixo sem repetir o primeiro ponto. Feche o perfil; `superficie: true` é só para casca sem espessura.
- "Concordâncias disputam o mesmo segmento": na borda, os dois raios somados passam da parede. Use menos que `parede / 2` em cada um.
- "É uma ponta do caminho aberto": o anel não leva concordância no primeiro ponto. Comece-o no meio de uma face reta.
- "Raio de concordância grande demais": baixe o raio ou alongue o trecho.
- A silhueta sai facetada: suba `lados`. O desvio é `raio * (1 - cos(180° / lados))`: 0,05 mm em raio 40 com 64 lados.
- O pote sai maciço: falta o trecho de dentro do perfil, ou `espessura`.

## Como conferir

O `descrever` dá a caixa da parte, que tem de ser o diâmetro e a altura, e a parede mais fina. O corte `--corte=z:0` mostra o oco, o fundo e as bordas. O corpo oco fechado embaixo declara `formas: { corpo: 'solido' }`, e o anel, `'anel'`.
