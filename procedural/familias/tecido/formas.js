/* formas.js — o pano que sai de conta, sem queda, em milímetro: a cortina presa nas argolas (`pender`), a toalha dobrada (`dobrar`) e a
   enrolada (`enrolar`). As três são a mesma fita: um corte do pano, a linha do meio dele, repetido em fileiras, com a espessura para os
   dois lados. A cortina repete o corte de cima para baixo; a toalha, de um lado ao outro.

   A cortina nasce no alto, y = 0, e desce; a toalha e o rolo assentam em y = 0, com a frente em +z e o fundo em z = 0. */
import { ErroDaQueda, facesQueSeAtravessam } from './queda.js';

const centesimo = (v) => Math.round(v * 100) / 100 + 0;
const passo = (de, ate, n) => Array.from({ length: n + 1 }, (_, i) => de + (ate - de) * i / n);

/* a normal da linha em cada ponto, no plano dela, alongada na esquina para a espessura não afinar */
function normaisDaLinha(L) {
  const lados = L.slice(1).map((b, i) => { const d = [b[0] - L[i][0], b[1] - L[i][1]]; const m = Math.hypot(...d); return [-d[1] / m, d[0] / m]; });
  return L.map((_, i) => {
    const [a, b] = [lados[Math.max(0, i - 1)], lados[Math.min(lados.length - 1, i)]]; const s = [a[0] + b[0], a[1] + b[1]]; const m = Math.hypot(...s);
    const alonga = Math.min(1.5, 2 / m); return [s[0] / m * alonga, s[1] / m * alonga];
  });
}

/** A fita fechada: `cortes` são as linhas do meio, todas com o mesmo número de pontos, e `por(corte, [u, v])` põe um ponto delas no espaço. */
function fita(cortes, espessura, por) {
  const K = cortes[0].length; const vertices = []; const faces = [];
  cortes.forEach((linha, j) => { const n = normaisDaLinha(linha); for (const lado of [1, -1]) linha.forEach((p, i) => vertices.push(por(j, p.map((c, e) => c + lado * n[i][e] * espessura / 2)).map(centesimo))); });
  const id = (j, lado, i) => j * 2 * K + lado * K + i; const quad = (a, b, c, d) => faces.push([a, b, c], [a, c, d]);
  for (let j = 0; j + 1 < cortes.length; j += 1) {
    for (let i = 0; i + 1 < K; i += 1) { quad(id(j, 0, i), id(j, 0, i + 1), id(j + 1, 0, i + 1), id(j + 1, 0, i)); quad(id(j, 1, i), id(j + 1, 1, i), id(j + 1, 1, i + 1), id(j, 1, i + 1)); }
    quad(id(j, 0, 0), id(j + 1, 0, 0), id(j + 1, 1, 0), id(j, 1, 0)); quad(id(j, 0, K - 1), id(j, 1, K - 1), id(j + 1, 1, K - 1), id(j + 1, 0, K - 1));
  }
  const f = cortes.length - 1;
  for (let i = 0; i + 1 < K; i += 1) { quad(id(0, 0, i), id(0, 1, i), id(0, 1, i + 1), id(0, 0, i + 1)); quad(id(f, 0, i), id(f, 0, i + 1), id(f, 1, i + 1), id(f, 1, i)); }
  const volume = faces.reduce((s, [a, b, c]) => { const [p, q, r] = [vertices[a], vertices[b], vertices[c]]; return s + p[0] * (q[1] * r[2] - q[2] * r[1]) - p[1] * (q[0] * r[2] - q[2] * r[0]) + p[2] * (q[0] * r[1] - q[1] * r[0]); }, 0);
  return { vertices, faces: volume < 0 ? faces.map(([a, b, c]) => [a, c, b]) : faces };
}

function pronto(malha, teto, medidas = {}) {
  if (malha.faces.length > teto) throw new ErroDaQueda(`a forma pede ${malha.faces.length} triângulos e o teto é ${teto}; aumente o teto ou peça menos dobras`);
  const atravessadas = facesQueSeAtravessam(malha).length;
  if (atravessadas) throw new ErroDaQueda(`${atravessadas} par(es) de faces do pano se atravessam; dê mais espaço às dobras ou afine o pano`);
  return { ...malha, medidas: { triangulos: malha.faces.length, atravessadas, ...medidas }, ajustes: [] };
}

/* o corte de uma prega: a fração do caminho e a da fundura, por quantos pontos ela tem */
const PREGAS = { 4: [[0, 0], [0.25, 1], [0.5, 0], [0.75, -1]], 6: [[0, 0], [0.17, 0.87], [0.33, 0.87], [0.5, 0], [0.67, -0.87], [0.83, -0.87]] };

