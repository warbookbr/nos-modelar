/* formas.js — os corpos do estofado, em milímetro, com as faces em triângulos virados para fora: o gomo (estofado de borda redonda e
   face abaulada), a almofada costurada, o viés, a caixa chanfrada e o pé torneado. Cada um sai na medida externa pedida. Servem a
   qualquer família que tenha estofado; `estofado.js` os arruma em sofá, banco e almofada. */
const leque = (volta, centro) => volta.map((k, i) => [k, volta[(i + 1) % volta.length], centro]);
const costura = (de, ate) => de.flatMap((k, i) => { const s = (i + 1) % de.length; return [[k, de[s], ate[s]], [k, ate[s], ate[i]]]; });

export function volume({ vertices, faces }) {
  let v = 0;
  for (const f of faces) { const [a, b, c] = f.map((k) => vertices[k]); v += a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0]); }
  return v / 6;
}
const paraFora = (M) => (volume(M) < 0 ? { ...M, faces: M.faces.map(([a, b, c]) => [a, c, b]) } : M);

/** O estofado que enche a caixa [x0, x1, y0, y1, z0, z1], com a face abaulada para `face`: 'y' em cima ou 'z' na frente. `raio` arredonda a
    borda dessa face, `estufa` é o quanto o meio dela sobe, `lados` o número de lados do contorno e `quina` o quanto ele é quadrado. */
export function gomo([x0, x1, y0, y1, z0, z1], { face = 'y', raio = 46, estufa = 22, lados = 12, quina = 6 } = {}) {
  const [u0, u1, v0, v1, h0, h1] = face === 'y' ? [x0, x1, z0, z1, y0, y1] : [x0, x1, y0, y1, z0, z1];
  const [a, b, H] = [(u1 - u0) / 2, (v1 - v0) / 2, h1 - h0 - estufa]; const r = Math.min(raio, H * 0.55, a * 0.4, b * 0.4);
  const pot = (c) => Math.sign(c) * Math.abs(c) ** (2 / quina); const volta = Array.from({ length: lados }, (_, i) => { const w = 2 * Math.PI * (i + 0.5) / lados; return [pot(Math.cos(w)), pot(Math.sin(w))]; });
  const [mu, mv] = [0, 1].map((e) => Math.max(...volta.map((p) => p[e]))); const vertices = [];
  const por = (u, v, h) => {
    const k = Math.max(0, (h - H * 0.5) / (H * 0.5)); const t = h0 + h + k * estufa * (1 - (u / a) ** 2) * (1 - (v / b) ** 2); const [U, V] = [(u0 + u1) / 2 + u, (v0 + v1) / 2 + v];
    return vertices.push(face === 'y' ? [U, t, V] : [U, V, t]) - 1;
  };
  const aneis = [[r * 0.25, 0], [0, H - r * 0.75], [r * 0.3, H - r * 0.22], [r * 1.15, H]].map(([d, h]) => volta.map(([p, q]) => por((a - d) * p / mu, (b - d) * q / mv, h)));
  const faces = [...leque(aneis[0], por(0, 0, 0)).map(([p, q, c]) => [q, p, c]), ...aneis.slice(1).flatMap((A, j) => costura(aneis[j], A)), ...leque(aneis[3], por(0, 0, H))];
  return paraFora({ vertices, faces });
}

/** A almofada deitada, com o meio em (0, 0) e o ponto mais baixo em y = 0: dois panos costurados na borda, cheios no meio, com as quinas em ponta e os
    lados puxados para dentro (`puxa`). O lado de baixo tem um assento plano no meio, onde ela encosta. `botao` é o quanto o meio afunda, em fração da
    altura, e `cheia` menor a deixa mais gorda perto da borda. Devolve também a `borda`, os pontos da costura em volta. */
export function almofada({ largura, profundidade, altura }, { divisoes: n = 6, puxa = 0.09, baixo = 0.32, botao = 0, cheia = 0.42 } = {}) {
  const [a, b] = [largura / 2, profundidade / 2]; const vertices = []; const s = (i) => Math.sin(Math.PI / 2 * (2 * i / n - 1)); const meio = (i, k) => 2 * i === n && 2 * k === n;
  const cheio = (i, k) => ((1 - s(i) ** 2) * (1 - s(k) ** 2)) ** cheia * (1 - (meio(i, k) ? botao : 0));
  let maximo = 0; for (let i = 0; i <= n; i += 1) for (let k = 0; k <= n; k += 1) maximo = Math.max(maximo, cheio(i, k));
  const lugar = (i, k) => { const [p, q] = [s(i), s(k)]; return [a * p * (1 - puxa * (1 - q * q) * p * p), b * q * (1 - puxa * (1 - p * p) * q * q)]; };
  const grade = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (__, k) => { const [x, z] = lugar(i, k); return vertices.push([x, altura * (baixo + (1 - baixo) * cheio(i, k) / maximo), z]) - 1; }));
  const faces = []; for (let i = 0; i < n; i += 1) for (let k = 0; k < n; k += 1) faces.push([grade[i][k], grade[i][k + 1], grade[i + 1][k + 1]], [grade[i][k], grade[i + 1][k + 1], grade[i + 1][k]]);
  const volta = [...Array.from({ length: n }, (_, i) => grade[i][0]), ...Array.from({ length: n }, (_, k) => grade[n][k]), ...Array.from({ length: n }, (_, i) => grade[n - i][n]), ...Array.from({ length: n }, (_, k) => grade[0][n - k])];
  /* o assento plano: oito pontos no chão, ligados à costura, a mesma quantidade de cada lado */
  const roda = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]].map(([p, q]) => { const f = p && q ? 0.42 : 0.55; return vertices.push([a * p * f, 0, b * q * f]) - 1; }); const m = n / 2;
  volta.forEach((k, i) => { const j = Math.round(i / m) % 8; const t = Math.round((i + 1) / m) % 8; const prox = volta[(i + 1) % volta.length]; faces.push([k, prox, roda[j]]); if (t !== j) faces.push([prox, roda[t], roda[j]]); });
  for (let i = 1; i < 7; i += 1) faces.push([roda[0], roda[i], roda[i + 1]]);
  return { ...paraFora({ vertices, faces }), borda: volta.map((k) => vertices[k]), meioDoAlto: vertices[grade[m][m]][1] };
}

