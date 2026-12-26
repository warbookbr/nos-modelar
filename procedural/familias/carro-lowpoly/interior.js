/* interior.js — o que fica dentro do vão do conversível (`cabine-aberta.js`), em mm: os bancos, o painel com o console, os comandos (volante,
   alavanca de marcha, freio de mão, saídas de ar e a faixa do meio), os mostradores e o forro das portas. A pessoa aprovou a forma por fora e
   pediu um interior melhor que o do desenho: "só precisa melhorar o volante, painel, marcha etc" (2026-12-25).

   As medidas são as de gente, e não mudam com o carro. Para trás elas contam do pé do para-brisa (`d`); a altura do painel e do volante conta da
   borda do vão, e a dos bancos, do piso. O motorista fica do lado esquerdo do carro (x positivo).

   Com a `escalaDaCabine` abaixo de 1, o interior é o da cabine de gente, com cada vértice vezes a escala.

   Cada peça sai de dois jeitos: `barraDeSecoes`, o sólido entre seções paralelas de mesma contagem de pontos, e a união das que se tocam num
   corpo só. Onde uma parte entra em outra (a coluna no painel, a alavanca no console), ela entra `ENGASTE` mm, e a receita declara o contato.
   Função pura e determinística. */
import { triangularFace } from '../../nucleo/triangulacao-face.js';
import { BARRA, CABINE, emEscala } from './cabine-aberta.js';

export const ENGASTE = 8;
/** As partes do interior, na ordem em que a composição as emite. */
export const PARTES_DO_INTERIOR = Object.freeze(['bancos', 'painel', 'comandos', 'mostradores', 'forro']);
/** E todas as da cabine aberta, com a barra e a capota (`cabine-aberta.js`). */
export const PARTES_DA_CABINE = Object.freeze([...PARTES_DO_INTERIOR, 'barra', 'capota']);
export const VOLANTE = Object.freeze({ d: 480, abaixoDaBorda: 45, inclinacao: 25, raio: 187, tubo: 30, lados: 12 });
export const BANCO = Object.freeze({ meiaLargura: 235, apoio: 115 });
const CONSOLE = Object.freeze({ x: 85, alto: 290, fim: 950 });
const MARCHA = Object.freeze({ d: 565, x: 20, altura: 175 });
const GRAUS = Math.PI / 180;

const menos = (p, q) => p.map((v, i) => v - q[i]);
const cruz = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];

/** O sólido entre as seções, cada uma uma lista de pontos [x, y, z] na mesma ordem: as duas pontas e uma face por lado entre duas seções
    seguidas; `fechada` liga a última à primeira, sem pontas (o aro do volante). */
export function barraDeSecoes(nome, secoes, { fechada = false } = {}) {
  const n = secoes[0].length;
  const vertices = secoes.flat();
  const triangulos = [];
  const faceDoTriangulo = [];
  const faces = [];
  const face = (f, tris) => { for (const t of tris) { triangulos.push(t); faceDoTriangulo.push(faces.length); } faces.push({ nomes: [`${nome}.${f}`] }); };
  if (!fechada) face('inicio', triangularFace(secoes[0]).map(([a, b, c]) => [a, b, c]));
  const trechos = fechada ? secoes.length : secoes.length - 1;
  for (let k = 0; k < trechos; k += 1) {
    const [a, b] = [k * n, ((k + 1) % secoes.length) * n];
    for (let i = 0; i < n; i += 1) { const j = (i + 1) % n; face(`lado${k}x${i}`, [[a + j, a + i, b + i], [a + j, b + i, b + j]]); }
  }
  if (!fechada) face('fim', triangularFace(secoes.at(-1)).map(([a, b, c]) => [a, c, b].map((v) => v + (secoes.length - 1) * n)));
  /* o volume com sinal diz se as faces olham para fora */
  const volume = triangulos.reduce((s, [a, b, c]) => { const w = cruz(vertices[b], vertices[c]); return s + vertices[a][0] * w[0] + vertices[a][1] * w[1] + vertices[a][2] * w[2]; }, 0);
  return { vertices, triangulos: volume < 0 ? triangulos.map(([a, b, c]) => [a, c, b]) : triangulos, faceDoTriangulo, faces };
}

