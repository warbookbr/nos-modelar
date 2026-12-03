/* carro-quadrado/lataria/receita/frente-traseira.js — grade, faróis, setas, lanternas, placas, puxador, fechadura e escapamento. */
import { m } from './chapa.js';
import { prepararRaios } from '../../../../../nucleo/selecao-geometrica.js';

function caixa(op, id, x0, x1, y0, y1, z0, z1, chanfro) {
  const args = {
    origemId: id,
    larg: m(x1 - x0),
    alt: m(y1 - y0),
    prof: m(z1 - z0),
    em: [m((x0 + x1) / 2), m(y0), m((z0 + z1) / 2)],
  };
  if (op === 'chamferBox') args.chanfro = m(chanfro);
  return [op, args];
}

/* prisma de contorno arredondado: o contorno (x, y em mm, anti-horário visto de +z, em estrela em torno de `centro`) extrudado de z1 (dentro) a z0 (fora, z0 < z1),
   com um bisel de `bisel` mm na borda de fora; faces só de quatro ou três lados, fechado e orientado para fora */
function prismaDeContorno(id, pts, centro, z0, z1, bisel) {
  const n = pts.length;
  const area = pts.reduce((a, p, i) => { const q = pts[(i + 1) % n]; return a + (p[0] * q[1] - q[0] * p[1]); }, 0);
  const lado = area > 0 ? 1 : -1;
  const dentro = pts.map((p, i) => {
    const a = pts[(i + n - 1) % n];
    const b = pts[(i + 1) % n];
    const n1 = [(p[1] - a[1]), -(p[0] - a[0])];
    const n2 = [(b[1] - p[1]), -(b[0] - p[0])];
    const l1 = Math.hypot(...n1) || 1;
    const l2 = Math.hypot(...n2) || 1;
    const nx = n1[0] / l1 + n2[0] / l2;
    const ny = n1[1] / l1 + n2[1] / l2;
    const ln = Math.hypot(nx, ny) || 1;
    const k = bisel / Math.max(0.2, (nx * n1[0] / l1 + ny * n1[1] / l1) / ln);
    return [p[0] - lado * (nx / ln) * k, p[1] - lado * (ny / ln) * k];
  });
  const anel = (ps, z) => ps.map((p) => [m(p[0]), m(p[1]), m(z)]);
  const verts = [...anel(pts, z1), ...anel(pts, z0 + bisel), ...anel(dentro, z0), [m(centro[0]), m(centro[1]), m(z1)], [m(centro[0]), m(centro[1]), m(z0)]];
  const cT = 3 * n;
  const cF = 3 * n + 1;
  const faces = [];
  for (let i = 0; i < n; i += 1) {
    const j = (i + 1) % n;
    faces.push([i, n + i, n + j, j]);
    faces.push([n + i, 2 * n + i, 2 * n + j, n + j]);
    faces.push([i, j, cT]);
    faces.push([2 * n + j, 2 * n + i, cF]);
  }
  return ['subdivisao', { origemId: id, niveis: 0, vertices: verts, faces }];
}

