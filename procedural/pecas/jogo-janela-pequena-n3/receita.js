/* jogo-janela-pequena-n3 — janela pequena do banheiro com moldura e vidro, nível 3: branca com acabamento caprichado (rascunho fora dos gates, guia de estilo v2 do jogo).
 *
 * Peça de encaixe de um vão da casa do jogador: vão de 800 por 800 mm, origem no centro da base do vão, no plano do meio da parede (z = 0), frente em +z (lado de fora).
 * A pegada (vão, profundidade e giro) é a mesma nos três níveis; o nível muda só o acabamento e o material. Arestas das barras arredondadas, sem quina viva à vista. */
const m = (mm) => mm / 1000;

export const TABELA = {
  nivel: 3, largura: 800, altura: 800, raio: 18, nv3: 1,
};

const NIVEIS = {
  1: { f: 70, m: 50, moldura: 'madeira-escura', ripa: 'terra', peitoril: false },
  2: { f: 80, m: 60, moldura: 'madeira-clara', peitoril: false },
  3: { f: 90, m: 36, moldura: 'branco-quente', peitoril: true },
};

/* Origem no centro da base do vão, no plano do meio da parede (z = 0), frente da peça em +z (o lado de fora). Cada parte: nome, material, faixas x, y e z em mm, tipo de aresta. */
export function partes(T) {
  const W = T.largura; const H = T.altura; const hx = W / 2; const c = NIVEIS[T.nivel]; const f = c.f; const mu = c.m;
  const zf = 100; const yb = c.peitoril ? f + 40 : f; const zb = zf;
  const xi0 = -hx + f; const xi1 = hx - f; const yi0 = yb; const yi1 = H - f; const yh = (yi0 + yi1) / 2;
  const nv = T.nivel === 3 ? T.nv3 : 1;
  const A = [];
  const P = (nome, mat, x, y, z, ed, forma) => A.push({ nome, mat, x, y, z, ed, forma });
  P('barraBaixo', c.moldura, [-hx, hx], [0, yb], [-zb, zb], 'bh', c.peitoril ? 'peitoril branco mais alto, arestas da frente arredondadas' : 'barra de baixo do caixilho de madeira, arestas da frente arredondadas');
  P('barraCima', c.moldura, [-hx, hx], [H - f, H], [-zf, zf], 'bh', 'barra de cima do caixilho, arestas da frente arredondadas');
  P('barraEsq', c.moldura, [-hx, -hx + f], [yb, H - f], [-zf, zf], 'bv', 'barra do lado esquerdo do caixilho, arestas da frente arredondadas');
  P('barraDir', c.moldura, [hx - f, hx], [yb, H - f], [-zf, zf], 'bv', 'barra do lado direito do caixilho, arestas da frente arredondadas');
  P('travessa', c.moldura, [xi0, xi1], [yh - mu / 2, yh + mu / 2], [0, 45], null, 'travessa horizontal do caixilho, na frente do vidro');
  const gy0 = T.nivel === 1 ? yh + mu / 2 : yi0;
  P('vidro', 'agua-clara', [xi0, xi1], [gy0, yi1], [-10, 0], null, 'vidraça fina de água clara atrás das travessas');
  for (let k = 1; k <= nv; k++) {
    const xc = xi0 + (k * (xi1 - xi0)) / (nv + 1);
    P('montante' + k + 'Alto', c.moldura, [xc - mu / 2, xc + mu / 2], [yh + mu / 2, yi1], [0, 45], null, 'montante vertical do caixilho, metade de cima');
    if (T.nivel !== 1) P('montante' + k + 'Baixo', c.moldura, [xc - mu / 2, xc + mu / 2], [yi0, yh - mu / 2], [0, 45], null, 'montante vertical do caixilho, metade de baixo');
  }
  if (T.nivel === 1) {
    const hL = yh - mu / 2 - yi0;
    P('tabuaBaixa', c.ripa, [xi0, xi1], [yi0 + 8, yi0 + 8 + (hL - 24) / 2], [-15, 25], null, 'tábua pregada atravessando a metade de baixo do vão');
    P('tabuaAlta', c.ripa, [xi0, xi1 - 70], [yi0 + 16 + (hL - 24) / 2, yh - mu / 2 - 8], [-15, 25], null, 'tábua pregada mais curta, com folga numa ponta, na metade de baixo do vão');
  }
  return A;
}

