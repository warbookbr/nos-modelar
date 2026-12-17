/* caixas.mjs — GLBs mínimos de caixas para a prancha de revisão: uma caixa opaca e uma com material translúcido (alphaMode BLEND),
   escritos em bytes sem exportador, para a prova da prancha não depender de peça do acervo. */
const FACES = [[0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [3, 2, 6, 7], [4, 5, 1, 0]];

/** Os bytes de um GLB com uma caixa por item de `caixas`: { min:[x,y,z], max:[x,y,z], cor:[r,g,b,a] } (cor linear, a < 1 é BLEND). */
export function glbDeCaixas(caixas) {
  const pos = []; const idx = []; const nos = []; const malhas = []; const mats = []; const acessos = []; const vistas = [];
  let off = 0; const blocos = [];
  caixas.forEach(({ min, max, cor }, k) => {
    const v = []; for (let i = 0; i < 8; i += 1) { const x = [0, 1, 1, 0, 0, 1, 1, 0][i], y = [0, 0, 1, 1, 0, 0, 1, 1][i], z = [1, 1, 1, 1, 0, 0, 0, 0][i]; v.push([x ? max[0] : min[0], y ? max[1] : min[1], z ? max[2] : min[2]]); }
    const p = new Float32Array(24 * 3); const t = new Uint16Array(36);
    FACES.forEach((f, i) => { f.forEach((c, j) => p.set(v[c], (i * 4 + j) * 3)); t.set([0, 1, 2, 0, 2, 3].map((q) => i * 4 + q), i * 6); });
    for (const [arr, alvo] of [[p, 34962], [t, 34963]]) { vistas.push({ buffer: 0, byteOffset: off, byteLength: arr.byteLength, target: alvo }); blocos.push(Buffer.from(arr.buffer)); off += arr.byteLength; const pad = (4 - (off % 4)) % 4; if (pad) { blocos.push(Buffer.alloc(pad)); off += pad; } }
    acessos.push({ bufferView: k * 2, componentType: 5126, count: 24, type: 'VEC3', min, max }, { bufferView: k * 2 + 1, componentType: 5123, count: 36, type: 'SCALAR' });
    mats.push({ pbrMetallicRoughness: { baseColorFactor: cor, metallicFactor: 0, roughnessFactor: 0.6 }, ...(cor[3] < 1 ? { alphaMode: 'BLEND' } : {}) });
    malhas.push({ primitives: [{ attributes: { POSITION: k * 2 }, indices: k * 2 + 1, material: k }] });
    nos.push({ mesh: k, name: `caixa-${k}` });
  });
  const bin = Buffer.concat(blocos);
  const json = { asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: nos.map((_, i) => i) }], nodes: nos, meshes: malhas, materials: mats, accessors: acessos, bufferViews: vistas, buffers: [{ byteLength: bin.length }] };
  let j = Buffer.from(JSON.stringify(json)); j = Buffer.concat([j, Buffer.alloc((4 - (j.length % 4)) % 4, 0x20)]);
  const cab = Buffer.alloc(12); cab.writeUInt32LE(0x46546c67, 0); cab.writeUInt32LE(2, 4); cab.writeUInt32LE(12 + 8 + j.length + 8 + bin.length, 8);
  const cj = Buffer.alloc(8); cj.writeUInt32LE(j.length, 0); cj.writeUInt32LE(0x4e4f534a, 4);
  const cb = Buffer.alloc(8); cb.writeUInt32LE(bin.length, 0); cb.writeUInt32LE(0x004e4942, 4);
  return Buffer.concat([cab, cj, j, cb, bin]);
}

/** As duas peças da prova: uma caixa de 1 m opaca e uma de 0,5 m com uma tampa translúcida por cima. */
export const PECAS = Object.freeze({
  'caixa-grande.glb': [{ min: [-0.5, 0, -0.5], max: [0.5, 1, 0.5], cor: [0.6, 0.3, 0.15, 1] }],
  'caixa-com-tampa.glb': [{ min: [-0.25, 0, -0.25], max: [0.25, 0.4, 0.25], cor: [0.2, 0.35, 0.6, 1] }, { min: [-0.3, 0.4, -0.3], max: [0.3, 0.5, 0.3], cor: [0.8, 0.9, 1, 0.4] }],
});
