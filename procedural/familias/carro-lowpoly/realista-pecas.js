/* realista-pecas.js — as peças pequenas do carro realista: a maçaneta, o retrovisor no triângulo da janela, os limpadores, a placa, a ponteira do
   escapamento e a roda. Cada uma recebe a chapa e as medidas do esqueleto e devolve os sólidos dela, do lado esquerdo quando há dois; quem corta a
   lataria e espelha é `realista.js`. Medidas em mm; [x, y, z]. Função pura e determinística. */
import { noCaminho, normal } from './realista-campo.js';
import { arredondar, circulo, entre } from './realista-contornos.js';
import { caixa, correr, enxugar, porSecoes, prisma, solido, torno, unir } from './realista-solidos.js';

const cor = (material, liso = 40) => ({ material, liso });

/* uma bola de cubo pousada numa forma pequena em volta de um centro */
function embrulharBola(f, c, R, n) {
  const vertices = []; const de = new Map(); const triangulos = [];
  const v = (i, j, k) => { const ch = `${i},${j},${k}`; if (de.has(ch)) return de.get(ch); const d = [i, j, k].map((t) => Math.tan(((2 * t) / n - 1) * (Math.PI / 4))); const L = Math.hypot(...d); de.set(ch, vertices.push(noCaminho(f, c.map((x, q) => x + (d[q] / L) * R), c)) - 1); return vertices.length - 1; };
  const face = (p) => { for (let a = 0; a < n; a += 1) for (let b = 0; b < n; b += 1) { const q = [p(a, b), p(a + 1, b), p(a + 1, b + 1), p(a, b + 1)].map((t) => v(...t)); triangulos.push([q[0], q[1], q[2]], [q[0], q[2], q[3]]); } };
  face((a, b) => [n, a, b]); face((a, b) => [0, b, a]); face((a, b) => [b, n, a]); face((a, b) => [a, 0, b]); face((a, b) => [a, b, n]); face((a, b) => [b, a, 0]);
  return { vertices, triangulos };
}
const elipsoide = (c, r, n, etiqueta) => solido(embrulharBola((x, y, z) => Math.hypot((x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]) - 1, c, 2 * Math.max(...r), n), etiqueta);

/** A maçaneta de uma porta: `concha`, a cava na chapa, e `barra`, arqueada, com os dois pés. `z0` é a ponta de trás dela. */
export function macaneta(C, doLado, y, z0) {
  const L = 165;
  const [a, b, c] = [doLado(y, z0), doLado(y, z0 + L), doLado(y, z0 + L * 0.5)];
  const concha = elipsoide([c[0] + 3, y - 2, c[2]], [25, 27, 62], 9, cor('lataria', 50));
  /* a barra afina nas pontas e se afasta da chapa no meio */
  const n = normal(C.carro, c);
  const secoes = Array.from({ length: 15 }, (_, i) => {
    const u = i / 14;
    const p = a.map((v, k) => entre(v, b[k], u));
    const cheia = Math.min(1, Math.sqrt(1 - (2 * u - 1) ** 8) + 0.12);
    const [alta, grossa, fora] = [12 * cheia, 6 * cheia, 8 + 7 * (1 - (2 * u - 1) ** 2)];
    return circulo(1, 14).map(([q, r]) => [p[0] + n[0] * (fora + r * grossa), p[1] + q * alta + n[1] * (fora + r * grossa), p[2]]);
  });
  /* a barra não passa da largura do carro: o que passaria entra na concha */
  const passa = Math.max(0, ...secoes.flat().map((q) => q[0] - (C.M - 0.5)));
  for (const q of secoes.flat()) q[0] -= passa;
  const pes = [z0 + 9, z0 + L - 9].map((z) => { const p = doLado(y, z); return porSecoes([-30, 10 - passa].map((d) => circulo(8, 12).map(([q, r]) => [p[0] + d, y + q, z + r])), cor('lataria')); });
  return { concha, barra: unir([porSecoes(secoes, cor('lataria', 50)), ...pes]) };
}

/** O retrovisor no triângulo da janela: `casco`, `espelho` e `pe`, que nasce no meio do triângulo e entra na casca. `noVidro(y, z)` dá o x da face de
    fora do triângulo. */
