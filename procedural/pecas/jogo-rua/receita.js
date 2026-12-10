/* jogo-rua — módulo de rua de 4 por 6 m (rascunho fora dos gates): placa de asfalto de 50 mm e um traço de faixa central amarelo, ao longo de x, de cantos arredondados.
 * Origem no centro da base, no chão. Âncoras nas pontas em x = ±2000 mm. As pontas ficam vivas de propósito, para os módulos se encadearem sem fresta. */
const m = (mm) => mm / 1000;

export const TABELA = { larg: 4000, prof: 6000, esp: 50, traco_c: 1800, traco_l: 220, traco_esp: 12, traco_canto: 60 };

const P = (nome, forma, tecnica) => ({ nome, forma, tecnica });
export function partes(T) {
  return [
    P('asfalto', `placa de asfalto de ${T.larg} por ${T.esp} por ${T.prof} mm`, 'cubo'),
    P('faixa', `um traço de ${T.traco_c} por ${T.traco_l} mm e ${T.traco_esp} mm de altura sobre o eixo da rua, cantos de ${T.traco_canto} mm`, 'extrusao'),
  ];
}

export function gerarPassos(T) {
  const p = [];
  const a = { origem: { op: 'cubo', id: 1 } };
  p.push(['cubo', { origemId: 1, larg: m(T.larg), alt: m(T.esp), prof: m(T.prof), em: [0, 0, 0] }], ['parte', { nome: 'asfalto', sel: a }], ['material', { sel: a, usa: 'asfalto' }]);
  const f = { origem: { op: 'extrusao', id: 2 } };
  p.push(['extrusao', { origemId: 2, perfil: { retangulo: { largura: m(T.traco_c), profundidade: m(T.traco_l), cantos: m(T.traco_canto) } }, segmentosArco: 1, altura: m(T.traco_esp + 2), em: [0, m(T.esp - 1), 0] }]);
  p.push(['parte', { nome: 'faixa', sel: f }], ['material', { sel: f, usa: 'amarelo' }], ['liso', { sel: f }]);
  return p;
}

export const MATERIAIS = { asfalto: { tipo: 'liso', cor: '#4D5055' }, amarelo: { tipo: 'liso', cor: '#DDB04E' } };

const receita = {
  meta: { nome: 'jogo-rua', desc: 'módulo de rua de 4 por 6 m: asfalto de 50 mm e um traço de faixa central amarelo' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: {
    origem: 'chão, no centro do módulo em x e z; y para cima',
    frenteDaPeca: '+z',
    'ancora-encaixe-a': [m(-TABELA.larg / 2), 0, 0, 0],
    'ancora-encaixe-b': [m(TABELA.larg / 2), 0, 0, 0],
  },
  PLANO: {
    categoria: 'utensilios',
    objeto: 'módulo de rua de 4 por 6 m, asfalto de 50 mm com um traço de faixa central amarelo',
    referencias: ['rascunho-jogo/GUIA-DE-ESTILO-V2.md'],
    escala: { medida: 'comprimento do módulo', milimetros: 4000 },
    partes: partes(TABELA),
    criteriosDeReprovacao: ['módulo diferente de 4 por 6 m', 'mais de um traço por módulo', 'âncora fora de x = ±2 m', 'cor fora da paleta v2'],
  },
  contatos: [{ par: ['asfalto', 'faixa'], motivo: 'o traço assenta no asfalto, com 1 mm de encaixe' }],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};
export default receita;
