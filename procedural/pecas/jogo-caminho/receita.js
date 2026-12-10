/* jogo-caminho — caminho de lajotas de pedra da porta ao portão (rascunho fora dos gates): 1,2 por 6,7 m, nove lajotas soltas de cantos arredondados, de larguras e
 * deslocamentos diferentes, alternando pedra-clara e pedra, com 70 mm de altura. Origem no centro da base, no chão; a porta fica em -z e o portão em +z. */
const m = (mm) => mm / 1000;

export const TABELA = {
  comprimento: 6700, largura: 1200, esp: 70, lajota_z: 640, canto: 110, arco: 1,
  /* largura e deslocamento em x de cada lajota, da porta (-z) ao portão (+z), em mm; a primeira ocupa a largura inteira */
  largs: [1200, 880, 1000, 800, 1060, 900, 980, 820, 1200],
  desloc: [0, 120, -90, 140, -70, 100, -110, 90, 0],
};

export function derivar(T) {
  const n = T.largs.length;
  const folga = (T.comprimento - n * T.lajota_z) / (n - 1);
  return { n, folga, zs: T.largs.map((_, i) => -T.comprimento / 2 + T.lajota_z / 2 + i * (T.lajota_z + folga)) };
}

const P = (nome, forma, tecnica) => ({ nome, forma, tecnica });
export function partes(T) {
  return [P('lajotas', `${T.largs.length} lajotas soltas de ${T.esp} mm de altura, ${T.lajota_z} mm no sentido do caminho e cantos arredondados em ${T.canto} mm`, 'extrusao')];
}

export function gerarPassos(T) {
  const D = derivar(T);
  const p = [];
  T.largs.forEach((w, i) => {
    const oid = 1 + i;
    const sel = { origem: { op: 'extrusao', id: oid } };
    p.push(['extrusao', { origemId: oid, perfil: { retangulo: { largura: m(w), profundidade: m(T.lajota_z), cantos: m(T.canto) } }, segmentosArco: T.arco, altura: m(T.esp), em: [m(T.desloc[i]), 0, m(D.zs[i])] }]);
    p.push(['parte', { nome: 'lajotas', sel }], ['material', { sel, usa: i % 2 ? 'pedra' : 'pedra-clara' }], ['liso', { sel }]);
  });
  return p;
}

export const MATERIAIS = { 'pedra-clara': { tipo: 'liso', cor: '#CFCAC1' }, pedra: { tipo: 'liso', cor: '#9A948A' } };

const receita = {
  meta: { nome: 'jogo-caminho', desc: 'caminho de lajotas de pedra soltas, 1,2 por 6,7 m, da porta ao portão' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: { origem: 'chão, no centro do caminho em x e z; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'utensilios',
    objeto: 'caminho de lajotas de pedra soltas e arredondadas, de 1,2 por 6,7 m',
    referencias: ['rascunho-jogo/GUIA-DE-ESTILO-V2.md'],
    escala: { medida: 'comprimento do caminho', milimetros: 6700 },
    partes: partes(TABELA),
    criteriosDeReprovacao: ['tamanho diferente de 1,2 por 6,7 m', 'lajota com quina viva', 'cor fora da paleta v2', 'abaixo de y = 0'],
  },
  contatos: [],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};
export default receita;
