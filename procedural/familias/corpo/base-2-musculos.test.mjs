/* Os ossos de músculo da base 2 não mexem no repouso, saem no .glb com a mesma posição de ponto da conta interna, e movem a pele na dobra.
 * ---
 * defeito: músculo que não translada, trilha de músculo que não vai para o .glb ou sai diferente da conta, lado direito que não espelha o esquerdo, repouso mexido, osso acima do teto, osso de músculo sem ponto
 * escopo: [procedural/familias/corpo/base-2/, procedural/familias/corpo/musculos.js, tools/corpo/base-2.mjs, tools/corpo/base-2-musculos.mjs, tools/corpo/biblioteca.mjs]
 * camada: lento
 * teto: 40
 * origem: plano de corpo por nível, fatia 10, músculos auxiliares, 2026-12-29
 * prova: procedural/familias/corpo/base-2-musculos.test.mjs, casos "acusa o .glb sem a trilha do músculo", "acusa o lado sem espelho" e "acusa o músculo sem translação"
 * --- */
import { describe, expect, it } from 'vitest';
import { lerBase2 } from '../../../tools/corpo/base-2.mjs';
import { clipesDoCorpo, exportarBase2 } from '../../../tools/corpo/biblioteca.mjs';
import { exportarGltf } from '../../../modulos/exportador-gltf/src/index.js';
import { deformar, lerClipeDoCorpo, posturaDosGiros, prepararEsqueleto } from './medidas.js';
import { moverMusculo } from './musculos.js';

