/* jp-armario-fraldas — armário de nichos com fraldas empilhadas, toalhas, cestos e um bichinho de pelúcia.
 *
 * Gerada por ferramentas/pecas_macias.py do jogo; mude lá. Medidas em mm; frente em +z. */
import { gaiolaVarrida } from '../../nucleo/gaiola-varrida.js';
const PANOS = {"toalha-dobrada":{"pano":{"pontos":[[-125.0,16.0,8.0],[-125.0,16.0,266.95],[125.0,16.0,266.95],[125.0,16.0,8.0],[-125.0,0.0,8.0],[125.0,0.0,8.0],[125.0,0.0,269.05],[-125.0,0.0,269.05],[-125.0,19.06,278.36],[125.0,19.06,278.36],[125.0,4.71,286.64],[-125.0,4.71,286.64],[-125.0,26.64,285.94],[125.0,26.64,285.94],[125.0,18.36,300.29],[-125.0,18.36,300.29],[-125.0,37.0,288.72],[125.0,37.0,288.72],[125.0,37.0,305.28],[-125.0,37.0,305.28],[-125.0,47.36,285.94],[125.0,47.36,285.94],[125.0,55.64,300.29],[-125.0,55.64,300.29],[-125.0,54.94,278.36],[125.0,54.94,278.36],[125.0,69.29,286.64],[-125.0,69.29,286.64],[-125.0,58.0,266.95],[125.0,58.0,266.95],[125.0,74.0,269.05],[-125.0,74.0,269.05],[-125.0,58.0,19.81],[125.0,58.0,19.81],[125.0,74.0,15.52],[-125.0,74.0,15.52],[-125.0,56.55,17.3],[125.0,56.55,17.3],[125.0,65.79,1.3],[-125.0,65.79,1.3],[-125.0,56.12,17.3],[125.0,56.12,17.3],[125.0,46.88,1.3],[-125.0,46.88,1.3],[-119.0,54.67,19.81],[119.0,54.67,19.81],[119.0,38.67,15.52],[-119.0,38.67,15.52],[-119.0,54.67,269.59],[119.0,54.67,269.59],[119.0,38.67,266.41],[-119.0,38.67,266.41],[-119.0,49.96,280.96],[119.0,49.96,280.96],[119.0,37.71,268.71],[-119.0,37.71,268.71],[-119.0,37.0,286.33],[119.0,37.0,286.33],[119.0,37.0,269.01],[-119.0,37.0,269.01],[-119.0,24.04,280.96],[119.0,24.04,280.96],[119.0,36.29,268.71],[-119.0,36.29,268.71],[-119.0,19.33,269.59],[119.0,19.33,269.59],[119.0,35.33,266.41],[-119.0,35.33,266.41],[-119.0,19.33,8.0],[119.0,19.33,8.0],[119.0,35.34,8.0],[-119.0,35.34,8.0]],"faces":{"mod-verde":[[0,1,2],[0,2,3],[4,5,6],[4,6,7],[1,8,9],[1,9,2],[7,6,10],[7,10,11],[8,12,13],[8,13,9],[11,10,14],[11,14,15],[12,16,17],[12,17,13],[15,14,18],[15,18,19],[16,20,21],[16,21,17],[19,18,22],[19,22,23],[20,24,25],[20,25,21],[23,22,26],[23,26,27],[24,28,29],[24,29,25],[27,26,30],[27,30,31],[28,32,33],[28,33,29],[31,30,34],[31,34,35],[32,36,37],[32,37,33],[35,34,38],[35,38,39],[36,40,41],[36,41,37],[39,38,42],[39,42,43],[40,44,45],[40,45,41],[43,42,46],[43,46,47],[44,48,49],[44,49,45],[47,46,50],[47,50,51],[48,52,53],[48,53,49],[51,50,54],[51,54,55],[52,56,57],[52,57,53],[55,54,58],[55,58,59],[56,60,61],[56,61,57],[59,58,62],[59,62,63],[60,64,65],[60,65,61],[63,62,66],[63,66,67],[64,68,69],[64,69,65],[67,66,70],[67,70,71],[0,3,5],[0,5,4],[68,71,70],[68,70,69],[0,4,7],[0,7,1],[3,2,6],[3,6,5],[1,7,11],[1,11,8],[2,9,10],[2,10,6],[8,11,15],[8,15,12],[9,13,14],[9,14,10],[12,15,19],[12,19,16],[13,17,18],[13,18,14],[16,19,23],[16,23,20],[17,21,22],[17,22,18],[20,23,27],[20,27,24],[21,25,26],[21,26,22],[24,27,31],[24,31,28],[25,29,30],[25,30,26],[28,31,35],[28,35,32],[29,33,34],[29,34,30],[32,35,39],[32,39,36],[33,37,38],[33,38,34],[36,39,43],[36,43,40],[37,41,42],[37,42,38],[40,43,47],[40,47,44],[41,45,46],[41,46,42],[44,47,51],[44,51,48],[45,49,50],[45,50,46],[48,51,55],[48,55,52],[49,53,54],[49,54,50],[52,55,59],[52,59,56],[53,57,58],[53,58,54],[56,59,63],[56,63,60],[57,61,62],[57,62,58],[60,63,67],[60,67,64],[61,65,66],[61,66,62],[64,67,71],[64,71,68],[65,69,70],[65,70,66]]}}},"toalha-enrolada":{"pano":{"pontos":[[-159.0,16.83,27.0],[-159.0,16.83,63.21],[159.0,16.83,63.21],[159.0,16.83,27.0],[-159.0,0.0,27.0],[159.0,0.0,27.0],[159.0,0.0,69.36],[-159.0,0.0,69.36],[-159.0,37.16,87.33],[159.0,37.16,87.33],[159.0,28.26,102.88],[-159.0,28.26,102.88],[-159.0,66.71,92.4],[159.0,66.71,92.4],[159.0,69.93,110.02],[-159.0,69.93,110.02],[-159.0,91.19,78.02],[159.0,91.19,78.02],[159.0,105.01,89.41],[-159.0,105.01,89.41],[-159.0,100.08,52.73],[159.0,100.08,52.73],[159.0,118.0,52.51],[-159.0,118.0,52.51],[-159.0,91.13,29.16],[159.0,91.13,29.16],[159.0,104.66,17.42],[-159.0,104.66,17.42],[-159.0,70.45,17.69],[159.0,70.45,17.69],[159.0,73.22,0.0],[-159.0,73.22,0.0],[-159.0,48.82,22.0],[159.0,48.82,22.0],[159.0,39.49,6.7],[-159.0,39.49,6.7],[-159.0,36.07,38.03],[159.0,36.07,38.03],[159.0,19.06,32.38],[-159.0,19.06,32.38],[-159.0,36.66,56.9],[159.0,36.66,56.9],[159.0,20.05,63.61],[-159.0,20.05,63.61],[-159.0,48.28,69.73],[159.0,48.28,69.73],[159.0,39.95,85.61],[-159.0,39.95,85.61],[-159.0,63.86,71.78],[159.0,63.86,71.78],[159.0,67.82,89.26],[-159.0,67.82,89.26],[-159.0,75.72,64.09],[159.0,75.72,64.09],[159.0,90.09,74.83],[-159.0,90.09,74.83],[-159.0,79.28,52.07],[159.0,79.28,52.07],[159.0,97.19,50.87],[-159.0,97.19,50.87],[-159.0,74.81,42.06],[159.0,74.81,42.06],[159.0,87.62,29.5],[-159.0,87.62,29.5],[-159.0,66.34,38.08],[159.0,66.34,38.08],[159.0,67.82,20.19],[-159.0,67.82,20.19],[-159.0,58.87,40.19],[159.0,58.87,40.19],[159.0,48.24,25.71],[-159.0,48.24,25.71],[-159.0,53.77,48.01],[159.0,53.77,48.01],[159.0,39.68,38.81],[-159.0,39.68,38.81]],"faces":{"mod-verde":[[0,1,2],[0,2,3],[4,5,6],[4,6,7],[1,8,9],[1,9,2],[7,6,10],[7,10,11],[8,12,13],[8,13,9],[11,10,14],[11,14,15],[12,16,17],[12,17,13],[15,14,18],[15,18,19],[16,20,21],[16,21,17],[19,18,22],[19,22,23],[20,24,25],[20,25,21],[23,22,26],[23,26,27],[24,28,29],[24,29,25],[27,26,30],[27,30,31],[28,32,33],[28,33,29],[31,30,34],[31,34,35],[32,36,37],[32,37,33],[35,34,38],[35,38,39],[36,40,41],[36,41,37],[39,38,42],[39,42,43],[40,44,45],[40,45,41],[43,42,46],[43,46,47],[44,48,49],[44,49,45],[47,46,50],[47,50,51],[48,52,53],[48,53,49],[51,50,54],[51,54,55],[52,56,57],[52,57,53],[55,54,58],[55,58,59],[56,60,61],[56,61,57],[59,58,62],[59,62,63],[60,64,65],[60,65,61],[63,62,66],[63,66,67],[64,68,69],[64,69,65],[67,66,70],[67,70,71],[68,72,73],[68,73,69],[71,70,74],[71,74,75],[0,3,5],[0,5,4],[72,75,74],[72,74,73],[0,4,7],[0,7,1],[3,2,6],[3,6,5],[1,7,11],[1,11,8],[2,9,10],[2,10,6],[8,11,15],[8,15,12],[9,13,14],[9,14,10],[12,15,19],[12,19,16],[13,17,18],[13,18,14],[16,19,23],[16,23,20],[17,21,22],[17,22,18],[20,23,27],[20,27,24],[21,25,26],[21,26,22],[24,27,31],[24,31,28],[25,29,30],[25,30,26],[28,31,35],[28,35,32],[29,33,34],[29,34,30],[32,35,39],[32,39,36],[33,37,38],[33,38,34],[36,39,43],[36,43,40],[37,41,42],[37,42,38],[40,43,47],[40,47,44],[41,45,46],[41,46,42],[44,47,51],[44,51,48],[45,49,50],[45,50,46],[48,51,55],[48,55,52],[49,53,54],[49,54,50],[52,55,59],[52,59,56],[53,57,58],[53,58,54],[56,59,63],[56,63,60],[57,61,62],[57,62,58],[60,63,67],[60,67,64],[61,65,66],[61,66,62],[64,67,71],[64,71,68],[65,69,70],[65,70,66],[68,71,75],[68,75,72],[69,73,74],[69,74,70]]}}}};
const m = (mm) => mm / 1000;
const lista = [];

