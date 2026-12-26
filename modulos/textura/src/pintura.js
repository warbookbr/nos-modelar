/* pintura.js — as peças gerais de quem pinta uma imagem por código: preencher os triângulos da imagem, sangrar a borda, ruído e mancha no espaço, e mistura de cor.
   Não sabe o que está sendo pintado. Só usa soma, produto, divisão e raiz quadrada, que dão o mesmo número em toda máquina: nada de seno, potência ou acaso. */

export const limitarEm = (x, de = 0, ate = 1) => (x < de ? de : x > ate ? ate : x);
/** Degrau suave de 0 (em `a`) a 1 (em `b`). */
export const degrauSuave = (a, b, x) => { const u = limitarEm((x - a) / (b - a)); return u * u * (3 - 2 * u); };
/** Quanto de um ponto um desenho cobre, pela distância dele à beira (negativa dentro) e a largura da beira macia, nas mesmas unidades. */
export const cobertura = (distancia, beira) => limitarEm(0.5 - distancia / beira);

/** `[r, g, b]` de `#RRGGBB`. */
export const corDeHex = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
export const misturarCor = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
/** A cor vezes um fator por canal, sem passar de 255. */
export const multiplicarCor = (a, [r, g, b]) => [Math.min(255, a[0] * r), Math.min(255, a[1] * g), Math.min(255, a[2] * b)];

/* ---- ruído ---- */
const hash = (x, y, z, s) => {
  let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1) ^ Math.imul(z | 0, 0x9e3779b1) ^ Math.imul(s | 0, 0x2545f491);
  h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296;
};
/** Um número de 0 a 1 sorteado pela semente e por até três inteiros: o mesmo sempre. */
export const sorteado = (semente, a, b = 0, c = 0) => hash(a, b, c, semente);
/** Ruído macio de 0 a 1 no espaço, com uma mancha a cada unidade. Contínuo em todo ponto e sem repetir de um lado para o outro. */
export function ruido3(x, y, z, semente) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z); const s = (t) => t * t * (3 - 2 * t); const u = s(x - xi), v = s(y - yi), w = s(z - zi);
  const h = (i, j, k) => hash(xi + i, yi + j, zi + k, semente); const l = (a, b, t) => a + (b - a) * t;
  return l(l(l(h(0, 0, 0), h(1, 0, 0), u), l(h(0, 1, 0), h(1, 1, 0), u), v), l(l(h(0, 0, 1), h(1, 0, 1), u), l(h(0, 1, 1), h(1, 1, 1), u), v), w);
}
/** A mancha de um campo: duas oitavas, de manchas de `tamanho` de um lado ao outro. `esticar` alonga a mancha num eixo. */
export function manchaEm([x, y, z], tamanho, semente, esticar = [1, 1, 1]) {
  const a = x / (tamanho * esticar[0]), b = y / (tamanho * esticar[1]), c = z / (tamanho * esticar[2]);
  return 0.72 * ruido3(a, b, c, semente) + 0.28 * ruido3(a * 2.13, b * 2.13, c * 2.13, semente + 101);
}

/* ---- preencher ---- */
const ladoDe = (a, b, x, y) => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
/**
 * Quem é o dono de cada pixel. `triangulos` são três [x, y] em pixels cada. Primeiro o pixel cujo centro cai dentro; depois, o ainda vazio a menos de `folga` de um
 * triângulo, para a ilha fina e a beira não ficarem sem cor. Devolve `{ dono, pesos, dentro }`: o triângulo de cada pixel (-1 sem nenhum), os pesos dos três cantos
 * no ponto do triângulo mais perto do centro, e 1 onde o centro caiu dentro.
 */
export function preencher(largura, altura, triangulos, { folga = 0.9 } = {}) {
  const n = largura * altura, dono = new Int32Array(n).fill(-1), pesos = new Float64Array(3 * n), dentro = new Uint8Array(n), longe = new Float64Array(n).fill(Infinity);
  triangulos.forEach((t, i) => {
    const [a, b, c] = t; const area = ladoDe(a, b, c[0], c[1]); if (area === 0) return;
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]) - folga)), x1 = Math.min(largura - 1, Math.ceil(Math.max(a[0], b[0], c[0]) + folga));
    const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]) - folga)), y1 = Math.min(altura - 1, Math.ceil(Math.max(a[1], b[1], c[1]) + folga));
    for (let y = y0; y <= y1; y += 1) for (let x = x0; x <= x1; x += 1) {
      const k = y * largura + x; if (dentro[k]) continue; const px = x + 0.5, py = y + 0.5;
      let w0 = ladoDe(b, c, px, py) / area, w1 = ladoDe(c, a, px, py) / area, w2 = 1 - w0 - w1;
      if (w0 >= 0 && w1 >= 0 && w2 >= 0) { dono[k] = i; dentro[k] = 1; pesos[3 * k] = w0; pesos[3 * k + 1] = w1; pesos[3 * k + 2] = w2; continue; }
      /* fora: o ponto da beira mais perto */
      let melhor = Infinity, p = null;
      for (let e = 0; e < 3; e += 1) {
        const P = t[e], Q = t[(e + 1) % 3], dx = Q[0] - P[0], dy = Q[1] - P[1]; const u = limitarEm(((px - P[0]) * dx + (py - P[1]) * dy) / (dx * dx + dy * dy || 1));
        const d = (px - P[0] - u * dx) * (px - P[0] - u * dx) + (py - P[1] - u * dy) * (py - P[1] - u * dy); if (d < melhor) { melhor = d; p = [e, u]; }
      }
      if (melhor > folga * folga || melhor >= longe[k]) continue; longe[k] = melhor; dono[k] = i; const [e, u] = p;
      pesos[3 * k] = pesos[3 * k + 1] = pesos[3 * k + 2] = 0; pesos[3 * k + e] = 1 - u; pesos[3 * k + ((e + 1) % 3)] = u;
    }
  });
  return { dono, pesos, dentro };
}

/**
 * Sangra a cor para os pixels vazios, um anel por vez: cada um recebe a média dos vizinhos já pintados no anel anterior. Sem `passos`, vai até não sobrar vazio, e
 * por isso a redução da imagem não mistura cor de fundo. `cheio[k]` é 1 no pintado, e sai atualizado. `cor` tem três bytes por pixel.
 */
export function sangrar({ largura, altura, cor, cheio }, passos = largura + altura) {
  let beira = []; const vizinhos = (k) => { const x = k % largura, y = (k - x) / largura, l = []; if (x > 0) l.push(k - 1); if (x < largura - 1) l.push(k + 1); if (y > 0) l.push(k - largura); if (y < altura - 1) l.push(k + largura); return l; };
  const marca = new Uint8Array(largura * altura);
  for (let k = 0; k < largura * altura; k += 1) if (!cheio[k] && vizinhos(k).some((q) => cheio[q])) { marca[k] = 1; beira.push(k); }
  for (let passo = 0; passo < passos && beira.length; passo += 1) {
    for (const k of beira) {
      let r = 0, g = 0, b = 0, n = 0; for (const q of vizinhos(k)) if (cheio[q] === 1) { r += cor[3 * q]; g += cor[3 * q + 1]; b += cor[3 * q + 2]; n += 1; }
      cor[3 * k] = Math.round(r / n); cor[3 * k + 1] = Math.round(g / n); cor[3 * k + 2] = Math.round(b / n);
    }
    for (const k of beira) cheio[k] = 1;
    const proxima = []; for (const k of beira) for (const q of vizinhos(k)) if (!cheio[q] && !marca[q]) { marca[q] = 1; proxima.push(q); } beira = proxima;
  }
  return cheio;
}
