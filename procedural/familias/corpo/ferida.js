/* ferida.js — a ferida aberta na pele: uma elipse irregular dentro de um lugar da malha, com a beira saltada, a parede e o fundo. O lugar é uma volta de pontos sem
   furo. A elipse não chega à volta, e por isso as faces vizinhas não mudam e a malha continua fechada. No rosto, a ferida tem um ponto para cada ponto da volta
   (`abrirFerida`). No corpo, ela tem os pontos dela e acompanha a pele que tira (`abrirNaPele`): o pano rasgado em volta, a pele no rasgo, e os ossos em arco.
   Com `imagem`, a cela da ferida em `mapa-da-imagem.js`, cada ponto recebe também o lugar dele na imagem: a beira continua a pele em volta, e do lábio para dentro vale a cela. */
import { cruz, escalar, menos, soma, unitario, vezes } from '../../../modulos/movimento/src/vetor.js';

const RAD = Math.PI / 180;
/** As medidas de uma ferida, em milímetro e grau: `comprido` e `largo` são meias medidas, e `eixo` gira a ferida a partir da horizontal.
   `barras` é quantos ossos a atravessam na largura, como as costelas; só a do corpo os tem. */
export const FERIDA = Object.freeze({ comprido: 18, largo: 12, eixo: 0, irregular: 0.6, giro: 0, borda: 2.5, fundo: 6, talude: 4, beira: 'pele', parede: 'ferida', miolo: 'boca', barras: 0 });
/** A do corpo leva também `rasgo`: quantos milímetros de pele ficam entre a ferida e a beira do pano. Só vale onde há pano, e sem ele é 0. */
export const FERIDA_DO_CORPO = Object.freeze({ ...FERIDA, rasgo: 0 });
const DENTADO = [1, 0.62, 1.12, 0.8, 1.2, 0.7, 0.95, 0.6, 1.1, 0.75];

/** As direções ao longo da ferida e na largura dela, no plano da pele; `fora` é a normal. */
export function eixosDaFerida(f, fora) {
  const cima = unitario(menos([0, 1, 0], vezes(fora, fora[1]))), lado = cruz(cima, fora), g = f.eixo * RAD;
  return { ao: soma(vezes(lado, Math.cos(g)), vezes(cima, Math.sin(g))), cruza: soma(vezes(cima, Math.cos(g)), vezes(lado, -Math.sin(g))) };
}

/**
 * Abre a ferida. `volta` são os vértices em volta do lugar, no sentido em que as faces dele correm; `centro`, o meio da pele ali; `ponto(p, k, u)` cria o vértice da
 * posição p, que fica na direção do ponto k da volta e a u do caminho entre o centro (0) e ele (1); `face(vs, zona)` cria a face. Devolve o centro e a normal.
 */