export function retrovisor(e, triangulo, noVidro) {
  const meia = [92 * e, 62 * e, 66 * e];
  /* a casca fica rente à base da janela e a 45 mm do vidro, no meio da altura dela */
  const cy = triangulo.yBase + 12 * e + meia[1];
  const cz = triangulo.pe[0];
  const cx = noVidro(cy, cz) + 45 * e + meia[0];
  /* a casca cheia, mais larga em cima e fina para a frente */
  const casca = (x, y, z) => { const t = (z - cz) / meia[2]; const afina = 1 - 0.2 * Math.max(0, t) ** 2; return ((Math.abs((x - cx) / (meia[0] * afina)) ** 3 + Math.abs((y - cy + 5 * t) / (meia[1] * afina)) ** 3 + Math.abs(t) ** 2.4) ** (1 / 3) - 1) * 60; };
  const cheia = solido(embrulharBola(casca, [cx, cy, cz], 1.5 * meia[0], 18), { material: 'lataria', liso: 40, campo: casca });
  const zE = cz - meia[2] * 0.42;
  const corte = caixa([cx - 200, cx + 200], [cy - 200, cy + 200], [cz - 400, zE], cor('grade', 30));
  const oval = (enc) => Array.from({ length: 40 }, (_, i) => { const g = (2 * Math.PI * i) / 40; let [a, b] = [0, 200]; for (let k = 0; k < 30; k += 1) { const m = (a + b) / 2; if (casca(cx + m * Math.cos(g), cy + m * Math.sin(g), zE) < 0) a = m; else b = m; } return [cx + (a - enc) * Math.cos(g), cy + (a - enc) * Math.sin(g)]; });
  const cava = prisma('frente', oval(7), [zE - 20, zE + 12], cor('grade', 30));
  /* o pé: curto e grosso, mais largo na raiz */
  const [zP, yP] = triangulo.pe;
  const xP = noVidro(yP, zP);
  const [xFim, yFim] = [cx - 0.5 * meia[0], cy - 0.3 * meia[1]];
  const secao = (x, y, z, r) => circulo(1, 32).map(([p, q]) => { const k = r * (Math.abs(p) ** 3 + Math.abs(q) ** 3) ** (-1 / 3); return [x, y + q * k, z + p * k]; });
  const haste = porSecoes(Array.from({ length: 13 }, (_, i) => { const t = i / 12; const s = t * t * (3 - 2 * t); return secao(entre(xP - 10, xFim, t), entre(yP, yFim, s), zP + 10 * e * s, (triangulo.raizDoPe / 1.13) * (0.74 + 0.26 * (1 - t) ** 4)); }), cor('paraChoque', 50));
  return { casco: cheia.menos(corte).menos(cava), espelho: prisma('frente', oval(7), [zE + 5, zE + 12], cor('espelho', 30)), pe: haste.menos(cheia), centro: [cx, cy, cz] };
}

/** Os dois limpadores: a palheta corre sobre o vidro, e o braço nasce no pé dele. `pe` é `{ xPe, peEm }`, o pé do para-brisa. */
export function limpadores(C, recuoDoVidro, { peEm, xPe }) {
  const noVidro = (x, y) => noCaminho(C.cabine, [x, y, 5000], [x, y, 0], -recuoDoVidro, 400);
  /* a palheta e o braço entram 0,2 mm no vidro, para o contato não depender de duas faces no mesmo lugar */
  return [[60, xPe * 0.86, xPe * 0.62], [-xPe * 0.72, -30, -xPe * 0.18]].map(([x0, x1, xBraco]) => {
    const n = 24;
    const linha = Array.from({ length: n + 1 }, (_, i) => { const x = entre(x0, x1, i / n); return noVidro(x, peEm(Math.abs(x)) + 46 - 10 * Math.sin((Math.PI * i) / n)); });
    const meio = linha[Math.round(n * 0.45)];
    const braco = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return noVidro(entre(xBraco, meio[0], t), entre(peEm(Math.abs(xBraco)) + 26, meio[1] + 2, t)); });
    const secao = (l, a, b) => [[-l, a], [l, a], [l * 0.6, b], [-l * 0.6, b]];
    return unir([correr(enxugar(linha, C.cabine), C.cabine, secao(5, -0.2, 11), cor('grade', 30)), correr(enxugar(braco, C.cabine), C.cabine, secao(8, -0.2, 15), cor('grade', 30))]);
  });
}

