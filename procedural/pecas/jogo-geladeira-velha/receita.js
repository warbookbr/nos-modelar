/* jogo-geladeira-velha — geladeira antiga para o jogo (rascunho, estilo v2 sem quina viva, volume contínuo).
 * Mesma pegada, origem e frente da jogo-geladeira-nova (750 por 700 mm, frente +z). y para cima, chão em y = 0, centro da pegada em x = 0 e z = 0.
 * Corpo e porta são um só volume gordinho de cantos bem arredondados (arredondarAresta de 120 mm nas arestas verticais e de cima), tampo limpo,
 * puxador curto e grosso de pontas arredondadas, pezinhos visíveis e um calço de madeira sob o pé da frente à esquerda como único desgaste. */
const m = (mm) => mm / 1000;
const CIMA = [0, 1, 0];
const BAIXO = [0, -1, 0];
const FRENTE = [0, 0, 1];
const TRAS = [0, 0, -1];
const VERTICAIS = (r) => [[FRENTE, 'x', 'max'], [FRENTE, 'x', 'min'], [TRAS, 'x', 'max'], [TRAS, 'x', 'min']].map((a) => [...a, r]);
const TOPO_ARESTAS = (r) => [[CIMA, 'x', 'max'], [CIMA, 'x', 'min'], [CIMA, 'z', 'max'], [CIMA, 'z', 'min']].map((a) => [...a, r]);
const BASE_ARESTAS = (r) => [[BAIXO, 'x', 'max'], [BAIXO, 'x', 'min'], [BAIXO, 'z', 'max'], [BAIXO, 'z', 'min']].map((a) => [...a, r]);
const PONTAS = (r) => [[CIMA, 'x', 'max'], [CIMA, 'x', 'min'], [CIMA, 'z', 'max'], [CIMA, 'z', 'min'], [BAIXO, 'x', 'max'], [BAIXO, 'x', 'min'], [BAIXO, 'z', 'max'], [BAIXO, 'z', 'min'],
  [FRENTE, 'x', 'max'], [FRENTE, 'x', 'min'], [TRAS, 'x', 'max'], [TRAS, 'x', 'min']].map((a) => [...a, r]);

export const TABELA = {
  largura: 750, prof_total: 700, prof_corpo: 640,
  pe_altura: 45, pe_lado: 90, pe_recuo: 70, pe_raio: 30,
  calco_altura: 30, calco_lado: 120,
  corpo_altura: 1555, corpo_raio: 120, corpo_raio_base: 60, corpo_paineis: 4,
  puxador_largura: 70, puxador_altura: 300, puxador_prof: 60, puxador_x: 285, puxador_y: 700, puxador_raio: 28,
  paineis: 2,
};

export function derivar(T) {
  const zTras = -T.prof_total / 2;
  const zFrente = zTras + T.prof_corpo;
  return {
    zTras, zFrente, corpoY: T.pe_altura,
    corpoCz: (zTras + zFrente) / 2,
    peX: T.largura / 2 - T.pe_recuo - T.pe_lado / 2,
    peZFrente: zFrente - T.pe_recuo - T.pe_lado / 2,
    peZTras: zTras + T.pe_recuo + T.pe_lado / 2,
    puxadorCz: zFrente + T.puxador_prof / 2,
  };
}

const ARESTAS = {
  1: { nome: 'corpo', mat: 'eletro-velho', arestas: [...VERTICAIS(120), ...TOPO_ARESTAS(120), ...BASE_ARESTAS(120)] },
  3: { nome: 'peTrasDireito', mat: 'carvao', arestas: VERTICAIS(30) },
  4: { nome: 'peTrasEsquerdo', mat: 'carvao', arestas: VERTICAIS(30) },
  5: { nome: 'peFrenteDireito', mat: 'carvao', arestas: VERTICAIS(30) },
  6: { nome: 'peFrenteEsquerdo', mat: 'carvao', arestas: VERTICAIS(30) },
  7: { nome: 'calco', mat: 'madeira', arestas: VERTICAIS(30) },
  8: { nome: 'puxador', mat: 'eletro-velho-sombra', arestas: PONTAS(28) },
};

export const ALIASES = Object.entries(ARESTAS).flatMap(([id, a]) => {
  const arr = a.arestas.map((_, k) => ({ origem: { op: 'arredondarAresta', id: 100 * Number(id) + k } }));
  return [[`${a.nome}Paineis`, { unir: arr }], [`${a.nome}Todo`, { unir: [{ origem: { op: 'cubo', id: Number(id) } }, ...arr] }]];
});

