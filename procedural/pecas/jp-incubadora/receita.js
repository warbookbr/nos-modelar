/* jp-incubadora — incubadora de hospital com cúpula transparente, duas portinholas redondas, painel aceso e tubo de ar.
 *
 * Gerada por ferramentas/pecas_macias.py do jogo; mude lá. Medidas em mm; frente em +z. */
import { gaiolaVarrida } from '../../nucleo/gaiola-varrida.js';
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

export const TABELA = { altura: 1400, meio: 300, cupula: { a: 418, b: 262, y: 822 }, portinhola: { x: 170, y: 985, raio: 88 } };

function montar(T) {
  const { meio: Z, cupula: C, portinhola: P } = T;
  /* base: dois pés compridos com rodinhas, corpo de gavetas, bandeja larga */
  for (const [s, k] of [[-1, 'E'], [1, 'D']]) {
    prisma(`pe${k}`, 'mod-cinza', [[15, 62], [580, 62], [585, 92], [560, 126], [40, 126], [10, 92]], s * 330 - 30, s * 330 + 30, (u, v, h) => [h, v, u]);
    rodizio(`${k}a`, s * 330, 60); rodizio(`${k}b`, s * 330, 540);
  }
  caixa('corpo', 'mod-branco', -372, 372, 126, 640, 40, 540, 22);
  for (let i = 0; i < 2; i++) {
    frente(`gaveta${i}`, i ? 'mod-verde' : 'mod-cinza', -335, 335, 160 + i * 235, 380 + i * 235, 538, 556, 6);
    caixa(`puxador${i}`, 'mod-aco', -90, 90, 312 + i * 235, 326 + i * 235, 555, 570);
  }
  coxim('bandeja', 'mod-branco', 455, 285, [[60, 0], [0, 50], [0, 188]], (u, v, h) => [u, 638 + h, Z + v], { n: 14, e: 7 });
  /* painel aceso */
  frente('painel', 'mod-grafite', -330, 330, 694, 806, 570, 592, 6);
  caixa('tela', 'tela-noite', -310, 20, 708, 792, 591, 595);
  [[-290, 24], [-262, 40], [-234, 18], [-206, 52], [-178, 30]].forEach(([x, h], i) => caixa(`onda${i}`, 'tela-verde', x, x + 14, 750 - h / 2, 750 + h / 2, 594, 597));
  caixa('telaLuz', 'rotulo-amarelo', -120, -10, 728, 772, 594, 597);
  [['rotulo-rosa', 90], ['rotulo-amarelo', 170], ['rotulo-verde', 250]].forEach(([cor, x], i) => tubo(`botao${i}`, cor, [[x, 750, 588], [x, 750, 600]], 24, { lados: 6, u: [1, 0, 0] }));
  /* cúpula: casca por fora e por dentro, frente que deita no alto */
  const deita = (h) => (h > 300 ? 0.3 * (h - 300) : 0);
  coxim('cupula', 'vidro', C.a, C.b, [[62, 420], [16, 300], [16, 0], [0, 0], [0, 306], [50, 432]], (u, v, h) => [u, C.y + h, Z + v - (v > 0 ? deita(h) : 0)], { n: 14, e: 8 });
  coxim('tampa', 'mod-branco', 372, 176, [[4, 0], [0, 24], [22, 42]], (u, v, h) => [u, C.y + 424 + h, Z - 22 + v], { n: 14, e: 7 });
  tubo('alca', 'mod-aco', [[-130, 1280, 278], [-130, 1330, 278], [130, 1330, 278], [130, 1280, 278]], 10, { lados: 4 });
  for (const [s, k] of [[-1, 'E'], [1, 'D']]) {
    const f = Z + C.b;
    laco(`portinhola${k}`, 'mod-azul', 14, 3, 14, (w) => [[s * P.x + P.raio * Math.cos(w), P.y + P.raio * Math.sin(w), f], [Math.cos(w), Math.sin(w), 0], [0, 0, 1]]);
    caixa(`trinco${k}`, 'mod-branco', s * P.x + s * 82 - 16, s * P.x + s * 82 + 16, P.y - 24, P.y + 24, f + 2, f + 22);
  }
  /* colchão com ninho macio */
  coxim('colchao', 'lencol', 340, 190, [[4, 0], [0, 38], [20, 56]], (u, v, h) => [u, 824 + h, Z - 10 + v], { n: 10 });
  tubo('ninho', 'rotulo-rosa', [[210, 900, 170], [-230, 900, 170], [-230, 900, 410], [210, 900, 410]], 30, { lados: 5, dobra: 110, u: [0, 1, 0] });
  pano('manta', 'rotulo-amarelo', 40, 190, 874, 912, 215, 372, 12);
  /* tubo de ar da base para a cúpula */
  tubo('ar', 'mod-azul', [[360, 420, 200], [481, 420, 200], [481, 1040, 200], [405, 1040, 200]], 17, { lados: 5, dobra: 58, u: [0, 1, 0] });
  tubo('bocal', 'mod-grafite', [[396, 1040, 200], [436, 1040, 200]], 27, { lados: 6, u: [0, 1, 0] });
  /* haste com a bolsa de soro */
  tubo('haste', 'mod-aco', [[-420, 740, 170], [-478, 740, 170], [-478, 1392, 170], [-478, 1392, 330]], 8, { lados: 4, u: [0, 1, 0] });
  prisma('bolsa', 'rotulo-azul', [[240, 1378], [232, 1362], [232, 1240], [262, 1212], [308, 1212], [338, 1240], [338, 1362], [330, 1378]], -492, -464, (u, v, h) => [h, v, u]);
  tubo('gancho', 'mod-aco', [[-478, 1392, 285], [-478, 1370, 285]], 5, { lados: 4 });
}

