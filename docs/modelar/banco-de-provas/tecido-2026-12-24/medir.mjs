/* medir.mjs — mede os panos de um .glb já pronto: separa a malha em corpos soltos (vértices soldados pela posição), dá triângulos, caixa e
   fechamento de cada um, e a distância com sinal de um corpo a outro (negativa: dentro), por pontos nas arestas e no miolo das faces.
   Uso: node medir.mjs <arquivo.glb>                       lista os corpos
        node medir.mjs <arquivo.glb> --pano=<n> --apoio=<n> mede o pano contra o apoio
        node medir.mjs --controle                          mede uma forma certa e duas erradas */
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { lerGlb } from '../../../../modulos/exportador-gltf/src/index.js';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mistura = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);

export function triangulosDoGlb(bytes) {
  const { json, bin } = lerGlb(bytes);
  const ler = (i) => {
    const a = json.accessors[i], v = json.bufferViews[a.bufferView], n = { SCALAR: 1, VEC3: 3 }[a.type];
    const dv = new DataView(bin.buffer, bin.byteOffset + (v.byteOffset ?? 0) + (a.byteOffset ?? 0));
    const t = { 5126: ['getFloat32', 4], 5125: ['getUint32', 4], 5123: ['getUint16', 2] }[a.componentType];
    if (v.byteStride && v.byteStride !== t[1] * n) throw new Error('acessor intercalado não é lido por esta medida');
    return Array.from({ length: a.count }, (_, r) => Array.from({ length: n }, (_, c) => dv[t[0]]((r * n + c) * t[1], true)));
  };
  const saida = [];
  const no = (i, base) => {
    const x = json.nodes[i];
    if (x.matrix || x.rotation || x.scale) throw new Error(`o nó ${x.name} tem giro, escala ou matriz, que esta medida não lê`);
    const t = (x.translation ?? [0, 0, 0]).map((c, k) => c + base[k]);
    if (x.mesh !== undefined) for (const p of json.meshes[x.mesh].primitives) {
      const V = ler(p.attributes.POSITION).map((q) => q.map((c, k) => c + t[k])), I = ler(p.indices).flat();
      const m = json.materials[p.material];
      for (let k = 0; k < I.length; k += 3) saida.push({ p: [V[I[k]], V[I[k + 1]], V[I[k + 2]]], parte: x.name, material: m.name, cor: m.pbrMetallicRoughness?.baseColorFactor ?? [1, 1, 1, 1] });
    }
    for (const f of x.children ?? []) no(f, t);
  };
  for (const r of json.scenes[0].nodes) no(r, [0, 0, 0]);
  return saida;
}

const chave = (p) => p.map((c) => Math.round(c * 1e5)).join(',');

/* os corpos: triângulos da mesma parte ligados por vértice de mesma posição (0,01 mm) */
export function corpos(tris) {
  const pai = new Map(), raiz = (a) => { while (pai.get(a) !== a) a = pai.get(a); return a; };
  const id = (t, p) => { const k = `${t.parte}|${chave(p)}`; if (!pai.has(k)) pai.set(k, k); return k; };
  for (const t of tris) { const [a, b, c] = t.p.map((p) => raiz(id(t, p))); pai.set(b, a); pai.set(raiz(c), raiz(a)); }
  const grupos = new Map();
  for (const t of tris) { const r = raiz(id(t, t.p[0])); if (!grupos.has(r)) grupos.set(r, []); grupos.get(r).push(t); }
  return [...grupos.values()];
}

export function fechado(T) {
  const m = new Map();
  for (const t of T) for (let i = 0; i < 3; i++) { const a = chave(t.p[i]), b = chave(t.p[(i + 1) % 3]); m.set(`${a}|${b}`, (m.get(`${a}|${b}`) ?? 0) + 1); }
  return [...m].every(([k, n]) => m.get(k.split('|').reverse().join('|')) === n);
}

