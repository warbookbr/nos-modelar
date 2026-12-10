/* jogo-arvore — árvore de copa arredondada para o pátio do jogo: tronco grosso de madeira com a base alargada e três volumes de folhagem (um escuro embaixo e atrás, dois claros em cima), 3000 por 4500 mm.
 * Cada copa é um elipsoide de revolução de 10 lados com sombreamento liso; o tronco sobe para dentro das copas. Referencial: y para cima, chão em y = 0, centro em x = 0 e z = 0. */
const m = (mm) => mm / 1000;

export const TABELA = {
  tronco_base: 340, tronco_raio: 215, tronco_altura: 2500, tronco_lados: 8, tronco_raio_base_y: 320,
  copas: [
    { nome: 'copaBaixa', mat: 'folha-escura', centro: [150, 2600, -150], rx: 1450, ry: 950 },
    { nome: 'copaAlta', mat: 'folha', centro: [-200, 3550, 100], rx: 1100, ry: 950 },
    { nome: 'copaFrente', mat: 'folha', centro: [350, 2950, 500], rx: 850, ry: 750 },
  ],
  copa_lados: 10, copa_cortes: 7, mat_tronco: 'madeira',
};

export function gerarPassos(T) {
  const P = [];
  let id = 1;
  const rev = (nome, perfil, lados, centro, material) => {
    const i = id++;
    const sel = { origem: { op: 'lathe', id: i } };
    P.push(['lathe', { origemId: i, perfil: perfil.map(([r, y]) => [m(r), m(y)]), lados, segmentosArco: 1 }]);
    P.push(['transladar', { d: centro.map(m), sel }]);
    P.push(['parte', { nome, sel, material }], ['liso', { angulo: 70, sel }]);
  };
  rev('tronco', [[0, 0], [T.tronco_base, 0], [T.tronco_raio + 40, T.tronco_raio_base_y], [T.tronco_raio, T.tronco_altura], [0, T.tronco_altura]], T.tronco_lados, [0, 0, 0], T.mat_tronco);
  for (const c of T.copas) {
    const perfil = Array.from({ length: T.copa_cortes }, (_, k) => {
      const t = (-90 + (180 * k) / (T.copa_cortes - 1)) * Math.PI / 180;
      return [k === 0 || k === T.copa_cortes - 1 ? 0 : c.rx * Math.cos(t), c.ry * Math.sin(t)];
    });
    rev(c.nome, perfil, T.copa_lados, [c.centro[0], c.centro[1], c.centro[2]], c.mat);
  }
  return P;
}

export const MATERIAIS = {
  madeira: { tipo: 'liso', cor: '#966A4A' }, folha: { tipo: 'liso', cor: '#4E7A47' }, 'folha-escura': { tipo: 'liso', cor: '#3A5A38' },
};

const receita = {
  meta: { nome: 'jogo-arvore', desc: 'árvore de copa arredondada em três volumes de folha e tronco grosso de madeira' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: { origem: 'centro do tronco no chão; y para cima', frenteDaPeca: '+z' },
  get PASSOS() { return gerarPassos(this.PARAMS); },
};
export default receita;
