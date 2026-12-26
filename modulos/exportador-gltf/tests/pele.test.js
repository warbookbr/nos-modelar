/* pele.test.js — ossos, pele e clipes no .glb. A conferência lê o ARQUIVO (nós, JOINTS_0, WEIGHTS_0, matrizes inversas e
   animações, com interpolação própria daqui) e compara com a conta do núcleo, em instantes que não são chaves.
---
defeito: o .glb leva osso, peso ou movimento diferente do que o núcleo calculou, ou grava clipe que o glTF recusa
escopo: [modulos/exportador-gltf/]
camada: rapido
teto: 12
origem: 2026-12-26, plano de corpo com ossos e movimento
prova: a leitura própria do arquivo contra a conta do núcleo, com defeito plantado acima de 100 mm
--- */
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import validator from 'gltf-validator';
import { exportarGltf, lerGlb } from '../src/index.js';
import { adensarRotacao, hashDoClipe, temposSobem } from '../src/pele.js';
import { deformarNoInstante } from '../../../procedural/nucleo/animacao.js';
import { ESQUELETO, clipesSinteticos, corpoSintetico } from './corpo-sintetico.js';

const exportar = (nivel = 1500, extra = {}) => {
  const neutro = corpoSintetico(nivel);
  return { neutro, r: exportarGltf({ nome: 'corpo', neutro, esqueleto: neutro.esqueleto, clipes: clipesSinteticos(), ...extra }) };
};

const TIPOS = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const LARGURA = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
function ler({ json, bin }, i) {
  const a = json.accessors[i];
  const v = json.bufferViews[a.bufferView];
  const T = TIPOS[a.componentType];
  const n = LARGURA[a.type];
  const dados = new T(bin.buffer.slice(bin.byteOffset + v.byteOffset, bin.byteOffset + v.byteOffset + a.count * n * T.BYTES_PER_ELEMENT));
  return Array.from({ length: a.count }, (_, k) => [...dados.subarray(k * n, (k + 1) * n)]);
}

/* leitor mínimo de glTF, independente do núcleo: interpola, compõe a árvore e aplica a pele */
const mul = (a, b) => { const o = []; for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = [0, 1, 2, 3].reduce((s, k) => s + a[k * 4 + r] * b[c * 4 + k], 0); return o; };
const trs = ([tx, ty, tz], [x, y, z, w]) => [
  1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 0,
  2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 0,
  2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y), 0,
  tx, ty, tz, 1];
