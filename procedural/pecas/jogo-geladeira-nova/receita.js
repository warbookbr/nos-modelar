/* jogo-geladeira-nova — geladeira moderna para o jogo (rascunho, estilo v2 sem quina viva).
 * Mesma pegada, origem e frente da jogo-geladeira-velha (750 por 700 mm, frente +z). y para cima, chão em y = 0, centro da pegada em x = 0 e z = 0.
 * Linhas mais retas (raio de 40 mm no corpo), freezer em cima e geladeira embaixo, painel azul de dispenser, puxadores tubulares e friso em sombra. */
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
  largura: 750, prof_total: 700, prof_corpo: 576,
  base_altura: 90, base_folga: 30,
  corpo_topo: 1780, corpo_raio: 40,
  porta_espessura: 64, porta_folga_lado: 30, porta_raio: 30,
  freezer_y0: 1205, freezer_y1: 1740,
  geladeira_y0: 125, geladeira_y1: 1165,
  friso_raio: 18,
  puxador_raio: 30, puxador_altura: 400, puxador_x: 270, puxador_folga: 60,
  painel_largura: 200, painel_altura: 260, painel_espessura: 60, painel_raio: 28, painel_x: -130, painel_folga_topo: 100,
  grade_largura: 520, grade_altura: 70, grade_prof: 110, grade_recuo: 30, grade_raio: 30,
  paineis: 2, corpo_paineis: 4,
};

export function derivar(T) {
  const zTras = -T.prof_total / 2;
  const zFrente = zTras + T.prof_corpo;
  const corpoY = T.base_altura;
  return {
    zTras, zFrente, corpoY,
    corpoAltura: T.corpo_topo - corpoY,
    corpoCz: (zTras + zFrente) / 2,
    baseLarg: T.largura - 2 * T.base_folga, baseProf: T.prof_corpo - 2 * T.base_folga,
    portaLarg: T.largura - 2 * T.porta_folga_lado,
    freezerAlt: T.freezer_y1 - T.freezer_y0,
    geladeiraAlt: T.geladeira_y1 - T.geladeira_y0,
    portaCz: zFrente + T.porta_espessura / 2,
    zPortaFrente: zFrente + T.porta_espessura,
    puxadorZ: zFrente + T.porta_espessura + T.puxador_raio,
    painelCz: zFrente + T.porta_espessura + T.painel_espessura / 2,
    gradeCz: zTras + T.grade_recuo + T.grade_prof / 2,
  };
}

const ARESTAS = {
  1: { nome: 'corpo', mat: 'eletro-novo', arestas: [...VERTICAIS, ...TOPO_ARESTAS, ...BASE_ARESTAS] },
  2: { nome: 'base', mat: 'eletro-novo-sombra', arestas: VERTICAIS },
  3: { nome: 'portaFreezer', mat: 'eletro-novo', arestas: FRENTE_ARESTAS },
  4: { nome: 'portaGeladeira', mat: 'eletro-novo', arestas: FRENTE_ARESTAS },
  5: { nome: 'painel', mat: 'azul', arestas: FRENTE_ARESTAS },
  6: { nome: 'grade', mat: 'eletro-novo-sombra', arestas: [...VERTICAIS, ...TOPO_ARESTAS] },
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
  const tubo = (id, nome, material, pontos, raio) => {
    const sel = { origem: { op: 'friso', id } };
    passos.push(['friso', { origemId: id, linha: { nome, pontos: pontos.map((p) => p.map(m)) }, normal: FRENTE, perfil: { circulo: { raio: m(raio) } }, segmentosArco: 2 }]);
    passos.push(['parte', { nome, sel }]);
    passos.push(['material', { sel, usa: material }]);
    passos.push(['liso', { angulo: 50, sel }]);
  };
  bloco(1, T.largura, D.corpoAltura, T.prof_corpo, 0, D.corpoY, D.corpoCz, T.corpo_raio);
  bloco(2, D.baseLarg, T.base_altura, D.baseProf, 0, 0, D.corpoCz, 30);
  bloco(3, D.portaLarg, D.freezerAlt, T.porta_espessura, 0, T.freezer_y0, D.portaCz, T.porta_raio);
  bloco(4, D.portaLarg, D.geladeiraAlt, T.porta_espessura, 0, T.geladeira_y0, D.portaCz, T.porta_raio);
  bloco(5, T.painel_largura, T.painel_altura, T.painel_espessura, T.painel_x, T.freezer_y1 - T.painel_folga_topo - T.painel_altura, D.painelCz, T.painel_raio);
  bloco(6, T.grade_largura, T.grade_altura, T.grade_prof, 0, T.corpo_topo, D.gradeCz, T.grade_raio);
  /* friso: tubo horizontal em sombra no vão entre as portas */
  const yf = (T.geladeira_y1 + T.freezer_y0) / 2;
  tubo(20, 'friso', 'eletro-novo-sombra', [[-(D.portaLarg / 2 - 30), yf, D.zFrente + T.friso_raio], [D.portaLarg / 2 - 30, yf, D.zFrente + T.friso_raio]], T.friso_raio);
  tubo(21, 'puxadorFreezer', 'eletro-novo-sombra', [[T.puxador_x, T.freezer_y0 + T.puxador_folga, D.puxadorZ], [T.puxador_x, T.freezer_y0 + T.puxador_folga + T.puxador_altura, D.puxadorZ]], T.puxador_raio);
  tubo(22, 'puxadorGeladeira', 'eletro-novo-sombra', [[T.puxador_x, T.geladeira_y1 - T.puxador_folga - T.puxador_altura, D.puxadorZ], [T.puxador_x, T.geladeira_y1 - T.puxador_folga, D.puxadorZ]], T.puxador_raio);
  return passos;
}