/* o prisma em x de um perfil do lado, em [d, y] */
const noLado = (nome, M, perfil, x0, x1) => barraDeSecoes(nome, [x0, x1].map((x) => perfil.map(([d, y]) => [x, y, M.zPB - d])));
/* a barra ao longo de um eixo no lado: o quadro no ponto `o`, com `a` ao longo do eixo e `u` para cima dele, os dois em [d, y] */
const quadro = (M, x, [d, y], [ad, ay]) => ([s, u, v]) => [x + v, y + s * ay + u * ad, M.zPB - (d + s * ad - u * ay)];
const poligono = (n, r, giro = 0) => Array.from({ length: n }, (_, i) => { const a = giro + (2 * Math.PI * i) / n; return [r * Math.sin(a), r * Math.cos(a)]; });

/* ------------------------------------------------------------ bancos */

const espelhada = (meia) => [...meia, ...[...meia].reverse().map(([x, t]) => [-x, t])];
/* o encosto e o apoio de cabeça, inclinados: `d0` é a face de trás dele na altura do assento; a seção vai em [x, t], t para a frente */
function encosto(M, nome, x, d0, { meia, apoios, afina }) {
  const { assento, ombros, cabeca, k } = M;
  const secao = (pts, y, e = 1, t0 = 0) => pts.map(([dx, t]) => [x + e * dx, y, M.zPB - (d0 + k * (y - assento)) + t0 + e * t]);
  const partes = [barraDeSecoes(`${nome}Encosto`, [secao(meia, assento - 45), secao(meia, ombros, afina)])];
  const { grossura: g } = CABINE;
  for (const [i, dx] of apoios.entries()) {
    const largo = BANCO.apoio;
    const bloco = [[dx - largo, 0.1 * g], [dx + largo, 0.1 * g], [dx + largo - 18, 0.85 * g], [dx - largo + 18, 0.85 * g]];
    const alto = bloco.map(([a, t]) => [dx + (a - dx) * 0.82, t * 0.82 + 4]);
    partes.push(barraDeSecoes(`${nome}Apoio${i}`, [secao(bloco, ombros + 28), secao(alto, cabeca)]));
    const haste = [[dx - 52, 0.3 * g], [dx + 52, 0.3 * g], [dx + 52, 0.62 * g], [dx - 52, 0.62 * g]];
    partes.push(barraDeSecoes(`${nome}Haste${i}`, [secao(haste, ombros - 12), secao(haste, ombros + 28 + 12)]));
  }
  return partes;
}
/* o assento: a seção de frente, com o pé recuado e as abas dos lados, de `d0` a `d1`, com a frente inclinada */
function assento(M, nome, x, meia, d0, d1) {
  const secao = (d, porAltura) => espelhada(meia).map(([dx, h]) => [x + dx, M.piso + h, M.zPB - (d + porAltura * h)]);
  return barraDeSecoes(`${nome}Assento`, [secao(d0 + 45, -0.16), secao(d1, M.k)]);
}

function bancos(M) {
  const { meiaLargura: w } = BANCO;
  const { encosto: dE, grossura: g, assento: h, assentoDeTras } = CABINE;
  const daFrente = { meia: espelhada([[200, 0], [w, 0.45 * g], [w, 1.2 * g], [w - 42, 1.35 * g], [w - 85, g]]), apoios: [0], afina: 0.86 };
  const meioAssento = [[w - 60, 0], [w - 60, 85], [w, 110], [w, h + 12], [w - 42, h + 30], [w - 95, h]];
  const saida = {};
  for (const [nome, sx] of [['bancoEsq', 1], ['bancoDir', -1]]) {
    const x = (sx * M.x) / 2;
    /* o assento entra embaixo do encosto e acaba antes da face de trás dele */
    saida[nome] = [assento(M, nome, x, meioAssento, dE - 430, dE + g - 65 - M.k * h), ...encosto(M, nome, x, dE + g, daFrente)];
  }
  if (M.atras) {
    const b = M.x - 70;
    const atras = M.paredeDeTras(M.assento);
    const secao = espelhada([[b - 30, 0], [b - 12, 0.4 * g], [b - 12, 1.05 * g], [b - 60, 1.2 * g], [b - 118, g], [102, g], [45, 1.2 * g]]);
    saida.bancoDeTras = [
      assento(M, 'bancoDeTras', 0, [[b - 40, 0], [b, 90], [b, h + 5], [b - 60, h + 22], [b - 130, h], [90, h], [45, h + 22]], atras - g - assentoDeTras, atras - 65 - M.k * h),
      ...encosto(M, 'bancoDeTras', 0, atras, { meia: secao, apoios: [M.x / 2, -M.x / 2], afina: 1 }),
    ];
  }
  return saida;
}