function misturar(a, b, u, quaternion) {
  if (!quaternion) return a.map((v, k) => v + (b[k] - v) * u);
  let cos = a.reduce((s, v, k) => s + v * b[k], 0);
  const sinal = cos < 0 ? -1 : 1;
  cos = Math.min(1, cos * sinal);
  const ang = Math.acos(cos);
  const [ka, kb] = ang < 1e-4 ? [1 - u, u] : [Math.sin((1 - u) * ang) / Math.sin(ang), Math.sin(u * ang) / Math.sin(ang)];
  const q = a.map((v, k) => ka * v + kb * sinal * b[k]);
  const m = Math.hypot(...q);
  return q.map((v) => v / m);
}
function globaisNoArquivo(glb, animacao, t) {
  const local = glb.json.nodes.map((n) => ({ translation: n.translation ?? [0, 0, 0], rotation: n.rotation ?? [0, 0, 0, 1] }));
  for (const c of animacao.channels) {
    const s = animacao.samplers[c.sampler];
    const tempos = ler(glb, s.input).map((v) => v[0]);
    const valores = ler(glb, s.output);
    let i = 0; while (i < tempos.length - 1 && t >= tempos[i + 1]) i++;
    const u = i === tempos.length - 1 || t <= tempos[0] ? 0 : (t - tempos[i]) / (tempos[i + 1] - tempos[i]);
    local[c.target.node][c.target.path] = s.interpolation === 'STEP' || u === 0 ? valores[i] : misturar(valores[i], valores[i + 1], u, c.target.path === 'rotation');
  }
  const pais = new Map(glb.json.nodes.flatMap((n, i) => (n.children ?? []).map((f) => [f, i])));
  const global = (i) => { const m = trs(local[i].translation, local[i].rotation); return pais.has(i) ? mul(global(pais.get(i)), m) : m; };
  return glb.json.nodes.map((_, i) => global(i));
}
const posicaoDe = (m) => [m[12], m[13], m[14]];
const distancia = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/* o maior desvio, em metro, entre o arquivo e o núcleo: ossos e vértices, no instante t */
function desvio(r, neutro, clipe, t) {
  const glb = lerGlb(r.bytes);
  const globais = globaisNoArquivo(glb, glb.json.animations.find((a) => a.name === clipe.id), t);
  const skin = glb.json.skins[0];
  const inversas = ler(glb, skin.inverseBindMatrices);
  const esperado = deformarNoInstante(neutro, clipe, t);
  let ossos = 0;
  for (const n of skin.joints) ossos = Math.max(ossos, distancia(posicaoDe(globais[n]), esperado.ossos.get(glb.json.nodes[n].name)));
  const peles = skin.joints.map((n, k) => mul(globais[n], inversas[k]));
  /* pelo repouso: cada vértice do arquivo é um vértice do neutro a menos de 1 micrômetro (o arquivo guarda em float32) */
  const vizinhos = (p) => [...neutro.V].filter(([, q]) => distancia(p, q) < 1e-6).map(([id]) => esperado.V.get(id));
  let vertices = 0;
  for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) {
    const P = ler(glb, prim.attributes.POSITION), J = ler(glb, prim.attributes.JOINTS_0), W = ler(glb, prim.attributes.WEIGHTS_0);
    P.forEach((p, i) => {
      const s = [0, 1, 2].map((e) => J[i].reduce((acc, j, k) => acc + W[i][k] * (peles[j][e] * p[0] + peles[j][4 + e] * p[1] + peles[j][8 + e] * p[2] + peles[j][12 + e]), 0));
      vertices = Math.max(vertices, Math.min(...vizinhos(p).map((q) => distancia(q, s))));
    });
  }
  return { ossos, vertices };
}

