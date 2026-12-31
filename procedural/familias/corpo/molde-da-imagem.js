/* molde-da-imagem.js — a pele do corpo de base aberta em ilhas planas, em milímetro. Cada canto de face tem um nome, `ilha|anel|lado` nos tubos e `ilha|ponto` na cabeça,
   e o molde dá o lugar de cada nome na ilha dele. Só o corpo de base entra na conta: por isso o mesmo nome tem o mesmo lugar em todo personagem.
   O dedo é um ramo do fim do braço, com ilha própria: `ilha|volta|lado`, e a ponta aberta em pétalas, uma por lado. */
import { assentar, relaxar, virados } from './planificar.js';

/* Os pedaços de cada tubo: do anel `de` ao `ate` (sem eles, o tubo todo), com a volta aberta do lado `abre` ao `fecha`. O lado 0 é a frente; a emenda do tronco desce
   da nuca pelas costas, a do braço e a da perna ficam por dentro, e a do pé separa o peito da sola. `parado` é o anel que fica reto, de onde os outros se medem. */
const PEDACOS = {
  tronco: [{ ilha: 'tronco', abre: -8, fecha: 8, parado: 'cintura' }],
  braco: [{ ilha: 'braco', abre: -3, fecha: 9, parado: 'braco-baixo' }],
  polegar: [{ ilha: 'polegar', abre: -1, fecha: 5, redondo: true, parado: 'raiz-do-polegar' }],
  perna: [{ ilha: 'perna', ate: 'tornozelo', abre: -3, fecha: 9, parado: 'coxa-baixa' }, { ilha: 'peito-do-pe', de: 'tornozelo', abre: -3, fecha: 3, parado: 'meio-do-pe' }, { ilha: 'sola', de: 'tornozelo', abre: 3, fecha: 9, parado: 'meio-do-pe' }],
};
const TAMPAS = { polegar: 'ponta-do-polegar', perna: 'ponta-do-pe' };
/* os ramos do fim de um tubo: a volta de cada um abre do lado `abre` ao `fecha`, e a emenda corre pela palma */
const RAMOS = { indicador: [0, 5], medio: [-1, 4], anelar: [-1, 4], minimo: [-1, 4] };
/** As ilhas da mão, que se medem na mão de dedos e não no corpo de base. */
export const DA_MAO = Object.freeze({ pedacos: ['polegar'], tampas: ['polegar'], ramos: Object.keys(RAMOS) });

const separar = (id) => (id.endsWith('*') ? [id.slice(0, -1), 'D'] : [id, 'E']);
export const comLado = (ilha, lado) => (ilha === 'tronco' ? ilha : `${ilha}.${lado}`);
/** O nome dos quatro cantos da placa que vai do anel i ao i + 1 e do lado k ao k + 1. O anel -1 é a costura do ramo. */
export function nomesDoQuadro(tubos, id, i, k) {
  const [tubo, lado] = separar(id), t = tubos.get(tubo), anel = (m) => t.secoes.findIndex((s) => s.ponto === m);
  for (const p of PEDACOS[tubo] ?? []) {
    if (i < (p.de ? anel(p.de) : -1) || i >= (p.ate ? anel(p.ate) : t.secoes.length)) continue;
    const c = [k - t.lados, k, k + t.lados].find((x) => x >= p.abre && x < p.fecha); if (c === undefined) continue;
    return [[i, c], [i, c + 1], [i + 1, c + 1], [i + 1, c]].map(([a, b]) => `${comLado(p.ilha, lado)}|${a}|${b}`);
  }
  throw new Error(`corpo: o tubo '${id}' não tem lugar na imagem no anel ${i}, lado ${k}`);
}
/** Os nomes em volta da ponta de um tubo e o do meio dela; nulo no tronco, cuja ponta sai para a cabeça entrar. */
export function nomesDaTampa(id, n) { const [tubo, lado] = separar(id); if (!TAMPAS[tubo]) return null; return [...Array.from({ length: n }, (_, i) => `${TAMPAS[tubo]}.${lado}|${i}`), `${TAMPAS[tubo]}.${lado}|meio`]; }

