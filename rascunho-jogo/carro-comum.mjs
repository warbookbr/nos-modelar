/* carro-comum — gerador dos três carros do jogo (hatch popular), compartilhado pelas receitas jogo-carro-n1/n2/n3.
 * A lataria é UMA chapa contínua por subdivisão (Catmull-Clark) de uma gaiola de estações ao longo de z, cada estação um anel fechado de 11 pontos
 * (centro do teto ou capô, borda do teto, base do vidro, cintura, flanco baixo e quina do fundo, e o lado oposto). Os vincos nascem nas linhas onde a chapa dobra
 * (cintura, borda do teto e do capô, base e colunas dos vidros). Os vidros e o para-choque são GRUPOS de faces da gaiola, com a borda nas arestas da gaiola; as colunas
 * A, B e C são as faixas de lateral entre as janelas. Os arcos de roda são recortados na chapa por cilindros subtraídos. Rodas, faróis e lanternas são sólidos de revolução.
 * Referencial: y para cima, chão em y = 0, centro da pegada em x = 0 e z = 0, frente em +z. Tabela em mm, malha em metro. */
export const m = (mm) => mm / 1000;
const em3 = (p) => p.map(m);

const COLUNAS = ['c0', 'c1D', 'c2D', 'c3D', 'c4D', 'c5D', 'c5E', 'c4E', 'c3E', 'c2E', 'c1E'];

/* o anel de uma estação, em mm: [coluna, x, y] */
function anel(s) {
  const gf = s.gf ?? 0.5;
  const c3 = [s.w, s.yw], c1 = [s.rx, s.top];
  const c2 = [c3[0] + (c1[0] - c3[0]) * gf, c3[1] + (c1[1] - c3[1]) * gf];
  const c4 = [s.w4 ?? s.w, s.yl], c5 = [s.bw, s.yb];
  const d = [['c0', 0, s.top + (s.crown ?? 0)], ['c1D', ...c1], ['c2D', ...c2], ['c3D', ...c3], ['c4D', ...c4], ['c5D', ...c5]];
  const e = [['c5E', -c5[0], c5[1]], ['c4E', -c4[0], c4[1]], ['c3E', -c3[0], c3[1]], ['c2E', -c2[0], c2[1]], ['c1E', -c1[0], c1[1]]];
  return [...d, ...e];
}