describe('exportador glTF: pele e clipes', () => {
  it.each([[1500, 1428], [5000, 4956]])('o corpo de %i sai com %i triângulos, 22 ossos numa árvore só e 0 erro no validador', async (nivel, triangulos) => {
    const { r } = exportar(nivel);
    const { issues } = await validator.validateBytes(r.bytes);
    expect(issues.messages.filter((m) => m.severity <= 1)).toEqual([]);
    expect(r.diagnostico.triangulos).toBe(triangulos);
    const { json } = r;
    expect(json.skins[0].joints).toHaveLength(22);
    const filhos = new Set(json.nodes.flatMap((n) => n.children ?? []));
    expect(json.skins[0].joints.filter((j) => !filhos.has(j))).toEqual([json.skins[0].skeleton]);
    expect(json.scenes[0].nodes).toContain(json.skins[0].skeleton);
    for (const n of json.nodes.filter((x) => x.mesh !== undefined)) {
      expect(n.skin).toBe(0);
      expect([n.matrix, n.translation, n.rotation, n.scale, filhos.has(json.nodes.indexOf(n))]).toEqual([undefined, undefined, undefined, undefined, false]);
    }
    expect(json.animations.map((a) => a.name)).toEqual(['andando', 'golpe']);
    expect(new Set(json.animations.flatMap((a) => a.samplers.map((s) => s.interpolation)))).toEqual(new Set(['LINEAR', 'STEP']));
    for (const mesh of json.meshes) for (const prim of mesh.primitives) {
      for (const w of ler(r, prim.attributes.WEIGHTS_0)) {
        expect(w.reduce((s, x) => s + x, 0)).toBeCloseTo(1, 6);
        expect(w.filter((x) => x > 0).length).toBeLessThanOrEqual(2);
      }
    }
  });

  it('o arquivo lido dá os ossos e os vértices do núcleo, entre as chaves, nos dois clipes', () => {
    const { r, neutro } = exportar();
    for (const clipe of clipesSinteticos()) {
      for (const f of [0, 0.13, 0.42, 0.77, 0.96]) {
        const d = desvio(r, neutro, clipe, f * clipe.duracao);
        expect(d.ossos).toBeLessThan(1e-5);
        expect(d.vertices).toBeLessThan(1e-5);
      }
    }
  });

  it('a conferência acusa o defeito plantado: outro giro no arquivo e um peso trocado', () => {
    const clipes = clipesSinteticos();
    const errado = structuredClone(clipes);
    errado[1].canais.find((c) => c.osso === 'braco.D').valores[1] = [0, 0, 0, 1];
    const { r, neutro } = exportar(1500, { clipes: errado });
    expect(desvio(r, neutro, clipes[1], 0.3).ossos).toBeGreaterThan(0.1);
    const outro = corpoSintetico(1500);
    for (const [id, m] of outro.pesos) if (m.has('mao.D')) outro.pesos.set(id, new Map([['raiz', 1]]));
    expect(desvio(exportar().r, outro, clipes[1], 0.3).vertices).toBeGreaterThan(0.1);
  });

  it('cada animação do .glb leva nos extras o que o arquivo ao lado diz dela', () => {
    const { r } = exportar();
    const { json } = lerGlb(r.bytes);
    expect(json.animations.map((x) => ({ id: x.name, ...x.extras.movimento }))).toEqual(r.movimentos.clipes);
    expect(json.animations[0].extras.movimento.sha256).toBe(hashDoClipe(clipesSinteticos()[0]));
  });

  it('o arquivo ao lado leva os campos de cada clipe e o sha256 dele com as chaves em ordem', () => {
    const { r } = exportar();
    const [andando, golpe] = clipesSinteticos();
    expect(r.movimentos.formato).toBe('modelar.movimentos-do-glb@1');
    expect(Object.keys(r.movimentos.clipes[0])).toEqual(['id', 'duracao', 'repete', 'velocidade', 'fase', 'contatos', 'eventos', 'comanda', 'saiDe', 'voltaA', 'deslocamento', 'sha256']);
    expect(r.movimentos.clipes[1]).toMatchObject({ id: 'golpe', repete: false, deslocamento: golpe.deslocamento, comanda: golpe.comanda });
    const invertido = Object.fromEntries(Object.entries(andando).reverse());
    expect(hashDoClipe(invertido)).toBe(r.movimentos.clipes[0].sha256);
    expect(hashDoClipe({ ...andando, duracao: 1.3 })).not.toBe(r.movimentos.clipes[0].sha256);
  });

  it('o osso auxiliar sai com a trilha calculada, igual à do núcleo, e o clipe dado não muda', () => {
    const neutro = corpoSintetico(1500); const de = neutro.esqueleto.ossos.find((o) => o.nome === 'braco.D');
    const ossos = [...neutro.esqueleto.ossos, { nome: 'meio-braco.D', pai: de.pai, pivo: de.pivo, auxiliar: { de: 'braco.D', eixo: [0, -1, 0], giro: 0.5, torcao: 0.5 } }];
    neutro.esqueleto = { ...neutro.esqueleto, ossos, idx: new Map(ossos.map((o, i) => [o.nome, i])) }; for (const [id, m] of neutro.pesos) if (m.get('braco.D') === 0.5) neutro.pesos.set(id, new Map([['meio-braco.D', 1]]));
    const clipes = clipesSinteticos(); const r = exportarGltf({ neutro, esqueleto: neutro.esqueleto, clipes }); expect(clipes).toEqual(clipesSinteticos()); expect(r.movimentos.clipes[1].sha256).toBe(hashDoClipe(clipesSinteticos()[1]));
    for (const f of [0.13, 0.42, 0.77]) { const d = desvio(r, neutro, clipes[1], f * clipes[1].duracao); expect(d.ossos).toBeLessThan(1e-5); expect(d.vertices).toBeLessThan(2e-5); }
  });

  it('o teto de ossos por vértice recusa o que passa dele, e o corte para 4 avisa', () => {
    const com = (n, extra = {}) => { const neutro = corpoSintetico(1500); neutro.pesos.set(7, new Map(neutro.esqueleto.ossos.slice(0, n).map((o) => [o.nome, 1 / n]))); return exportarGltf({ neutro, esqueleto: neutro.esqueleto, ...extra }); };
    expect(com(2, { ossosPorVertice: 2 }).diagnostico.avisos).toBeUndefined(); expect(() => com(3, { ossosPorVertice: 2 })).toThrow(/vértice 7 tem peso em 3 ossos, e o teto pedido é 2/);
    expect(com(4).diagnostico.avisos).toBeUndefined(); expect(com(5).diagnostico.avisos).toEqual([expect.stringMatching(/^1 vértices têm peso em mais de 4 ossos.*vértice 7/)]);
    expect(() => com(2, { ossosPorVertice: 9 })).toThrow(/1, 2, 3 ou 4/); expect(() => exportarGltf({ neutro: corpoSintetico(1500), ossosPorVertice: 2 })).toThrow(/precisa de 'esqueleto'/);
  });

  it('duas gerações dão os mesmos bytes', () => {
    expect(Buffer.from(exportar().r.bytes).equals(Buffer.from(exportar().r.bytes))).toBe(true);
  });

  it('JOINTS_0 passa a 16 bits acima de 255 ossos, e a junta alta chega inteira', () => {
    for (const [extras, componente] of [[0, 5121], [300, 5123]]) {
      const neutro = corpoSintetico(1500);
      const ossos = [...neutro.esqueleto.ossos, ...Array.from({ length: extras }, (_, i) => ({ nome: `x${i}`, pai: 'raiz', pivo: [0, 0, 0] }))];
      const ultimo = ossos.at(-1).nome;
      for (const v of neutro.pesos.keys()) neutro.pesos.set(v, new Map([[ultimo, 1]]));
      const r = exportarGltf({ neutro, esqueleto: { ...neutro.esqueleto, ossos } });
      const i = r.json.meshes[0].primitives[0].attributes.JOINTS_0;
      expect(r.json.accessors[i].componentType).toBe(componente);
      expect(new Set(ler(r, i).map((j) => j[0]))).toEqual(new Set([ossos.length - 1]));
    }
  });

  it('recusa vértice sem peso, osso que o esqueleto não tem, clipe torto, montagem e nome repetido', () => {
    const com = (mexe, extra = {}) => () => {
      const neutro = corpoSintetico(1500);
      mexe(neutro);
      exportarGltf({ neutro, esqueleto: neutro.esqueleto, clipes: clipesSinteticos(), ...extra });
    };
    expect(com((n) => n.pesos.delete(7))).toThrow(/1 de 756 vértices.*vértice 7/);
    expect(com((n) => n.pesos.set(7, new Map([['cauda', 1]])))).toThrow(/'cauda'/);
    expect(com(() => {}, { clipes: [{ ...clipesSinteticos()[0], ritmo: 2 }] })).toThrow(/"ritmo"/);
    expect(com(() => {}, { clipes: [{ ...clipesSinteticos()[0], duracao: 5 }] })).toThrow(/duracao \(5\)/);
    expect(com(() => {}, { arvore: { pais: new Map() } })).toThrow(/pele|transformação/);
    expect(com((n) => { n.F.get(0).parte = 'cabeca'; })).toThrow(/'cabeca'/);
    expect(() => exportarGltf({ neutro: corpoSintetico(1500), clipes: clipesSinteticos() })).toThrow(/esqueleto/);
    expect(ESQUELETO.ossos).toHaveLength(22);
  });
});