/* a prega de seis pontos é redonda e vale mais que uma faixa a mais: entra quando cabe com duas */
const FAIXAS_DA_PREGA_REDONDA = 2;
/** A cortina: presa em `argolas` pontos no alto, com uma prega inteira entre duas argolas. O pano tem a mesma largura de tecido em toda
    altura (`franzido` vezes a largura de baixo), e por isso a prega é funda em cima, onde ele está junto, e abre embaixo. */
export function pender({ larguraEmCima: cima, larguraEmbaixo: baixo, alturaDaCortina: altura, argolas, franzido, caimento, alturaDaFaixa, espessura, triangulos }) {
  const pregas = argolas - 1; const tecido = franzido * baixo;
  const tamanho = (n, faixas) => (4 * n * pregas + 4) * faixas + 4 * n * pregas;
  const n = tamanho(6, FAIXAS_DA_PREGA_REDONDA) <= triangulos ? 6 : 4; const faixas = Math.min(8, Math.floor((triangulos - 4 * n * pregas) / (4 * n * pregas + 4)));
  if (faixas < 2) throw new ErroDaQueda(`o teto de ${triangulos} triângulos não dá duas faixas em ${pregas} pregas, que pedem ${tamanho(4, 2)}; aumente o teto ou use menos argolas`);
  const ondas = PREGAS[n];
  const linhaCom = (largura, fundo, t) => {
    const p = largura / pregas; const L = [];
    for (let k = 0; k < pregas; k += 1) for (const [u, f] of ondas) {
      /* cada prega é um pouco mais funda ou mais rasa que a vizinha, e isso cresce para baixo; a argola não sai do lugar em cima */
      const muda = 1 + 0.3 * t * Math.sin(k * 2.3 + 1 + f); const anda = k || u ? 0.14 * t * p * Math.sin(k * 1.7 + 0.5 + u * 2) : 0;
      L.push([-largura / 2 + (k + u) * p + anda, f * fundo * muda]);
    }
    return [...L, [largura / 2, 0]];
  };
  const comprimento = (L) => L.slice(1).reduce((s, b, i) => s + Math.hypot(b[0] - L[i][0], b[1] - L[i][1]), 0);
  /* as alturas ficam mais perto umas das outras em cima, onde a largura muda depressa */
  const T = passo(0, 1, faixas).map((t) => t * (0.4 + 0.6 * t));
  /* a fileira de dentro mais perto da faixa vai para a altura dela, e a receita troca a cor numa linha reta */
  if (alturaDaFaixa) { const alvo = alturaDaFaixa / altura; const k = T.slice(1, -1).reduce((m, t, i) => (Math.abs(t - alvo) < Math.abs(T[m] - alvo) ? i + 1 : m), 1); T[k] = alvo; }
  let menor = Infinity; let maior = 0;
  const cortes = T.map((t) => {
    const largura = cima + (baixo - cima) * Math.sqrt(t); let [a, b] = [0, tecido];
    for (let v = 0; v < 50; v += 1) { const meio = (a + b) / 2; if (comprimento(linhaCom(largura, meio, t)) < tecido) a = meio; else b = meio; }
    menor = Math.min(menor, a); maior = Math.max(maior, a); return linhaCom(largura, a, t);
  });
  const barra = (x, t) => { const u = (x / (cima + (baixo - cima) * Math.sqrt(t)) + 0.5) * pregas; const s = Math.sin(Math.PI * Math.max(0, Math.min(pregas, u))); return -caimento * (1 - t) * (1 - t) * s * s; };
  return pronto(fita(cortes, espessura, (j, [x, z]) => [x, -altura * T[j] + barra(x, T[j]), z]), triangulos, { funduraEmCimaMm: maior, funduraEmbaixoMm: menor });
}

const arco = (z, y, raio, de, ate, n) => passo(de, ate, n).map((g) => { const a = g * Math.PI / 180; return [z + raio * Math.cos(a), y + raio * Math.sin(a)]; });

/** A toalha dobrada ao meio uma ou duas vezes, com o lombo redondo na frente. As camadas ficam a um vão uma da outra e a de dentro entra
    um pouco dos lados, para se lerem. */
