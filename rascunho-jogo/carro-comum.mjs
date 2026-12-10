/* carro-comum — gerador dos três carros do jogo (hatch popular), compartilhado pelas receitas jogo-carro-n1/n2/n3.
 * A carroceria e a cabine são uma só superfície por subdivisão (Catmull-Clark, nível 1) de uma gaiola de estações ao longo de z, cada uma um anel de 8 pontos
 * (fundo, flanco baixo, cintura, borda do teto). Vidros e teto são faces da mesma superfície, pintadas por região; o resto é rodas de revolução, para-choques
 * de tubo e faróis de cilindro. Referencial: y para cima, chão em y = 0, centro da pegada em x = 0 e z = 0, frente em +z. Tabela em mm, malha em metro. */
export const m = (mm) => mm / 1000;
const em3 = (p) => p.map(m);

/* anel de 8 pontos, de -x fundo a +x fundo e subindo pelo lado +x e descendo pelo -x */
function anel(s) {
  return [[-s.bw, s.yb], [s.bw, s.yb], [s.w, s.yl], [s.w, s.yw], [s.rw, s.yt], [-s.rw, s.yt], [-s.w, s.yw], [-s.w, s.yl]];
}

export function gaiola(estacoes) {
  const vertices = [];
  const N = 8;
  for (const s of estacoes) for (const [x, y] of anel(s)) vertices.push(em3([x, y, s.z]));
  const faces = [];
  for (let k = 0; k < estacoes.length - 1; k += 1) {
    for (let j = 0; j < N; j += 1) {
      const j2 = (j + 1) % N;
      faces.push([k * N + j, (k + 1) * N + j, (k + 1) * N + j2, k * N + j2]);
    }
  }
  const ultimo = (estacoes.length - 1) * N;
  faces.push(Array.from({ length: N }, (_, j) => j).reverse());
  faces.push(Array.from({ length: N }, (_, j) => ultimo + j));
  return { vertices, faces };
}

export function gerarPassos(T) {
  const P = [];
  let id = 1;
  const proximo = () => id++;
  const parte = (nome, sel, material, angulo = 50) => P.push(['parte', { nome, sel, material }], ['liso', { angulo, sel }]);

  /* carroceria e cabine */
  const g = gaiola(T.estacoes);
  const casca = proximo();
  const CASCA = { origem: { op: 'subdivisao', id: casca } };
  P.push(['subdivisao', { origemId: casca, vertices: g.vertices, faces: g.faces, niveis: 1, liso: 50 }]);
  parte('carroceria', CASCA, T.cor_corpo);
  const zf = m(T.vidro_z[1]), zt = m(T.vidro_z[0]);
  const caixaVidro = { min: [m(-2000), m(T.vidro_y), zt], max: [m(2000), m(3000), zf] };
  P.push(['material', { sel: { regiao: caixaVidro }, usa: T.cor_vidro }]);
  P.push(['material', { sel: { regiao: caixaVidro, onde: { normal: { dir: [0, 1, 0], ate: T.teto_angulo } } }, usa: T.cor_corpo }]);
  if (T.paralama) {
    const r = T.paralama;
    P.push(['material', { sel: { regiao: { min: r.min.map(m), max: r.max.map(m) } }, usa: T.cor_paralama }]);
  }

  /* rodas */
  const hw = T.roda_largura / 2, ch = T.roda_chanfro, R = T.roda_raio;
  const revolucao = (nome, perfil, lados, centro, material, angulo = 55, extra = {}) => {
    const i = proximo();
    const sel = { origem: { op: 'lathe', id: i } };
    P.push(['lathe', { origemId: i, perfil: perfil.map(([r, y]) => [m(r), m(y)]), lados, segmentosArco: 1, ...extra }]);
    P.push(['rotaciona', { eixo: 'z', graus: 90, pivo: [0, 0, 0], sel }]);
    P.push(['transladar', { d: centro.map(m), sel }]);
    parte(nome, sel, material, angulo);
  };
  for (const sx of [-1, 1]) {
    for (const [zc, nome] of [[T.eixo_frente, 'F'], [-T.eixo_tras, 'T']]) {
      revolucao('pneu', [[0, -hw], [R - ch, -hw], [R, -hw + ch], [R, hw - ch], [R - ch, hw], [0, hw]], T.roda_lados, [sx * T.roda_x, R, zc], T.cor_pneu);
      /* o cubo é um disco de uma face só, encostado na face de fora do pneu e voltado para fora */
      const perfil = sx > 0 ? [[T.cubo_raio, 0], [0, 0]] : [[0, 0], [T.cubo_raio, 0]];
      revolucao('cubo', perfil, T.cubo_lados, [sx * (T.roda_x + hw + 2), R, zc], T.cor_cubo, 55, { superficie: true });
    }
  }

  /* para-choques de tubo: cada um é uma polilinha de ponta a ponta, com o tubo redondo de seis lados */
  const tubo = (nome, pontos, raio, material) => {
    const i = proximo();
    P.push(['friso', { origemId: i, linha: { nome: `${nome}-${i}`, pontos: pontos.map(em3) }, normal: [0, 1, 0], perfil: { circulo: { raio: m(raio) } }, segmentosArco: 1 }]);
    parte(nome, { origem: { op: 'friso', id: i } }, material, 60);
  };
  tubo('paraChoqueFrente', T.pc_frente, T.pc_raio, T.cor_pc);
  tubo('paraChoqueTras', T.pc_tras, T.pc_raio, T.cor_pc);

  /* faróis e lanternas: discos de cilindro encostados na carroceria */
  for (const l of T.luzes) {
    const i = proximo();
    const sel = { origem: { op: 'lathe', id: i } };
    const h = l.altura / 2;
    P.push(['lathe', { origemId: i, perfil: [[0, -h], [l.raio, -h], [l.raio, h], [0, h]].map(([r, y]) => [m(r), m(y)]), lados: 8, segmentosArco: 1 }]);
    P.push(['rotaciona', { eixo: 'x', graus: 90, pivo: [0, 0, 0], sel }]);
    P.push(['transladar', { d: em3(l.em), sel }]);
    parte(l.nome, sel, l.cor, 60);
  }
  return P;
}
