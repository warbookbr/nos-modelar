/* jogo-arvore-seca — árvore seca e sem folhas do terreno abandonado (rascunho fora dos gates): tronco grosso e torto de madeira-escura, seis galhos principais e oito galhos finos
 * de madeira, todos cones de poucos lados inclinados para fora. 1800 por 2500 mm (escala 0,6). Origem no centro do tronco, no chão; frente +z. Sem folhas. */
const m = (mm) => mm / 1000;

export const TABELA = {
  tronco: { base: 300, meio: 190, topo: 90, alturaMeio: 1300, altura: 3300, lados: 6, inclina: 3 },
  /* galhos principais: nascem no tronco em y0 (mm), inclinam `t` graus da vertical, azimute `a` graus no plano xz (0 = +x, 90 = +z), comprimento `c`, raio da base `r` */
  principais: [
    { y0: 1500, t: 42, a: 10, c: 1700, r: 140 },
    { y0: 1900, t: 48, a: 95, c: 1500, r: 125 },
    { y0: 2200, t: 40, a: 190, c: 1700, r: 125 },
    { y0: 2500, t: 46, a: 280, c: 1400, r: 110 },
    { y0: 2800, t: 34, a: 150, c: 1300, r: 95 },
    { y0: 3000, t: 30, a: 60, c: 1200, r: 90 },
  ],
  /* galhos finos: saem de um principal (índice), na fração `f` do comprimento, com azimute somado `da` e inclinação `t` */
  finos: [
    { de: 0, f: 0.55, da: 35, t: 62, c: 900, r: 62 }, { de: 0, f: 0.8, da: -30, t: 55, c: 600, r: 48 },
    { de: 1, f: 0.6, da: 40, t: 66, c: 850, r: 58 }, { de: 2, f: 0.55, da: -35, t: 60, c: 900, r: 58 },
    { de: 2, f: 0.8, da: 30, t: 58, c: 550, r: 45 }, { de: 3, f: 0.6, da: 35, t: 64, c: 800, r: 55 },
    { de: 4, f: 0.6, da: -40, t: 50, c: 700, r: 50 }, { de: 5, f: 0.65, da: 35, t: 48, c: 600, r: 48 },
  ],
  lados_galho: 4, lados_fino: 4,
  escala: 0.6, /* todas as medidas acima, em mm, multiplicadas na saída: 1,6 por 2,5 m, para caber ao lado da casa sem passar da cerca nem do beiral */
};

export function galhos(T) {
  const rad = Math.PI / 180;
  const dir = (t, a) => [Math.sin(t * rad) * Math.cos(a * rad), Math.cos(t * rad), Math.sin(t * rad) * Math.sin(a * rad)];
  const xi = (y) => y; /* o tronco é quase reto: o galho nasce a 60 % do raio do tronco, para dentro dele */
  const prin = T.principais.map((g) => {
    const raioTronco = T.tronco.base + (T.tronco.topo - T.tronco.base) * (g.y0 / T.tronco.altura);
    const d = dir(g.t, g.a);
    const recuo = Math.max(0, raioTronco * 0.35);
    return { ...g, origem: [Math.round(Math.cos(g.a * rad) * recuo), xi(g.y0), Math.round(Math.sin(g.a * rad) * recuo)], d, nivel: 'principal' };
  });
  const finos = T.finos.map((f) => {
    const p = prin[f.de]; const a = p.a + f.da;
    const o = p.origem.map((v, i) => Math.round(v + p.d[i] * p.c * f.f));
    return { ...f, a, origem: o, d: dir(f.t, a), nivel: 'fino' };
  });
  return [...prin, ...finos];
}

export function gerarPassos(T) {
  const m = (mm) => (mm * (T.escala ?? 1)) / 1000;
  const P = [];
  let id = 1;
  const cone = (nome, perfil, lados, material, t, a, origem) => {
    const i = id++;
    const sel = { origem: { op: 'lathe', id: i } };
    P.push(['lathe', { origemId: i, perfil: perfil.map(([r, y]) => [m(r), m(y)]), lados, eixo: 'y', em: [0, 0, 0] }]);
    if (t) {
      P.push(['rotaciona', { eixo: 'z', graus: -t, pivo: [0, 0, 0], sel }]);
      P.push(['rotaciona', { eixo: 'y', graus: -a, pivo: [0, 0, 0], sel }]);
    }
    P.push(['transladar', { d: origem.map(m), sel }]);
    P.push(['parte', { nome, sel }], ['material', { sel, usa: material }], ['liso', { sel, angulo: 70 }]);
  };
  const tr = T.tronco;
  cone('tronco', [[0, 0], [tr.base, 0], [tr.meio, tr.alturaMeio], [tr.topo, tr.altura], [0, tr.altura]], tr.lados, 'madeira-escura', 0, 0, [0, 0, 0]);
  for (const g of galhos(T)) {
    const fino = g.nivel === 'fino';
    cone(fino ? 'galhosfinos' : 'galhos', [[0, 0], [g.r, 0], [g.r * 0.55, g.c * 0.5], [0, g.c]], fino ? T.lados_fino : T.lados_galho, fino ? 'madeira-clara' : 'madeira', g.t, g.a, g.origem);
  }
  return P;
}

export const MATERIAIS = { 'madeira-escura': { tipo: 'liso', cor: '#634632' }, madeira: { tipo: 'liso', cor: '#966A4A' }, 'madeira-clara': { tipo: 'liso', cor: '#C49A72' } };

const receita = {
  meta: { nome: 'jogo-arvore-seca', desc: 'árvore seca sem folhas, tronco torto e galhos finos, 3 por 4 m' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: { origem: 'centro do tronco no chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'utensilios',
    objeto: 'árvore seca sem folhas: tronco grosso e seis galhos principais com oito finos, de 1,8 por 2,5 m',
    referencias: ['rascunho-jogo/GUIA-DE-ESTILO-V2.md'],
    escala: { medida: 'altura da árvore', milimetros: 2500 },
    partes: [
      { nome: 'tronco', forma: 'tronco de seis lados, base de 300 mm de raio, afinando para 90 mm em 3,3 m', tecnica: 'lathe' },
      { nome: 'galhos', forma: 'seis galhos principais cônicos de quatro lados, inclinados para fora', tecnica: 'lathe' },
      { nome: 'galhosfinos', forma: 'oito galhos finos cônicos nascidos nos principais', tecnica: 'lathe' },
    ],
    criteriosDeReprovacao: ['folha verde', 'galho solto no ar', 'abaixo de y = 0', 'cor fora da paleta v2'],
  },
  contatos: [],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};
export default receita;
