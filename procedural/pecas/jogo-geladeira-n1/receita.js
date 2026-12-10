/* jogo-geladeira-n1 — geladeira antiga para o jogo (rascunho, estilo v2 sem quina viva, volume contínuo).
 * Mesma pegada, origem e frente da jogo-geladeira-n3 (750 por 700 mm, frente +z). y para cima, chão em y = 0, centro da pegada em x = 0 e z = 0.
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

/* gaiola de uma caixa chanfrada (26 faces): a subdivisão de Catmull-Clark dela dá a caixa de cantos arredondados do ícone 3D; centro (cx, cy, cz) e meias medidas em mm, chanfro k */
function gaiolaDaCaixa(cx, cy, cz, a, b, c, k) {
  const vertices = [];
  const idx = new Map();
  const v = (sx, sy, sz, tipo) => {
    const chave = `${sx},${sy},${sz},${tipo}`;
    if (!idx.has(chave)) {
      const p = tipo === 'x' ? [sx * a, sy * (b - k), sz * (c - k)] : tipo === 'y' ? [sx * (a - k), sy * b, sz * (c - k)] : [sx * (a - k), sy * (b - k), sz * c];
      idx.set(chave, vertices.length);
      vertices.push([m(cx + p[0]), m(cy + p[1]), m(cz + p[2])]);
    }
    return idx.get(chave);
  };
  const S = [-1, 1];
  const faces = [];
  const orienta = (ids, fora) => {
    const P = ids.map((i) => vertices[i]);
    const cen = [0, 1, 2].map((e) => P.reduce((t, p) => t + p[e], 0) / P.length);
    const n = fora;
    const u = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
    const e1 = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
    const e2 = [n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]];
    const ang = (i) => { const d = [0, 1, 2].map((e) => vertices[i][e] - cen[e]); return Math.atan2(d[0] * e2[0] + d[1] * e2[1] + d[2] * e2[2], d[0] * e1[0] + d[1] * e1[1] + d[2] * e1[2]); };
    return [...ids].sort((p, q) => ang(p) - ang(q));
  };
  /* as 6 faces grandes */
  for (const sx of S) faces.push(orienta(S.flatMap((sy) => S.map((sz) => v(sx, sy, sz, 'x'))), [sx, 0, 0]));
  for (const sy of S) faces.push(orienta(S.flatMap((sx) => S.map((sz) => v(sx, sy, sz, 'y'))), [0, sy, 0]));
  for (const sz of S) faces.push(orienta(S.flatMap((sx) => S.map((sy) => v(sx, sy, sz, 'z'))), [0, 0, sz]));
  /* as 12 faces das arestas: duas arestas de cada tipo de par de eixos */
  for (const sy of S) for (const sz of S) faces.push(orienta(S.flatMap((sx) => [v(sx, sy, sz, 'y'), v(sx, sy, sz, 'z')]), [0, sy, sz]));
  for (const sx of S) for (const sz of S) faces.push(orienta(S.flatMap((sy) => [v(sx, sy, sz, 'x'), v(sx, sy, sz, 'z')]), [sx, 0, sz]));
  for (const sx of S) for (const sy of S) faces.push(orienta(S.flatMap((sz) => [v(sx, sy, sz, 'x'), v(sx, sy, sz, 'y')]), [sx, sy, 0]));
  /* os 8 cantos */
  for (const sx of S) for (const sy of S) for (const sz of S) faces.push(orienta([v(sx, sy, sz, 'x'), v(sx, sy, sz, 'y'), v(sx, sy, sz, 'z')], [sx, sy, sz]));
  return { vertices, faces };
}


export const TABELA = {
  largura: 750, prof_total: 700, prof_corpo: 640,
  corpo_y: 100, pe_altura: 124.252448, pe_lado: 80, pe_recuo: 130, pe_raio: 30,
  calco_altura: 30, calco_lado: 120,
  corpo_altura: 1350, corpo_chanfro: 130,
  puxador_largura: 140, puxador_altura: 60, puxador_prof: 60, puxador_x: 40, puxador_y: 900, puxador_raio: 28,
  paineis: 2,
};

export function derivar(T) {
  const zTras = -T.prof_total / 2;
  const zFrente = zTras + T.prof_corpo;
  return {
    zTras, zFrente, corpoY: T.corpo_y,
    corpoCz: (zTras + zFrente) / 2,
    peX: T.largura / 2 - T.pe_recuo - T.pe_lado / 2,
    peZFrente: zFrente - T.pe_recuo - T.pe_lado / 2,
    peZTras: zTras + T.pe_recuo + T.pe_lado / 2,
    puxadorCz: zFrente + (T.puxador_prof - 5.849997) / 2,
  };
}

