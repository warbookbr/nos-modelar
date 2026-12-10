/* jogo-porta-n3 — porta com batente e folha aberta, nível 3: branca com acabamento caprichado (rascunho fora dos gates, guia de estilo v2 do jogo).
 *
 * Peça de encaixe de um vão da casa do jogador: vão de 1000 por 2100 mm, origem no centro da base do vão, no plano do meio da parede (z = 0), frente em +z (lado de fora).
 * A pegada (vão, profundidade e giro) é a mesma nos três níveis; o nível muda só o acabamento e o material. Arestas das barras arredondadas, sem quina viva à vista. */
const m = (mm) => mm / 1000;

export const TABELA = {
  nivel: 3, largura: 1000, altura: 2100, raio: 25,
};

const NIVEIS = {
  1: { f: 80, moldura: 'madeira-escura', folha: 'terra', painel: null, macaneta: 'carvao' },
  2: { f: 80, moldura: 'madeira', folha: 'madeira-clara', painel: 'madeira', macaneta: 'madeira-escura' },
  3: { f: 90, moldura: 'branco-quente', folha: 'branco-quente', painel: 'creme', macaneta: 'amarelo' },
};

/* Origem no centro da base do vão, no plano do meio da parede (z = 0), frente da peça em +z (o lado de fora); a folha fica fechada dentro do batente, de modo que a pegada é exatamente o vão. */
export function partes(T) {
  const W = T.largura; const H = T.altura; const hx = W / 2; const c = NIVEIS[T.nivel]; const f = c.f;
  const xf = -hx + f; const xr = hx - f; const yt = H - f;
  const A = [];
  const P = (nome, mat, x, y, z, ed, forma) => A.push({ nome, mat, x, y, z, ed, forma });
  P('batenteEsq', c.moldura, [-hx, -hx + f], [0, H], [-100, 100], 'bv', 'batente do lado esquerdo, de 200 mm de profundidade, arestas da frente arredondadas');
  P('batenteDir', c.moldura, [hx - f, hx], [0, H], [-100, 100], 'bv', 'batente do lado direito, de 200 mm de profundidade, arestas da frente arredondadas');
  P('vergaPorta', c.moldura, [xf, xr], [yt, H], [-100, 100], 'bh', 'travessa de cima do batente, arestas da frente arredondadas');
  P('folha', c.folha, [xf, xr], [0, yt], [-25, 25], null, 'folha da porta de 50 mm de espessura, fechada dentro do batente');
  if (c.painel) {
    P('painelBaixo', c.painel, [xf + 120, xr - 120], [200, 900], [25, 37], null, 'painel baixo em relevo de 12 mm na face de fora da folha');
    P('painelAlto', c.painel, [xf + 120, xr - 120], [1100, yt - 150], [25, 37], null, 'painel alto em relevo de 12 mm na face de fora da folha');
  } else {
    P('travessaBaixa', 'madeira-escura', [xf + 10, xr - 10], [250, 330], [25, 50], null, 'travessa de tábua pregada na parte de baixo da folha');
    P('travessaAlta', 'madeira-escura', [xf + 10, xr - 10], [yt - 330, yt - 250], [25, 50], null, 'travessa de tábua pregada na parte de cima da folha');
  }
  P('macaneta', c.macaneta, [xr - 130, xr - 60], [1000, 1040], [25, 70], null, 'maçaneta de 45 mm de saliência perto do batente da direita');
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
  'amarelo': { tipo: 'liso', cor: '#DDB04E' },
  'branco-quente': { tipo: 'liso', cor: '#F5F2EB' },
  'carvao': { tipo: 'liso', cor: '#2C2B2D' },
  'creme': { tipo: 'liso', cor: '#E9E0CE' },
  'folha': { tipo: 'liso', cor: '#4E7A47' },
  'madeira': { tipo: 'liso', cor: '#966A4A' },
  'madeira-clara': { tipo: 'liso', cor: '#C49A72' },
  'madeira-escura': { tipo: 'liso', cor: '#634632' },
  'terra': { tipo: 'liso', cor: '#76583F' },
};

const PARTES0 = partes(TABELA);

const receita = {
  meta: { nome: 'jogo-porta-n3', desc: 'porta com batente e folha aberta, nível 3: branca com acabamento caprichado' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: { origem: 'centro da base do vão, no plano do meio da parede; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    objeto: 'porta com batente e folha aberta, nível 3: branca com acabamento caprichado, vão de 1000 por 2100 mm',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura do vão', milimetros: 2100 },
    partes: PARTES0.map((p) => ({ nome: p.nome, forma: p.forma, tecnica: p.ed ? 'arredondarAresta' : 'cubo' })),
    criteriosDeReprovacao: ['vão diferente de 1000 por 2100 mm', 'pegada diferente da dos outros níveis', 'cor fora da paleta v2', 'parte aberta ou que atravessa outra'],
  },
  contatos: [],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
