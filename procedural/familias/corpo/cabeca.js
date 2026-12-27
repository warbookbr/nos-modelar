/* cabeca.js — a malha de uma cabeça a partir de medidas nomeadas, em milímetro e grau, costurada ponto a ponto no último anel do pescoço.

   Todo rosto usa a mesma malha-base: os mesmos pontos nomeados e as mesmas placas, e só a posição dos pontos muda. Cada ponto sai de uma conta direta sobre as
   medidas do rosto (largura do olho, saliência da maçã, queda da mandíbula). Os dois lados são calculados em separado, e por isso `lados` pode torcer um deles.
   A ferida e os dentes são módulos: a ferida troca as placas de um lugar por uma borda saltada e um fundo, e cada dente é uma cunha fechada dentro da boca.

   Eixos: x para a esquerda da pessoa, y para cima a partir da linha dos olhos e z para a frente. */
import { cruz, escalar, menos, mistura, soma, tamanho, unitario, vezes } from '../../../modulos/movimento/src/vetor.js';
import { FERIDA, abrirFerida, eixosDaFerida, pintarFerida } from './ferida.js';

export class ErroDaCabeca extends Error { constructor(m) { super(`cabeça: ${m}`); this.name = 'ErroDaCabeca'; } }
const nao = (m) => { throw new ErroDaCabeca(m); };
const quatroCasas = (c) => Math.round(Math.round(c * 1e7) / 1e3) / 1e4 + 0;
const RAD = Math.PI / 180;

/* o contorno do cabelo, da testa à nuca; as pontas `p` ficam entre duas partes dele, para o recorte ter mecha e não degrau */
const CABELO = ['m-h0', 'p1', 'h1', 'p2', 'h2', 'p3', 'h3', 'h4', 'h5', 'p6', 'h6', 'p7', 'h7', 'p8', 'm-h8'];
const PARTES_DO_CABELO = CABELO.map((n) => n.replace('m-', ''));

/** As medidas de um rosto comum. Um rosto é a diferença dele para estas, e `lados.E` ou `lados.D`, a diferença de um lado só. */
export const PADRAO = {
  altura: 1694, avanco: 0,
  cranio: { largura: 150, frente: 95, tras: 97, topo: 104 },
  testa: { altura: 74, recua: 14 },
  supercilio: { altura: 20, salta: 2, carrega: 0, sobrancelha: 1 },
  orbita: { fundo: 5, largura: 46, altura: 36, cai: 0 },
  olho: { afasta: 32, largura: 34, cima: 7.5, baixo: 5.5, inclina: 1, globo: 19, fundo: 0, iris: 7.5, olharLado: 0, olharAlto: 0 },
  nariz: { altura: 44, largura: 35, ponte: 13, salta: 23, corcova: 0, arrebita: 0 },
  maca: { salta: 0, largura: 122, altura: 27 },
  bochecha: { funda: 4 },
  boca: { altura: 66, largura: 54, abre: 1.6, canto: 0, salta: 0 },
  labio: { cima: 8, baixo: 10, salta: 3 },
  mandibula: { largura: 116, angulo: 74, gira: 0, cai: 0, avanca: 0, desvia: 0, torce: 0 },
  queixo: { baixo: 112, largura: 36, salta: 0 },
  /* a largura inteira do pescoço, logo abaixo da mandíbula */
  pescoco: { largura: 108 },
  papada: { cheia: 0 },
  orelha: { altura: 62, abre: 17, lobulo: 10 },
  /* o volume do cabelo em cada região, o quanto a franja desce, e o recorte do contorno: quanto cada parte dele sobe */
  cabelo: { frente: 9, topo: 9, lado: 9, nuca: 7, avanca: 4, tufos: 0, recorte: Object.fromEntries(PARTES_DO_CABELO.map((n) => [n, 0])) },
  dentes: { cima: 0, baixo: 0, comprimento: 9, falhas: [] },
  massas: [], mechas: [], feridas: [], lados: {},
  /* até quantos graus de dobra o sombreado do rosto é macio: menos deixa os planos à vista */
  vinco: 48,
};
/* Uma massa é um gomo grande do cabelo, do contorno ao alto, entre as partes `de` e `ate` do contorno: `cheia` é quanto ele sai no meio, `ponta` quanto a beira dele
   desce ali, `pico` onde fica o meio, de 0 (em `de`) a 1 (em `ate`), e `vira` quantas partes o meio anda por volta até o alto. Nas beiras dela o cabelo fica no volume
   de base, e por isso duas massas vizinhas têm um vale entre elas. Não gasta triângulo. `suja` pinta a parte de baixo dela no segundo tom. */
const MASSA = { de: '', ate: '', lado: '', cheia: 8, ponta: 0, pico: 0.5, vira: 0, suja: 0 };
const naMassa = (m, i) => { const [a, b] = [m.de, m.ate].map((n) => PARTES_DO_CABELO.indexOf(n)), u = (i - a) / (b - a); return u < 0 || u > 1 ? 0 : u <= m.pico ? (m.pico ? u / m.pico : 1) : (1 - u) / (1 - m.pico); };
/* Uma mecha é uma cunha de cabelo que sai de `de` até `ate`, na faixa que começa na `volta` 0 (o contorno), 1 ou 2, passa `desce` da beira de baixo e se afasta `sai`. */
const MECHA = { volta: 0, de: '', ate: '', lado: '', desce: 14, sai: 6, vira: 0, suja: 0 };
const DENTES_DA_FERIDA = { quantos: 4, largura: 7, altura: 8, fundo: 4 };
const FERIDA_DO_ROSTO = { lugar: '', lado: '', ...FERIDA, dentes: null };

