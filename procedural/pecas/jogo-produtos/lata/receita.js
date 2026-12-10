/* jogo-produtos/lata — lata de refrigerante genérica para o jogo (plano 2026-12-10-pecas-do-jogo, fatia 2).
 *
 * Lata de 70 mm de diâmetro e 125 mm de altura, low poly cartoon: um cilindro de 12 lados com base reta e topo com aro fino em volta de um miolo rebaixado, o corpo em vermelho tomate,
 * uma faixa de rótulo amarela e a tampa de alumínio em cinza claro. Sem marca nem texto.
 * Referencial da receita: y para cima, o chão em y = 0, o centro em x = 0 e z = 0; a frente (o lado do rótulo) aponta para +z. */
const m = (mm) => mm / 1000;

export const TABELA = {
  lados: 12,
  raio: 35, altura: 125,
  aro_largura: 4, aro_fundo: 4,
  rotulo_base: 35, rotulo_topo: 100,
};

/* Três sólidos de revolução fechados, empilhados em planos que se tocam: o corpo de baixo (fundo reto: o chanfro do fundo saiu para o aro da boca caber nos 200 triângulos), a faixa do rótulo
   e a tampa de cima (com o aro fino na borda e o miolo rebaixado). Cada parte é um sólido fechado. */
export function derivar(T) {
  return {
    corpo: [[0, 0], [T.raio, 0], [T.raio, T.rotulo_base], [0, T.rotulo_base]],
    rotulo: [[0, T.rotulo_base], [T.raio, T.rotulo_base], [T.raio, T.rotulo_topo], [0, T.rotulo_topo]],
    tampa: [[0, T.rotulo_topo], [T.raio, T.rotulo_topo], [T.raio, T.altura], [T.raio - T.aro_largura, T.altura], [T.raio - T.aro_largura, T.altura - T.aro_fundo], [0, T.altura - T.aro_fundo]],
  };
}

export function gerarPassos(T) {
  const D = derivar(T);
  const perfilM = (p) => p.map(([r, y]) => [m(r), m(y)]);
  const corpo = { origem: { op: 'lathe', id: 1 } };
  const rotulo = { origem: { op: 'lathe', id: 2 } };
  const tampa = { origem: { op: 'lathe', id: 3 } };
  return [
    ['lathe', { origemId: 1, lados: T.lados, perfil: perfilM(D.corpo) }],
    ['parte', { nome: 'corpo', sel: corpo }], ['material', { sel: corpo, usa: 'vermelho-tomate' }],
    ['lathe', { origemId: 2, lados: T.lados, perfil: perfilM(D.rotulo) }],
    ['parte', { nome: 'rotulo', sel: rotulo }], ['material', { sel: rotulo, usa: 'amarelo' }],
    ['lathe', { origemId: 3, lados: T.lados, perfil: perfilM(D.tampa) }],
    ['parte', { nome: 'tampa', sel: tampa }], ['material', { sel: tampa, usa: 'cinza-claro' }],
  ];
}

export const MATERIAIS = {
  'vermelho-tomate': { tipo: 'liso', cor: '#E06C5A' },
  amarelo: { tipo: 'liso', cor: '#F2D06B' },
  'cinza-claro': { tipo: 'liso', cor: '#D9D9D9' },
};

const receita = {
  meta: { nome: 'jogo-produtos/lata', desc: 'lata de refrigerante low poly cartoon: corpo vermelho tomate, faixa de rótulo amarela, tampa cinza claro' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: {
    origem: 'chão sob a lata, no meio; y para cima',
    frenteDaPeca: '+z',
    'ancora-base': [0, 0, 0],
  },
  PLANO: {
    categoria: 'utensilios',
    objeto: 'lata de refrigerante genérica de 70 mm de diâmetro e 125 mm de altura, com faixa de rótulo e tampa de alumínio',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura da lata', milimetros: 125 },
    partes: [
      { nome: 'corpo', forma: 'cilindro de 12 lados e 70 mm de diâmetro de y 0 a 35, em vermelho tomate', tecnica: 'lathe' },
      { nome: 'rotulo', forma: 'cilindro de 12 lados e 70 mm de diâmetro de y 35 a 100, em outra cor, sem relevo', tecnica: 'lathe' },
      { nome: 'tampa', forma: 'cilindro de 12 lados e 70 mm de diâmetro de y 100 a 125, com um aro de 4 mm de largura na borda de cima e o miolo rebaixado 4 mm, em alumínio', tecnica: 'lathe' },
    ],
    criteriosDeReprovacao: ['altura diferente de 125 mm', 'mais de 12 lados', 'texto, marca ou logotipo no rótulo', 'mais de três cores', 'a tampa na mesma cor do corpo'],
  },
  contatos: [
    { par: ['corpo', 'rotulo'], motivo: 'o rótulo assenta sobre o corpo, em y 35' },
    { par: ['rotulo', 'tampa'], motivo: 'a tampa assenta sobre o rótulo, em y 100' },
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