describe('exportador glTF: sem esqueleto a saída é a de antes', () => {
  const cubo = (pesos) => {
    const pts = [[0, 0, 0], [0.2, 0, 0], [0.2, 0.1, 0], [0, 0.1, 0], [0, 0, 0.05], [0.2, 0, 0.05], [0.2, 0.1, 0.05], [0, 0.1, 0.05]];
    const tris = [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [3, 7, 6], [3, 6, 2], [0, 4, 7], [0, 7, 3], [1, 2, 6], [1, 6, 5]];
    return { V: new Map(pts.map((p, i) => [i, p])), F: new Map(tris.map((t, i) => [i, { id: i, vs: t, parte: 'caixa' }])), ...(pesos ? { pesos } : {}) };
  };
  /* o sha256 medido com o exportador anterior à pele */
  const ANTES = 'e9c458bb076667cfd94436a15b94d440f2504a495eabe2a366a8a4e343d0b01f';

  it('os mesmos bytes, sem aviso e sem movimentos', () => {
    const r = exportarGltf({ nome: 'cubo', neutro: cubo() });
    expect(createHash('sha256').update(r.bytes).digest('hex')).toBe(ANTES);
    expect(r.diagnostico.avisos).toBeUndefined();
    expect(r.movimentos).toBeUndefined();
  });

  it('peça com pesos sem `esqueleto` sai igual e avisa', () => {
    const r = exportarGltf({ nome: 'cubo', neutro: cubo(new Map([[0, new Map([['a', 1]])]])) });
    expect(createHash('sha256').update(r.bytes).digest('hex')).toBe(ANTES);
    expect(r.diagnostico.avisos).toEqual([expect.stringContaining('sem `esqueleto`')]);
  });
});

