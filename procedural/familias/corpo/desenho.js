/* desenho.js — a malha posta desenhada sem GPU nem biblioteca: fundo claro, cor neutra (ou só o contorno preto), luz de lado em relação à câmera e a normal como o
   motor a faz. A mesma entrada dá os mesmos bytes. Serve qualquer malha `{ vertices, faces, pesos, vincos? }` em milímetro; nada aqui nomeia osso, corpo ou clipe. */
import { cinematicaDireta } from '../../../modulos/movimento/src/cinematica.js';
import { cruz, escalar, girar, menos, soma, unitario, vezes } from '../../../modulos/movimento/src/vetor.js';

const COR = [0xb6, 0xb3, 0xae], FUNDO = [237, 239, 242], PRETO = [24, 24, 24];
/* a suavização: cada ponto da imagem é a média de 2 por 2 */
const S = 2;

/** As normais de cada canto de face no repouso: as do campo `normais` da malha, ou, sem ele, as das faces, suavizadas só com a vizinha até o vinco da face. */
export function normaisDoRepouso({ vertices: V, faces, vincos, normais }) {
  if (normais) return normais;
  const F = faces.map((f) => cruz(menos(V[f[1]], V[f[0]]), menos(V[f[2]], V[f[0]]))), U = F.map(unitario), de = V.map(() => []);
  faces.forEach((f, i) => f.forEach((v) => de[v].push(i)));
  return faces.map((f, i) => f.map((v) => { const lim = Math.cos(((vincos?.[i] ?? 180) * Math.PI) / 180) - 1e-9; return unitario(de[v].filter((j) => escalar(U[i], U[j]) >= lim).reduce((s, j) => soma(s, F[j]), [0, 0, 0])); }));
}
/** As normais na postura, como o motor faz: a de repouso girada pelos ossos com o peso do vértice. */
export function normaisPostas(malha, repouso, prep, postura) {
  const { orientacoes } = cinematicaDireta(prep, postura);
  return repouso.map((cantos, i) => cantos.map((n, c) => unitario([...malha.pesos[malha.faces[i][c]]].reduce((s, [osso, w]) => soma(s, vezes(girar(orientacoes[prep.indice.get(osso)], n), w)), [0, 0, 0]))));
}

const direcao = (rumo, cima) => [Math.sin(rumo) * Math.cos(cima), Math.sin(cima), Math.cos(rumo) * Math.cos(cima)];
/**
 * Desenha em `img` (rgba) no retângulo x0, y0, w, h as `faces` sobre os pontos `V`, com a normal `N` por canto. A câmera está a `distancia` mm de `alvo`, na direção de
 * `rumo` e `cima` (radianos), e `meiaAltura` mm no alvo ocupam meia célula. `silhueta` pinta de preto tudo o que o corpo cobre.
 */
export function desenhar(img, x0, y0, w, h, { V, faces, N, alvo, rumo, cima = 0, meiaAltura, distancia = 7000, silhueta = false }) {
  const W = w * S, H = h * S, z = new Float64Array(W * H).fill(Infinity), cor = new Float64Array(W * H * 3);
  for (let i = 0; i < W * H; i += 1) cor.set(FUNDO, i * 3);
  const dir = direcao(rumo, cima), olho = alvo.map((a, e) => a + distancia * dir[e]), fw = dir.map((x) => -x), rt = unitario(cruz(fw, [0, 1, 0])), up = cruz(rt, fw), f = ((H / 2) * distancia) / meiaAltura;
  const PV = V.map((p) => { const d = menos(p, olho), zc = escalar(d, fw); return [W / 2 + (f * escalar(d, rt)) / zc, H / 2 - (f * escalar(d, up)) / zc, zc]; });
  /* a luz vem da esquerda de quem olha, pouco acima e pouco à frente */
  const sol = unitario([0, 1, 2].map((e) => -0.88 * rt[e] + 0.38 * up[e] - 0.28 * fw[e])), base = COR.map((v) => (v / 255) ** 2.2);
  faces.forEach((fc, i) => {
    const [a, b, c] = [PV[fc[0]], PV[fc[1]], PV[fc[2]]], area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(area) < 1e-9) return;
    const Mx = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], c[0]))), My = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    for (let y = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))); y <= My; y += 1) for (let x = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))); x <= Mx; x += 1) {
      const px = x + 0.5, py = y + 0.5, b0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area, b1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area, b2 = 1 - b0 - b1;
      if (b0 < -1e-6 || b1 < -1e-6 || b2 < -1e-6) continue;
      const zc = 1 / (b0 / a[2] + b1 / b[2] + b2 / c[2]), k = y * W + x; if (zc >= z[k]) continue; z[k] = zc;
      if (silhueta) { cor.set(PRETO, k * 3); continue; }
      let n = unitario([0, 1, 2].map((e) => b0 * N[i][0][e] + b1 * N[i][1][e] + b2 * N[i][2][e])); if (area > 0) n = n.map((v) => -v);
      const luz = 0.16 + (0.14 * (n[1] + 1)) / 2 + 0.78 * Math.max(0, escalar(n, sol));
      for (let e = 0; e < 3; e += 1) cor[k * 3 + e] = 255 * Math.min(1, base[e] * luz * 1.25) ** (1 / 2.2);
    }
  });
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
    const o = ((y0 + y) * img.largura + x0 + x) * 4, borda = x < 2 || y < 2;
    for (let e = 0; e < 3; e += 1) { let s = 0; for (let j = 0; j < S; j += 1) for (let k = 0; k < S; k += 1) s += cor[((y * S + j) * W + x * S + k) * 3 + e]; img.rgba[o + e] = borda ? 255 : Math.round(s / (S * S)); }
    img.rgba[o + 3] = 255;
  }
}
/** O alvo e a meia altura que põem os pontos inteiros numa célula w por h, vistos de `rumo` e `cima`, com `folga`. */
export function enquadrar(V, rumo, cima, w, h, folga = 1.1) {
  const meio = [0, 1, 2].map((e) => { let a = Infinity, b = -Infinity; for (const p of V) { a = Math.min(a, p[e]); b = Math.max(b, p[e]); } return (a + b) / 2; });
  const dir = direcao(rumo, cima), rt = unitario(cruz(dir.map((x) => -x), [0, 1, 0])), up = cruz(rt, dir.map((x) => -x));
  let lado = 0, alto = 0; for (const p of V) { const d = menos(p, meio); lado = Math.max(lado, Math.abs(escalar(d, rt))); alto = Math.max(alto, Math.abs(escalar(d, up))); }
  return { alvo: meio, meiaAltura: folga * Math.max(alto, (lado * h) / w) };
}
