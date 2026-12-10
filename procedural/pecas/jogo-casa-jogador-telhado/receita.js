/* jogo-casa-jogador-telhado — telhado de duas águas da casa do jogador (rascunho fora dos gates).
 *
 * Peça separada, com a mesma origem lógica da casa: centro da planta em x = 0 e z = 0, frente em +z. A casa tem y = 0 no chão e as paredes inteiras vão a y = 2700 mm
 * (`ancora-telhado` da casa); aqui y = 0 é a face de baixo do beiral, que assenta nessa altura. Como a exportação com --origem=chao leva a base da caixa a y = 0 e centra x e z
 * pela caixa, e a caixa do telhado (7600 por 6100 mm) é simétrica e concêntrica com a da casa (7080 por 5580 mm), os dois GLBs coincidem em x e z sem deslocamento; em y o jogo
 * põe o telhado em y = 2,7 m, a posição da `ancora-telhado` da casa. O beiral passa 300 mm das paredes externas (7000 por 5500 mm). Cumeeira ao longo de x. */
const m = (mm) => mm / 1000;

export const TABELA = {
  parede_x: 7000, parede_z: 5500, beiral: 300, forro_esp: 60, telha_esp: 160, subida: 1300, cumeeira_raio: 70, raio: 40, paineis: 3,
};

export function derivar(T) {
  const hx = T.parede_x / 2 + T.beiral; const hz = T.parede_z / 2 + T.beiral;
  return { hx, hz, yTopoForro: T.forro_esp, yBeiral: T.forro_esp + T.telha_esp, yCume: T.forro_esp + T.subida };
}

export function partesDoTelhado(T) {
  const D = derivar(T);
  return [
    { nome: 'forro', mat: 'telha-escura', forma: `laje de forro/beiral de ${2 * D.hx} por ${T.forro_esp} por ${2 * D.hz} mm, 300 mm além das paredes, arestas de cima arredondadas`, tecnica: 'arredondarAresta' },
    { nome: 'aguas', mat: 'telha', forma: 'prisma de duas águas, cumeeira ao longo de x, 160 mm de espessura no beiral e 1300 mm de subida até a cumeeira', tecnica: 'extrusao' },
    { nome: 'cumeeira', mat: 'telha-escura', forma: 'tubo de seção redonda de 140 mm de diâmetro ao longo da cumeeira', tecnica: 'extrusao' },
  ];
}

export function gerarPassos(T) {
  const D = derivar(T);
  const p = [];
  p.push(['cubo', { origemId: 1, larg: m(2 * D.hx), alt: m(T.forro_esp), prof: m(2 * D.hz), em: [0, 0, 0] }]);
  ['max', 'min'].forEach((lado, k) => p.push(['arredondarAresta', { origemId: 10 + k, sel: { origem: { op: 'cubo', id: 1 }, onde: { alvo: 'aresta', normal: { dir: [0, 1, 0], ate: 5 }, extremo: { eixo: 'z', lado } } }, raio: m(T.raio), paineis: T.paineis }]));
  const forro = [{ op: 'cubo', id: 1 }, { op: 'arredondarAresta', id: 10 }, { op: 'arredondarAresta', id: 11 }];
  forro.forEach((origem) => { p.push(['parte', { nome: 'forro', sel: { origem } }]); p.push(['material', { sel: { origem }, usa: 'telha-escura' }]); });
  [10, 11].forEach((id) => p.push(['liso', { sel: { origem: { op: 'arredondarAresta', id } } }]));
  // águas: com eixo x o perfil [u, v] vai para y = -u e z = v e a extrusão começa em x = 0 (por isso o `em`); a lista abaixo está em [z, y] e é trocada no map
  p.push(['extrusao', { origemId: 2, eixo: 'x', perfil: [[-D.hz, D.yTopoForro], [D.hz, D.yTopoForro], [D.hz, D.yBeiral], [0, D.yCume], [-D.hz, D.yBeiral]].map(([z, y]) => [-m(y), m(z)]), altura: m(2 * D.hx), em: [-m(D.hx), 0, 0] }]);
  p.push(['parte', { nome: 'aguas', sel: { origem: { op: 'extrusao', id: 2 } } }]);
  p.push(['material', { sel: { origem: { op: 'extrusao', id: 2 } }, usa: 'telha' }]);
  p.push(['extrusao', { origemId: 3, eixo: 'x', perfil: { circulo: { raio: m(T.cumeeira_raio), centro: [-m(D.yCume + T.cumeeira_raio - 15), 0] } }, segmentosArco: 3, altura: m(2 * D.hx - 2 * T.raio), em: [-m(D.hx - T.raio), 0, 0] }]);
  p.push(['parte', { nome: 'cumeeira', sel: { origem: { op: 'extrusao', id: 3 } } }]);
  p.push(['material', { sel: { origem: { op: 'extrusao', id: 3 } }, usa: 'telha-escura' }]);
  p.push(['liso', { sel: { origem: { op: 'extrusao', id: 3 } } }]);
  return p;
}

export const MATERIAIS = { telha: { tipo: 'liso', cor: '#B05E48' }, 'telha-escura': { tipo: 'liso', cor: '#86453A' } };
const D0 = derivar(TABELA);
const PARTES0 = partesDoTelhado(TABELA);

const receita = {
  meta: { nome: 'jogo-casa-jogador-telhado', desc: 'telhado de duas águas da casa do jogador, com beiral de 300 mm, origem da casa' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: { origem: 'centro da planta em x e z, y = 0 na face de baixo do beiral; assenta em y = 2,7 m da casa', frenteDaPeca: '+z', 'ancora-assento': [0, 0, 0, 0] },
  PLANO: {
    objeto: 'telhado de duas águas de 7600 por 6100 mm com beiral de 300 mm sobre a casa de 7000 por 5500 mm',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura da casa', milimetros: 7000 },
    partes: PARTES0.map(({ nome, forma, tecnica }) => ({ nome, forma, tecnica })),
    criteriosDeReprovacao: ['beiral diferente de 300 mm', 'caixa não concêntrica com a da casa', 'cor fora da paleta v2', 'parte aberta ou com furo'],
  },
  contatos: [
    { par: ['forro', 'aguas'], motivo: 'as águas assentam na face de cima do forro, em y 60' },
    { par: ['aguas', 'cumeeira'], motivo: 'o tubo da cumeeira assenta no vértice das águas, com 15 mm de encaixe' },
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};
export default receita;
