/* jogo-arvore-n1 — muda de árvore (nível 1, rascunho fora dos gates): tronco fino de madeira com uma copa pequena de folha, cerca de 1,5 m de altura.
 * Mesma origem (centro do tronco no chão) e frente dos níveis 2 e 3. */
const m = (mm) => mm / 1000;

export const TABELA = { tronco_base: 90, tronco_raio: 60, tronco_altura: 900, tronco_lados: 6, copa_rx: 480, copa_ry: 420, copa_y: 1100, copa_lados: 8, copa_cortes: 5 };

export function gerarPassos(T) {
  const P = [];
  const sel1 = { origem: { op: 'lathe', id: 1 } };
  P.push(['lathe', { origemId: 1, perfil: [[0, 0], [T.tronco_base, 0], [T.tronco_raio, T.tronco_altura], [0, T.tronco_altura]].map(([r, y]) => [m(r), m(y)]), lados: T.tronco_lados, segmentosArco: 1 }]);
  P.push(['parte', { nome: 'tronco', sel: sel1, material: 'madeira' }], ['liso', { angulo: 70, sel: sel1 }]);
  const perfil = Array.from({ length: T.copa_cortes }, (_, k) => {
    const t = (-90 + (180 * k) / (T.copa_cortes - 1)) * Math.PI / 180;
    return [k === 0 || k === T.copa_cortes - 1 ? 0 : T.copa_rx * Math.cos(t), T.copa_ry * Math.sin(t)];
  });
  const sel2 = { origem: { op: 'lathe', id: 2 } };
  P.push(['lathe', { origemId: 2, perfil: perfil.map(([r, y]) => [m(r), m(y)]), lados: T.copa_lados, segmentosArco: 1 }]);
  P.push(['transladar', { d: [0, m(T.copa_y), 0], sel: sel2 }]);
  P.push(['parte', { nome: 'copa', sel: sel2, material: 'folha' }], ['liso', { angulo: 70, sel: sel2 }]);
  return P;
}

export const MATERIAIS = { madeira: { tipo: 'liso', cor: '#966A4A' }, folha: { tipo: 'liso', cor: '#4E7A47' } };

const receita = {
  meta: { nome: 'jogo-arvore-n1', desc: 'muda de árvore: tronco fino e uma copa pequena de folha' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: { origem: 'centro do tronco no chão; y para cima', frenteDaPeca: '+z', 'ancora-tronco': [0, 0, 0, 0] },
  get PASSOS() { return gerarPassos(this.PARAMS); },
};
export default receita;