function distancia(p, [a, b, c]) {
  const ab = sub(b, a), ac = sub(c, a), n = cruz(ab, ac), nn = dot(n, n);
  if (nn > 0) {
    const ap = sub(p, a), v = dot(cruz(ap, ac), n) / nn, w = dot(cruz(ab, ap), n) / nn;
    if (v >= 0 && w >= 0 && v + w <= 1) return Math.abs(dot(ap, n)) / Math.sqrt(nn);
  }
  return Math.min(...[[a, b], [b, c], [c, a]].map(([s, f]) => { const d = sub(f, s), t = Math.max(0, Math.min(1, dot(sub(p, s), d) / (dot(d, d) || 1))), q = sub(p, mistura(s, f, t)); return Math.sqrt(dot(q, q)); }));
}

/* dentro: soma dos ângulos sólidos do corpo fechado visto do ponto, 4π dentro e 0 fora */
function dentro(p, T) {
  let s = 0;
  for (const { p: t } of T) { const [a, b, c] = t.map((q) => sub(q, p)), [x, y, z] = [a, b, c].map((q) => Math.sqrt(dot(q, q))); s += 2 * Math.atan2(dot(a, cruz(b, c)), x * y * z + dot(a, b) * z + dot(b, c) * x + dot(c, a) * y); }
  return Math.abs(s) > 2 * Math.PI;
}

/* a malha do pano em pontos: cada triângulo repartido em N² (vértices, arestas e miolo) */
export function medirContra(pano, apoio, N = 8) {
  if (!fechado(apoio)) throw new Error('o apoio não é fechado: não há dentro nem fora');
  const vistos = new Map();
  pano.forEach(({ p: [a, b, c] }) => { for (let i = 0; i <= N; i++) for (let j = 0; i + j <= N; j++) { const q = a.map((v, k) => v + (b[k] - v) * i / N + (c[k] - v) * j / N); vistos.set(chave(q), { q, vertice: (i === 0 || i === N) && (j === 0 || j === N) }); } });
  let fundo = 0, noVertice = 0, perto = Infinity, n = 0;
  for (const { q, vertice } of vistos.values()) {
    const d = Math.min(...apoio.map((t) => distancia(q, t.p)));
    if (dentro(q, apoio)) { n++; fundo = Math.max(fundo, d); if (vertice) noVertice = Math.max(noVertice, d); } else perto = Math.min(perto, d);
  }
  return { pontos: vistos.size, dentro: n, fundoMm: +(1000 * fundo).toFixed(1), fundoNosVerticesMm: +(1000 * noVertice).toFixed(1), folgaMinimaMm: Number.isFinite(perto) ? +(1000 * perto).toFixed(1) : null };
}

export function caixaDeProva([x0, y0, z0], [x1, y1, z1]) {
  const v = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
  return [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [0, 4, 7, 3]].flatMap(([a, b, c, d]) => [[a, b, c], [a, c, d]]).map((f) => ({ p: f.map((i) => v[i]), parte: 'caixa' }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const opcao = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split('=')[1];
  if (process.argv.includes('--controle')) {
    const apoio = caixaDeProva([0, 0, 0], [1, 1, 1]);
    const casos = {
      'certa: 5 mm acima da caixa': caixaDeProva([0.2, 1.005, 0.2], [0.8, 1.015, 0.8]),
      'errada: 20 mm para dentro': caixaDeProva([0.2, 0.98, 0.2], [0.8, 1.1, 0.8]),
      'errada só na aresta: a quina corta a face e nenhum vértice entra': [{ p: [[1.1, 0.8, 0.5], [0.8, 1.1, 0.4], [0.8, 1.1, 0.6]] }],
    };
    for (const [nome, pano] of Object.entries(casos)) console.log(nome, JSON.stringify(medirContra(pano, apoio)));
  } else {
    const C = corpos(triangulosDoGlb(readFileSync(process.argv[2])));
    if (opcao('pano')) console.log(JSON.stringify(medirContra(C[+opcao('pano')], C[+opcao('apoio')])));
    else C.forEach((T, i) => {
      const P = T.flatMap((t) => t.p), lim = [0, 1, 2].map((k) => [Math.min(...P.map((p) => p[k])), Math.max(...P.map((p) => p[k]))].map((c) => Math.round(1000 * c)).join('..'));
      console.log(`${i} ${T[0].parte} [${[...new Set(T.map((t) => t.material))].join(', ')}] ${T.length} tri, ${fechado(T) ? 'fechado' : 'ABERTO'}, x ${lim[0]} y ${lim[1]} z ${lim[2]}`);
    });
  }
}