const ehObjeto = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
function juntar(base, muda, onde = 'rosto') {
  if (!ehObjeto(muda)) nao(`${onde} é ${JSON.stringify(muda)}; use um objeto com ${Object.keys(base).join(', ')}`); const r = { ...base };
  for (const [k, v] of Object.entries(muda)) {
    if (!Object.hasOwn(base, k)) nao(`${onde}.${k} não existe; existem: ${Object.keys(base).join(', ')}`);
    if (typeof base[k] === 'number' && !Number.isFinite(v)) nao(`${onde}.${k} é ${v}; use um número`); if (typeof base[k] === 'string' && typeof v !== 'string') nao(`${onde}.${k} é ${v}; use um texto`); if (Array.isArray(base[k]) && !Array.isArray(v)) nao(`${onde}.${k} é ${v}; use uma lista`);
    r[k] = k !== 'lados' && ehObjeto(base[k]) ? juntar(base[k], v, `${onde}.${k}`) : v;
  }
  return r;
}
const LADOS = ['E', 'D'];
const conferirLado = (x, onde) => { if (!LADOS.includes(x.lado)) nao(`${onde}.lado é '${x.lado}'; use E ou D`); return x; };
/** O rosto completo, com o que ele não diz vindo de `PADRAO`. Campo desconhecido é recusado em qualquer nível, com o nome dele. */
export function completar(rosto) {
  const q = juntar(PADRAO, rosto); const { lados, massas, mechas, feridas, vinco, ...umLado } = q;
  const outros = Object.keys(lados).filter((s) => !LADOS.includes(s)); if (outros.length) nao(`rosto.lados.${outros[0]} não existe; existem: E, D`); for (const s of Object.keys(lados)) juntar(umLado, lados[s], `rosto.lados.${s}`);
  for (const d of q.dentes.falhas) if (!/^(cima|baixo)-\d+$/.test(d)) nao(`rosto.dentes.falhas tem '${d}'; use cima-1, baixo-2 e assim por diante`);
  const partes = (c, onde) => { const [a, b] = [c.de, c.ate].map((n) => PARTES_DO_CABELO.indexOf(n)); if (a < 0 || b <= a) nao(`${onde} vai de '${c.de}' a '${c.ate}'; use duas partes em ordem de ${PARTES_DO_CABELO.join(', ')}`); return [a, b]; };
  q.massas = massas.map((m, i) => { const onde = `rosto.massas[${i}]`, c = conferirLado(juntar(MASSA, m, onde), onde); partes(c, onde); if (!(c.pico >= 0 && c.pico <= 1)) nao(`${onde}.pico é ${c.pico}; use de 0 a 1`); return c; });
  q.massas.forEach((m, i) => { const [a, b] = partes(m, ''); const j = q.massas.slice(0, i).findIndex((o) => { const [c, d] = partes(o, ''); return o.lado === m.lado && a < d && c < b; }); if (j >= 0) nao(`rosto.massas[${i}] está em cima da massa ${j}; elas só dividem a beira`); });
  q.mechas = mechas.map((m, i) => { const onde = `rosto.mechas[${i}]`, c = conferirLado(juntar(MECHA, m, onde), onde); partes(c, onde); if (![0, 1, 2].includes(c.volta)) nao(`${onde}.volta é ${c.volta}; use 0, 1 ou 2`); return c; });
  q.feridas = feridas.map((f, i) => { const onde = `rosto.feridas[${i}]`, c = conferirLado(juntar(FERIDA_DO_ROSTO, f, onde), onde); if (!LUGARES.includes(c.lugar)) nao(`${onde}.lugar é '${c.lugar}'; existem: ${LUGARES.join(', ')}`); if (c.dentes) c.dentes = juntar(DENTES_DA_FERIDA, c.dentes, `${onde}.dentes`); return c; });
  return q;
}
const LUGARES = ['testa', 'tempora', 'bochecha', 'couro'];

/* ---- a malha-base ---- */
/* Os pontos que começam por `m-` ficam no meio; os outros existem dos dois lados. Uma placa é `zona: pontos em volta`; a de quatro corta do primeiro ao terceiro. */
const VOLTA_DO_OLHO = ['ci', 'c1', 'c2', 'c3', 'ce', 'b3', 'b2', 'b1'];
const VOLTA_DA_BOCA = ['m-c', 'c1', 'c2', 'canto', 'b2', 'b1', 'm-b'];
const NA_BOCA = (volta, p) => (p.startsWith('m-') ? `m-${volta}-${p.slice(2)}` : `${volta}-${p}`);
const FOCINHO = ['m-base', 'asa-b', 'sulco1', 'sulco2', 'sulco3', 'sulco4', 'm-sulco'];
const NO_CABELO = (volta, i) => (i === 0 || i === CABELO.length - 1 ? `m-${volta}-${i}` : `${volta}-${i}`);
const PESCOCO = Array.from({ length: 9 }, (_, i) => (i === 0 || i === 8 ? `m-g${i}` : `g${i}`));
const COSTURA = Array.from({ length: 9 }, (_, i) => (i === 0 || i === 8 ? `m-n${i}` : `n${i}`));
const BASE_DA_ORELHA = ['oa', 'of', 'ob', 'oc', 'om', 'od', 'ot'];
const VOLTAS_DO_CABELO = ['ha', 'hb', 'hc', 'hd'];

