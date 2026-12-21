# Técnica: `arranjo`

A mesma forma repetida em volta de um eixo, ao longo de uma linha ou espelhada do outro lado: parafusos, raios, pés, aletas.

Não serve para cópias que diferem entre si, feitas num laço com um `origemId` cada, nem para dar a forma, que vem de `primitivas`, `extrusao` ou `revolucao`. A peça de família se repete por `familia`.

## As operações

- `arranja`: `total` conta a original. `modo: 'radial'` leva `eixo`, `pivo` em metro (padrão, a origem) e um destes, em graus: `volta: 360` fecha a roda, com passo `volta / total`; `graus` é o passo entre duas vizinhas. `modo: 'linear'` leva `d`, o deslocamento de uma à seguinte, em metro.
- `espelha`: `eixo` é a normal do plano e `pos`, a posição dele em metro (padrão 0).
- As duas levam `origemId`, `derivaDe` com a origem e `sel: { origem }` com a mesma, sem alias. A original cabe numa origem só: `cubo`, `lathe`, `extrusao` ou o `unir` de várias. A do `cilindro` não traz as tampas; faça o pino por `lathe`.
- As cópias se citam por `{ origem: { op: 'arranja', id, de: FONTE } }`, e uma só com `copia`, de 0 a `total - 2`. A original segue com a origem dela.
- O passo `parte` posto antes do arranjo vale para as cópias também.

## O trecho que roda

Seis parafusos numa flange de dois pés espelhados:

```js
export const TABELA = { raio: 50, espessura: 10, parafusos: 6, raioDoCirculo: 36, raioDaCabeca: 5, alturaDaCabeca: 4, entra: 1, ladoDoPe: 14, alturaDoPe: 20 };
export function derivar(T = TABELA) { return { comecoDaCabeca: T.alturaDoPe + T.espessura - T.entra, meioDoPe: T.raio - T.ladoDoPe }; }
const PARAFUSO = { op: 'lathe', id: 2 }; const PE = { op: 'cubo', id: 4 };
const disco = (raio, altura) => [[0, 0], [raio, 0], [raio, altura], [0, altura]].map((p) => p.map(m));
export function gerarPassos(T = TABELA) {
  const D = derivar(T);
  return [
    ['lathe', { origemId: 1, perfil: disco(T.raio, T.espessura), lados: 64, em: [0, m(T.alturaDoPe), 0] }],
    ['parte', { nome: 'flange', sel: { origem: { op: 'lathe', id: 1 } } }],
    ['lathe', { origemId: 2, perfil: disco(T.raioDaCabeca, T.alturaDaCabeca + T.entra), lados: 24, em: [m(T.raioDoCirculo), m(D.comecoDaCabeca), 0] }],
    ['parte', { nome: 'parafusos', sel: { origem: PARAFUSO } }],
    ['arranja', { origemId: 3, modo: 'radial', eixo: 'y', total: T.parafusos, volta: 360, derivaDe: PARAFUSO, sel: { origem: PARAFUSO } }],
    ['cubo', { origemId: 4, larg: m(T.ladoDoPe), alt: m(T.alturaDoPe + T.entra), prof: m(T.ladoDoPe), em: [m(D.meioDoPe), 0, 0] }],
    ['espelha', { origemId: 5, eixo: 'x', derivaDe: PE, sel: { origem: PE } }],
    ['parte', { nome: 'peDireito', sel: { origem: PE } }],
    ['parte', { nome: 'peEsquerdo', sel: { origem: { op: 'espelha', id: 5, de: PE } } }],
  ];
}
```

Quatro cantos de um retângulo são duas linhas: `arranja` em x, outro em z da original, e um terceiro em z com `derivaDe` nas cópias do primeiro.

## A relação com as partes prontas

A original nasce no lugar da primeira, com o raio do círculo ou a distância da borda tirados da peça que a recebe. Os furos saem do mesmo arranjo: uma ferramenta arranjada igual, com `subtrair` recebendo a original e a coleção de cópias.

## Os erros conhecidos

- "Corpo ao avesso" na medida: a cópia foi espelhada trocando sinal de coordenada ou com `prof` negativa. Use `espelha`, que acerta as faces; `vira` no sólido inteiro conserta o que já veio assim.
- "Um múltiplo exato de 360°": `graus` é o passo; a roda é `volta: 360`.
- O arco de 90° com três peças acaba em 60°: `volta` divide pelo total. Use `graus: 45`.
- "Não é um sólido fechado" na medida, com 1 em `corpos`: a original está sobre o eixo e as cópias caíram nela. Afaste-a ou mude `pivo`.
- "O sólido não é fechado" no `unir`: as cópias se cruzam no centro. Encurte-as, ou dê uma entrada a cada `copia`.
- "Seleção desconhecida 'unir'": para juntar a original e as cópias num `sel`, faça um alias.
- "Inteiramente no plano do espelho": a original encosta no plano. Desenhe-a inteira, sem espelhar.

## Como conferir

A coluna `corpos` do `descrever` é o `total`, e a caixa da parte vai de uma ponta à outra do arranjo. A vista `superior` mostra o espaçamento.
