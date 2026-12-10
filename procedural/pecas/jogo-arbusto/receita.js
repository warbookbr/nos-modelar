/* jogo-arbusto — arbusto arredondado de 900 por 700 mm em dois tons: um volume largo e escuro na base e um claro por cima, deslocado, de folha.
 * Cada volume é um elipsoide de revolução de 8 lados, com sombreamento liso. Referencial: y para cima, chão em y = 0, centro em x = 0 e z = 0. */
const m = (mm) => mm / 1000;

export const TABELA = {
  volumes: [
    { nome: 'base', mat: 'folha-escura', centro: [0, 290, 0], rx: 480, ry: 290 },
    { nome: 'topo', mat: 'folha', centro: [-60, 420, 40], rx: 330, ry: 270 },
  ],
  lados: 8, cortes: 6,
};

export function gerarPassos(T) {
  const P = [];
  T.volumes.forEach((v, i0) => {
    const i = i0 + 1;
    const sel = { origem: { op: 'lathe', id: i } };
    const perfil = Array.from({ length: T.cortes }, (_, k) => {
      const t = (-90 + (180 * k) / (T.cortes - 1)) * Math.PI / 180;
      return [k === 0 || k === T.cortes - 1 ? 0 : v.rx * Math.cos(t), v.ry * Math.sin(t)];
    });
    P.push(['lathe', { origemId: i, perfil: perfil.map(([r, y]) => [m(r), m(y)]), lados: T.lados, segmentosArco: 1 }]);
    P.push(['transladar', { d: v.centro.map(m), sel }]);
    P.push(['parte', { nome: v.nome, sel, material: v.mat }], ['liso', { angulo: 70, sel }]);
  });
  return P;
}

export const MATERIAIS = { 'folha-escura': { tipo: 'liso', cor: '#3A5A38' }, folha: { tipo: 'liso', cor: '#4E7A47' } };

const receita = {
  meta: { nome: 'jogo-arbusto', desc: 'arbusto arredondado de dois tons de folha' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: { origem: 'centro da base no chão; y para cima', frenteDaPeca: '+z' },
  get PASSOS() { return gerarPassos(this.PARAMS); },
};
export default receita;