/** Tubo redondo pelo caminho `pts`, com raio de curva `dobra` nos cantos; `fechado` dá uma argola. */
function tubo(nome, material, pts, raio, { lados = 5, dobra = 0, fechado = false, u = [1, 0, 0] } = {}) {
  const secao = Array.from({ length: lados }, (_, i) => { const w = 2 * Math.PI * (i + 0.5) / lados; return [raio * Math.cos(w), raio * Math.sin(w)]; });
  const G = gaiolaVarrida({ nome, trilho: { pontos: pts, ...(dobra ? { raios: dobra } : {}), ...(fechado ? { fechado: true } : {}) }, quadro: { u, modo: 'acompanha' }, secao, fechada: true, ...(fechado ? {} : { tampas: true }), estacoes: { passo: 2000, graus: 45, flecha: 12 } });
  lista.push({ nome, material, liso: 80, pontos: G.pontos, faces: G.faces, vincos: G.vincos ?? [] });
}

/** Argola no plano yz (roda de frente para x). */
function argola(nome, material, x, y, z, R, raio, n, lados = 5) {
  const pontos = {}, faces = [], id = (i, k) => `${nome}_${(i + n) % n}_${(k + lados) % lados}`;
  for (let i = 0; i < n; i++) for (let k = 0; k < lados; k++) { const a = 2 * Math.PI * i / n, w = 2 * Math.PI * k / lados, r = R + raio * Math.cos(w); pontos[id(i, k)] = [x + raio * Math.sin(w), y + r * Math.sin(a), z + r * Math.cos(a)].map(m); faces.push([id(i, k), id(i + 1, k), id(i + 1, k + 1), id(i, k + 1)]); }
  lista.push({ nome, material, liso: 80, pontos, faces, vincos: [] });
}