/** Os nomes dos quatro cantos da placa da volta j à j + 1 de um ramo, do lado i ao i + 1. */
export function nomesDoRamo(id, ramo, j, i) {
  const { 1: lado } = separar(id), [abre, fecha] = RAMOS[ramo] ?? [], c = [i, i - (fecha - abre)].find((x) => x >= abre && x < fecha); if (c === undefined) throw new Error(`corpo: o ramo '${ramo}' do tubo '${id}' não tem lugar na imagem`);
  return [[j, c], [j, c + 1], [j + 1, c + 1], [j + 1, c]].map(([a, b]) => `${ramo}.${lado}|${a}|${b}`);
}
/** Os da pétala da ponta: os dois da última volta e o dela. */
export const nomesDaPontaDoRamo = (id, ramo, j, i) => { const [a, b] = nomesDoRamo(id, ramo, j, i); return [a, b, `${a}|ponta`]; };

/* a ilha de cada placa da cabeça; o rosto vai de uma ponta da nuca à outra, com a frente no meio */
function ilhaDaPlaca({ zona, pontos, lado, fio }) {
  if (fio || pontos.includes('m-topo')) return 'cabelo';
  if (zona === 'olho' || zona === 'iris') return `olho.${lado}`;
  if (zona === 'boca') return 'boca';
  return pontos.some((n) => /^([vw]-o|concha)/.test(n)) ? `orelha.${lado}` : 'rosto';
}
const NA_NUCA = ['m-h8', 'm-g8', 'm-n8'];
/** O nome de cada canto de uma placa da cabeça. */
export function nomesDaPlaca(placa) { const ilha = ilhaDaPlaca(placa); return placa.pontos.map((n) => `${ilha}|${n}${ilha === 'rosto' && NA_NUCA.includes(n) ? `@${placa.lado}` : ''}`); }

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const daIlha = (ilha) => (n) => n.startsWith(`${ilha}|`);
const triangulosDa = (faces, ilha) => faces.filter((f) => daIlha(ilha)(f[0]));

/* o começo de um tubo aberto: cada anel deitado, com o comprimento dele, e cada lado descendo o que ele mede no corpo */
function abrirTubo(tubo, { ilha, de, ate, abre, fecha, parado }, lugar) {
  const anel = (m) => tubo.secoes.findIndex((s) => s.ponto === m); const a = de ? anel(de) : -1, b = ate ? anel(ate) : tubo.secoes.length - 1, nome = (i, k) => `${ilha}|${i}|${k}`; const P = new Map();
  const tem = (i, k) => lugar.has(nome(i, k)); const meio = (abre + fecha) / 2;
  for (let i = a; i <= b; i += 1) for (const s of [1, -1]) { let x = 0; for (let k = meio; k >= abre && k <= fecha; k += s) { if (!tem(i, k)) continue; if (k !== meio && tem(i, k - s)) x += s * dist(lugar.get(nome(i, k)), lugar.get(nome(i, k - s))); P.set(nome(i, k), [x, 0]); } }
  const reto = anel(parado); const desce = tubo.id === 'tronco' ? -1 : 1;
  for (let k = abre; k <= fecha; k += 1) for (const s of [1, -1]) { let y = 0; for (let i = reto; i >= a && i <= b; i += s) { if (!tem(i, k)) continue; if (i !== reto && tem(i - s, k)) y += s * desce * dist(lugar.get(nome(i, k)), lugar.get(nome(i - s, k))); P.get(nome(i, k))[1] = y; } }
  return P;
}
/* o começo de um pedaço de saia larga e desigual, que aberto anel por anel nasce dobrado: a beira numa roda, na proporção do comprimento dela, e o resto assentado dentro. A beira
   convexa não deixa dobra, e a roda tem a área do pedaço */
