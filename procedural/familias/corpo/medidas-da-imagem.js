/* medidas-da-imagem.js — o que se confere no lugar de cada face na imagem: dobra, face virada ou sem área, uma ilha em cima da outra, a folga entre elas, e quanto o
   desenho estica e quantos pixels cada região recebe por centímetro. Recebe a malha com `cantos` (três [u, v] por face, de 0 a 1, com v para baixo) e `ilhas`. */

/** O lado da imagem de um personagem, em pixels. */
export const LADO = 512;
/** As coordenadas são múltiplos de 1/8192 da imagem, que a precisão simples do `.glb` guarda sem arredondar. */
export const PASSOS = 8192;
/** Os pisos, medidos nos dois corpos com folga: a distância entre ilhas em pixels a 512, a parte da imagem que é da cabeça e a que tem uso, e a densidade de cada região em pixels por centímetro. */
export const PISOS = Object.freeze({
  folga: 3, cabeca: 1 / 3, usado: 0.6,
  densidade: Object.freeze({ rosto: 7, cabelo: 4.5, olho: 12, boca: 4.5, orelha: 5, dente: 4, tronco: 2, braco: 2, polegar: 2, perna: 2, 'peito-do-pe': 2, sola: 2, indicador: 3, medio: 3, anelar: 3, minimo: 3, 'ponta-do-polegar': 2, 'ponta-do-pe': 2, ferida: 1.8, 'osso-da-ferida': 1.8 }),
  /* o teto do esticão, a razão entre o lado mais e o menos comprido de um quadrado na pele: em metade da área da região e em nove décimos dela. O desenho das ilhas é o
     do corpo de base; o rosto muda com a pessoa, o fio do cabelo sai da cabeça, e o olho, a orelha, a boca e a ferida têm dobra que não abre sem esticar */
  estica: Object.freeze({ corpo: Object.freeze([1.3, 1.6]), rosto: Object.freeze([1.5, 2.8]), resto: Object.freeze([2.8, 7]) }),
});
const DA_CABECA = ['rosto', 'cabelo', 'olho', 'boca', 'orelha', 'dente'];
/** A região de uma ilha: o nome dela sem o lado nem o número. */
export const regiaoDe = (ilha) => ilha.replace(/\.[ED]$|-\d+$/, '');
const cruz = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);

/* os pares de caixas que se encostam, com a folga dada, por uma grade */
function* pares(caixas, folga, celula) {
  const grade = new Map(), vistos = new Set();
  for (const [i, c] of caixas.entries()) for (let x = Math.floor((c[0] - folga) / celula); x <= Math.floor((c[2] + folga) / celula); x += 1) for (let y = Math.floor((c[1] - folga) / celula); y <= Math.floor((c[3] + folga) / celula); y += 1) {
    const k = x * 65536 + y; if (!grade.has(k)) grade.set(k, []); for (const j of grade.get(k)) { const par = i * caixas.length + j; if (!vistos.has(par)) { vistos.add(par); yield [i, j]; } } grade.get(k).push(i);
  }
}
/* dois triângulos dividem área quando nenhum lado de um deles deixa o outro inteiro do lado de fora. A conta é em inteiros, e a beira comum não conta */
function sobrepoem(A, B) {
  for (const [P, Q] of [[A, B], [B, A]]) { const s = Math.sign(cruz(...P)); for (let i = 0; i < 3; i += 1) { const a = P[i], b = P[(i + 1) % 3]; if (Q.every((q) => s * cruz(a, b, q) <= 0)) return false; } }
  return true;
}
function doPontoAoLado(p, a, b) { const e = [b[0] - a[0], b[1] - a[1]], n = e[0] ** 2 + e[1] ** 2; const u = n ? Math.max(0, Math.min(1, ((p[0] - a[0]) * e[0] + (p[1] - a[1]) * e[1]) / n)) : 0; return Math.hypot(p[0] - a[0] - u * e[0], p[1] - a[1] - u * e[1]); }
const distancia = (A, B) => { let d = Infinity; for (const [P, Q] of [[A, B], [B, A]]) for (const p of P) for (let i = 0; i < 3; i += 1) d = Math.min(d, doPontoAoLado(p, Q[i], Q[(i + 1) % 3])); return d; };
/* quanto a face estica da pele à imagem: os dois esticões principais, em pixels por milímetro */
function esticoes([a, b, c], [p, q, r]) {
  const d = (x, y) => y.map((v, e) => v - x[e]), u = d(a, b), v = d(a, c), m = Math.hypot(...u), x = u.reduce((s, w, e) => s + w * v[e], 0) / m, y = Math.sqrt(Math.max(1e-12, v.reduce((s, w) => s + w * w, 0) - x * x));
  const U = d(p, q), V = d(p, r), A = [U[0] / m, U[1] / m], B = [(V[0] - A[0] * x) / y, (V[1] - A[1] * x) / y]; const s = (A[0] ** 2 + A[1] ** 2 + B[0] ** 2 + B[1] ** 2) / 2, t = Math.sqrt(Math.max(0, s * s - (A[0] * B[1] - A[1] * B[0]) ** 2));
  return { maior: Math.sqrt(s + t), menor: Math.sqrt(Math.max(0, s - t)), area: m * y / 2 };
}
/* o valor em que a soma das áreas passa da fração dada */
function naFracao(l, fracao) { const o = [...l].sort((x, y) => x[0] - y[0]), total = o.reduce((s, [, w]) => s + w, 0); let s = 0; for (const [v, w] of o) { s += w; if (s >= total * fracao) return v; } return o.at(-1)[0]; }

