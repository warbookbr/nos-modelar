/* jogo-produtos/fruta — maçã verde com cabinho e folha para o jogo (plano 2026-12-10-pecas-do-jogo, fatia 2).
 *
 * Maçã de 80 mm de diâmetro e 68 mm de altura, low poly cartoon: um corpo de revolução de 10 lados em verde folha, com a covinha chata do cabinho,
 * um cabinho de madeira escura de 6 lados e uma folha chata de verde escuro. Sem textura nem marca.
 * Referencial da receita: y para cima, o chão em y = 0, o centro em x = 0 e z = 0; a frente aponta para +z (a folha sai para +x, de lado). */
const m = (mm) => mm / 1000;

export const TABELA = {
  lados: 10, lados_cabinho: 5,
  maca_raio: 40, maca_altura: 68, maca_base_raio: 22, maca_ombro_y: 36, maca_topo_raio: 17, maca_covinha_y: 63, maca_covinha_raio: 5,
  cabinho_raio: 3, cabinho_altura: 18,
  folha_espessura: 2, folha_comprimento: 34, folha_largura: 16, folha_inicio: -3,
};

export function derivar(T) {
  const cabinhoTopo = T.maca_covinha_y + T.cabinho_altura;
  const meio = T.folha_inicio + T.folha_comprimento * 0.5;
  const fim = T.folha_inicio + T.folha_comprimento;
  return {
    cabinhoTopo,
    perfil: [
      [0, 3],
      [T.maca_base_raio, 0],
      [T.maca_raio - 2, 16],
      [T.maca_raio, T.maca_ombro_y],
      [T.maca_raio - 6, 56],
      [T.maca_topo_raio, T.maca_altura],
      [T.maca_covinha_raio, T.maca_covinha_y],
      [0, T.maca_covinha_y],
    ],
    /* contorno da folha em (x, z): ponta redonda de 5 pontos */
    folha: [[T.folha_inicio, 0], [meio, T.folha_largura / 2], [fim, 0], [meio, -T.folha_largura / 2]],
  };
}

export const ALIASES = [
  ['cabinhoInteiro', { unir: [{ origem: { op: 'cilindro', id: 2 } }, { origem: { op: 'cilindro', id: 2, tampa: 'fundo' } }, { origem: { op: 'cilindro', id: 2, tampa: 'topo' } }] }],
];

export function gerarPassos(T) {
  const D = derivar(T);
  const corpo = { origem: { op: 'lathe', id: 1 } };
  const cabinho = { alias: 'cabinhoInteiro' };
  const folha = { origem: { op: 'extrusao', id: 3 } };
  return [
    ['lathe', { origemId: 1, lados: T.lados, perfil: D.perfil.map(([r, y]) => [m(r), m(y)]) }],
    ['parte', { nome: 'corpo', sel: corpo }], ['material', { sel: corpo, usa: 'verde-folha' }],
    ['cilindro', { origemId: 2, raio: m(T.cabinho_raio), altura: m(T.cabinho_altura), lados: T.lados_cabinho, em: [0, m(T.maca_covinha_y), 0] }],
    ['parte', { nome: 'cabinho', sel: cabinho }], ['material', { sel: cabinho, usa: 'madeira-escura' }],
    ['extrusao', { origemId: 3, perfil: D.folha.map(([u, v]) => [m(u), m(v)]), altura: m(T.folha_espessura), em: [0, m(D.cabinhoTopo), 0] }],
    ['parte', { nome: 'folha', sel: folha }], ['material', { sel: folha, usa: 'verde-escuro' }],
  ];
}

export const MATERIAIS = {
  'verde-folha': { tipo: 'liso', cor: '#7FB77E' },
  'madeira-escura': { tipo: 'liso', cor: '#8A5A3B' },
  'verde-escuro': { tipo: 'liso', cor: '#4E8B5A' },
};

const receita = {
  meta: { nome: 'jogo-produtos/fruta', desc: 'maçã verde low poly cartoon com cabinho de madeira escura e folha verde escuro' },
  PARAMS: TABELA,
  MATERIAIS,
  ALIASES,
  TOPO: {
    origem: 'chão sob a maçã, no meio; y para cima',
    frenteDaPeca: '+z',
    'ancora-base': [0, 0, 0],
  },
  PLANO: {
    objeto: 'maçã verde de 80 mm de diâmetro e 68 mm de altura, com cabinho de 18 mm e uma folha chata',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'diâmetro da maçã', milimetros: 80 },
    partes: [
      { nome: 'corpo', forma: 'corpo de revolução de 10 lados, mais largo no ombro (y 36) que na base, com a covinha chata do cabinho em y 63', tecnica: 'lathe' },
      { nome: 'cabinho', forma: 'cilindro de 5 lados, 6 mm de diâmetro e 18 mm de altura, assentado na covinha', tecnica: 'cilindro' },
      { nome: 'folha', forma: 'chapa de losango de 34 por 16 mm e 2 mm de espessura, saindo do topo do cabinho para +x', tecnica: 'extrusao' },
    ],
    criteriosDeReprovacao: ['mais de 10 lados no corpo', 'cabinho ou folha ausente', 'o cabinho não assenta na covinha, em y 63', 'mais de três cores', 'a folha fora do topo do cabinho'],
  },
  contatos: [
    { par: ['corpo', 'cabinho'], motivo: 'o cabinho assenta na covinha chata do corpo, em y 63' },
    { par: ['cabinho', 'folha'], motivo: 'a folha cobre o topo do cabinho, em y 81, e dele sai para o lado' },
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