/* ------------------------------------------------------------ painel, com o capuz e o console */

/* a face do painel que olha para o motorista, em [d abaixo da borda]: do alto dela ao pé */
const FACE_DO_PAINEL = Object.freeze([[340, -30], [300, -175]]);
/* a face dos mostradores, no fundo do capuz */
const FACE_DOS_MOSTRADORES = Object.freeze([[330, 40], [362, -70]]);
function painel(M) {
  const c = M.borda;
  const d0 = M.zPB - M.zFrente;
  const xm = M.x / 2;
  const daBorda = (pts) => pts.map(([d, y]) => [d, c + y]);
  const H = M.piso + CONSOLE.alto;
  return { painel: [
    noLado('painel', M, daBorda([[d0, -14], [285, 8], ...FACE_DO_PAINEL, [235, -265], [d0, -265]]), -M.x, M.x),
    noLado('capuz', M, daBorda([[195, -25], [228, 50], [385, 64], [392, 44], ...FACE_DOS_MOSTRADORES, [285, -100], [200, -100]]), xm - 160, xm + 160),
    noLado('console', M, [[190, M.piso], [190, c - 235], [309, c - 145], [470, H], [735, H], [752, H + 80], [CONSOLE.fim, H + 80], [CONSOLE.fim, M.piso]], -CONSOLE.x, CONSOLE.x),
  ] };
}

/* ------------------------------------------------------------ comandos e mostradores */

