/* forma.js — leva uma forma parada nova da versão alta da base 2 às três versões. A alta recebe a forma e a malha dela, com os pesos de partida (as juntas saem de `pesos/`); a
 * intermediária e a leve guardam os pontos, as faces e os pesos delas e andam o quanto a pele da alta andou no lugar em que cada ponto pousa, e a normal gira o quanto a da pele
 * girou. Assim a distância de cada ponto à pele, que a redução ajustou, fica como estava. Não refaz a redução: os laços de arestas das versões menores não mudam. */

const soma = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], menos = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], esc = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const t = Math.hypot(...a) || 1; return a.map((x) => x / t); };
const casas = (x) => Math.round(x * 1e4) / 1e4 + 0;
const aresta = (a, b) => (a < b ? `${a}_${b}` : `${b}_${a}`);
const arestas = (faces) => new Set(faces.flatMap((f) => f.map((a, i) => aresta(a, f[(i + 1) % f.length]))));

/** A normal de cada ponto, pela área das faces. */
export function normaisDaPele(V, faces) {
  const N = V.map(() => [0, 0, 0]);
  for (const f of faces) { const n = cruz(menos(V[f[1]], V[f[0]]), menos(V[f[2]], V[f[0]])); for (const v of f) N[v] = soma(N[v], n); }
  return N.map(unit);
}

/* o ponto do triângulo mais perto de p, em coordenadas baricêntricas (Ericson, Real-Time Collision Detection, 5.1.5) */
function baricentricas(p, a, b, c) {
  const ab = menos(b, a), ac = menos(c, a), ap = menos(p, a), d1 = esc(ab, ap), d2 = esc(ac, ap);
  if (d1 <= 0 && d2 <= 0) return [1, 0, 0];
  const bp = menos(p, b), d3 = esc(ab, bp), d4 = esc(ac, bp);
  if (d3 >= 0 && d4 <= d3) return [0, 1, 0];
  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); return [1 - v, v, 0]; }
  const cp = menos(p, c), d5 = esc(ab, cp), d6 = esc(ac, cp);
  if (d6 >= 0 && d5 <= d6) return [0, 0, 1];
  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); return [1 - w, 0, w]; }
  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + (d5 - d6)); return [0, 1 - w, w]; }
  const k = 1 / (va + vb + vc);
  return [1 - (vb + vc) * k, vb * k, vc * k];
}

/** Onde cada ponto pousa na pele `V`, `faces`: `{ face, b }`. Só vale a face virada para o mesmo lado da normal do ponto, para um dedo não pousar no vizinho. */
export function pousar(pontos, normais, V, faces) {
  const LADO = 40, chave = (x, y, z) => `${x},${y},${z}`, caixas = new Map();
  const dados = faces.map((f) => {
    const [a, b, c] = f.map((v) => V[v]), centro = [0, 1, 2].map((e) => (a[e] + b[e] + c[e]) / 3);
    return { a, b, c, centro, n: unit(cruz(menos(b, a), menos(c, a))) };
  });
  dados.forEach(({ centro }, i) => { const k = chave(...centro.map((x) => Math.floor(x / LADO))); if (!caixas.has(k)) caixas.set(k, []); caixas.get(k).push(i); });
  return pontos.map((p, i) => {
    const em = p.map((x) => Math.floor(x / LADO));
    let melhor = null;
    for (let raio = 1; !melhor && raio <= 4; raio += 1) {
      for (let x = -raio; x <= raio; x += 1) for (let y = -raio; y <= raio; y += 1) for (let z = -raio; z <= raio; z += 1) {
        for (const f of caixas.get(chave(em[0] + x, em[1] + y, em[2] + z)) ?? []) {
          const d = dados[f];
          if (esc(d.n, normais[i]) < 0.2) continue;
          const b = baricentricas(p, d.a, d.b, d.c), q = [0, 1, 2].map((e) => b[0] * d.a[e] + b[1] * d.b[e] + b[2] * d.c[e]), longe = Math.hypot(...menos(p, q));
          if (!melhor || longe < melhor.longe) melhor = { face: f, b, longe };
        }
      }
    }
    if (!melhor) throw new Error(`base-2: o ponto ${i} em ${p.map(Math.round).join(', ')} não tem pele a ${4 * LADO} mm virada para o mesmo lado`);
    return melhor;
  });
}