/* De longe, a malha-base junta pontos: some a beira do globo, a dobra da pálpebra, a concha da orelha, as pontas do cabelo e uma volta dele. */
const DE_LONGE = [[/^e-/, 'l-'], [/^d-/, 'l-'], [/^w-/, 'v-'], [/^(o?[vw]?-?)ot$/, '$1od'], [/^p1$/, 'h1'], [/^p2$/, 'h2'], [/^p3$/, 'h3'], [/^p6$/, 'h6'], [/^p7$/, 'h7'], [/^p8$/, 'h7'], ...[[1, 2], [3, 4], [5, 6], [9, 10], [11, 12], [13, 12]].map(([a, b]) => [new RegExp(`^(h[a-d])-${a}$`), `$1-${b}`]), [/^(m-)?hd-\d+$/, 'm-topo']];
const semVizinhoIgual = (l) => l.filter((n, i) => n !== l[(i + 1) % l.length]);
function placasDoLado(longe) {
  const l = []; const p = (zona, pontos, lugar) => l.push({ zona, pontos: pontos.split(' '), lugar });
  const faixa = (zona, a, b, fecha) => { for (let i = 0; i + (fecha ? 0 : 1) < a.length; i += 1) { const j = (i + 1) % a.length; l.push({ zona: typeof zona === 'function' ? zona(i) : zona, pontos: [a[i], a[j], b[j], b[i]] }); } };
  /* testa e têmpora */
  p('pele', 'm-testa p1 m-h0', 'testa'); p('pele', 'm-testa t1 h1 p1', 'testa'); p('pele', 't1 p2 h1', 'testa'); p('pele', 't1 t2 h2 p2', 'testa'); p('pele', 't2 p3 h2', 'tempora'); p('pele', 't2 t3 h3 p3', 'tempora'); p('pele', 't3 h4 h3', 'tempora');
  p('pele', 'm-glabela s1 t1 m-testa', 'testa'); p('pele', 's1 s2 t1', 'testa'); p('pele', 's2 s3 t2 t1', 'testa'); p('pele', 's3 s4 t3 t2', 'tempora'); p('pele', 's4 arco h4 t3', 'tempora');
  /* supercílio: a faixa entre a beira da órbita e a testa, que leva a sobrancelha */
  p('sobrancelha', 's1 o-c1 o-c2 s2'); p('sobrancelha', 's2 o-c2 o-c3 s3'); p('pele', 's3 o-c3 o-ce s4'); p('pele', 's1 o-ci o-c1'); p('pele', 'm-glabela m-raiz d1 s1'); p('pele', 's1 d1 o-ci');
  /* olho: beira da órbita, dobra, pálpebra, globo e íris */
  const v = (n) => VOLTA_DO_OLHO.map((x) => `${n}-${x}`);
  faixa('orbita', v('o'), v('d'), true); faixa('palpebra', v('d'), v('l'), true); faixa('orbita', v('l'), v('e'), true); faixa('olho', v('e'), v('i'), true);
  VOLTA_DO_OLHO.forEach((x, i) => l.push({ zona: 'iris', pontos: [`i-${x}`, `i-${VOLTA_DO_OLHO[(i + 1) % 8]}`, 'i-meio'] }));
  /* nariz */
  p('pele', 'm-raiz m-ponte d2 d1'); p('pele', 'm-ponte m-ponta d3 d2'); p('pele', 'd1 d2 f2 o-ci'); p('pele', 'd2 d3 asa-c f2'); p('pele', 'd3 asa asa-c');
  p('pele', 'm-ponta m-base nar d3'); p('orbita', 'd3 nar asa-b asa'); p('pele', 'nar m-base asa-b');
  /* maçã do rosto e bochecha */
  p('pele', 'o-ci f2 o-b1'); p('pele', 'f2 asa-c k1 o-b1'); p('pele', 'o-b1 k1 k2 o-b2'); p('pele', 'o-b2 k2 k3 o-b3'); p('pele', 'o-b3 k3 o-ce'); p('pele', 's4 o-ce k3 arco');
  p('pele', 'asa-c asa sulco1 k1'); p('pele', 'asa asa-b sulco1');
  p('pele', 'k2 k1 sulco1 r1', 'bochecha'); p('pele', 'k2 r1 r2 k3', 'bochecha'); p('pele', 'k3 r2 ramo arco');
  p('pele', 'sulco1 sulco2 r4 r1', 'bochecha'); p('pele', 'r1 r4 r3 r2', 'bochecha'); p('pele', 'r2 r3 j2 ramo'); p('pele', 'sulco2 sulco3 r4'); p('pele', 'r4 j1 j2 r3'); p('pele', 'sulco3 j1 r4');
  /* boca: focinho, lábio, parede e fundo */
  const b = (n) => VOLTA_DA_BOCA.map((x) => NA_BOCA(n, x));
  faixa('pele', FOCINHO, b('la')); faixa('labio', b('la'), b('lb')); faixa('boca', b('lb'), b('lc'));
  for (let i = 0; i < 6; i += 1) l.push({ zona: 'boca', pontos: [b('lc')[i], b('lc')[i + 1], 'm-garganta'] });
  /* queixo e mandíbula */
  p('pele', 'm-sulco sulco4 q0 m-queixo'); p('pele', 'sulco4 sulco3 j1 q0'); p('pele', 'm-queixo q0 q1 m-sob'); p('pele', 'q0 j1 q1');
  p('pele', 'm-sob q1 g1 m-g0'); p('pele', 'q1 j1 g2 g1'); p('pele', 'j1 j2 g3 g2'); p('pele', 'j2 oc g4 g3'); p('pele', 'ramo ob j2'); p('pele', 'ob oc j2');
  /* em volta da orelha e nuca */
  p('pele', 'arco ramo ob of'); p('pele', 'arco of oa h4'); p('pele', 'oa ot h5 h4'); p('pele', 'ot od h5'); p('pele', 'od p6 h5'); p('pele', 'od om h6 p6'); p('pele', 'h6 om oc'); p('pele', 'oc h6 g5 g4'); p('pele', 'h6 p7 g6 g5'); p('pele', 'p7 h7 g7 g6'); p('pele', 'h7 p8 g7'); p('pele', 'p8 m-h8 m-g8 g7');
  /* orelha: a volta de fora, a beira e a concha */
  const o = (n) => BASE_DA_ORELHA.map((x) => n + x);
  faixa('pele', BASE_DA_ORELHA, o('v-'), true); faixa('orelha', o('v-'), o('w-'), true); for (let i = 0; i < BASE_DA_ORELHA.length; i += 1) l.push({ zona: 'orbita', pontos: [`w-${BASE_DA_ORELHA[i]}`, `w-${BASE_DA_ORELHA[(i + 1) % BASE_DA_ORELHA.length]}`, 'concha'] }); if (longe) l.slice(-BASE_DA_ORELHA.length).forEach((q) => { q.zona = 'pele'; });
  /* cabelo */
  const voltas = [CABELO, ...VOLTAS_DO_CABELO.map((n) => CABELO.map((_, i) => NO_CABELO(n, i)))];
  for (let i = 0; i + 1 < voltas.length; i += 1) {
    const antes = l.length; faixa('cabelo', voltas[i], voltas[i + 1]);
    /* cada placa do cabelo sabe a faixa e a parte dela, para a mecha e a falha a acharem */
    for (let k = antes; k < l.length; k += 1) { l[k].fio = [i - 1, k - antes]; if ([1, 2].includes(i) && [7, 8].includes(k - antes)) l[k].lugar = 'couro'; }
  }
  for (let i = 0; i + 1 < CABELO.length; i += 1) l.push({ zona: 'cabelo', pontos: [voltas.at(-1)[i], voltas.at(-1)[i + 1], 'm-topo'] });
  /* pescoço até a costura */
  faixa('pele', PESCOCO, COSTURA);
  if (!longe) return l;
  return l.map((q) => ({ ...q, pontos: semVizinhoIgual(q.pontos.map((n) => DE_LONGE.reduce((x, [de, para]) => x.replace(de, para), n))) })).filter((q) => new Set(q.pontos).size > 2);
}
const doLado = (n, s) => (n.startsWith('m-') ? n : `${n}.${s}`);
/* as placas dos dois lados, todas viradas para o mesmo lado: a vizinha percorre a beira comum ao contrário */
function placasViradas(longe) {
  const lado = placasDoLado(longe); const todas = ['E', 'D'].flatMap((s) => lado.map((q) => ({ ...q, lado: s, pontos: q.pontos.map((n) => doLado(n, s)) })));
  const arestas = new Map(); const chave = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
  todas.forEach((q, i) => q.pontos.forEach((a, k) => { const c = chave(a, q.pontos[(k + 1) % q.pontos.length]); if (!arestas.has(c)) arestas.set(c, []); arestas.get(c).push(i); }));
  const vira = new Map([[0, false]]); const fila = [0];
  const segue = (i, a, b) => { const l = todas[i].pontos; return l[(l.indexOf(a) + 1) % l.length] === b; };
  while (fila.length) {
    const i = fila.shift(); const l = todas[i].pontos;
    l.forEach((a, k) => { const b = l[(k + 1) % l.length]; for (const j of arestas.get(chave(a, b))) if (!vira.has(j)) { vira.set(j, segue(j, a, b) ? !vira.get(i) : vira.get(i)); fila.push(j); } });
  }
  const soltas = todas.findIndex((_, i) => !vira.has(i)); if (soltas >= 0) nao(`a placa ${todas[soltas].pontos.join(' ')} não encosta nas outras`);
  /* a placa do supercílio esquerdo, com os pontos na ordem s1, s2, t1, olha para a frente: ela diz se a volta toda está do avesso */
  const guia = todas.findIndex((q) => q.pontos.join() === 's1.E,s2.E,t1.E'); const avesso = vira.get(guia);
  return todas.map((q, i) => ({ ...q, pontos: vira.get(i) !== avesso ? [q.pontos[0], ...q.pontos.slice(1).reverse()] : q.pontos }));
}
/* as placas da malha-base de cada versão, montadas no primeiro pedido */
const PLACAS = { perto: null, longe: null };
const placasDe = (detalhe) => (PLACAS[detalhe] ??= placasViradas(detalhe === 'longe'));

