/* jogo-casa-jogador-fachada — parte alta das paredes da frente (+z) e da direita (+x) da casa do jogador (rascunho fora dos gates).
 *
 * Mesmos números da casa (7000 por 5500 mm, paredes de 250 mm, mureta de 500 mm sobre o piso de 100 mm): vai de y 600 (topo da mureta) a y 2700 (topo das paredes inteiras).
 * O vão da entrada continua o da mureta até o topo do batente (y 2300), com parede sobre ele. Cada parede tem uma janela grande de 1600 por 1200 mm com moldura de madeira.
 * Referencial da receita: o da casa (centro da planta em x = 0 e z = 0, chão em y = 0). Como a caixa da fachada (x -3500 a 3500, y 600 a 2700, z -2500 a 2750) não é centrada,
 * a exportação com --origem=chao desloca o centro dela para x = 0 e z = 0 e a base para y = 0. `ancora-assento` marca na receita o ponto (0, 600, 125) mm, que vira
 * (0, 0, 0) no GLB: o jogo põe o GLB da fachada em [0, 0,6, 0,125] m em relação à origem da casa. */
const m = (mm) => mm / 1000;

export const TABELA = {
  planta_x: 7000, planta_z: 5500, piso_esp: 100, pe_direito: 2600, parede: 250, mureta_alt: 500, raio: 50, paineis: 3, raio_vao: 40,
  entrada_cx: 1800, entrada_larg: 1000, entrada_alt: 2100, batente: 100,
  janF_cx: -1500, janD_cz: 0, jan_larg: 1600, jan_peitoral: 900, jan_alt: 1200, moldura: 80,
};

export function derivar(T) {
  const hx = T.planta_x / 2; const hz = T.planta_z / 2; const e = T.parede;
  const yP = T.piso_esp; const yM = yP + T.mureta_alt; const yTopo = yP + T.pe_direito;
  return { hx, hz, e, ix: hx - e, iz: hz - e, yP, yM, yTopo };
}

export function partesDaFachada(T) {
  const D = derivar(T); const { hx, hz, e, ix, iz, yP, yM, yTopo } = D; const mo = T.moldura;
  const ex0 = T.entrada_cx - T.entrada_larg / 2 - T.batente; const ex1 = T.entrada_cx + T.entrada_larg / 2 + T.batente;
  const yPorta = yP + T.entrada_alt + T.batente;
  const jy0 = yP + T.jan_peitoral; const jy1 = jy0 + T.jan_alt;
  const A = [];
  const P = (nome, mat, x, y, z, forma, furos) => A.push({ nome, mat, x, y, z, forma, furos });
  const fx0 = T.janF_cx - T.jan_larg / 2; const fx1 = T.janF_cx + T.jan_larg / 2;
  const dz0 = T.janD_cz - T.jan_larg / 2; const dz1 = T.janD_cz + T.jan_larg / 2;
  // um sólido por parede, com o vão da entrada (aberto por baixo, continuando o da mureta) e as janelas abertas por subtração
  P('frente', 'creme', [-hx, hx], [yM, yTopo], [iz, hz], 'parede da frente de y 600 a y 2700 num sólido só, com o vão da entrada aberto por baixo até y 2300 e a janela grande furada de lado a lado',
    [{ x: [ex0, ex1], y: [yM - 100, yPorta], z: [iz - 100, hz + 100] }, { x: [fx0, fx1], y: [jy0, jy1], z: [iz - 100, hz + 100] }]);
  P('direita', 'creme', [ix, hx], [yM, yTopo], [-iz, iz], 'parede da direita de y 600 a y 2700 num sólido só, com a janela grande furada de lado a lado',
    [{ x: [ix - 100, hx + 100], y: [jy0, jy1], z: [dz0, dz1] }]);
  // molduras: quatro barras e uma travessa em cada janela, dentro do vão
  const zf = [hz - e + 60, hz - 60]; const xd = [hx - e + 60, hx - 60];
  const moldura = (pre, eixoU, u0, u1, perp) => {
    const bar = (nome, uu, yy, forma) => (eixoU === 'x' ? P(pre + nome, 'madeira', uu, yy, perp, forma) : P(pre + nome, 'madeira', perp, yy, uu, forma));
    const c = (u0 + u1) / 2;
    bar('Baixo', [u0, u1], [jy0, jy0 + mo], 'moldura de madeira da janela, lado de baixo');
    bar('Cima', [u0, u1], [jy1 - mo, jy1], 'moldura de madeira da janela, lado de cima');
    bar('Esq', [u0, u0 + mo], [jy0 + mo, jy1 - mo], 'moldura de madeira da janela, primeiro lado');
    bar('Dir', [u1 - mo, u1], [jy0 + mo, jy1 - mo], 'moldura de madeira da janela, segundo lado');
    bar('Cruz', [c - mo / 2, c + mo / 2], [jy0 + mo, jy1 - mo], 'travessa de madeira no meio da janela');
  };
  moldura('molduraFrente', 'x', fx0, fx1, zf);
  moldura('molduraDireita', 'z', dz0, dz1, xd);
  return A;
}