const TETO = { alto: 60, medio: 40 };
const CLIPES = ['golpe-a', 'correr-b', 'queda-a'];
const distancia = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/* lê o .glb só pelo que está nele: nós, pele, pesos e animação */
function lerGlb(bytes) {
  const b = Buffer.from(bytes), tamanho = b.readUInt32LE(12), g = JSON.parse(b.toString('utf8', 20, 20 + tamanho)), bin = b.subarray(28 + tamanho);
  const LARGURA = { SCALAR: 1, VEC3: 3, VEC4: 4, MAT4: 16 }, TIPO = { 5121: [1, 'readUInt8', 255], 5123: [2, 'readUInt16LE', 65535], 5125: [4, 'readUInt32LE', 1], 5126: [4, 'readFloatLE', 1] };
  const ler = (i) => {
    const a = g.accessors[i], v = g.bufferViews[a.bufferView], [n, f, max] = TIPO[a.componentType], l = LARGURA[a.type], passo = v.byteStride ?? n * l;
    return Array.from({ length: a.count }, (_, k) => Array.from({ length: l }, (_, c) => bin[f]((v.byteOffset ?? 0) + (a.byteOffset ?? 0) + k * passo + c * n) / (a.normalized ? max : 1)));
  };
  return { g, ler };
}
const vezes = (a, b) => { const r = new Array(16); for (let c = 0; c < 4; c += 1) for (let l = 0; l < 4; l += 1) r[4 * c + l] = a[l] * b[4 * c] + a[4 + l] * b[4 * c + 1] + a[8 + l] * b[4 * c + 2] + a[12 + l] * b[4 * c + 3]; return r; };
function local([x, y, z] = [0, 0, 0], [a, b, c, d] = [0, 0, 0, 1]) {
  return [1 - 2 * (b * b + c * c), 2 * (a * b + c * d), 2 * (a * c - b * d), 0, 2 * (a * b - c * d), 1 - 2 * (a * a + c * c), 2 * (b * c + a * d), 0, 2 * (a * c + b * d), 2 * (b * c - a * d), 1 - 2 * (a * a + b * b), 0, x, y, z, 1];
}
/* os pontos do .glb, em mm, no instante `t` da animação `nome` */
function posados({ g, ler }, nome, t) {
  const anim = g.animations.find((a) => a.name === nome), mudou = new Map();
  for (const { sampler, target } of anim.channels) {
    const s = anim.samplers[sampler], T = ler(s.input).map((x) => x[0]), V = ler(s.output); let i = 0; while (i < T.length - 2 && t >= T[i + 1]) i += 1;
    const u = T.length > 1 ? Math.max(0, Math.min(1, (t - T[i]) / (T[i + 1] - T[i]))) : 0, a = V[i], c = V[i + 1] ?? V[i]; const sinal = a.length === 4 && a.reduce((q, x, k) => q + x * c[k], 0) < 0 ? -1 : 1;
    let v = a.map((x, k) => x + u * (sinal * c[k] - x)); if (v.length === 4) { const n = Math.hypot(...v); v = v.map((x) => x / n); }
    const no = mudou.get(target.node) ?? {}; no[target.path] = v; mudou.set(target.node, no);
  }
  const globais = new Array(g.nodes.length);
  const andar = (i, pai) => { const n = g.nodes[i], m = mudou.get(i) ?? {}; const L = n.matrix ?? local(m.translation ?? n.translation, m.rotation ?? n.rotation); globais[i] = pai ? vezes(pai, L) : L; for (const f of n.children ?? []) andar(f, globais[i]); };
  for (const r of g.scenes[g.scene ?? 0].nodes) andar(r);
  const pele = g.skins[0], inversas = ler(pele.inverseBindMatrices), M = pele.joints.map((j, k) => vezes(globais[j], inversas[k])), saida = [];
  for (const malha of g.meshes) for (const p of malha.primitives) {
    const P = ler(p.attributes.POSITION), J = ler(p.attributes.JOINTS_0), W = ler(p.attributes.WEIGHTS_0);
    P.forEach((q, v) => { const s = [0, 0, 0]; J[v].forEach((j, k) => { if (!W[v][k]) return; const m = M[j]; for (let e = 0; e < 3; e += 1) s[e] += W[v][k] * (m[e] * q[0] + m[4 + e] * q[1] + m[8 + e] * q[2] + m[12 + e]); }); saida.push({ repouso: q.map((x) => x * 1000), posado: s.map((x) => x * 1000) }); });
  }
  return saida;
}
/* a maior distância entre o ponto lido do .glb e o mesmo ponto na conta interna */
function diferenca(glb, corpo) {
  const { esqueleto, malha } = corpo, prep = prepararEsqueleto(esqueleto), chave = (p) => p.map((x) => Math.round(x)).join(), onde = new Map();
  malha.vertices.forEach((p, v) => { const k = chave(p); if (!onde.has(k)) onde.set(k, []); onde.get(k).push(v); });
  let pior = 0;
  for (const id of CLIPES) {
    const clipe = clipesDoCorpo().find((r) => r.clipe.id === id).clipe, leitor = lerClipeDoCorpo(prep, clipe), tempos = clipe.canais[0].tempos;
    for (const t of [tempos[Math.floor(tempos.length / 3)], tempos[Math.floor(tempos.length / 2)]]) {
      const V = deformar(malha, prep, leitor.postura(t));
      for (const { repouso, posado } of posados(glb, id, Math.fround(t))) {
        const perto = [-1, 0, 1].flatMap((a) => [-1, 0, 1].flatMap((b) => [-1, 0, 1].flatMap((c) => onde.get(chave([repouso[0] + a, repouso[1] + b, repouso[2] + c])) ?? []))).filter((v) => distancia(malha.vertices[v], repouso) < 0.01);
        pior = Math.max(pior, Math.min(...perto.map((v) => distancia(V[v], posado))));
      }
    }
  }
  return pior;
}
const resolvidas = () => CLIPES.map((id) => clipesDoCorpo().find((r) => r.clipe.id === id));