/* ---- o lugar de cada ponto ---- */
/* quanto cada ponto acompanha a mandíbula */
const DA_MANDIBULA = {
  'm-sulco': 0.95, 'm-queixo': 1, 'm-sob': 1, q0: 1, q1: 1, sulco4: 1, sulco3: 0.85, sulco2: 0.42, j1: 0.92, j2: 0.5, r4: 0.5, r3: 0.45, r1: 0.12, r2: 0.12, ramo: 0.12, 'm-g0': 0.35, g1: 0.28, g2: 0.12,
  canto: 0.45, b1: 1, b2: 0.85, 'm-b': 1, 'm-garganta': 0.5,
};
const daMandibula = (n) => { if (Object.hasOwn(DA_MANDIBULA, n)) return DA_MANDIBULA[n]; const q = /^(m-)?l[abc]-(.*)$/.exec(n); return q ? DA_MANDIBULA[(q[1] ?? '') + q[2]] ?? 0 : 0; };
const TUFOS = [1, -0.6, 0.8, -0.3, 0.5, -0.8, 0.9, -0.4, 0.6, -0.7, 0.3];
const ARTICULACAO = [0, -18, 2];

/* os pontos de um lado, com x para fora. `anel` são os nove pontos da costura daquele lado, no mesmo sistema */
function pontosDoLado(q, anel, longe, massas) {
  const P = {}; const W = q.cranio.largura / 2, kx = W / 75, F = q.cranio.frente; const { olho, orbita, nariz, maca, boca, labio, queixo, supercilio: sc } = q;
  const ponha = (n, x, y, z) => { P[n] = [x, y, z]; };
  /* testa */
  const ht = q.testa.altura, rc = q.testa.recua, hs = sc.altura, car = sc.carrega; const corte = q.cabelo.recorte;
  ponha('m-glabela', 0, hs - 2 - car * 0.6, F + 1 + sc.salta); ponha('m-testa', 0, hs + (ht - hs) * 0.52, F - rc * 0.3);
  ponha('s1', 12, hs + 1 - car, F + 1 + sc.salta); ponha('s2', olho.afasta, hs + 6 + car * 0.1, F - 1 + sc.salta); ponha('s3', 50 * kx, hs + 4 + car * 0.35, F - 13 + sc.salta * 0.8); ponha('s4', 63 * kx, hs - 7, F - 34);
  ponha('t1', 25 * kx, hs + (ht - hs) * 0.52, F - 4 - rc * 0.3); ponha('t2', 49 * kx, hs + (ht - hs) * 0.32, F - 18 - rc * 0.3); ponha('t3', 68 * kx, hs + 1, F - 51);
  /* linha do cabelo: as oito partes do contorno, com o recorte irregular para baixo ou para cima */
  /* a testa sobe reta do meio dela até o cabelo, e o ponto do contorno que sobe ou desce fica nessa reta */
  const cai = (rc * 0.7 + 3) / Math.max(12, (ht - hs) * 0.48);
  const H = [[0, ht, F - rc - 1], [13 * kx, ht, F - rc - 3], [26 * kx, ht - 2, F - rc - 7], [38 * kx, ht - 7, F - rc - 13], [48 * kx, ht - 14, F - rc - 21], [57 * kx, ht - 25, F - rc - 31], [64 * kx, ht - 38, F - 54], [71.5 * kx, 8, F - 74], [74 * kx, 32, F - 106], [73 * kx, 17, F - 126], [70.5 * kx, -9, F - 131], [61 * kx, -31, F - 143], [44 * kx, -47, F - 154], [23 * kx, -52, F - 161], [0, -54, F - 164]];
  H.forEach(([x, y, z], i) => { const sobe = corte[PARTES_DO_CABELO[i]]; ponha(CABELO[i], x, y + sobe, z - (i < 6 ? cai * sobe : 0)); });
  /* órbita e olho */
  const ex = olho.afasta, a = olho.largura / 2, inc = olho.inclina; const lw = orbita.largura / 2, lh = orbita.altura / 2; const zg = F - 8 - olho.fundo - olho.globo;
  const O = [[ex - lw * 0.94, 2, F - 7], [ex - lw * 0.62, hs - 6 - car, F - 1 + sc.salta], [ex + lw * 0.02, hs - 2 + car * 0.1, F - 2 + sc.salta], [ex + lw * 0.68, hs - 5 + car * 0.35, F - 13 + sc.salta * 0.8], [ex + lw * 1.1, -2 - orbita.cai * 0.5, F - 29], [ex + lw * 0.76, 2 - lh * 0.92 - orbita.cai, F - 19], [ex + lw * 0.05, 2 - lh * 1.12 - orbita.cai, F - 9], [ex - lw * 0.6, 2 - lh * 0.8 - orbita.cai * 0.6, F - 8]];
  const noGlobo = (x, y, r) => { const d = r * r - (x - ex) ** 2 - y ** 2; return zg + Math.sqrt(Math.max(4, d)); };
  const L = [[-a, -1 - inc], [-a * 0.5, olho.cima * 0.8 - inc * 0.4], [a * 0.05, olho.cima], [a * 0.6, olho.cima * 0.72 + inc * 0.5], [a, inc], [a * 0.58, -olho.baixo * 0.72 + inc * 0.4], [0, -olho.baixo], [-a * 0.55, -olho.baixo * 0.8 - inc * 0.4]];
  VOLTA_DO_OLHO.forEach((n, i) => {
    const [x, y] = [ex + L[i][0], L[i][1]]; const o = O[i]; ponha(`o-${n}`, ...o); const z = noGlobo(x, y, olho.globo + 2.6);
    ponha(`l-${n}`, x, y, z); const d = mistura(o, [x, y, z], 0.55); ponha(`d-${n}`, d[0], d[1], Math.min(d[2], z + 1) - orbita.fundo * (i === 0 || i === 4 ? 0.6 : 1));
    const [u, w] = [ex + L[i][0] * 0.95, y * 0.92]; ponha(`e-${n}`, u, w, noGlobo(u, w, olho.globo));
    const g = [180, 135, 90, 45, 0, -45, -90, -135][i] * RAD; let ix = ex + olho.olharLado + olho.iris * Math.cos(g), iy = olho.olharAlto + olho.iris * Math.sin(g);
    /* a pálpebra cobre a íris: o ponto que passaria dela para na beira */
    const beira = (cima) => { const l = cima ? [L[0], L[1], L[2], L[3], L[4]] : [L[0], L[7], L[6], L[5], L[4]]; const k = Math.max(0, l.findIndex((p, j) => j < 4 && ix - ex <= l[j + 1][0])); const [p, r] = [l[k], l[k + 1]]; return p[1] + (r[1] - p[1]) * ((ix - ex - p[0]) / (r[0] - p[0])); };
    iy = Math.min(beira(true) * 0.92 - 0.5, Math.max(beira(false) * 0.92 + 0.5, iy)); ponha(`i-${n}`, ix, iy, noGlobo(ix, iy, olho.globo + 0.3));
  });
  { const y = (P['i-c2'][1] + P['i-b2'][1]) / 2; ponha('i-meio', ex + olho.olharLado, y, noGlobo(ex + olho.olharLado, y, olho.globo + 0.5)); }
  /* nariz */
  const nb = -nariz.altura, nl = nariz.largura / 2, np = nariz.ponte / 2, zb = F + 5; const zp = zb + nariz.salta - 6, yp = nb + 11 + nariz.arrebita;
  ponha('m-raiz', 0, 4, F - 2 + sc.salta * 0.3); ponha('m-ponte', 0, nb * 0.42, mistura([F - 2], [zp], 0.48)[0] + nariz.corcova); ponha('m-ponta', 0, yp, zp); ponha('m-base', 0, nb + 1, zb + 1);
  ponha('d1', np * 0.95, 4, F - 4); ponha('d2', np, nb * 0.42, P['m-ponte'][2] - 3); ponha('d3', nl * 0.52, yp - 1, zp - 5);
  ponha('f2', nl * 0.82, nb * 0.46, F - 7); ponha('asa-c', nl * 0.86, nb + 15, F + 1); ponha('asa', nl, nb + 6, F + 2); ponha('asa-b', nl * 0.8, nb, F - 1); ponha('nar', nl * 0.36, nb + 0.5, zb + 5);
  /* maçã e bochecha */
  const ml = maca.largura / 2, ma = -maca.altura, ms = maca.salta, fu = q.bochecha.funda;
  ponha('k1', nl * 0.86 + 9, ma - 4, F - 6 + ms * 0.4); ponha('k2', 42 * kx, ma - 2, F - 8 + ms); ponha('k3', ml, ma + 5, F - 28 + ms); ponha('arco', Math.max(71 * kx, ml * 0.97) + ms * 0.2, -10, F - 60);
  const by = -boca.altura, bl = boca.largura / 2;
  const jl = q.mandibula.largura / 2, jy = -q.mandibula.angulo, qb = -queixo.baixo, ql = queixo.largura / 2;
  ponha('sulco1', Math.max(nl + 9, bl * 0.95), by + 17, F - 8 + boca.salta * 0.6); ponha('sulco2', bl + 9, by + boca.canto * 0.5, F - 17 + boca.salta * 0.5); ponha('sulco3', bl + 2, by - 18, F - 15 + boca.salta * 0.3); ponha('sulco4', bl * 0.5, by - labio.baixo - 11, F - 3 + boca.salta * 0.4);
  /* o fundo da bochecha entra para dentro e para trás, mais no meio dela que nas beiras */
  ponha('r1', 46 * kx - fu * 0.25, ma - 25, F - 21 - fu * 0.75); ponha('r2', 64 * kx - fu * 0.75, ma - 22, F - 48 - fu * 0.2); ponha('r4', bl + 15 - fu * 0.18, by - 10, F - 26 - fu * 0.45); ponha('r3', mistura([bl + 15], [jl + 4], 0.62)[0] - fu * 0.55, by - 6, F - 50);
  ponha('ramo', jl * 0.5 + 33 * kx + 5 - fu * 0.3, -46, F - 72); ponha('j2', jl, jy, F - 72); ponha('j1', jl * 0.4 + ql * 1.18, jy * 0.55 + qb * 0.45 - 1, F - 36 + queixo.salta * 0.3);
  /* queixo */
  const zq = F + 3 + queixo.salta; ponha('m-sulco', 0, by - labio.baixo - 10, F + boca.salta * 0.5); ponha('m-queixo', 0, qb + 17, zq); ponha('m-sob', 0, qb, zq - 4); ponha('q0', ql * 0.9, qb + 18, zq - 4); ponha('q1', ql * 0.94, qb + 2, zq - 8);
  /* lábios: da volta de fora à de dentro, e a parede da boca atrás delas */
  const ab = boca.abre / 2, zl = F + 5 + boca.salta, ca = boca.canto; const curva = (x) => zl - 15 * (x / 27) ** 2;
  const la = [[0, labio.cima - 1.5], [0.34, labio.cima], [0.7, labio.cima * 0.62], [1, 0], [0.7, -labio.baixo * 0.72], [0.34, -labio.baixo], [0, -labio.baixo]];
  la.forEach(([u, y], i) => {
    const n = VOLTA_DA_BOCA[i], cima = i < 3, canto = i === 3; const x = bl * u, sinal = canto ? 0 : cima ? 1 : -1, yc = by + ca * u * u;
    const z = curva(x * 27 / Math.max(27, bl)); ponha(NA_BOCA('la', n), x, yc + y + sinal * ab, z - (canto ? 1 : 0));
    ponha(NA_BOCA('lb', n), x * (canto ? 0.93 : 0.95), yc + sinal * ab * (u > 0.5 && !canto ? 0.8 : 1), z + (canto ? -2 : labio.salta * (1 - u * 0.5) - 1));
    ponha(NA_BOCA('lc', n), x * (canto ? 0.98 : 0.97), yc + sinal * (ab + 7), z - 5 - (canto ? 6 : 0));
  });
  ponha('m-garganta', 0, by, zl - 44);
  /* orelha */
  const oh = q.orelha.altura / 62, oab = q.orelha.abre, zo = F - 95, lob = q.orelha.lobulo;
  /* cada ponto: onde a orelha nasce na cabeça, para onde a beira dela vai, e quanto a hélice é larga ali, em fração até a concha. O lóbulo é a parte de baixo, sem concha */
  const daOrelha = {
    oa: [[73, 12, 2], [3, 16, 3], 0.36], of: [[72, -15, 8], [2.5, -15, 9], 0.34], ob: [[69, -44, 4], [4, -38 - lob, 2], 0.62], oc: [[67, -37, -11], [oab * 0.42, -30, -15], 0.4],
    om: [[72, -12, -19], [oab, -7, -28], 0.3], od: [[74, 11, -18], [oab * 0.92, 16, -25], 0.3], ot: [[74, 17, -8], [oab * 0.5, 24, -11], 0.36],
  };
  for (const [n, [[x, y, z], [dx, fy, fz]]] of Object.entries(daOrelha)) { ponha(n, x * kx, -14 + (y + 14) * oh, zo + z); ponha(`v-${n}`, x * kx + dx + (n === 'oa' || n === 'of' || n === 'ob' ? 0 : 1), -14 + (fy + 14) * oh, zo + fz); }
  { const c = [72 * kx + oab * 0.42, -14 + 14 * oh, zo - 8]; for (const [n, [, , u]] of Object.entries(daOrelha)) { const w = mistura(P[`v-${n}`], c, u); ponha(`w-${n}`, w[0] - 2, w[1], w[2] + 1); } ponha('concha', c[0] - oab * 0.55, c[1] - 3 * oh, c[2] + 5); }
  /* cabelo: a volta de fora do contorno, e as outras até o alto, num elipsoide com o volume por fora */
  const cb = q.cabelo, C = [0, 22, F - 100];
  const noElipsoide = (d, v) => { const raio = [W + v, q.cranio.topo - 22 + v], rz = d[2] > 0 ? 100 - 4 + v * 0.6 : q.cranio.tras - 5 + v; return 1 / Math.sqrt((d[0] / raio[0]) ** 2 + (d[1] / raio[1]) ** 2 + (d[2] / rz) ** 2); };
  const alto = unitario([0, 1, -0.22]);
  CABELO.forEach((n, i) => {
    const v = i < 5 ? cb.frente : i < 7 ? (cb.frente + cb.lado) / 2 : i < 11 ? cb.lado : cb.nuca; const h = P[n]; const r = menos(h, C), t = tamanho(r), d = vezes(r, 1 / t); const daMassa = (campo, volta) => massas.reduce((x, m) => x + m[campo] * naMassa(m, i - m.vira * volta / 3), 0), cheia = daMassa('cheia', 0); const desce = cb.avanca * (i < 7 ? 1 : i < 10 ? 0.2 : 0.5) + daMassa('ponta', 0);
    const fora = soma(C, vezes(d, t + (v + cheia) * [1, 1, 1, 1, 1, 1, 0.9, 0.7, 0.5, 0.3, 0.3, 0.6, 1, 1, 1][i])); fora[1] -= desce; ponha(NO_CABELO('ha', i), ...fora);
    const rf = menos(fora, C), tf = tamanho(rf), df = vezes(rf, 1 / tf);
    (longe ? [[0.72, 'hb'], [0.4, 'hc']] : [[0.76, 'hb'], [0.5, 'hc'], [0.24, 'hd']]).forEach(([u, volta], k) => {
      const e = unitario(mistura(alto, df, u)); const ang = Math.acos(Math.max(-1, Math.min(1, escalar(alto, df)))); const g = Math.sin(ang) > 1e-6 ? soma(vezes(alto, Math.sin((1 - u) * ang) / Math.sin(ang)), vezes(df, Math.sin(u * ang) / Math.sin(ang))) : e;
      const tufo = cb.tufos * TUFOS[(i * 2 + k * 5) % TUFOS.length] * [1, 0.8, 0.25][k] + daMassa('cheia', k + 1) * [0.95, 0.65, 0.25][k] * (1 - u ** 4);
      const re = noElipsoide(g, mistura([cb.topo], [v], u)[0]); ponha(NO_CABELO(volta, i), ...soma(C, vezes(g, re + (tf - re) * u ** 4 + tufo)));
    });
  });
  ponha('m-topo', ...soma(C, vezes(alto, noElipsoide(alto, cb.topo))));
  /* pescoço: a costura é o anel do corpo, e a volta de cima dele leva à mandíbula na frente e à nuca atrás */
  const pc = q.papada.cheia;
  anel.forEach((p, i) => {
    P[COSTURA[i]] = p; const c = Math.cos(i * Math.PI / 8); const y = -92 - 6 * c - (c > 0 ? 24 * c ** 3 : 0) - pc * 0.3 * Math.max(0, c);
    ponha(PESCOCO[i], p[0] * (0.96 + pc * 0.012), y, p[2] + 7 * Math.max(0, c) + 4 + pc * Math.max(0, c));
  });
  return P;
}

