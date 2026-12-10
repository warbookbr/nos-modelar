/* jogo-produtos/pacote — pacote de salgadinho ou biscoito genérico para o jogo (plano 2026-12-10-pecas-do-jogo, fatia 2).
 *
 * Pacote de 270 mm de altura por 190 mm de largura, low poly cartoon: um corpo estofado de cantos bem chanfrados em amarelo, uma faixa de rótulo
 * vermelho tomate na frente e as duas pontas seladas como dobras achatadas laranja, com a largura e a profundidade da face plana da ponta do corpo, em cima e embaixo. Sem marca nem texto.
 * Referencial da receita: y para cima, o chão em y = 0, o centro em x = 0 e z = 0; a frente (o lado do rótulo) aponta para +z. */
const m = (mm) => mm / 1000;

export const TABELA = {
  corpo_largura: 190, corpo_altura: 250, corpo_profundidade: 55, corpo_chanfro: 18,
  selo_altura: 10,
  rotulo_largura: 130, rotulo_altura: 110, rotulo_espessura: 4, rotulo_chanfro: 1.5, rotulo_base: 60,
};

export function derivar(T) {
  return {
    corpoBase: T.selo_altura,
    seloCimaY: T.selo_altura + T.corpo_altura,
    alturaTotal: T.corpo_altura + 2 * T.selo_altura,
    /* O selo cobre exatamente a face plana da ponta do corpo (a que sobra do chanfro): mesma largura e mesma profundidade, sem vão. */
    seloLargura: T.corpo_largura - 2 * T.corpo_chanfro,
    seloProfundidade: T.corpo_profundidade - 2 * T.corpo_chanfro,
    rotuloY: T.selo_altura + T.rotulo_base,
    rotuloZ: T.corpo_profundidade / 2 + T.rotulo_espessura / 2,
  };
}

export function gerarPassos(T) {
  const D = derivar(T);
  const corpo = { origem: { op: 'chamferBox', id: 1 } };
  const seloBaixo = { origem: { op: 'extrusao', id: 2 } };
  const seloCima = { origem: { op: 'extrusao', id: 3 } };
  const rotulo = { origem: { op: 'chamferBox', id: 4 } };
  const selo = (id, y) => ['extrusao', { origemId: id, perfil: { retangulo: { largura: m(D.seloLargura), profundidade: m(D.seloProfundidade) } }, altura: m(T.selo_altura), em: [0, m(y), 0] }];
  return [
    ['chamferBox', { origemId: 1, larg: m(T.corpo_largura), alt: m(T.corpo_altura), prof: m(T.corpo_profundidade), chanfro: m(T.corpo_chanfro), em: [0, m(D.corpoBase), 0] }],
    ['parte', { nome: 'corpo', sel: corpo }], ['material', { sel: corpo, usa: 'amarelo' }],
    selo(2, 0),
    ['parte', { nome: 'seloBaixo', sel: seloBaixo }], ['material', { sel: seloBaixo, usa: 'laranja' }],
    selo(3, D.seloCimaY),
    ['parte', { nome: 'seloCima', sel: seloCima }], ['material', { sel: seloCima, usa: 'laranja' }],
    ['chamferBox', { origemId: 4, larg: m(T.rotulo_largura), alt: m(T.rotulo_altura), prof: m(T.rotulo_espessura), chanfro: m(T.rotulo_chanfro), em: [0, m(D.rotuloY), m(D.rotuloZ)] }],
    ['parte', { nome: 'rotulo', sel: rotulo }], ['material', { sel: rotulo, usa: 'vermelho-tomate' }],
  ];
}

export const MATERIAIS = {
  amarelo: { tipo: 'liso', cor: '#F2D06B' },
  laranja: { tipo: 'liso', cor: '#F2A65A' },
  'vermelho-tomate': { tipo: 'liso', cor: '#E06C5A' },
};

const receita = {
  meta: { nome: 'jogo-produtos/pacote', desc: 'pacote de salgadinho low poly cartoon: corpo amarelo estofado, faixa de rótulo vermelho tomate e pontas seladas laranja' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: {
    origem: 'chão sob o pacote, no meio da largura e da profundidade; y para cima',
    frenteDaPeca: '+z',
    'ancora-base': [0, 0, 0],
  },
  PLANO: {
    categoria: 'utensilios',
    objeto: 'pacote de salgadinho genérico de 190 mm de largura e 270 mm de altura, com as duas pontas seladas e faixa de rótulo na frente',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura do pacote com os selos', milimetros: 270 },
    partes: [
      { nome: 'corpo', forma: 'caixa estofada de 190 por 250 por 55 mm, com cantos chanfrados de 18 mm, entre os dois selos', tecnica: 'chamferBox' },
      { nome: 'seloBaixo', forma: 'dobra achatada de 154 por 10 por 19 mm (a face plana da ponta do corpo, sem vão) colada sob o corpo, do chão até y 10', tecnica: 'extrusao' },
      { nome: 'seloCima', forma: 'dobra achatada de 154 por 10 por 19 mm colada sobre o corpo, de y 260 a y 270', tecnica: 'extrusao' },
      { nome: 'rotulo', forma: 'placa de 130 por 110 mm e 4 mm de espessura, assentada na face da frente do corpo', tecnica: 'chamferBox' },
    ],
    criteriosDeReprovacao: ['altura diferente de 270 mm', 'uma das pontas sem selo', 'o rótulo não fica na face +z', 'texto, marca ou logotipo no rótulo', 'mais de três cores'],
  },
  contatos: [
    { par: ['corpo', 'seloBaixo'], motivo: 'o selo de baixo é a ponta do pacote, na face de baixo do corpo, em y 10' },
    { par: ['corpo', 'seloCima'], motivo: 'o selo de cima é a ponta do pacote, na face de cima do corpo, em y 260' },
    { par: ['corpo', 'rotulo'], motivo: 'o rótulo assenta na face da frente do corpo, em z 27,5' },
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
