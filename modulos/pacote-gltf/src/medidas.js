/* medidas.js — o espaço que o objeto ocupa em cada clipe: a malha de um nível posta nas poses dos clipes, com a conta do glTF (pele e nó).
   Os eixos são os do arquivo, a partir da origem do objeto: +Y para cima, +Z à frente e +X à esquerda de quem olha à frente.
   A amostra vai de PASSO em PASSO e inclui o instante de cada chave. Entre duas amostras um ponto pode ir além das duas, e o erro é no
   máximo metade do que ele anda de uma à outra; o número sai arredondado ao milímetro. */
import { ordemDeTexto } from './base.js';
import { lerAcessor, valorDe } from './documento.js';

/** O maior intervalo entre duas amostras, em segundos. */
export const PASSO = 1 / 120;

const numerosDe = (doc, i) => { const a = lerAcessor(doc, i); return { n: a.n, v: Array.from({ length: a.dados.length }, (_, k) => valorDe(a, k)) }; };

/* matriz afim em linhas: 12 números */
function local(no, pose) {
  const m = no.matrix;
  if (m && !pose) return [m[0], m[4], m[8], m[12], m[1], m[5], m[9], m[13], m[2], m[6], m[10], m[14]];
  const [tx, ty, tz] = pose?.translation ?? no.translation ?? [0, 0, 0];
  const [x, y, z, w] = pose?.rotation ?? no.rotation ?? [0, 0, 0, 1];
  const [sx, sy, sz] = pose?.scale ?? no.scale ?? [1, 1, 1];
  return [
    (1 - 2 * (y * y + z * z)) * sx, 2 * (x * y - z * w) * sy, 2 * (x * z + y * w) * sz, tx,
    2 * (x * y + z * w) * sx, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z - x * w) * sz, ty,
    2 * (x * z - y * w) * sx, 2 * (y * z + x * w) * sy, (1 - 2 * (x * x + y * y)) * sz, tz,
  ];
}
function vezes(a, b) {
  const r = new Array(12);
  for (let l = 0; l < 12; l += 4) for (let c = 0; c < 4; c += 1) r[l + c] = a[l] * b[c] + a[l + 1] * b[4 + c] + a[l + 2] * b[8 + c] + (c === 3 ? a[l + 3] : 0);
  return r;
}
const ponto = (m, x, y, z) => [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]];

function esfericamente(a, b, f) {
  let cos = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  const s = cos < 0 ? -1 : 1;
  cos *= s;
  let de = 1 - f, ate = f * s;
  if (cos < 0.9995) { const t = Math.acos(cos), seno = Math.sin(t); de = Math.sin((1 - f) * t) / seno; ate = (s * Math.sin(f * t)) / seno; }
  return unitario(a.map((x, i) => de * x + ate * b[i]));
}
const unitario = (q) => { const c = Math.hypot(...q); return q.map((x) => x / c); };

/* o valor de um canal no instante t, com as três interpolações do glTF */
function amostrar({ tempos, valores, n, modo, giro }, t) {
  const cubica = modo === 'CUBICSPLINE';
  const chave = (k, parte = 1) => valores.slice((cubica ? 3 * k + parte : k) * n, (cubica ? 3 * k + parte + 1 : k + 1) * n);
  const fim = tempos.length - 1;
  if (t <= tempos[0]) return chave(0);
  if (t >= tempos[fim]) return chave(fim);
  let k = 0;
  while (tempos[k + 1] <= t) k += 1;
  if (modo === 'STEP') return chave(k);
  const d = tempos[k + 1] - tempos[k], f = (t - tempos[k]) / d;
  const a = chave(k), b = chave(k + 1);
  if (!cubica) return giro ? esfericamente(a, b, f) : a.map((x, i) => x + (b[i] - x) * f);
  const sai = chave(k, 2), entra = chave(k + 1, 0), f2 = f * f, f3 = f2 * f;
  const r = a.map((x, i) => (2 * f3 - 3 * f2 + 1) * x + d * (f3 - 2 * f2 + f) * sai[i] + (-2 * f3 + 3 * f2) * b[i] + d * (f3 - f2) * entra[i]);
  return giro ? unitario(r) : r;
}

