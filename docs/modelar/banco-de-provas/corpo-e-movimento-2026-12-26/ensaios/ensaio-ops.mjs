// Peso sobrevive a unir/arranja/subdivisao-posterior? E a receita com pele passa pelo descrever e pela bancada neutra (adaptar-three)?
import { executarReceita } from '../../../../../src/autoria/executar-receita.js';
import { carregarManifold } from '../../../../../procedural/nucleo/entrada.js';
import { adaptarThree } from '../../../../../src/autoria/adaptar-three.js';
await carregarManifold();
const ESQUELETO = { ossos: [{ nome: 'a' }, { nome: 'b', pai: 'a', pivo: [0, 0.3, 0] }] };
const sec = (ys) => ys.map((y) => ({ pos: [0, y, 0], raio: 0.05 }));
const tudo = { regiao: { min: [-2, -2, -2], max: [2, 2, 2] } };
const base = [['loft', { secoes: sec([0, 0.3, 0.6]), lados: 12 }], ['solido', { sel: tudo }], ['pesar', { osso: 'a', peso: 1, sel: tudo }]];
const rodar = (p) => executarReceita({ meta: { nome: 't' }, PASSOS: p, ESQUELETO }).neutro;
const semPeso = (m) => [...m.V.keys()].filter((v) => !m.pesos.get(v)).length;
const casos = {
  arranja: [...base, ['arranja', { modo: 'linear', total: 2, d: [0.3, 0, 0] }]],
  espelha: [...base, ['espelha', { eixo: 'x', pos: 0.2 }]],
  unir: [...base, ['loft', { secoes: [{ pos: [-0.2, 0.3, 0], raio: 0.03 }, { pos: [0.2, 0.3, 0], raio: 0.03 }], lados: 8 }], ['solido', { sel: tudo }]],
};
const ids = rodar(casos.unir); 
for (const [nome, p] of Object.entries(casos)) { const m = rodar(p); console.log(nome, 'V', m.V.size, 'sem peso', semPeso(m), m.orfaos.map((o) => o.motivo)[0] ?? ''); }
// uniao booleana de verdade
const faces1 = [...rodar(base).F.keys()];
const todas = [...ids.F.keys()];
const u = rodar([...casos.unir, ['unir', { a: faces1, b: todas.filter((f) => !faces1.includes(f)) }]]);
console.log('unir', 'V', u.V.size, 'sem peso', semPeso(u), u.orfaos.map((o) => o.motivo)[0] ?? '');
const t = adaptarThree(rodar(base));
console.log('bancada (adaptarThree): chaves', Object.keys(t).join(), '| menciona skin?', /skin|peso|osso/i.test(Object.keys(t).join()));
