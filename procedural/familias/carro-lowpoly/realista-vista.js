/* realista-vista.js — o que se vê de um ponto de dentro do carro realista. O gerador a usa para achar o tamanho em que a borda da porta aparece por trás da coluna
   ou em que sobra borracha no vão do vidro, e
   `conferencia-do-interior.js`, para reprovar a lataria e a rua à vista de quem senta. Medidas em mm. Função pura e determinística. */

/* os quadradinhos no lado de cada face do cubo */
const LADO = 160;
/** O ponto de `vistaDe` em que falta forro: a rua sem vidro no meio, ou a cor da lataria. */
export const semForro = ({ quem, material }) => !quem || material === 'lataria';
/** O que se vê de um ponto, nas seis faces de um cubo: em cada quadradinho, o triângulo mais perto: `[{ quem, material, em }]`. */
export function vistaDe(olho, corpos) {
  const faces = [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]].map(([eixo, sentido]) => ({ eixo, sentido, a: (eixo + 1) % 3, b: (eixo + 2) % 3, perto: new Float64Array(LADO * LADO).fill(0), dono: new Int32Array(LADO * LADO).fill(-1) }));
  const donos = [];
  for (const c of corpos) c.triangulos.forEach((t, i) => {
    const p = t.map((v) => c.vertices[v].map((x, k) => x - olho[k]));
    const id = donos.push([c, i]) - 1;
    for (const f of faces) {
      /* a parte do triângulo à frente do olho, a 2 mm ou mais */
      const { eixo, sentido, a, b } = f;
      const [d0, d1, d2] = [p[0][eixo] * sentido, p[1][eixo] * sentido, p[2][eixo] * sentido];
      if (d0 < 2 && d1 < 2 && d2 < 2) continue;
      /* inteiro fora de um dos quatro lados da face */
      const fora = (k) => (p[0][k] > d0 && p[1][k] > d1 && p[2][k] > d2) || (-p[0][k] > d0 && -p[1][k] > d1 && -p[2][k] > d2);
      if (fora(a) || fora(b)) continue;
      let pts = p.map((q) => [q[eixo] * sentido, q[a], q[b]]);
      if (pts.some((q) => q[0] < 2)) pts = pts.flatMap((q, k) => { const r = pts[(k + 1) % 3]; const u = (2 - q[0]) / (r[0] - q[0]); return [...(q[0] >= 2 ? [q] : []), ...((q[0] >= 2) !== (r[0] >= 2) ? [q.map((v, s) => v + (r[s] - v) * u)] : [])]; });
      const tela = pts.map(([d, x, y]) => [((x / d + 1) / 2) * LADO, ((y / d + 1) / 2) * LADO, 1 / d]);
      for (let k = 1; k + 1 < tela.length; k += 1) {
        const [A, B, C] = [tela[0], tela[k], tela[k + 1]];
        const area = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]);
        if (Math.abs(area) < 1e-9) continue;
        const [x0, x1] = [Math.max(0, Math.ceil(Math.min(A[0], B[0], C[0]) - 0.5)), Math.min(LADO - 1, Math.floor(Math.max(A[0], B[0], C[0]) - 0.5))];
        const [y0, y1] = [Math.max(0, Math.ceil(Math.min(A[1], B[1], C[1]) - 0.5)), Math.min(LADO - 1, Math.floor(Math.max(A[1], B[1], C[1]) - 0.5))];
        for (let y = y0; y <= y1; y += 1) for (let x = x0; x <= x1; x += 1) {
          const [u, v] = [x + 0.5, y + 0.5];
          const w1 = ((u - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (v - A[1])) / area;
          const w2 = ((B[0] - A[0]) * (v - A[1]) - (u - A[0]) * (B[1] - A[1])) / area;
          if (w1 < 0 || w2 < 0 || w1 + w2 > 1) continue;
          const z = A[2] + (B[2] - A[2]) * w1 + (C[2] - A[2]) * w2;
          if (z > f.perto[y * LADO + x]) { f.perto[y * LADO + x] = z; f.dono[y * LADO + x] = id; }
        }
      }
    }
  });
  return faces.flatMap((f) => [...f.dono].map((d, k) => {
    const [x, y] = [(((k % LADO) + 0.5) / LADO) * 2 - 1, ((Math.floor(k / LADO) + 0.5) / LADO) * 2 - 1];
    const em = [0, 0, 0];
    const longe = d < 0 ? 1000 : 1 / f.perto[k];
    em[f.eixo] = f.sentido * longe; em[f.a] = x * longe; em[f.b] = y * longe;
    return { quem: d < 0 ? null : donos[d][0], material: d < 0 ? null : donos[d][0].etiquetas[donos[d][1]].material, em: em.map((v, i) => v + olho[i]) };
  }));
}

/* a grade com que se olha cada vidro, a que distância da beira dele a borracha ainda é a da junta, e até onde se procura para cada lado dele, em mm: mais fundo está a beira do forro, que é dela mesma */
const [PASSO, BEIRA, PERTO] = [5, 30, 8];
/* `faz(chave, funda)` em cada ponto da grade que a malha cobre, vista ao longo do eixo `c` */
function cobrir({ vertices, triangulos }, [a, b, c], faz) {
  for (const t of triangulos) {
    const [p, q, r] = t.map((v) => vertices[v]);
    const [u0, u1, w0, w1] = [q[a] - p[a], q[b] - p[b], r[a] - p[a], r[b] - p[b]];
    const det = u0 * w1 - w0 * u1;
    if (Math.abs(det) < 1e-9) continue;
    const na = [p[a], q[a], r[a]]; const nb = [p[b], q[b], r[b]];
    for (let i = Math.ceil(Math.min(...na) / PASSO); i * PASSO <= Math.max(...na); i += 1) for (let j = Math.ceil(Math.min(...nb) / PASSO); j * PASSO <= Math.max(...nb); j += 1) {
      const [x, y] = [i * PASSO - p[a], j * PASSO - p[b]];
      const [u, v] = [(x * w1 - w0 * y) / det, (u0 * y - x * u1) / det];
      if (u >= 0 && v >= 0 && u + v <= 1) faz(i * 1e5 + j, p[c] + u * (q[c] - p[c]) + v * (r[c] - p[c]));
    }
  }
}
/** Quanto de carroceria há no vão de cada vidro transparente, em mm² vistos de frente, longe da junta dele: `[[vidro, área], ...]`, só os que têm algum. */
export function noVaoDosVidros(corpos) {
  const carroceria = corpos.find((c) => c.nome === 'carroceria');
  return corpos.filter((c) => c.parte === 'vidros').flatMap((vidro) => {
    const eixos = vidro.nome.startsWith('janela') ? [2, 1, 0] : [0, 1, 2];
    const doVidro = new Map();
    cobrir(vidro, eixos, (k, d) => { const e = doVidro.get(k); if (e) { e[0] = Math.min(e[0], d); e[1] = Math.max(e[1], d); } else doVidro.set(k, [d, d]); });
    const noMeio = (k) => [1e5, -1e5, 1, -1].every((lado) => { for (let f = 1; f <= BEIRA / PASSO; f += 1) if (!doVidro.has(k + lado * f)) return false; return true; });
    const cobertos = new Set();
    cobrir(carroceria, eixos, (k, d) => { const e = doVidro.get(k); if (e && d > e[0] - PERTO && d < e[1] + PERTO && noMeio(k)) cobertos.add(k); });
    return cobertos.size ? [[vidro.nome, cobertos.size * PASSO * PASSO]] : [];
  });
}