describe('o trecho de giro grande', () => {
  /* a mistura por componentes, que é a da Unity, contra o arco */
  const angulo = (q) => (2 * Math.atan2(q[0], q[3]) * 180) / Math.PI;
  const desvio = ({ tempos, valores }, graus) => {
    let pior = 0;
    for (let i = 1; i < tempos.length; i += 1) for (let u = 0; u <= 1; u += 0.05) {
      const q = valores[i - 1].map((x, k) => x + (valores[i][k] - x) * u);
      pior = Math.max(pior, Math.abs(angulo(q) - graus * (tempos[i - 1] + (tempos[i] - tempos[i - 1]) * u)));
    }
    return pior;
  };
  const giro = (g) => [Math.sin((g * Math.PI) / 360), 0, 0, Math.cos((g * Math.PI) / 360)];

  it('ganha chaves no mesmo arco: 120 graus desviam mais de 1 sem elas e menos de 0,01 com elas', () => {
    const cru = { tempos: [0, 1], valores: [giro(0), giro(120)] };
    expect(desvio(cru, 120)).toBeGreaterThan(1);
    const denso = adensarRotacao(cru.tempos, cru.valores);
    expect(denso.tempos.length).toBe(9);
    expect(desvio(denso, 120)).toBeLessThan(0.01);
  });

  it('o trecho pequeno e o parado ficam como estão', () => {
    const v = [giro(0), giro(10), giro(10)];
    expect(adensarRotacao([0, 0.5, 1], v)).toEqual({ tempos: [0, 0.5, 1], valores: v });
  });

  it('o trecho curto demais só se divide até onde a precisão simples permite', () => {
    const v = [giro(0), giro(170)];
    for (const tempos of [[0, 0.000003], [20, 20.000004], [100, 100.000016], [0, 0.0000004]]) {
      const denso = adensarRotacao(tempos, v);
      expect(temposSobem(denso.tempos), denso.tempos.join(' ')).toBe(true);
      expect(denso.valores.length).toBe(denso.tempos.length);
      expect([denso.tempos[0], denso.tempos.at(-1)]).toEqual(tempos);
    }
    expect(adensarRotacao([0, 1], v).tempos.length).toBe(13);
    expect(temposSobem([0, 100, 100.000001])).toBe(false);
  });
});
