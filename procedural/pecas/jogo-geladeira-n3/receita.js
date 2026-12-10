/* jogo-geladeira-n3 — geladeira moderna para o jogo (rascunho, estilo v2 sem quina viva, volume contínuo).
 * Mesma pegada, origem e frente da jogo-geladeira-n1 (750 por 700 mm, frente +z). y para cima, chão em y = 0, centro da pegada em x = 0 e z = 0.
 * Corpo e portas são um só volume de linhas retas (arredondarAresta de 35 mm em todas as arestas); a divisão das portas é um sulco raso (subtrair),
 * o painel pequeno é embutido rente à porta (bolsão subtraído e preenchido), os puxadores são pílulas finas e longas de pontas arredondadas. */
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
  largura: 750, prof_total: 700, prof_corpo: 664,
  pe_altura: 40, pe_lado: 80, pe_recuo: 50, pe_raio: 25,
  corpo_topo: 1900, corpo_raio: 70, corpo_paineis: 4, paineis: 2,
  sulco_largura: 24, sulco_fundo: 18,
  painel_largura: 130, painel_altura: 80, painel_fundo: 14, painel_x: -160, painel_y: 1600,
  puxador_largura: 36, puxador_prof: 36, puxador_altura: 650, puxador_x: 55, puxador_raio: 16,
  puxador_freezer_y: 880, puxador_geladeira_y: 880, puxador_freezer_altura: 650,
};

export function derivar(T) {
  const zTras = -T.prof_total / 2;
  const zFrente = zTras + T.prof_corpo;
  return {
    zTras, zFrente, corpoY: T.pe_altura,
    corpoAltura: T.corpo_topo - T.pe_altura,
    corpoCz: (zTras + zFrente) / 2,
    peX: T.largura / 2 - T.pe_recuo - T.pe_lado / 2,
    peZFrente: zFrente - T.pe_recuo - T.pe_lado / 2,
    peZTras: zTras + T.pe_recuo + T.pe_lado / 2,
    puxadorCz: zFrente + T.puxador_prof / 2,
  };
}

const ARESTAS = {
  1: { nome: 'corpo', mat: 'eletro-novo-sombra', arestas: [...VERTICAIS(70), ...TOPO_ARESTAS(70), ...BASE_ARESTAS(70)] },
  3: { nome: 'peTrasDireito', mat: 'eletro-novo-sombra', arestas: VERTICAIS(25) },
  4: { nome: 'peTrasEsquerdo', mat: 'eletro-novo-sombra', arestas: VERTICAIS(25) },
  5: { nome: 'peFrenteDireito', mat: 'eletro-novo-sombra', arestas: VERTICAIS(25) },
  6: { nome: 'peFrenteEsquerdo', mat: 'eletro-novo-sombra', arestas: VERTICAIS(25) },
  8: { nome: 'puxadorEsquerdo', mat: 'pedra-clara', arestas: PONTAS(16) },
  9: { nome: 'puxadorDireito', mat: 'pedra-clara', arestas: PONTAS(16) },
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
  };
  const marca = (id, sel) => {
    const a = ARESTAS[id];
    passos.push(['parte', { nome: a.nome, sel }]);
    passos.push(['material', { sel, usa: a.mat }]);
    passos.push(['liso', { angulo: 50, sel: { alias: `${a.nome}Paineis` } }]);
  };
  bloco(1, T.largura, D.corpoAltura, T.prof_corpo, 0, D.corpoY, D.corpoCz);
  /* sulco raso entre as portas e bolsão do painel: cortadores que atravessam o que precisam cortar */
  passos.push(['cubo', { origemId: 30, larg: m(T.sulco_largura), alt: m(D.corpoAltura + 100), prof: m(T.sulco_fundo + 20), em: [0, m(D.corpoY - 50), m(D.zFrente - T.sulco_fundo + (T.sulco_fundo + 20) / 2)] }]);
  passos.push(['cubo', { origemId: 31, larg: m(T.painel_largura), alt: m(T.painel_altura), prof: m(T.painel_fundo + 20), em: [m(T.painel_x), m(T.painel_y), m(D.zFrente - T.painel_fundo + (T.painel_fundo + 20) / 2)] }]);
  passos.push(['subtrair', { origemId: 33, solidos: [{ alias: 'corpoTodo' }, { origem: { op: 'cubo', id: 30 } }, { origem: { op: 'cubo', id: 31 } }] }]);
  marca(1, { origem: { op: 'subtrair', id: 33 } });
  bloco(3, T.pe_lado, T.pe_altura, T.pe_lado, D.peX, 0, D.peZTras); marca(3, { alias: 'peTrasDireitoTodo' });
  bloco(4, T.pe_lado, T.pe_altura, T.pe_lado, -D.peX, 0, D.peZTras); marca(4, { alias: 'peTrasEsquerdoTodo' });
  bloco(5, T.pe_lado, T.pe_altura, T.pe_lado, D.peX, 0, D.peZFrente); marca(5, { alias: 'peFrenteDireitoTodo' });
  bloco(6, T.pe_lado, T.pe_altura, T.pe_lado, -D.peX, 0, D.peZFrente); marca(6, { alias: 'peFrenteEsquerdoTodo' });
  bloco(8, T.puxador_largura, T.puxador_freezer_altura, T.puxador_prof, -T.puxador_x, T.puxador_freezer_y, D.puxadorCz); marca(8, { alias: 'puxadorEsquerdoTodo' });
  bloco(9, T.puxador_largura, T.puxador_altura, T.puxador_prof, T.puxador_x, T.puxador_geladeira_y, D.puxadorCz); marca(9, { alias: 'puxadorDireitoTodo' });
  passos.push(['cubo', { origemId: 40, larg: m(T.painel_largura), alt: m(T.painel_altura), prof: m(T.painel_fundo), em: [m(T.painel_x), m(T.painel_y), m(D.zFrente - T.painel_fundo / 2)] }]);
  passos.push(['parte', { nome: 'painel', sel: { origem: { op: 'cubo', id: 40 } } }]);
  passos.push(['material', { sel: { origem: { op: 'cubo', id: 40 } }, usa: 'carvao' }]);
  return passos;
}

