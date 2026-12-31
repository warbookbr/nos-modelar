/* luz-de-estudio.js — a malha posta sob luz de estúdio, sem GPU nem biblioteca, com os mesmos bytes para a mesma entrada; é a luz das imagens que se julgam. Três fontes
   presas à câmera (a principal, larga, da esquerda e de cima; o preenchimento, da direita; o contorno, de trás) e o céu, do alto, que é o único que faz sombra: a de cada
   ponto é a parte do céu que o próprio corpo tampa, suave, na axila, na virilha e entre os dedos. Um brilho fraco e largo acompanha a normal e mostra degrau e quina.
   A luz de lado de `desenho.js` segue para a silhueta: nela a metade da sombra fica quase preta, e a linha da sombra se lê como sulco. Câmera e célula como em `desenho.js`. */
import { cruz, escalar, unitario } from '../../../modulos/movimento/src/vetor.js';
import { desenhar as desenharDeLado } from './desenho.js';

const FUNDO = 0.86, COR = [0.50, 0.475, 0.45], S = 3, TONS = 4096;
const TABELA = Uint8Array.from({ length: TONS + 1 }, (_, i) => Math.round(255 * (i / TONS) ** (1 / 2.2)));
/* direções do céu, em espiral na esfera, da vertical até um pouco abaixo do horizonte, com mais peso no alto */
const CEU = Array.from({ length: 128 }, (_, i) => { const y = 1 - (1.45 * (i + 0.5)) / 128, r = Math.sqrt(1 - y * y), a = i * 2.399963229728653; return { d: [r * Math.cos(a), y, r * Math.sin(a)], peso: 0.45 + 0.55 * Math.max(0, y) }; });
const LADO_DO_MAPA = 256;
/* as fontes, em direita, cima e para a câmera; `volta` é quanto a luz passa do meio do corpo, o que tira a linha dura da sombra */
const FONTES = [
  { de: unitario([-0.78, 0.55, 0.55]), forca: 1.02, volta: 0.12 },
  { de: unitario([0.95, 0.10, 0.50]), forca: 0.20, volta: 0.40 },
  { de: unitario([0.70, 0.45, -0.85]), forca: 0.24, volta: 0.25 },
];
const FORCA_DO_CEU = 0.36, BRILHO = 0.16, EXPOENTE = 14;