const ARESTAS = {
  3: { nome: 'peTrasDireito', mat: 'carvao', arestas: VERTICAIS(30) },
  4: { nome: 'peTrasEsquerdo', mat: 'carvao', arestas: VERTICAIS(30) },
  5: { nome: 'peFrenteDireito', mat: 'carvao', arestas: VERTICAIS(30) },
  6: { nome: 'peFrenteEsquerdo', mat: 'carvao', arestas: VERTICAIS(30) },
  7: { nome: 'calco', mat: 'madeira', arestas: VERTICAIS(30) },
  8: { nome: 'puxador', mat: 'pedra-clara', arestas: PONTAS(28) },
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
        origemId: 100 * id + k, raio: m(raio), paineis: T.paineis,
        sel: { origem: { op: 'cubo', id }, onde: { alvo: 'aresta', normal: { dir, ate: 5 }, extremo: { eixo, lado } } },
      }]);
    });
    passos.push(['parte', { nome: a.nome, sel: { alias: `${a.nome}Todo` } }]);
    passos.push(['material', { sel: { alias: `${a.nome}Todo` }, usa: a.mat }]);
    passos.push(['liso', { angulo: 50, sel: { alias: `${a.nome}Paineis` } }]);
  };
  const g = gaiolaDaCaixa(0, D.corpoY + T.corpo_altura / 2, D.corpoCz, T.largura / 2, T.corpo_altura / 2, T.prof_corpo / 2, T.corpo_chanfro);
  passos.push(['subdivisao', { origemId: 1, vertices: g.vertices, faces: g.faces, niveis: 1, liso: 50 }]);
  passos.push(['parte', { nome: 'corpo', sel: { origem: { op: 'subdivisao', id: 1 } } }]);
  passos.push(['material', { sel: { origem: { op: 'subdivisao', id: 1 } }, usa: 'eletro-velho' }]);
  bloco(3, T.pe_lado, T.pe_altura, T.pe_lado, D.peX, 0, D.peZTras);
  bloco(4, T.pe_lado, T.pe_altura, T.pe_lado, -D.peX, 0, D.peZTras);
  bloco(5, T.pe_lado, T.pe_altura, T.pe_lado, D.peX, 0, D.peZFrente);
  bloco(6, T.pe_lado, T.pe_altura - T.calco_altura, T.pe_lado, -D.peX, T.calco_altura, D.peZFrente);
  bloco(7, T.calco_lado, T.calco_altura, T.calco_lado, -D.peX, 0, D.peZFrente);
  bloco(8, T.puxador_largura, T.puxador_altura, T.puxador_prof + 5.849997, T.puxador_x, T.puxador_y, D.puxadorCz);
  return passos;
}

export const MATERIAIS = {
  'eletro-velho': { tipo: 'liso', cor: '#DDD2B4' },
    'pedra-clara': { tipo: 'liso', cor: '#CFCAC1' },
  carvao: { tipo: 'liso', cor: '#2C2B2D' },
  madeira: { tipo: 'liso', cor: '#966A4A' },
};

const receita = {
  meta: { nome: 'jogo-geladeira-n1', desc: 'geladeira antiga low poly de volume contínuo e cantos bem arredondados: porta única, puxador curto e grosso, pezinhos e calço de madeira' },
  PARAMS: TABELA,
  MATERIAIS,
  ALIASES,
  TOPO: {
    origem: 'chão, no centro da pegada de 750 por 700 mm; y para cima',
    frenteDaPeca: '+z',
  },
  PLANO: {
    categoria: 'moveis',
    objeto: 'geladeira antiga de 750 por 700 mm de pegada e cerca de 1,45 m de altura, uma porta, puxador curto e grosso, cantos bem arredondados',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura total', milimetros: 1450 },
    partes: [
      { nome: 'corpo', forma: 'volume contínuo de 750 por 1350 por 640 mm (corpo e porta juntos), todas as arestas arredondadas em 220 mm, topo abaulado, tampo limpo', tecnica: 'cubo com arredondarAresta' },
      { nome: 'peTrasDireito', forma: 'perna escura de 80 por 100 mm', tecnica: 'cubo com arredondarAresta' },
      { nome: 'peTrasEsquerdo', forma: 'perna escura de 80 por 100 mm', tecnica: 'cubo com arredondarAresta' },
      { nome: 'peFrenteDireito', forma: 'perna escura de 80 por 100 mm', tecnica: 'cubo com arredondarAresta' },
      { nome: 'peFrenteEsquerdo', forma: 'perna escura mais baixa sobre o calço', tecnica: 'cubo com arredondarAresta' },
      { nome: 'calco', forma: 'bloco de madeira sob o pé frontal esquerdo', tecnica: 'cubo com arredondarAresta' },
      { nome: 'puxador', forma: 'puxador horizontal grosso de pedra-clara de 140 por 60 por 60 mm, pontas arredondadas', tecnica: 'cubo com arredondarAresta' },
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
