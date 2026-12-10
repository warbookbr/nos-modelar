/* caixa-de-prova — a peça de prova da exportação glTF com as regras do jogo (plano 2026-12-10-pecas-do-jogo, fatia 1).
 *
 * Uma caixa chanfrada de duas cores da paleta de `tools/fixtures/jogo/paleta.json`: o corpo (madeira clara) e a tampa (verde folha),
 * com uma âncora em cima da tampa. Serve para provar `--paleta`, `--orcamento`, `--frente`, `--origem`, `--manifesto` e as âncoras;
 * não é peça do acervo nem do jogo.
 *
 * Referencial da receita: y para cima, o chão em y = 0, o centro em x = 0 e z = 0; a frente da peça aponta para +z.
 * Como a receita declara a frente e a âncora (o que `exportar:gltf` lê):
 *   TOPO.frenteDaPeca: '+z' | '-z' | '+x' | '-x'   o eixo da receita para onde a frente da peça aponta;
 *   TOPO['ancora-<uso>-<n>']: [x, y, z]             um ponto em metro, no referencial da receita; sai como nó vazio de mesmo nome. */
const m = (mm) => mm / 1000;

export const TABELA = {
  corpo_largura: 240, corpo_altura: 160, corpo_profundidade: 200, corpo_chanfro: 16,
  tampa_largura: 252, tampa_altura: 40, tampa_profundidade: 212, tampa_chanfro: 12,
};

export function gerarPassos(T) {
  const corpo = { origem: { op: 'chamferBox', id: 1 } };
  const tampa = { origem: { op: 'chamferBox', id: 2 } };
  return [
    ['chamferBox', { origemId: 1, larg: m(T.corpo_largura), alt: m(T.corpo_altura), prof: m(T.corpo_profundidade), chanfro: m(T.corpo_chanfro) }],
    ['parte', { nome: 'corpo', sel: corpo }], ['material', { sel: corpo, usa: 'madeira-clara' }],
    ['chamferBox', { origemId: 2, larg: m(T.tampa_largura), alt: m(T.tampa_altura), prof: m(T.tampa_profundidade), chanfro: m(T.tampa_chanfro), em: [0, m(T.corpo_altura), 0] }],
    ['parte', { nome: 'tampa', sel: tampa }], ['material', { sel: tampa, usa: 'verde-folha' }],
  ];
}

export const MATERIAIS = {
  'madeira-clara': { tipo: 'liso', cor: '#C99A6B' },
  'verde-folha': { tipo: 'liso', cor: '#7FB77E' },
};

const receita = {
  meta: { nome: 'caixa-de-prova', desc: 'caixa chanfrada de duas cores da paleta do jogo, com uma âncora em cima da tampa' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: {
    origem: 'chão sob a caixa, no meio da largura e da profundidade; y para cima',
    frenteDaPeca: '+z',
    'ancora-tampa-01': [0, m(TABELA.corpo_altura + TABELA.tampa_altura), 0],
  },
  PLANO: {
    objeto: 'caixa chanfrada de 240 por 200 mm e 200 mm de altura com tampa, de duas cores',
    referencias: [],
    escala: { medida: 'altura do corpo', milimetros: 160 },
    partes: [
      { nome: 'corpo', forma: 'caixa chanfrada de 240 por 160 por 200 mm', tecnica: 'chamferBox' },
      { nome: 'tampa', forma: 'caixa chanfrada de 252 por 40 por 212 mm sobre o corpo', tecnica: 'chamferBox' },
    ],
    criteriosDeReprovacao: ['a tampa não assenta em y 160', 'mais de duas cores', 'a âncora fora do centro do topo da tampa'],
  },
  contatos: [{ par: ['corpo', 'tampa'], motivo: 'a tampa assenta na face de cima do corpo, em y 160' }],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