export function dobrar({ larguraDobrada: largura, profundidadeDobrada: fundo, alturaDobrada: altura, vezesAoMeio, triangulos }) {
  const camadas = 2 ** vezesAoMeio; const vao = altura * 0.045; const e = (altura - vao * (camadas - 1)) / camadas; const y = (k) => e / 2 + k * (e + vao);
  const fino = triangulos >= 140; const recuo = Math.min(6, e / 2); let linha; let dentro;
  if (vezesAoMeio === 1) {
    const r = (y(1) - y(0)) / 2; linha = [[0, y(0)], ...arco(fundo - e / 2 - r, y(0) + r, r, -90, 90, fino ? 8 : 6), [0, y(1)]]; dentro = linha.map(() => 0);
  } else {
    const [R, r] = [(y(3) - y(0)) / 2, (y(2) - y(1)) / 2]; const z = fundo - e / 2 - R;
    const [fora, volta, miolo] = [arco(z, y(0) + R, R, -90, 90, 6), arco(e / 2 + r, y(2) + r, r, 90, 270, fino ? 3 : 2), arco(z, y(1) + r, r, 90, -90, fino ? 4 : 3)];
    linha = [[e / 2, y(0)], ...fora, ...volta, ...miolo, [e / 2, y(1)]]; dentro = linha.map((_, i) => (i > fora.length + volta.length - 1 ? recuo : 0));
  }
  const K = linha.length; let i = -1;
  const malha = fita([linha, linha], e, (j, [z, alto]) => { i += 1; return [(j ? 1 : -1) * (largura / 2 - dentro[i % K]), alto, z]; });
  return pronto(malha, triangulos, { camadas, camadaMm: e });
}

/* o giro, em torno do rolo, que o deixa deitado num lado plano com o centro de massa em cima dele; entre os que servem, o menor */
function deitar(P, linha) {
  const trechos = linha.slice(1).map((b, i) => [linha[i], b, Math.hypot(b[0] - linha[i][0], b[1] - linha[i][1])]); const total = trechos.reduce((s, t) => s + t[2], 0);
  const [cz, cy] = [0, 1].map((c) => trechos.reduce((s, [a, b, m]) => s + m * (a[c] + b[c]) / 2, 0) / total); const giros = [];
  for (const a of P) for (const b of P) {
    const m = Math.hypot(b[0] - a[0], b[1] - a[1]); if (m < 1e-6) continue; const [uz, uy] = [(b[0] - a[0]) / m, (b[1] - a[1]) / m];
    if (P.some((p) => uz * (p[1] - a[1]) - uy * (p[0] - a[0]) < -1e-6)) continue;
    const no = (cz - a[0]) * uz + (cy - a[1]) * uy; if (no > 0 && no < m) giros.push({ g: -Math.atan2(uy, uz), firme: no > 0.1 * m && no < 0.9 * m });
  }
  const firmes = giros.filter((o) => o.firme); return (firmes.length ? firmes : giros).reduce((m, { g }) => (Math.abs(g) < Math.abs(m) - 1e-9 ? g : m), Infinity);
}

/** A toalha enrolada, deitada de lado a lado num lado plano, com a ponta por baixo. */
export function enrolar({ comprimentoDoRolo: comprimento, diametroDoRolo: diametro, voltas, triangulos }) {
  const vao = diametro * 0.03; const e = (diametro / 2 - vao * voltas) / (voltas + 1.5); const recua = e + vao; const R = diametro / 2 - e / 2;
  const n = Math.min(24 * voltas, Math.floor((triangulos - 4) / 8)); if (n < 8 * voltas) throw new ErroDaQueda(`o teto de ${triangulos} triângulos dá ${n} lados em ${voltas} voltas, e cada volta pede 8; aumente o teto ou use menos voltas`);
  const espiral = passo(0, voltas, n).map((v) => { const a = Math.PI * (2 * v - 0.5); const r = R - recua * v; return [r * Math.cos(a), r * Math.sin(a)]; });
  const corte = espiral.flatMap((p, i, L) => { const q = normaisDaLinha(L)[i]; return [1, -1].map((l) => p.map((c, k) => c + l * q[k] * e / 2)); });
  const giro = deitar(corte, espiral); const [co, se] = [Math.cos(giro), Math.sin(giro)]; const deitada = espiral.map(([z, y]) => [z * co - y * se, z * se + y * co]);
  const crua = fita([deitada, deitada], e, (j, [z, y]) => [(j ? 1 : -1) * comprimento / 2, y, z]);
  /* a espiral encolhe para dentro e os lados são retos, por isso o corte cresce até a maior medida dele ser o diâmetro pedido */
  const faixa = (c) => { const V = crua.vertices.map((v) => v[c]); return [Math.min(...V), Math.max(...V)]; };
  const [[y0, y1], [z0, z1]] = [faixa(1), faixa(2)]; const cresce = diametro / Math.max(y1 - y0, z1 - z0);
  return pronto({ ...crua, vertices: crua.vertices.map(([x, y, z]) => [x, centesimo((y - y0) * cresce), centesimo((z - z0) * cresce)]) }, triangulos, { camadaMm: e * cresce });
}
