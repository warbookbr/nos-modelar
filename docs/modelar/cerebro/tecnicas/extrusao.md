# Técnica: `extrusao`

Um contorno desenhado em duas dimensões e puxado em linha reta: chapa, tampa, suporte dobrado, flange, moldura.

Não serve quando a seção muda ao longo do comprimento ou o caminho faz curva (`perfil-varrido`), quando o corpo é redondo com ressalto (`revolucao`) nem quando outra vista também tem contorno próprio (`intersecao-pelas-vistas`). O retângulo sem canto nem furo sai em `primitivas`.

## As operações

`extrusao`, com tudo em metro:

- `perfil`: a lista de pontos `[u, v]`; `{ retangulo: { largura, profundidade, centro, cantos } }`, com `cantos` como raio; `{ circulo: { raio, centro } }`; ou `{ contorno: { inicio, trechos } }`, com trechos `{ reto: [u, v] }`, `{ concordancia: raio }` entre dois retos, `{ arco: { por, ate } }` e `{ spline: [...] }`. O contorno fecha sozinho, e o sentido dos pontos não importa.
- `furos`: lista de formas iguais às do perfil, inteiras dentro dele, sem booleana.
- `deslocar: { para: 'dentro', distancia, canto: 'redondo' }` recua o contorno todo; a folga de uma tampa sai daqui.
- `altura` é o comprimento, e `segmentosArco`, os lados por quarto de volta (padrão 4).
- `eixo` diz para onde puxa, e muda o sinal do desenho:

| `eixo` | `[u, v]` vira | escreva o ponto como |
| --- | --- | --- |
| `'y'` (padrão) | x, z | `[x, z]` |
| `'z'` | x, menos y | `[x, -y]` |
| `'x'` | menos y, z | `[-y, z]` |

## O trecho que roda

Um suporte em L, visto de lado em `[z, y]` e puxado em x:

```js
export const TABELA = { largura: 40, base: 50, altura: 60, chapa: 4, raioDeDentro: 3 };
export function derivar(T = TABELA) { return { raioDeFora: T.raioDeDentro + T.chapa }; }
const deLado = (z, y) => [m(-y), m(z)];
export function gerarPassos(T = TABELA) {
  const D = derivar(T);
  const perfil = { contorno: { inicio: deLado(T.base, 0), trechos: [
    { reto: deLado(T.base, T.chapa) }, { reto: deLado(T.chapa, T.chapa) }, { concordancia: m(T.raioDeDentro) },
    { reto: deLado(T.chapa, T.altura) }, { reto: deLado(0, T.altura) }, { reto: deLado(0, 0) }, { concordancia: m(D.raioDeFora) },
    { reto: deLado(T.base, 0) },
  ] } };
  return [
    ['extrusao', { origemId: 1, eixo: 'x', perfil, altura: m(T.largura), segmentosArco: 8, em: [m(-T.largura / 2), 0, 0] }],
    ['liso', { sel: { origem: { op: 'extrusao', id: 1 } }, angulo: 30 }],
    ['parte', { nome: 'suporte', sel: { origem: { op: 'extrusao', id: 1 } } }],
  ];
}
```

Uma função pequena, como `deLado`, guarda o sinal num lugar só. `{ op: 'extrusao', id }` cita o sólido inteiro, com as tampas.

## A relação com as partes prontas

O corpo começa em zero no eixo em que é puxado, e só `em` o centra. Ele não centra o perfil: os pontos ficam onde foram escritos, e o `retangulo` fica em torno de `centro`. A tampa usa a largura e o fundo do corpo, da `TABELA`, e começa na altura dele. O furo leva a posição da parte que passa por ele e o raio dela mais a folga.

## Os erros conhecidos

- A peça sai de cabeça para baixo, ou abaixo do chão: faltou o sinal da tabela. Nada recusa, e a caixa do `descrever` mostra y negativo.
- "Não é um polígono simples ... são o mesmo ponto": o primeiro ponto foi repetido no fim. Tire-o.
- "Não é um polígono simples ... cruza ou toca": dois pontos fora de ordem.
- "O furo encosta ou cruza a borda": reduza-o, ou desenhe o recorte no próprio perfil.
- "A soma dos raios passa da profundidade": `cantos` cabe até a metade do menor lado.
- "O raio máximo que cabe aqui": a mensagem diz o número; baixe a `concordancia` ou alongue o reto.
- O arco sai facetado: suba `segmentosArco`, que o `liso` não muda a silhueta.

## Como conferir

A caixa da parte é a do desenho em dois eixos e `altura` no terceiro. Olhe a vista que encara o perfil: `superior` para `'y'`, `frontal` para `'z'`, `direita` para `'x'`. O perfil simétrico esconde a troca de sinal, e só a caixa a mostra.