/* A aresta entre duas faces de uma caixa: a normal da primeira face não nula de `dir` e o extremo da segunda (a aresta fica no plano máximo ou mínimo daquele eixo). */
function ondeDaAresta(dir) {
  const eixos = ['x', 'y', 'z']; const k = dir.map((v, i) => (v !== 0 ? i : -1)).filter((i) => i >= 0);
  const [a, b] = k; const normal = [0, 0, 0]; normal[a] = dir[a];
  return { alvo: 'aresta', normal: { dir: normal, ate: 5 }, extremo: { eixo: eixos[b], lado: dir[b] > 0 ? 'max' : 'min' } };
}


const ARREDONDA = /^(frente|direita)$/;
const MOLDURA = {
  Baixo: [25, [[0, 1, 1], [0, 1, -1]]], Cima: [25, [[0, -1, 1], [0, -1, -1]]],
  Esq: [25, [[1, 0, 1], [1, 0, -1]]], Dir: [25, [[-1, 0, 1], [-1, 0, -1]]],
  Cruz: [25, [[1, 0, 1], [1, 0, -1], [-1, 0, 1], [-1, 0, -1]]],
};
/* Nas molduras da direita o vão corre em z e a espessura em x, então as normais das arestas giram: a travessa e os lados têm o plano do vão em x. */
const rodaParaZ = (n) => n.map(([a, b, c]) => [c, b, a]);

function arestasDe(p, T) {
  if (ARREDONDA.test(p.nome)) {
    const longoX = (p.x[1] - p.x[0]) >= (p.z[1] - p.z[0]);
    return { r: T.raio, n: longoX ? [[0, 1, 1], [0, 1, -1]] : [[1, 1, 0], [-1, 1, 0]] };
  }
  const mm = /^moldura(Frente|Direita)(Baixo|Cima|Esq|Dir|Cruz)$/.exec(p.nome);
  if (!mm) return null;
  const [r, n] = MOLDURA[mm[2]];
  return { r, n: mm[1] === 'Direita' ? rodaParaZ(n) : n };
}

/* Face de dentro de cada parede (normal para dentro do cômodo): vai para o material `parede-interna`, que o jogo troca por nível. */
const INTERNA = { frente: [0, 0, -1], direita: [-1, 0, 0] };

/* Aresta do topo de uma parede com furos: a face perpendicular dá a normal e o extremo y máximo escolhe a aresta de cima (o parapeito do vão não é extremo em y). */
const ondeDoTopo = (dir) => ({ alvo: 'aresta', normal: { dir, ate: 5 }, extremo: { eixo: 'y', lado: 'max' } });