/** Argola deitada, no plano xz. */
function argolaDeitada(nome, material, x, y, z, R, raio, n, lados = 5) {
  const pontos = {}, faces = [], id = (i, k) => `${nome}_${(i + n) % n}_${(k + lados) % lados}`;
  for (let i = 0; i < n; i++) for (let k = 0; k < lados; k++) { const a = 2 * Math.PI * i / n, w = 2 * Math.PI * k / lados, r = R + raio * Math.cos(w); pontos[id(i, k)] = [x + r * Math.cos(a), y + raio * Math.sin(w), z + r * Math.sin(a)].map(m); faces.push([id(i, k), id(i + 1, k), id(i + 1, k + 1), id(i, k + 1)]); }
  lista.push({ nome, material, liso: 80, pontos, faces, vincos: [] });
}

/** Almofada de contorno arredondado: anéis [recuo da borda, altura], de baixo para cima; `mapa(u, v, h)` põe cada ponto no lugar e dá a curva.
 *  `grupos`: { material: [primeiro anel, último anel] }, quando ela tem mais de um. */
function coxim(nome, material, a, b, aneis, mapa, { n = 20, e = 5, grupos = null } = {}) {
  const pontos = {}, faces = [], pot = (c) => Math.sign(c) * Math.abs(c) ** (2 / e);
  aneis.forEach(([d, h], j) => { for (let i = 0; i < n; i++) { const w = 2 * Math.PI * (i + 0.5) / n; pontos[`${nome}_${j}_${i}`] = mapa((a - d) * pot(Math.cos(w)), (b - d) * pot(Math.sin(w)), h).map(m); } });
  pontos[`${nome}_ini`] = mapa(0, 0, aneis[0][1]).map(m); pontos[`${nome}_fim`] = mapa(0, 0, aneis.at(-1)[1]).map(m);
  for (let i = 0; i < n; i++) { const s = (i + 1) % n, q = (j, k) => `${nome}_${j}_${k}`; faces.push([q(0, i), q(0, s), `${nome}_ini`]); for (let j = 0; j + 1 < aneis.length; j++) faces.push([q(j, i), q(j + 1, i), q(j + 1, s), q(j, s)]); const z = aneis.length - 1; faces.push([q(z, s), q(z, i), `${nome}_fim`]); }
  const g = grupos && Object.entries(grupos).map(([mat, [p, q]]) => ({ nome: mat, pontos: [...Array.from({ length: q - p + 1 }, (_, k) => Array.from({ length: n }, (_, i) => `${nome}_${p + k}_${i}`)).flat(), ...(p === 0 ? [`${nome}_ini`] : []), ...(q === aneis.length - 1 ? [`${nome}_fim`] : [])] }));
  lista.push({ nome, material, liso: 80, pontos, faces, vincos: [], grupos: g });
}

/** As faces olham para fora: decide pelo sinal do volume. */
function virar(M) {
  let vol = 0;
  for (const f of M.faces) for (let i = 1; i + 1 < f.length; i++) { const [a, b, c] = [f[0], f[i], f[i + 1]].map((k) => M.pontos[k]); vol += a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0]); }
  return vol < 0 ? { ...M, faces: M.faces.map((f) => [...f].reverse()) } : M;
}