/* a mandíbula: gira na articulação em frente da orelha, desce, avança e desvia; cada ponto acompanha o quanto `DA_MANDIBULA` diz */
function moverMandibula(P, m) {
  if (!m.gira && !m.cai && !m.avanca && !m.desvia && !m.torce) return;
  for (const [n, p] of Object.entries(P)) {
    const w = daMandibula(n.replace(/\.[ED]$/, '')); if (!w) continue;
    const g = m.gira * w * RAD, t = m.torce * w * RAD; const [x, y0, z0] = menos(p, ARTICULACAO); const y = y0 * Math.cos(g) - z0 * Math.sin(g), z = z0 * Math.cos(g) + y0 * Math.sin(g);
    const meio = -88; const yy = y - meio; P[n] = soma(ARTICULACAO, [x * Math.cos(t) - yy * Math.sin(t) + m.desvia * w, meio + yy * Math.cos(t) + x * Math.sin(t) - m.cai * w, z + m.avanca * w]);
  }
}

/* ---- os módulos ---- */
class Feitio {
  constructor() { this.V = []; this.nomes = new Map(); this.F = []; }

  ponto(p, nome) { this.V.push(p); if (nome) this.nomes.set(nome, this.V.length - 1); return this.V.length - 1; }

  face(vs, zona, uv) { this.F.push({ vs, zona, uv }); }
}
/* a volta de fora de um grupo de placas viradas */
function contornoDe(placas) {
  const segue = new Map(); for (const { pontos } of placas) pontos.forEach((a, i) => segue.set(`${a}>${pontos[(i + 1) % pontos.length]}`, [a, pontos[(i + 1) % pontos.length]]));
  const beira = new Map([...segue].filter(([, [a, b]]) => !segue.has(`${b}>${a}`)).map(([, par]) => par)); const l = [beira.keys().next().value];
  while (beira.get(l.at(-1)) !== l[0]) { const n = beira.get(l.at(-1)); if (n === undefined || l.length > beira.size) nao('as placas da ferida não formam um lugar só'); l.push(n); }
  if (l.length !== beira.size) nao('as placas da ferida têm mais de um contorno'); return l;
}
/* a cunha de um dente: a face da frente, a ponta e as costas inclinadas. `a` e `b` são os cantos de cima, `desce` vai à ponta e `tras`, para dentro */
function dente(M, a, b, desce, tras, afina = 0.14, imagem = null) {
  const e = vezes(menos(b, a), afina); const f = [soma(soma(a, desce), e), menos(soma(b, desce), e)]; const g = f.map((p) => soma(p, tras));
  const n = cruz(menos(b, a), desce); const frente = escalar(n, tras) < 0; const v = [a, b, ...f, ...g].map((p) => M.ponto(p));
  const [A, B, C, D, E, G] = v; for (const [k, t] of [[A, D, B], [A, C, D], [C, G, D], [C, E, G], [A, G, E], [A, B, G], [A, E, C], [B, D, G]].entries()) { const uv = imagem?.(k, frente); M.face(frente ? [t[0], t[2], t[1]] : t, 'dente', uv && (frente ? [uv[0], uv[2], uv[1]] : uv)); }
}
/* A mecha troca as placas dela por uma cunha: a ponta passa da beira de baixo, no rumo do fio, e se afasta da cabeça. */
function porMecha(M, m, placas, mapa) {
  const l = contornoDe(placas); const V = (n) => M.V[M.nomes.get(n)]; const meio = (ns) => vezes(ns.map(V).reduce(soma), 1 / ns.length);
  const faixaDe = (n) => { const q = /^(?:m-)?h([a-d])-/.exec(n); return q ? 'abcd'.indexOf(q[1]) : -1; }; const baixo = l.filter((n) => faixaDe(n) === m.volta), cima = l.filter((n) => faixaDe(n) !== m.volta);
  const [b, a] = [meio(baixo), meio(cima)]; const rumo = unitario(menos(b, a)); const c = vezes(soma(a, b), 0.5); const n = unitario(menos(c, vezes(rumo, escalar(c, rumo)))); const lado = cruz(rumo, n);
  const ponta = M.ponto(soma(soma(soma(b, vezes(rumo, m.desce)), vezes(n, m.sai)), vezes(lado, m.vira))); const vs = l.map((x) => M.nomes.get(x)); const uv = mapa?.mecha(l, placas);
  vs.forEach((v, i) => M.face([v, vs[(i + 1) % vs.length], ponta], m.suja ? 'mecha' : 'cabelo', uv && [uv[i], uv[(i + 1) % vs.length], uv[vs.length]]));
}