export function abrirFerida({ lugar, volta, centro: c, ponto, face, imagem }, medidas) {
  const f = { ...FERIDA, ...medidas }; const B = volta.map(lugar), k = volta.length;
  const n = unitario(B.map((p, i) => cruz(menos(p, c), menos(B[(i + 1) % k], c))).reduce(soma)); const { ao, cruza } = eixosDaFerida(f, n);
  const raios = B.map((p, i) => {
    const d = menos(p, c), u = escalar(d, ao), v = escalar(d, cruza), t = Math.hypot(u, v), x = u / t, y = v / t; const jeito = 1 + (DENTADO[(i + f.giro) % DENTADO.length] - 1) * f.irregular;
    return { x, y, t, h: escalar(d, n) / t, r: Math.min(t * 0.95, jeito / Math.hypot(x / f.comprido, y / f.largo)) };
  });
  const em = (q, r, z, i) => ponto(soma(soma(soma(c, vezes(ao, q.x * r)), vezes(cruza, q.y * r)), vezes(n, z)), i, r / q.t);
  const borda = raios.map((q, i) => em(q, q.r, q.h * q.r + f.borda, i)), dentro = raios.map((q, i) => em(q, Math.max(2, q.r - f.talude), q.h * q.r * 0.6 - f.fundo, i));
  const meio = ponto(soma(c, vezes(n, -f.fundo - 2)), 0, 0); imagem?.anel(borda, 'labio'); imagem?.anel(dentro, 'dentro'); imagem?.anel([meio], 'meio');
  for (let i = 0; i < k; i += 1) { const j = (i + 1) % k; for (const [a, b, z, parte] of [[volta, borda, f.beira, 'pele'], [borda, dentro, f.parede, 'cela']]) { face([a[i], a[j], b[j]], z, parte); face([a[i], b[j], b[i]], z, parte); } face([dentro[i], dentro[j], meio], f.miolo, 'cela'); }
  return { c, n, f };
}
/** A ferida pintada, para a versão de longe: só o contorno na pele, sem relevo nem parede. */
export function pintarFerida({ lugar, volta, centro: c, ponto, face }, medidas) {
  const f = { ...FERIDA, ...medidas }; const B = volta.map(lugar), k = volta.length; const n = unitario(B.map((p, i) => cruz(menos(p, c), menos(B[(i + 1) % k], c))).reduce(soma)); const { ao, cruza } = eixosDaFerida(f, n);
  const anel = B.map((p, i) => { const d = menos(p, c), t = Math.hypot(escalar(d, ao), escalar(d, cruza)); const r = Math.min(0.9, 1 / Math.hypot(escalar(d, ao) / f.comprido, escalar(d, cruza) / f.largo)); return ponto(soma(c, vezes(d, r)), i, r + 0 * t); });
  const meio = ponto(c, 0, 0); for (let i = 0; i < k; i += 1) { const j = (i + 1) % k; face([volta[i], volta[j], anel[j]], f.beira); face([volta[i], anel[j], anel[i]], f.beira); face([anel[i], anel[j], meio], f.parede); }
  return { c, n, f };
}

/* ---- a ferida do corpo ---- */
/* a altura, em (x, y), da superfície feita de triângulos vistos de frente: a do triângulo que passa ali, ou a do plano do que chega mais perto */
function alturaEm(T, x, y) {
  let melhor = null;
  for (const [p, q, r] of T) {
    const area = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); if (area < 1e-6) continue;
    const v = ((x - p[0]) * (r[1] - p[1]) - (y - p[1]) * (r[0] - p[0])) / area, w = ((q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0])) / area, dentro = Math.min(v, w, 1 - v - w);
    if (!melhor || dentro > melhor.dentro + 1e-9) melhor = { dentro, z: p[2] + v * (q[2] - p[2]) + w * (r[2] - p[2]) };
  }
  return melhor.z;
}
/* a coordenada de imagem em (x, y), pelo triângulo da pele que passa ali; `U` leva os três cantos de cada um */
function imagemEm(T, U, x, y) {
  let melhor = null;
  T.forEach(([p, q, r], i) => {
    const area = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); if (area < 1e-6) return;
    const v = ((x - p[0]) * (r[1] - p[1]) - (y - p[1]) * (r[0] - p[0])) / area, w = ((q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0])) / area, dentro = Math.min(v, w, 1 - v - w);
    if (!melhor || dentro > melhor.dentro + 1e-9) melhor = { dentro, uv: [0, 1].map((e) => U[i][0][e] * (1 - v - w) + U[i][1][e] * v + U[i][2][e] * w) };
  });
  return melhor.uv;
}
/* o lugar visto de frente: x ao longo da ferida, y na largura e z para fora. `naPele` dá a altura da pele em (x, y), pelo triângulo que passa ali, e `alcance`, até
   onde a volta deixa ir naquela direção */