/** Caixa de cantos retos ou chanfrados (`chanfro` em mm): móvel, chapa, tela. Tela e adesivo: 3 mm de espessura, encostados na frente da parte. */
function caixa(nome, material, x0, x1, y0, y1, z0, z1, chanfro = 0) {
  const f = chanfro, pontos = {}, faces = [], X = [x0, x1], Y = [y0, y1], Z = [z0, z1], s = [1, -1], id = (...i) => `${nome}_${i.join('')}`;
  if (!f) {
    for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) pontos[id(i, j, k)] = [X[i], Y[j], Z[k]].map(m);
    faces.push([id(0, 0, 0), id(0, 0, 1), id(0, 1, 1), id(0, 1, 0)], [id(1, 0, 0), id(1, 1, 0), id(1, 1, 1), id(1, 0, 1)], [id(0, 0, 0), id(1, 0, 0), id(1, 0, 1), id(0, 0, 1)], [id(0, 1, 0), id(0, 1, 1), id(1, 1, 1), id(1, 1, 0)], [id(0, 0, 0), id(0, 1, 0), id(1, 1, 0), id(1, 0, 0)], [id(0, 0, 1), id(1, 0, 1), id(1, 1, 1), id(0, 1, 1)]);
  } else {
    /* cada canto vira três pontos, um por face */
    const p = (i, j, k, e) => id(i, j, k, 'xyz'[e]);
    for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) for (const e of [0, 1, 2]) pontos[p(i, j, k, e)] = [X[i] + (e === 0 ? 0 : f * s[i]), Y[j] + (e === 1 ? 0 : f * s[j]), Z[k] + (e === 2 ? 0 : f * s[k])].map(m);
    const quad = (e, a) => { const v = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([b, c]) => { const q = [0, 0, 0]; q[e] = a; q[(e + 1) % 3] = b; q[(e + 2) % 3] = c; return p(...q, e); }); return a ? v : v.reverse(); };
    for (const e of [0, 1, 2]) for (const a of [0, 1]) faces.push(quad(e, a));
    for (const e of [0, 1, 2]) { const u = (e + 1) % 3, w = (e + 2) % 3; for (const b of [0, 1]) for (const c of [0, 1]) { const q = (a) => { const r = [0, 0, 0]; r[e] = a; r[u] = b; r[w] = c; return r; }; const v = [p(...q(0), u), p(...q(1), u), p(...q(1), w), p(...q(0), w)]; faces.push((b + c) % 2 ? v : v.reverse()); } }
    for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) { const v = [0, 1, 2].map((e) => p(i, j, k, e)); faces.push((i + j + k) % 2 ? v : v.reverse()); }
  }
  lista.push({ nome, material, liso: 20, pontos, faces, vincos: [] });
}

/** Forma redonda em pé: `perfil` é [raio, altura] de baixo para cima, no eixo que passa por (x, z). */
function torno(nome, material, perfil, x, z, n = 12) {
  const pontos = {}, faces = [], q = (j, i) => `${nome}_${j}_${(i + n) % n}`, fim = perfil.length - 1;
  perfil.forEach(([r, y], j) => { for (let i = 0; i < n; i++) { const w = 2 * Math.PI * i / n, R = Math.max(r, 0.5); pontos[q(j, i)] = [x + R * Math.sin(w), y, z + R * Math.cos(w)].map(m); } });
  for (let j = 0; j < fim; j++) for (let i = 0; i < n; i++) faces.push([q(j, i), q(j, i + 1), q(j + 1, i + 1), q(j + 1, i)]);
  faces.push(Array.from({ length: n }, (_, i) => q(0, n - 1 - i)), Array.from({ length: n }, (_, i) => q(fim, i)));
  lista.push({ nome, material, liso: 50, pontos, faces, vincos: [] });
}

/** Almofada solta ou travesseiro: duas metades de pano costuradas na borda, cheias no meio, com quinas em ponta e lados puxados para dentro.
 *  `a`, `b`: meia largura e meia profundidade; `alto`: grossura no meio; `mapa(u, v, h)` põe no lugar (veja `deitada` e `encostada`). `botao`: quanto o meio afunda; `cheia`: menor = mais gorda perto da borda. */
function fofo(nome, material, a, b, alto, mapa, { n = 6, puxa = 0.09, baixo = 0.32, botao = 0, cheia = 0.42 } = {}) {
  const pontos = {}, faces = [], borda = (i, k) => i === 0 || k === 0 || i === n || k === n;
  const id = (l, i, k) => `${nome}_${borda(i, k) ? 'c' : l}_${i}_${k}`, s = (i) => Math.sin(Math.PI / 2 * (2 * i / n - 1));
  for (let i = 0; i <= n; i++) for (let k = 0; k <= n; k++) for (const l of borda(i, k) || (2 * i === n && 2 * k === n) ? ['s', 'i'] : ['s']) {
    const p = s(i), q = s(k), f = ((1 - p * p) * (1 - q * q)) ** cheia * (1 - (2 * i === n && 2 * k === n ? botao : 0));
    pontos[id(l, i, k)] = mapa(a * p * (1 - puxa * (1 - q * q) * p * p), b * q * (1 - puxa * (1 - p * p) * q * q), alto * (l === 's' ? baixo + (1 - baixo) * f : baixo * (1 - f))).map(m);
  }
  for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { faces.push([id('s', i, k), id('s', i, k + 1), id('s', i + 1, k + 1), id('s', i + 1, k)]); }
  /* o lado de baixo não aparece: um leque do meio até a costura */
  const volta = [...Array.from({ length: n }, (_, i) => [i, 0]), ...Array.from({ length: n }, (_, k) => [n, k]), ...Array.from({ length: n }, (_, i) => [n - i, n]), ...Array.from({ length: n }, (_, k) => [0, n - k])];
  volta.forEach(([i, k], j) => { const [x, z] = volta[(j + 1) % volta.length]; faces.push([id('i', n / 2, n / 2), id('c', i, k), id('c', x, z)]); });
  lista.push({ nome, material, liso: 100, pontos, faces, vincos: [] });
}
/** Lugar da almofada deitada: meio em (x, z), assentada em y; `giro` em graus. */
const deitada = (x, y, z, giro = 0) => { const c = Math.cos(giro * Math.PI / 180), s = Math.sin(giro * Math.PI / 180); return (u, v, h) => [x + c * u + s * v, y + h, z - s * u + c * v]; };
/** Lugar da almofada em pé, tombada para trás `graus`: o pé de trás em (y, z), a meia altura `b`. */
const encostada = (x, y, z, b, graus = 14, rola = 0) => { const c = Math.cos(graus * Math.PI / 180), s = Math.sin(graus * Math.PI / 180), C = Math.cos(rola * Math.PI / 180), S = Math.sin(rola * Math.PI / 180); return (u, v, h) => { const U = C * u + S * v, V = C * v - S * u + b; return [x + U, y + c * V + s * h, z - s * V + c * h]; }; };

