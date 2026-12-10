/* jogo-carrinho-adulto — carrinho de mercado com proporções perto das reais (cerca de 0,55 m de largura, 0,95 m de comprimento e 1,0 m na alça), arredondados sem exagero, rodas de tamanho real, para o jogo da fazendinha.
 *
 * Aramado do cesto em tubos redondos grossos: aro de cima, aro de baixo, um aro no meio e montantes inclinados entre os aros (o cesto é mais largo em cima),
 * fundo de placa de cantos arredondados e uma placa lisa na frente, inclinada com a parede. Chassi de tubo (anel de cantos arredondados, quatro pés, quatro garfos
 * de tubo) e rodas de revolução de cantos chanfrados com cubo. Alça de um tubo só: pernas que nascem no chassi atrás, sobem e viram a barra de cima, com o punho
 * branco de pontas arredondadas. Tudo com sombreamento liso; sem marca nem texto.
 * Referencial: y para cima, chão em y = 0, centro em x = 0 e z = 0, frente (oposta à alça) em +z. */
const m = (mm) => mm / 1000;

export const TABELA = {
  /* cesto: meia largura (x), meio comprimento (z) e raio dos cantos do aro de cima e do aro de baixo, e as alturas dos aros */
  topo_hx: 255, topo_hz: 425, topo_r: 75, base_hx: 185, base_hz: 335, base_r: 52, base_y: 300, topo_y: 760,
  cesto_tubo: 15, aro_tubo: 17, cantos_pontos: 3, aro_meio: true,
  fundo_espessura: 22,
  /* placa da frente */
  placa_largura: 290, placa_altura: 160, placa_espessura: 20, placa_cantos: 38, placa_y: 540,
  /* chassi */
  chassi_y: 156, chassi_hx: 175, chassi_hz: 320, chassi_r: 55, chassi_tubo: 20, pe_z: 265,
  /* rodas */
  roda_raio: 65, roda_largura: 38, roda_lados: 10, roda_chanfro: 10, cubo_raio: 24, cubo_lados: 8, garfo_tubo: 11, garfo_folga: 2,
  /* alça */
  alca_y: 975, alca_x: 225, alca_tubo: 17, alca_curva: 60, punho_raio: 24, punho_meio: 130, perna_z: 270,
  lados_arcos: 2, liso_tubo: 60, liso_placa: 40, liso_roda: 55,
  mat_corpo: 'azul', mat_punho: 'eletro-novo', mat_cubo: 'pedra-clara', mat_roda: 'carvao', mat_placa: 'eletro-novo', mat_chassi: 'azul-escuro',
};

export function derivar(T) {
  const lerp = (a, b, t) => a + (b - a) * t;
  const plano = (y) => {
    const t = (y - T.base_y) / (T.topo_y - T.base_y);
    return { hx: lerp(T.base_hx, T.topo_hx, t), hz: lerp(T.base_hz, T.topo_hz, t), r: lerp(T.base_r, T.topo_r, t) };
  };
  const meioY = (T.base_y + T.topo_y) / 2;
  const inclinacao = (Math.atan2(T.topo_hz - T.base_hz, T.topo_y - T.base_y) * 180) / Math.PI;
  const placaPlano = plano(T.placa_y);
  return { plano, meioY, inclinacao, placaZ: placaPlano.hz + T.cesto_tubo + T.placa_espessura / 2 };
}

/* retângulo de cantos arredondados fechado, em mm: n+1 pontos por canto, de +x+z para -x+z, -x-z e +x-z, repetindo o primeiro no fim */
function anel(hx, hz, r, y, n, cx = 0, cz = 0) {
  const pts = [];
  for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]]) {
    for (let k = 0; k <= n; k += 1) {
      const a = ((a0 + (90 * k) / n) * Math.PI) / 180;
      pts.push([cx + sx * (hx - r) + r * Math.cos(a), y, cz + sz * (hz - r) + r * Math.sin(a)]);
    }
  }
  pts.push(pts[0]);
  return pts;
}
const em_m = (pts) => pts.map(([x, y, z]) => [m(x), m(y), m(z)]);
const bezier = (p0, c, p2, n) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n;
  return p0.map((_, j) => (1 - t) * (1 - t) * p0[j] + 2 * (1 - t) * t * c[j] + t * t * p2[j]);
});