function deFrente({ volta, pele, eixo, anda, naImagem }) {
  const c = soma(vezes(volta.reduce(soma), 1 / volta.length), anda); const n = unitario(volta.map((p, i) => cruz(menos(p, c), menos(volta[(i + 1) % volta.length], c))).reduce(soma)); const { ao, cruza } = eixosDaFerida({ eixo }, n);
  const plano = (p) => { const d = menos(p, c); return [escalar(d, ao), escalar(d, cruza), escalar(d, n)]; }; const T = pele.map((t) => t.map(plano)); const B = volta.map(plano);
  const alcance = (x, y) => {
    const t = Math.hypot(x, y), [u, v] = [x / t, y / t]; let menor = Infinity;
    B.forEach(([a, b], i) => { const [d, e] = B[(i + 1) % B.length]; const den = u * (e - b) - v * (d - a); if (Math.abs(den) < 1e-9) return; const r = (a * (e - b) - b * (d - a)) / den, k = (a * v - b * u) / den; if (r > 0 && k >= -1e-9 && k <= 1 + 1e-9) menor = Math.min(menor, r); });
    return menor;
  };
  return { B, naPele: (x, y) => alturaEm(T, x, y), naImagem: (x, y) => imagemEm(T, naImagem, x, y), alcance, noCorpo: ([x, y, z]) => soma(soma(soma(c, vezes(ao, x)), vezes(cruza, y)), vezes(n, z)) };
}
/* As faces entre duas voltas de quantidades diferentes, a de dentro contida na de fora, as duas no mesmo sentido. Das maneiras de ligar os pontos em que nenhuma
   face vira do avesso nem passa por cima de uma das voltas, vistas de frente, fica a de ligações mais curtas. */
function coser(face, fora, dentro, zona) {
  const [m, k] = [fora.length, dentro.length]; const F = (i) => fora[i % m], D = (j) => dentro[j % k]; const giro = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const beiras = [fora, dentro].flatMap((l) => l.map((p, i) => [p.xy, l[(i + 1) % l.length].xy])); const cruza = (a, b, [c, d]) => ![a, b].some((p) => p === c || p === d) && giro(a, b, c) * giro(a, b, d) < 0 && giro(c, d, a) * giro(c, d, b) < 0;
  const longa = fora.map((p) => dentro.map((q) => (beiras.some((e) => cruza(p.xy, q.xy, e)) ? Infinity : Math.hypot(p.xy[0] - q.xy[0], p.xy[1] - q.xy[1])))); let [i0, j0] = [0, 0]; longa.forEach((l, i) => l.forEach((d, j) => { if (d < longa[i0][j0] - 1e-9) [i0, j0] = [i, j]; }));
  const custo = Array.from({ length: m + 1 }, () => Array(k + 1).fill(Infinity)), veio = custo.map(() => []); custo[0][0] = 0;
  for (let i = 0; i <= m; i += 1) for (let j = 0; j <= k; j += 1) {
    const [p, q] = [F(i0 + i), D(j0 + j)], d = longa[(i0 + i) % m][(j0 + j) % k];
    if (i && giro(F(i0 + i - 1).xy, p.xy, q.xy) > 0 && custo[i - 1][j] + d < custo[i][j]) { custo[i][j] = custo[i - 1][j] + d; veio[i][j] = 'fora'; }
    if (j && giro(D(j0 + j).xy, D(j0 + j - 1).xy, p.xy) > 0 && custo[i][j - 1] + d < custo[i][j]) { custo[i][j] = custo[i][j - 1] + d; veio[i][j] = 'dentro'; }
  }
  if (!Number.isFinite(custo[m][k])) throw new Error('corpo: a ferida não cabe no lugar dela sem uma beira passar por cima da outra; use uma ferida menor ou um trecho maior do tubo');
  const l = []; for (let i = m, j = k; i || j;) if (veio[i][j] === 'fora') { l.push([F(i0 + i - 1).v, F(i0 + i).v, D(j0 + j).v]); i -= 1; } else { l.push([F(i0 + i).v, D(j0 + j).v, D(j0 + j - 1).v]); j -= 1; }
  l.reverse().forEach((t) => face(t, zona, 'pele'));
}
/* quanto cada ponta do pano rasgado avança, em fração do rasgo */
const PONTAS = [0, 0.75, 0.1, 0.55, 0, 0.65, 0.2, 0.05, 0.85, 0.1];
const dentado = (i, f) => 1 + (DENTADO[(i + f.giro) % DENTADO.length] - 1) * f.irregular;
/* os pontos da beira, no sentido da volta. Cada osso ocupa um trecho da beira de cada lado, que é a parede em que ele se prende: `presos` são os dois trechos */
function beiraDaFerida(f, quantos) {
  if (!f.barras) return { l: Array.from({ length: quantos }, (_, i) => { const g = 2 * Math.PI * i / quantos, [x, y] = [Math.cos(g), Math.sin(g)], r = dentado(i, f) / Math.hypot(x / f.comprido, y / f.largo); return [x * r, y * r]; }), presos: [] };
  const passo = 2 * f.comprido / (f.barras + 1), meia = passo * 0.27; const xs = Array.from({ length: f.barras }, (_, i) => f.comprido - (i + 1) * passo).flatMap((x) => [x + meia, x - meia]); const folga = xs[0] < f.comprido * 0.5 ? 1 : 0;
  if (folga) { xs.unshift(f.comprido * 0.75); xs.push(-f.comprido * 0.75); } const alto = (x) => f.largo * Math.sqrt(1 - (x / f.comprido) ** 2);
  const l = [[f.comprido, 0], ...xs.map((x) => [x, alto(x)]), [-f.comprido, 0], ...[...xs].reverse().map((x) => [x, -alto(x)])].map(([x, y], i) => [x * dentado(i, f), y * dentado(i, f)]); const N = l.length;
  /* o trecho k da beira vai do ponto k ao k + 1; o que fica em frente dele, do outro lado, é o N - k - 1 */
  return { l, presos: Array.from({ length: f.barras }, (_, i) => { const k = 1 + folga + 2 * i; return [k, N - k - 1]; }) };
}
const maisLonge = ([x, y], d) => { const t = Math.hypot(x, y), k = Math.max(0.35, (t + d) / t); return [x * k, y * k]; };
const ate = (p, r) => { const t = Math.hypot(...p); return t <= r ? p : [p[0] * r / t, p[1] * r / t]; };