/** Gomo estofado dentro da caixa dada: borda redonda e face abaulada, virada para `face` ('y' em cima, 'z' na frente, 'x' ou '-x' de lado). `onda`: ondulação do pano, em mm. */
function gomo(nome, material, x0, x1, y0, y1, z0, z1, { raio = 40, estufa = 14, n = 14, e = 6, face = 'y', onda = 0 } = {}) {
  const M = { y: [x0, x1, z0, z1, y0, y1], z: [x0, x1, y0, y1, z0, z1], x: [z0, z1, y0, y1, x0, x1], '-x': [z0, z1, y0, y1, x1, x0] }[face];
  const [u0, u1, v0, v1, h0, h1] = M, a = (u1 - u0) / 2, b = (v1 - v0) / 2, S = Math.sign(h1 - h0), H = Math.abs(h1 - h0) - estufa - onda, r = Math.min(raio, H * 0.55);
  coxim(nome, material, a, b, [[r * 0.25, 0], [0, H - r * 0.75], [r * 0.3, H - r * 0.22], [r * 1.15, H]], (u, v, h) => {
    const k = Math.max(0, (h - H * 0.5) / (H * 0.5)), t = h + k * (estufa * (1 - (u / a) ** 2) * (1 - (v / b) ** 2) + onda * (0.5 + 0.5 * Math.sin(u / 95 + 1) * Math.sin(v / 140)));
    const q = [(u0 + u1) / 2 + u, (v0 + v1) / 2 + v, h0 + S * t];
    return face === 'y' ? [q[0], q[2], q[1]] : face === 'z' ? q : [q[2], q[1], q[0]];
  }, { n, e });
}

/** Placa de contorno livre (um lado só, sem furo) estendida de `de` a `ate` no eixo `eixo`: 'x' usa pontos [z, y]; 'z' usa [x, y]. */
function chapa(nome, material, contorno, de, ate, eixo) {
  const pontos = {}, faces = [], n = contorno.length, id = (i, k) => `${nome}_${(i + n) % n}_${k}`;
  contorno.forEach(([p, y], i) => [de, ate].forEach((d, k) => { pontos[id(i, k)] = (eixo === 'x' ? [d, y, p] : [p, y, d]).map(m); }));
  for (let i = 0; i < n; i++) faces.push([id(i, 0), id(i + 1, 0), id(i + 1, 1), id(i, 1)]);
  faces.push(contorno.map((_, i) => id(n - 1 - i, 0)), contorno.map((_, i) => id(i, 1)));
  lista.push({ nome, material, liso: 20, pontos, faces, vincos: [] });
}

/** Pano pronto, solto no nos-modelar e guardado em `panos/<qual>.json` (mm). `mapa(x, y, z)` põe cada ponto no lugar; só gire e mova, sem espelhar.
 *  `cores`: um material, ou { material do pano: material aqui } quando ele tem dois. */
function malha(nome, qual, cores, mapa, parte = Object.keys(PANOS[qual])[0]) {
  const P = PANOS[qual][parte], id = (i) => `${nome}_${i}`, mats = Object.keys(P.faces), um = typeof cores === 'string';
  const pontos = Object.fromEntries(P.pontos.map((p, i) => [id(i), mapa(...p).map(m)]));
  const grupos = um ? null : mats.map((k) => ({ nome: cores[k], pontos: [...new Set(P.faces[k].flat())].map(id) }));
  lista.push({ nome, material: um ? cores : null, liso: 50, pontos, faces: mats.flatMap((k) => P.faces[k].map((f) => f.map(id))), vincos: [], ...(grupos ? { grupos } : {}) });
}
export const TABELA = { altura: 1700, x: 500, fundo: 440, prateleiras: [470, 860, 1260] };

