/* jogo-canteiro-vazio — canteiro de moldura de tábuas grossas e terra (rascunho fora dos gates): 2,4 por 1,2 m, moldura de 110 mm de espessura e 320 mm de altura com cantos
 * e borda externa de cima arredondados, e terra 50 mm abaixo da borda. A horta usa os mesmos passos de base. Origem no centro da base, no chão; frente +z. */
const m = (mm) => mm / 1000;

export const TABELA = {
  larg: 2400, prof: 1200, alt: 320, tabua: 110, canto: 90, raio_borda: 35, paineis: 2, terra_baixo: 50, encaixe: 10,
};

export function derivar(T) {
  return { yTerra: T.alt - T.terra_baixo, larguraInterna: T.larg - 2 * T.tabua, profInterna: T.prof - 2 * T.tabua };
}

const P = (nome, forma, tecnica) => ({ nome, forma, tecnica });
export function partesBase(T) {
  const D = derivar(T);
  return [
    P('moldura', `moldura retangular de ${T.larg} por ${T.prof} mm e ${T.alt} mm de altura, tábuas de ${T.tabua} mm, cantos de ${T.canto} mm e borda externa de cima arredondada em ${T.raio_borda} mm`, 'subtrair'),
    P('terra', `placa de terra de ${D.larguraInterna} por ${D.profInterna} mm, de y = 0 a ${D.yTerra} mm, cantos arredondados`, 'extrusao'),
  ];
}

/* ids 1 a 9 */
export function passosBase(T) {
  const D = derivar(T);
  const p = [];
  p.push(['extrusao', { origemId: 1, perfil: { retangulo: { largura: m(T.larg), profundidade: m(T.prof), cantos: m(T.canto) } }, segmentosArco: 1, altura: m(T.alt), em: [0, 0, 0] }]);
  p.push(['extrusao', { origemId: 3, perfil: { retangulo: { largura: m(D.larguraInterna), profundidade: m(D.profInterna), cantos: m(T.canto / 3) } }, segmentosArco: 1, altura: m(T.alt + 40), em: [0, m(-20), 0] }]);
  p.push(['subtrair', { origemId: 4, solidos: [{ origem: { op: 'extrusao', id: 1 } }, { origem: { op: 'extrusao', id: 3 } }] }]);
  p.push(['arredondarAresta', { origemId: 2, sel: { origem: { op: 'subtrair', id: 4 }, onde: { alvo: 'aresta', normal: { dir: [0, 1, 0], ate: 5 }, extremo: { eixo: 'z', lado: 'max' } } }, raio: m(T.raio_borda), paineis: T.paineis, cadeia: { ate: 60 } }]);
  const arr = { origem: { op: 'arredondarAresta', id: 2 } };
  [{ op: 'subtrair', id: 4 }, { op: 'arredondarAresta', id: 2 }].forEach((origem) => p.push(['parte', { nome: 'moldura', sel: { origem } }], ['material', { sel: { origem }, usa: 'madeira' }]));
  p.push(['liso', { sel: arr }]);
  const terra = { origem: { op: 'extrusao', id: 5 } };
  p.push(['extrusao', { origemId: 5, perfil: { retangulo: { largura: m(D.larguraInterna + 2 * T.encaixe), profundidade: m(D.profInterna + 2 * T.encaixe), cantos: m(T.canto / 3) } }, segmentosArco: 1, altura: m(D.yTerra), em: [0, 0, 0] }]);
  p.push(['parte', { nome: 'terra', sel: terra }], ['material', { sel: terra, usa: 'terra' }]);
  return p;
}

export const MATERIAIS = { madeira: { tipo: 'liso', cor: '#966A4A' }, terra: { tipo: 'liso', cor: '#76583F' } };

export function gerarPassos(T) { return passosBase(T); }

const receita = {
  meta: { nome: 'jogo-canteiro-vazio', desc: 'canteiro vazio de 2,4 por 1,2 m, moldura de tábuas grossas arredondadas e terra' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: { origem: 'chão, no centro do canteiro em x e z; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'utensilios',
    objeto: 'canteiro retangular de 2,4 por 1,2 m com moldura de tábuas grossas arredondadas e terra',
    referencias: ['rascunho-jogo/GUIA-DE-ESTILO-V2.md'],
    escala: { medida: 'comprimento do canteiro', milimetros: 2400 },
    partes: partesBase(TABELA),
    criteriosDeReprovacao: ['pegada diferente de 2,4 por 1,2 m', 'quina viva à vista na moldura', 'cor fora da paleta v2', 'terra acima da borda'],
  },
  contatos: [{ par: ['moldura', 'terra'], motivo: 'a terra preenche o vão da moldura e entra 10 mm nas tábuas' }],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};
export default receita;
