/* carro-comum — gerador dos três carros do jogo, compartilhado pelas receitas jogo-carro-n1/n2/n3.
 * A lataria é UMA chapa lisa e contínua: `subdivisao` de nível 1 de uma gaiola de `gaiolaPorEstacoes` com `simetria: 'x'`. Cada estação tem 8 colunas, do fundo (x = 0, plano da soleira) à costura do teto:
 * fundo, soleira, baixo, meio, vinco, cintura, quina (borda do teto) e centro (eixo). A seção de cada estação é `[[x, y] x 6 níveis, y do eixo]`, em mm, como a TABELA da lataria do carro-quadrado
 * (soleira, baixo, meio, vinco lateral, cintura, quina, eixo). As estações das pontas (`w`: deslocamentos em z por coluna, `k`: fator em x) dão a curva da face de frente e de trás, e a tampa plana fecha cada ponta.
 * Os vincos são os do carro-quadrado (vinco lateral vivo, cintura 0,28, quina 0,14). Vidros e para-choques são faces da chapa pintadas por caixa e normal; os arcos de roda são recortados por lathe fechado subtraído.
 * Referencial: y para cima, chão em y = 0, centro da pegada em x = 0 e z = 0, frente em +z. Tabela em mm, malha em metro. */
import { gaiolaPorEstacoes } from '../procedural/nucleo/gaiola-por-estacoes.js';

export const m = (mm) => mm / 1000;
const em3 = (p) => p.map(m);
const COLUNAS = ['fundo', 'soleira', 'baixo', 'meio', 'vinco', 'cintura', 'quina', 'centro'];

export function gaiola(T) {
  const estacoes = T.estacoes.map((e) => {
    const [sol, bai, mei, vin, cin, qui, eixo] = e.s;
    const k = e.k ?? 1;
    const w = e.w ?? [0, 0, 0, 0, 0, 0, 0, 0];
    const pts = [[0, sol[1]], sol, bai, mei, vin, cin, qui, [0, eixo]];
    return {
      nome: e.nome, em: m(e.z),
      colunas: COLUNAS.map((c, j) => ({ nome: c, em: [m(pts[j][0] * (j === 0 || j === 7 ? 1 : k)), m(pts[j][1]), m(w[j])] })),
    };
  });
  const g = gaiolaPorEstacoes({
    eixo: 'z', simetria: 'x', estacoes,
    vincos: [
      { nome: 'vincoLateral', coluna: 'vinco', nitidez: T.vincos.lateral },
      { nome: 'cintura', coluna: 'cintura', nitidez: T.vincos.cintura },
      { nome: 'quina', coluna: 'quina', nitidez: T.vincos.quina },
    ],
    niveis: 1,
  });
  const nome = (e, c) => `${e}_${c}`;
  const tampa = (e) => COLUNAS.map((c) => nome(e, c));
  const primeira = estacoes[0].nome, ultima = estacoes[estacoes.length - 1].nome;
  const faces = [...g.passo.faces, tampa(primeira).slice().reverse(), tampa(ultima)];
  return { pontos: g.pontos, passo: { ...g.passo, faces } };
}

export function gerarPassos(T) {
  const P = [];
  let id = 1;
  const proximo = () => id++;
  const parte = (nomeP, sel, material, angulo = 50) => P.push(['parte', { nome: nomeP, sel, material }], ['liso', { angulo, sel }]);
  const g = gaiola(T);
  const casca = proximo();
  const CASCA = { origem: { op: 'subdivisao', id: casca } };
  P.push(['subdivisao', { origemId: casca, ...g.passo, niveis: 1, liso: 50 }]);
  /* arcos de roda: lathe fechado de raio 40 mm maior que o pneu, subtraído da chapa */
  const R = T.roda_raio, hw = T.roda_largura / 2;
  const cortes = [];
  for (const sx of [-1, 1]) {
    for (const zc of [T.eixo_frente, -T.eixo_tras]) {
      const i = proximo();
      const sel = { origem: { op: 'lathe', id: i } };
      const h = T.arco_fundo / 2, rc = R + T.arco_folga;
      const xFora = T.roda_x + hw + 20;
      P.push(['lathe', { origemId: i, perfil: [[0, -h], [rc, -h], [rc, h], [0, h]].map(([r, y]) => [m(r), m(y)]), lados: 16, segmentosArco: 1 }]);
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
  /* vidros e para-choques: faces da chapa pintadas por caixa (mm) e normal; as colunas ficam na cor da carroceria */
  for (const v of T.vidros) {
    const regiao = { min: v.min.map(m), max: v.max.map(m) };
    for (const dir of v.dirs) P.push(['material', { sel: { regiao, onde: { normal: { dir, ate: v.ate } } }, usa: v.cor ?? T.cor_vidro }]);
  }
  for (const b of T.paraChoques) {
    const regiao = { min: b.min.map(m), max: b.max.map(m) };
    P.push(['material', { sel: { regiao }, usa: T.cor_pc }]);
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
  /* tubos soltos (o para-choque caído do n1) */
  for (const t of T.tubos ?? []) {
    const i = proximo();
    P.push(['friso', { origemId: i, linha: { nome: `${t.nome}-${i}`, pontos: t.pontos.map(em3) }, normal: [0, 1, 0], perfil: { circulo: { raio: m(t.raio) } }, segmentosArco: 2 }]);
    parte(t.nome, { origem: { op: 'friso', id: i } }, t.cor, 60);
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