export function gaiola(T) {
  const nome = (s, c) => `${s.nome}_${c}`;
  const pontos = {};
  const ordem = [];
  for (const s of T.estacoes) for (const [c, x, y] of anel(s)) { pontos[nome(s, c)] = em3([x, y, s.z]); ordem.push(nome(s, c)); }
  for (const a of T.ajustes ?? []) { const k = `${a.estacao}_${a.coluna}`; pontos[k] = pontos[k].map((v, i) => v + m(a.d[i])); }
  const E = T.estacoes;
  const faces = [];
  const por = (nomeE) => E.findIndex((s) => s.nome === nomeE);
  for (let k = 0; k < E.length - 1; k += 1) {
    for (let j = 0; j < COLUNAS.length; j += 1) {
      const j2 = (j + 1) % COLUNAS.length;
      faces.push([nome(E[k], COLUNAS[j]), nome(E[k + 1], COLUNAS[j]), nome(E[k + 1], COLUNAS[j2]), nome(E[k], COLUNAS[j2])]);
    }
  }
  /* tampas, divididas em cima (grade e capô, ou vidro e porta-malas) e embaixo (o para-choque) para o para-choque ser um grupo de faces */
  const tampa = (s, vira) => {
    const alto = ['c0', 'c1D', 'c2D', 'c3D', 'c4D', 'c4E', 'c3E', 'c2E', 'c1E'].map((c) => nome(s, c));
    const baixo = ['c4D', 'c5D', 'c5E', 'c4E'].map((c) => nome(s, c));
    return vira ? [alto, baixo] : [alto.slice().reverse(), baixo.slice().reverse()];
  };
  faces.push(...tampa(E[0], true), ...tampa(E[E.length - 1], false));
  const grupoDeFaces = (nomeGrupo, lista) => ({ nome: nomeGrupo, pontos: [...new Set(lista)] });
  const grupos = [];
  const quad = (e1, e2, cs) => { const r = []; const [i0, i1] = [por(e1), por(e2)].sort((a, b) => a - b); for (let k = i0; k <= i1; k += 1) for (const c of cs) r.push(nome(E[k], c)); return r; };
  const jan = T.janelas;
  grupos.push(grupoDeFaces('parabrisa', quad(jan.baseParabrisa, jan.tetoFrente, ['c1D', 'c0', 'c1E'])));
  grupos.push(grupoDeFaces('vidroTraseiro', quad(jan.tetoTras, jan.fundoTraseiro, ['c1D', 'c0', 'c1E'])));
  for (const lado of ['D', 'E']) {
    grupos.push(grupoDeFaces(`janelaFrente${lado}`, quad(jan.A, jan.B1, [`c1${lado}`, `c2${lado}`])));
    grupos.push(grupoDeFaces(`janelaTras${lado}`, quad(jan.B2, jan.C1, [`c1${lado}`, `c2${lado}`])));
  }
  for (const lado of ['D', 'E']) {
    grupos.push(grupoDeFaces(`pcFrente${lado}`, quad(jan.pcFrenteDe, E[E.length - 1].nome, [`c4${lado}`, `c5${lado}`])));
    grupos.push(grupoDeFaces(`pcTras${lado}`, quad(E[0].nome, jan.pcTrasAte, [`c4${lado}`, `c5${lado}`])));
  }
  /* as faces das tampas de baixo (o para-choque na frente e atrás) */
  const faceDeBaixo = (s) => ['c4D', 'c5D', 'c5E', 'c4E'].map((c) => nome(s, c));
  grupos.push(grupoDeFaces('pcFrenteCentro', faceDeBaixo(E[E.length - 1])));
  grupos.push(grupoDeFaces('pcTrasCentro', faceDeBaixo(E[0])));

  const nit = T.vinco_nitidez;
  const vincos = [];
  const linha = (n, lista) => vincos.push({ nome: n, pontos: lista, nitidez: nit });
  for (const l of ['D', 'E']) {
    linha(`cintura${l}`, E.map((s) => nome(s, `c3${l}`)));
    linha(`borda${l}`, E.map((s) => nome(s, `c1${l}`)));
    const i0 = Math.min(por(jan.tetoFrente), por(jan.tetoTras)), i1 = Math.max(por(jan.tetoFrente), por(jan.tetoTras));
    linha(`baseVidro${l}`, E.slice(i0, i1 + 1).map((s) => nome(s, `c2${l}`)));
    for (const e of [jan.A, jan.B1, jan.B2, jan.C1]) linha(`coluna${l}${e}`, [nome(E[por(e)], `c2${l}`), nome(E[por(e)], `c1${l}`)]);
  }
  for (const e of [jan.baseParabrisa, jan.tetoFrente, jan.tetoTras, jan.fundoTraseiro]) linha(`travessa${e}`, ['c1E', 'c0', 'c1D'].map((c) => nome(E[por(e)], c)));

  return { pontos, passo: { vertices: ordem, faces, vincos, grupos } };
}

