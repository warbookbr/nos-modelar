/* carcaca-contato.js — quanto uma peça entra em outra de outro osso numa postura: eixos separadores pelas faces e arestas de cada peça. Exato entre convexas; numa peça côncava acusa a mais, nunca a menos. */
import { cinematicaDireta } from '../../../modulos/movimento/src/cinematica.js';
import { casca } from './carcaca-solidos.js';
import { cruz, escalar, girar, menos, soma, unitario, vezes } from '../../../modulos/movimento/src/vetor.js';

const chave = (v) => { const s = v.find((x) => Math.abs(x) > 1e-4) < 0 ? -1 : 1; return v.map((x) => Math.round(s * x * 1000)).join(','); };
const distintos = (vs) => [...new Map(vs.filter((v) => Math.hypot(...v) > 0.5).map((v) => [chave(v), v])).values()];

function eixosDe({ vertices: V, faces }) {
  const n = faces.map(([a, b, c]) => unitario(cruz(menos(V[b], V[a]), menos(V[c], V[a])))), arestas = new Map();
  faces.forEach((f, i) => f.forEach((a, k) => { const b = f[(k + 1) % 3], id = a < b ? `${a}:${b}` : `${b}:${a}`; (arestas.get(id) ?? arestas.set(id, []).get(id)).push(i); }));
  /* a diagonal de uma face plana não é aresta */
  const de = [...arestas].filter(([, fs]) => fs.length < 2 || escalar(n[fs[0]], n[fs[1]]) < 0.9999).map(([id]) => { const [a, b] = id.split(':').map(Number); return unitario(menos(V[b], V[a])); });
  return { normais: distintos(n), arestas: distintos(de) };
}

/** As peças prontas para medir em várias posturas. */
export const prepararContato = (robo, pecas) => pecas.flatMap(trechos).map(({ peca: q, solido }) => ({ peca: q, solido, i: robo.motores.ossos.findIndex((o) => o.nome === q.osso), ...eixosDe(solido) }));

/* a casca de mais de duas seções pode ter cintura ou barriga: cada trecho entre seções é medido sozinho, e é convexo */
function trechos(q) {
  if (!q.anel || q.vertices.length <= 2 * q.anel) return [{ peca: q, solido: q }];
  const aneis = Array.from({ length: q.vertices.length / q.anel }, (_, k) => q.vertices.slice(k * q.anel, (k + 1) * q.anel));
  return aneis.slice(1).map((b, k) => ({ peca: q, solido: casca([aneis[k], b]) }));
}

function postas(preparadas, robo, prep, postura) {
  const corpo = postura && cinematicaDireta(prep, postura);
  return preparadas.map((q) => {
    const pivo = vezes(robo.motores.ossos[q.i].pivo, 1000), rodar = (v) => (corpo ? girar(corpo.orientacoes[q.i], v) : v);
    const V = q.solido.vertices.map((v) => (corpo ? soma(vezes(corpo.posicoes[q.i], 1000), rodar(menos(v, pivo))) : v));
    const caixa = [0, 1, 2].map((e) => [Math.min(...V.map((v) => v[e])), Math.max(...V.map((v) => v[e]))]);
    return { ...q, V, caixa, normais: q.normais.map(rodar), arestas: q.arestas.map(rodar) };
  });
}

/* a menor sobreposição entre todos os eixos; para assim que um deles separa */
function entrada(a, b, limite) {
  let menor = Infinity;
  const testar = (e) => {
    let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    for (const v of a.V) { const d = v[0] * e[0] + v[1] * e[1] + v[2] * e[2]; if (d < a0) a0 = d; if (d > a1) a1 = d; }
    for (const v of b.V) { const d = v[0] * e[0] + v[1] * e[1] + v[2] * e[2]; if (d < b0) b0 = d; if (d > b1) b1 = d; }
    const s = Math.min(a1 - b0, b1 - a0); if (s < menor) menor = s; return menor <= limite;
  };
  for (const e of a.normais) if (testar(e)) return 0;
  for (const e of b.normais) if (testar(e)) return 0;
  for (const u of a.arestas) for (const v of b.arestas) { const c = cruz(u, v), t = Math.hypot(...c); if (t > 1e-3 && testar(vezes(c, 1 / t))) return 0; }
  return menor;
}

/** Os pares `{ a, b, mm }` de peças de ossos diferentes em que uma entra mais de `limite` mm na outra. */
export function entradas(preparadas, robo, prep, postura, limite = 0.3) {
  const q = postas(preparadas, robo, prep, postura), achados = new Map();
  for (let i = 0; i < q.length; i += 1) for (let j = i + 1; j < q.length; j += 1) {
    const a = q[i], b = q[j];
    if (a.i === b.i || [0, 1, 2].some((e) => Math.min(a.caixa[e][1], b.caixa[e][1]) - Math.max(a.caixa[e][0], b.caixa[e][0]) <= limite)) continue;
    const mm = entrada(a, b, limite);
    const k = `${a.peca.nome} | ${b.peca.nome}`;
    if (mm > limite && mm > (achados.get(k)?.mm ?? 0)) achados.set(k, { a: a.peca.nome, b: b.peca.nome, mm });
  }
  return [...achados.values()];
}