/** O centro e o eixo do volante, em [d, y], o eixo apontado para o motorista. */
export function eixoDoVolante(M) {
  const a = VOLANTE.inclinacao * GRAUS;
  return { x: M.x / 2, centro: [VOLANTE.d, M.borda - VOLANTE.abaixoDaBorda], eixo: [Math.cos(a), Math.sin(a)] };
}
function volante(M) {
  const { x, centro, eixo } = eixoDoVolante(M);
  /* s ao longo do eixo, para o motorista; u para cima no plano do aro; v para o lado */
  const q = quadro(M, x, centro, eixo);
  const { raio, tubo, lados } = VOLANTE;
  /* a face de dentro do aro é plana em cada lado dele, e cada raio entra no meio de uma, e no meio de um lado do miolo: a união não corta quina */
  const secao = [[-tubo / 2, raio - tubo], [-tubo / 2, raio], [tubo / 2, raio], [tubo / 2, raio - tubo]];
  const aro = barraDeSecoes('aro', Array.from({ length: lados }, (_, i) => {
    const a = (2 * Math.PI * (i + 0.5)) / lados;
    return secao.map(([s, rr]) => q([s, rr * Math.cos(a), rr * Math.sin(a)]));
  }), { fechada: true });
  /* a coluna e o miolo, um corpo só ao longo do eixo */
  const miolo = barraDeSecoes('miolo', [[-165, 32], [-34, 27], [-32, 54], [-4, 58], [10, 44]].map(([s, rr]) => poligono(8, rr, Math.PI / 8).map(([v, u]) => q([s, u, v]))));
  const raios = [90, 180, 270].map((g) => {
    const [cu, cv] = [Math.cos(g * GRAUS), Math.sin(g * GRAUS)];
    const noRaio = (rr, w, s0, s1) => [[s0, -w], [s1, -w], [s1, w], [s0, w]].map(([s, l]) => q([s, rr * cu - l * cv, rr * cv + l * cu]));
    return barraDeSecoes(`raio${g}`, [noRaio(44, 16, -25, -11), noRaio(raio * Math.cos(Math.PI / lados) - tubo / 2, 16, -7, 7)]);
  });
  return [aro, miolo, ...raios];
}
function marcha(M) {
  const { d, x, altura } = MARCHA;
  const H = M.piso + CONSOLE.alto;
  const nivel = (h, r, n, deita = 0.16) => poligono(n, r, Math.PI / n).map(([dx, dz]) => [x + dx, H + h, M.zPB - (d + deita * Math.max(h, 0)) + dz]);
  return [
    barraDeSecoes('base', [nivel(-ENGASTE, 54, 4), nivel(10, 54, 4), nivel(44, 20, 4)]),
    barraDeSecoes('haste', [nivel(30, 10, 4), nivel(altura - 48, 9, 4)]),
    barraDeSecoes('pomo', [nivel(altura - 60, 16, 6), nivel(altura - 34, 31, 6), nivel(altura - 12, 28, 6), nivel(altura, 13, 6)]),
  ];
}
function freioDeMao(M) {
  const H = M.piso + CONSOLE.alto;
  const [x, pe, ponta] = [-56, [722, H - ENGASTE], [560, H + 72]];
  const L = Math.hypot(ponta[0] - pe[0], ponta[1] - pe[1]);
  const q = quadro(M, x, pe, [(ponta[0] - pe[0]) / L, (ponta[1] - pe[1]) / L]);
  const quadrado = (s, r) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([u, v]) => q([s, u, v]));
  return [barraDeSecoes('freioDeMao', [quadrado(-6, 9), quadrado(0.42 * L, 9), quadrado(0.46 * L, 15), quadrado(L, 13)])];
}
/* uma placa rente a uma face em [d, y], a primeira ponta em cima: `f` é a fração da face até o centro, `s` quanto ela sai */
function naFace(M, nome, [a, b], x, f, contorno, s) {
  const c = M.borda;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const abaixo = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  /* a normal da face, para trás */
  const n = [-abaixo[1], abaixo[0]];
  const o = [a[0] + f * (b[0] - a[0]), c + a[1] + f * (b[1] - a[1])];
  return barraDeSecoes(nome, [-ENGASTE, s].map((t) => contorno.map(([v, u]) => [x + v, o[1] - u * abaixo[1] + t * n[1], M.zPB - (o[0] - u * abaixo[0] + t * n[0])])));
}
const placa = (w, h) => [[-w, -h], [w, -h], [w, h], [-w, h]];
const XS_DOS_MOSTRADORES = 70;
function comandos(M) {
  const lateral = M.x - 75;
  return {
    volante: volante(M),
    marcha: marcha(M),
    freioDeMao: freioDeMao(M),
    faixaDoMeio: [naFace(M, 'faixaDoMeio', FACE_DO_PAINEL, 0, 0.46, placa(88, 48), 6)],
    saidaDeArEsq: [naFace(M, 'saidaDeArEsq', FACE_DO_PAINEL, lateral, 0.36, placa(48, 30), 6)],
    saidaDeArDir: [naFace(M, 'saidaDeArDir', FACE_DO_PAINEL, -lateral, 0.36, placa(48, 30), 6)],
  };
}
const mostradores = (M) => Object.fromEntries([['mostradorEsq', 1], ['mostradorDir', -1]].map(([nome, s]) => [nome, [naFace(M, nome, FACE_DOS_MOSTRADORES, M.x / 2 + s * XS_DOS_MOSTRADORES, 0.5, poligono(8, 45, Math.PI / 8), 5)]]));

/* ------------------------------------------------------------ forro das portas */

/* de onde o forro começa, atrás do painel, e onde acaba, antes do fim da porta */
const FORRO = Object.freeze({ de: 352, antesDoFim: 25, apoio: 62 });
function forro(M) {
  const c = M.borda;
  const perfil = [[0, M.piso + 45], [22, M.piso + 60], [26, c - 262], [FORRO.apoio, c - 245], [FORRO.apoio, c - 205], [24, c - 190], [14, c - 45], [0, c - 35]];
  /* no de dois lugares, a parede atrás dos bancos chega antes do fim da porta */
  const zFim = Math.max(M.zPorta, M.zPB - M.paredeDeTras(M.piso)) + FORRO.antesDoFim;
  return Object.fromEntries([['forroEsq', 1], ['forroDir', -1]].map(([nome, sx]) => [nome, [
    barraDeSecoes(nome, [M.zPB - FORRO.de, zFim].map((z) => perfil.map(([t, y]) => [sx * (M.x - t), y, z]))),
  ]]));
}

