/* jogo-calcada — módulo de calçada de 4 por 2 m (rascunho fora dos gates): base de pedra de 120 mm com quatro placas de pedra-clara 20 mm acima, separadas por junta rasa,
 * e meio-fio de 150 mm de altura do lado da rua (+z) com as arestas de cima arredondadas. Origem no centro da base, no chão. Âncoras nas pontas em x = ±2000 mm. */
const m = (mm) => mm / 1000;

export const TABELA = {
  larg: 4000, prof: 2000, alt: 150, meiofio: 200, base_alt: 120, placa_alt: 24, placas: 4, junta: 30, borda: 40, raio_meiofio: 60, paineis: 2, encaixe: 4,
};

export function derivar(T) {
  const zPiso = -T.prof / 2; const zFimPiso = T.prof / 2 - T.meiofio;
  const profPiso = zFimPiso - zPiso;
  const placaL = (T.larg - (T.placas - 1) * T.junta) / T.placas;
  const xs = Array.from({ length: T.placas }, (_, i) => -T.larg / 2 + placaL / 2 + i * (placaL + T.junta));
  return { zPiso, zFimPiso, profPiso, placaL, xs, yPlaca: T.base_alt + T.placa_alt, zMeio: (zPiso + zFimPiso) / 2, zMeiofio: T.prof / 2 - T.meiofio / 2 };
}

const P = (nome, forma, tecnica) => ({ nome, forma, tecnica });
export function partes(T) {
  const D = derivar(T);
  return [
    P('base', `lastro de pedra de ${T.larg} por ${T.base_alt} por ${D.profPiso} mm, visível nas juntas`, 'cubo'),
    P('placas', `${T.placas} placas de pedra-clara de ${Math.round(D.placaL)} por ${T.placa_alt} por ${D.profPiso - 2 * T.borda} mm, juntas de ${T.junta} mm`, 'cubo'),
    P('meiofio', `meio-fio de ${T.larg} por ${T.alt} por ${T.meiofio} mm no lado +z, com as duas arestas de cima arredondadas em ${T.raio_meiofio} mm`, 'arredondarAresta'),
  ];
}

export function gerarPassos(T) {
  const D = derivar(T);
  const p = [];
  const cubo = (oid, nome, l, a, pf, em, usa) => {
    const sel = { origem: { op: 'cubo', id: oid } };
    p.push(['cubo', { origemId: oid, larg: m(l), alt: m(a), prof: m(pf), em: em.map(m) }], ['parte', { nome, sel }], ['material', { sel, usa }]);
  };
  cubo(1, 'base', T.larg, T.base_alt, D.profPiso, [0, 0, D.zMeio], 'pedra');
  D.xs.forEach((x, i) => cubo(10 + i, 'placas', D.placaL, T.placa_alt + T.encaixe, D.profPiso - 2 * T.borda, [x, T.base_alt - T.encaixe, D.zMeio], 'pedra-clara'));
  /* meio-fio */
  const mf = { op: 'cubo', id: 30 };
  p.push(['cubo', { origemId: 30, larg: m(T.larg), alt: m(T.alt), prof: m(T.meiofio), em: [0, 0, m(D.zMeiofio)] }]);
  ['min', 'max'].forEach((lado, k) => p.push(['arredondarAresta', { origemId: 31 + k, sel: { origem: mf, onde: { alvo: 'aresta', normal: { dir: [0, 1, 0], ate: 5 }, extremo: { eixo: 'z', lado } } }, raio: m(T.raio_meiofio), paineis: T.paineis }]));
  const mfs = [mf, { op: 'arredondarAresta', id: 31 }, { op: 'arredondarAresta', id: 32 }];
  mfs.forEach((origem) => p.push(['parte', { nome: 'meiofio', sel: { origem } }], ['material', { sel: { origem }, usa: 'pedra-clara' }]));
  [31, 32].forEach((id) => p.push(['liso', { sel: { origem: { op: 'arredondarAresta', id } } }]));
  return p;
}

export const MATERIAIS = { 'pedra-clara': { tipo: 'liso', cor: '#CFCAC1' }, pedra: { tipo: 'liso', cor: '#9A948A' } };

const receita = {
  meta: { nome: 'jogo-calcada', desc: 'módulo de calçada de 4 por 2 m: placas de pedra-clara com junta rasa e meio-fio arredondado do lado da rua' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: {
    origem: 'chão, no centro do módulo em x e z; y para cima; meio-fio do lado +z (rua)',
    frenteDaPeca: '+z',
    'ancora-encaixe-a': [m(-TABELA.larg / 2), 0, 0, 0],
    'ancora-encaixe-b': [m(TABELA.larg / 2), 0, 0, 0],
  },
  PLANO: {
    categoria: 'utensilios',
    objeto: 'módulo de calçada de 4 por 2 m com piso em placas, junta rasa e meio-fio de 150 mm do lado da rua',
    referencias: ['rascunho-jogo/GUIA-DE-ESTILO-V2.md'],
    escala: { medida: 'comprimento do módulo', milimetros: 4000 },
    partes: partes(TABELA),
    criteriosDeReprovacao: ['módulo diferente de 4 por 2 m', 'meio-fio fora do lado +z', 'altura diferente de 150 mm', 'âncora fora de x = ±2 m', 'cor fora da paleta v2'],
  },
  contatos: [
    { par: ['base', 'placas'], motivo: 'as placas assentam no lastro, com 4 mm de encaixe' },
    { par: ['base', 'meiofio'], motivo: 'o meio-fio encosta no lastro na linha z = 800 mm' },
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};
export default receita;
