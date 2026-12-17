/* material-transparente — a peça de prova do material transparente (plano 2026-12-14-material-com-transparencia).
 *
 * Um bloco opaco no chão e, sobre ele, três placas horizontais paralelas, uma por material transparente da paleta de
 * `tools/fixtures/paleta/paleta-com-transparencia.json` (tela 0,55, plástico 0,6, divisória 0,3). Serve para provar a paleta com mistura e
 * opacidade no exportador, a bancada que mostra o bloco atrás das placas e o teto de camadas sobrepostas; não é peça do acervo.
 *
 * Referencial: y para cima, o chão em y = 0, o centro em x = 0 e z = 0. */
const m = (mm) => mm / 1000;

export const TABELA = {
  bloco_largura: 200, bloco_altura: 80, bloco_profundidade: 200,
  placa_largura: 240, placa_espessura: 4, placa_profundidade: 240, placa_folga: 40, chanfro: 1, placas: 3,
};

const PLACAS = [['placa-tela', 'tela'], ['placa-plastico', 'plastico'], ['placa-divisoria', 'divisoria']];

export function gerarPassos(T) {
  const bloco = { origem: { op: 'chamferBox', id: 1 } };
  const passos = [
    ['chamferBox', { origemId: 1, larg: m(T.bloco_largura), alt: m(T.bloco_altura), prof: m(T.bloco_profundidade), chanfro: m(T.chanfro) }],
    ['parte', { nome: 'bloco', sel: bloco }], ['material', { sel: bloco, usa: 'bloco' }],
  ];
  /* `placas` (1 a 3) deixa a mesma peça provar o teto de camadas com três placas empilhadas e com duas */
  PLACAS.slice(0, T.placas ?? 3).forEach(([nome, material], i) => {
    const sel = { origem: { op: 'chamferBox', id: 2 + i } };
    const y = T.bloco_altura + (i + 1) * T.placa_folga;
    passos.push(
      ['chamferBox', { origemId: 2 + i, larg: m(T.placa_largura), alt: m(T.placa_espessura), prof: m(T.placa_profundidade), chanfro: m(T.chanfro), em: [0, m(y), 0] }],
      ['parte', { nome, sel }], ['material', { sel, usa: material }],
    );
  });
  return passos;
}

/* as três entradas transparentes da paleta, copiadas com mistura e opacidade; o bloco é o creme opaco */
export const MATERIAIS = {
  bloco: { tipo: 'liso', cor: '#E9E0CE', aspereza: 0.6 },
  tela: { tipo: 'liso', cor: '#111111', aspereza: 0.9, metalicidade: 0, mistura: 'transparente', opacidade: 0.55 },
  plastico: { tipo: 'liso', cor: '#EDEFEA', aspereza: 0.3, metalicidade: 0, mistura: 'transparente', opacidade: 0.6 },
  divisoria: { tipo: 'liso', cor: '#E9E0CE', aspereza: 0.6, metalicidade: 0, mistura: 'transparente', opacidade: 0.3 },
};

const receita = {
  meta: { nome: 'material-transparente', desc: 'bloco opaco sob três placas paralelas, uma por material transparente da paleta' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: { origem: 'chão sob o bloco, no meio da largura e da profundidade; y para cima' },
  PLANO: {
    objeto: 'bloco de 200 por 80 por 200 mm sob três placas de 240 por 4 por 240 mm, espaçadas de 40 mm',
    referencias: [],
    escala: { medida: 'altura do bloco', milimetros: 80 },
    partes: [
      { nome: 'bloco', forma: 'caixa de 200 por 80 por 200 mm no chão', tecnica: 'chamferBox' },
      ...PLACAS.map(([nome]) => ({ nome, forma: 'placa de 240 por 4 por 240 mm acima do bloco', tecnica: 'chamferBox' })),
    ],
    criteriosDeReprovacao: ['placa encostada em outra ou no bloco', 'placa opaca', 'bloco invisível atrás das placas'],
  },
  contatos: [],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