/** O interior pela cabine (`E.cabineAberta`): `{ <parte>: { <corpo>: [sólidos] } }`, os sólidos de cada corpo para unir num só. */
export function interiorDaCabine(M) {
  if (M.escala === 1) return interiorDeGente(M);
  const menor = (solido) => ({ ...solido, vertices: solido.vertices.map((v) => v.map((c) => c * M.escala)) });
  return Object.fromEntries(Object.entries(interiorDeGente(emEscala(M, 1 / M.escala))).map(([parte, corpos]) => [parte, Object.fromEntries(Object.entries(corpos).map(([nome, solidos]) => [nome, solidos.map(menor)]))]));
}
function interiorDeGente(M) {
  return { bancos: bancos(M), painel: painel(M), comandos: comandos(M), mostradores: mostradores(M), forro: forro(M) };
}

/** O raio que acha cada corpo do interior, da barra e da capota, `{ <corpo>: { de, dir } }`, em mm: de dentro da cabine, onde nada fica na frente dele. */
export function raiosDoInterior(M) {
  if (M.escala === 1) return raiosDeGente(M);
  return Object.fromEntries(Object.entries(raiosDeGente(emEscala(M, 1 / M.escala))).map(([corpo, { de, dir }]) => [corpo, { de: de.map((c) => c * M.escala), dir }]));
}
function raiosDeGente(M) {
  const { x, centro, eixo } = eixoDoVolante(M);
  const c = M.borda;
  const z = (d) => M.zPB - d;
  const baixo = [0, -1, 0];
  const frente = [0, 0, 1];
  const H = M.piso + CONSOLE.alto;
  const noAssento = z(CABINE.encosto - 100);
  const noAro = VOLANTE.raio - VOLANTE.tubo / 2;
  return {
    bancoEsq: { de: [M.x / 2 + 7, M.assento + 60, noAssento], dir: baixo },
    bancoDir: { de: [-M.x / 2 - 7, M.assento + 60, noAssento], dir: baixo },
    ...(M.atras ? { bancoDeTras: { de: [M.x / 2, M.assento + 60, z(M.paredeDeTras(M.assento) - CABINE.grossura - 150)], dir: baixo } } : {}),
    painel: { de: [0, c + 5, z(240)], dir: baixo },
    volante: { de: [x + 5, centro[1] + noAro * eixo[0], z(centro[0] - noAro * eixo[1] + 60)], dir: frente },
    marcha: { de: [MARCHA.x + 2, H + 200, z(MARCHA.d + 0.16 * MARCHA.altura + 2)], dir: baixo },
    freioDeMao: { de: [-56, H + 140, z(600)], dir: baixo },
    faixaDoMeio: { de: [10, c - 90, z(380)], dir: frente },
    saidaDeArEsq: { de: [M.x - 70, c - 80, z(380)], dir: frente },
    saidaDeArDir: { de: [-M.x + 70, c - 80, z(380)], dir: frente },
    mostradorEsq: { de: [x + XS_DOS_MOSTRADORES + 4, c - 18, z(375)], dir: frente },
    mostradorDir: { de: [x - XS_DOS_MOSTRADORES + 4, c - 18, z(375)], dir: frente },
    forroEsq: { de: [M.x - 90, c - 225, z(700)], dir: [1, 0, 0] },
    forroDir: { de: [-M.x + 90, c - 225, z(700)], dir: [-1, 0, 0] },
    ...(M.barra ? { barra: { de: [0, M.alto + 100, M.barra.z - BARRA.deita - BARRA.noAlto / 2], dir: baixo } } : {}),
    ...(M.capota ? { capota: { de: [7, M.alto, M.zFim + 5], dir: baixo } } : {}),
  };
}
/** Os corpos de cada parte da cabine aberta, por opção de `lugares`. */
export const corposDaCabine = ({ atras, barra, capota }) => ({
  bancos: ['bancoEsq', 'bancoDir', ...(atras ? ['bancoDeTras'] : [])],
  painel: ['painel'],
  comandos: ['volante', 'marcha', 'freioDeMao', 'faixaDoMeio', 'saidaDeArEsq', 'saidaDeArDir'],
  mostradores: ['mostradorEsq', 'mostradorDir'],
  forro: ['forroEsq', 'forroDir'],
  ...(barra ? { barra: ['barra'] } : {}),
  ...(capota ? { capota: ['capota'] } : {}),
});
