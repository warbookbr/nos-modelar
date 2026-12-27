// Peso apos uniao booleana; formas de ESQUELETO/ANIMACOES que a skill criar-peca documenta.
import { executarReceita } from '../../../../../src/autoria/executar-receita.js';
import { carregarManifold, montarAnimar, nucleo, neutroCanonico } from '../../../../../procedural/nucleo/entrada.js';
await carregarManifold();
const ESQ = { ossos: [{ nome: 'a' }, { nome: 'b', pai: 'a', pivo: [0, 0.3, 0] }] };
const tudo = { regiao: { min: [-2, -2, -2], max: [2, 2, 2] } };
const P = [['loft', { origemId: 1, secoes: [{ pos: [0, -0.01, 0], raio: 0 }, { pos: [0, 0, 0], raio: 0.05 }, { pos: [0, 0.6, 0], raio: 0.05 }, { pos: [0, 0.61, 0], raio: 0 }], lados: 12 }],
  ['loft', { origemId: 2, secoes: [{ pos: [-0.21, 0.3, 0], raio: 0 }, { pos: [-0.2, 0.3, 0], raio: 0.03 }, { pos: [0.2, 0.31, 0], raio: 0.03 }, { pos: [0.21, 0.31, 0], raio: 0 }], lados: 8 }],
  ['pesar', { osso: 'a', peso: 1, sel: tudo }],
  ['unir', { origemId: 3, solidos: [{ origem: { op: 'loft', id: 1 } }, { origem: { op: 'loft', id: 2 } }] }]];
const m = executarReceita({ meta: { nome: 'u' }, PASSOS: P, ESQUELETO: ESQ }).neutro;
console.log('uniao: V', m.V.size, 'sem peso', [...m.V.keys()].filter((v) => !m.pesos.get(v)).length, m.orfaos.map((o) => o.motivo)[0] ?? '');
try { nucleo([['cubo', {}]], {}, {}, {}, { ossos: { b0: {} } }); console.log('ossos como objeto: aceito'); } catch (e) { console.log('ossos como objeto (forma da skill):', e.message); }
const r = montarAnimar({ x: { trilhas: [{ osso: 'b', canal: 'rotZ', chaves: [[0, 0], [1, 1]] }] } }, [null], {}, nucleo([['cubo', {}]], {}, {}, {}, ESQ).neutro?.esqueleto ?? nucleo([['cubo', {}]], {}, {}, {}, ESQ).esqueleto);
const L = [{}]; r(1, L); console.log('trilha com chave osso (forma da skill): b mexeu?', L[0].ossos[16] !== 1);