/* o lugar de `x` numa volta da boca: a altura e a frente dela ali */
function naBoca(M, volta, x, cima) {
  const l = ['canto.D', ...(cima ? ['c2.D', 'c1.D', 'm-c', 'c1.E', 'c2.E'] : ['b2.D', 'b1.D', 'm-b', 'b1.E', 'b2.E']), 'canto.E'].map((n) => M.V[M.nomes.get(n.startsWith('m-') ? `m-${volta}-${n.slice(2)}` : `${volta}-${n}`)]);
  let k = l.findIndex((p, i) => i + 1 < l.length && x <= l[i + 1][0]); if (k < 0) k = l.length - 2; return mistura(l[k], l[k + 1], (x - l[k][0]) / (l[k + 1][0] - l[k][0]));
}
const TAMANHOS_DO_DENTE = [1, 0.8, 1.1, 0.88, 1.05, 0.76, 0.95, 1.08];
/* As fileiras: cada dente nasce atrás do lábio e desce até `comprimento` além dele, sem passar da parte dele na abertura. A de baixo gira com a mandíbula. */
function porDentes(M, q, mapa) {
  const d = q.dentes; const g = q.mandibula.gira * RAD; const comAMandibula = ([x, y, z]) => [x, y * Math.cos(g) - z * Math.sin(g), z * Math.cos(g) + y * Math.sin(g)];
  for (const cima of [true, false]) {
    const quantos = cima ? d.cima : d.baixo; if (!quantos) continue; const s = cima ? 1 : -1; const v = cima ? (p) => p : comAMandibula;
    const [de, ate] = ['D', 'E'].map((l) => M.V[M.nomes.get(`lb-${cima ? 'c2' : 'b2'}.${l}`)][0]); const passo = (ate - de) * 1.04 / quantos, x0 = (de + ate) / 2 - passo * quantos / 2;
    for (let i = 0; i < quantos; i += 1) {
      if (d.falhas.includes(`${cima ? 'cima' : 'baixo'}-${i + 1}`)) continue; const xs = [x0 + passo * (i + 0.05), x0 + passo * (i + 0.95)];
      const vao = Math.min(...xs.map((x) => naBoca(M, 'lb', x, true)[1] - naBoca(M, 'lb', x, false)[1])); const passa = Math.min(d.comprimento * TAMANHOS_DO_DENTE[(i + (cima ? 0 : 3)) % 8] * (cima ? 1 : 0.85), vao * (cima ? 0.5 : 0.4)); if (passa < 1) continue;
      const [a, b] = xs.map((x) => { const p = naBoca(M, 'lb', x, cima); return soma([x, p[1], p[2]], v([0, s * 2.6, -5.2])); });
      dente(M, a, b, v([0, -s * (passa + 2.6), 0]), v([0, 0, -4]), 0.14, mapa && mapa.dente(cima ? 'cima' : 'baixo', i));
    }
  }
}