/**
 * Abre a ferida no corpo. `volta` são os vértices em volta do lugar; `pele`, os triângulos que ele tinha, três pontos cada; `beira`, a zona deles; `anda`, quanto o meio dela sai do meio da volta. A beira, a parede,
 * o fundo e os ossos são medidos a partir da pele naquele ponto, e a volta limita o tamanho, para a ferida caber no corpo largo e no estreito. Onde a zona é de
 * pano, `rasgo` abre primeiro o pano, com a beira levantada, e deixa a pele à vista antes da ferida. `pintada` faz só as manchas, sem relevo.
 */
export function abrirNaPele({ lugar, volta, pele, anda = [0, 0, 0], ponto, face, imagem, naImagem }, medidas, { pintada = false } = {}) {
  const f = { ...FERIDA_DO_CORPO, ...medidas }; const q = deFrente({ volta: volta.map(lugar), pele, eixo: f.eixo, anda, naImagem }); const rasga = f.rasgo > 0 && f.beira !== FERIDA.beira;
  const poe = (xy, z) => { const v = ponto(q.noCorpo([...xy, q.naPele(...xy) + z])); imagem?.pele(v, q.naImagem(...xy)); return { xy, v }; }; const marca = (l, nivel) => imagem?.anel(l.map((p) => p.v), nivel); const quadros = (a, b, zona, salta = () => false) => a.forEach((p, i) => { if (salta(i)) return; const j = (i + 1) % a.length; face([p.v, a[j].v, b[j].v], zona, 'cela'); face([p.v, b[j].v, b[i].v], zona, 'cela'); });
  const { l, presos } = beiraDaFerida(pintada ? { ...f, barras: 0 } : f, pintada ? 6 : 10); const beira = l.map((p) => ate(p, q.alcance(...p) * (rasga ? 0.74 : 0.82))); let fora = volta.map((v, i) => ({ xy: q.B[i].slice(0, 2), v })), zona = f.beira;
  if (rasga) {
    /* o buraco do pano é maior para um lado que para o outro, com pontas que avançam sobre a pele. A beira do pano desce reta até a pele: vistas de frente, as voltas
       ficam uma dentro da outra, e por isso nenhuma parede atravessa a outra em corpo nenhum */
    const rasgada = beira.map((p, i) => maisLonge(p, Math.max(2, Math.min(f.rasgo * (1.35 - 0.6 * Math.cos(2 * Math.PI * (i / beira.length) + 1)), q.alcance(...p) * 0.92 - Math.hypot(...p)) * (1 - PONTAS[i % PONTAS.length]))));
    const pano = rasgada.map((p) => poe(p, pintada ? 0 : f.borda)); coser(face, fora, pano, f.beira); fora = pano;
    marca(pano, 'pano'); if (!pintada) { fora = rasgada.map((p) => poe(p, -1)); marca(fora, 'rasgo'); quadros(pano, fora, f.beira); }
    zona = FERIDA.beira;
  }
  const labio = beira.map((p) => poe(p, pintada ? 0 : f.borda * (rasga ? 0.3 : 1))); marca(labio, 'labio'); if (rasga) quadros(fora, labio, zona); else coser(face, fora, labio, zona);
  if (pintada) { for (let i = 1; i + 1 < labio.length; i += 1) face([labio[0].v, labio[i].v, labio[i + 1].v], f.parede); return; }
  const dentro = beira.map((p) => poe(maisLonge(p, -f.talude), -f.fundo)), meio = poe([0, 0], -f.fundo - 2); marca(dentro, 'dentro'); marca([meio], 'meio'); const ocupado = new Set(presos.flat()); quadros(labio, dentro, f.parede, (i) => ocupado.has(i));
  dentro.forEach((p, i) => face([p.v, dentro[(i + 1) % dentro.length].v, meio.v], f.miolo, 'cela'));
  for (const [qual, [a, b]] of presos.entries()) osso({ q, lugar, ponto, face, imagem, qual }, f, [a, b].map((i) => { const j = (i + 1) % labio.length; return [labio[i], labio[j], dentro[j], dentro[i]]; }));
}
/* Um osso em arco: cada ponta nasce de um vão na parede, e o meio segue logo abaixo de onde a pele estava. A malha passa da parede ao osso sem encostar face em face. */
const GROSSURA_DO_OSSO = 0.5, FUNDO_DO_OSSO = 0.1;
function osso({ q, lugar, ponto, face, imagem, qual }, f, paredes) {
  const pontas = paredes.map((w) => { const P = w.map((p) => lugar(p.v)), c = vezes(P.reduce(soma), 1 / 4), xy = [0, 1].map((e) => w.reduce((s, p) => s + p.xy[e], 0) / 4); return { xy, w, l: w.map((p, i) => ({ v: ponto(soma(c, vezes(menos(P[i], c), 0.74))), xy: [0, 1].map((e) => xy[e] + (p.xy[e] - xy[e]) * 0.74) })) }; });
  /* `trecho` é a parte do osso, da ponta à ponta; sem ele, a faixa é da parede, que fica na cela da ferida */
  const faixa = (a, b, zona, trecho) => a.forEach((p, i) => { const j = (i + 1) % 4; const parte = (...cantos) => (trecho === undefined ? 'cela' : { osso: qual, cantos }); face([p.v, a[j].v, b[j].v], zona, parte([i, trecho], [i + 1, trecho], [i + 1, trecho + 1])); face([p.v, b[j].v, b[i].v], zona, parte([i, trecho], [i + 1, trecho + 1], [i, trecho + 1])); });
  for (const { w, l } of pontas) { imagem?.dentroDe(w.map((p) => p.v), l.map((p) => p.v), 0.74); faixa(w, l, f.parede); }
  /* a segunda ponta corre no sentido contrário */
  const [A, B] = [pontas[0].l, [1, 0, 3, 2].map((i) => pontas[1].l[i])]; let antes = A;
  for (const [trecho, u] of [1 / 3, 2 / 3].entries()) {
    const meu = A.map((p, i) => { const de = i < 2 ? i : 3 - i; const xy = [0, 1].map((e) => A[de].xy[e] + (B[de].xy[e] - A[de].xy[e]) * u); return { xy, v: ponto(q.noCorpo([...xy, q.naPele(...xy) - f.fundo * (FUNDO_DO_OSSO + (i < 2 ? 0 : GROSSURA_DO_OSSO))])) }; });
    faixa(antes, meu, 'osso', trecho); antes = meu;
  }
  faixa(antes, B, 'osso', 2);
}
