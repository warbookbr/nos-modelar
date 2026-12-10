/* jogo-produtos/caixa — caixa de cereal genérica para o jogo (plano 2026-12-10-pecas-do-jogo, fatia 2).
 *
 * Caixa de papelão de 200 por 300 por 80 mm, low poly cartoon: corpo de cantos verticais chanfrados em laranja, uma faixa de rótulo amarela
 * na frente e uma faixa vermelho tomate no topo com exatamente a planta do corpo (extrusão do mesmo contorno, sem beiral). Sem marca nem texto: o rótulo é só uma faixa de outra cor.
 * Referencial da receita: y para cima, o chão em y = 0, o centro em x = 0 e z = 0; a frente (o lado do rótulo) aponta para +z. */
const m = (mm) => mm / 1000;

export const TABELA = {
  corpo_largura: 200, corpo_altura: 300, corpo_profundidade: 80, corpo_chanfro: 8,
  rotulo_largura: 150, rotulo_altura: 130, rotulo_espessura: 4, rotulo_chanfro: 1.5, rotulo_base: 90,
  faixa_altura: 20,
};

export function derivar(T) {
  return {
    corpoAltura: T.corpo_altura - T.faixa_altura,
    rotuloZ: T.corpo_profundidade / 2 + T.rotulo_espessura / 2,
    faixaY: T.corpo_altura - T.faixa_altura,
    /* A planta do corpo e da faixa é a mesma: retângulo com os quatro cantos verticais chanfrados, em metro, anti-horária. */
    planta: (() => {
      const x = m(T.corpo_largura) / 2, z = m(T.corpo_profundidade) / 2, c = m(T.corpo_chanfro);
      return [[-x + c, -z], [x - c, -z], [x, -z + c], [x, z - c], [x - c, z], [-x + c, z], [-x, z - c], [-x, -z + c]];
    })(),
  };
}

export function gerarPassos(T) {
  const D = derivar(T);
  const corpo = { origem: { op: 'extrusao', id: 1 } };
  const rotulo = { origem: { op: 'chamferBox', id: 2 } };
  const faixa = { origem: { op: 'extrusao', id: 3 } };
  return [
    ['extrusao', { origemId: 1, perfil: D.planta, altura: m(D.corpoAltura) }],
    ['parte', { nome: 'corpo', sel: corpo }], ['material', { sel: corpo, usa: 'laranja' }],
    ['chamferBox', { origemId: 2, larg: m(T.rotulo_largura), alt: m(T.rotulo_altura), prof: m(T.rotulo_espessura), chanfro: m(T.rotulo_chanfro), em: [0, m(T.rotulo_base), m(D.rotuloZ)] }],
    ['parte', { nome: 'rotulo', sel: rotulo }], ['material', { sel: rotulo, usa: 'amarelo' }],
    ['extrusao', { origemId: 3, perfil: D.planta, altura: m(T.faixa_altura), em: [0, m(D.faixaY), 0] }],
    ['parte', { nome: 'faixa', sel: faixa }], ['material', { sel: faixa, usa: 'vermelho-tomate' }],
  ];
}

export const MATERIAIS = {
  laranja: { tipo: 'liso', cor: '#F2A65A' },
  amarelo: { tipo: 'liso', cor: '#F2D06B' },
  'vermelho-tomate': { tipo: 'liso', cor: '#E06C5A' },
};

const receita = {
  meta: { nome: 'jogo-produtos/caixa', desc: 'caixa de cereal low poly cartoon: corpo laranja, faixa de rótulo amarela na frente e faixa vermelho tomate no topo, com a planta do corpo' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: {
    origem: 'chão sob a caixa, no meio da largura e da profundidade; y para cima',
    frenteDaPeca: '+z',
    'ancora-base': [0, 0, 0],
  },
  PLANO: {
    categoria: 'utensilios',
    objeto: 'caixa de cereal genérica de 200 por 300 por 80 mm, de cantos chanfrados, com faixa de rótulo na frente e tampa em faixa no topo',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura da caixa', milimetros: 300 },
    partes: [
      { nome: 'corpo', forma: 'prisma de 200 por 280 por 80 mm com os quatro cantos verticais chanfrados de 8 mm, da base até a faixa do topo', tecnica: 'extrusao' },
      { nome: 'rotulo', forma: 'placa de 150 por 130 mm e 4 mm de espessura, assentada na face da frente', tecnica: 'chamferBox' },
      { nome: 'faixa', forma: 'faixa de 200 por 20 por 80 mm no topo, com exatamente a planta do corpo (mesmo contorno e chanfro, sem beiral), como a faixa de cima do corpo', tecnica: 'extrusao' },
    ],
    criteriosDeReprovacao: ['altura diferente de 300 mm', 'o rótulo não fica na face +z', 'mais de três cores', 'texto, marca ou logotipo no rótulo', 'a faixa não termina no topo, em y 300', 'a faixa maior que o corpo em planta'],
  },
  contatos: [
    { par: ['corpo', 'faixa'], motivo: 'a faixa assenta na face de cima do corpo, em y 280' },
    { par: ['corpo', 'rotulo'], motivo: 'o rótulo assenta na face da frente do corpo, em z 40' },
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
