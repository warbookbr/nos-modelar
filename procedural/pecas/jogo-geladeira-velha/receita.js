/* jogo-geladeira-velha — geladeira antiga para o jogo (rascunho, estilo v2 sem quina viva).
 * Mesma pegada, origem e frente da jogo-geladeira-nova (750 por 700 mm, frente +z). y para cima, chão em y = 0, centro da pegada em x = 0 e z = 0.
 * Todas as arestas à vista são arredondadas (arredondarAresta) e o puxador é um tubo redondo; só os painéis arredondados levam sombreado suave (liso).
 * Desgaste legível: a porta está deslocada para o lado e para baixo, e o pé da frente à esquerda está calçado com um bloco de madeira. */
const m = (mm) => mm / 1000;
const CIMA = [0, 1, 0];
const BAIXO = [0, -1, 0];
const FRENTE = [0, 0, 1];
const TRAS = [0, 0, -1];
const VERTICAIS = [[FRENTE, 'x', 'max'], [FRENTE, 'x', 'min'], [TRAS, 'x', 'max'], [TRAS, 'x', 'min']];
const TOPO_ARESTAS = [[CIMA, 'x', 'max'], [CIMA, 'x', 'min'], [CIMA, 'z', 'max'], [CIMA, 'z', 'min']];
const BASE_ARESTAS = [[BAIXO, 'x', 'max'], [BAIXO, 'x', 'min'], [BAIXO, 'z', 'max'], [BAIXO, 'z', 'min']];
const FRENTE_ARESTAS = [[FRENTE, 'x', 'max'], [FRENTE, 'x', 'min'], [FRENTE, 'y', 'max'], [FRENTE, 'y', 'min']];

export const TABELA = {
  largura: 750, prof_total: 700, prof_corpo: 570,
  pe_altura: 45, pe_lado: 80, pe_recuo: 40,
  calco_altura: 30, calco_lado: 110,
  base_altura: 50, base_folga: 40,
  corpo_altura: 1435, corpo_raio: 80,
  porta_espessura: 70, porta_folga: 40, porta_raio: 30, porta_desvio_x: 18, porta_desvio_y: -22, porta_topo_folga: 30,
  puxador_raio: 30, puxador_altura: 600, puxador_x: 270, puxador_y: 450,
  div_raio: 15, div_y: 1160,
  grade_largura: 520, grade_altura: 70, grade_prof: 110, grade_recuo: 30, grade_raio: 30,
  paineis: 2, corpo_paineis: 4,
};

export function derivar(T) {
  const zTras = -T.prof_total / 2;
  const zCorpoFrente = zTras + T.prof_corpo;
  const corpoY = T.pe_altura + T.base_altura;
  const topoCorpo = corpoY + T.corpo_altura;
  return {
    zTras, zCorpoFrente, corpoY, topoCorpo,
    corpoCz: (zTras + zCorpoFrente) / 2,
    baseLarg: T.largura - 2 * T.base_folga, baseProf: T.prof_corpo - 2 * T.base_folga,
    portaLarg: T.largura - 2 * T.porta_folga,
    portaAlt: T.corpo_altura - 2 * T.porta_folga - T.porta_topo_folga,
    portaCz: zCorpoFrente + T.porta_espessura / 2,
    portaY: corpoY + T.porta_folga + T.porta_desvio_y,
    peX: T.largura / 2 - T.pe_recuo - T.pe_lado / 2,
    peZFrente: zCorpoFrente - T.pe_recuo - T.pe_lado / 2,
    peZTras: zTras + T.pe_recuo + T.pe_lado / 2,
    puxadorZ: zCorpoFrente + T.porta_espessura + T.puxador_raio,
    gradeCz: zTras + T.grade_recuo + T.grade_prof / 2,
  };
}

/* um cubo por parte, com as arestas arredondadas que a lista diz; ids de arredondamento a partir de 100 * id */
const ARESTAS = {
  1: { nome: 'corpo', mat: 'eletro-velho', arestas: [...VERTICAIS, ...TOPO_ARESTAS, ...BASE_ARESTAS] },
  2: { nome: 'base', mat: 'carvao', arestas: VERTICAIS },
  3: { nome: 'peTrasDireito', mat: 'carvao', arestas: VERTICAIS },
  4: { nome: 'peTrasEsquerdo', mat: 'carvao', arestas: VERTICAIS },
  5: { nome: 'peFrenteDireito', mat: 'carvao', arestas: VERTICAIS },
  6: { nome: 'peFrenteEsquerdo', mat: 'carvao', arestas: VERTICAIS },
  7: { nome: 'calco', mat: 'madeira', arestas: VERTICAIS },
  8: { nome: 'porta', mat: 'eletro-velho', arestas: FRENTE_ARESTAS },
  9: { nome: 'grade', mat: 'carvao', arestas: [...VERTICAIS, ...TOPO_ARESTAS] },
};

