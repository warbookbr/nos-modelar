// Ensaio: braço de dois ossos passa por receita -> núcleo -> adaptador -> animação -> glTF?
import { executarReceita } from '../../../../../src/autoria/executar-receita.js';
import { adaptarV3, montarAnimar, neutroCanonico } from '../../../../../procedural/nucleo/entrada.js';
import { exportarGltf } from '../../../../../modulos/exportador-gltf/src/index.js';

const fake = { tex: { texCanvas: (w, h) => ({ w, h }) } };
const ESQUELETO = { ossos: [{ nome: 'braco', pivo: [0, 0, 0] }, { nome: 'antebraco', pai: 'braco', pivo: [0, 0.3, 0] }] };
const secoes = [0, 0.15, 0.25, 0.3, 0.35, 0.45, 0.6].map((y) => ({ pos: [0, y, 0], raio: 0.05 }));
const faixa = (a, b) => ({ regiao: { min: [-1, a, -1], max: [1, b, 1] } });
const PASSOS = [
  ['loft', { secoes, lados: 12 }],
  ['parte', { nome: 'braco', sel: { regiao: { min: [-1, -1, -1], max: [1, 1, 1] } } }],
  ['pesar', { osso: 'braco', peso: 1, sel: faixa(-0.01, 0.26) }],
  ['pesar', { osso: 'braco', peso: 0.5, sel: faixa(0.29, 0.31) }],
  ['pesar', { osso: 'antebraco', peso: 0.5, sel: faixa(0.29, 0.31) }],
  ['pesar', { osso: 'antebraco', peso: 1, sel: faixa(0.34, 0.61) }],
];
const rodar = (passos) => executarReceita({ meta: { nome: 'braco' }, PASSOS: passos, ESQUELETO }).neutro;
const n = rodar(PASSOS);
console.log('1. receita: V', n.V.size, 'F', n.F.size, 'pesados', n.pesos.size, 'orfaos', n.orfaos.length, n.orfaos.slice(0, 2));
const r = adaptarV3(n, fake, {});
console.log('2. adaptador: floats/vertice multiplo de 16?', r.lotes.every((L) => L.mesh.v.length % 16 === 0), 'nOssos', r.lotes[0].nOssos, 'lotes', r.lotes.length);
const anim = montarAnimar({ dobra: { duracao: 1, trilhas: [{ parte: 'antebraco', canal: 'rotZ', chaves: [[0, 0], [1, Math.PI / 2]] }] } }, r.lotes.map(() => null), {}, r.esqueleto);
const L = r.lotes.map((l) => ({ ...l })); anim(1, L);
// pele na CPU (o repositorio nao tem shader que faca isto)
const M = L[0].ossos, v = L[0].mesh.v;
const ap = (o, p) => [0, 1, 2].map((k) => M[o * 16 + k] * p[0] + M[o * 16 + 4 + k] * p[1] + M[o * 16 + 8 + k] * p[2] + M[o * 16 + 12 + k]);
const aneis = new Map();
for (let i = 0; i < v.length; i += 16) {
  const p = v.slice(i, i + 3); const q = [0, 0, 0]; let s = 0;
  for (let k = 0; k < 4; k++) { const w = v[i + 12 + k]; s += w; if (w) ap(v[i + 8 + k], p).forEach((c, j) => { q[j] += w * c; }); }
  const out = s ? q : p; const y = p[1].toFixed(2);
  const a = aneis.get(y) ?? { c: new Map(), sem: 0 }; a.c.set(p.join(), out); if (!s) a.sem++; aneis.set(y, a);
}
for (const [y, a] of [...aneis].sort()) {
  const pts = [...a.c.values()]; const c = [0, 1, 2].map((k) => pts.reduce((s, p) => s + p[k], 0) / pts.length);
  const raio = pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
  console.log('   anel y', y, 'centro', c.map((x) => x.toFixed(3)).join(' '), 'raio min/max', Math.min(...raio).toFixed(4), Math.max(...raio).toFixed(4), a.sem ? 'SEM PESO ' + a.sem : '');
}
// 3. exportador
const glb = exportarGltf({ nome: 'braco', neutro: n, materiais: {} });
const bytes = glb.glb ?? glb.bytes ?? glb;
const json = JSON.parse(Buffer.from(bytes).toString('utf8', 20, 20 + Buffer.from(bytes).readUInt32LE(12)));
console.log('3. glTF: atributos', Object.keys(json.meshes[0].primitives[0].attributes).join(), '| skins', json.skins?.length ?? 0, '| animations', json.animations?.length ?? 0, '| nodes', json.nodes.map((x) => x.name).join());
// 4. operacoes que criam vertices depois do pesar
for (const [rot, passo] of [['espelha', ['espelha', { eixo: 'x', pos: 0.2 }]], ['arranja', ['arranja', { modo: 'linear', total: 2, passo: [0.2, 0, 0], d: [0.2, 0, 0] }]], ['extruda', ['extruda', { face: [...n.F.keys()].at(-1), dist: 0.05 }]], ['transladar', ['transladar', { d: [1, 0, 0] }]]]) {
  const m = rodar([...PASSOS, passo]);
  console.log('4.', rot, 'V', n.V.size, '->', m.V.size, '| pesados', n.pesos.size, '->', m.pesos.size, m.orfaos.length ? 'orfao: ' + m.orfaos[0].motivo : '');
}
console.log('5. transladar move o pivo dos ossos?', JSON.stringify(rodar([...PASSOS, ['transladar', { d: [1, 0, 0] }]]).esqueleto.ossos.map((o) => o.pivo)));
console.log('6. canon tem os pesos?', JSON.stringify(neutroCanonico(n)).includes('antebraco'));
console.log('7. espelhar osso por nome: pesar em osso inexistente ->', rodar([...PASSOS, ['pesar', { osso: 'mao', peso: 1, sel: faixa(0, 1) }]]).orfaos[0]?.motivo);
