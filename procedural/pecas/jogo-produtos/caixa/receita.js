/* jogo-produtos/caixa — caixa de cereal genérica para o jogo (plano 2026-12-10-pecas-do-jogo, fatia 2).
 *
 * Caixa de papelão de 200 por 300 por 80 mm, low poly cartoon: corpo de cantos chanfrados em laranja, uma faixa de rótulo amarela
 * na frente e uma aba vermelho tomate em volta do topo. Sem marca nem texto: o rótulo é só uma faixa de outra cor.
 * Referencial da receita: y para cima, o chão em y = 0, o centro em x = 0 e z = 0; a frente (o lado do rótulo) aponta para +z. */
const m = (mm) => mm / 1000;

export const TABELA = {
  corpo_largura: 200, corpo_altura: 300, corpo_profundidade: 80, corpo_chanfro: 8,
  rotulo_largura: 150, rotulo_altura: 130, rotulo_espessura: 4, rotulo_chanfro: 1.5, rotulo_base: 90,
  aba_altura: 28, aba_folga: 3, aba_chanfro: 4,
};

export function derivar(T) {
  return {
    corpoAltura: T.corpo_altura - T.aba_altura,
    rotuloZ: T.corpo_profundidade / 2 + T.rotulo_espessura / 2,
    abaY: T.corpo_altura - T.aba_altura,
    abaLargura: T.corpo_largura + 2 * T.aba_folga,
    abaProfundidade: T.corpo_profundidade + 2 * T.aba_folga,
  };
}

export function gerarPassos(T) {
  const D = derivar(T);
  const corpo = { origem: { op: 'chamferBox', id: 1 } };
  const rotulo = { origem: { op: 'chamferBox', id: 2 } };
  const aba = { origem: { op: 'chamferBox', id: 3 } };
  return [
    ['chamferBox', { origemId: 1, larg: m(T.corpo_largura), alt: m(D.corpoAltura), prof: m(T.corpo_profundidade), chanfro: m(T.corpo_chanfro) }],
    ['parte', { nome: 'corpo', sel: corpo }], ['material', { sel: corpo, usa: 'laranja' }],
    ['chamferBox', { origemId: 2, larg: m(T.rotulo_largura), alt: m(T.rotulo_altura), prof: m(T.rotulo_espessura), chanfro: m(T.rotulo_chanfro), em: [0, m(T.rotulo_base), m(D.rotuloZ)] }],
    ['parte', { nome: 'rotulo', sel: rotulo }], ['material', { sel: rotulo, usa: 'amarelo' }],
    ['chamferBox', { origemId: 3, larg: m(D.abaLargura), alt: m(T.aba_altura), prof: m(D.abaProfundidade), chanfro: m(T.aba_chanfro), em: [0, m(D.abaY), 0] }],
    ['parte', { nome: 'aba', sel: aba }], ['material', { sel: aba, usa: 'vermelho-tomate' }],
  ];
}

export const MATERIAIS = {
  laranja: { tipo: 'liso', cor: '#F2A65A' },
  amarelo: { tipo: 'liso', cor: '#F2D06B' },
  'vermelho-tomate': { tipo: 'liso', cor: '#E06C5A' },
};

const receita = {
  meta: { nome: 'jogo-produtos/caixa', desc: 'caixa de cereal low poly cartoon: corpo laranja, faixa de rótulo amarela na frente e aba vermelho tomate no topo' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: {
    origem: 'chão sob a caixa, no meio da largura e da profundidade; y para cima',
    frenteDaPeca: '+z',
    'ancora-base': [0, 0, 0],
  },
  PLANO: {
    objeto: 'caixa de cereal genérica de 200 por 300 por 80 mm, de cantos chanfrados, com faixa de rótulo na frente e aba no topo',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura da caixa', milimetros: 300 },
    partes: [
      { nome: 'corpo', forma: 'caixa de 200 por 272 por 80 mm com cantos chanfrados de 8 mm, da base até a aba', tecnica: 'chamferBox' },
      { nome: 'rotulo', forma: 'placa de 150 por 130 mm e 4 mm de espessura, assentada na face da frente', tecnica: 'chamferBox' },
      { nome: 'aba', forma: 'bloco de 206 por 28 por 86 mm no topo, 3 mm maior que o corpo em cada lado', tecnica: 'chamferBox' },
    ],
    criteriosDeReprovacao: ['altura diferente de 300 mm', 'o rótulo não fica na face +z', 'mais de três cores', 'texto, marca ou logotipo no rótulo', 'a aba não termina no topo, em y 300'],
  },
  contatos: [
    { par: ['corpo', 'aba'], motivo: 'a aba assenta na face de cima do corpo, em y 272' },
    { par: ['corpo', 'rotulo'], motivo: 'o rótulo assenta na face da frente do corpo, em z 40' },
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
