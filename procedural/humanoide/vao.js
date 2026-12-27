/* vao.js — a menor distância entre um membro e outro numa superfície publicada: o espaço que a roupa tem na cava e entre as pernas. Mede do vértice à face,
 * e não só de vértice a vértice nem na direção da normal, porque o ponto mais apertado pode cair no meio de uma face. Só conta o que se olha através do ar:
 * vértice sem peso do outro membro, face sem peso do membro dele, e as duas normais uma contra a outra. Peso pouco não conta: a parede do tronco em volta de um ramo
 * segue um pouco o braço e continua sendo tronco. */
import { escalar, menos, unitario } from '../../modulos/movimento/src/vetor.js';
import { normalDaFace, pontoNoTriangulo } from './contas.js';
import { membroDoOsso } from './esqueleto.js';

/** Até onde se procura, em milímetro: daqui para cima não há parte vizinha. */
export const ALCANCE_DO_VAO = 200;
/** A fração do peso a partir da qual um ponto conta como do outro membro também. */
export const PESO_DE_OUTRO_MEMBRO = 0.25;

/* o membro de cada osso, por um nome só: 'meio', ou o primeiro osso da cadeia */
function membros(esqueleto) {
  const nomes = new Map();
  for (const o of esqueleto.ossos) if (!nomes.has(o.nome)) { const m = [...membroDoOsso(esqueleto, o.nome)]; const nome = /\.[ED]$/.test(o.nome) ? m[0] : 'meio'; for (const x of m) nomes.set(x, nome); }
  return nomes;
}

/**
 * `{ mm, ponto, noOutro, face, de, para }`: a menor distância, o vértice mais apertado, o ponto dele na outra parte, a face e os dois membros; nulo quando
 * nada se olha a menos de `ALCANCE_DO_VAO`. Com `entre`, um osso ('braco.E'), só conta o que é do membro dele.
 */
export function menorVao(superficie, esqueleto, { entre = null, peso = PESO_DE_OUTRO_MEMBRO } = {}) {
  const { vertices: V, faces: F, normais: N, pesos } = superficie; const de = membros(esqueleto);
  const meu = entre ? de.get(entre) : null;
  const doVertice = pesos.map((l) => { const s = new Map(); for (const [o, w] of l) s.set(de.get(o), (s.get(de.get(o)) ?? 0) + w); return s; });
  const parte = doVertice.map((s) => [...s].reduce((a, b) => (b[1] > a[1] ? b : a))[0]);
  const faces = F.map((f, i) => {
    const conta = new Set(f.flatMap((v) => [...doVertice[v]].filter(([, w]) => w > peso).map(([m]) => m))); const dona = parte[f[0]];
    return f.every((v) => parte[v] === dona) ? { i, f, dona, conta, n: unitario(normalDaFace(V, f)), caixa: [0, 1, 2].map((e) => [Math.min(...f.map((v) => V[v][e])), Math.max(...f.map((v) => V[v][e]))]) } : null;
  }).filter(Boolean);
  let menor = null;
  V.forEach((p, v) => {
    for (const q of faces) {
      const a = parte[v]; if (q.dona === a || (meu && a !== meu && q.dona !== meu) || q.conta.has(a) || (doVertice[v].get(q.dona) ?? 0) > peso) continue;
      const teto = menor ? menor.mm : ALCANCE_DO_VAO;
      if (q.caixa.some(([min, max], e) => p[e] < min - teto || p[e] > max + teto)) continue;
      const r = pontoNoTriangulo(p, V[q.f[0]], V[q.f[1]], V[q.f[2]]); if (r.d >= teto) continue;
      const para = unitario(menos(r.ponto, p)); if (r.d > 1e-6 && !(escalar(N[v], para) > 0.5 && escalar(q.n, para) < -0.5)) continue;
      menor = { mm: r.d, ponto: p, noOutro: r.ponto, face: q.i, de: a, para: q.dona };
    }
  });
  return menor;
}