/** Argola em qualquer plano ou contorno: `f(w)` dá [ponto, direção para fora, direção do eixo]. */
function laco(nome, material, n, lados, r, f) {
  const pontos = {}, faces = [], q = (i, k) => `${nome}_${(i + n) % n}_${(k + lados) % lados}`;
  for (let i = 0; i < n; i++) { const [p, o, e] = f(2 * Math.PI * (i + 0.5) / n); for (let k = 0; k < lados; k++) { const a = 2 * Math.PI * (k + 0.5) / lados; pontos[q(i, k)] = p.map((c, j) => m(c + r * (Math.cos(a) * o[j] + Math.sin(a) * e[j]))); faces.push([q(i, k), q(i + 1, k), q(i + 1, k + 1), q(i, k + 1)]); } }
  lista.push({ nome, material, liso: 80, pontos, faces, vincos: [] });
}

/** Rodinha presa na ponta do pé. */
function rodizio(k, x, z) {
  tubo(`roda${k}`, 'mod-grafite', [[x - 13, 33, z], [x + 13, 33, z]], 33, { lados: 8, u: [0, 1, 0] });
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
  ['alca', 'tampa', 13, 'o corpo da incubadora é montado em camadas'],
  ['ar', 'bocal', 37, 'o tubo de ar liga a base à cúpula'],
  ['ar', 'corpo', 17, 'o tubo de ar liga a base à cúpula'],
  ['ar', 'cupula', 37, 'a cúpula transparente recebe a parte'],
  ['bandeja', 'colchao', 7, 'a roupa macia assenta no colchão'],
  ['bandeja', 'corpo', 7, 'o corpo da incubadora é montado em camadas'],
  ['bandeja', 'cupula', 9, 'a cúpula transparente recebe a parte'],
  ['bandeja', 'haste', 37, 'a bolsa pende da haste presa na base'],
  ['bandeja', 'painel', 20, 'o comando prende no painel'],
  ['bocal', 'cupula', 24, 'a cúpula transparente recebe a parte'],
  ['bolsa', 'gancho', 12, 'a bolsa pende da haste presa na base'],
  ['botao0', 'painel', 9, 'o comando prende no painel'],
  ['botao1', 'painel', 9, 'o comando prende no painel'],
  ['botao2', 'painel', 9, 'o comando prende no painel'],
  ['colchao', 'manta', 11, 'a roupa macia assenta no colchão'],
  ['colchao', 'ninho', 15, 'a roupa macia assenta no colchão'],
  ['corpo', 'gaveta0', 7, 'a gaveta prende no corpo'],
  ['corpo', 'gaveta1', 7, 'a gaveta prende no corpo'],
  ['corpo', 'peD', 5, 'o corpo da incubadora é montado em camadas'],
  ['corpo', 'peE', 5, 'o corpo da incubadora é montado em camadas'],
  ['cupula', 'portinholaD', 17, 'a cúpula transparente recebe a parte'],
  ['cupula', 'portinholaE', 17, 'a cúpula transparente recebe a parte'],
  ['cupula', 'tampa', 13, 'a cúpula transparente recebe a parte'],
  ['gancho', 'haste', 12, 'a bolsa pende da haste presa na base'],
  ['gaveta0', 'puxador0', 6, 'a gaveta prende no corpo'],
  ['gaveta1', 'puxador1', 6, 'a gaveta prende no corpo'],
  ['onda0', 'tela', 6, 'o comando prende no painel'],
  ['onda1', 'tela', 6, 'o comando prende no painel'],
  ['onda2', 'tela', 6, 'o comando prende no painel'],
  ['onda3', 'tela', 6, 'o comando prende no painel'],
  ['onda4', 'tela', 6, 'o comando prende no painel'],
  ['painel', 'tela', 6, 'o comando prende no painel'],
  ['peD', 'rodaDa', 6, 'a rodinha prende no pé da base'],
  ['peD', 'rodaDb', 6, 'a rodinha prende no pé da base'],
  ['peE', 'rodaEa', 6, 'a rodinha prende no pé da base'],
  ['peE', 'rodaEb', 6, 'a rodinha prende no pé da base'],
  ['portinholaD', 'trincoD', 15, 'o corpo da incubadora é montado em camadas'],
  ['portinholaE', 'trincoE', 15, 'o corpo da incubadora é montado em camadas'],
  ['tela', 'telaLuz', 6, 'o comando prende no painel'],
].map(([a, b, mm, motivo]) => ({ par: [a, b], motivo, penetracaoMaxima: m(mm) }));

