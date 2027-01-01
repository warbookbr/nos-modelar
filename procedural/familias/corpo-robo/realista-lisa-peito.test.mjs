/* O tronco da carcaça lisa: o peito, as costas e os flancos não encostam no braço, de pé nem pegando a caixa, e a sombra das duas cascas é igual dos dois lados.
 * ---
 * defeito: peito ou flanco que entra no ombro ou no braço, dobra de sombra só num lado da casca
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 10
 * origem: a segunda região da carcaça lisa, em 2026-12-31; a dobra no alto do ombro só o desenho mostrou
 * prova: procedural/familias/corpo-robo/realista-lisa-peito.test.mjs, caso "o peito e as costas têm a mesma sombra dos dois lados, e a placa inclinada com a diagonal fixa não tem"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { mover } from './realista-solidos.js';
import { loft, placa } from './realista-tronco-casca.js';
import { contatoDoRealista, montarRealista } from './realista.js';

const robo = montarRealista(JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8')), { carcaca: 'lisa' });
/* a parte dos cantos de face em que a sombra de um lado difere mais de 8 graus da do outro: compara a normal de cada ponto com a do ponto espelhado em x */
const sombraTorta = ({ vertices, faces, normais }) => {
  const id = ([x, y, z], s) => [x * s, y, z].map((v) => Math.round(v * 20) + 0).join(), por = new Map();
  faces.forEach((f, i) => f.forEach((v, k) => { const c = id(vertices[v], 1); por.set(c, [...(por.get(c) ?? []), normais[i][k]]); }));
  let tortos = 0, pares = 0;
  faces.forEach((f, i) => f.forEach((v, k) => {
    const [x, y, z] = normais[i][k], outros = por.get(id(vertices[v], -1));
    if (!outros) return;
    pares += 1; if (Math.max(...outros.map((n) => -x * n[0] + y * n[1] + z * n[2])) < Math.cos((8 * Math.PI) / 180)) tortos += 1;
  }));
  expect(pares).toBeGreaterThan(faces.length * 2);
  return tortos / pares;
};

describe('o tronco da carcaça lisa', () => {
  it('não encosta no braço, e o painel do flanco 45 mm para fora bate nele', () => {
    const doOmbro = robo.blocos.filter((q) => /^(peito|costas|gola|(painel|tomadas|tampas-das-tomadas|colar-do-ombro).*)(\.[ED])?$/.test(q.nome) || /^(ombro-|braco|antebraco|mao)/.test(q.osso));
    expect(contatoDoRealista(robo, { quadros: 1, movimentos: ['parado', 'pegar'], pecas: doOmbro })).toEqual([]);
    const fora = doOmbro.map((q) => (q.nome === 'painel-do-flanco.E' ? { ...q, ...mover(q, [45, 0, 0]) } : q));
    expect(contatoDoRealista(robo, { quadros: 1, movimentos: ['parado'], pecas: fora }).flatMap((x) => [x.a, x.b])).toContain('painel-do-flanco.E');
  });

  it('o peito e as costas têm a mesma sombra dos dois lados, e a placa inclinada com a diagonal fixa não tem', () => {
    const L = loft([{ h: 0, a: 80, b: 50, r: 40 }, { h: 40, a: 70, b: 45, r: 36 }, { h: 60, a: 40, b: 30, r: 24 }]);
    const inclinada = (diagonalCurta) => sombraTorta(placa(L, { onde: (s, t) => [(2 * s - 1) * (0.24 - 0.12 * t * t), 4 + 50 * t], grossura: 5, borda: 2, n: 10, m: 6, diagonalCurta }));
    expect(inclinada(false)).toBeGreaterThan(0.05);
    for (const q of [...robo.blocos.filter((x) => /^(peito|costas)$/.test(x.nome)).map(sombraTorta), inclinada(true)]) expect(q).toBeLessThan(0.01);
  });
});
