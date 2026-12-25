/* apoio.js — a peça pousada sobre outras: `apoio` diz se ela fica em pé onde está e `assentar` a pousa no lugar que a segura, em milímetro.
   As malhas são fechadas, `{ vertices, faces }`, com as faces para fora e +y para cima. A conta é a distância na vertical entre as faces
   de baixo da peça e as de cima do que está sob ela. A peça fica em pé quando o centro de massa cai dentro dos pontos em que ela encosta. */
const FACE_DEITADA = 1e-3;
const altura = ([a, b, c], x, z) => {
  const d = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]);
  const s = ((x - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (z - a[2])) / d; const t = ((b[0] - a[0]) * (z - a[2]) - (x - a[0]) * (b[2] - a[2])) / d;
  return s < -1e-7 || t < -1e-7 || s + t > 1 + 1e-7 ? null : a[1] + s * (b[1] - a[1]) + t * (c[1] - a[1]);
};

/* os triângulos que olham para o lado pedido (-1 embaixo, 1 em cima), cada um com a caixa dele no chão */
function voltadas({ vertices, faces }, lado) {
  const saida = [];
  for (const f of faces) {
    const [a, b, c] = f.map((i) => vertices[i]); const u = b.map((v, e) => v - a[e]); const w = c.map((v, e) => v - a[e]);
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    if (n[1] * lado > FACE_DEITADA * Math.hypot(...n)) saida.push({ p: [a, b, c], x: [Math.min(a[0], b[0], c[0]), Math.max(a[0], b[0], c[0])], z: [Math.min(a[2], b[2], c[2]), Math.max(a[2], b[2], c[2])] });
  }
  return saida;
}

/* cada ponto em que a distância na vertical pode ser a menor: a quina de uma face sobre a outra e o cruzamento de duas arestas */
function distancias(baixo, cima, dx, dz, usar) {
  for (const A of baixo) for (const B of cima) {
    if (A.x[0] + dx > B.x[1] || A.x[1] + dx < B.x[0] || A.z[0] + dz > B.z[1] || A.z[1] + dz < B.z[0]) continue;
    const P = A.p.map(([x, y, z]) => [x + dx, y, z + dz]);
    for (const [x, y, z] of P) { const h = altura(B.p, x, z); if (h !== null) usar(y - h, x, z); }
    for (const [x, y, z] of B.p) { const h = altura(P, x, z); if (h !== null) usar(h - y, x, z); }
    for (let i = 0; i < 3; i += 1) for (let j = 0; j < 3; j += 1) {
      const [a, b, c, d] = [P[i], P[(i + 1) % 3], B.p[j], B.p[(j + 1) % 3]]; const [ux, uz, vx, vz] = [b[0] - a[0], b[2] - a[2], d[0] - c[0], d[2] - c[2]]; const q = ux * vz - uz * vx;
      if (Math.abs(q) < 1e-9) continue;
      const s = ((c[0] - a[0]) * vz - (c[2] - a[2]) * vx) / q; const t = ((c[0] - a[0]) * uz - (c[2] - a[2]) * ux) / q;
      if (s >= 0 && s <= 1 && t >= 0 && t <= 1) usar(a[1] + s * (b[1] - a[1]) - c[1] - t * (d[1] - c[1]), a[0] + s * ux, a[2] + s * uz);
    }
  }
}

function centroDeMassa({ vertices, faces }) {
  let v = 0; const s = [0, 0, 0];
  for (const f of faces) { const [a, b, c] = f.map((i) => vertices[i]); const q = a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]); v += q; for (let e = 0; e < 3; e += 1) s[e] += q * (a[e] + b[e] + c[e]) / 4; }
  return s.map((c) => c / v);
}

/** Diz se a peça fica em pé onde está. Encosta o ponto que fica a até `tolerancia` do que está embaixo. Sem apoio, `falta` traz a direção
    [x, z] para onde ela tomba: é desse lado que não há nada embaixo do centro de massa. */
export function apoio(peca, embaixo, { tolerancia = 2 } = {}) {
  const pontos = []; let folga = Infinity; const baixo = voltadas(peca, -1);
  for (const o of embaixo) distancias(baixo, voltadas(o, 1), 0, 0, (d, x, z) => { if (d >= -tolerancia) folga = Math.min(folga, d); if (Math.abs(d) <= tolerancia) pontos.push([x, z]); });
  if (!pontos.length) return { emPe: false, contatos: 0, folgaMm: folga, falta: null };
  const [cx, , cz] = centroDeMassa(peca);
  /* o maior vão, em ângulo, entre os contatos vistos do centro: acima de meia volta, o centro está fora deles e a peça tomba para o vão */
  const perto = pontos.some(([x, z]) => Math.hypot(x - cx, z - cz) < 1e-6);
  const G = pontos.map(([x, z]) => Math.atan2(z - cz, x - cx)).sort((a, b) => a - b); let vao = 0; let meio = 0;
  G.forEach((g, i) => { const v = i + 1 < G.length ? G[i + 1] - g : G[0] + 2 * Math.PI - g; if (v > vao) { vao = v; meio = g + v / 2; } });
  const emPe = perto || vao <= Math.PI + 1e-6;
  return { emPe, contatos: pontos.length, folgaMm: folga, falta: emPe ? null : [Math.cos(meio), Math.sin(meio)] };
}

/** Pousa a peça sobre as de baixo, de cima para baixo. Com `rola` em milímetro ela procura, até essa distância para cada lado em x, o lugar
    mais baixo: é assim que um rolo cai no vão entre outros dois. Devolve a peça movida e o quanto ela andou. */
export function assentar(peca, embaixo, { rola = 0 } = {}) {
  const baixo = voltadas(peca, -1); const cima = embaixo.flatMap((o) => voltadas(o, 1));
  const desce = (dx) => { let m = Infinity; distancias(baixo, cima, dx, 0, (d) => { m = Math.min(m, d); }); return m; };
  let melhor = 0; let queda = desce(0);
  for (let passo = rola / 8, alcance = rola; rola && passo > 0.001; alcance = passo, passo /= 4) {
    const centro = melhor; for (let dx = Math.max(-rola, centro - alcance); dx <= Math.min(rola, centro + alcance) + 1e-9; dx += passo) { const d = desce(dx); if (Number.isFinite(d) && (d > queda + 1e-9 || !Number.isFinite(queda))) { queda = d; melhor = dx; } }
  }
  if (!Number.isFinite(queda)) throw new Error('tecido: não há nada embaixo da peça para ela pousar; ponha-a sobre o apoio ou aumente `rola`');
  return { vertices: peca.vertices.map(([x, y, z]) => [x + melhor, y - queda, z]), faces: peca.faces, andou: [melhor, -queda, 0] };
}