/** O viés: um cordão de três lados sobre a costura da almofada, um ponto a cada dois dela. */
export function vies(borda, raio) {
  const P = borda.filter((_, i) => i % 2 === 0); const n = P.length;
  const vertices = P.flatMap((p, i) => {
    const [a, b] = [P[(i + n - 1) % n], P[(i + 1) % n]]; const t = [b[0] - a[0], b[2] - a[2]]; const c = Math.hypot(...t); const fora = [t[1] / c, -t[0] / c];
    return [[1, 0], [-0.5, 0.866], [-0.5, -0.866]].map(([f, y]) => [p[0] + raio * f * fora[0], p[1] + raio * y, p[2] + raio * f * fora[1]]);
  });
  const faces = P.flatMap((_, i) => [0, 1, 2].flatMap((k) => { const [s, j] = [(i + 1) % n, (k + 1) % 3]; const q = [3 * i + k, 3 * s + k, 3 * s + j, 3 * i + j]; return [[q[0], q[1], q[2]], [q[0], q[2], q[3]]]; }));
  return paraFora({ vertices, faces });
}

/** Caixa de cantos chanfrados (`chanfro` em mm), ou de quina viva com zero. */
export function caixa([x0, x1, y0, y1, z0, z1], chanfro = 0) {
  const lim = [[x0, x1], [y0, y1], [z0, z1]]; const vertices = []; const de = new Map(); const bits = [0, 1, 2, 3, 4, 5, 6, 7].map((c) => [c & 1, (c >> 1) & 1, (c >> 2) & 1]);
  if (chanfro) for (const c of bits) for (let e = 0; e < 3; e += 1) de.set(`${c}${e}`, vertices.push(c.map((s, k) => lim[k][s] + (k === e ? 0 : (s ? -1 : 1) * chanfro))) - 1);
  else for (const c of bits) { const id = vertices.push(c.map((s, k) => lim[k][s])) - 1; for (let e = 0; e < 3; e += 1) de.set(`${c}${e}`, id); }
  const faces = []; const centro = lim.map(([a, b]) => (a + b) / 2);
  /* a caixa é convexa: cada face se vira para o lado oposto ao centro */
  const usar = (ids) => { const [a, b, c] = ids.map((k) => vertices[k]); const u = b.map((v, e) => v - a[e]); const w = c.map((v, e) => v - a[e]); const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const fora = n.reduce((s, v, e) => s + v * (a[e] - centro[e]), 0) > 0; const q = fora ? ids : [...ids].reverse(); for (let i = 1; i + 1 < q.length; i += 1) faces.push([q[0], q[i], q[i + 1]]); };
  const canto = (e, a, b, c) => { const q = [0, 0, 0]; q[e] = a; q[(e + 1) % 3] = b; q[(e + 2) % 3] = c; return q; };
  for (let e = 0; e < 3; e += 1) for (const a of [0, 1]) usar([[0, 0], [1, 0], [1, 1], [0, 1]].map(([b, c]) => de.get(`${canto(e, a, b, c)}${e}`)));
  if (chanfro) {
    for (let e = 0; e < 3; e += 1) for (const b of [0, 1]) for (const c of [0, 1]) { const [f, g] = [(e + 1) % 3, (e + 2) % 3]; const [p, q] = [canto(e, 0, b, c), canto(e, 1, b, c)]; usar([de.get(`${p}${f}`), de.get(`${q}${f}`), de.get(`${q}${g}`), de.get(`${p}${g}`)]); }
    for (const c of bits) usar([0, 1, 2].map((e) => de.get(`${c}${e}`)));
  }
  return { vertices, faces };
}

/** Forma redonda em pé no eixo (x, z): `perfil` é [raio, altura], de baixo para cima. */
export function torneado(perfil, [x, z], lados = 8) {
  const vertices = perfil.flatMap(([r, y]) => Array.from({ length: lados }, (_, i) => { const w = 2 * Math.PI * i / lados; return [x + r * Math.sin(w), y, z + r * Math.cos(w)]; }));
  const anel = (j) => Array.from({ length: lados }, (_, i) => j * lados + i); const tampa = (A) => A.slice(1, -1).map((k, i) => [A[0], k, A[i + 2]]);
  return paraFora({ vertices, faces: [...perfil.slice(1).flatMap((_, j) => costura(anel(j), anel(j + 1))), ...tampa(anel(0)).map(([a, b, c]) => [a, c, b]), ...tampa(anel(perfil.length - 1))] });
}