/**
 * A alta nova. `partida` é a alta gravada (com os pesos de partida) e `forma` a malha da forma nova: a mesma malha, ou a mesma com pontos acrescentados no meio de arestas,
 * depois dos antigos. O ponto novo recebe a média dos pesos de partida das duas pontas da aresta que ele partiu.
 */
export function altaNova(partida, forma) {
  const n = partida.vertices.length;
  if (forma.vertices.length < n) throw new Error(`base-2: a forma tem ${forma.vertices.length} pontos, e a alta tem ${n}; os antigos vêm primeiro e nenhum sai`);
  if (!forma.normais) throw new Error('base-2: a forma vem sem as normais');
  const antes = arestas(partida.faces), depois = arestas(forma.faces), viz = forma.vertices.map(() => new Set());
  for (const f of forma.faces) f.forEach((a, i) => { viz[a].add(f[(i + 1) % 3]); viz[f[(i + 1) % 3]].add(a); });
  const maximo = Math.max(...partida.pesos.map((w) => w.size)), pesos = partida.pesos.map((w) => new Map(w));
  for (let v = n; v < forma.vertices.length; v += 1) {
    const velhos = [...viz[v]].filter((u) => u < n).sort((a, b) => a - b);
    const pontas = velhos.flatMap((a, i) => velhos.slice(i + 1).map((b) => [a, b])).find(([a, b]) => antes.has(aresta(a, b)) && !depois.has(aresta(a, b)));
    if (!pontas) throw new Error(`base-2: o ponto novo ${v} não está no meio de uma aresta da alta`);
    const w = new Map();
    for (const u of pontas) for (const [osso, x] of partida.pesos[u]) w.set(osso, (w.get(osso) ?? 0) + x / 2);
    const maiores = [...w].sort((a, b) => b[1] - a[1]).slice(0, maximo), total = maiores.reduce((s, [, x]) => s + x, 0);
    pesos.push(new Map(maiores.map(([osso, x]) => [osso, x / total])));
  }
  return { vertices: forma.vertices.map((p) => p.map(casas)), faces: forma.faces, pesos, zonas: forma.zonas, vincos: forma.vincos, aneis: forma.aneis ?? partida.aneis, normais: forma.normais.map((c) => c.map((q) => q.map(casas))) };
}

/** A versão menor `malha` levada da alta `partida` à forma nova `alta`: mesmos pontos, faces e pesos, com o lugar e a normal andados. */
export function levarAForma(malha, partida, alta) {
  const R = partida.vertices, E = alta.vertices.slice(0, R.length), antes = normaisDaPele(R, partida.faces), depois = normaisDaPele(E, partida.faces);
  const daMalha = malha.vertices.map(() => null);
  malha.faces.forEach((f, i) => f.forEach((v, k) => { daMalha[v] ??= malha.normais[i][k]; }));
  const onde = pousar(malha.vertices, daMalha.map((q, v) => q ?? [0, 0, v]), R, partida.faces);
  const andou = (A, B, { face, b }) => [0, 1, 2].map((e) => partida.faces[face].reduce((s, v, j) => s + b[j] * (B[v][e] - A[v][e]), 0));
  const vertices = malha.vertices.map((p, v) => {
    const q = soma(p, andou(R, E, onde[v])).map((x) => Math.round(x * 1e3) / 1e3 + 0);
    if (Math.abs(p[0]) < 1e-3) q[0] = p[0];
    return q;
  });
  const giro = onde.map((o) => andou(antes, depois, o));
  const normais = malha.faces.map((f, i) => f.map((v, k) => (Math.hypot(...giro[v]) < 1e-6 ? malha.normais[i][k] : unit(soma(malha.normais[i][k], giro[v])).map(casas))));
  return { ...malha, vertices, normais };
}