export function gerarPassos(T) {
  const D = derivar(T);
  const passos = [];
  const bloco = (id, larg, alt, prof, x, y, z) => {
    const a = ARESTAS[id];
    passos.push(['cubo', { origemId: id, larg: m(larg), alt: m(alt), prof: m(prof), em: [m(x), m(y), m(z)] }]);
    a.arestas.forEach(([dir, eixo, lado, raio], k) => {
      passos.push(['arredondarAresta', {
        origemId: 100 * id + k, raio: m(raio), paineis: id === 1 ? T.corpo_paineis : T.paineis,
        sel: { origem: { op: 'cubo', id }, onde: { alvo: 'aresta', normal: { dir, ate: 5 }, extremo: { eixo, lado } } },
      }]);
    });
    passos.push(['parte', { nome: a.nome, sel: { alias: `${a.nome}Todo` } }]);
    passos.push(['material', { sel: { alias: `${a.nome}Todo` }, usa: a.mat }]);
    passos.push(['liso', { angulo: 50, sel: { alias: `${a.nome}Paineis` } }]);
  };
  bloco(1, T.largura, T.corpo_altura, T.prof_corpo, 0, D.corpoY, D.corpoCz);
  bloco(3, T.pe_lado, T.pe_altura, T.pe_lado, D.peX, 0, D.peZTras);
  bloco(4, T.pe_lado, T.pe_altura, T.pe_lado, -D.peX, 0, D.peZTras);
  bloco(5, T.pe_lado, T.pe_altura, T.pe_lado, D.peX, 0, D.peZFrente);
  bloco(6, T.pe_lado, T.pe_altura - T.calco_altura, T.pe_lado, -D.peX, T.calco_altura, D.peZFrente);
  bloco(7, T.calco_lado, T.calco_altura, T.calco_lado, -D.peX, 0, D.peZFrente);
  bloco(8, T.puxador_largura, T.puxador_altura, T.puxador_prof, T.puxador_x, T.puxador_y, D.puxadorCz);
  return passos;
}

export const MATERIAIS = {
  'eletro-velho': { tipo: 'liso', cor: '#DDD2B4' },
  'eletro-velho-sombra': { tipo: 'liso', cor: '#AE9F80' },
  carvao: { tipo: 'liso', cor: '#2C2B2D' },
  madeira: { tipo: 'liso', cor: '#966A4A' },
};

const receita = {
  meta: { nome: 'jogo-geladeira-velha', desc: 'geladeira antiga low poly de volume contínuo e cantos bem arredondados: porta única, puxador curto e grosso, pezinhos e calço de madeira' },
  PARAMS: TABELA,
  MATERIAIS,
  ALIASES,
  TOPO: {
    origem: 'chão, no centro da pegada de 750 por 700 mm; y para cima',
    frenteDaPeca: '+z',
  },
  PLANO: {
    categoria: 'moveis',
    objeto: 'geladeira antiga de 750 por 700 mm de pegada e cerca de 1,6 m de altura, uma porta, puxador curto e grosso, cantos bem arredondados',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura total', milimetros: 1600 },
    partes: [
      { nome: 'corpo', forma: 'volume contínuo de 750 por 1555 por 640 mm (corpo e porta juntos), todas as arestas arredondadas em 120 mm, tampo limpo', tecnica: 'cubo com arredondarAresta' },
      { nome: 'peTrasDireito', forma: 'pé curto escuro de 90 mm', tecnica: 'cubo com arredondarAresta' },
      { nome: 'peTrasEsquerdo', forma: 'pé curto escuro de 90 mm', tecnica: 'cubo com arredondarAresta' },
      { nome: 'peFrenteDireito', forma: 'pé curto escuro de 90 mm', tecnica: 'cubo com arredondarAresta' },
      { nome: 'peFrenteEsquerdo', forma: 'pé curto escuro, mais baixo, sobre o calço', tecnica: 'cubo com arredondarAresta' },
      { nome: 'calco', forma: 'bloco de madeira sob o pé frontal esquerdo', tecnica: 'cubo com arredondarAresta' },
      { nome: 'puxador', forma: 'puxador curto e grosso de 70 por 300 por 60 mm, pontas arredondadas, perto da borda direita da frente', tecnica: 'cubo com arredondarAresta' },
    ],
    criteriosDeReprovacao: ['pegada diferente de 750 por 700 mm', 'cores fora da paleta v2', 'sem calço de madeira', 'quina viva à vista', 'grade, barra ou placa colada no tampo'],
  },
  contatos: [
    { par: ['corpo', 'peTrasDireito'], motivo: 'o pé fica colado sob a face de baixo do corpo' },
    { par: ['corpo', 'peTrasEsquerdo'], motivo: 'o pé fica colado sob a face de baixo do corpo' },
    { par: ['corpo', 'peFrenteDireito'], motivo: 'o pé fica colado sob a face de baixo do corpo' },
    { par: ['corpo', 'peFrenteEsquerdo'], motivo: 'o pé fica colado sob a face de baixo do corpo' },
    { par: ['calco', 'peFrenteEsquerdo'], motivo: 'o pé assenta sobre o calço de madeira' },
    { par: ['corpo', 'puxador'], motivo: 'o puxador assenta na face da frente do corpo' },
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