export const ALIASES = Object.entries(ARESTAS).flatMap(([id, a]) => {
  const arr = a.arestas.map((_, k) => ({ origem: { op: 'arredondarAresta', id: 100 * Number(id) + k } }));
  return [[`${a.nome}Paineis`, { unir: arr }], [`${a.nome}Todo`, { unir: [{ origem: { op: 'cubo', id: Number(id) } }, ...arr] }]];
});

export function gerarPassos(T) {
  const D = derivar(T);
  const passos = [];
  const bloco = (id, larg, alt, prof, x, y, z, raio) => {
    const a = ARESTAS[id];
    passos.push(['cubo', { origemId: id, larg: m(larg), alt: m(alt), prof: m(prof), em: [m(x), m(y), m(z)] }]);
    a.arestas.forEach(([dir, eixo, lado], k) => {
      passos.push(['arredondarAresta', {
        origemId: 100 * id + k, raio: m(raio), paineis: id === 1 ? T.corpo_paineis : T.paineis,
        sel: { origem: { op: 'cubo', id }, onde: { alvo: 'aresta', normal: { dir, ate: 5 }, extremo: { eixo, lado } } },
      }]);
    });
    passos.push(['parte', { nome: a.nome, sel: { alias: `${a.nome}Todo` } }]);
    passos.push(['material', { sel: { alias: `${a.nome}Todo` }, usa: a.mat }]);
    passos.push(['liso', { angulo: 50, sel: { alias: `${a.nome}Paineis` } }]);
  };
  bloco(1, T.largura, T.corpo_altura, T.prof_corpo, 0, D.corpoY, D.corpoCz, T.corpo_raio);
  bloco(2, D.baseLarg, T.base_altura, D.baseProf, 0, T.pe_altura, D.corpoCz, 30);
  bloco(3, T.pe_lado, T.pe_altura, T.pe_lado, D.peX, 0, D.peZTras, 30);
  bloco(4, T.pe_lado, T.pe_altura, T.pe_lado, -D.peX, 0, D.peZTras, 30);
  bloco(5, T.pe_lado, T.pe_altura, T.pe_lado, D.peX, 0, D.peZFrente, 30);
  bloco(6, T.pe_lado, T.pe_altura - T.calco_altura, T.pe_lado, -D.peX, T.calco_altura, D.peZFrente, 30);
  bloco(7, T.calco_lado, T.calco_altura, T.calco_lado, -D.peX, 0, D.peZFrente, 30);
  bloco(8, D.portaLarg, D.portaAlt, T.porta_espessura, T.porta_desvio_x, D.portaY, D.portaCz, T.porta_raio);
  bloco(9, T.grade_largura, T.grade_altura, T.grade_prof, 0, D.topoCorpo, D.gradeCz, T.grade_raio);
  /* puxador: tubo redondo vertical sobre a porta, de seção circular com 2 segmentos por quarto */
  const px = T.puxador_x + T.porta_desvio_x;
  const y0 = D.corpoY + T.puxador_y + T.porta_desvio_y;
  passos.push(['friso', {
    origemId: 20, linha: { nome: 'puxador', pontos: [[m(px), m(y0), m(D.puxadorZ)], [m(px), m(y0 + T.puxador_altura), m(D.puxadorZ)]] },
    normal: FRENTE, perfil: { circulo: { raio: m(T.puxador_raio) } }, segmentosArco: 2,
  }]);
  passos.push(['parte', { nome: 'puxador', sel: { origem: { op: 'friso', id: 20 } } }]);
  passos.push(['material', { sel: { origem: { op: 'friso', id: 20 } }, usa: 'eletro-velho-sombra' }]);
  passos.push(['liso', { angulo: 50, sel: { origem: { op: 'friso', id: 20 } } }]);
  /* divisória do freezer: tubo fino horizontal sobre a porta, em sombra */
  const yd = D.corpoY + T.div_y + T.porta_desvio_y;
  const zd = D.zCorpoFrente + T.porta_espessura + T.div_raio;
  const xd = D.portaLarg / 2 - 40;
  passos.push(['friso', {
    origemId: 21, linha: { nome: 'divisoria', pontos: [[m(T.porta_desvio_x - xd), m(yd), m(zd)], [m(T.porta_desvio_x + xd), m(yd), m(zd)]] },
    normal: FRENTE, perfil: { circulo: { raio: m(T.div_raio) } }, segmentosArco: 2,
  }]);
  passos.push(['parte', { nome: 'divisoria', sel: { origem: { op: 'friso', id: 21 } } }]);
  passos.push(['material', { sel: { origem: { op: 'friso', id: 21 } }, usa: 'eletro-velho-sombra' }]);
  passos.push(['liso', { angulo: 50, sel: { origem: { op: 'friso', id: 21 } } }]);
  return passos;
}