function naRoda(T, de) {
  const beira = beiraDe(T)[0], passo = beira.map((n, i) => dist(de(n), de(beira[(i + 1) % beira.length]))), total = passo.reduce((s, x) => s + x, 0), r = total / (2 * Math.PI); let anda = 0;
  const P = new Map(beira.map((n, i) => { const a = 2 * Math.PI * anda / total; anda += passo[i]; return [n, [r * Math.cos(a), -r * Math.sin(a)]]; })); return assentar(T, P, new Set(beira));
}
/* o começo de um ramo aberto: cada volta deitada em volta do meio dela, a distância média entre elas, e a pétala de cada lado da última */
function abrirRamo(ilha, [abre, fecha], T, de) {
  const P = new Map(), nome = (j, k) => `${ilha}|${j}|${k}`; const voltas = 1 + Math.max(...T.flat().map((n) => Number(n.split('|')[1]))); let y = 0;
  for (let j = 0; j < voltas; j += 1) {
    const l = Array.from({ length: fecha - abre + 1 }, (_, i) => nome(j, abre + i)); const x = [0]; l.slice(1).forEach((n, i) => x.push(x[i] + dist(de(l[i]), de(n))));
    if (j) y += l.reduce((s, n, i) => s + dist(de(n), de(nome(j - 1, abre + i))), 0) / l.length;
    l.forEach((n, i) => P.set(n, [x[i] - x.at(-1) / 2, y]));
  }
  for (const n of T.flat()) if (n.endsWith('|ponta')) { const [, j, k] = n.split('|').map(Number), [a, b] = [nome(j, k), nome(j, k + 1)]; P.set(n, [(P.get(a)[0] + P.get(b)[0]) / 2, y + (dist(de(n), de(a)) + dist(de(n), de(b))) / 2]); }
  return P;
}
/* um disco: as voltas de nomes, de fora para dentro, cada ponto na direção do primeiro da mesma posição */
function disco(voltas, raios, angulo) { const P = new Map(); voltas.forEach((l, i) => l.forEach((n, k) => { if (!P.has(n)) P.set(n, [raios[i](k) * Math.cos(angulo(k)), -raios[i](k) * Math.sin(angulo(k))]); })); return P; }
function beiraDe(triangulos) {
  const segue = new Map(), arestas = new Set(triangulos.flatMap((t) => t.map((n, i) => `${n}>${t[(i + 1) % 3]}`))); for (const t of triangulos) t.forEach((a, i) => { const b = t[(i + 1) % 3]; if (!arestas.has(`${b}>${a}`)) segue.set(a, b); });
  const voltas = []; while (segue.size) { const l = [segue.keys().next().value]; for (;;) { const n = segue.get(l.at(-1)); segue.delete(l.at(-1)); if (n === l[0] || n === undefined) break; l.push(n); } voltas.push(l); } return voltas.sort((a, b) => b.length - a.length);
}

/**
 * `{ lugares }`: cada nome com o [u, v] dele na ilha, em milímetro, com v para baixo. `malha` são os triângulos do corpo de base, com três nomes cada, e
 * `vertices`, os três pontos de cada um. Com `so`, abre só as ilhas ditas ali, `{ pedacos, tampas, ramos }`; sem ele, as do corpo e as da cabeça, fora as da mão.
 */
