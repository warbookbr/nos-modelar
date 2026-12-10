/* jogo-patio-placa — placa de grama de 2 por 2 m do chão modular do lote do jogador (rascunho fora dos gates): laje de 50 mm de grama, uma mancha de grama-clara e um tufo baixo,
 * para o jogo somar placas lado a lado e expandir o lote. As bordas são retas e as quinas vivas ficam no chão, de modo que as placas emendam sem fresta. Origem no centro da base,
 * no chão; frente +z. O jogo gira as placas de 90 em 90 graus para variar as manchas. */
const m = (mm) => mm / 1000;

export const TABELA = { lado: 2000, esp: 50, mancha_esp: 8, mancha: [-420, 350, 900, 620], tufo: [520, -480], tufo_raio: 200, tufo_altura: 110, tufo_lados: 5 };

export function derivar(T) { return { yTopo: T.esp }; }

const P = (nome, forma, tecnica) => ({ nome, forma, tecnica });
export function partes(T) {
  return [
    P('chao', `placa de ${T.lado} por ${T.lado} mm e ${T.esp} mm`, 'cubo'),
    P('mancha', `mancha baixa de grama-clara de ${T.mancha_esp} mm, de cantos arredondados`, 'extrusao'),
    P('tufo', `tufo baixo de folha, ${2 * T.tufo_raio} mm de diâmetro e ${T.tufo_altura} mm`, 'lathe'),
  ];
}

export function gerarPassos(T) {
  const p = [];
  p.push(['cubo', { origemId: 1, larg: m(T.lado), alt: m(T.esp), prof: m(T.lado), em: [0, 0, 0] }]);
  p.push(['parte', { nome: 'chao', sel: { origem: { op: 'cubo', id: 1 } } }], ['material', { sel: { origem: { op: 'cubo', id: 1 } }, usa: 'grama' }]);
  const [x, z, w, d] = T.mancha;
  const sm = { origem: { op: 'extrusao', id: 2 } };
  p.push(['extrusao', { origemId: 2, perfil: { retangulo: { largura: m(w), profundidade: m(d), cantos: m(Math.min(w, d) / 2.5) } }, segmentosArco: 1, altura: m(T.mancha_esp + 2), em: [m(x), m(T.esp - 1), m(z)] }]);
  p.push(['parte', { nome: 'mancha', sel: sm }], ['material', { sel: sm, usa: 'grama-clara' }], ['liso', { sel: sm }]);
  const st = { origem: { op: 'lathe', id: 3 } };
  p.push(['lathe', { origemId: 3, lados: T.tufo_lados, eixo: 'y', perfil: [[0, 0], [m(T.tufo_raio), 0], [m(T.tufo_raio * 0.55), m(T.tufo_altura * 0.8)], [0, m(T.tufo_altura)]], em: [m(T.tufo[0]), m(T.esp - 2), m(T.tufo[1])] }]);
  p.push(['parte', { nome: 'tufo', sel: st }], ['material', { sel: st, usa: 'folha' }], ['liso', { sel: st, angulo: 60 }]);
  return p;
}

export const MATERIAIS = { grama: { tipo: 'liso', cor: '#73985A' }, 'grama-clara': { tipo: 'liso', cor: '#9DBB78' }, folha: { tipo: 'liso', cor: '#4E7A47' } };

const receita = {
  meta: { nome: 'jogo-patio-placa', desc: 'placa modular de grama de 2 por 2 m, com uma mancha e um tufo, para somar o chão do lote' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: { origem: 'chão, no centro da placa em x e z; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'utensilios',
    objeto: 'placa modular de grama de 2 por 2 m e 50 mm, com uma mancha de grama-clara e um tufo baixo',
    referencias: ['rascunho-jogo/GUIA-DE-ESTILO-V2.md'],
    escala: { medida: 'lado da placa', milimetros: 2000 },
    partes: partes(TABELA),
    criteriosDeReprovacao: ['tamanho diferente de 2 por 2 m', 'mancha ou tufo passando da borda', 'cor fora da paleta v2', 'abaixo de y = 0'],
  },
  contatos: [
    { par: ['chao', 'mancha'], motivo: 'a mancha assenta na face de cima da placa, com 1 mm de encaixe' },
    { par: ['chao', 'tufo'], motivo: 'o tufo nasce na face de cima da placa, com 2 mm de encaixe' },
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};
export default receita;
