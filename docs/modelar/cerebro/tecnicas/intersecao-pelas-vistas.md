# Técnica: `intersecao-pelas-vistas`

O corpo de faces planas que é o volume comum às silhuetas de lado, de frente e de cima.

Não serve para o corpo arredondado em toda a volta (casco fechado, `subdivisao`; chapa fina, `chapa-de-lataria`), o redondo em planta (`revolucao`), o de um contorno só (`extrusao`), a caixa (`primitivas`) nem a seção que muda ao longo de um caminho (`perfil-varrido`). Furo e chanfro entram depois, por `acabamento`; o que enche um recorte da face é `embutido-rente`.

## As operações

- `solidoPelasVistas({ lado, frente, planta, cortes })`, em milímetro. Os trechos de cada vista seguem em volta: `lado` em `[z, y]`, `frente` em `[x, y]`, `planta` em `[x, z]`. A curva é um trecho com os pontos do arco, uma face por par de pontos; a curva numa vista só cabe aqui.
- Só com duas vistas, a terceira é o retângulo que as envolve: `planta: { trechos: { caixa: [[-x, -z], [x, -z], [x, z], [-x, z], [-x, -z]] } }`.
- `cortes: [{ nome, pontos: [['a', [x, y, z]], ['b', ...], ['c', ...]] }]` tira um canto oblíquo; os três pontos vão em sentido anti-horário vistos do lado que sai.

O que só afina para cima sai numa interseção. Quando a planta muda com a altura, faça uma `subdivisao` por camada, encostadas, e junte-as por `unir`, que a `parte` cita.

## O trecho que roda

Um gabinete de tampa inclinada, com a frente em +z:

```js
import { solidoPelasVistas } from '../../nucleo/lacos-pelas-vistas.js';
export const TABELA = { largura: 500, fundo: 400, altura: 700, alturaDaFrente: 550, canto: 60 };
export function derivar(T = TABELA) {
  const x = T.largura / 2; const z = T.fundo / 2; const c = T.canto; const h = T.altura; const f = T.alturaDaFrente;
  const vistas = {
    lado: { trechos: { base: [[-z, 0], [z, 0]], frente: [[z, 0], [z, f]], tampa: [[z, f], [-z, h]], costas: [[-z, h], [-z, 0]] } },
    frente: { trechos: { base: [[-x, 0], [x, 0]], direita: [[x, 0], [x, h]], topo: [[x, h], [-x, h]], esquerda: [[-x, h], [-x, 0]] } },
    planta: { trechos: { costas: [[-x, -z], [x, -z]], direita: [[x, -z], [x, z - c]], cantoDireito: [[x, z - c], [x - c, z]],
      frente: [[x - c, z], [c - x, z]], cantoEsquerdo: [[c - x, z], [-x, z - c]], esquerda: [[-x, z - c], [-x, -z]] } },
  };
  return { vistas, ...solidoPelasVistas(vistas) };
}
export function gerarPassos(T = TABELA) {
  const { vertices, triangulos } = derivar(T);
  return [
    ['subdivisao', { origemId: 1, vertices: vertices.map((p) => p.map(m)), faces: triangulos, niveis: 0, liso: false }],
    ['parte', { nome: 'corpo', sel: { origem: { op: 'subdivisao', id: 1 } } }],
  ];
}
```

Em `partes/<peça>/`, o import é `'../../../../nucleo/lacos-pelas-vistas.js'`.

## A relação com as partes prontas

A medida comum às vistas é uma chave só da `TABELA`. A parte que assenta na tampa inclinada tira a altura da reta dela, em `derivar`.

## Os erros conhecidos

- A frente sai para trás: troque o sinal de z em `lado` e em `planta` juntos; virar só uma não é recusado.
- Uma face sai menor que o traço, ou some: outra vista corta antes.

## Como conferir

`npm run vistas:fidelidade -- {{foco}}` mede o desvio de cada traço e diz os sem face. No trecho acima só `frente.topo` fica sem face, porque a tampa passa por baixo; o que não tem uma razão dessas é medida errada. A caixa do `descrever` é a maior medida das vistas, salvo a ponta que um corte tira.

Olhe a `vista:rapida` com `--liso=0`, que mostra as facetas, em `frontal`, `esquerda` (a frente à direita, como no desenho) e `superior` (+z embaixo).