function montar(T) {
  const { x: X, fundo: F, prateleiras: P } = T, M = 'mod-branco';
  [[-430, 70], [430, 70], [-430, 380], [430, 380]].forEach(([x, z], i) => torno(`pe${i}`, 'mod-madeira', [[18, 0], [30, 74]], x, z, 4));
  caixa('chao', M, -X + 24, X - 24, 70, 96, 0, F - 6);
  caixa('costas', 'rotulo-azul', -X + 24, X - 24, 96, 1664, 0, 14);
  caixa('ladoE', 'mod-madeira', -X, -X + 26, 70, 1664, 0, F); caixa('ladoD', 'mod-madeira', X - 26, X, 70, 1664, 0, F);
  caixa('topo', 'mod-madeira', -X, X, 1662, 1700, 0, 450);
  P.forEach((y, i) => caixa(`prateleira${i}`, M, -X + 24, X - 24, y, y + 24, 12, F - 6));
  caixa('divisaoA', M, 70, 92, P[2] + 24, 1664, 12, F - 10); caixa('divisaoB', M, -110, -88, P[1] + 24, P[2], 12, F - 10);
  /* gavetas de baixo */
  [['rotulo-rosa', -468, -4], ['mod-verde', 4, 468]].forEach(([cor, a, b], i) => {
    frente(`gaveta${i}`, cor, a, b, 94, 472, 410, 446, 8); const x = (a + b) / 2;
    caixa(`puxador${i}`, 'mod-madeira', x - 60, x + 60, 372, 392, 444, 450);
  });
  /* fraldas dobradas, em pilhas com faixa colorida */
  const pilha = (k, x, y, n, cor) => { for (let i = 0; i < n; i++) pano(`fralda${k}${i}`, i % 2 ? 'lencol' : M, x - 84 + 3 * (i % 2), x + 84 - 3 * (i % 2), y + i * 78, y + 78 + i * 78, 110, 415 - 5 * (i % 2), 16); };
  pilha('a', -378, P[0] + 24, 3); pilha('b', -190, P[0] + 24, 2);
  /* toalhas enroladas: duas embaixo e a de cima no vão entre elas, encostada nas duas */
  const rolo = (nome, cor, x0, y0, meio = 249) => malha(nome, 'toalha-enrolada', cor, (x, y, z) => [x0 + z, y0 + y, meio - x]);
  [[-35, 0, 'rotulo-rosa'], [77, 0, 'rotulo-amarelo'], [26.8, 105.3, 'mod-azul']].forEach(([x, y, cor], i) => rolo(`rolo${i}`, cor, x, P[0] + 24 + y));
  /* cestos */
  const cesto = (k, cor, x, y, a, alto, fundo = [[16, alto - 30]]) => coxim(`cesto${k}`, cor, a, 165, [[16, 0], [0, alto], [12, alto], ...fundo], (u, v, h) => [x + u, y + h, 232 + v], { n: 8, e: 7 });
  cesto('A', 'rotulo-amarelo', 350, P[0] + 24, 105, 190);
  cesto('B', 'rotulo-verde', -290, P[1] + 24, 150, 170, []);
  for (let i = 0; i < 2; i++) rolo(`toalha${i}`, ['rotulo-rosa', M][i], -405 + i * 122, P[1] + 24 + 170, 232);
  ['mod-azul', 'rotulo-creme', 'mod-verde'].forEach((cor, i) => malha(`toalhaB${i}`, 'toalha-dobrada', cor, (x, y, z) => [75 + 3 * (i % 2) + x, P[1] + 24 + 74 * i + y, 100 + z]));
  [[290, 'rotulo-rosa', 150], [400, 'rotulo-amarelo', 190]].forEach(([x, cor, h], i) => { const y = P[1] + 24; torno(`pote${i}`, cor, [[44, y], [48, y + h]], x, 250, 6); torno(`tampa${i}`, 'mod-branco', [[50, y + h], [40, y + h + 26]], x, 250, 6); });
  pilha('c', 190, P[2] + 24, 3); pilha('d', 378, P[2] + 24, 1);
  /* bichinho de pelúcia: corpo redondo, orelhas caídas, focinho claro */
  const y = P[2] + 20, bola = (nome, cor, a, b, c, x, h, z, n = 10, aneis = [[a * 0.45, -0.88], [a * 0.05, -0.35], [a * 0.05, 0.35], [a * 0.45, 0.88]]) => coxim(nome, cor, a, b, aneis, (u, v, t) => [x + u, h + t * c, z + v], { n, e: 2 });
  bola('bichoCorpo', 'rotulo-marrom', 100, 88, 92, -210, y + 82, 240, 8);
  bola('bichoCabeca', 'rotulo-marrom', 92, 82, 82, -210, y + 224, 250, 8);
  bola('bichoFocinho', 'rotulo-creme', 42, 30, 30, -210, y + 204, 322, 6, [[14, -0.9], [0, 0], [14, 0.9]]);
  for (const s of [-1, 1]) {
    const k = s < 0 ? 'E' : 'D';
    coxim(`bichoOrelha${k}`, 'rotulo-rosa', 34, 66, [[0, 0], [6, 26]], (u, v, h) => [-210 + s * (78 + h * 0.8 - v * 0.25), y + 232 + v, 250 + u], { n: 8, e: 2 });
    bola(`bichoPata${k}`, 'rotulo-creme', 36, 44, 34, -210 + s * 66, y + 36, 320, 5, [[10, -0.95], [0, 0], [12, 0.95]]);
    caixa(`bichoOlho${k}`, 'mod-grafite', -210 + s * 34 - 8, -210 + s * 34 + 8, y + 240, y + 260, 316, 330);
  }
  caixa('bichoNariz', 'mod-grafite', -221, -199, y + 208, y + 222, 340, 354);
}