const BARRA_H = [[0, 1, 1], [0, -1, 1]];
const BARRA_V = [[1, 0, 1], [-1, 0, 1]];
const ARESTAS = { bh: BARRA_H, bv: BARRA_V };

/* A aresta entre duas faces de uma caixa: a normal da primeira face não nula de `dir` e o extremo da segunda (a aresta fica no plano máximo ou mínimo daquele eixo). */
function ondeDaAresta(dir) {
  const eixos = ['x', 'y', 'z']; const k = dir.map((v, i) => (v !== 0 ? i : -1)).filter((i) => i >= 0);
  const [a, b] = k; const normal = [0, 0, 0]; normal[a] = dir[a];
  return { alvo: 'aresta', normal: { dir: normal, ate: 5 }, extremo: { eixo: eixos[b], lado: dir[b] > 0 ? 'max' : 'min' } };
}

export function gerarPassos(T) {
  const passos = [];
  partes(T).forEach((p, i) => {
    const id = i + 1;
    const [x0, x1] = p.x; const [y0, y1] = p.y; const [z0, z1] = p.z;
    passos.push(['cubo', { origemId: id, larg: m(x1 - x0), alt: m(y1 - y0), prof: m(z1 - z0), em: [m((x0 + x1) / 2), m(y0), m((z0 + z1) / 2)] }]);
    const origens = [{ op: 'cubo', id }];
    (p.ed ? ARESTAS[p.ed] : []).forEach((dir, k) => {
      const oid = id * 100 + k + 1;
      passos.push(['arredondarAresta', { origemId: oid, sel: { origem: { op: 'cubo', id }, onde: ondeDaAresta(dir) }, raio: m(T.raio), paineis: 2 }]);
      origens.push({ op: 'arredondarAresta', id: oid });
    });
    origens.forEach((origem, k) => {
      passos.push(['parte', { nome: p.nome, sel: { origem } }]);
      passos.push(['material', { sel: { origem }, usa: p.mat }]);
      if (k > 0 || p.liso) passos.push(['liso', { sel: { origem } }]);
    });
  });
  return passos;
}

export const MATERIAIS = {
  'agua-clara': { tipo: 'liso', cor: '#A7CFD8' },
  'branco-quente': { tipo: 'liso', cor: '#F5F2EB' },
  'madeira-clara': { tipo: 'liso', cor: '#C49A72' },
  'madeira-escura': { tipo: 'liso', cor: '#634632' },
  'terra': { tipo: 'liso', cor: '#76583F' },
};

const PARTES0 = partes(TABELA);

const receita = {
  meta: { nome: 'jogo-janela-pequena-n3', desc: 'janela pequena do banheiro com moldura e vidro, nível 3: branca com acabamento caprichado' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: { origem: 'centro da base do vão, no plano do meio da parede; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    objeto: 'janela pequena do banheiro com moldura e vidro, nível 3: branca com acabamento caprichado, vão de 800 por 800 mm',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura do vão', milimetros: 800 },
    partes: PARTES0.map((p) => ({ nome: p.nome, forma: p.forma, tecnica: p.ed ? 'arredondarAresta' : 'cubo' })),
    criteriosDeReprovacao: ['vão diferente de 800 por 800 mm', 'pegada diferente da dos outros níveis', 'cor fora da paleta v2', 'parte aberta ou que atravessa outra'],
  },
  contatos: [],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
