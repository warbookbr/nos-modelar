/* ondulacao.mjs — quanto uma linha da chapa afunda onde devia ser convexa. `linhaDaMalha` corta a malha entregue por um plano e devolve a linha
   de fora; `afundamento` mede a maior distância, em mm, entre a linha e a corda que a cobre: 0 numa curva convexa, a altura da onda numa chapa
   ondulada. Vale só no trecho em que ninguém pediu vale. Função pura e determinística. */

/** A linha de fora no corte `eixo = valor`, em pares [ao longo, para fora], de `de` a `ate`. `ao` e `fora` são os outros dois eixos. */
export function linhaDaMalha({ vertices, triangulos }, { eixo, valor, ao, fora, de, ate, passo = 10 }) {
  const n = Math.round((ate - de) / passo) + 1;
  const alto = new Array(n).fill(-Infinity);
  for (const t of triangulos) {
    const p = t.map((k) => vertices[k]);
    if (Math.min(p[0][eixo], p[1][eixo], p[2][eixo]) > valor || Math.max(p[0][eixo], p[1][eixo], p[2][eixo]) < valor) continue;
    const cruza = [];
    for (let k = 0; k < 3; k += 1) { const [a, b] = [p[k], p[(k + 1) % 3]]; if ((a[eixo] <= valor) !== (b[eixo] <= valor)) { const u = (valor - a[eixo]) / (b[eixo] - a[eixo]); cruza.push([a[ao] + (b[ao] - a[ao]) * u, a[fora] + (b[fora] - a[fora]) * u]); } }
    if (cruza.length < 2) continue;
    const [a, b] = cruza.sort((q, r) => q[0] - r[0]);
    for (let i = Math.max(0, Math.ceil((a[0] - de) / passo)); i < n && de + i * passo <= b[0]; i += 1) { const u = b[0] - a[0] < 1e-9 ? 0 : (de + i * passo - a[0]) / (b[0] - a[0]); alto[i] = Math.max(alto[i], a[1] + (b[1] - a[1]) * u); }
  }
  return alto.map((v, i) => [de + i * passo, v]).filter(([, v]) => v > -Infinity);
}
export function afundamento(linha) {
  const casco = [];
  for (const p of linha) { while (casco.length > 1) { const [a, b] = casco.slice(-2); if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= 0) casco.pop(); else break; } casco.push(p); }
  let pior = 0; let k = 0;
  for (const p of linha) { while (k + 2 < casco.length && casco[k + 1][0] < p[0]) k += 1; const [a, b] = [casco[k], casco[k + 1] ?? casco[k]]; const y = b[0] === a[0] ? a[1] : a[1] + ((b[1] - a[1]) * (p[0] - a[0])) / (b[0] - a[0]); pior = Math.max(pior, y - p[1]); }
  return pior;
}