export function gerarPassos(T) {
  const D = derivar(T);
  const P = [];
  let id = 1;
  const parte = (nome, sel, material, angulo = T.liso_tubo) => P.push(['parte', { nome, sel, material }], ['liso', { angulo, sel }]);
  /* tubo de seção redonda ao longo de uma polilinha (aberta, ou fechada repetindo o primeiro ponto) */
  const tubo = (nome, pontos, raio, material) => {
    const i = id++;
    P.push(['friso', { origemId: i, linha: { nome: `${nome}-${i}`, pontos: em_m(pontos) }, normal: [0.31, 0.52, 0.79], perfil: { circulo: { raio: m(raio) } }, segmentosArco: T.lados_arcos }]);
    parte(nome, { origem: { op: 'friso', id: i } }, material);
  };
  /* sólido de revolução de eixo x: o perfil [raio, posição no eixo] é feito em y, deitado e levado para o centro */
  const revolucao = (nome, perfil, lados, centro, material, arco = 1, angulo = T.liso_roda) => {
    const i = id++;
    const sel = { origem: { op: 'lathe', id: i } };
    P.push(['lathe', { origemId: i, perfil: perfil.map(([r, y, c]) => (c ? [m(r), m(y), m(c)] : [m(r), m(y)])), lados, segmentosArco: arco }]);
    P.push(['rotaciona', { eixo: 'z', graus: 90, pivo: [0, 0, 0], sel }]);
    P.push(['transladar', { d: centro.map(m), sel }]);
    parte(nome, sel, material, angulo);
  };
  const n = T.cantos_pontos;
  const { base_y: yb, topo_y: yt } = T;

  /* Cesto: aros e montantes */
  tubo('aroCima', anel(T.topo_hx, T.topo_hz, T.topo_r, yt, n), T.aro_tubo, T.mat_corpo);
  tubo('aroBaixo', anel(T.base_hx, T.base_hz, T.base_r, yb, n - 1), T.aro_tubo, T.mat_corpo);
  if (T.aro_meio) {
    const q = D.plano(D.meioY);
    tubo('aroMeio', anel(q.hx, q.hz, q.r, D.meioY, n - 1), T.cesto_tubo, T.mat_corpo);
  }
  const montante = (f) => tubo('montante', [f(yb), f(yt)], T.cesto_tubo, T.mat_corpo);
  const lado = (sx, fz) => (y) => { const q = D.plano(y); return [sx * q.hx, y, fz * (q.hz - q.r)]; };
  const frenteTras = (fx, sz) => (y) => { const q = D.plano(y); return [fx * (q.hx - q.r), y, sz * q.hz]; };
  const quina = (sx, sz) => (y) => { const q = D.plano(y); const a = Math.PI / 4; return [sx * (q.hx - q.r + q.r * Math.cos(a)), y, sz * (q.hz - q.r + q.r * Math.sin(a))]; };
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) montante(quina(sx, sz));
    for (const fz of [-0.5, 0.5]) montante(lado(sx, fz));
    montante(frenteTras(sx * 0.45, -1));
  }
  /* Fundo */
  {
    const i = id++;
    P.push(['extrusao', { origemId: i, perfil: { retangulo: { largura: m(2 * T.base_hx), profundidade: m(2 * T.base_hz), cantos: m(T.base_r) } }, segmentosArco: T.lados_arcos, altura: m(T.fundo_espessura), em: [0, m(yb - T.fundo_espessura / 2), 0] }]);
    parte('fundo', { origem: { op: 'extrusao', id: i } }, T.mat_corpo, T.liso_placa);
  }
  /* Placa da frente, inclinada com a parede */
  {
    const i = id++;
    const sel = { origem: { op: 'extrusao', id: i } };
    P.push(['extrusao', { origemId: i, perfil: { retangulo: { largura: m(T.placa_largura), profundidade: m(T.placa_altura), cantos: m(T.placa_cantos) } }, segmentosArco: T.lados_arcos + 1, altura: m(T.placa_espessura), eixo: 'z', em: [0, m(T.placa_y), m(D.placaZ - T.placa_espessura / 2)] }]);
    P.push(['rotaciona', { eixo: 'x', graus: D.inclinacao, pivo: [0, m(T.placa_y), m(D.placaZ)], sel }]);
    parte('placa', sel, T.mat_placa, T.liso_placa);
  }

  /* Chassi: anel, pés até o aro de baixo, garfos e rodas */
  const cy = T.chassi_y;
  tubo('chassi', anel(T.chassi_hx, T.chassi_hz, T.chassi_r, cy, n - 1), T.chassi_tubo, T.mat_chassi);
  const hw = T.roda_largura / 2, ch = T.roda_chanfro, R = T.roda_raio;
  const xGarfo = T.chassi_hx + hw + T.garfo_tubo + T.garfo_folga;
  for (const sx of [-1, 1]) {
    for (const sz of [1, -1]) {
      const q = D.plano(yb);
      tubo('pe', [[sx * T.chassi_hx, cy, sz * T.pe_z], [sx * q.hx, yb, sz * (q.hz - q.r)]], T.cesto_tubo + 2, T.mat_chassi);
      tubo('garfo', [[sx * T.chassi_hx, cy, sz * T.pe_z], [sx * xGarfo, cy, sz * T.pe_z], [sx * xGarfo, R, sz * T.pe_z]], T.garfo_tubo, T.mat_chassi);
      revolucao('roda', [[0, -hw], [R - ch, -hw], [R, -hw + ch], [R, hw - ch], [R - ch, hw], [0, hw]], T.roda_lados, [sx * T.chassi_hx, R, sz * T.pe_z], T.mat_roda);
      const xi = sx * (T.chassi_hx - hw - 6), xo = sx * (xGarfo + T.garfo_tubo + 2);
      revolucao('cubo', [[0, -Math.abs(xo - xi) / 2], [T.cubo_raio, -Math.abs(xo - xi) / 2], [T.cubo_raio, Math.abs(xo - xi) / 2], [0, Math.abs(xo - xi) / 2]], T.cubo_lados, [(xi + xo) / 2, R, sz * T.pe_z], T.mat_cubo);
    }
  }

  /* Alça: um tubo só, do chassi atrás, sobe junto do aro do cesto, vira e cruza */
  const S = [T.chassi_hx, cy, -T.perna_z];
  const Tt = [T.alca_x, yt, -T.topo_hz];
  const t = (T.alca_y - cy) / (yt - cy);
  const K = [S[0] + (Tt[0] - S[0]) * t, T.alca_y, S[2] + (Tt[2] - S[2]) * t];
  const dl = Math.hypot(Tt[0] - S[0], Tt[1] - S[1], Tt[2] - S[2]);
  const du = [(Tt[0] - S[0]) / dl, (Tt[1] - S[1]) / dl, (Tt[2] - S[2]) / dl];
  const c = T.alca_curva;
  const lado_ = bezier([K[0] - c * du[0], K[1] - c * du[1], K[2] - c * du[2]], K, [K[0] - c, K[1], K[2]], 3);
  const espelho = ([x, y, z]) => [-x, y, z];
  tubo('alca', [espelho(S), ...lado_.map(espelho), ...[...lado_].reverse(), S], T.alca_tubo, T.mat_corpo);
  revolucao('punho', [[0, -T.punho_meio], [T.punho_raio, -T.punho_meio, T.punho_raio * 0.7], [T.punho_raio, T.punho_meio, T.punho_raio * 0.7], [0, T.punho_meio]], 10, [0, K[1], K[2]], T.mat_punho, 2);

  return P;
}

export const MATERIAIS = {
  azul: { tipo: 'liso', cor: '#3D6FC4' },
  'azul-escuro': { tipo: 'liso', cor: '#2E4C80' },
  'eletro-novo': { tipo: 'liso', cor: '#EEF1F3' },
  carvao: { tipo: 'liso', cor: '#2C2B2D' },
  'pedra-clara': { tipo: 'liso', cor: '#CFCAC1' },
};

const receita = {
  meta: { nome: 'jogo-carrinho-adulto', desc: 'carrinho de mercado de proporções reais: aramado do cesto em tubos redondos, placa clara lisa na frente, chassi azul-escuro de tubo, rodas de carvão com cubo de pedra clara e punho claro' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: { origem: 'chão entre as quatro rodas, no meio da largura; y para cima', frenteDaPeca: '+z' },
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