export function fazerMolde({ tubos, malha, vertices, so = null }) {
  const lugar = new Map(); malha.forEach((f, i) => f.forEach((n, j) => lugar.set(n, vertices[i][j]))); const lugares = new Map(); const de = (n) => lugar.get(n);
  const abrir = (ilha, comeco, tapa = () => []) => {
    const T = triangulosDa(malha, ilha), tapados = tapa(T); const P = comeco(T, tapados); relaxar([...T, ...tapados], P, de); const ruins = virados(T, P);
    if (ruins.length) throw new Error(`corpo: a ilha '${ilha}' da imagem ficou com ${ruins.length} triângulos dobrados (${ruins[0].join(', ')})`);
    for (const [n, p] of P) if (!n.startsWith('vao')) lugares.set(n, p);
  };
  const abre = (grupo, id) => (so ?? DA_MAO)[grupo].includes(id) === Boolean(so);
  for (const [id, pedacos] of Object.entries(PEDACOS).filter(([q]) => abre('pedacos', q))) for (const p of pedacos) { const inteiro = { ...p, ilha: comLado(p.ilha, 'E') }; abrir(inteiro.ilha, (T) => (p.redondo ? naRoda(T, de) : abrirTubo(tubos.get(id), inteiro, lugar))); }
  for (const [, t] of Object.entries(TAMPAS).filter(([q]) => abre('tampas', q))) abrir(`${t}.E`, (T) => { const l = beiraDe(T)[0], c = `${t}.E|meio`; return new Map([...l.map((n, i) => { const r = dist(de(n), de(c)), a = 2 * Math.PI * i / l.length; return [n, [r * Math.cos(a), -r * Math.sin(a)]]; }), [c, [0, 0]]]); });
  for (const [r, volta] of so ? Object.entries(RAMOS) : []) abrir(`${r}.E`, (T) => abrirRamo(`${r}.E`, volta, T, de));
  if (!so) {
  /* o rosto: a beira de fora vem do cilindro em volta da cabeça, os vãos do olho, da boca e da orelha se fecham com um ponto no meio, e o resto se assenta e relaxa */
  abrir('rosto', (T, tapados) => {
    const beira = beiraDe(T)[0]; const cil = (n) => { const [x, y, z] = de(n); let a = Math.atan2(x, z - CENTRO_DA_CABECA); if (n.endsWith('@E')) a = Math.PI; if (n.endsWith('@D')) a = -Math.PI; return [RAIO_DA_CABECA * a, -y]; };
    return assentar([...T, ...tapados], new Map(beira.map((n) => [n, cil(n)])), new Set(beira));
  }, (T) => beiraDe(T).slice(1).flatMap((l, k) => { lugar.set(`vao-${k}`, [0, 1, 2].map((e) => l.reduce((s, n) => s + de(n)[e], 0) / l.length)); return l.map((n, i) => [l[(i + 1) % l.length], n, `vao-${k}`]); }));
  abrir('cabelo', (T) => { const beira = beiraDe(T)[0]; const alto = de('cabelo|m-topo'); const P = new Map(beira.map((n) => { const p = de(n), a = Math.atan2(p[0], p[2] - alto[2]), r = dist(p, alto) * 1.15; return [n, [r * Math.sin(a), r * Math.cos(a)]]; })); return assentar(T, P, new Set(beira)); });
  for (const ilha of ['orelha.E', 'olho.E', 'boca']) abrir(ilha, (T) => {
    const beira = beiraDe(T)[0]; const c = [0, 1, 2].map((e) => beira.reduce((s, n) => s + de(n)[e], 0) / beira.length); const N = T.reduce((s, t) => { const [p, q, r] = t.map(de), u = q.map((x, e) => x - p[e]), v = r.map((x, e) => x - p[e]); return [s[0] + u[1] * v[2] - u[2] * v[1], s[1] + u[2] * v[0] - u[0] * v[2], s[2] + u[0] * v[1] - u[1] * v[0]]; }, [0, 0, 0]);
    const m = Math.hypot(N[0], N[2]), lado = [N[2] / m, 0, -N[0] / m]; const P = new Map(beira.map((n) => { const p = de(n).map((x, e) => x - c[e]); return [n, [p[0] * lado[0] + p[2] * lado[2], -p[1]]]; })); return assentar(T, P, new Set(beira));
  });
  }
  /* o molde é igual dos dois lados: a ilha do meio fica com a média dela e do reflexo, e a do lado direito é o reflexo da outra */
  const par = (n) => { const [ilha, a, b] = n.split('|'); if (ilha === 'tronco') return `tronco|${a}|${-Number(b)}`; return `${ilha}|${a.replace(/([.@])([ED])$/, (_, x, l) => x + (l === 'E' ? 'D' : 'E'))}`; };
  for (const [n, p] of [...lugares]) if (/^(tronco|rosto|cabelo|boca)\|/.test(n)) { const q = lugares.get(par(n)); if (par(n) < n) continue; const m = [(p[0] - q[0]) / 2, (p[1] + q[1]) / 2]; lugares.set(n, m); lugares.set(par(n), [-m[0], m[1]]); }
  for (const [n, p] of [...lugares]) { const [ilha, ...resto] = n.split('|'); if (ilha.endsWith('.E')) lugares.set(`${ilha.slice(0, -1)}D|${resto.join('|').replace(/([.@])E$/, '$1D')}`, [-p[0], p[1]]); }
  return { lugares };
}
/* o eixo do cilindro que dá a beira do rosto, em milímetro à frente do pescoço, e o raio dele */
const CENTRO_DA_CABECA = 5, RAIO_DA_CABECA = 78;