export const MATERIAIS = {
  'eletro-velho': { tipo: 'liso', cor: '#E6D8A8' },
  'eletro-velho-sombra': { tipo: 'liso', cor: '#B9A77A' },
  carvao: { tipo: 'liso', cor: '#2F2A2B' },
  madeira: { tipo: 'liso', cor: '#B06B3A' },
};

const receita = {
  meta: { nome: 'jogo-geladeira-velha', desc: 'geladeira antiga low poly sem quina viva: porta única desalinhada, puxador tubular, pé calçado com madeira, grade traseira no topo' },
  PARAMS: TABELA,
  MATERIAIS,
  ALIASES,
  TOPO: {
    origem: 'chão, no centro da pegada de 750 por 700 mm; y para cima',
    frenteDaPeca: '+z',
  },
  PLANO: {
    categoria: 'moveis',
    objeto: 'geladeira antiga de 750 por 700 mm de pegada e cerca de 1,6 m de altura, uma porta, puxador tubular vertical, arestas arredondadas',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura total', milimetros: 1600 },
    partes: [
      { nome: 'corpo', forma: 'caixa de 750 por 1435 por 570 mm com as arestas verticais, de cima e de baixo arredondadas em 80 mm', tecnica: 'cubo com arredondarAresta' },
      { nome: 'base', forma: 'sapata escura recuada sob o corpo', tecnica: 'cubo com arredondarAresta' },
      { nome: 'peTrasDireito', forma: 'pé curto escuro de cantos arredondados', tecnica: 'cubo com arredondarAresta' },
      { nome: 'peTrasEsquerdo', forma: 'pé curto escuro de cantos arredondados', tecnica: 'cubo com arredondarAresta' },
      { nome: 'peFrenteDireito', forma: 'pé curto escuro de cantos arredondados', tecnica: 'cubo com arredondarAresta' },
      { nome: 'peFrenteEsquerdo', forma: 'pé curto escuro, mais baixo, sobre o calço', tecnica: 'cubo com arredondarAresta' },
      { nome: 'calco', forma: 'bloco de madeira sob o pé frontal esquerdo', tecnica: 'cubo com arredondarAresta' },
      { nome: 'porta', forma: 'porta única de 70 mm com a frente arredondada em 30 mm, deslocada 18 mm para o lado e 22 mm para baixo', tecnica: 'cubo com arredondarAresta' },
      { nome: 'puxador', forma: 'tubo redondo vertical de 60 mm de diâmetro e 600 mm de comprimento sobre a porta', tecnica: 'friso com perfil circulo' },
      { nome: 'divisoria', forma: 'tubo fino horizontal em sombra sobre a porta, marcando o freezer', tecnica: 'friso com perfil circulo' },
      { nome: 'grade', forma: 'grade traseira escura de 520 por 70 por 110 mm sobre o corpo, arredondada em 30 mm', tecnica: 'cubo com arredondarAresta' },
    ],
    criteriosDeReprovacao: ['pegada diferente de 750 por 700 mm', 'cores fora da paleta v2', 'porta alinhada e sem calço (sem desgaste legível)', 'quina viva à vista'],
  },
  contatos: [
    { par: ['base', 'corpo'], motivo: 'o corpo assenta sobre a sapata recuada' },
    { par: ['base', 'peTrasDireito'], motivo: 'o pé fica colado sob a face de baixo da base' },
    { par: ['base', 'peTrasEsquerdo'], motivo: 'o pé fica colado sob a face de baixo da base' },
    { par: ['base', 'peFrenteDireito'], motivo: 'o pé fica colado sob a face de baixo da base' },
    { par: ['base', 'peFrenteEsquerdo'], motivo: 'o pé fica colado sob a face de baixo da base' },
    { par: ['calco', 'peFrenteEsquerdo'], motivo: 'o pé assenta sobre o calço de madeira' },
    { par: ['corpo', 'grade'], motivo: 'a grade assenta no topo do corpo, atrás' },
    { par: ['corpo', 'porta'], motivo: 'a porta assenta na frente do corpo' },
    { par: ['porta', 'divisoria'], motivo: 'o tubo da divisória encosta na face da porta' },
    { par: ['porta', 'puxador'], motivo: 'o tubo do puxador encosta na face da porta' },
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