/* cada ponto da malha, preso ao nó ou às juntas com peso, já no espaço de quem o leva */
function pontosDe(doc) {
  const { json } = doc, pontos = [];
  json.nodes.forEach((no, i) => {
    if (no.mesh === undefined) return;
    const pele = no.skin === undefined ? null : json.skins[no.skin];
    const inversas = pele && pele.inverseBindMatrices !== undefined ? numerosDe(doc, pele.inverseBindMatrices).v : null;
    const deLigar = (j) => { const m = inversas?.slice(16 * j, 16 * j + 16); return m ? [m[0], m[4], m[8], m[12], m[1], m[5], m[9], m[13], m[2], m[6], m[10], m[14]] : null; };
    for (const p of json.meshes[no.mesh].primitives) {
      const posicao = numerosDe(doc, p.attributes.POSITION).v;
      const conjuntos = pele ? Object.keys(p.attributes).filter((k) => /^JOINTS_\d+$/.test(k)).map((k) => [numerosDe(doc, p.attributes[k]).v, numerosDe(doc, p.attributes[`WEIGHTS_${k.slice(7)}`]).v]) : [];
      for (let v = 0; v < posicao.length / 3; v += 1) {
        const xyz = [posicao[3 * v], posicao[3 * v + 1], posicao[3 * v + 2]];
        if (!pele) { pontos.push([[i, 1, ...xyz]]); continue; }
        const presas = [];
        for (const [juntas, pesos] of conjuntos) for (let c = 0; c < 4; c += 1) {
          const peso = pesos[4 * v + c];
          if (!peso) continue;
          const j = juntas[4 * v + c], m = deLigar(j);
          presas.push([pele.joints[j], peso, ...(m ? ponto(m, ...xyz) : xyz)]);
        }
        if (presas.length) pontos.push(presas);
      }
    }
  });
  return pontos;
}

const milimetro = (x) => Math.round(x * 1000) / 1000 + 0;

/**
 * @param {{json, bin}} nivel o .glb do nível, aberto
 * @param {{json, bin}} clipes o .glb de clipes da classe, aberto; os canais vão aos nós do nível pelo nome
 * @param {{passo?: number}} [opcoes]
 * @returns {Map<string, {largura, ladoMaior, esquerda, direita, altura, frente, atras}>} metros, no clipe inteiro
 */
export function medirClipes(nivel, clipes, { passo = PASSO } = {}) {
  const { json } = nivel, pontos = pontosDe(nivel);
  const porNome = new Map(json.nodes.map((n, i) => [n.name, i]));
  const pai = new Map();
  json.nodes.forEach((n, i) => (n.children ?? []).forEach((c) => pai.set(c, i)));
  return new Map((clipes.json.animations ?? []).map((a) => {
    const canais = a.channels.map((c) => {
      const s = a.samplers[c.sampler], tempos = numerosDe(clipes, s.input).v, { v: valores } = numerosDe(clipes, s.output);
      return { no: porNome.get(clipes.json.nodes[c.target.node].name), caminho: c.target.path, tempos, valores, modo: s.interpolation ?? 'LINEAR', giro: c.target.path === 'rotation', n: c.target.path === 'rotation' ? 4 : 3 };
    }).filter((c) => c.no !== undefined);
    const fim = Math.max(0, ...canais.map((c) => c.tempos[c.tempos.length - 1]));
    const partes = Math.max(1, Math.ceil(fim / passo - 1e-9));
    const instantes = [...new Set([...Array.from({ length: partes + 1 }, (_, k) => (fim * k) / partes), ...canais.flatMap((c) => c.tempos)])].sort((x, y) => x - y);
    /* x máximo, -x máximo, y máximo, z máximo, -z máximo */
    const limite = [-Infinity, -Infinity, -Infinity, -Infinity, -Infinity];
    for (const t of instantes) {
      const poses = new Map();
      for (const c of canais) poses.set(c.no, { ...poses.get(c.no), [c.caminho]: amostrar(c, t) });
      const globais = new Array(json.nodes.length);
      const global = (i) => globais[i] ??= pai.has(i) ? vezes(global(pai.get(i)), local(json.nodes[i], poses.get(i))) : local(json.nodes[i], poses.get(i));
      for (const presas of pontos) {
        let x = 0, y = 0, z = 0;
        for (const [no, peso, px, py, pz] of presas) {
          const m = global(no);
          x += peso * (m[0] * px + m[1] * py + m[2] * pz + m[3]);
          y += peso * (m[4] * px + m[5] * py + m[6] * pz + m[7]);
          z += peso * (m[8] * px + m[9] * py + m[10] * pz + m[11]);
        }
        if (x > limite[0]) limite[0] = x;
        if (-x > limite[1]) limite[1] = -x;
        if (y > limite[2]) limite[2] = y;
        if (z > limite[3]) limite[3] = z;
        if (-z > limite[4]) limite[4] = -z;
      }
    }
    const [mais, menos, altura, frente, atras] = limite;
    return [a.name, { largura: milimetro(mais + menos), ladoMaior: milimetro(Math.max(mais, menos)), esquerda: milimetro(mais), direita: milimetro(menos), altura: milimetro(altura), frente: milimetro(frente), atras: milimetro(atras) }];
  }).sort((x, y) => ordemDeTexto(x[0], y[0])));
}