/** Chapinha de contorno convexo [[u, v], ...], de h0 a h1; `lugar(u, v, h)` põe cada ponto na peça. */
function prisma(nome, material, contorno, h0, h1, lugar) {
  const pontos = {}, n = contorno.length, q = (j, i) => `${nome}_${j}_${i % n}`;
  contorno.forEach(([u, v], i) => [h0, h1].forEach((h, j) => { pontos[q(j, i)] = lugar(u, v, h).map(m); }));
  const faces = contorno.map((_, i) => [q(0, i), q(0, i + 1), q(1, i + 1), q(1, i)]);
  faces.push(contorno.map((_, i) => q(0, n - 1 - i)), contorno.map((_, i) => q(1, i)));
  lista.push({ nome, material, liso: 40, pontos, faces, vincos: [] });
}

/** Frente de gaveta ou porta: só a face da frente tem a quina quebrada. */
function frente(nome, material, x0, x1, y0, y1, z0, z1, c) {
  const pontos = {}, q = (j, i) => `${nome}_${j}_${i % 4}`, aneis = [[0, z0], [0, z1 - c], [c, z1]];
  aneis.forEach(([d, z], j) => [[x0 + d, y0 + d], [x1 - d, y0 + d], [x1 - d, y1 - d], [x0 + d, y1 - d]].forEach(([x, y], i) => { pontos[q(j, i)] = [x, y, z].map(m); }));
  const faces = [[3, 2, 1, 0].map((i) => q(0, i)), [0, 1, 2, 3].map((i) => q(2, i))];
  for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) faces.push([q(j, i), q(j, i + 1), q(j + 1, i + 1), q(j + 1, i)]);
  lista.push({ nome, material, liso: 20, pontos, faces, vincos: [] });
}

/** Pano dobrado: os lados fazem barriga. */
function pano(nome, material, x0, x1, y0, y1, z0, z1, g = 14) {
  const y = (y0 + y1) / 2;
  prisma(nome, material, [[x0 + g, y0], [x1 - g, y0], [x1, y], [x1 - g, y1], [x0 + g, y1], [x0, y]], z0, z1, (u, v, h) => [u, v, h]);
}
export function derivar(T) { lista.length = 0; montar(T); return lista.map(virar); }

export function gerarPassos(T) {
  return derivar(T).flatMap((M, i) => {
    const id = i + 1, sel = { origem: { op: 'subdivisao', id } };
    return [
      ['subdivisao', { origemId: id, vertices: Object.keys(M.pontos), faces: M.faces, niveis: 0, liso: M.liso, ...(M.vincos.length ? { vincos: M.vincos } : {}), ...(M.grupos ? { grupos: M.grupos } : {}) }],
      ['parte', { nome: M.nome, sel }],
      ...(M.grupos ? M.grupos.map((g) => ['material', { sel: { origem: { op: 'subdivisao', id, parte: g.nome } }, usa: g.nome }]) : [['material', { sel, usa: M.material }]]),
    ];
  });
}

