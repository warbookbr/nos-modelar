/* realista-vista.js — o que se vê de um ponto de dentro do carro realista. O gerador a usa para achar o tamanho em que a borda da porta aparece por trás da coluna, e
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
