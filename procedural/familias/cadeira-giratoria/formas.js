/* formas.js — os três corpos da cadeira giratória que o `estofado` não tem, em milímetro, com faces em triângulos viradas para fora: o
   estofado de anéis de contorno arredondado (a concha do assento, a moldura com tela do encosto, os pés achatados e os apoios), o tubo
   redondo por um caminho com curvas nos cantos e a argola deitada. Caixa, torno e gomo vêm de `../estofado/formas.js`. */
import { gaiolaVarrida } from '../../nucleo/gaiola-varrida.js';
import { volume } from '../estofado/formas.js';

const paraFora = (M) => (volume(M) < 0 ? { ...M, faces: M.faces.map(([a, b, c]) => [a, c, b]) } : M);
const leque = (lista) => lista.slice(1, -1).map((k, i) => [lista[0], k, lista[i + 2]]);

/** Anéis `[recuo da borda, altura]`, de baixo para cima, num contorno de meia largura `a` e meio fundo `b`; `mapa(u, v, h)` põe cada
    ponto no lugar. `lados` é o número de lados e `quina` o quanto o contorno é quadrado. `dePara` diz de que anel a que anel vão as faces
    do segundo tom: devolve-as em `tom2`, pelos índices. O leque do fim conta como o último anel. */
export function aneis(a, b, lista, mapa, { lados, quina, dePara = null }) {
  const pot = (c) => Math.sign(c) * Math.abs(c) ** (2 / quina); const vertices = [];
  const aneisPostos = lista.map(([d, h]) => Array.from({ length: lados }, (_, i) => { const w = 2 * Math.PI * (i + 0.5) / lados; return vertices.push(mapa((a - d) * pot(Math.cos(w)), (b - d) * pot(Math.sin(w)), h)) - 1; }));
  const ini = vertices.push(mapa(0, 0, lista[0][1])) - 1; const fim = vertices.push(mapa(0, 0, lista.at(-1)[1])) - 1;
  const faces = []; const tom2 = []; const ultimo = lista.length - 1;
  for (let i = 0; i < lados; i += 1) faces.push([aneisPostos[0][(i + 1) % lados], aneisPostos[0][i], ini]);
  for (let j = 0; j < ultimo; j += 1) for (let i = 0; i < lados; i += 1) {
    const s = (i + 1) % lados; const [A, B] = [aneisPostos[j], aneisPostos[j + 1]];
    if (dePara && j >= dePara[0] && j < dePara[1]) tom2.push(faces.length, faces.length + 1);
    faces.push([A[i], A[s], B[s]], [A[i], B[s], B[i]]);
  }
  for (let i = 0; i < lados; i += 1) { if (dePara && dePara[1] === ultimo) tom2.push(faces.length); faces.push([aneisPostos[ultimo][i], aneisPostos[ultimo][(i + 1) % lados], fim]); }
  return { ...paraFora({ vertices, faces }), tom2 };
}

/** Tubo redondo de `lados` lados e raio `raio` pelo caminho `pontos`, com raio de curva `dobra` nos cantos e as pontas fechadas. */
export function tubo(pontos, raio, { lados, dobra = 0, u = [1, 0, 0] }) {
  const secao = Array.from({ length: lados }, (_, i) => { const w = 2 * Math.PI * (i + 0.5) / lados; return [raio * Math.cos(w), raio * Math.sin(w)]; });
  const G = gaiolaVarrida({ nome: 't', trilho: { pontos, ...(dobra ? { raios: dobra } : {}) }, quadro: { u, modo: 'acompanha' }, secao, fechada: true, tampas: true, estacoes: { passo: 2000, graus: 45, flecha: 12 } });
  const nomes = Object.keys(G.pontos); const de = new Map(nomes.map((n, i) => [n, i]));
  return paraFora({ vertices: nomes.map((n) => G.pontos[n].map((c) => c * 1000)), faces: G.faces.flatMap((f) => leque(f.map((n) => de.get(n)))) });
}

/** Argola deitada em (0, y, 0), de raio `raio` e tubo de raio `grossura`, com `n` gomos de cinco lados. */
export function argola(y, raio, grossura, n = 12, lados = 5) {
  const vertices = Array.from({ length: n * lados }, (_, c) => {
    const a = 2 * Math.PI * Math.floor(c / lados) / n; const w = 2 * Math.PI * (c % lados) / lados; const r = raio + grossura * Math.cos(w);
    return [r * Math.cos(a), y + grossura * Math.sin(w), r * Math.sin(a)];
  });
  const id = (i, k) => (i % n) * lados + (k % lados);
  const faces = Array.from({ length: n }, (_, i) => Array.from({ length: lados }, (__, k) => [[id(i, k), id(i + 1, k), id(i + 1, k + 1)], [id(i, k), id(i + 1, k + 1), id(i, k + 1)]])).flat(2);
  return paraFora({ vertices, faces });
}