/** As fileiras de dentes atravessando o fundo da ferida, na direção da mordida. */
function dentesDaFerida(M, { c, n, f }, mapa) {
  const d = f.dentes, { ao, cruza } = eixosDaFerida(f, n); const em = (x, y, z) => soma(soma(soma(c, vezes(ao, x)), vezes(cruza, y)), vezes(n, z));
  for (const s of [1, -1]) for (let i = 0; i < d.quantos; i += 1) {
    const x = (i - d.quantos / 2) * d.largura, h = d.altura * [1, 0.86, 1.08, 0.92, 1][(i + (s > 0 ? 0 : 2)) % 5];
    dente(M, em(x + 0.4, s * h, -d.fundo), em(x + d.largura - 0.4, s * h, -d.fundo), vezes(cruza, -s * (h - 0.8)), vezes(n, -3), 0.08, mapa && mapa.dente('ferida', i + (s > 0 ? 0 : d.quantos)));
  }
}
/* de longe, os dentes saem em blocos de dois */
const emBlocos = (d) => ({ ...d, cima: Math.floor(d.cima / 2), baixo: Math.floor(d.baixo / 2), falhas: d.falhas.map((x) => { const [f, n] = x.split('-'); return `${f}-${Math.ceil(n / 2)}`; }).slice(0, 1) });

