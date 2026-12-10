/* jogo-terreno-baldio-a — placa de terra lisa de 2 por 2 m do terreno baldio ao lado do lote do jogador (rascunho fora dos gates), variante a: laje de 40 mm de madeira-clara
 * (terra seca, mais clara e menos saturada que a terra da paleta, que lê melhor ao lado da grama), duas pedrinhas e um tufo seco e baixo. Sem manchas. Ocupa na cena a área que
 * o lote ocupará ao crescer, sem cerca; some quando o lote cresce e entram as placas de grama. Bordas retas, para as placas emendarem. Origem no centro da base, no chão; frente +z.
 * A variante b (jogo-terreno-baldio-b) tem a mesma pegada e muda só a posição das pedrinhas e do tufo. */
const m = (mm) => mm / 1000;

export const TABELA = {
  lado: 2000, esp: 40,
  pedras: [[-620, 540, 90, 60], [480, -700, 70, 50]], /* [x, z, raio, altura] em mm */
  pedra_lados: 5,
  tufo: [380, 520], tufo_raio: 110, tufo_altura: 90, tufo_lados: 5,
};

const P = (nome, forma, tecnica) => ({ nome, forma, tecnica });
export function partes(T) {
  return [
    P('chao', `placa lisa de ${T.lado} por ${T.lado} mm e ${T.esp} mm, de madeira-clara`, 'cubo'),
    P('pedras', `${T.pedras.length} pedrinhas baixas de ${T.pedras[0][3]} e ${T.pedras[1][3]} mm`, 'lathe'),
    P('tufo', `tufo seco e baixo de bege, ${2 * T.tufo_raio} mm de diâmetro e ${T.tufo_altura} mm`, 'lathe'),
  ];
}

export function gerarPassos(T) {
  const p = [];
  const sc = { origem: { op: 'cubo', id: 1 } };
  p.push(['cubo', { origemId: 1, larg: m(T.lado), alt: m(T.esp), prof: m(T.lado), em: [0, 0, 0] }]);
  p.push(['parte', { nome: 'chao', sel: sc }], ['material', { sel: sc, usa: 'madeira-clara' }]);
  T.pedras.forEach(([x, z, r, h], k) => {
    const sp = { origem: { op: 'lathe', id: 2 + k } };
    p.push(['lathe', { origemId: 2 + k, lados: T.pedra_lados, eixo: 'y', perfil: [[0, 0], [m(r), 0], [m(r * 0.6), m(h)], [0, m(h)]], em: [m(x), m(T.esp - 2), m(z)] }]);
    p.push(['parte', { nome: 'pedras', sel: sp }], ['material', { sel: sp, usa: 'pedra' }], ['liso', { sel: sp, angulo: 60 }]);
  });
  const st = { origem: { op: 'lathe', id: 10 } };
  p.push(['lathe', { origemId: 10, lados: T.tufo_lados, eixo: 'y', perfil: [[0, 0], [m(T.tufo_raio), 0], [m(T.tufo_raio * 0.5), m(T.tufo_altura * 0.8)], [0, m(T.tufo_altura)]], em: [m(T.tufo[0]), m(T.esp - 2), m(T.tufo[1])] }]);
  p.push(['parte', { nome: 'tufo', sel: st }], ['material', { sel: st, usa: 'bege' }], ['liso', { sel: st, angulo: 60 }]);
  return p;
}

export const MATERIAIS = { 'madeira-clara': { tipo: 'liso', cor: '#C49A72' }, pedra: { tipo: 'liso', cor: '#9A948A' }, bege: { tipo: 'liso', cor: '#D3C2A3' } };

export function receitaDeBaldio(nome, desc, TABELA) {
  return {
    meta: { nome, desc },
    PARAMS: TABELA,
    MATERIAIS,
    TOPO: { origem: 'chão, no centro da placa em x e z; y para cima', frenteDaPeca: '+z' },
    PLANO: {
      categoria: 'utensilios',
      objeto: 'placa modular lisa de terra de 2 por 2 m e 40 mm, com duas pedrinhas e um tufo seco e baixo',
      referencias: ['rascunho-jogo/GUIA-DE-ESTILO-V2.md'],
      escala: { medida: 'lado da placa', milimetros: 2000 },
      partes: partes(TABELA),
      criteriosDeReprovacao: ['tamanho diferente de 2 por 2 m', 'mancha na placa', 'mais de 2 pedras ou mais de 1 tufo', 'pedra ou tufo passando da borda', 'cor fora da paleta v2', 'abaixo de y = 0'],
    },
    contatos: [
      { par: ['chao', 'pedras'], motivo: 'as pedrinhas nascem na face de cima da placa, com 2 mm de encaixe' },
      { par: ['chao', 'tufo'], motivo: 'o tufo nasce na face de cima da placa, com 2 mm de encaixe' },
    ],
    get PASSOS() { return gerarPassos(this.PARAMS); },
  };
}

export default receitaDeBaldio('jogo-terreno-baldio-a', 'placa lisa de terra de 2 por 2 m, variante a, para o terreno baldio ao lado do lote', TABELA);