export const MATERIAIS = {
  carvao: { tipo: 'liso', cor: '#2C2B2D' },
  'eletro-novo-sombra': { tipo: 'liso', cor: '#BEC7CF' },
  'pedra-clara': { tipo: 'liso', cor: '#CFCAC1' },
};

const receita = {
  meta: { nome: 'jogo-geladeira-n3', desc: 'geladeira moderna low poly de volume contínuo: duas portas lado a lado em cinza inox por um sulco vertical raso, visor escuro embutido, puxadores longos de aço de pontas arredondadas' },
  PARAMS: TABELA,
  MATERIAIS,
  ALIASES,
  TOPO: {
    origem: 'chão, no centro da pegada de 750 por 700 mm; y para cima',
    frenteDaPeca: '+z',
  },
  PLANO: {
    categoria: 'moveis',
    objeto: 'geladeira moderna cinza inox de 750 por 700 mm de pegada e cerca de 1,9 m, portas duplas lado a lado, dois puxadores verticais longos de aço e um visor escuro pequeno embutido',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura total', milimetros: 1900 },
    partes: [
      { nome: 'corpo', forma: 'volume contínuo cinza inox de 750 por 1860 por 664 mm, todas as arestas arredondadas em 70 mm, com um sulco vertical raso de 24 mm no meio separando as duas portas lado a lado e um bolsão de 130 por 80 mm na porta da esquerda, na altura dos olhos', tecnica: 'cubo com arredondarAresta e subtrair' },
      { nome: 'painel', forma: 'visor escuro simples de 130 por 80 mm, embutido rente à porta da esquerda a 1,6 m, sem dispenser', tecnica: 'cubo' },
      { nome: 'peTrasDireito', forma: 'pé curto em sombra', tecnica: 'cubo com arredondarAresta' },
      { nome: 'peTrasEsquerdo', forma: 'pé curto em sombra', tecnica: 'cubo com arredondarAresta' },
      { nome: 'peFrenteDireito', forma: 'pé curto em sombra', tecnica: 'cubo com arredondarAresta' },
      { nome: 'peFrenteEsquerdo', forma: 'pé curto em sombra', tecnica: 'cubo com arredondarAresta' },
      { nome: 'puxadorEsquerdo', forma: 'puxador vertical longo de aço (pedra-clara) de 36 por 650 mm, pontas arredondadas, ao lado do sulco, na porta da esquerda', tecnica: 'cubo com arredondarAresta' },
      { nome: 'puxadorDireito', forma: 'puxador vertical longo de aço (pedra-clara) de 36 por 650 mm, pontas arredondadas, ao lado do sulco, na porta da direita', tecnica: 'cubo com arredondarAresta' },
    ],
    criteriosDeReprovacao: ['pegada diferente de 750 por 700 mm', 'cores fora da paleta v2', 'visor ausente ou saliente', 'azul ou dispenser', 'quina viva à vista', 'grade, barra ou placa colada no tampo'],
  },
  contatos: [
    { par: ['corpo', 'painel'], motivo: 'o painel preenche o bolsão da porta, rente à face da frente' },
    { par: ['corpo', 'peTrasDireito'], motivo: 'o pé fica colado sob a face de baixo do corpo' },
    { par: ['corpo', 'peTrasEsquerdo'], motivo: 'o pé fica colado sob a face de baixo do corpo' },
    { par: ['corpo', 'peFrenteDireito'], motivo: 'o pé fica colado sob a face de baixo do corpo' },
    { par: ['corpo', 'peFrenteEsquerdo'], motivo: 'o pé fica colado sob a face de baixo do corpo' },
    { par: ['corpo', 'puxadorEsquerdo'], motivo: 'o puxador assenta na face da frente do corpo' },
    { par: ['corpo', 'puxadorDireito'], motivo: 'o puxador assenta na face da frente do corpo' },
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
