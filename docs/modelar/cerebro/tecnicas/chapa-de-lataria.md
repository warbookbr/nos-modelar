# Técnica: `chapa-de-lataria`

A chapa fina de forma livre: para-lama, capô, carenagem, tampa de máquina. A `subdivisao` alisa uma gaiola de poucos pontos e a fecha com a espessura.

Não serve para a chapa plana ou dobrada em reta (`extrusao`), o corpo maciço macio (`subdivisao`), o invólucro de faces planas (`intersecao-pelas-vistas`) nem a calota redonda (`revolucao`).

## As operações

- `gaiolaPorEstacoes`: cortes ao longo de um eixo, as `estacoes`, e em cada um os mesmos pontos nomeados, as `colunas`, de uma borda à outra; com `simetria: 'x'`, só a metade de x positivo. Serve à seção que muda devagar. `em` vai em metro; o ponto da coluna é `[x, y]` no eixo z, `[y, z]` no x e `[x, z]` no y.
- `gaiolaPorRede`, em milímetro: quando as feições cortam a grade em diagonal, como janela e coluna.
- `vincos`: `{ nome, coluna, nitidez }`, de 0 a 1, ou `raio` em milímetro; com `estacao`, corre no outro sentido.
- `subdivisao` com `espessura`, em metro: a gaiola é a face de fora, e a parede cresce para dentro. `borda: 'cantos'` guarda os cantos vivos da chapa.
- O recorte de forma exata sai da chapa pronta: `subtrair` na borda, como o arco abaixo, e `aberturaPorContorno` no meio dela.

## O trecho que roda

Uma chapa curva com vinco no ombro e o arco da roda cortado na borda de baixo:

```js
import { gaiolaPorEstacoes } from '../../nucleo/gaiola-por-estacoes.js';
export const TABELA = { comprimento: 800, largura: 220, altura: 600, alturaDoOmbro: 520, barra: 120, raioDoArco: 300, bojo: 12, vinco: 0.6, espessura: 2, divisoes: 8, niveis: 3 };
export function derivar(T = TABELA) {
  const lado = (t) => [T.largura + T.bojo * Math.sin(Math.PI * t), T.alturaDoOmbro + (T.barra - T.alturaDoOmbro) * t];
  const colunas = { borda: lado(1), saia: lado(0.7), flanco: lado(0.35), ombro: lado(0), teto: [T.largura * 0.55, T.altura - 15], dentro: [0, T.altura] };
  const estacoes = Array.from({ length: T.divisoes + 1 }, (_, k) => ({ nome: `e${k}`, em: m(T.comprimento * (k / T.divisoes - 0.5)),
    colunas: Object.entries(colunas).map(([nome, p]) => ({ nome, em: p.map(m) })) }));
  const gaiola = gaiolaPorEstacoes({ eixo: 'z', estacoes, fora: [1, 0, 0], vincos: [{ nome: 'ombro', coluna: 'ombro', nitidez: T.vinco }] });
  if (gaiola.avisos) throw new Error(gaiola.avisos.map((a) => a.texto).join('\n'));
  return gaiola;
}
export const ALIASES = [['cilindroDaRoda', { unir: [{ origem: { op: 'cilindro', id: 2 } }, { origem: { op: 'cilindro', id: 2, tampa: 'fundo' } }, { origem: { op: 'cilindro', id: 2, tampa: 'topo' } }] }]];
export function gerarPassos(T = TABELA) {
  return [
    ['subdivisao', { origemId: 1, ...derivar(T).passo, borda: 'cantos', niveis: T.niveis, espessura: m(T.espessura) }],
    ['cilindro', { origemId: 2, raio: m(T.raioDoArco), altura: m(2 * T.largura), lados: 96, eixo: 'x' }],
    ['subtrair', { origemId: 3, solidos: [{ origem: { op: 'subdivisao', id: 1 } }, { alias: 'cilindroDaRoda' }] }],
    ['parte', { nome: 'chapa', sel: { origem: { op: 'subtrair', id: 3 } } }],
  ];
}
```

Os pontos vão no `TOPO` do objeto exportado: `get TOPO() { return { origem: '<o que já estava>', ...derivar(this.PARAMS).pontos }; }`.

## A relação com as partes prontas

A chapa contínua que aparece em painéis é uma gaiola só, cortada depois por `paineisPorVaos`: duas gaiolas vizinhas não encostam lisas. O arco tira o centro e o raio da roda, mais a folga.

## Os erros conhecidos

- "A normal olha para o lado contrário do `fora`": a chapa cresceria para fora da medida, e só este aviso, que o trecho faz erro, o diz. Inverta a ordem das colunas ou use `virar: true`.
- "Não está em PARAMS nem em TOPO": falta a linha do `TOPO`.
- "A espessura passa do raio de curvatura local": abra a dobra no ponto citado ou afine a chapa.
- "O sólido 0 não é fechado" no `subtrair`: falta `espessura`.
- O arco desenhado nas colunas sai em forma de sino, e passa na medida: corte-o depois.
- A superfície passa por dentro dos pontos: a cota combinada entra em `medidas: [{ coluna: 'flanco' }]`.

## Como conferir

`npm run ondulacao -- {{foco}}` diz onde a chapa ondula e quais pontos da gaiola mexer. Na `vista:rapida` de lado, veja se o recorte é redondo; na `isometrica`, o vinco. Se o `PLANO` não traz `lataria`, diga-o na entrega.

O resto se pede por `npm run abrir -- <nome>`: `chapa-por-estacoes` (onde adensar), `chapa-continua` (a rede), `vincos-da-chapa`, `cotas-da-chapa`, `vaos-da-chapa` (janela e aba) e `ondulacao-da-chapa`.
