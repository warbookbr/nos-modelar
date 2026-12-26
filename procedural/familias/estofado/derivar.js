/* derivar.js — a chamada da composição do estofado: os parâmetros vão em milímetro, como vieram, e a operação da família os converte. Cada parte
   leva o raio que a acha: sai de meio milímetro acima de um ponto livre de uma face dela, das maiores às menores, e volta para a face. Cada face é provada no
   centro e depois em outros pontos, porque uma parte pode cobrir só o meio dela, como a ripa sobre o vidro de uma porta. As outras famílias importam daqui. */
import { idDoEstofado } from './composicoes.js';
import { estofado } from './estofado.js';
import contrato from './familia.json' with { type: 'json' };

const PROVA = 0.5;
/* os pesos dos cantos em cada ponto provado: o centro primeiro, depois perto de cada canto e do meio de cada lado */
const PONTOS = [[1, 1, 1], [8, 1, 1], [1, 8, 1], [1, 1, 8], [9, 9, 2], [9, 2, 9], [2, 9, 9], [40, 1, 1], [1, 40, 1], [1, 1, 40], [20, 14, 1], [1, 20, 14], [14, 1, 20]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/* a distância do ponto ao triângulo pela direção, ou nulo */
function ateOTriangulo(de, dir, [a, b, c]) {
  const [e1, e2] = [sub(b, a), sub(c, a)]; const h = cruz(dir, e2); const det = dot(e1, h); if (Math.abs(det) < 1e-12) return null;
  const s = sub(de, a); const u = dot(s, h) / det; const q = cruz(s, e1); const v = dot(dir, q) / det; if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) return null;
  const t = dot(e2, q) / det; return t >= 0 ? t : null;
}

export function raioParaAParte(partes, nome) {
  const { vertices, faces } = partes.find((q) => q.nome === nome); const outras = partes.filter((q) => q.nome !== nome).flatMap((q) => q.faces.map((f) => f.map((k) => q.vertices[k])));
  const candidatas = faces.map((f) => { const t = f.map((k) => vertices[k]); const n = cruz(sub(t[1], t[0]), sub(t[2], t[0])); const area = Math.sqrt(dot(n, n)); return { t, area, n: n.map((v) => v / area) }; }).sort((x, y) => y.area - x.area);
  for (const pesos of PONTOS) for (const { t, n } of candidatas) {
    const soma = pesos[0] + pesos[1] + pesos[2];
    const de = [0, 1, 2].map((e) => (pesos[0] * t[0][e] + pesos[1] * t[1][e] + pesos[2] * t[2][e]) / soma + n[e] * PROVA); const dir = n.map((v) => -v);
    if (outras.every((o) => { const d = ateOTriangulo(de, dir, o); return d === null || d > 2 * PROVA; })) return { de: de.map((v) => v / 1000), dir };
  }
  throw new Error(`raioParaAParte: a parte ${nome} não tem face livre das outras`);
}

export function derivar(parametros) {
  const p = Object.fromEntries(Object.keys(contrato.parametros).map((n) => [n, parametros[n]])); const partes = estofado(p);
  return { composicao: idDoEstofado(p), argumentos: { ...p, ...Object.fromEntries(partes.flatMap(({ nome }, i) => { const { de, dir } = raioParaAParte(partes, nome); return [[`de${i + 1}`, de], [`dir${i + 1}`, dir]]; })) } };
}