/** A placa de uma ponta e a cava rasa dela, em volta da altura `y`, com `meia` de meia altura; `q` é 1 na frente e -1 atrás. */
export function placa(C, q, y, meia) {
  const [mx, grossa] = [200, 5];
  const zEm = (x, yy) => noCaminho(C.corpo, [x, yy, q * 5000], [x, yy, 0], 0, 500)[2];
  /* a curva com que a tampa do SUV sai do para-choque afunda no meio da altura da placa: medido só nas duas pontas, o lugar mais fundo ficava fora da conta, e ela passava 2,3 mm da chapa */
  const alturas = [y - meia - 4, ...[-0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8].map((t) => y + t * (meia + 4)), y + meia + 4];
  const fundo = Math.min(...alturas.map((yy) => q * zEm(mx + 6, yy))) - 3;
  const ret = (d) => arredondar([[-mx - d, y - meia - d], [mx + d, y - meia - d], [mx + d, y + meia + d], [-mx - d, y + meia + d]], 8 + d, 4);
  const zs = (a, b) => [q * a, q * b].sort((s, t) => s - t);
  return { cava: prisma('frente', ret(6), zs(fundo, 6000), cor('lataria', 30)), placa: prisma('frente', ret(0), zs(fundo, fundo + grossa), cor('placa', 30)) };
}

/** A ponteira curta do escapamento: sai rente à capa do para-choque, anda pouco e sobe até o fundo, que a segura. */
export function ponteira(C, E, x) {
  const yFundo = E.linhaTraseira.at(-1)[1];
  const r = 27;
  const n = 28;
  const embaixo = (z) => noCaminho(C.corpo, [x, 0, z], [x, 900, z], 0, 400)[1];
  const zFim = noCaminho(C.corpo, [x, yFundo + 26, -5000], [x, yFundo + 26, 0], 0, 600)[2] + 22;
  const yT = embaixo(zFim + 90) - r - 9;
  const eixo = [[yT, zFim], [yT, zFim + 62], [yT + 6, zFim + 80], [yT + 20, zFim + 96], [yT + 62, zFim + 118], [yT + 110, zFim + 143]];
  const secoes = eixo.map(([yy, z], i) => { const [a, b] = [eixo[Math.max(0, i - 1)], eixo[Math.min(eixo.length - 1, i + 1)]]; const g = i < 1 ? 0 : Math.atan2(b[0] - a[0], b[1] - a[1]); return circulo(r, n).map(([p, s]) => [x + p, yy + s * Math.cos(g), z - s * Math.sin(g)]); });
  const furo = porSecoes([-10, 46].map((d) => circulo(r - 4, n).map(([p, s]) => [x + p, yT + s, zFim + d])), cor('bolsao', 30));
  return porSecoes(secoes, cor('aro')).menos(furo);
}

/** A roda: o pneu e o aro de volta lisa e cinco raios, nas razões da roda da família. */
export function roda(centro, R, meia, lados) {
  const naMedida = (perfil) => perfil.map(([x, r]) => [x * meia, r * R]);
  const pneu = torno(naMedida([[-1, 0.62], [-1, 0.93], [-0.93, 0.975], [-0.8, 1], [0.8, 1], [0.93, 0.975], [0.99, 0.93], [1, 0.84], [0.95, 0.72], [0.9, 0.68], [0.9, 0.62], [0.2, 0.62]]), centro, lados, cor('pneu', 34));
  const aro = torno(naMedida([[-0.6, 0.63], [0.88, 0.63], [0.93, 0.665], [0.97, 0.66], [0.97, 0.635], [0.86, 0.595], [0.3, 0.57], [0.3, 0.02], [-0.6, 0.02]]), centro, lados, cor('aro', 34));
  const fundo = torno(naMedida([[0.2, 0.01], [0.31, 0.01], [0.31, 0.572], [0.2, 0.572]]), centro, lados, cor('bolsao', 30));
  const raios = Array.from({ length: 5 }, (_, k) => {
    const g = Math.PI / 2 + (2 * Math.PI * k) / 5;
    const ponto = (r, l, x) => [centro[0] + x * meia, centro[1] + R * (r * Math.sin(g) + l * Math.cos(g)), centro[2] + R * (r * Math.cos(g) - l * Math.sin(g))];
    /* de dentro para fora o raio alarga e a face dele afunda para o miolo; a frente é arredondada */
    return porSecoes([[0.05, 0.075, 0.70], [0.2, 0.07, 0.74], [0.4, 0.078, 0.80], [0.6, 0.1, 0.87]].map(([r, w, x]) => [[-1, 0.28], [1, 0.28], [1, x - 0.1], [0.86, x - 0.03], [0.6, x], [-0.6, x], [-0.86, x - 0.03], [-1, x - 0.1]].map(([l, h]) => ponto(r, l * w, h))), cor('aro'));
  });
  const cubo = torno(naMedida([[0.28, 0.005], [0.28, 0.16], [0.74, 0.15], [0.8, 0.125], [0.8, 0.005]]), centro, Math.round(lados / 2), cor('aro', 34));
  return unir([pneu, aro, fundo, ...raios, cubo]);
}
