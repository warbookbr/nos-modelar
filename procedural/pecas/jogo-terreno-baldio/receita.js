/* jogo-terreno-baldio — placa de terra de 2 por 2 m do terreno baldio ao lado do lote do jogador (rascunho fora dos gates): laje de 40 mm de terra, uma mancha de bege (terra seca)
 * e uma pedra baixa de pedra. Ocupa na cena a área que o lote ocupará ao crescer, sem cerca; some quando o lote cresce e entram as placas de grama (jogo-patio-placa).
 * Bordas retas, para as placas emendarem. Origem no centro da base, no chão; frente +z. */
const m = (mm) => mm / 1000;

export const TABELA = { lado: 2000, esp: 40, mancha_esp: 6, mancha: [350, -400, 1000, 700], pedra: [-520, 480], pedra_raio: 130, pedra_altura: 90, pedra_lados: 5 };

const P = (nome, forma, tecnica) => ({ nome, forma, tecnica });
export function partes(T) {
  return [
    P('chao', `placa de ${T.lado} por ${T.lado} mm e ${T.esp} mm, de terra`, 'cubo'),
    P('mancha', `mancha baixa de terra seca (bege) de ${T.mancha_esp} mm, de cantos arredondados`, 'extrusao'),
    P('pedra', `pedra baixa de ${2 * T.pedra_raio} mm de diâmetro e ${T.pedra_altura} mm`, 'lathe'),
  ];
}

export function gerarPassos(T) {
  const p = [];
  const sc = { origem: { op: 'cubo', id: 1 } };
  p.push(['cubo', { origemId: 1, larg: m(T.lado), alt: m(T.esp), prof: m(T.lado), em: [0, 0, 0] }]);
  p.push(['parte', { nome: 'chao', sel: sc }], ['material', { sel: sc, usa: 'terra' }]);
  const [x, z, w, d] = T.mancha;
  const sm = { origem: { op: 'extrusao', id: 2 } };
  p.push(['extrusao', { origemId: 2, perfil: { retangulo: { largura: m(w), profundidade: m(d), cantos: m(Math.min(w, d) / 2.5) } }, segmentosArco: 1, altura: m(T.mancha_esp + 2), em: [m(x), m(T.esp - 1), m(z)] }]);
  p.push(['parte', { nome: 'mancha', sel: sm }], ['material', { sel: sm, usa: 'bege' }], ['liso', { sel: sm }]);
  const sp = { origem: { op: 'lathe', id: 3 } };
  p.push(['lathe', { origemId: 3, lados: T.pedra_lados, eixo: 'y', perfil: [[0, 0], [m(T.pedra_raio), 0], [m(T.pedra_raio * 0.6), m(T.pedra_altura)], [0, m(T.pedra_altura)]], em: [m(T.pedra[0]), m(T.esp - 2), m(T.pedra[1])] }]);
  p.push(['parte', { nome: 'pedra', sel: sp }], ['material', { sel: sp, usa: 'pedra' }], ['liso', { sel: sp, angulo: 60 }]);
  return p;
}

export const MATERIAIS = { terra: { tipo: 'liso', cor: '#76583F' }, bege: { tipo: 'liso', cor: '#D3C2A3' }, pedra: { tipo: 'liso', cor: '#9A948A' } };

const receita = {
  meta: { nome: 'jogo-terreno-baldio', desc: 'placa modular de terra de 2 por 2 m, com uma mancha seca e uma pedra, para o terreno baldio ao lado do lote' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: { origem: 'chão, no centro da placa em x e z; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'utensilios',
    objeto: 'placa modular de terra de 2 por 2 m e 40 mm, com uma mancha de terra seca e uma pedra baixa',
    referencias: ['rascunho-jogo/GUIA-DE-ESTILO-V2.md'],
    escala: { medida: 'lado da placa', milimetros: 2000 },
    partes: partes(TABELA),
    criteriosDeReprovacao: ['tamanho diferente de 2 por 2 m', 'mancha ou pedra passando da borda', 'cor fora da paleta v2', 'abaixo de y = 0'],
  },
  contatos: [
    { par: ['chao', 'mancha'], motivo: 'a mancha assenta na face de cima da placa, com 1 mm de encaixe' },
    { par: ['chao', 'pedra'], motivo: 'a pedra nasce na face de cima da placa, com 2 mm de encaixe' },
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};
export default receita;