/** `{ semLugar, foraDaImagem, virados, sobrepostos, folga, encostam, usado, cabeca, regioes }`. As densidades são em pixels por centímetro, a 512 de lado. */
export function medirImagem({ vertices, faces, cantos, ilhas }) {
  const semLugar = []; faces.forEach((_, i) => { if (!cantos?.[i] || cantos[i].length !== 3 || cantos[i].some((c) => !Array.isArray(c) || !c.every(Number.isFinite))) semLugar.push(i); });
  if (semLugar.length) return { semLugar };
  const T = cantos.map((c) => c.map((p) => p.map((x) => Math.round(x * PASSOS)))), px = PASSOS / LADO; const caixas = T.map((t) => [Math.min(...t.map((p) => p[0])), Math.min(...t.map((p) => p[1])), Math.max(...t.map((p) => p[0])), Math.max(...t.map((p) => p[1]))]);
  const foraDaImagem = caixas.flatMap((c, i) => (c[0] < px || c[1] < px || c[2] > PASSOS - px || c[3] > PASSOS - px ? [i] : []));
  /* com v para baixo, a face vista de fora corre no sentido em que a área sai negativa; a positiva mostraria o desenho espelhado */
  const virados = T.flatMap((t, i) => (cruz(...t) >= 0 ? [i] : [])); const sobrepostos = []; let folga = Infinity, encostam = null; const ruins = new Set(virados), alcance = 8 * px;
  for (const [i, j] of pares(caixas, alcance / 2, 16 * px)) {
    if (ilhas[i] === ilhas[j] && (ruins.has(i) || ruins.has(j))) continue; const [a, b] = [caixas[i], caixas[j]], fora = Math.max(a[0] - b[2], b[0] - a[2], a[1] - b[3], b[1] - a[3]);
    if (fora < 0 && sobrepoem(T[i], T[j])) { sobrepostos.push([i, j]); if (ilhas[i] !== ilhas[j]) { folga = 0; encostam = [ilhas[i], ilhas[j]]; } continue; }
    if (ilhas[i] !== ilhas[j] && fora < folga * px) { const d = distancia(T[i], T[j]) / px; if (d < folga) { folga = d; encostam = [ilhas[i], ilhas[j]]; } }
  }
  const regioes = new Map(); let usado = 0, daCabeca = 0;
  faces.forEach((f, i) => {
    const r = regiaoDe(ilhas[i]), e = esticoes(f.map((v) => vertices[v]), cantos[i].map((c) => c.map((x) => x * LADO))), pixels = Math.abs(cruz(...T[i])) / 2 / px / px; usado += pixels; if (DA_CABECA.includes(r)) daCabeca += pixels;
    if (!regioes.has(r)) regioes.set(r, { faces: 0, pixels: 0, area: 0, l: [] }); const q = regioes.get(r); q.faces += 1; q.pixels += pixels; q.area += e.area; q.l.push([e.maior / Math.max(1e-9, e.menor), e.area]);
  });
  return {
    semLugar, foraDaImagem, virados, sobrepostos, folga, encostam, usado: usado / LADO / LADO, cabeca: daCabeca / LADO / LADO,
    regioes: Object.fromEntries([...regioes].sort(([a], [b]) => (a < b ? -1 : 1)).map(([r, q]) => [r, { faces: q.faces, pixels: q.pixels, parte: q.pixels / LADO / LADO, densidade: 10 * Math.sqrt(q.pixels / q.area), estica: naFracao(q.l, 0.5), esticaNoDecimo: naFracao(q.l, 0.9) }])),
  };
}
/** O que passa dos pisos, uma linha por recusa; vazio é que o lugar serve. */
export function recusasDaImagem(m) {
  if (m.semLugar.length) return [`${m.semLugar.length} faces sem lugar na imagem (a primeira é a ${m.semLugar[0]})`];
  const l = []; const conta = (faces, texto) => { if (faces.length) l.push(`${faces.length} ${texto} (a primeira é a ${faces[0]})`); };
  conta(m.foraDaImagem, 'faces a menos de 1 pixel da beira da imagem ou fora dela'); conta(m.virados, 'faces espelhadas ou sem área na imagem'); conta(m.sobrepostos, 'pares de faces no mesmo lugar da imagem');
  if (m.folga < PISOS.folga) l.push(`as ilhas '${m.encostam.join("' e '")}' ficam a ${m.folga.toFixed(1)} pixels, e o piso é ${PISOS.folga}`);
  if (m.cabeca < PISOS.cabeca) l.push(`a cabeça tem ${(100 * m.cabeca).toFixed(1)}% da imagem, e o piso é ${(100 * PISOS.cabeca).toFixed(1)}%`);
  if (m.usado < PISOS.usado) l.push(`${(100 * m.usado).toFixed(0)}% da imagem tem uso, e o piso é ${(100 * PISOS.usado).toFixed(0)}%`);
  for (const [r, q] of Object.entries(m.regioes)) {
    const piso = PISOS.densidade[r]; if (piso === undefined) { l.push(`a região '${r}' não tem piso de densidade`); continue; } if (q.densidade < piso) l.push(`a região '${r}' tem ${q.densidade.toFixed(1)} pixels por centímetro, e o piso é ${piso}`);
    const tetos = PISOS.estica[r === 'rosto' ? 'rosto' : /^(cabelo|olho|orelha|boca|dente|ferida|osso-da-ferida)$/.test(r) ? 'resto' : 'corpo'];
    [['estica', 'metade'], ['esticaNoDecimo', 'um décimo']].forEach(([campo, parte], k) => { if (q[campo] > tetos[k]) l.push(`a região '${r}' estica mais de ${q[campo].toFixed(2)} vezes em ${parte} da área, e o teto é ${tetos[k]}`); });
  }
  return l;
}