/* Encaixes de propósito: a ponta de uma parte entra na outra, escondida. */
const CONTATOS = [
  ['bichoCabeca', 'bichoCorpo', 28, 'o bichinho de pelúcia é costurado e senta no nicho'],
  ['bichoCabeca', 'bichoFocinho', 35, 'o bichinho de pelúcia é costurado e senta no nicho'],
  ['bichoCabeca', 'bichoOlhoD', 28, 'o bichinho de pelúcia é costurado e senta no nicho'],
  ['bichoCabeca', 'bichoOlhoE', 28, 'o bichinho de pelúcia é costurado e senta no nicho'],
  ['bichoCabeca', 'bichoOrelhaD', 28, 'o bichinho de pelúcia é costurado e senta no nicho'],
  ['bichoCabeca', 'bichoOrelhaE', 28, 'o bichinho de pelúcia é costurado e senta no nicho'],
  ['bichoCorpo', 'bichoPataD', 44, 'o bichinho de pelúcia é costurado e senta no nicho'],
  ['bichoCorpo', 'bichoPataE', 44, 'o bichinho de pelúcia é costurado e senta no nicho'],
  ['bichoCorpo', 'prateleira2', 28, 'o bichinho de pelúcia é costurado e senta no nicho'],
  ['bichoFocinho', 'bichoNariz', 28, 'o bichinho de pelúcia é costurado e senta no nicho'],
  ['bichoPataD', 'prateleira2', 28, 'o bichinho de pelúcia é costurado e senta no nicho'],
  ['bichoPataE', 'prateleira2', 28, 'o bichinho de pelúcia é costurado e senta no nicho'],
  ['cestoA', 'prateleira0', 28, 'a pilha assenta na prateleira do nicho'],
  ['cestoB', 'prateleira1', 28, 'a pilha assenta na prateleira do nicho'],
  ['cestoB', 'toalha0', 28, 'a pilha assenta na prateleira do nicho'],
  ['cestoB', 'toalha1', 28, 'a pilha assenta na prateleira do nicho'],
  ['chao', 'costas', 28, 'as chapas do armário se encontram coladas'],
  ['chao', 'gaveta0', 28, 'as chapas do armário se encontram coladas'],
  ['chao', 'gaveta1', 28, 'as chapas do armário se encontram coladas'],
  ['chao', 'ladoD', 28, 'as chapas do armário se encontram coladas'],
  ['chao', 'ladoE', 28, 'as chapas do armário se encontram coladas'],
  ['chao', 'pe0', 28, 'o armário assenta no pé'],
  ['chao', 'pe1', 28, 'o armário assenta no pé'],
  ['chao', 'pe2', 28, 'o armário assenta no pé'],
  ['chao', 'pe3', 28, 'o armário assenta no pé'],
  ['costas', 'divisaoA', 28, 'as chapas do armário se encontram coladas'],
  ['costas', 'divisaoB', 28, 'as chapas do armário se encontram coladas'],
  ['costas', 'ladoD', 28, 'as chapas do armário se encontram coladas'],
  ['costas', 'ladoE', 28, 'as chapas do armário se encontram coladas'],
  ['costas', 'prateleira0', 28, 'as chapas do armário se encontram coladas'],
  ['costas', 'prateleira1', 28, 'as chapas do armário se encontram coladas'],
  ['costas', 'prateleira2', 28, 'as chapas do armário se encontram coladas'],
  ['costas', 'topo', 28, 'as chapas do armário se encontram coladas'],
  ['divisaoA', 'prateleira2', 28, 'as chapas do armário se encontram coladas'],
  ['divisaoA', 'topo', 28, 'as chapas do armário se encontram coladas'],
  ['divisaoB', 'prateleira1', 28, 'as chapas do armário se encontram coladas'],
  ['divisaoB', 'prateleira2', 28, 'as chapas do armário se encontram coladas'],
  ['fraldaa0', 'fraldaa1', 28, 'a pilha assenta na prateleira do nicho'],
  ['fraldaa0', 'prateleira0', 28, 'a pilha assenta na prateleira do nicho'],
  ['fraldaa1', 'fraldaa2', 28, 'a pilha assenta na prateleira do nicho'],
  ['fraldab0', 'fraldab1', 28, 'a pilha assenta na prateleira do nicho'],
  ['fraldab0', 'prateleira0', 28, 'a pilha assenta na prateleira do nicho'],
  ['fraldac0', 'fraldac1', 28, 'a pilha assenta na prateleira do nicho'],
  ['fraldac0', 'prateleira2', 28, 'a pilha assenta na prateleira do nicho'],
  ['fraldac1', 'fraldac2', 28, 'a pilha assenta na prateleira do nicho'],
  ['fraldad0', 'prateleira2', 28, 'a pilha assenta na prateleira do nicho'],
  ['gaveta0', 'prateleira0', 28, 'as chapas do armário se encontram coladas'],
  ['gaveta0', 'puxador0', 28, 'o puxador prende na gaveta'],
  ['gaveta1', 'prateleira0', 28, 'as chapas do armário se encontram coladas'],
  ['gaveta1', 'puxador1', 28, 'o puxador prende na gaveta'],
  ['ladoD', 'prateleira0', 28, 'as chapas do armário se encontram coladas'],
  ['ladoD', 'prateleira1', 28, 'as chapas do armário se encontram coladas'],
  ['ladoD', 'prateleira2', 28, 'as chapas do armário se encontram coladas'],
  ['ladoD', 'topo', 28, 'as chapas do armário se encontram coladas'],
  ['ladoE', 'prateleira0', 28, 'as chapas do armário se encontram coladas'],
  ['ladoE', 'prateleira1', 28, 'as chapas do armário se encontram coladas'],
  ['ladoE', 'prateleira2', 28, 'as chapas do armário se encontram coladas'],
  ['ladoE', 'topo', 28, 'as chapas do armário se encontram coladas'],
  ['pote0', 'prateleira1', 28, 'a pilha assenta na prateleira do nicho'],
  ['pote0', 'tampa0', 28, 'a pilha assenta na prateleira do nicho'],
  ['pote1', 'prateleira1', 28, 'a pilha assenta na prateleira do nicho'],
  ['pote1', 'tampa1', 28, 'a pilha assenta na prateleira do nicho'],
  ['prateleira0', 'rolo0', 28, 'a pilha assenta na prateleira do nicho'],
  ['prateleira0', 'rolo1', 28, 'a pilha assenta na prateleira do nicho'],
  ['prateleira1', 'toalhaB0', 28, 'a pilha assenta na prateleira do nicho'],
  ['rolo1', 'rolo2', 28, 'a pilha assenta na prateleira do nicho'],
  ['toalhaB0', 'toalhaB1', 28, 'a pilha assenta na prateleira do nicho'],
  ['toalhaB1', 'toalhaB2', 28, 'a pilha assenta na prateleira do nicho'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-armario-fraldas', desc: 'armário de nichos com fraldas empilhadas, toalhas, cestos e um bichinho de pelúcia' },
  PARAMS: TABELA,
  MATERIAIS: {
    'rotulo-amarelo': { tipo: 'liso', cor: '#EDCB6C' },
    'rotulo-verde': { tipo: 'liso', cor: '#7FB07A' },
    'rotulo-azul': { tipo: 'liso', cor: '#6F9FCB' },
    'rotulo-rosa': { tipo: 'liso', cor: '#E8A9AE' },
    'rotulo-creme': { tipo: 'liso', cor: '#F6EDD8' },
    'rotulo-marrom': { tipo: 'liso', cor: '#A67C5E' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-madeira': { tipo: 'liso', cor: '#D9B98C' },
    'mod-azul': { tipo: 'liso', cor: '#3F7FB5' },
    'mod-verde': { tipo: 'liso', cor: '#5FB3A1' },
    'lencol': { tipo: 'liso', cor: '#DCEBEA' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'armário de nichos com fraldas empilhadas, toalhas, cestos e um bichinho de pelúcia',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
