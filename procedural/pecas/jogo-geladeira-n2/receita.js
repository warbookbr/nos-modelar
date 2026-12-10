/* jogo-geladeira-n2 — geladeira branca simples e limpa para o jogo (nível 2, rascunho, estilo v2 sem quina viva).
 * Mesma pegada, origem e frente das jogo-geladeira-n1 e n3 (750 por 700 mm, frente +z). y para cima, chão em y = 0, centro da pegada em x = 0 e z = 0.
 * Um só volume de uma porta, arestas arredondadas em 180 mm, base recuada em sombra e um puxador vertical rente; sem painel e sem desgaste. */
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
  largura: 750, prof_total: 700, prof_corpo: 664,
  base_altura: 60, base_folga: 185, base_raio: 30,
  corpo_topo: 1700, corpo_chanfro: 90, paineis: 2,
  puxador_largura: 40, puxador_prof: 36, puxador_altura: 420, puxador_x: 150, puxador_y: 900, puxador_raio: 16,
};

export function derivar(T) {
  const zTras = -T.prof_total / 2;
  const zFrente = zTras + T.prof_corpo;
  return {
    zTras, zFrente, corpoY: T.base_altura,
    corpoAltura: T.corpo_topo - T.base_altura,
    corpoCz: (zTras + zFrente) / 2,
    baseLarg: T.largura - 2 * T.base_folga, baseProf: T.prof_corpo - 2 * T.base_folga,
    puxadorCz: zFrente + (T.puxador_prof - 7.908052) / 2,
  };
}

const ARESTAS = {
  2: { nome: 'base', mat: 'eletro-novo-sombra', arestas: VERTICAIS(30) },
  8: { nome: 'puxador', mat: 'eletro-novo-sombra', arestas: PONTAS(16) },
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
  const g = gaiolaDaCaixa(0, D.corpoY + D.corpoAltura / 2, D.corpoCz, T.largura / 2, D.corpoAltura / 2, T.prof_corpo / 2, T.corpo_chanfro);
  passos.push(['subdivisao', { origemId: 1, vertices: g.vertices, faces: g.faces, niveis: 1, liso: 50 }]);
  passos.push(['parte', { nome: 'corpo', sel: { origem: { op: 'subdivisao', id: 1 } } }]);
  passos.push(['material', { sel: { origem: { op: 'subdivisao', id: 1 } }, usa: 'eletro-novo' }]);
  bloco(2, D.baseLarg, T.base_altura, D.baseProf, 0, 0, D.corpoCz);
  bloco(8, T.puxador_largura, T.puxador_altura, T.puxador_prof + 7.908052, T.puxador_x, T.puxador_y, D.puxadorCz);
  return passos;
}

export const MATERIAIS = {
  'eletro-novo': { tipo: 'liso', cor: '#EEF1F3' },
  'eletro-novo-sombra': { tipo: 'liso', cor: '#BEC7CF' },
};

const receita = {
  meta: { nome: 'jogo-geladeira-n2', desc: 'geladeira branca simples e limpa low poly: uma porta, puxador vertical rente, base recuada em sombra, raio de 180 mm' },
  PARAMS: TABELA,
  MATERIAIS,
  ALIASES,
  TOPO: {
    origem: 'chão, no centro da pegada de 750 por 700 mm; y para cima',
    frenteDaPeca: '+z',
  },
  PLANO: {
    categoria: 'moveis',
    objeto: 'geladeira branca simples de 750 por 700 mm de pegada e cerca de 1,7 m, uma porta com freezer interno, um puxador vertical rente',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura total', milimetros: 1700 },
    partes: [
      { nome: 'corpo', forma: 'volume contínuo de 750 por 1640 por 664 mm, todas as arestas arredondadas em 180 mm, tampo limpo', tecnica: 'subdivisao de caixa chanfrada' },
      { nome: 'base', forma: 'base recuada de 60 mm de altura em sombra sob o corpo', tecnica: 'cubo com arredondarAresta' },
      { nome: 'puxador', forma: 'puxador vertical rente de 40 por 420 mm de pontas arredondadas na frente', tecnica: 'cubo com arredondarAresta' },
    ],
    criteriosDeReprovacao: ['pegada diferente de 750 por 700 mm', 'cores fora da paleta v2', 'painel azul ou desgaste', 'quina viva à vista'],
  },
  contatos: [
    { par: ['base', 'corpo'], motivo: 'o corpo assenta sobre a base recuada' },
    { par: ['corpo', 'puxador'], motivo: 'o puxador assenta na face da frente do corpo' },
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