/**
 * A cabeça: `{ vertices, faces, zonas, nomes, pescoco, medidas }`. `anel` são os 16 pontos do último anel do corpo, a partir da frente e para a esquerda da
 * pessoa, e eles são os 16 primeiros vértices da cabeça. `nomes` leva o nome de cada ponto da malha-base ao vértice dele, e `pescoco` é a volta logo acima.
 */
export function cabeca(rosto, anel, { detalhe = 'perto', mapa = null } = {}) {
  if (!Object.hasOwn(PLACAS, detalhe)) nao(`o detalhe '${detalhe}' não existe; use perto ou longe`); const longe = detalhe === 'longe'; const placas = placasDe(detalhe);
  const base = completar(rosto); if (anel.length !== 16) nao(`o pescoço tem ${anel.length} lados; a costura é de 16`);
  const origem = [0, base.altura, base.avanco]; const local = anel.map((p) => menos(p, origem)); const P = {}; const { lados, massas, ...semLados } = base;
  for (const s of LADOS) {
    const sinal = s === 'E' ? 1 : -1; const dele = PESCOCO.map((_, i) => { const p = local[(sinal * i + 16) % 16]; return [sinal * p[0], p[1], p[2]]; }); const q = lados[s] ? juntar(semLados, lados[s], `rosto.lados.${s}`) : semLados;
    for (const [n, p] of Object.entries(pontosDoLado(q, dele, longe, massas.filter((m) => m.lado === s)))) { const nome = doLado(n, s); const meu = [sinal * p[0] + 0, p[1], p[2]]; P[nome] = n.startsWith('m-') && P[nome] ? mistura(P[nome], meu, 0.5) : meu; }
  }
  moverMandibula(P, base.mandibula);
  const M = new Feitio(); for (let i = 0; i < 16; i += 1) M.ponto(local[i], i === 0 || i === 8 ? `m-n${i}` : i < 8 ? `n${i}.E` : `n${16 - i}.D`);
  for (const q of placas) for (const n of q.pontos) if (!M.nomes.has(n)) M.ponto(P[n] ?? nao(`o ponto ${n} não tem lugar`), n);
  const tiradas = new Set(); const tirar = (l, onde) => { if (!l.length) nao(`${onde} não acha placa nesse lugar`); for (const q of l) { if (tiradas.has(q)) nao(`${onde} está em cima de outra mecha ou ferida`); tiradas.add(q); } return l; };
  const feridas = base.feridas.map((f, i) => ({ f, placas: tirar(placas.filter((q) => q.lugar === f.lugar && q.lado === f.lado), `rosto.feridas[${i}]`) }));
  const mechas = longe ? [] : base.mechas.map((m, i) => { const [de, ate] = [m.de, m.ate].map((n) => PARTES_DO_CABELO.indexOf(n)); return { m, placas: tirar(placas.filter((q) => q.lado === m.lado && q.fio?.[0] === m.volta && q.fio[1] >= de && q.fio[1] < ate), `rosto.mechas[${i}]`) }; });
  for (const q of placas) if (!tiradas.has(q)) {
    const suja = !longe && q.fio && q.fio[0] < 1 && massas.some((m) => m.suja && m.lado === q.lado && q.fio[1] >= PARTES_DO_CABELO.indexOf(m.de) && q.fio[1] < PARTES_DO_CABELO.indexOf(m.ate));
    const v = q.pontos.map((n) => M.nomes.get(n)); const zona = suja ? 'mecha' : q.zona === 'sobrancelha' ? ((lados[q.lado]?.supercilio?.sobrancelha ?? base.supercilio.sobrancelha) ? 'cabelo' : 'pele') : q.zona;
    const uv = mapa?.placa(q); M.face([v[0], v[1], v[2]], zona, uv && [uv[0], uv[1], uv[2]]); if (v.length === 4) M.face([v[0], v[2], v[3]], zona, uv && [uv[0], uv[2], uv[3]]);
  }
  for (const { m, placas: l } of mechas) porMecha(M, m, l, mapa);
  for (const [i, { f, placas: l }] of feridas.entries()) {
    const imagem = mapa?.feridaDoRosto(i, contornoDe(l), l);
    const volta = contornoDe(l).map((n) => M.nomes.get(n)), todos = [...new Set(l.flatMap((q) => q.pontos))].map((n) => M.V[M.nomes.get(n)]); const { dentes: d, ...medidas } = f;
    imagem?.abrir(volta.map((v, k) => [v, imagem.volta[k]]), nao);
    const feita = (longe ? pintarFerida : abrirFerida)({ lugar: (v) => M.V[v], volta, centro: vezes(todos.reduce(soma), 1 / todos.length), imagem, ponto: (p, k, u) => { const v = M.ponto(p); imagem?.noRaio(v, k, u); return v; }, face: (vs, z, parte) => M.face(vs, z, imagem?.face(vs, parte)) }, longe ? { ...medidas, parede: medidas.miolo === 'pele' ? 'pele' : medidas.parede } : medidas);
    if (d && !longe) dentesDaFerida(M, { ...feita, f: { ...feita.f, dentes: d } }, mapa);
  }
  porDentes(M, longe ? { ...base, dentes: emBlocos(base.dentes) } : base, mapa);
  const usados = new Set(M.F.flatMap((f) => f.vs)); for (let i = 0; i < 16; i += 1) usados.add(i); const novo = new Map(); const vertices = [];
  M.V.forEach((p, i) => { if (usados.has(i)) { novo.set(i, vertices.length); vertices.push(i < 16 ? anel[i] : soma(p, origem).map(quatroCasas)); } });
  /* de longe, o ponto que a malha-base juntou a outro responde pelo nome antigo */
  const nomes = new Map(); for (const n of Object.keys(P)) { const [curto, s] = n.startsWith('m-') ? [n] : [n.slice(0, -2), n.slice(-1)]; const outro = longe ? DE_LONGE.reduce((x, [de, para]) => x.replace(de, para), curto) : curto; const i = M.nomes.get(outro.startsWith('m-') || !s ? outro : `${outro}.${s}`); if (i !== undefined && novo.has(i)) nomes.set(n, novo.get(i)); }
  return { vertices, faces: M.F.map((f) => f.vs.map((i) => novo.get(i))), zonas: M.F.map((f) => f.zona), ...(mapa ? { cantos: M.F.map((f) => f.uv) } : {}), nomes, medidas: base, pescoco: Array.from({ length: 16 }, (_, i) => nomes.get(i === 0 || i === 8 ? `m-g${i}` : i < 8 ? `g${i}.E` : `g${16 - i}.D`)) };
}