export function gerarPassos(T) {
  const P = [];
  let id = 1;
  const proximo = () => id++;
  const parte = (nomeP, sel, material, angulo = 50) => P.push(['parte', { nome: nomeP, sel, material }], ['liso', { angulo, sel }]);
  const g = gaiola(T);
  const casca = proximo();
  const CASCA = { origem: { op: 'subdivisao', id: casca } };
  const grupo = (n) => ({ origem: { op: 'subdivisao', id: casca, parte: n } });
  P.push(['subdivisao', { origemId: casca, ...g.passo, niveis: 1, liso: 50 }]);
  /* arcos de roda: cilindros de eixo x subtraídos da chapa; o pneu fica dentro do vão */
  const R = T.roda_raio, hw = T.roda_largura / 2;
  const cortes = [];
  for (const sx of [-1, 1]) {
    for (const zc of [T.eixo_frente, -T.eixo_tras]) {
      const i = proximo();
      const sel = { origem: { op: 'lathe', id: i } };
      const h = T.arco_fundo / 2, rc = R + T.arco_folga;
      /* o cilindro de corte vai de dentro da chapa até 20 mm além da face de fora da roda */
      const xFora = T.roda_x + hw + 20;
      P.push(['lathe', { origemId: i, perfil: [[0, -h], [rc, -h], [rc, h], [0, h]].map(([r, y]) => [m(r), m(y)]), lados: 20, segmentosArco: 1 }]);
      P.push(['rotaciona', { eixo: 'z', graus: 90, pivo: [0, 0, 0], sel }]);
      P.push(['transladar', { d: [m(sx * (xFora - h)), m(R), m(zc)], sel }]);
      cortes.push(sel);
    }
  }
  const sub = proximo();
  P.push(['subtrair', { origemId: sub, solidos: [CASCA, ...cortes] }]);
  const SUB = { origem: { op: 'subtrair', id: sub } };
  P.push(['parte', { nome: 'carroceria', sel: SUB, material: T.cor_corpo }]);
  P.push(['liso', { angulo: 50, sel: SUB }]);
  for (const nm of g.passo.grupos.map((x) => x.nome)) {
    const cor = nm.startsWith('pc') ? T.cor_pc : T.cor_vidro;
    P.push(['material', { sel: grupo(nm), usa: cor }]);
  }

  /* rodas */
  const ch = T.roda_chanfro;
  const revolucao = (nomeP, perfil, lados, centro, material, angulo = 55, extra = {}) => {
    const i = proximo();
    const sel = { origem: { op: 'lathe', id: i } };
    P.push(['lathe', { origemId: i, perfil: perfil.map(([r, y]) => [m(r), m(y)]), lados, segmentosArco: 1, ...extra }]);
    P.push(['rotaciona', { eixo: 'z', graus: 90, pivo: [0, 0, 0], sel }]);
    P.push(['transladar', { d: centro.map(m), sel }]);
    parte(nomeP, sel, material, angulo);
  };
  for (const sx of [-1, 1]) {
    for (const zc of [T.eixo_frente, -T.eixo_tras]) {
      revolucao('pneu', [[0, -hw], [R - ch, -hw], [R, -hw + ch], [R, hw - ch], [R - ch, hw], [0, hw]], T.roda_lados, [sx * T.roda_x, R, zc], T.cor_pneu);
      const perfil = sx > 0 ? [[T.cubo_raio, 0], [0, 0]] : [[0, 0], [T.cubo_raio, 0]];
      revolucao('cubo', perfil, T.cubo_lados, [sx * (T.roda_x + hw + 2), R, zc], T.cor_cubo, 55, { superficie: true });
    }
  }
  for (const l of T.luzes) {
    const i = proximo();
    const sel = { origem: { op: 'cubo', id: i } };
    P.push(['cubo', { origemId: i, larg: m(l.larg), alt: m(l.alt), prof: m(l.prof), em: [m(l.em[0]), m(l.em[1] - l.alt / 2), m(l.em[2])] }]);
    parte(l.nome, sel, l.cor, 60);
  }
  /* rack de teto: dois trilhos longitudinais e travessas, de tubo redondo, apoiados no teto plano */
  if (T.rack) {
    const r = T.rack;
    const tubo = (nomeP, pontos) => {
      const i = proximo();
      P.push(['friso', { origemId: i, linha: { nome: `${nomeP}-${i}`, pontos: pontos.map(em3) }, normal: [0, 1, 0], perfil: { circulo: { raio: m(r.raio) } }, segmentosArco: 1 }]);
      parte(nomeP, { origem: { op: 'friso', id: i } }, r.cor, 60);
    };
    for (const sx of [-1, 1]) tubo('trilho', [[sx * r.x, r.y, r.z0], [sx * r.x, r.y, r.z1]]);
    for (const z of r.travessas) tubo('travessa', [[-r.x - 30, r.y + r.raio, z], [r.x + 30, r.y + r.raio, z]]);
  }
  /* para-lama trocado (peça separada): almofada arredondada sobre o arco da roda dianteira */
  if (T.paralama) {
    const q = T.paralama;
    const [x0, x1] = q.x, [y0, y1] = q.y, [z0, z1] = q.z;
    const v = [];
    for (const y of [y0, y1]) for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) v.push(em3([x, y, z]));
    const id2 = proximo();
    const sel = { origem: { op: 'subdivisao', id: id2 } };
    P.push(['subdivisao', { origemId: id2, vertices: v, faces: [[3, 2, 1, 0], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], niveis: 1, liso: 50 }]);
    parte('paraLama', sel, q.cor);
  }
  return P;
}

export const topoDaGaiola = (T) => gaiola(T).pontos;