describe('os músculos da base 2', () => {
  it.each(['alto', 'medio'])('%s: repouso igual, dentro do teto, e todo músculo com ponto', (versao) => {
    const com = lerBase2(`base2-${versao}-musculos`), sem = lerBase2(`base2-${versao}`), prep = prepararEsqueleto(com.esqueleto), V = deformar(com.malha, prep, posturaDosGiros(prep, {}));
    expect(com.malha.vertices).toEqual(sem.malha.vertices);
    expect(Math.max(...V.map((p, v) => distancia(p, sem.malha.vertices[v])))).toBeLessThan(1e-6);
    expect(com.esqueleto.ossos.length).toBeLessThanOrEqual(TETO[versao]);
    expect(Math.max(...com.malha.pesos.map((w) => w.size))).toBeLessThanOrEqual(4);
    for (const o of com.esqueleto.ossos.filter((q) => q.musculo)) expect(com.malha.pesos.some((w) => w.has(o.nome)), o.nome).toBe(true);
  });

  it('o .glb lido de volta dá os pontos da conta interna', () => {
    const corpo = lerBase2('base2-medio-musculos');
    expect(diferenca(lerGlb(exportarBase2('base2-medio-musculos', resolvidas()).bytes), corpo)).toBeLessThan(0.05);
  });

  it('acusa o .glb sem a trilha do músculo', () => {
    const corpo = lerBase2('base2-medio-musculos'), { esqueleto, malha } = corpo;
    const neutro = { V: new Map(malha.vertices.map((p, i) => [i, p.map((x) => x / 1000)])), F: new Map(malha.faces.map((vs, i) => [i, { vs, parte: 'corpo', material: 'pele', liso: true }])), pesos: new Map(malha.pesos.map((w, i) => [i, w])) };
    const { bytes } = exportarGltf({ nome: 'sem', neutro, materiais: { pele: { cor: '#888888', aspereza: 0.9, metalicidade: 0 } }, esqueleto, ossosPorVertice: 4, clipes: resolvidas().map((r) => r.clipe) });
    expect(diferenca(lerGlb(bytes), corpo)).toBeGreaterThan(5);
  });

  const par = () => { const { ossos } = lerBase2('base2-alto-musculos').esqueleto; return ['E', 'D'].map((l) => ossos.find((o) => o.nome === `deltoide.${l}`).musculo); };
  const Q = [0.2, 0.3, 0.6, Math.sqrt(1 - 0.49)], M = [Q[0], -Q[1], -Q[2], Q[3]];
  const assimetria = (e, d) => { const a = moverMusculo(e, [Q]), b = moverMusculo(d, [M]); return distancia(a.t, [-b.t[0], b.t[1], b.t[2]]) * 1000; };

  it('o lado direito espelha o esquerdo', () => expect(assimetria(...par())).toBeLessThan(1e-6));
  it('acusa o lado sem espelho', () => { const [e, d] = par(); expect(assimetria(e, { ...d, espelho: false })).toBeGreaterThan(1); });

  /* quanto a translação das trilhas move a pele no joelho dobrado: o mesmo corpo, na mesma postura, com os ossos de músculo sem transladar */
  function transladado(corpo) {
    const prep = prepararEsqueleto(corpo.esqueleto), postura = posturaDosGiros(prep, { 'canela.E': { flexao: 90 } });
    const semTranslacao = { ...postura, translacoes: postura.translacoes.map((t, i) => (prep.esqueleto.ossos[i].musculo ? [0, 0, 0] : t)) };
    const V = deformar(corpo.malha, prep, postura), parado = deformar(corpo.malha, prep, semTranslacao);
    return Math.max(...V.map((p, v) => distancia(p, parado[v])));
  }
  it('o joelho dobrado move a rótula', () => expect(transladado(lerBase2('base2-alto-musculos'))).toBeGreaterThan(5));
  it('acusa o músculo sem translação', () => {
    const corpo = lerBase2('base2-alto-musculos'); for (const o of corpo.esqueleto.ossos) if (o.musculo) o.musculo.t = o.musculo.t.map((l) => l.map(() => 0));
    expect(transladado(corpo)).toBeLessThan(0.01);
  });
});
