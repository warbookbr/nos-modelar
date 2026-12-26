/* pintor-lugares.js — os lugares do personagem onde a pintura se ancora, todos em milímetro no corpo parado: os pontos nomeados do rosto, os pivôs do esqueleto, os
   anéis dos tubos e as beiras entre as zonas. Também as contas de vetor que o pintor usa, só com soma, produto, divisão e raiz. */
export const menos = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const soma = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const vezes = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const escalar = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const tamanho = (a) => Math.sqrt(escalar(a, a));
export const unitario = (a) => vezes(a, 1 / (tamanho(a) || 1));

/** A distância de `p` à linha quebrada, e a fração do comprimento, por trechos iguais, do ponto mais perto. */
export function aLinha(p, linha) {
  let d = Infinity, u = 0;
  for (let i = 0; i + 1 < linha.length; i += 1) {
    const a = linha[i], e = menos(linha[i + 1], a), q = menos(p, a); const t = Math.min(1, Math.max(0, escalar(q, e) / (escalar(e, e) || 1))); const r = tamanho(menos(q, vezes(e, t)));
    if (r < d) { d = r; u = (i + t) / (linha.length - 1); }
  }
  return { d, u };
}

/* o campo de distância a muitos segmentos, por uma grade: fora do alcance a resposta é Infinity */
const CELA = 40;
export function campoDeSegmentos(segmentos, alcance) {
  const grade = new Map(), chave = (i, j, k) => ((i + 512) * 1024 + (j + 512)) * 1024 + (k + 512);
  for (const s of segmentos) {
    const de = [0, 1, 2].map((e) => Math.floor((Math.min(s[0][e], s[1][e]) - alcance) / CELA)), ate = [0, 1, 2].map((e) => Math.floor((Math.max(s[0][e], s[1][e]) + alcance) / CELA));
    for (let i = de[0]; i <= ate[0]; i += 1) for (let j = de[1]; j <= ate[1]; j += 1) for (let k = de[2]; k <= ate[2]; k += 1) { const c = chave(i, j, k); if (!grade.has(c)) grade.set(c, []); grade.get(c).push(s); }
  }
  return (p) => {
    const l = grade.get(chave(Math.floor(p[0] / CELA), Math.floor(p[1] / CELA), Math.floor(p[2] / CELA))); if (!l) return Infinity; let d = Infinity;
    for (const [a, b] of l) { const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2], qx = p[0] - a[0], qy = p[1] - a[1], qz = p[2] - a[2]; const t = Math.min(1, Math.max(0, (qx * ex + qy * ey + qz * ez) / (ex * ex + ey * ey + ez * ez || 1))); const x = qx - t * ex, y = qy - t * ey, z = qz - t * ez; const r = x * x + y * y + z * z; if (r < d) d = r; }
    return d === Infinity ? Infinity : Math.sqrt(d);
  };
}

/** Os lados de face que separam os dois conjuntos de faces que `classe` distingue: `{ 'a|b': [segmentos] }`, com as classes em ordem. */
export function beiras({ vertices, faces }, classe) {
  const lados = new Map();
  faces.forEach((f, i) => { const c = classe(i); for (let k = 0; k < 3; k += 1) { const a = f[k], b = f[(k + 1) % 3], id = a < b ? `${a}|${b}` : `${b}|${a}`; if (!lados.has(id)) lados.set(id, [a, b, new Set()]); lados.get(id)[2].add(c); } });
  const r = {};
  for (const [a, b, classes] of lados.values()) { if (classes.size !== 2) continue; const k = [...classes].sort().join('|'); (r[k] ??= []).push([vertices[a], vertices[b]]); }
  return r;
}

/** A normal de cada vértice, pela soma das faces dele pesada pela área. Ela é a mesma dos dois lados de uma emenda da imagem. */
export function normais({ vertices, faces }) {
  const n = vertices.map(() => [0, 0, 0]);
  for (const f of faces) { const [a, b, c] = f.map((v) => vertices[v]); const q = cruz(menos(b, a), menos(c, a)); for (const v of f) for (let e = 0; e < 3; e += 1) n[v][e] += q[e]; }
  return n.map(unitario);
}

/** Os lugares de um personagem. `ponto(nome)` é o do rosto, `pivo(osso)` o do esqueleto e `anel(tubo, k)` a linha que passa pelo lado k dos anéis do tubo. */
export function lugaresDe(malha, esqueleto) {
  const pivos = new Map(esqueleto.ossos.map((o) => [o.nome, vezes(o.pivo, 1000)]));
  const ponto = (nome) => { const v = malha.nomes.get(nome); if (v === undefined) throw new Error(`corpo: o ponto '${nome}' não existe nesta cabeça`); return malha.vertices[v]; };
  return {
    ponto, linha: (...nomes) => nomes.map(ponto),
    pivo: (osso) => pivos.get(osso) ?? (() => { throw new Error(`corpo: o osso '${osso}' não existe`); })(),
    anel: (tubo, k) => malha.aneis.filter((a) => a.tubo === tubo && !a.costura).map((a) => ({ ...a, p: malha.vertices[a.vs[((k % a.vs.length) + a.vs.length) % a.vs.length]] })),
  };
}
