/* jogo-arvore-n3 — árvore grande e cheia (nível 3, rascunho fora dos gates): a árvore do nível 2 com as copas maiores e uma copa extra, mais 18 frutos (vermelho e rosa) em losangos de 5 lados espalhados pelas copas.
 * Mesma origem (centro do tronco no chão) e frente dos níveis 1 e 2. */
import { TABELA as BASE, gerarPassos as passosBase, MATERIAIS as MAT } from '../jogo-arvore/receita.js';

const m = (mm) => mm / 1000;
export const TABELA = {
  ...BASE, tronco_altura: 2800, tronco_raio: 250, tronco_base: 400,
  copas: [
    { nome: 'copaBaixa', mat: 'folha-escura', centro: [150, 2700, -200], rx: 1800, ry: 1100 },
    { nome: 'copaAlta', mat: 'folha', centro: [-250, 3900, 100], rx: 1400, ry: 1100 },
    { nome: 'copaFrente', mat: 'folha', centro: [450, 3150, 700], rx: 1100, ry: 900 },
    { nome: 'copaLado', mat: 'folha', centro: [-800, 3100, 500], rx: 900, ry: 750 },
  ],
  fruto_raio: 130, fruto_lados: 5,
  frutos: [[1100, 2500, 900], [-300, 2400, 1000], [600, 3300, 1450], [1600, 3000, -100], [-1300, 2800, 400], [200, 4300, 800], [-900, 4100, 500], [900, 4150, -200], [-1500, 3300, 1000], [1900, 2700, 500], [-200, 2700, 1500], [1250, 3750, 700], [-600, 3500, 1150], [300, 3000, -1100], [-1500, 2700, -300], [0, 4800, 0], [1300, 3350, 1200], [-1050, 3700, -300]],
};

export function gerarPassos(T) {
  const P = passosBase(T);
  T.frutos.forEach(([x, y, z], k) => {
    const id = 100 + k; const sel = { origem: { op: 'lathe', id } };
    const r = T.fruto_raio;
    P.push(['lathe', { origemId: id, perfil: [[0, -r], [r, 0], [0, r]].map(([a, b]) => [m(a), m(b)]), lados: T.fruto_lados, segmentosArco: 1 }]);
    P.push(['transladar', { d: [m(x), m(y), m(z)], sel }]);
    P.push(['parte', { nome: 'frutos', sel, material: k % 3 === 2 ? 'rosa' : 'vermelho' }], ['liso', { angulo: 70, sel }]);
  });
  return P;
}

export const MATERIAIS = { ...MAT, vermelho: { tipo: 'liso', cor: '#BE544F' }, rosa: { tipo: 'liso', cor: '#CF9CA6' } };

const receita = {
  meta: { nome: 'jogo-arvore-n3', desc: 'árvore grande e cheia, quatro volumes de folha e dezoito frutos' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: { origem: 'centro do tronco no chão; y para cima', frenteDaPeca: '+z', 'ancora-tronco': [0, 0, 0, 0] },
  get PASSOS() { return gerarPassos(this.PARAMS); },
};
export default receita;