export function gerarPassos(T) {
  const passos = [];
  partesDaFachada(T).forEach((p, i) => {
    const id = i + 1;
    const [x0, x1] = p.x; const [y0, y1] = p.y; const [z0, z1] = p.z;
    passos.push(['cubo', { origemId: id, larg: m(x1 - x0), alt: m(y1 - y0), prof: m(z1 - z0), em: [m((x0 + x1) / 2), m(y0), m((z0 + z1) / 2)] }]);
    let base = { op: 'cubo', id };
    const origens = [];
    if (p.furos) {
      p.furos.forEach((f, k) => passos.push(['cubo', { origemId: 10000 + id * 10 + k, larg: m(f.x[1] - f.x[0]), alt: m(f.y[1] - f.y[0]), prof: m(f.z[1] - f.z[0]), em: [m((f.x[0] + f.x[1]) / 2), m(f.y[0]), m((f.z[0] + f.z[1]) / 2)] }]));
      passos.push(['subtrair', { origemId: id * 100 + 90, solidos: [{ origem: { op: 'cubo', id } }, ...p.furos.map((f, k) => ({ origem: { op: 'cubo', id: 10000 + id * 10 + k } }))] }]);
      base = { op: 'subtrair', id: id * 100 + 90 };
      passos.push(['arredondarCostura', { origemId: id * 100 + 91, de: base, raio: m(T.raio_vao), paineis: 2, arestas: 'convexas' }]);
      origens.push({ base, liso: false }, { base: { op: 'arredondarCostura', id: id * 100 + 91 }, liso: true });
    } else origens.push({ base, liso: false });
    const ar = arestasDe(p, T);
    if (ar) {
      const dirs = p.furos ? ((x1 - x0) >= (z1 - z0) ? [[0, 0, 1], [0, 0, -1]] : [[1, 0, 0], [-1, 0, 0]]) : ar.n;
      dirs.forEach((dir, k) => {
        const oid = id * 100 + k + 1;
        passos.push(['arredondarAresta', { origemId: oid, sel: { origem: base, onde: p.furos ? ondeDoTopo(dir) : ondeDaAresta(dir) }, raio: m(ar.r), paineis: T.paineis }]);
        origens.push({ base: { op: 'arredondarAresta', id: oid }, liso: true });
      });
    }
    origens.forEach(({ base: origem, liso }) => {
      passos.push(['parte', { nome: p.nome, sel: { origem } }]);
      passos.push(['material', { sel: { origem }, usa: p.mat }]);
      if (liso) passos.push(['liso', { sel: { origem } }]);
    });
    if (INTERNA[p.nome]) passos.push(['material', { sel: { origem: base, onde: { normal: { dir: INTERNA[p.nome], ate: 5 } } }, usa: 'parede-interna' }]);
  });
  return passos;
}

export const MATERIAIS = { creme: { tipo: 'liso', cor: '#E9E0CE' }, 'parede-interna': { tipo: 'liso', cor: '#E9E0CE' }, madeira: { tipo: 'liso', cor: '#966A4A' } };
const D0 = derivar(TABELA);
const PARTES0 = partesDaFachada(TABELA);

const receita = {
  meta: { nome: 'jogo-casa-jogador-fachada', desc: 'parte alta das paredes da frente e da direita da casa do jogador, com vão da entrada e uma janela grande em cada uma' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: { origem: 'a da casa; centro da planta em x e z, chão em y = 0', frenteDaPeca: '+z', 'ancora-assento': [0, m(D0.yM), m(125)] },
  PLANO: {
    objeto: 'parte alta das paredes da frente e da direita da casa do jogador, de y 600 a y 2700 mm, com vão da entrada e duas janelas com moldura',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'pé-direito', milimetros: 2600 },
    partes: PARTES0.map((p) => ({ nome: p.nome, forma: p.forma, tecnica: arestasDe(p, TABELA) ? 'arredondarAresta' : 'cubo' })),
    criteriosDeReprovacao: ['fachada fora de y 600 a y 2700 mm', 'janela fechada por parede', 'vão da entrada fechado ou com folha', 'cor fora da paleta v2', 'parte aberta ou que atravessa outra'],
  },
  contatos: [],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};
export default receita;
