/* ensaiar-quinas.mjs — que quinas da lataria do sedã aceitam raio pequeno, uma por uma e juntas: cada linha diz a recusa do núcleo ou o
   que saiu, com as faces finas da lataria inteira e quanto a sombra de lado e a de frente andam. `node ensaiar-quinas.mjs`. */
import { TABELA } from '../../../../procedural/pecas/carro-lowpoly-base/receita.js';
import { parametrosDoCarro } from '../../../../procedural/familias/carro-lowpoly/index.js';
import { carroceriaDasVistas, facesFinas, solidoDoCarro } from '../../../../procedural/familias/carro-lowpoly/solido.js';
import { vistasDosVidros } from '../../../../procedural/familias/carro-lowpoly/vidros.js';

const s = solidoDoCarro(parametrosDoCarro({ ...TABELA, ladosDoArco: 16 }));
const recortes = { ...vistasDosVidros(s.esqueleto).recortes, ...s.vistasDosDetalhes.recortes };
const nosDois = (a, b) => ['Esq', 'Dir'].map((l) => [a.replace('*', l), b.replace('*', l)]);
const CASOS = {
  'colunas da frente': ['estufa', nosDois('lado.paraBrisa', 'frente.vidroLateral*')],
  'colunas de trás': ['estufa', nosDois('lado.vidroTraseiro', 'frente.vidroLateral*')],
  'lados do teto': ['estufa', nosDois('lado.teto', 'frente.vidroLateral*')],
  'lados do teto e colunas': ['estufa', ['teto', 'paraBrisa', 'vidroTraseiro'].flatMap((t) => nosDois(`lado.${t}`, 'frente.vidroLateral*'))],
  'cabine inteira': ['estufa', [...['teto', 'paraBrisa', 'vidroTraseiro'].flatMap((t) => nosDois(`lado.${t}`, 'frente.vidroLateral*')), ['lado.paraBrisa', 'lado.teto'], ['lado.teto', 'lado.vidroTraseiro']]],
  'cantos da frente': ['corpoDeBaixo', nosDois('lado.face', 'frente.corpoDeBaixo*')],
  'bordas do capô': ['corpoDeBaixo', nosDois('lado.capo', 'frente.corpoDeBaixo*')],
  'cantos da frente, bordas do capô e nariz': ['corpoDeBaixo', [...nosDois('lado.face', 'frente.corpoDeBaixo*'), ...nosDois('lado.capo', 'frente.corpoDeBaixo*'), ['lado.capo', 'lado.face']]],
  'cantos de trás': ['corpoDeBaixo', nosDois('lado.faceDeTras', 'frente.corpoDeBaixo*')],
  'linha do ombro': ['corpoDeBaixo', nosDois('frente.corpoDeBaixo*', 'frente.corpoDeBaixo*')],
};
/* a cabine começando no pé dela, e não 25 mm por dentro do corpo; e o corpo sem os blocos dos para-choques, que são peças à parte,
   com a face e o alto de cada ponta em trechos próprios */
const { esqueleto: E } = s;
const yPe = E.estufa[0][1];
const { frente: f, traseira: t } = s.vistas.corpoDeBaixo.lado.trechos;
const semBloco = (pts) => pts.filter(([z, y], k, l) => !(k > 0 && k < l.length - 1 && Math.abs(z) > Math.abs(z < 0 ? E.linhaTraseira[2][0] : E.linhaFrente[4][0]) + 1));
const [fs, ts] = [semBloco(f), semBloco(t)];
const nariz = fs.findIndex((p) => p[1] === E.linhaFrente[5][1]);
const cauda = ts.findIndex((p) => p[1] === E.linhaTraseira[1][1]);
const { cintura, frente, traseira, ...resto } = s.vistas.corpoDeBaixo.lado.trechos;
const PREPARADAS = {
  ...s.vistas,
  estufa: { ...s.vistas.estufa, lado: { trechos: { ...s.vistas.estufa.lado.trechos, fundo: [E.baseTampa, [E.basePB[0], yPe], E.basePB] } } },
  corpoDeBaixo: { ...s.vistas.corpoDeBaixo, lado: { trechos: { face: fs.slice(0, nariz + 1), capo: fs.slice(nariz), degrauDianteiro: resto.degrauDianteiro, tampa: [cintura[0], [E.linhaTraseira[0][0], yPe]], quebra: ts.slice(cauda - 1, cauda + 1), faceDeTras: ts.slice(cauda), arcoTraseiro: resto.arcoTraseiro, soleira: resto.soleira, arcoDianteiro: resto.arcoDianteiro } } },
};
const base = carroceriaDasVistas(PREPARADAS, [], recortes);
console.log(`sem quina: ${base.numeroDeTriangulos} triângulos, ${facesFinas(base)} finos`);
for (const raio of [15, 30]) for (const [nome, [camada, pares]] of Object.entries(CASOS)) {
  const quinas = pares.map(([a, b], k) => ({ nome: `q${k}`, entre: [a, b], raio, faces: 2 }));
  try {
    const c = carroceriaDasVistas({ ...PREPARADAS, [camada]: { ...PREPARADAS[camada], quinas } }, [], recortes);
    console.log(`raio ${raio}, ${nome}: ${c.numeroDeTriangulos} triângulos, ${facesFinas(c)} finos, ${c.fechado ? 'fechado' : 'aberto'}, volume ${Math.round((c.volume - base.volume) / 1e3)} cm³`);
  } catch (e) { console.log(`raio ${raio}, ${nome}: recusado, ${e.message.slice(0, 330)}`); }
}