/* contorno da faixa e do puxador, anti-horário visto de +z: o puxador de pontas redondas (raio `raioPonta` nos cantos de baixo) pendurado na faixa fina de lanterna a lanterna (pontas de meia altura) */
function contornoFaixaEPuxador(p) {
  const arco = (cx, cy, a0, a1, r, k) => Array.from({ length: k + 1 }, (_, i) => { const a = ((a0 + (a1 - a0) * i / k) * Math.PI) / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  const rf = (p.y1 - p.faixaY0) / 2;
  const yf = p.faixaY0 + rf;
  const direita = [
    ...arco(p.meiaLarg - p.raioPonta, p.y0 + p.raioPonta, -90, 0, p.raioPonta, 6),
    [p.meiaLarg, p.faixaY0],
    ...arco(p.faixaMeiaLarg - rf, yf, -90, 90, rf, 8),
  ];
  const esquerda = direita.map(([x, y]) => [-x, y]).reverse();
  return [...direita, ...esquerda];
}

/* o caminho do pisca em planta, por altura y: a face da frente (z de `seta.zFrente`, com a queda de 8 mm para o canto que ela já tinha) até encontrar a pele da chapa
   `lado.recuoDaPeleMm` para dentro, e daí a pele, que dobra o canto e corre pela lateral até `lado.comprimentoMm` atrás de `zFrente`; os cantos de trás, vistos de lado,
   são arcos de `raioCimaMm` e `raioBaixoMm` na altura da moldura (y0 - 1,8 a y1 + 1,8); `alongarMm` leva o fim de trás esse tanto mais para trás. A pele vem de raios em planta que saem de (x0, 20 mm atrás do z de trás) e voltam de fora,
   de 1,5 em 1,5 grau, de +z a +x, numa grade de alturas de 4 em 4 mm. Devolve (y, u, alongarMm) => [x, z, nx, nz], com u de 0 a 1 pelo comprimento do caminho e (nx, nz) a normal de fora em planta */
const MOLDURA_DO_PISCA_MM = 1.8;
function caminhoDoPisca(T, pele) {
  const st = T.frentePecas.seta;
  const ld = st.lado;
  const av = T.frentePecas.avanco ?? { mm: 0, margemMm: 0 };
  const zTras = st.zFrente + av.mm - ld.comprimentoMm;
  const yBaixo = st.y0 - MOLDURA_DO_PISCA_MM;
  const yCima = st.y1 + MOLDURA_DO_PISCA_MM;
  const memoria = new Map();
  /* só as faces da pele no canto (o raio sai de fora e para no centro, em x0 e 20 mm atrás do z de trás): o lançador olha triângulo por triângulo */
  const naRegiao = [...pele.st.F.keys()].filter((id) => pele.st.F.get(id).vs.some((v) => { const p = pele.st.V.get(v); return p && p[0] > (st.x0 - 20) / 1000 && p[2] > (zTras - 40) / 1000 && p[1] > (yBaixo - 30) / 1000 && p[1] < (yCima + 30) / 1000; }));
  const raios = prepararRaios(pele.st.V, pele.st.F, naRegiao);
  /* a pele em planta numa grade de alturas, de `PASSO_Y_MM` em `PASSO_Y_MM` a partir da moldura de baixo, com raios de 1,5 em 1,5 grau; entre duas alturas, linear */
  const PASSO_Y_MM = 4;
  const grade = new Map();
  const cruaNaGrade = (iy) => {
    if (grade.has(iy)) return grade.get(iy);
    const yg = yBaixo + iy * PASSO_Y_MM;
    const crua = [];
    for (let g = 0; g <= 60; g += 1) {
      const a = (g * 1.5 * Math.PI) / 180;
      const d = [Math.sin(a), 0, Math.cos(a)];
      const de = [st.x0 / 1000 + 2 * d[0], yg / 1000, (zTras - 20) / 1000 + 2 * d[2]];
      const hit = raios.primeiro(de, d.map((c) => -c));
      if (!hit) throw new Error(`o pisca não acha a pele em y ${yg.toFixed(1)}, ${g * 1.5} graus`);
      crua.push([hit.ponto[0] * 1000, hit.ponto[2] * 1000]);
    }
    grade.set(iy, crua);
    return crua;
  };
  const zDoFimDeTras = (y) => {
    const canto = (r, d) => (d >= r ? 0 : r - Math.sqrt(Math.max(0, r * r - (r - Math.max(0, d)) ** 2)));
    return zTras + Math.max(canto(ld.raioCimaMm, yCima - y), canto(ld.raioBaixoMm, y - yBaixo));
  };
  const linha = (y, alongarMm) => {
    const chave = `${y.toFixed(3)} ${alongarMm}`;
    if (memoria.has(chave)) return memoria.get(chave);
    const tY = Math.max(0, Math.min(1, (y - st.y0) / (st.y1 - st.y0)));
    const curvY = Math.sin(Math.PI * tY);
    /* a pele em planta nesta altura, de +z (a frente) a +x (a lateral), e a mesma pele recuada pela normal */
    const iy = Math.floor((y - yBaixo) / PASSO_Y_MM);
    const fy = (y - yBaixo) / PASSO_Y_MM - iy;
    const ca = cruaNaGrade(iy);
    const cb = cruaNaGrade(iy + 1);
    const crua = ca.map((p, g) => [p[0] + (cb[g][0] - p[0]) * fy, p[1] + (cb[g][1] - p[1]) * fy]);
    /* a face anda `avanco.mm` para a frente, até `recuoDaPeleMm` mais `avanco.margemMm` atrás da pele em x0 (em cima, onde a pele dobra para o lábio, ela anda menos) */
    const zF = Math.min(st.zFrente + av.mm - 5.5 * tY, crua[0][1] - ld.recuoDaPeleMm - av.margemMm);
    const xC = 762 + 2.5 * curvY - 3.0 * tY;
    const zFace = (x) => zF - 8 * ((x - st.x0) / (xC - st.x0)) ** 2;
    const normalEm = (pts, i) => {
      const a = pts[Math.max(0, i - 1)];
      const b = pts[Math.min(pts.length - 1, i + 1)];
      const tx = b[0] - a[0];
      const tz = b[1] - a[1];
      const l = Math.hypot(tx, tz) || 1;
      return [-tz / l, tx / l];
    };
    const recuada = crua.map((p, i) => { const [nx, nz] = normalEm(crua, i); return [p[0] - nx * ld.recuoDaPeleMm, p[1] - nz * ld.recuoDaPeleMm]; });
    /* onde a pele recuada passa para trás da face da frente */
    let k = recuada.findIndex((p) => p[1] <= zFace(p[0]));
    if (k < 1) throw new Error(`a face do pisca não encontra a pele em y ${y.toFixed(1)}`);
    const pa = recuada[k - 1];
    const pb = recuada[k];
    const da = pa[1] - zFace(pa[0]);
    const db = pb[1] - zFace(pb[0]);
    const t = da / (da - db);
    const xJ = pa[0] + (pb[0] - pa[0]) * t;
    const pts = [];
    const nFace = 16;
    for (let i = 0; i <= nFace; i += 1) { const x = st.x0 + ((xJ - st.x0) * i) / nFace; pts.push([x, zFace(x)]); }
    const zFim = zDoFimDeTras(y) - alongarMm;
    for (; k < recuada.length; k += 1) {
      const p = recuada[k];
      if (p[1] <= zFim) {
        const q = pts[pts.length - 1];
        const s = (q[1] - zFim) / (q[1] - p[1]);
        pts.push([q[0] + (p[0] - q[0]) * s, zFim]);
        break;
      }
      pts.push(p);
    }
    if (pts[pts.length - 1][1] > zFim + 0.01) throw new Error(`a pele do pisca não chega a z ${zFim.toFixed(1)} em y ${y.toFixed(1)}`);
    const nrm = pts.map((_, i) => normalEm(pts, i));
    const acum = [0];
    for (let i = 1; i < pts.length; i += 1) acum.push(acum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const r = { pts, nrm, acum, avanco: zF - (st.zFrente - 5.5 * tY), fimDaFace: acum[nFace] };
    memoria.set(chave, r);
    return r;
  };
  const caminho = (y, u, alongarMm = 0) => {
    const { pts, nrm, acum } = linha(y, alongarMm);
    const alvo = Math.max(0, Math.min(1, u)) * acum[acum.length - 1];
    let i = 1;
    while (i < acum.length - 1 && acum[i] < alvo) i += 1;
    const s = (alvo - acum[i - 1]) / ((acum[i] - acum[i - 1]) || 1);
    const p = [0, 1].map((c) => pts[i - 1][c] + (pts[i][c] - pts[i - 1][c]) * s);
    const n = [0, 1].map((c) => nrm[i - 1][c] + (nrm[i][c] - nrm[i - 1][c]) * s);
    const l = Math.hypot(n[0], n[1]) || 1;
    return [p[0], p[1], n[0] / l, n[1] / l];
  };
  /* o comprimento do caminho na altura y, e quanto o fim de trás anda para a frente ali pelos cantos de trás da moldura */
  caminho.comprimento = (y, alongarMm = 0) => { const { acum } = linha(y, alongarMm); return acum[acum.length - 1]; };
  caminho.recuoDoFim = (y) => zDoFimDeTras(y) - zTras;
  /* o u em que a normal do caminho, em planta, chega a `graus` da frente (+z) para a lateral (+x), na altura y: o começo da quina */
  caminho.uNoAngulo = (y, graus) => {
    const { pts, nrm, acum } = linha(y, 0);
    /* interpolado entre os dois pontos em volta do ângulo: pelo primeiro ponto só, a borda saía em degraus de uma linha para a outra */
    const ang = (n) => (Math.atan2(n[0], n[1]) * 180) / Math.PI;
    for (let i = 1; i < pts.length; i += 1) {
      if (ang(nrm[i]) >= graus) {
        const a0 = ang(nrm[i - 1]);
        const t = Math.max(0, Math.min(1, (graus - a0) / ((ang(nrm[i]) - a0) || 1)));
        return (acum[i - 1] + (acum[i] - acum[i - 1]) * t) / acum[acum.length - 1];
      }
    }
    return 1;
  };
  /* o u do primeiro ponto do caminho, depois da face, que fica `mm` atrás da face nominal (`zFrente` mais o avanço), medido em z: na lateral, vista de lado */
  caminho.uAtrasDaFrente = (y, mm) => {
    const { pts, acum, fimDaFace } = linha(y, 0);
    const z = st.zFrente + av.mm - mm;
    for (let i = 1; i < pts.length; i += 1) {
      if (acum[i] > fimDaFace && pts[i][1] <= z) {
        const s = (pts[i - 1][1] - z) / ((pts[i - 1][1] - pts[i][1]) || 1);
        return (acum[i - 1] + (acum[i] - acum[i - 1]) * s) / acum[acum.length - 1];
      }
    }
    return 1;
  };
  /* quanto a face da frente andou para a frente na altura y (`T.frentePecas.avanco`): o farol e a grade andam o mesmo em cada altura */
  caminho.avancoEm = (y) => linha(Math.max(st.y0 - MOLDURA_DO_PISCA_MM, Math.min(st.y1 + MOLDURA_DO_PISCA_MM, y)), 0).avanco;
  return caminho;
}

/* a abertura do pisca na lateral da chapa, nos dois lados: vista de lado, o contorno da moldura com `lado.folgaMm` em volta (a borda de trás em z de trás menos a folga,
   com os cantos arredondados), extrudado em x de dentro da face da frente até fora da pele; vai no mesmo subtrair do vão frontal */
export function recortesDoPiscaNaChapa(T, proxId) {
  const st = T.frentePecas.seta;
  const ld = st.lado;
  const avMm = T.frentePecas.avanco?.mm ?? 0;
  const zTras = st.zFrente + avMm - ld.comprimentoMm - ld.folgaMm;
  const yB = st.y0 - MOLDURA_DO_PISCA_MM - ld.folgaMm;
  const yC = st.y1 + MOLDURA_DO_PISCA_MM + ld.folgaMm;
  const rC = ld.raioCimaMm + ld.folgaMm;
  const rB = ld.raioBaixoMm + ld.folgaMm;
  const zFora = st.zFrente + avMm + 60;
  const arco = (cz, cy, a0, a1, r) => Array.from({ length: 9 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / 8) * Math.PI) / 180; return [cz + r * Math.cos(a), cy + r * Math.sin(a)]; });
  /* [z, y] */
  const contorno = [[zFora, yB], [zFora, yC], ...arco(zTras + rC, yC - rC, 90, 180, rC), ...arco(zTras + rB, yB + rB, 180, 270, rB)];
  const centro = [(zFora + zTras) / 2, (yB + yC) / 2];
  const xDentro = st.x0 + 36;
  const xFora = 900;
  const prisma = (sinal) => {
    const n = contorno.length;
    const vs = [];
    for (const x of [xDentro, xFora]) for (const [z, y] of contorno) vs.push([sinal * x, y, z]);
    vs.push([sinal * xDentro, centro[1], centro[0]], [sinal * xFora, centro[1], centro[0]]);
    const faces = [];
    for (let i = 0; i < n; i += 1) {
      const j = (i + 1) % n;
      faces.push([i, j, n + j, n + i]);
      faces.push([j, i, 2 * n]);
      faces.push([n + i, n + j, 2 * n + 1]);
    }
    /* orientação para fora: volume assinado positivo */
    let vol = 0;
    for (const f of faces) for (let a = 1; a + 1 < f.length; a += 1) {
      const [p, q, r] = [vs[f[0]], vs[f[a]], vs[f[a + 1]]];
      vol += p[0] * (q[1] * r[2] - q[2] * r[1]) - p[1] * (q[0] * r[2] - q[2] * r[0]) + p[2] * (q[0] * r[1] - q[1] * r[0]);
    }
    const orientadas = vol > 0 ? faces : faces.map((f) => [...f].reverse());
    return { vertices: vs.map((v) => v.map(m)), faces: orientadas };
  };
  const passos = [];
  const solidos = [];
  for (const sinal of [1, -1]) {
    const id = proxId();
    passos.push(['subdivisao', { origemId: id, niveis: 0, ...prisma(sinal) }]);
    solidos.push({ origem: { op: 'subdivisao', id } });
  }
  return { passos, solidos };
}

export const ID_ESCAPAMENTO = 901;

export const ALIASES_FRENTE_TRASEIRA = [
  ['escapamentoInteiro', {
    unir: [
      { origem: { op: 'cilindro', id: ID_ESCAPAMENTO } },
      { origem: { op: 'cilindro', id: ID_ESCAPAMENTO, tampa: 'fundo' } },
      { origem: { op: 'cilindro', id: ID_ESCAPAMENTO, tampa: 'topo' } },
    ],
  }],
];

export function passosFrenteTraseira(T, proxId, pele) {
  const passos = [];
  const f = T.frentePecas;
  const t = T.traseiraPecas;
  const marcar = (nome, material, sel) => passos.push(['parte', { nome, material, sel }]);

  // --- GRADE FRONTAL (trapezoidal acompanhando a inclinação interna dos faróis, 7 lâminas finas sobre fundo escuro recuado) ---
  const fr = f.farol;
  /* o pisca, o farol e a grade andam para a frente (`f.avanco`), cada altura o que a face do pisca andou nela; o fundo da grade, o que ela andou no topo */
  const caminho = caminhoDoPisca(T, pele);
  const avEm = (y) => caminho.avancoEm(y);
  const avFundoDaGrade = Math.min(avEm(f.grade.y0), avEm(f.grade.y1));
  /* o z da pele da chapa em (x, y), olhando de frente: o farol e a grade andam até `avanco.margemMm` atrás dela, e não passam da face da lataria em volta */
  const zDaPele = new Map();
  const zPeleEm = (x, y) => {
    const chave = `${x.toFixed(1)} ${y.toFixed(1)}`;
    if (!zDaPele.has(chave)) {
      const hit = pele.raios.primeiro([x / 1000, y / 1000, 3], [0, 0, -1]);
      zDaPele.set(chave, hit ? hit.ponto[2] * 1000 : Infinity);
    }
    return zDaPele.get(chave);
  };
  const margemDoAvanco = f.avanco?.margemMm ?? 0;
  /* o avanço de um ponto cuja frente fica em `zFrenteDele`: o do pisca na mesma altura, até a margem atrás da pele, e nunca para trás */
  const avNoPonto = (x, y, zFrenteDele) => Math.max(0, Math.min(avEm(y), zPeleEm(x, y) - margemDoAvanco - zFrenteDele));
  /* a lâmina da grade, de frente em `zFrente`, anda o menor avanço do meio e das pontas dela */
  const avDaBarra = (y, zFrenteDela) => Math.min(...[0, 0.5, 1].map((t) => avNoPonto(xIntFarol(y) * t, y, zFrenteDela)));
  const xIntFarol = (y) => fr.x0Base + (fr.x0Topo - fr.x0Base) * Math.max(0, Math.min(1, (y - fr.y0) / (fr.y1 - fr.y0)));
  const barraTrap = (id, y0, y1, z0, z1, folga = 0) => {
    const x0 = xIntFarol(y0) - folga;
    const x1 = xIntFarol(y1) - folga;
    const verts = [
      [m(-x0), m(y0), m(z0)], [m(x0), m(y0), m(z0)], [m(x1), m(y1), m(z0)], [m(-x1), m(y1), m(z0)],
      [m(-x0), m(y0), m(z1)], [m(x0), m(y0), m(z1)], [m(x1), m(y1), m(z1)], [m(-x1), m(y1), m(z1)],
    ];
    return ['subdivisao', {
      origemId: id, niveis: 0, vertices: verts,
      faces: [
        [0, 3, 2, 1], [4, 5, 6, 7],
        [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7],
      ],
    }];
  };
  const idGradeFundo = proxId();
  passos.push(barraTrap(idGradeFundo, f.grade.y0 - 6, f.grade.y1 + 6, f.grade.zFundo0 + avFundoDaGrade, f.grade.zFundo1 + avFundoDaGrade, -2));
  const idGradeTopo = proxId();
  passos.push(barraTrap(idGradeTopo, f.grade.y1 - 5, f.grade.y1 + 1, f.grade.zFundo1 + avFundoDaGrade, f.grade.zMoldura + avDaBarra(f.grade.y1 - 2, f.grade.zMoldura), 1));
  const idGradeBase = proxId();
  passos.push(barraTrap(idGradeBase, f.grade.y0 - 1, f.grade.y0 + 5, f.grade.zFundo1 + avFundoDaGrade, f.grade.zMoldura + avDaBarra(f.grade.y0 + 2, f.grade.zMoldura), 1));
  marcar('gradeFrontal', 'plasticoFosco', { origem: { op: 'subdivisao', id: idGradeFundo } });
  marcar('gradeFrontal', 'plasticoPreto', { origem: { op: 'subdivisao', id: idGradeTopo } });
  marcar('gradeFrontal', 'plasticoPreto', { origem: { op: 'subdivisao', id: idGradeBase } });
  const passoLam = (f.grade.lamY1 - f.grade.lamY0) / (f.grade.laminas - 1);
  for (let k = 0; k < f.grade.laminas; k += 1) {
    const idL = proxId();
    const yL = f.grade.lamY0 + passoLam * k;
    passos.push(barraTrap(idL, yL, yL + f.grade.lamAlt, f.grade.zFundo1 + avFundoDaGrade, f.grade.zLamina + avDaBarra(yL + f.grade.lamAlt / 2, f.grade.zLamina), 2));
    marcar('gradeFrontal', 'plasticoPreto', { origem: { op: 'subdivisao', id: idL } });
  }

  /* helper para emitir par espelhado em X numa parte frontal */
  const emitirParFrente = (parte, passoFn, mat) => {
    const id = proxId();
    const passo = passoFn(id);
    const o = { op: passo[0], id };
    passos.push(passo);
    const idE = proxId();
    passos.push(['espelha', { eixo: 'x', origemId: idE, derivaDe: o, sel: { origem: o } }]);
    marcar(parte, mat, { origem: o });
    marcar(parte, mat, { origem: { op: 'espelha', id: idE, de: o } });
  };

  // --- FARÓIS PRINCIPAIS (trapézio inclinado na grade, refletor que enche o retângulo, bulbo quase escondido e lente estriada vertical) ---

  /* contorno trapezoidal com cantos arredondados (32 pontos anti-horários no plano XY):
     borda interna inclinada acompanhando a grade, borda externa vertical junto ao pisca */
  const pontosTrapezio = (inset, rCanto = 12) => {
    const y0 = fr.y0 + inset;
    const y1 = fr.y1 - inset;
    const x0b = fr.x0Base + inset;
    const x0t = fr.x0Topo + inset;
    const x1 = fr.x1 - inset;
    const cantos = [
      [x1, y0], [x1, y1], [x0t, y1], [x0b, y0],
    ];
    const segPorCanto = 8; // 4 * 8 = 32 pontos
    const pts = [];
    for (let k = 0; k < 4; k += 1) {
      const pPrev = cantos[(k + 3) % 4];
      const pCurr = cantos[k];
      const pNext = cantos[(k + 1) % 4];
      const d1x = pPrev[0] - pCurr[0]; const d1y = pPrev[1] - pCurr[1];
      const l1 = Math.hypot(d1x, d1y);
      const d2x = pNext[0] - pCurr[0]; const d2y = pNext[1] - pCurr[1];
      const l2 = Math.hypot(d2x, d2y);
      const r = Math.min(rCanto, l1 * 0.25, l2 * 0.25);
      const ax = pCurr[0] + (d1x / l1) * r; const ay = pCurr[1] + (d1y / l1) * r;
      const bx = pCurr[0] + (d2x / l2) * r; const by = pCurr[1] + (d2y / l2) * r;
      /* pontos distribuídos no arco quadrático do canto e metade da aresta seguinte */
      for (let s = 0; s < segPorCanto; s += 1) {
        if (s < 5) {
          const t = s / 4;
          const om = 1 - t;
          pts.push([om * om * ax + 2 * om * t * pCurr[0] + t * t * bx, om * om * ay + 2 * om * t * pCurr[1] + t * t * by]);
        } else {
          /* 3 pontos intermediários na reta até o próximo canto */
          const pNext2 = cantos[(k + 2) % 4];
          const e1x = pCurr[0] - pNext[0]; const e1y = pCurr[1] - pNext[1];
          const le1 = Math.hypot(e1x, e1y);
          const rNext = Math.min(rCanto, le1 * 0.25, Math.hypot(pNext2[0] - pNext[0], pNext2[1] - pNext[1]) * 0.25);
          const nx = pNext[0] + (e1x / le1) * rNext; const ny = pNext[1] + (e1y / le1) * rNext;
          const u = (s - 4) / 4;
          pts.push([bx + (nx - bx) * u, by + (ny - by) * u]);
        }
      }
    }
    return pts;
  };
  const N_FAROL = 32;
  const zFarolFrente = (x, y, extra = 0) => {
    const tY = (y - fr.y0) / (fr.y1 - fr.y0);
    const tX = Math.max(0, (x - fr.x0Base) / (fr.x1 - fr.x0Base));
    const z0 = fr.zLente1 - 6.0 * tY - 4.0 * tX * tX;
    /* a frente do vidro fica até 2,9 mm à frente desta face (o domo e os frisos) */
    return z0 + avNoPonto(x, y, z0 + 2.9) + extra;
  };

  /* 1. Fundo traseiro da carcaça preta (atrás da parábola, sem tampar o interior) */
  emitirParFrente('farol', (id) => caixa('cubo', id, fr.x0Base - 2, fr.x1 + 3, fr.y0 - 6, fr.y1 + 6, fr.zCarc0 - 4, fr.zCarc0 + 4), 'plasticoFosco');

  /* 2. Moldura/aro externo fino com cantos arredondados mais suaves (rCanto = 16), de `moldura.foraMm` a `moldura.dentroMm` para dentro do contorno do farol: um anel de frente `dzFrente` e de trás `dzTras`
     (pela frente inclinada do farol, `zFarolFrente`) ou em z `zTras` fixo; a parte clara vai só `moldura.profundidadeMm` para trás da frente, e atrás dela, até a carcaça, o mesmo anel fica escuro,
     para que de três quartos a parede de fora da moldura leia como a fresta escura em volta do farol, e não como uma faixa clara de 56 mm (decisão de 2026-12-03, item 3) */
  const anelDaMolduraDoFarol = (id, dzFrente, dzTras, zTras = null) => {
    const pExt = pontosTrapezio(fr.moldura.foraMm, 16);
    const pInt = pontosTrapezio(fr.moldura.dentroMm, 14);
    const zT = (x, y) => (zTras ?? zFarolFrente(x, y, dzTras));
    const verts = [];
    for (const [x, y] of pExt) verts.push([m(x), m(y), m(zT(x, y))]);
    for (const [x, y] of pExt) verts.push([m(x), m(y), m(zFarolFrente(x, y, dzFrente))]);
    for (const [x, y] of pInt) verts.push([m(x), m(y), m(zFarolFrente(x, y, dzFrente))]);
    for (const [x, y] of pInt) verts.push([m(x), m(y), m(zT(x, y))]);
    const faces = [];
    for (let i = 0; i < N_FAROL; i += 1) {
      const j = (i + 1) % N_FAROL;
      faces.push([i, j, N_FAROL + j, N_FAROL + i]);
      faces.push([N_FAROL + i, N_FAROL + j, 2 * N_FAROL + j, 2 * N_FAROL + i]);
      faces.push([2 * N_FAROL + i, 2 * N_FAROL + j, 3 * N_FAROL + j, 3 * N_FAROL + i]);
      faces.push([3 * N_FAROL + i, 3 * N_FAROL + j, j, i]);
    }
    return ['subdivisao', { origemId: id, niveis: 0, vertices: verts, faces }];
  };
  const dzMolduraFrente = -1.5;
  const dzMolduraTras = dzMolduraFrente - fr.moldura.profundidadeMm;
  emitirParFrente('farol', (id) => anelDaMolduraDoFarol(id, dzMolduraFrente, dzMolduraTras), 'bordaVidroFarol');
  emitirParFrente('farol', (id) => anelDaMolduraDoFarol(id, dzMolduraTras - 0.1, 0, fr.zCarc0 + 2), 'plasticoFosco');

  /* 3. O refletor (`fr.refletor`), que enche o retângulo do farol por trás do vidro, como na foto de frente: uma grade de `colunas` por `linhas` de `recuoMm` para dentro do contorno,
     com a borda `frenteMm` atrás da face e o fundo uma bacia de `profundidadeMm` no meio (zero na borda, pela quarta potência de u e de v), mais um relevo baixo e irregular de
     `relevoMm` (a soma de seis ondas de direções, passos e fases diferentes, que some na borda), que na prata acetinada dá as manchas claras e escuras da foto; fechado atrás por uma face plana em
     `zCarc0 + 5` e pelas quatro paredes. Até 2026-12-03 eram uma máscara prata com um furo de superelipse e uma parábola de três anéis atrás dele, que de frente liam como uma mancha arredondada no meio */
  const rf = fr.refletor;
  const ondas = [[1.3, 0.4, 0.7, 0.5], [0.6, -1.7, 2.1, 0.35], [2.9, 1.1, 4.0, 0.25], [-2.2, 2.7, 1.3, 0.2], [4.3, -1.6, 0.9, 0.15], [-3.1, 4.4, 2.6, 0.12]];
  const relevoDoRefletor = (u, v) => ondas.reduce((a, [fu, fv, fase, peso]) => a + peso * Math.sin(2 * Math.PI * (fu * u + fv * v) + fase), 0);
  const baciaDoRefletor = (u, v) => (1 - (2 * u - 1) ** 4) * (1 - (2 * v - 1) ** 4);
  const pontoDoRefletor = (u, v) => {
    const y = fr.y0 + rf.recuoMm + (fr.y1 - fr.y0 - 2 * rf.recuoMm) * v;
    const xL = xIntFarol(y) + rf.recuoMm;
    const x = xL + (fr.x1 - rf.recuoMm - xL) * u;
    const b = baciaDoRefletor(u, v);
    /* o fundo nunca passa de 2 mm à frente da face de trás do refletor */
    return [x, y, Math.max(fr.zCarc0 + 7, zFarolFrente(x, y, -rf.frenteMm) - rf.profundidadeMm * b + rf.relevoMm * Math.sqrt(b) * relevoDoRefletor(u, v))];
  };
  emitirParFrente('farol', (id) => {
    const C = rf.colunas;
    const L = rf.linhas;
    const zFundo = fr.zCarc0 + 5;
    const verts = [];
    for (let k = 0; k < 2; k += 1) {
      for (let r = 0; r <= L; r += 1) {
        for (let c = 0; c <= C; c += 1) {
          const [x, y, z] = pontoDoRefletor(c / C, r / L);
          verts.push([m(x), m(y), m(k === 1 ? z : zFundo)]);
        }
      }
    }
    const lado = C + 1;
    const camada = (L + 1) * lado;
    const idV = (k, r, c) => k * camada + r * lado + c;
    const faces = [];
    for (let r = 0; r < L; r += 1) {
      for (let c = 0; c < C; c += 1) {
        faces.push([idV(0, r, c), idV(0, r + 1, c), idV(0, r + 1, c + 1), idV(0, r, c + 1)]);
        faces.push([idV(1, r, c), idV(1, r, c + 1), idV(1, r + 1, c + 1), idV(1, r + 1, c)]);
      }
    }
    for (let c = 0; c < C; c += 1) {
      faces.push([idV(0, 0, c), idV(0, 0, c + 1), idV(1, 0, c + 1), idV(1, 0, c)]);
      faces.push([idV(0, L, c), idV(1, L, c), idV(1, L, c + 1), idV(0, L, c + 1)]);
    }
    for (let r = 0; r < L; r += 1) {
      faces.push([idV(0, r, 0), idV(1, r, 0), idV(1, r + 1, 0), idV(0, r + 1, 0)]);
      faces.push([idV(0, r, C), idV(0, r + 1, C), idV(1, r + 1, C), idV(1, r, C)]);
    }
    return ['subdivisao', { origemId: id, niveis: 0, vertices: verts, faces }];
  }, 'refletorFarol');

  /* 4. O bulbo (`fr.bulbo`), quase escondido no fundo do refletor: um cilindro de `raioMm` no centro do retângulo, com a ponta só `saiMm` à frente do refletor ali */
  emitirParFrente('farol', (id) => {
    const N = 16;
    const [cx, cy, zR] = pontoDoRefletor(0.5, 0.5);
    const r = fr.bulbo.raioMm;
    const z1 = zR + fr.bulbo.saiMm - 3;
    const z0 = z1 - 14;
    const verts = [];
    for (let i = 0; i < N; i += 1) {
      const a = (2 * Math.PI * i) / N;
      verts.push([m(cx + r * Math.cos(a)), m(cy + r * Math.sin(a)), m(z0)]);
    }
    for (let i = 0; i < N; i += 1) {
      const a = (2 * Math.PI * i) / N;
      verts.push([m(cx + r * 0.72 * Math.cos(a)), m(cy + r * 0.72 * Math.sin(a)), m(z1)]);
    }
    const idxB = verts.length; verts.push([m(cx), m(cy), m(z0)]);
    const idxF = verts.length; verts.push([m(cx), m(cy), m(z1 + 3)]);
    const faces = [];
    for (let i = 0; i < N; i += 1) {
      const j = (i + 1) % N;
      faces.push([j, i, idxB]);
      faces.push([i, j, N + j, N + i]);
      faces.push([N + i, N + j, idxF]);
    }
    return ['subdivisao', { origemId: id, niveis: 0, vertices: verts, faces }];
  }, 'calotaLampada');

  /* 6. Lente de vidro trapezoidal com 32 ESTRIAS VERTICAIS REAIS finas (fluted glass puro, sem telinha quadriculada) */
  emitirParFrente('farol', (id) => {
    const COLS = 64; // 32 caneluras verticais finas ao longo da largura do farol!
    const ROWS = 6;
    const yMin = fr.y0 + 3.0;
    const yMax = fr.y1 - 3.0;
    const ptGrade = (c, r, frente) => {
      const v = r / ROWS;
      const u = c / COLS;
      const y = yMin + (yMax - yMin) * v;
      const xL = xIntFarol(y) + 3.0;
      const xR = fr.x1 - 3.0;
      const x = xL + (xR - xL) * u;
      const bordaU = Math.min(u, 1 - u);
      const bordaV = Math.min(v, 1 - v);
      const domo = Math.min(1, bordaU * 14) * Math.min(1, bordaV * 6);
      const estria = frente ? (c % 2 === 1 ? 1.5 : -0.6) * domo : 0;
      const dz = frente ? (1.4 * domo + estria) : -3.2;
      return [m(x), m(y), m(zFarolFrente(x, y, dz))];
    };
    const verts = [];
    /* camada 0: face traseira (-z); camada 1: face frontal estriada (+z) */
    for (let k = 0; k < 2; k += 1) {
      for (let r = 0; r <= ROWS; r += 1) {
        for (let c = 0; c <= COLS; c += 1) {
          verts.push(ptGrade(c, r, k === 1));
        }
      }
    }
    const stride = COLS + 1;
    const camadaSize = (ROWS + 1) * stride;
    const idV = (k, r, c) => k * camadaSize + r * stride + c;
    const faces = [];
    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        /* face traseira (-z) */
        faces.push([idV(0, r, c), idV(0, r + 1, c), idV(0, r + 1, c + 1), idV(0, r, c + 1)]);
        /* face frontal estriada (+z) */
        faces.push([idV(1, r, c), idV(1, r, c + 1), idV(1, r + 1, c + 1), idV(1, r + 1, c)]);
      }
    }
    /* 4 bordas laterais fechando o vidro */
    for (let c = 0; c < COLS; c += 1) {
      faces.push([idV(0, 0, c), idV(0, 0, c + 1), idV(1, 0, c + 1), idV(1, 0, c)]); // base (-y)
      faces.push([idV(0, ROWS, c), idV(1, ROWS, c), idV(1, ROWS, c + 1), idV(0, ROWS, c + 1)]); // topo (+y)
    }
    for (let r = 0; r < ROWS; r += 1) {
      faces.push([idV(0, r, 0), idV(1, r, 0), idV(1, r + 1, 0), idV(0, r + 1, 0)]); // interno (-x)
      faces.push([idV(0, r, COLS), idV(0, r + 1, COLS), idV(1, r + 1, COLS), idV(1, r, COLS)]); // externo (+x)
    }
    return ['subdivisao', { origemId: id, niveis: 0, vertices: verts, faces }];
  }, 'lenteFarol');

  // --- SETAS DIANTEIRAS (a lente vem da face da frente, dobra o canto seguindo a pele da chapa e corre pela lateral, como na foto de lado) ---
  const stD = f.seta;
  const amostrarPeleFrente = (u, y, offsetMm = 0, alongarMm = 0) => {
    const [x, z, nx, nz] = caminho(y, u, alongarMm);
    return [m(x + nx * offsetMm), m(y), m(z + nz * offsetMm)];
  };

  /* gera a seta dianteira com 2 camadas limpas e cantos externos suavemente arredondados */
  const faixaCurvaFrente = (id, u0, u1, y0, y1, offFora, offTras, chanfroU = 0.015, chanfroY = 2.2, cols = 12, rows = 8, alongarMm = 0, faixaPorLinha = null, estrias = true) => {
    const verts = [];
    const arred = (u, dy) => {
      if (u <= 0.62) return 0;
      const k = (u - 0.62) / 0.38;
      return dy * k * k;
    };
    const stride = cols + 1;
    const camadaSize = (rows + 1) * stride;
    const idx = (camada, r, c) => camada * camadaSize + r * stride + c;
    for (let cam = 0; cam < 2; cam += 1) {
      const frente = cam === 1;
      for (let r = 0; r <= rows; r += 1) {
        const vr = r / rows;
        const bordaV = Math.min(vr, 1 - vr);
        for (let i = 0; i <= cols; i += 1) {
          const g = i / cols;
          const bordaU = Math.min(g, 1 - g);
          const dy = frente ? chanfroY * (1 - Math.min(1, bordaV * 4)) : 0;
          const yBot = y0 + dy;
          const yTop = y1 - dy;
          const y = yBot + (yTop - yBot) * vr;
          /* com `faixaPorLinha`, o u de cada linha vai da frente à trás que ela dá na altura da linha (o contorno de cantos redondos) */
          const [ua, ub] = faixaPorLinha ? faixaPorLinha(y0 + (y1 - y0) * vr) : [u0, u1];
          const u = ua + (ub - ua) * g;
          const domo = Math.min(1, bordaU * 5) * Math.min(1, bordaV * 4);
          const estriaH = frente && estrias && rows >= 12 ? (r % 2 === 1 ? 0.85 : -0.3) * domo : 0;
          const off = frente ? (offFora * (0.65 + 0.35 * domo) + estriaH) : offTras;
          verts.push(amostrarPeleFrente(u, y, off, alongarMm));
        }
      }
    }
    const faces = [];
    for (let r = 0; r < rows; r += 1) {
      for (let i = 0; i < cols; i += 1) {
        faces.push([idx(0, r, i), idx(0, r + 1, i), idx(0, r + 1, i + 1), idx(0, r, i + 1)]);
        faces.push([idx(1, r, i), idx(1, r, i + 1), idx(1, r + 1, i + 1), idx(1, r + 1, i)]);
      }
    }
    for (let i = 0; i < cols; i += 1) {
      faces.push([idx(0, 0, i), idx(0, 0, i + 1), idx(1, 0, i + 1), idx(1, 0, i)]);
      faces.push([idx(0, rows, i), idx(1, rows, i), idx(1, rows, i + 1), idx(0, rows, i + 1)]);
    }
    for (let r = 0; r < rows; r += 1) {
      faces.push([idx(0, r, 0), idx(1, r, 0), idx(1, r + 1, 0), idx(0, r + 1, 0)]);
      faces.push([idx(0, r, cols), idx(0, r + 1, cols), idx(1, r + 1, cols), idx(1, r, cols)]);
    }
    return ['subdivisao', { origemId: id, niveis: 0, vertices: verts, faces }];
  };

  /* 1. Carcaça preta interna do pisca (100% contida atrás e dentro da altura da lente âmbar, nunca vaza por cima); atrás ela passa da lente a folga da abertura e mais 0,5 mm, e assenta na borda de trás da abertura da chapa */
  emitirParFrente('setaDianteira', (id) => faixaCurvaFrente(id, 0.0, 1.0, stD.y0 + 3.0, stD.y1 - 3.0, -3.0, -9, 0.01, 1.0, 24, 6, stD.lado.folgaMm + 0.5), 'plasticoFosco');
  /* 2. Refletor cromado brilhante atrás da lente transparente âmbar + bulbo central luminoso */
  emitirParFrente('setaDianteira', (id) => faixaCurvaFrente(id, 0.03, 0.90, stD.y0 + 4, stD.y1 - 4, 1.4, -6, 0.015, 1.0, 24, 6), 'refletorFarol');
  /* o núcleo claro do meio (`refletorNucleo`, u 0,18 a 0,54, 42 mm dentro de cima e de baixo) saiu em 2026-12-03: com a quina de lente clara ele aparecia nela, à frente da máscara, como três blocos escuros */
  /* o contorno do âmbar em (u, y), com os cantos redondos de `ambar.cantos` (em mm pelo caminho): `folga` o encolhe (o anel da moldura entra esse tanto sobre ele); na frente
     o recuo é o do canto, e atrás é o que falta ao fim do caminho, que já recua pelos cantos da moldura (`recuoDoFim`) */
  const am = stD.ambar;
  const AMBAR_COLS = 28;
  const AMBAR_LINHAS = 24;
  const cantoMm = (r, d) => (d >= r ? 0 : r - Math.sqrt(Math.max(0, r * r - (r - Math.max(0, d)) ** 2)));
  /* o âmbar fica `molduraMm` mais `lenteClaraMm` dentro da borda do pisca em cima e embaixo; `dentroMm` dá o contorno de outra distância (a borda de dentro da moldura, onde começa a lente clara) */
  const insetDoAmbar = am.molduraMm + (am.lenteClaraMm ?? 0);
  const yAmb0 = stD.y0 + insetDoAmbar;
  const yAmb1 = stD.y1 - insetDoAmbar;
  const faixaDoAmbar = (y, folga = 0, dentroMm = insetDoAmbar) => {
    const L = caminho.comprimento(y);
    const dCima = stD.y1 - dentroMm - folga - y;
    const dBaixo = y - (stD.y0 + dentroMm + folga);
    const frente = Math.max(cantoMm(am.cantos.frenteCima, dCima), cantoMm(am.cantos.frenteBaixo, dBaixo)) + folga;
    const tras = Math.max(0, Math.max(cantoMm(am.cantos.trasCima, dCima), cantoMm(am.cantos.trasBaixo, dBaixo)) - caminho.recuoDoFim(y)) + folga;
    return [0.012 + frente / L, 1 - tras / L];
  };
  /* o âmbar em duas peças (`ambar.quina` e `ambar.lado`, decisão de 2026-12-03, "Sim aprovado"): a da frente, na altura do âmbar, da ponta de dentro até `quina.claroMm` antes de onde a normal do caminho chega a `quina.anguloGraus` da frente, com os cantos de fora de `quina.raioMm`; e a do lado, de `lado.inicioMm` atrás da face (vista de lado, em z) até `lado.fimMm` antes do fim do caminho, de `lado.baixoMm` acima de y0 a `lado.cimaMm` abaixo de y1, com os cantos da frente de `lado.raioFrenteMm` e os de trás de `ambar.cantos`; entre as duas, a quina é de lente clara, como na foto de lado */
  const aq = am.quina;
  const al = am.lado;
  const [yLado0, yLado1] = [stD.y0 + al.baixoMm, stD.y1 - al.cimaMm];
  /* o fim da peça da frente e o começo da do lado, em mm pelo caminho, são os da meia altura de cada uma em todas as alturas: medido a cada altura, o ângulo da normal oscila com a grade da pele e a borda saía ondulada */
  const yMeioDoAmbar = (yAmb0 + yAmb1) / 2;
  const mmAteAQuina = caminho.uNoAngulo(yMeioDoAmbar, aq.anguloGraus) * caminho.comprimento(yMeioDoAmbar);
  const faixaDaFrente = (y) => {
    const L = caminho.comprimento(y);
    const dCima = yAmb1 - y;
    const dBaixo = y - yAmb0;
    const dentro = Math.max(cantoMm(am.cantos.frenteCima, dCima), cantoMm(am.cantos.frenteBaixo, dBaixo));
    const fora = Math.max(cantoMm(aq.raioMm, dCima), cantoMm(aq.raioMm, dBaixo));
    return [0.012 + dentro / L, (mmAteAQuina - aq.claroMm - fora) / L];
  };
  const yMeioDoLado = (yLado0 + yLado1) / 2;
  const mmAteOLado = caminho.uAtrasDaFrente(yMeioDoLado, al.inicioMm) * caminho.comprimento(yMeioDoLado);
  const faixaDoLado = (y) => {
    const L = caminho.comprimento(y);
    const dCima = yLado1 - y;
    const dBaixo = y - yLado0;
    const frente = Math.max(cantoMm(al.raioFrenteMm, dCima), cantoMm(al.raioFrenteMm, dBaixo));
    const tras = Math.max(0, Math.max(cantoMm(am.cantos.trasCima, dCima), cantoMm(am.cantos.trasBaixo, dBaixo)) - caminho.recuoDoFim(y)) + al.fimMm;
    return [(mmAteOLado + frente) / L, 1 - tras / L];
  };
  /* o contorno fechado do âmbar (de baixo, da frente para trás; o lado de trás para cima; o de cima, de trás para a frente; o da frente para baixo), como [u, y] */
  const contornoDoAmbar = (folga, dentroMm = insetDoAmbar) => {
    const [y0c, y1c] = [stD.y0 + dentroMm, stD.y1 - dentroMm];
    const ys = Array.from({ length: AMBAR_LINHAS + 1 }, (_, r) => y0c + folga + ((y1c - y0c - 2 * folga) * r) / AMBAR_LINHAS);
    const linha = (y) => { const [a, b] = faixaDoAmbar(y, folga, dentroMm); return Array.from({ length: AMBAR_COLS + 1 }, (_, i) => [a + ((b - a) * i) / AMBAR_COLS, y]); };
    const baixo = linha(ys[0]);
    const cima = linha(ys[AMBAR_LINHAS]).reverse();
    const tras = ys.slice(1, -1).map((y) => [faixaDoAmbar(y, folga, dentroMm)[1], y]);
    const frente = ys.slice(1, -1).map((y) => [faixaDoAmbar(y, folga, dentroMm)[0], y]).reverse();
    return { pts: [...baixo, ...tras, ...cima, ...frente], n: { baixo: baixo.length, tras: tras.length, cima: cima.length } };
  };
  /* a moldura clara em anel, da borda de fora do pisca (u de 0 a 1, y da moldura) ao contorno do âmbar 1 mm para dentro dele: cada lado do âmbar vai ao lado de fora inteiro, de canto a canto (em baixo e em cima, o u da linha estica de 0 a 1; atrás e na frente, a altura estica da moldura de baixo à de cima), de modo que os cantos de fora, que o fim do caminho arredonda, têm pontos a cada 6 mm de altura (pelo raio a partir do meio, a corda entre o último ponto de cima e o primeiro de trás cortava o canto, que media uns 8 mm a mais de raio);
     duas camadas (`offFora` e `offTras` pela normal da pele) fechadas pelas paredes de fora e de dentro (uma folha inteira atrás da lente transparente apareceria através dela) */
  const anelDaMoldura = (id, offFora, offTras) => {
    const { pts: dentro, n } = contornoDoAmbar(1, am.molduraMm);
    const yB = stD.y0 - MOLDURA_DO_PISCA_MM;
    const yC = stD.y1 + MOLDURA_DO_PISCA_MM;
    const yD0 = dentro[0][1];
    const yD1 = dentro[n.baixo + n.tras][1];
    const altura = (y) => yB + ((y - yD0) / (yD1 - yD0)) * (yC - yB);
    const estica = (u, a, b) => (u - a) / (b - a);
    const [uB0, uB1] = [dentro[0][0], dentro[n.baixo - 1][0]];
    const [uC1, uC0] = [dentro[n.baixo + n.tras][0], dentro[n.baixo + n.tras + n.cima - 1][0]];
    const fora = dentro.map(([u, y], k) => {
      if (k < n.baixo) return [estica(u, uB0, uB1), yB];
      if (k < n.baixo + n.tras) return [1, altura(y)];
      if (k < n.baixo + n.tras + n.cima) return [estica(u, uC0, uC1), yC];
      return [0, altura(y)];
    });
    return anelEntre(id, fora, dentro, offFora, offTras);
  };
  /* um anel fechado entre dois contornos [u, y] com o mesmo número de pontos, em duas camadas (`offFora` e `offTras` pela normal da pele) fechadas pelas paredes de fora e de dentro */
  const anelEntre = (id, fora, dentro, offFora, offTras) => {
    const N = dentro.length;
    const vs = [];
    for (const [pts, off] of [[fora, offFora], [dentro, offFora], [fora, offTras], [dentro, offTras]]) for (const [u, y] of pts) vs.push(amostrarPeleFrente(u, y, off));
    const faces = [];
    for (let i = 0; i < N; i += 1) {
      const j = (i + 1) % N;
      faces.push([i, j, N + j, N + i]);
      faces.push([3 * N + i, 3 * N + j, 2 * N + j, 2 * N + i]);
      faces.push([2 * N + i, 2 * N + j, j, i]);
      faces.push([N + i, N + j, 3 * N + j, 3 * N + i]);
    }
    let vol = 0;
    for (const f of faces) for (let a = 1; a + 1 < f.length; a += 1) {
      const [p, q, r] = [vs[f[0]], vs[f[a]], vs[f[a + 1]]];
      vol += p[0] * (q[1] * r[2] - q[2] * r[1]) - p[1] * (q[0] * r[2] - q[2] * r[0]) + p[2] * (q[0] * r[1] - q[1] * r[0]);
    }
    return ['subdivisao', { origemId: id, niveis: 0, vertices: vs, faces: vol > 0 ? faces : faces.map((f) => [...f].reverse()) }];
  };
  emitirParFrente('setaDianteira', (id) => anelDaMoldura(id, 2.4, -6), 'bordaVidroFarol');
  /* a lente clara entre a moldura e o âmbar (`ambar.lenteClaraMm`), com o material da lente do farol: uma faixa embaixo e outra em cima, da borda de dentro da moldura até 1 mm sob o âmbar, 0,2 mm atrás da moldura, que entra 1 mm sobre ela, com o u de cada linha o do contorno de dentro da moldura (na frente e atrás o âmbar já vai à moldura) */
  if (am.lenteClaraMm) {
    const faixaDaLente = (y) => faixaDoAmbar(y, 0, am.molduraMm);
    /* atrás da lente, a máscara prateada do farol, como nele: só com a lente a faixa mostrava o fundo escuro do pisca, e a parte clara da foto é branca */
    for (const [ya, yb] of [[stD.y0 + am.molduraMm, yAmb0 + 1], [yAmb1 - 1, stD.y1 - am.molduraMm]]) {
      emitirParFrente('setaDianteira', (id) => faixaCurvaFrente(id, 0, 1, ya, yb, 2.2, 1.7, 0, 0, AMBAR_COLS, 4, 0, faixaDaLente), 'lenteFarol');
      emitirParFrente('setaDianteira', (id) => faixaCurvaFrente(id, 0, 1, ya, yb, 1.6, -5.8, 0, 0, AMBAR_COLS, 4, 0, faixaDaLente), 'mascaraPrataFarol');
    }
    /* a lente clara em volta das duas peças do âmbar, entrando 1 mm sob cada uma: as faixas do lado entre a altura do âmbar da frente e a do lado, da peça da frente ao fim do caminho; e, na altura da peça do lado, a quina, entre as duas peças, e a faixa de trás, da peça do lado ao fim; atrás de cada uma, a máscara prateada */
    const um = (y) => 1 / caminho.comprimento(y);
    const uLadoAteOFim = (y) => [faixaDaFrente(y)[1] - um(y), faixaDaLente(y)[1]];
    const uQuina = (y) => [faixaDaFrente(y)[1] - um(y), faixaDoLado(y)[0] + um(y)];
    const uAtras = (y) => [faixaDoLado(y)[1] - um(y), faixaDaLente(y)[1]];
    for (const [ya, yb, faixa] of [[yAmb0 + 1, yLado0 + 1, uLadoAteOFim], [yLado1 - 1, yAmb1 - 1, uLadoAteOFim], [yLado0 + 1, yLado1 - 1, uQuina], [yLado0 + 1, yLado1 - 1, uAtras]]) {
      if (yb - ya < 0.5) continue;
      emitirParFrente('setaDianteira', (id) => faixaCurvaFrente(id, 0, 1, ya, yb, 2.2, 1.7, 0, 0, 16, Math.max(1, Math.round((yb - ya) / 6)), 0, faixa), 'lenteFarol');
      emitirParFrente('setaDianteira', (id) => faixaCurvaFrente(id, 0, 1, ya, yb, 1.6, -5.8, 0, 0, 16, Math.max(1, Math.round((yb - ya) / 6)), 0, faixa), 'mascaraPrataFarol');
    }
  }
  /* 3. Lente âmbar transparente com ESTRIAS HORIZONTAIS reais revelando o brilho interno do refletor, no contorno de cantos redondos */
  /* sem as estrias deitadas da malha nem o chanfro da camada da frente (decisão de 2026-12-03, "Sim aprovado"): de frente, as estrias faziam a borda de fora do âmbar serrilhada, onde ele dobra a quina, e o chanfro de 2,5 mm em cima e embaixo virava uma parede inclinada que lia como borda escura em volta dele; os frisos ficam com o relevo de prismas do material */
  emitirParFrente('setaDianteira', (id) => faixaCurvaFrente(id, 0.012, 1.0, yAmb0, yAmb1, 3.2, -4, 0, 0, AMBAR_COLS, AMBAR_LINHAS, 0, faixaDaFrente, false), 'setaAmbar');
  emitirParFrente('setaDianteira', (id) => faixaCurvaFrente(id, 0, 1, yLado0, yLado1, 3.2, -4, 0, 0, AMBAR_COLS, AMBAR_LINHAS, 0, faixaDoLado, false), 'setaAmbar');

  /* 4. A vedação do canto do farol (`T.frentePecas.vedacaoCanto`): tira preta atrás da fenda entre a borda de fora do farol (a carcaça vai até x1 + 3) e a de dentro do pisca (x0), de `abaixoMm` abaixo da base do vão frontal (por trás da chapa, que ali fica de z 1.917 para a frente) até acima do topo dele, sob o lábio do capô; de frente a fenda mostrava, pelo carro oco, a lanterna de trás.
     Ela passa `sobreFarolMm` por trás da borda do farol e `sobrePiscaMm` por trás da do pisca, numa faixa de z em que nenhum dos dois tem nada (o farol, de z 1.866 a 1.900, não passa de x 697, e o pisca, junto da borda de dentro, não desce de z 1.896), e fica atrás da vedação do capô, sem encostar em nada */
  const vc = f.vedacaoCanto;
  emitirParFrente('farol', (id) => caixa('cubo', id, fr.x1 + 3 - vc.sobreFarolMm, stD.x0 + vc.sobrePiscaMm, fr.y0 - vc.abaixoMm, vc.y1, vc.z0, vc.z1), 'plasticoPreto');

  /* 4b. O fundo da fresta de baixo do vão frontal (`frentePecas.frestaDeBaixo`): uma tira preta atrás dela, de `x0` ao canto, abaixo do farol e do pisca e longe da carcaça deles, que fecha a vista do interior oco */
  const fb = f.frestaDeBaixo;
  if (fb?.mm) emitirParFrente('farol', (id) => caixa('cubo', id, fb.x0, fb.x1, fr.y0 - fb.mm - fb.abaixoMm, fr.y0 - fb.folgaMm, fb.z0, fb.z1), 'plasticoPreto');

  /* 4c. O fundo da fresta de cima do farol (`frentePecas.frestaDeCima`): uma tira preta atrás da fresta entre o topo da moldura e o lábio do capô, que fecha a vista do interior oco sem encostar em nada */
  const fc = f.frestaDeCima;
  if (fc) emitirParFrente('farol', (id) => caixa('cubo', id, fc.x0, fc.x1, fr.y1 + fc.folgaMm, fr.y1 + fc.alturaMm, fc.z0, fc.z1), 'plasticoPreto');

  /* 5. A vedação das frestas do pisca (`T.frentePecas.vedacaoPisca`): uma tira escura em cima e outra embaixo, pelo caminho do pisca inteiro, atrás da fresta entre a moldura (de yB a yC) e a borda do vão da chapa.
     A seção de cada tira é um contorno fechado em (y, deslocamento pela normal do caminho), varrido de u 0 a 1; a de baixo tem um degrau que sai até `degrau.offMm` só abaixo da moldura (até `degrau.folgaMm` dela), onde a moldura não está e a chapa ainda fica à frente */
  const vp = f.vedacaoPisca;
  const tiraDoPisca = (id, perfil, comecaMm = 0) => {
    const COLS = 32;
    const n = perfil.length;
    const vs = [];
    for (let i = 0; i <= COLS; i += 1) for (const [y, off] of perfil) { const u0 = comecaMm / caminho.comprimento(y); vs.push(amostrarPeleFrente(u0 + ((1 - u0) * i) / COLS, y, off)); }
    const k = (i, j) => i * n + (j % n);
    const faces = [];
    for (let i = 0; i < COLS; i += 1) for (let j = 0; j < n; j += 1) faces.push([k(i, j), k(i, j + 1), k(i + 1, j + 1), k(i + 1, j)]);
    /* as tampas das pontas em quadriláteros convexos, em leque a partir do ponto 0 de dois em dois */
    for (let j = 1; j + 1 < n; j += 2) {
      const q = [0, j, j + 1, Math.min(j + 2, n - 1)];
      const quad = q[3] === q[2] ? [0, j, j + 1] : q;
      faces.push(quad.map((jj) => k(0, jj)).reverse());
      faces.push(quad.map((jj) => k(COLS, jj)));
    }
    let vol = 0;
    for (const fc of faces) for (let a = 1; a + 1 < fc.length; a += 1) {
      const [p, q, r] = [vs[fc[0]], vs[fc[a]], vs[fc[a + 1]]];
      vol += p[0] * (q[1] * r[2] - q[2] * r[1]) - p[1] * (q[0] * r[2] - q[2] * r[0]) + p[2] * (q[0] * r[1] - q[1] * r[0]);
    }
    return ['subdivisao', { origemId: id, niveis: 0, vertices: vs, faces: vol > 0 ? faces : faces.map((fc) => [...fc].reverse()) }];
  };
  const yMolduraCima = stD.y1 + MOLDURA_DO_PISCA_MM;
  const yMolduraBaixo = stD.y0 - MOLDURA_DO_PISCA_MM;
  const [vcA, vcB] = [yMolduraCima - vp.sobrePiscaMm, yMolduraCima + vp.cima.sobreChapaMm];
  emitirParFrente('setaDianteira', (id) => tiraDoPisca(id, [[vcA, vp.cima.offFrenteMm], [vcA, vp.cima.offTrasMm], [vcB, vp.cima.offTrasMm], [vcB, vp.cima.offFrenteMm]], vp.cima.comecaMm), 'plasticoFosco');
  const [vbA, vbB, vbD] = [yMolduraBaixo - vp.baixo.sobreChapaMm, yMolduraBaixo + vp.sobrePiscaMm, yMolduraBaixo - vp.baixo.degrau.folgaMm];
  const bx = vp.baixo;
  emitirParFrente('setaDianteira', (id) => tiraDoPisca(id, [[vbA, bx.offTrasMm], [vbA, bx.degrau.offMm], [vbD, bx.degrau.offMm], [vbD, bx.offFrenteMm], [vbB, bx.offFrenteMm], [vbB, bx.offTrasMm]]), 'plasticoFosco');

  // --- PLACA DIANTEIRA (mais alta sob o friso claro, cantos arredondados e moldura preta fina) ---
  const pD = f.placa;
  const placaArred = (id, larg, alt, yC, z0, z1, rCanto) => {
    const N = 24;
    const hw = larg / 2; const hh = alt / 2;
    const cantos = [[hw, yC - hh], [hw, yC + hh], [-hw, yC + hh], [-hw, yC - hh]];
    const pts = [];
    for (let k = 0; k < 4; k += 1) {
      const pPrev = cantos[(k + 3) % 4];
      const pCurr = cantos[k];
      const pNext = cantos[(k + 1) % 4];
      const d1x = pPrev[0] - pCurr[0]; const d1y = pPrev[1] - pCurr[1];
      const l1 = Math.hypot(d1x, d1y);
      const d2x = pNext[0] - pCurr[0]; const d2y = pNext[1] - pCurr[1];
      const l2 = Math.hypot(d2x, d2y);
      const r = Math.min(rCanto, l1 * 0.3, l2 * 0.3);
      const ax = pCurr[0] + (d1x / l1) * r; const ay = pCurr[1] + (d1y / l1) * r;
      const bx = pCurr[0] + (d2x / l2) * r; const by = pCurr[1] + (d2y / l2) * r;
      for (let s = 0; s < 6; s += 1) {
        const t = s / 5; const om = 1 - t;
        pts.push([om * om * ax + 2 * om * t * pCurr[0] + t * t * bx, om * om * ay + 2 * om * t * pCurr[1] + t * t * by]);
      }
    }
    const verts = [];
    for (const [x, y] of pts) verts.push([m(x), m(y), m(z0)]);
    for (const [x, y] of pts) verts.push([m(x), m(y), m(z1)]);
    const idxB = verts.length; verts.push([0, m(yC), m(z0)]);
    const idxF = verts.length; verts.push([0, m(yC), m(z1)]);
    const faces = [];
    for (let i = 0; i < N; i += 1) {
      const j = (i + 1) % N;
      faces.push([j, i, idxB]);
      faces.push([i, j, N + j, N + i]);
      faces.push([N + i, N + j, idxF]);
    }
    return ['subdivisao', { origemId: id, niveis: 0, vertices: verts, faces }];
  };
  const idPlacaDMold = proxId();
  passos.push(placaArred(idPlacaDMold, pD.larg + 8, pD.alt + 8, pD.yCentro, pD.z0 - 6, pD.z1 - 4, 12));
  marcar('placaDianteira', 'plasticoFosco', { origem: { op: 'subdivisao', id: idPlacaDMold } });
  const idPlacaD = proxId();
  passos.push(placaArred(idPlacaD, pD.larg, pD.alt, pD.yCentro, pD.z0, pD.z1, 10));
  marcar('placaDianteira', 'placa', { origem: { op: 'subdivisao', id: idPlacaD } });

  // --- FARÓIS DE NEBLINA TRAPEZOIDAIS ESTRIADOS + ENTRADA DE AR INFERIOR CONTÍNUA ---
  const neb = f.neblina;
  const nebTrap = (id, dx0, dx1, dy0, dy1, z0, z1, estriado = false) => {
    const x0 = neb.xCentro - neb.larg / 2 + dx0;
    const x1T = neb.xCentro + neb.larg / 2 - dx1;
    const x1B = x1T - 18; // canto inferior externo chanfrado acompanhando o afunilamento do para-choque!
    const y0 = neb.yCentro - neb.alt / 2 + dy0;
    const y1 = neb.yCentro + neb.alt / 2 - dy1;
    const COLS = estriado ? 24 : 2;
    const ROWS = 2;
    const pt = (c, r, frente) => {
      const u = c / COLS; const v = r / ROWS;
      const y = y0 + (y1 - y0) * v;
      const xR = x1B + (x1T - x1B) * v;
      const x = x0 + (xR - x0) * u;
      const borda = Math.min(u, 1 - u, v, 1 - v);
      const estria = estriado && frente ? (c % 2 === 1 ? 1.1 : -0.4) * Math.min(1, borda * 8) : 0;
      const recuoExt = -5 * u * u; // acompanha a curvatura frontal do para-choque
      return [m(x), m(y), m((frente ? z1 : z0) + recuoExt + estria)];
    };
    const verts = [];
    for (let k = 0; k < 2; k += 1) {
      for (let r = 0; r <= ROWS; r += 1) {
        for (let c = 0; c <= COLS; c += 1) verts.push(pt(c, r, k === 1));
      }
    }
    const stride = COLS + 1;
    const cSize = (ROWS + 1) * stride;
    const idV = (k, r, c) => k * cSize + r * stride + c;
    const faces = [];
    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        faces.push([idV(0, r, c), idV(0, r + 1, c), idV(0, r + 1, c + 1), idV(0, r, c + 1)]);
        faces.push([idV(1, r, c), idV(1, r, c + 1), idV(1, r + 1, c + 1), idV(1, r + 1, c)]);
      }
    }
    for (let c = 0; c < COLS; c += 1) {
      faces.push([idV(0, 0, c), idV(0, 0, c + 1), idV(1, 0, c + 1), idV(1, 0, c)]);
      faces.push([idV(0, ROWS, c), idV(1, ROWS, c), idV(1, ROWS, c + 1), idV(0, ROWS, c + 1)]);
    }
    for (let r = 0; r < ROWS; r += 1) {
      faces.push([idV(0, r, 0), idV(1, r, 0), idV(1, r + 1, 0), idV(0, r + 1, 0)]);
      faces.push([idV(0, r, COLS), idV(0, r + 1, COLS), idV(1, r + 1, COLS), idV(1, r, COLS)]);
    }
    return ['subdivisao', { origemId: id, niveis: 0, vertices: verts, faces }];
  };
  /* 1. Carcaça escura recuada (atrás da bacia refletora do neblina) */
  emitirParFrente('farolNeblina', (id) => nebTrap(id, -4, -4, -3, -3, neb.z0 - 10, neb.z0 - 2, false), 'plasticoFosco');
  /* 2. Bacia refletora côncava cromada 3D dentro do neblina + mini-bulbo central brilhante */
  emitirParFrente('farolNeblina', (id) => {
    const x0 = neb.xCentro - neb.larg / 2 + 3;
    const x1T = neb.xCentro + neb.larg / 2 - 3;
    const x1B = x1T - 16;
    const y0 = neb.yCentro - neb.alt / 2 + 3;
    const y1 = neb.yCentro + neb.alt / 2 - 3;
    const cx = (x0 + (x1T + x1B) / 2) / 2;
    const cy = neb.yCentro;
    const zF = neb.z1 - 4;
    const zM = neb.z0 + 10;
    const zB = neb.z0;
    const zT = neb.z0 - 3;
    const pExt = [[x0, y0], [x1B, y0], [x1T, y1], [x0, y1]];
    const pMid = pExt.map(([x, y]) => [cx + (x - cx) * 0.55, cy + (y - cy) * 0.55]);
    const verts = [
      ...pExt.map(([x, y]) => [m(x), m(y), m(zF)]), // 0..3 borda frente
      ...pMid.map(([x, y]) => [m(x), m(y), m(zM)]), // 4..7 meio côncavo
      ...pExt.map(([x, y]) => [m(x), m(y), m(zT)]), // 8..11 borda trás
      [m(cx), m(cy), m(zB)], // 12 fundo centro
      [m(cx), m(cy), m(zT)], // 13 trás centro
    ];
    const faces = [];
    for (let i = 0; i < 4; i += 1) {
      const j = (i + 1) % 4;
      faces.push([i, j, 4 + j, 4 + i]);
      faces.push([4 + i, 4 + j, 12]);
      faces.push([i, 8 + i, 8 + j, j]);
      faces.push([8 + j, 8 + i, 13]);
    }
    return ['subdivisao', { origemId: id, niveis: 0, vertices: verts, faces }];
  }, 'refletorFarol');
  emitirParFrente('farolNeblina', (id) => {
    const cx = neb.xCentro - 4;
    const cy = neb.yCentro;
    return caixa('cubo', id, cx - 10, cx + 10, cy - 8, cy + 8, neb.z0 + 4, neb.z1 - 8);
  }, 'refletorNucleo');
  /* 3. Lente de vidro transparente estriada vertical do neblina */
  emitirParFrente('farolNeblina', (id) => nebTrap(id, 0, 0, 0, 0, neb.z1 - 4, neb.z1 + 2, true), 'lenteNeblina');

  const idEntFundo = proxId();
  passos.push(caixa('cubo', idEntFundo, -(neb.xCentro - neb.larg / 2 - 4), neb.xCentro - neb.larg / 2 - 4, neb.yCentro - 20, neb.yCentro + 20, neb.z0 - 8, neb.z1 - 6));
  marcar('parachoqueDianteiro', 'plasticoFosco', { origem: { op: 'cubo', id: idEntFundo } });
  const idEntLam = proxId();
  const oEntLam = { op: 'cubo', id: idEntLam };
  passos.push(caixa('cubo', idEntLam, -(neb.xCentro - neb.larg / 2 - 8), neb.xCentro - neb.larg / 2 - 8, neb.yCentro - 12, neb.yCentro - 8, neb.z1 - 8, neb.z1 - 1));
  const idEntLams = proxId();
  passos.push(['arranja', { modo: 'linear', total: 3, d: [0, m(10), 0], origemId: idEntLams, derivaDe: oEntLam, sel: { origem: oEntLam } }]);
  marcar('parachoqueDianteiro', 'plasticoPreto', { origem: oEntLam });
  marcar('parachoqueDianteiro', 'plasticoPreto', { origem: { op: 'arranja', id: idEntLams, de: oEntLam } });

  // --- LANTERNAS TRASEIRAS (envolventes 3D na lateral, sem moldura preta grossa, 2 faixas âmbar + sulco em V + rubi + ré embutida) ---
  const interpTabela = (tab, y) => {
    if (y <= tab[0][0]) return tab[0][1];
    for (let i = 1; i < tab.length; i += 1) {
      if (y <= tab[i][0]) {
        const f = (y - tab[i - 1][0]) / (tab[i][0] - tab[i - 1][0]);
        return tab[i - 1][1] + (tab[i][1] - tab[i - 1][1]) * f;
      }
    }
    return tab[tab.length - 1][1];
  };
  /* curvas reais medidas na pele da chapa (Curva 1 traseira, Curva 3 bojo lateral, Curva 4 inclinação interna); a lateral da lanterna (u de 0,8 a 1) segue a pele da chapa, lida por raio em -x em cada (y, z): a pele vai para fora à medida que anda para a frente (uns 15 mm nos 35 mm da lateral da lanterna), e com um x só por altura (a tabela medida em 2026-12-02) a borda da frente da lente ficava até 14 mm dentro da chapa, vista de lado (medido na malha em 2026-12-02); o fim do canto (u 0,8) fica no x da pele no z dele */
  const tabZRear = [[584, -1869.1], [678, -1877.2], [793, -1885.7], [853, -1891.5], [906, -1896.4]];
  const tabZSide = [[584, -1800.6], [678, -1806.6], [793, -1819.2], [853, -1831.5], [906, -1850.4]];
  const xInt = (y) => 632 + 32 * Math.max(0, Math.min(1, (y - 584) / (906 - 584)));
  const raiosDaLateral = prepararRaios(pele.st.V, pele.st.F, [...pele.st.F.keys()].filter((id) => pele.st.F.get(id).vs.some((v) => { const q = pele.st.V.get(v); return q && q[0] > 0.55 && q[2] < -1.7 && q[1] > 0.55 && q[1] < 0.95; })));
  const memoriaDaLateral = new Map();
  const xDaPele = (y, z) => {
    const chave = `${y.toFixed(3)} ${z.toFixed(3)}`;
    if (memoriaDaLateral.has(chave)) return memoriaDaLateral.get(chave);
    const hit = raiosDaLateral.primeiro([1.5, y / 1000, z / 1000], [-1, 0, 0]);
    if (!hit) throw new Error(`a lanterna não acha a pele da lateral em y ${y.toFixed(1)}, z ${z.toFixed(1)}`);
    memoriaDaLateral.set(chave, hit.ponto[0] * 1000);
    return hit.ponto[0] * 1000;
  };

  const amostrarPele = (u, y, offsetMm = 0) => {
    const zR = interpTabela(tabZRear, y);
    const zS = interpTabela(tabZSide, y);
    const x0 = xInt(y);
    const zC = zR + 42;
    const xS = xDaPele(y, zC);
    const xC = xS - 54;
    let x; let z; let nx; let nz;
    if (u <= 0.50) {
      const s = u / 0.50;
      x = x0 + (xC - x0) * s;
      z = zR + 10 * s * s;
      const len = Math.hypot(0.14 * s, -1);
      nx = (0.14 * s) / len;
      nz = -1 / len;
    } else if (u <= 0.80) {
      const a = ((u - 0.50) / 0.30) * (Math.PI / 2);
      x = xC + (xS - xC) * Math.sin(a);
      z = zC - (zC - (zR + 10)) * Math.cos(a);
      nx = Math.sin(a);
      nz = -Math.cos(a);
      /* no canto, o arco vai à pele pela normal dele, aos poucos de u 0,5 (a face de trás, que já segue a pele) a 0,8 (a lateral): perto do topo a pele faz em planta um canto mais aberto que o arco, que ficava até uns 14 mm para fora dela, com a chapa dentro da carcaça */
      const hit = raiosDaLateral.primeiro([(x + nx * 60) / 1000, y / 1000, (z + nz * 60) / 1000], [-nx, 0, -nz]);
      if (hit) {
        const w = (u - 0.50) / 0.30;
        x += (hit.ponto[0] * 1000 - x) * w;
        z += (hit.ponto[2] * 1000 - z) * w;
      }
    } else {
      const s = (u - 0.80) / 0.20;
      z = zC + (zS - zC) * s;
      x = xDaPele(y, z);
      /* a normal da pele em planta: (1, -dx/dz), com a derivada por diferença de 2 mm */
      const dxdz = (xDaPele(y, z + 1) - xDaPele(y, z - 1)) / 2;
      const len = Math.hypot(1, dxdz);
      nx = 1 / len;
      nz = -dxdz / len;
    }
    /* na borda dianteira da lateral (u -> 1), suaviza o offset para a lente morrer rente à lataria */
    const taper = offsetMm > 0 && u > 0.86 ? 1 - 0.45 * ((u - 0.86) / 0.14) : 1;
    const off = offsetMm * taper;
    return [m(x + nx * off), m(y), m(z + nz * off)];
  };

  /* gera uma faixa curva fechada em 3 camadas (trás, ombro, frente chanfrada), 100% quad e manifold */
  const faixaCurva = (id, u0, u1, y0, y1, offFora, offTras, chanfroU = 0.015, chanfroY = 2.0, cols = 8, curvaTopo = false) => {
    const verts = [];
    const usBase = [];
    const usFrente = [];
    for (let i = 0; i <= cols; i += 1) {
      const f = i / cols;
      usBase.push(u0 + (u1 - u0) * f);
      const uF0 = u0 + chanfroU;
      const uF1 = u1 - chanfroU;
      usFrente.push(uF0 + (uF1 - uF0) * f);
    }
    const yTopo = (u, yBase) => {
      if (!curvaTopo || u <= 0.72) return yBase;
      const k = (u - 0.72) / 0.28;
      return yBase - 14 * k * k;
    };
    const offBase = offFora > 0 ? Math.max(0.6, offFora - 2.4) : offFora;
    const idx = (camada, linha, col) => (camada * 2 + linha) * (cols + 1) + col;
    const camadas = [
      { us: usBase, dy0: 0, dy1: 0, off: offTras },
      { us: usBase, dy0: 0, dy1: 0, off: offBase },
      { us: usFrente, dy0: chanfroY, dy1: -chanfroY, off: offFora },
    ];
    for (const c of camadas) {
      for (let linha = 0; linha < 2; linha += 1) {
        for (let i = 0; i <= cols; i += 1) {
          const u = c.us[i];
          const y = linha === 0 ? y0 + c.dy0 : yTopo(u, y1) + c.dy1;
          verts.push(amostrarPele(u, y, c.off));
        }
      }
    }
    const faces = [];
    for (let i = 0; i < cols; i += 1) {
      /* face traseira (enterrada) */
      faces.push([idx(0, 0, i), idx(0, 0, i + 1), idx(0, 1, i + 1), idx(0, 1, i)]);
      /* face frontal/externa (visível) */
      faces.push([idx(2, 0, i), idx(2, 1, i), idx(2, 1, i + 1), idx(2, 0, i + 1)]);
      /* bordas inferior e superior entre camadas 0->1 e 1->2 */
      for (let k = 0; k < 2; k += 1) {
        faces.push([idx(k, 0, i), idx(k + 1, 0, i), idx(k + 1, 0, i + 1), idx(k, 0, i + 1)]);
        faces.push([idx(k, 1, i), idx(k, 1, i + 1), idx(k + 1, 1, i + 1), idx(k + 1, 1, i)]);
      }
    }
    /* borda interna (i = 0) e borda lateral dianteira (i = cols) */
    for (let k = 0; k < 2; k += 1) {
      faces.push([idx(k, 0, 0), idx(k, 1, 0), idx(k + 1, 1, 0), idx(k + 1, 0, 0)]);
      faces.push([idx(k, 0, cols), idx(k + 1, 0, cols), idx(k + 1, 1, cols), idx(k, 1, cols)]);
    }
    return ['subdivisao', { origemId: id, niveis: 0, vertices: verts, faces }];
  };

  const emitirPar = (passoFn, mat) => {
    const id = proxId();
    const passo = passoFn(id);
    const o = { op: passo[0], id };
    passos.push(passo);
    const idE = proxId();
    passos.push(['espelha', { eixo: 'x', origemId: idE, derivaDe: o, sel: { origem: o } }]);
    marcar('lanternaTraseira', mat, { origem: o });
    marcar('lanternaTraseira', mat, { origem: { op: 'espelha', id: idE, de: o } });
  };

  /* as alturas das faixas da lente saem de `traseiraPecas.lanterna.faixas`: a base, o topo da faixa de baixo (ré e freio), o da do meio (freio), o sulco entre as duas âmbar e o topo */
  const fx = t.lanterna.faixas;
  const [s0, s1] = fx.sulco;

  /* 1. Carcaça interna preta e vedação perimetral ultrafina (sem moldura grossa na lateral); fica de 586 a 2 mm acima do topo, abaixo da base da lente, onde o para-choque entra nela */
  emitirPar((id) => faixaCurva(id, 0.0, 0.995, 586, fx.topo + 2, 1.8, -24, 0.008, 1.0, 10, true), 'plasticoPreto');

  /* 2. Refletor metálico cromado atrás das lentes translúcidas (dá profundidade óptica real através dos prismas) */
  emitirPar((id) => faixaCurva(id, 0.04, 0.72, fx.base + 4, fx.topo - 6, 1.9, -4, 0.01, 1.0, 6, true), 'refletorLanterna');

  /* 3. Duas faixas âmbar no topo separadas pelo sulco contínuo em V, na altura do vinco da lateral junto da lanterna */
  emitirPar((id) => faixaCurva(id, 0.012, 1.0, s1 - 0.5, fx.topo, 5.2, -6, 0.014, 2.2, 14, true), 'lanternaSeta');
  emitirPar((id) => faixaCurva(id, 0.012, 1.0, s0 - 0.5, s1 + 0.5, 2.8, -6, 0.008, 0.5, 10, false), 'lanternaSulco');
  emitirPar((id) => faixaCurva(id, 0.012, 1.0, fx.freioTopo + 2, s0 + 0.5, 5.2, -6, 0.014, 2.0, 10, false), 'lanternaSeta');

  /* 4. Faixa vermelha central (freio/posição) envolvendo todo o canto até a lateral */
  emitirPar((id) => faixaCurva(id, 0.012, 1.0, fx.reTopo + 2, fx.freioTopo, 5.2, -6, 0.014, 2.0, 10, false), 'lanternaFreio');

  /* 5. Faixa inferior: vermelho envolvendo a lateral, a base sob a ré e a borda interna, com a luz de ré cristal embutida */
  emitirPar((id) => faixaCurva(id, 0.012, 1.0, fx.base, fx.base + 13, 5.2, -6, 0.014, 1.6, 10, false), 'lanternaFreio');
  emitirPar((id) => faixaCurva(id, 0.012, 0.095, fx.base + 12, fx.reTopo, 5.2, -6, 0.008, 1.6, 2, false), 'lanternaFreio');
  emitirPar((id) => faixaCurva(id, 0.44, 1.0, fx.base + 12, fx.reTopo, 5.2, -6, 0.014, 1.8, 7, false), 'lanternaFreio');
  emitirPar((id) => faixaCurva(id, 0.10, 0.435, fx.base + 14, fx.reTopo - 2, 5.1, -6, 0.010, 1.8, 4, false), 'lanternaRe');

  // --- PLACA TRASEIRA ---
  const idPlacaT = proxId();
  const pT = t.placa;
  passos.push(caixa('chamferBox', idPlacaT, -pT.larg / 2, pT.larg / 2, pT.yCentro - pT.alt / 2, pT.yCentro + pT.alt / 2, pT.z0, pT.z1, 3));
  marcar('placaTraseira', 'placa', { origem: { op: 'chamferBox', id: idPlacaT } });

  // --- VEDAÇÃO DA FENDA DA TAMPA: tira preta atrás da fenda de 4 mm entre a tampa e a chapa, que de cima deixava ver o chão pelo vão do carro oco ---
  const idVed = proxId();
  const ved = t.vedacaoTampa;
  passos.push(caixa('cubo', idVed, -ved.meiaLarg, ved.meiaLarg, ved.y0, ved.y1, ved.z0, ved.z1));
  marcar('tampaTraseira', 'plasticoPreto', { origem: { op: 'cubo', id: idVed } });

  // --- PUXADOR DA TAMPA ---
  const idPux = proxId();
  const pux = t.puxador;
  passos.push(prismaDeContorno(idPux, contornoFaixaEPuxador(pux), [0, pux.faixaY0 + (pux.y1 - pux.faixaY0) / 2], pux.z0, pux.z1, pux.bisel));
  marcar('puxadorTampa', 'plasticoPreto', { origem: { op: 'subdivisao', id: idPux } });

  // --- FECHADURA DA TAMPA (caixa preta fosca retangular + miolo metálico prateado) ---
  const fech = t.fechadura;
  const idFech = proxId();
  passos.push(caixa('chamferBox', idFech, -fech.larg / 2, fech.larg / 2, fech.yCentro - fech.alt / 2, fech.yCentro + fech.alt / 2, fech.z0, fech.z1, fech.chanfro));
  marcar('fechaduraTampa', 'plasticoFosco', { origem: { op: 'chamferBox', id: idFech } });
  const idMiolo = proxId();
  const N_M = 12;
  const rM = 9.5;
  const vM = [];
  for (let i = 0; i < N_M; i += 1) {
    const a = (2 * Math.PI * i) / N_M;
    vM.push([m(rM * Math.cos(a)), m(fech.yCentro + rM * Math.sin(a)), m(fech.z0 - 1.5)]);
  }
  for (let i = 0; i < N_M; i += 1) {
    const a = (2 * Math.PI * i) / N_M;
    vM.push([m(rM * Math.cos(a)), m(fech.yCentro + rM * Math.sin(a)), m(fech.z0 + 4)]);
  }
  const iF = vM.length; vM.push([0, m(fech.yCentro), m(fech.z0 - 1.5)]);
  const iB = vM.length; vM.push([0, m(fech.yCentro), m(fech.z0 + 4)]);
  const fM = [];
  for (let i = 0; i < N_M; i += 1) {
    const j = (i + 1) % N_M;
    fM.push([j, i, iF]);
    fM.push([i, j, N_M + j, N_M + i]);
    fM.push([N_M + i, N_M + j, iB]);
  }
  passos.push(['subdivisao', { origemId: idMiolo, niveis: 0, vertices: vM, faces: fM }]);
  marcar('fechaduraTampa', 'frisoClaro', { origem: { op: 'subdivisao', id: idMiolo } });

  // --- ESCAPAMENTO (sai por baixo do para-choque, inclinado para baixo) ---
  const esc = t.escapamento;
  passos.push(['cilindro', {
    origemId: ID_ESCAPAMENTO, raio: m(esc.raio), altura: m(esc.z1 - esc.z0), lados: 20, eixo: 'z',
    em: [m(esc.x), m(esc.y), m(esc.z0)],
  }]);
  passos.push(['rotaciona', { eixo: 'x', graus: -esc.graus, pivo: [m(esc.x), m(esc.y), m(esc.z1)], sel: { alias: 'escapamentoInteiro' } }]);
  marcar('escapamento', 'escapamento', { alias: 'escapamentoInteiro' });

  return passos;
}