const receita = {
  meta: { nome: 'jp-incubadora', desc: 'incubadora de hospital com cúpula transparente, duas portinholas redondas, painel aceso e tubo de ar' },
  PARAMS: TABELA,
  MATERIAIS: {
    'vidro': { tipo: 'liso', cor: '#8FB6C4' },
    'rotulo-amarelo': { tipo: 'liso', cor: '#EDCB6C' },
    'rotulo-verde': { tipo: 'liso', cor: '#7FB07A' },
    'rotulo-azul': { tipo: 'liso', cor: '#6F9FCB' },
    'rotulo-rosa': { tipo: 'liso', cor: '#E8A9AE' },
    'tela-noite': { tipo: 'liso', cor: '#141C44' },
    'tela-verde': { tipo: 'liso', cor: '#35D873' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-cinza': { tipo: 'liso', cor: '#B4BCC2' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-azul': { tipo: 'liso', cor: '#3F7FB5' },
    'mod-verde': { tipo: 'liso', cor: '#5FB3A1' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
    'lencol': { tipo: 'liso', cor: '#DCEBEA' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z', ...Object.assign({}, ...derivar(TABELA).map((M) => M.pontos)) },
  PLANO: {
    categoria: 'moveis',
    objeto: 'incubadora de hospital com cúpula transparente, duas portinholas redondas, painel aceso e tubo de ar',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: TABELA.altura },
    partes: derivar(TABELA).map(({ nome, grupos }) => ({ nome, forma: grupos ? 'estofado de dois materiais com borda arredondada' : 'tubo ou estofado de borda arredondada', tecnica: 'subdivisao' })),
    criteriosDeReprovacao: ['estofado de quina viva', 'tubo solto da armação', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