/* o corpo visto de cada direção do céu: a profundidade do primeiro ponto */
function ceuTampado(V, faces) {
  let c = [0, 0, 0], raio = 0; for (const p of V) c = c.map((x, e) => x + p[e] / V.length); for (const p of V) raio = Math.max(raio, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
  const L = LADO_DO_MAPA, k = L / (2 * raio + 40);
  return { c, k, mapas: CEU.map(({ d }) => {
    const u = unitario(cruz(Math.abs(d[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0], d)), v = cruz(d, u), z = new Float32Array(L * L).fill(-1e9), P = new Float64Array(V.length * 3);
    V.forEach((p, i) => { const q = [p[0] - c[0], p[1] - c[1], p[2] - c[2]]; P[i * 3] = L / 2 + k * escalar(q, u); P[i * 3 + 1] = L / 2 + k * escalar(q, v); P[i * 3 + 2] = escalar(q, d); });
    for (const f of faces) {
      const a = f[0] * 3, b = f[1] * 3, e = f[2] * 3, ax = P[a], ay = P[a + 1], bx = P[b], by = P[b + 1], ex = P[e], ey = P[e + 1], ar = (bx - ax) * (ey - ay) - (by - ay) * (ex - ax); if (Math.abs(ar) < 1e-9) continue;
      const x1 = Math.min(L - 1, Math.ceil(Math.max(ax, bx, ex))), y1 = Math.min(L - 1, Math.ceil(Math.max(ay, by, ey)));
      for (let y = Math.max(0, Math.floor(Math.min(ay, by, ey))); y <= y1; y += 1) for (let x = Math.max(0, Math.floor(Math.min(ax, bx, ex))); x <= x1; x += 1) {
        const px = x + 0.5, py = y + 0.5, w0 = ((bx - px) * (ey - py) - (by - py) * (ex - px)) / ar, w1 = ((ex - px) * (ay - py) - (ey - py) * (ax - px)) / ar, w2 = 1 - w0 - w1; if (w0 < 0 || w1 < 0 || w2 < 0) continue;
        const zz = w0 * P[a + 2] + w1 * P[b + 2] + w2 * P[e + 2]; if (zz > z[y * L + x]) z[y * L + x] = zz;
      }
    }
    return { d, u, v, z };
  }) };
}
/* a conta do céu serve a todas as câmeras da mesma postura; guardam-se as últimas, que cada uma ocupa dezenas de megabytes */
const guardados = [], GUARDA = 8;
function ceuDe(V, faces) {
  let achado = guardados.find((g) => g.V === V && g.faces === faces);
  if (!achado) { achado = { V, faces, ceu: ceuTampado(V, faces) }; guardados.unshift(achado); guardados.length = Math.min(guardados.length, GUARDA); }
  return achado.ceu;
}
/* o tampo não é tudo ou nada: até 24 mm de fundura a sombra entra aos poucos, senão a face da malha risca a pele */
const passa = (x) => (x >= 0 ? 1 : x <= -24 ? 0 : 1 + x / 24);
/* quanto céu chega ao ponto `p` de normal `n`, de 0 a 1 */
function ceuNoPonto({ c, k, mapas }, p, n) {
  const L = LADO_DO_MAPA, AF = 13, x = p[0] + n[0] * AF - c[0], y = p[1] + n[1] * AF - c[1], w = p[2] + n[2] * AF - c[2]; let vem = 0, todo = 0;
  for (let i = 0; i < mapas.length; i += 1) {
    const m = mapas[i], d = m.d, f = n[0] * d[0] + n[1] * d[1] + n[2] * d[2]; if (f <= 0.08) continue;
    const g = f * Math.min(1, (f - 0.08) * 4) * CEU[i].peso; todo += g; const px = L / 2 + k * (x * m.u[0] + y * m.u[1] + w * m.u[2]) - 0.5, py = L / 2 + k * (x * m.v[0] + y * m.v[1] + w * m.v[2]) - 0.5, ix = Math.floor(px), iy = Math.floor(py), fx = px - ix, fy = py - iy;
    if (ix < 0 || iy < 0 || ix >= L - 1 || iy >= L - 1) { vem += g; continue; }
    const zz = x * d[0] + y * d[1] + w * d[2] + 6, o = iy * L + ix, t = m.z; vem += g * (passa(zz - t[o]) * (1 - fx) * (1 - fy) + passa(zz - t[o + 1]) * fx * (1 - fy) + passa(zz - t[o + L]) * (1 - fx) * fy + passa(zz - t[o + L + 1]) * fx * fy);
  }
  return todo > 0 ? vem / todo : 1;
}

/** Desenha em `img` no retângulo x0, y0, w, h uma célula `{ V, faces, N, alvo, rumo, cima, meiaAltura, distancia, silhueta }`, como o `desenhar` de `desenho.js`. */
export function desenharNoEstudio(img, x0, y0, w, h, celula) {
  if (celula.silhueta) { desenharDeLado(img, x0, y0, w, h, celula); return; }
  const { V, faces, N, alvo, rumo, cima = 0, meiaAltura, distancia = 7000 } = celula, ceu = ceuDe(V, faces);
  const W = w * S, H = h * S, z = new Float32Array(W * H).fill(Infinity), tri = new Int32Array(W * H).fill(-1), B0 = new Float32Array(W * H), B1 = new Float32Array(W * H);
  const dir = [Math.sin(rumo) * Math.cos(cima), Math.sin(cima), Math.cos(rumo) * Math.cos(cima)], olho = alvo.map((a, e) => a + distancia * dir[e]), rt = unitario(cruz([0, 1, 0], dir)), up = cruz(dir, rt), f = ((H / 2) * distancia) / meiaAltura;
  const P = new Float64Array(V.length * 3); V.forEach((p, i) => { const d = [p[0] - olho[0], p[1] - olho[1], p[2] - olho[2]], zc = -escalar(d, dir); P[i * 3] = W / 2 + (f * escalar(d, rt)) / zc; P[i * 3 + 1] = H / 2 - (f * escalar(d, up)) / zc; P[i * 3 + 2] = zc; });
  faces.forEach((fc, i) => {
    const a = fc[0] * 3, b = fc[1] * 3, c = fc[2] * 3, ax = P[a], ay = P[a + 1], bx = P[b], by = P[b + 1], cx = P[c], cy = P[c + 1], ar = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (Math.abs(ar) < 1e-9) return;
    const x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx))), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy)));
    for (let y = Math.max(0, Math.floor(Math.min(ay, by, cy))); y <= y1; y += 1) for (let x = Math.max(0, Math.floor(Math.min(ax, bx, cx))); x <= x1; x += 1) {
      const px = x + 0.5, py = y + 0.5, w0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / ar, w1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / ar, w2 = 1 - w0 - w1; if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
      const i0 = w0 / P[a + 2], i1 = w1 / P[b + 2], i2 = w2 / P[c + 2], zc = 1 / (i0 + i1 + i2), k = y * W + x; if (zc >= z[k]) continue; z[k] = zc; tri[k] = ar > 0 ? ~(i + 1) : i; B0[k] = i0 * zc; B1[k] = i1 * zc;
    }
  });
  const luz = FONTES.map((s) => ({ ...s, d: [0, 1, 2].map((e) => s.de[0] * rt[e] + s.de[1] * up[e] + s.de[2] * dir[e]) })), meia = unitario([0, 1, 2].map((e) => luz[0].d[e] + dir[e]));
  const n = [0, 0, 0], p = [0, 0, 0];
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
    let r = 0, g = 0, b = 0, zu = -1e9, aberto = 0; const nu = [0, 0, 0];
    for (let j = 0; j < S; j += 1) for (let q = 0; q < S; q += 1) {
      const k = (y * S + j) * W + x * S + q; let t = tri[k];
      if (t === -1) { r += FUNDO; g += FUNDO; b += FUNDO * 1.02; continue; }
      const verso = t < 0; if (verso) t = ~t - 1; const Nn = N[t], fc = faces[t], b0 = B0[k], b1 = B1[k], b2 = 1 - b0 - b1;
      for (let e = 0; e < 3; e += 1) { n[e] = b0 * Nn[0][e] + b1 * Nn[1][e] + b2 * Nn[2][e]; p[e] = b0 * V[fc[0]][e] + b1 * V[fc[1]][e] + b2 * V[fc[2]][e]; }
      const tam = (Math.hypot(n[0], n[1], n[2]) || 1) * (verso ? -1 : 1); n[0] /= tam; n[1] /= tam; n[2] /= tam;
      /* o céu é a conta cara: os nove pontos de um pixel o dividem quando são da mesma pele */
      if (Math.abs(z[k] - zu) > 12 || escalar(n, nu) < 0.97) { aberto = ceuNoPonto(ceu, p, n); zu = z[k]; nu[0] = n[0]; nu[1] = n[1]; nu[2] = n[2]; }
      const sombra = 0.45 + 0.55 * aberto; let I = FORCA_DO_CEU * aberto * (0.62 + 0.38 * n[1]);
      for (const s of luz) { const c = (n[0] * s.d[0] + n[1] * s.d[1] + n[2] * s.d[2] + s.volta) / (1 + s.volta); if (c > 0) I += s.forca * c * sombra; }
      const br = BRILHO * sombra * Math.max(0, n[0] * meia[0] + n[1] * meia[1] + n[2] * meia[2]) ** EXPOENTE;
      r += Math.min(1, COR[0] * I + br * 0.3); g += Math.min(1, COR[1] * I + br * 0.3); b += Math.min(1, COR[2] * I + br * 0.3);
    }
    const o = ((y0 + y) * img.largura + x0 + x) * 4, m = TONS / (S * S), borda = x < 2 || y < 2;
    for (const [e, v] of [r, g, b].entries()) img.rgba[o + e] = borda ? 255 : TABELA[Math.round(Math.min(TONS, v * m))];
    img.rgba[o + 3] = 255;
  }
}
