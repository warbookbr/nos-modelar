/* jogo-patio — chão de grama do lote do jogador (rascunho fora dos gates): placa baixa de 20 por 16 m e 50 mm, cantos e borda de cima arredondados,
 * com manchas de grama-clara e tufos baixos de folha espalhados. Origem no centro da base, no chão; frente +z. */
const m = (mm) => mm / 1000;

export const TABELA = {
  larg: 20000, prof: 16000, esp: 50, canto: 500, raio_borda: 20, paineis: 2,
  mancha_esp: 8,
  /* manchas: [x, z, largura, profundidade] em mm */
  manchas: [[-5500, -3500, 2600, 1500], [4500, -4500, 2200, 1800], [-1500, 3000, 3000, 1400], [6500, 2500, 1800, 2200]],
  /* tufos: [x, z] em mm */
  tufos: [[-3000, -1000], [2500, 500], [6800, -2200], [-6800, -4800], [800, -5800]],
  tufo_raio: 230, tufo_altura: 120, tufo_lados: 5,
};

export function derivar(T) {
  return { yTopo: T.esp, yMancha: T.esp + T.mancha_esp };
}

const P = (nome, forma, tecnica) => ({ nome, forma, tecnica });
export function partes(T) {
  return [
    P('chao', `placa de ${T.larg} por ${T.prof} mm e ${T.esp} mm, cantos de ${T.canto} mm e borda de cima arredondada em ${T.raio_borda} mm`, 'extrusao'),
    P('manchas', `${T.manchas.length} manchas baixas de grama-clara de ${T.mancha_esp} mm, de cantos arredondados`, 'extrusao'),
    P('tufos', `${T.tufos.length} tufos baixos de folha, de ${2 * T.tufo_raio} mm de diâmetro e ${T.tufo_altura} mm`, 'lathe'),
  ];
}

export function gerarPassos(T) {
  const D = derivar(T);
  const p = [];
  let id = 0;
  const material = (sel, usa) => p.push(['material', { sel, usa }]);
  /* chão */
  p.push(['extrusao', { origemId: 1, perfil: { retangulo: { largura: m(T.larg), profundidade: m(T.prof), cantos: m(T.canto) } }, segmentosArco: 1, altura: m(T.esp), em: [0, 0, 0] }]);
  p.push(['arredondarAresta', { origemId: 2, sel: { origem: { op: 'extrusao', id: 1 }, onde: { alvo: 'aresta', normal: { dir: [0, 1, 0], ate: 5 }, extremo: { eixo: 'z', lado: 'max' } } }, raio: m(T.raio_borda), paineis: T.paineis, cadeia: { ate: 50 } }]);
  const chao = [{ op: 'extrusao', id: 1 }, { op: 'arredondarAresta', id: 2 }];
  chao.forEach((origem) => { p.push(['parte', { nome: 'chao', sel: { origem } }]); material({ origem }, 'grama'); });
  p.push(['liso', { sel: { origem: { op: 'arredondarAresta', id: 2 } } }]);
  /* manchas */
  T.manchas.forEach(([x, z, w, d], i) => {
    const oid = 10 + i;
    const sel = { origem: { op: 'extrusao', id: oid } };
    p.push(['extrusao', { origemId: oid, perfil: { retangulo: { largura: m(w), profundidade: m(d), cantos: m(Math.min(w, d) / 2.5) } }, segmentosArco: 1, altura: m(T.mancha_esp + 2), em: [m(x), m(T.esp - 1), m(z)] }]);
    p.push(['parte', { nome: 'manchas', sel }]); material(sel, 'grama-clara'); p.push(['liso', { sel }]);
  });
  /* tufos */
  T.tufos.forEach(([x, z], i) => {
    const oid = 30 + i;
    const sel = { origem: { op: 'lathe', id: oid } };
    p.push(['lathe', { origemId: oid, lados: T.tufo_lados, eixo: 'y', perfil: [[0, 0], [m(T.tufo_raio), 0], [m(T.tufo_raio * 0.55), m(T.tufo_altura * 0.8)], [0, m(T.tufo_altura)]], em: [m(x), m(T.esp - 2), m(z)] }]);
    p.push(['parte', { nome: 'tufos', sel }]); material(sel, 'folha'); p.push(['liso', { sel, angulo: 60 }]);
  });
  return p;
}

export const MATERIAIS = {
  grama: { tipo: 'liso', cor: '#73985A' },
  'grama-clara': { tipo: 'liso', cor: '#9DBB78' },
  'folha': { tipo: 'liso', cor: '#4E7A47' },
};

const receita = {
  meta: { nome: 'jogo-patio', desc: 'chão de grama do lote do jogador, 20 por 16 m, placa de 50 mm com manchas e tufos' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: { origem: 'chão, no centro da placa em x e z; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'utensilios',
    objeto: 'placa baixa de grama de 20 por 16 m e 50 mm, com manchas de grama-clara e tufos baixos',
    referencias: ['rascunho-jogo/GUIA-DE-ESTILO-V2.md'],
    escala: { medida: 'largura do lote', milimetros: 20000 },
    partes: partes(TABELA),
    criteriosDeReprovacao: ['tamanho diferente de 20 por 16 m', 'quina viva à vista', 'cor fora da paleta v2', 'abaixo de y = 0'],
  },
  contatos: [
    { par: ['chao', 'manchas'], motivo: 'as manchas assentam na face de cima da placa, com 1 mm de encaixe' },
    { par: ['chao', 'tufos'], motivo: 'os tufos nascem na face de cima da placa, com 2 mm de encaixe' },
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};
export default receita;
