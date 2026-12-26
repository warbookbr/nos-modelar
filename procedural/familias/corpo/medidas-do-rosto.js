/* medidas-do-rosto.js — recusa o rosto com as partes fora do lugar, medindo a malha pronta pelos pontos nomeados, e não as medidas de entrada. Não diz que o rosto é bom. */
import { menos, soma, tamanho, vezes } from '../../../modulos/movimento/src/vetor.js';

/** Os números do rosto, em milímetro, e `recusas`, a lista do que está fora do lugar. Lê `vertices` e `nomes` de `cabeca` ou de `corpoComCabeca`. */
export function medirRosto({ vertices: V, nomes }) {
  const p = (n) => { const v = nomes.get(n); if (v === undefined) throw new Error(`rosto: falta o ponto ${n}`); return V[v]; }; const y = (n) => p(n)[1];
  const recusas = [], recusa = (se, texto) => { if (se) recusas.push(texto); };
  const olho = (s) => vezes(soma(p(`l-ci.${s}`), p(`l-ce.${s}`)), 0.5); const [E, D] = ['E', 'D'].map(olho); const vao = y('m-lb-c') - y('m-lb-b');
  /* a mandíbula aberta alonga o rosto: a altura da cabeça é a dela fechada */
  const altura = y('m-topo') - y('m-sob') - Math.max(0, vao), meio = (y('m-topo') - (E[1] + D[1]) / 2) / altura; const larguraDoOlho = (tamanho(menos(p('l-ce.E'), p('l-ci.E'))) + tamanho(menos(p('l-ce.D'), p('l-ci.D')))) / 2;
  const largura = p('arco.E')[0] - p('arco.D')[0], entre = p('l-ci.E')[0] - p('l-ci.D')[0];
  recusa(meio < 0.42 || meio > 0.58, `os olhos estão a ${(100 * meio).toFixed(0)}% da altura da cabeça, contada do alto; o lugar deles é perto da metade (42 a 58%)`);
  recusa(largura / larguraDoOlho < 3.8 || largura / larguraDoOlho > 6, `o rosto tem ${(largura / larguraDoOlho).toFixed(1)} olhos de largura; use de 3,8 a 6`);
  recusa(entre / larguraDoOlho < 0.6 || entre / larguraDoOlho > 1.7, `entre os olhos cabem ${(entre / larguraDoOlho).toFixed(1)} olhos; use de 0,6 a 1,7`);
  for (const [s, o] of [['E', E], ['D', D]]) {
    const lado = s === 'E' ? 1 : -1;
    recusa(Math.min(y(`l-b2.${s}`), y(`e-b2.${s}`)) < y('m-base') + 12, `o olho ${s} não está acima do nariz (olho em ${y(`l-b2.${s}`).toFixed(0)}, base do nariz em ${y('m-base').toFixed(0)})`);
    recusa(o[2] > p(`o-c2.${s}`)[2] + 2, `o olho ${s} passa ${(o[2] - p(`o-c2.${s}`)[2]).toFixed(0)} mm à frente do supercílio`);
    recusa(y(`v-oa.${s}`) < o[1] || y(`v-ob.${s}`) > y('m-base') + 20 || y(`v-ob.${s}`) < y('m-base') - 35, `a orelha ${s} não vai da altura do olho à base do nariz`);
    /* a borda da mandíbula na altura do canto da boca */
    const borda = ['ramo', 'j2', 'j1', 'q1'].map((n) => p(`${n}.${s}`)), c = p(`lb-canto.${s}`); const k = borda.findIndex((q, i) => i + 1 < borda.length && q[1] >= c[1] && borda[i + 1][1] <= c[1]);
    if (c[1] > borda[0][1]) recusa(c[1] > y('m-base'), `o canto ${s} da boca está acima do nariz`);
    else if (k < 0) recusa(true, `o canto ${s} da boca está abaixo da mandíbula`);
    else { const [a, b] = [borda[k], borda[k + 1]], x = a[0] + (b[0] - a[0]) * ((a[1] - c[1]) / (a[1] - b[1] || 1)); recusa(lado * (x - c[0]) < 5, `o canto ${s} da boca está a ${(lado * (x - c[0])).toFixed(0)} mm da borda da mandíbula; ele fica dentro dela, com 5 mm ou mais`); }
  }
  recusa(y('m-la-c') > y('m-base') - 2, `o lábio de cima está acima da base do nariz`); recusa(vao < 0.3, `os lábios se atravessam: a abertura é de ${vao.toFixed(1)} mm`);
  recusa(y('m-la-b') < y('m-sob') + 10, `a boca está fora da mandíbula: o lábio de baixo fica ${(y('m-la-b') - y('m-sob')).toFixed(0)} mm acima do fim do queixo; use 10 ou mais`);
  return { altura, olhosNaAltura: meio, larguraEmOlhos: largura / larguraDoOlho, entreOlhos: entre / larguraDoOlho, abertura: vao, recusas };
}
/** Recusa o rosto com as partes fora do lugar, e diz todas. */
export function conferirRosto(malha) {
  const { recusas } = medirRosto(malha); if (recusas.length) throw new Error(`corpo: o rosto está com as partes fora do lugar: ${recusas.join('; ')}`);
}
