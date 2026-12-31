/* Os defeitos plantados da revisão de 2026-12-29: dez defeitos e o corte a dois ossos, cada um uma função que recebe uma malha do corpo e devolve a estragada.
   Os lugares saem dos pivôs do esqueleto gravado com o corpo. A conta do que cada medida acusava ficou em `tmp/` e está resumida no achado 5 de `REVISAO.md`; a ferramenta 5 da fatia 10 a refaz.
   `node planta.mjs magro pesado` escreve quantos pontos cada defeito muda no corpo reprovado. */
import { pathToFileURL } from 'node:url';
import { esqueleto, corpo } from '../corpo-reprovado/ler.mjs';
/* o vertice mais perto de um lugar */
const perto = (m, p) => m.vertices.reduce((b, v, i) => (Math.hypot(...v.map((x, e) => x - p[e])) < Math.hypot(...m.vertices[b].map((x, e) => x - p[e])) ? i : b), 0);
const pv = (n) => esqueleto.ossos.find((o) => o.nome === n).pivo.map((x) => x * 1000);
const peso = (m, v, l) => ({ ...m, pesos: m.pesos.map((w, i) => (i === v ? new Map(l) : w)) }), anda = (m, v, d) => ({ ...m, vertices: m.vertices.map((p, i) => (i === v ? p.map((x, e) => x + d[e]) : p)) });
const meio = (a, b, u) => pv(a).map((x, e) => x + (pv(b)[e] - x) * u);
/* troca nos vertices que cumprem f */
const onde = (m, f, novo) => ({ ...m, pesos: m.pesos.map((w, i) => (f(m.vertices[i], w) ? novo(w, m.vertices[i]) : w)) });
export const PLANTAS = {
  'nenhum (controle)': (m) => m,
  'um ponto da frente da coxa preso na canela': (m) => { const p = meio('coxa.E', 'canela.E', 0.5); return peso(m, perto(m, [p[0], p[1], 90]), [['canela.E', 1]]); },
  'um ponto da panturrilha preso na coxa': (m) => { const p = meio('canela.E', 'pe.E', 0.35); return peso(m, perto(m, [p[0], p[1], -80]), [['coxa.E', 1]]); },
  'um ponto da barriga preso na mao': (m) => peso(m, perto(m, [40, 1080, 130]), [['mao.E', 0.25], ['lombar', 0.75]]),
  'um ponto do antebraco preso no braco': (m) => peso(m, perto(m, meio('antebraco.E', 'mao.E', 0.5)), [['braco.E', 1]]),
  'dobra do cotovelo 60 mm abaixo': (m) => { const a = pv('antebraco.E'), b = pv('mao.E'), d = b.map((x, e) => x - a[e]), T = Math.hypot(...d); return onde(m, (p, w) => w.has('antebraco.E') && p.reduce((s, x, e) => s + (x - a[e]) * d[e], 0) / T < 60, () => new Map([['braco.E', 1]])); },
  'joelho: dobra dura, sem peso dividido': (m) => onde(m, (p, w) => w.has('coxa.E') && w.has('canela.E'), (w, p) => new Map([[p[1] > pv('canela.E')[1] ? 'coxa.E' : 'canela.E', 1]])),
  'tornozelo: pe todo preso na canela': (m) => onde(m, (p, w) => w.has('pe.E') && p[2] < 90, () => new Map([['canela.E', 1]])),
  'nadega: caroco de 25 mm num ponto': (m) => { const v = perto(m, [80, 900, -110]); return anda(m, v, [0, 0, -25]); },
  'coxa: anel 15% mais fino': (m) => { const a = m.aneis.filter((x) => x.tubo === 'perna').find((x) => m.vertices[x.vs[0]][1] < 720); const c = [0, 1, 2].map((e) => a.vs.reduce((s, v) => s + m.vertices[v][e], 0) / a.vs.length), S = new Set(a.vs); return { ...m, vertices: m.vertices.map((p, i) => (S.has(i) ? p.map((x, e) => c[e] + (x - c[e]) * 0.85) : p)) }; },
  'lado direito do ombro sem clavicula': (m) => onde(m, (p, w) => w.has('ombro.D'), (w) => { const n = new Map(w); n.set('torax', (n.get('torax') ?? 0) + n.get('ombro.D')); n.delete('ombro.D'); return n; }),
  'so 2 ossos por ponto (Unity Medium/High, web)': (m) => dois(m),
};
export const dois = (m) => ({ ...m, pesos: m.pesos.map((w) => { const l = [...w].sort((a, b) => b[1] - a[1]).slice(0, 2), t = l.reduce((s, x) => s + x[1], 0); return new Map(l.map(([n, x]) => [n, x / t])); }) });
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) for (const n of process.argv.slice(2)) { const m = corpo(n); for (const [k, f] of Object.entries(PLANTAS)) { const q = f(m); const mudou = q === m ? 0 : m.vertices.filter((x, i) => q.pesos[i] !== m.pesos[i] || q.vertices[i].some((y, e) => y !== x[e])).length; console.log(n, '|', k, '| pontos', mudou); } }