export const MATERIAIS = {
  'eletro-novo': { tipo: 'liso', cor: '#EEF1F3' },
  'eletro-novo-sombra': { tipo: 'liso', cor: '#BEC7CF' },
  azul: { tipo: 'liso', cor: '#3D6FC4' },
};

const receita = {
  meta: { nome: 'jogo-geladeira-nova', desc: 'geladeira moderna low poly sem quina viva: freezer em cima, duas portas, puxadores tubulares, painel azul de dispenser e friso sombra' },
  PARAMS: TABELA,
  MATERIAIS,
  ALIASES,
  TOPO: {
    origem: 'chão, no centro da pegada de 750 por 700 mm; y para cima',
    frenteDaPeca: '+z',
  },
  PLANO: {
    categoria: 'moveis',
    objeto: 'geladeira moderna de 750 por 700 mm de pegada e cerca de 1,85 m, duas portas, puxadores tubulares, painel azul, arestas arredondadas',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura total', milimetros: 1850 },
    partes: [
      { nome: 'corpo', forma: 'caixa de 750 por 1690 por 576 mm com as arestas arredondadas em 40 mm', tecnica: 'cubo com arredondarAresta' },
      { nome: 'base', forma: 'rodapé recuado em sombra sob o corpo', tecnica: 'cubo com arredondarAresta' },
      { nome: 'portaFreezer', forma: 'porta do freezer de 690 por 545 mm, frente arredondada em 30 mm', tecnica: 'cubo com arredondarAresta' },
      { nome: 'portaGeladeira', forma: 'porta da geladeira de 690 por 1040 mm, frente arredondada em 30 mm', tecnica: 'cubo com arredondarAresta' },
      { nome: 'painel', forma: 'painel azul de dispenser de 200 por 260 mm na porta do freezer', tecnica: 'cubo com arredondarAresta' },
      { nome: 'friso', forma: 'tubo horizontal em sombra no vão entre as portas', tecnica: 'friso com perfil circulo' },
      { nome: 'puxadorFreezer', forma: 'tubo vertical de 60 mm de diâmetro e 400 mm na porta do freezer', tecnica: 'friso com perfil circulo' },
      { nome: 'puxadorGeladeira', forma: 'tubo vertical de 60 mm de diâmetro e 400 mm na porta da geladeira', tecnica: 'friso com perfil circulo' },
      { nome: 'grade', forma: 'grade traseira sombra de 520 por 70 por 110 mm sobre o topo', tecnica: 'cubo com arredondarAresta' },
    ],
    criteriosDeReprovacao: ['pegada diferente de 750 por 700 mm', 'cores fora da paleta v2', 'painel azul ausente', 'quina viva à vista'],
  },
  contatos: [
    { par: ['base', 'corpo'], motivo: 'o corpo assenta sobre o rodapé recuado' },
    { par: ['corpo', 'portaFreezer'], motivo: 'a porta do freezer assenta na frente do corpo' },
    { par: ['corpo', 'portaGeladeira'], motivo: 'a porta da geladeira assenta na frente do corpo' },
    { par: ['portaFreezer', 'puxadorFreezer'], motivo: 'o tubo do puxador encosta na face da porta do freezer' },
    { par: ['portaGeladeira', 'puxadorGeladeira'], motivo: 'o tubo do puxador encosta na face da porta da geladeira' },
    { par: ['corpo', 'friso'], motivo: 'o tubo do friso encosta na frente do corpo, no vão entre as portas' },
    { par: ['portaFreezer', 'painel'], motivo: 'o painel azul assenta na face da porta do freezer' },
    { par: ['corpo', 'grade'], motivo: 'a grade assenta no topo do corpo, atrás' },
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
