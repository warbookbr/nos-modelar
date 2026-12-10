/* jogo-produtos/garrafa — garrafa de leite ou suco genérica para o jogo (plano 2026-12-10-pecas-do-jogo, fatia 2).
 *
 * Garrafa de 76 mm de diâmetro e 238 mm de altura, low poly cartoon: um corpo de revolução de 8 lados (base chanfrada e ombro)
 * em branco quente, uma faixa de rótulo azul céu em volta do corpo e uma tampa azul. Sem marca nem texto.
 * Referencial da receita: y para cima, o chão em y = 0, o centro em x = 0 e z = 0; a frente (o lado do rótulo) aponta para +z. */
const m = (mm) => mm / 1000;

export const TABELA = {
  lados: 8,
  corpo_raio: 38, corpo_chanfro: 8, ombro_base: 170, ombro_topo: 200, gargalo_topo: 218,
  gargalo_raio: 14,
  rotulo_base: 70, rotulo_topo: 140,
  tampa_raio: 17, tampa_altura: 20,
};

/* Três sólidos de revolução fechados, empilhados em planos que se tocam: o corpo de baixo, a faixa do rótulo e o corpo de cima, que
   termina no ombro e no gargalo. Cada parte é um sólido fechado (uma seleção de faixas de um mesmo lathe daria casca aberta). */
export function derivar(T) {
  return {
    topo: T.gargalo_topo,
    baixo: [[0, 0], [T.corpo_raio - T.corpo_chanfro, 0], [T.corpo_raio, T.corpo_chanfro], [T.corpo_raio, T.rotulo_base], [0, T.rotulo_base]],
    rotulo: [[0, T.rotulo_base], [T.corpo_raio, T.rotulo_base], [T.corpo_raio, T.rotulo_topo], [0, T.rotulo_topo]],
    alto: [[0, T.rotulo_topo], [T.corpo_raio, T.rotulo_topo], [T.corpo_raio, T.ombro_base], [T.gargalo_raio, T.ombro_topo], [T.gargalo_raio, T.gargalo_topo], [0, T.gargalo_topo]],
  };
}

export const ALIASES = [
  ['corpoInteiro', { unir: [{ origem: { op: 'lathe', id: 1 } }, { origem: { op: 'lathe', id: 3 } }] }],
  ['tampaInteira', { unir: [{ origem: { op: 'cilindro', id: 4 } }, { origem: { op: 'cilindro', id: 4, tampa: 'fundo' } }, { origem: { op: 'cilindro', id: 4, tampa: 'topo' } }] }],
];

export function gerarPassos(T) {
  const D = derivar(T);
  const perfilM = (p) => p.map(([r, y]) => [m(r), m(y)]);
  const rotulo = { origem: { op: 'lathe', id: 2 } };
  const tampa = { alias: 'tampaInteira' };
  const corpo = { alias: 'corpoInteiro' };
  return [
    ['lathe', { origemId: 1, lados: T.lados, perfil: perfilM(D.baixo) }],
    ['lathe', { origemId: 2, lados: T.lados, perfil: perfilM(D.rotulo) }],
    ['lathe', { origemId: 3, lados: T.lados, perfil: perfilM(D.alto) }],
    ['parte', { nome: 'corpo', sel: corpo }], ['material', { sel: corpo, usa: 'branco-quente' }],
    ['parte', { nome: 'rotulo', sel: rotulo }], ['material', { sel: rotulo, usa: 'azul-ceu' }],
    ['cilindro', { origemId: 4, raio: m(T.tampa_raio), altura: m(T.tampa_altura), lados: T.lados, em: [0, m(D.topo), 0] }],
    ['parte', { nome: 'tampa', sel: tampa }], ['material', { sel: tampa, usa: 'azul' }],
  ];
}

export const MATERIAIS = {
  'branco-quente': { tipo: 'liso', cor: '#FBF7F0' },
  'azul-ceu': { tipo: 'liso', cor: '#8EC5E8' },
  azul: { tipo: 'liso', cor: '#4F7CAC' },
};

const receita = {
  meta: { nome: 'jogo-produtos/garrafa', desc: 'garrafa de leite ou suco low poly cartoon: corpo branco quente, faixa de rótulo azul céu e tampa azul' },
  PARAMS: TABELA,
  MATERIAIS,
  ALIASES,
  TOPO: {
    origem: 'chão sob a garrafa, no meio; y para cima',
    frenteDaPeca: '+z',
    'ancora-base': [0, 0, 0],
  },
  PLANO: {
    categoria: 'utensilios',
    objeto: 'garrafa de leite ou suco genérica de 76 mm de diâmetro e 238 mm de altura, com tampa e faixa de rótulo',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura da garrafa com a tampa', milimetros: 238 },
    partes: [
      { nome: 'corpo', forma: 'dois sólidos de revolução de 8 lados: o de baixo com base chanfrada até 70 mm e o de cima de 140 mm a 170 mm, com o ombro cônico de 170 a 200 mm e o gargalo estreito (28 mm de diâmetro) de 200 a 218 mm', tecnica: 'lathe' },
      { nome: 'rotulo', forma: 'cilindro de revolução de 8 lados e 76 mm de diâmetro entre 70 e 140 mm de altura, em outra cor, sem relevo', tecnica: 'lathe' },
      { nome: 'tampa', forma: 'cilindro de 8 lados, 34 mm de diâmetro e 20 mm de altura sobre o topo do gargalo', tecnica: 'cilindro' },
    ],
    criteriosDeReprovacao: ['altura diferente de 238 mm', 'mais de 8 lados', 'sem gargalo estreito entre o ombro e a tampa', 'a tampa não assenta no topo do gargalo, em y 218', 'texto, marca ou logotipo no rótulo', 'mais de três cores'],
  },
  contatos: [
    { par: ['corpo', 'rotulo'], motivo: 'o rótulo fica entre os dois sólidos do corpo, em y 70 e em y 140' },
    { par: ['corpo', 'tampa'], motivo: 'a tampa assenta no topo do gargalo, em y 218' },
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
