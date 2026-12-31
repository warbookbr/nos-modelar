/* niveis.mjs — os dois níveis de detalhe do robô realista e o que os compara: os tetos do plano, o contorno na distância da troca, a folga entre as faces planas dos motores e a
 * peça contra peça. Sem arquivo e sem motor de jogo; o pacote e as provas são de `exportar.mjs`. Milímetro. */
import { cinematicaDireta, lerClipe, prepararEsqueleto } from '../../modulos/movimento/src/cinematica.js';
import { giroNoEixo, girar, menos, soma, vezes } from '../../modulos/movimento/src/vetor.js';
import { FRACOES } from '../../modulos/pacote-gltf/src/index.js';
import { montarNivelCelular } from '../../procedural/familias/corpo-robo/realista-nivel-celular.js';
import { montarNivelPerto } from '../../procedural/familias/corpo-robo/realista-nivel-perto.js';

/* os nomes são os do pacote, que dá a cada um a fração da tela da troca; `superficie` é o material cujo metal e aspereza valem para todos, para o pacote os juntar num só */
export const NIVEIS = Object.freeze([
  { nome: 'perto', montar: montarNivelPerto, superficie: null },
  { nome: 'longe', montar: montarNivelCelular, superficie: 'prata' },
]);
/* os tetos da seção "Níveis de detalhe" do plano; os bytes são os do arquivo do nível no pacote, sem os clipes, e o nível de perto não tem teto próprio além do perfil */
export const TETOS_DO_PLANO = Object.freeze({
  perto: { triangulos: 4500, vertices: 5400, materiais: 3, malhas: 1, bytes: 1024 * 1024 },
  longe: { triangulos: 1800, vertices: 2250, materiais: 1, malhas: 1, bytes: 150 * 1024 },
});
export const niveisDoRobo = (ficha) => NIVEIS.map(({ nome, montar, superficie }) => ({ nome, robo: { ...montar(ficha), superficie } }));

/** O que passa do teto do plano; `medida` é a de `contagens`. */
export const acimaDoPlano = (nome, medida) => Object.entries(TETOS_DO_PLANO[nome]).filter(([k, teto]) => medida[k] > teto).map(([k, teto]) => `${nome}: ${k} ${medida[k]} acima de ${teto}`);

/* ---- o contorno na distância da troca ---- */
export const PONTOS_DE_TELA = 1.5, LINHAS_DA_TELA = 1080;
/* quantos quadros da conta cabem num ponto da tela */
const FINURA = 8;
/** O tamanho em milímetro de um ponto da tela quando o robô ocupa a fração da troca. */
export const pontoDaTela = (altura, fracao = FRACOES.computador.perto) => altura / (fracao * LINHAS_DA_TELA);
export const POSES_DO_CONTORNO = Object.freeze([['parado', 0], ['andar', 0.05], ['andar', 0.3], ['agachar', 0.5], ['pegar', 0.62], ['medir', 0.5], ['desligar', 0.8]]);
export const RUMOS_DO_CONTORNO = Object.freeze([0, 30, 45, 60, 90, 120, 135, 150]);

/** As peças na postura do movimento `id` na fração `parte` dele. */
export function naPostura(robo, id, parte, pecas = robo.blocos) {
  const clipe = robo.movimentos.find((m) => m.id === id).clipe, prep = prepararEsqueleto(robo.motores), corpo = cinematicaDireta(prep, lerClipe(prep, clipe).postura(parte * clipe.duracao));
  return pecas.map((q) => {
    const i = prep.indice.get(q.osso), pivo = vezes(robo.motores.ossos[i].pivo, 1000), o = vezes(corpo.posicoes[i], 1000);
    return { ...q, vertices: q.vertices.map((v) => soma(o, girar(corpo.orientacoes[i], menos(v, pivo)))) };
  });
}

const lado = (p, r, sinal) => [-sinal * (r[1] - p[1]), sinal * (r[0] - p[0]), sinal * ((r[1] - p[1]) * p[0] - (r[0] - p[0]) * p[1])];
/* a parte das duas sombras que tem algum quadro marcado, numa margem de um quadro: fora dela não há o que medir */
function recortar(a, b, L, A) {
  let x0 = L, x1 = 0, y0 = A, y1 = 0;
  for (let y = 0, i = 0; y < A; y += 1) for (let x = 0; x < L; x += 1, i += 1) if (a[i] | b[i]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = y; }
  x0 -= 1; y0 -= 1;
  const l = x1 - x0 + 2, h = y1 - y0 + 2, um = (m) => { const c = new Uint8Array(l * h); for (let y = 0; y < h; y += 1) c.set(m.subarray((y + y0) * L + x0, (y + y0) * L + x0 + l), y * l); return c; };
  return { sa: um(a), sb: um(b), l, h, x0, y0 };
}
/* a sombra ortográfica vista do rumo `graus`, com `passo` mm por quadro */
function sombra(pecas, graus, passo, L, A) {
  const c = Math.cos((graus * Math.PI) / 180), s = Math.sin((graus * Math.PI) / 180), m = new Uint8Array(L * A);
  for (const q of pecas) for (const face of q.faces) {
    const [a, b, d] = face.map((i) => { const [x, y, z] = q.vertices[i]; return [(x * c - z * s) / passo + L / 2, (y + 100) / passo]; });
    const sinal = Math.sign((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]));
    if (!sinal) continue;
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], d[0]))), x1 = Math.min(L - 1, Math.ceil(Math.max(a[0], b[0], d[0])));
    const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], d[1]))), y1 = Math.min(A - 1, Math.ceil(Math.max(a[1], b[1], d[1])));
    /* os três lados, cada um como `i·x + j·y + k >= 0` */
    const [i0, j0, k0] = lado(a, b, sinal), [i1, j1, k1] = lado(b, d, sinal), [i2, j2, k2] = lado(d, a, sinal);
    for (let y = y0; y <= y1; y += 1) {
      const py = y + 0.5, c0 = j0 * py + k0, c1 = j1 * py + k1, c2 = j2 * py + k2;
      for (let x = x0, px = x0 + 0.5; x <= x1; x += 1, px += 1) if (i0 * px + c0 >= 0 && i1 * px + c1 >= 0 && i2 * px + c2 >= 0) m[y * L + x] = 1;
    }
  }
  return m;
}
/* o quadrado da distância de cada quadro ao mais próximo marcado em `m`: nas linhas pela conta corrida, porque ali só há marcado e não marcado, e nas colunas pelas parábolas (Felzenszwalb),
   só nas que `colunas` pede */
function distancias(m, L, A, colunas) {
  const d = new Float64Array(L * A), f = new Float64Array(A), v = new Int32Array(A), z = new Float64Array(A + 1);
  for (let y = 0; y < A; y += 1) {
    const de = y * L;
    let ate = Infinity;
    for (let x = 0; x < L; x += 1) { ate = m[de + x] ? 0 : ate + 1; d[de + x] = ate; }
    ate = Infinity;
    for (let x = L - 1; x >= 0; x -= 1) { ate = m[de + x] ? 0 : ate + 1; const perto = Math.min(d[de + x], ate); d[de + x] = perto === Infinity ? 1e12 : perto * perto; }
  }
  for (let x = 0; x < L; x += 1) {
    if (!colunas[x]) continue;
    for (let y = 0; y < A; y += 1) f[y] = d[x + y * L];
    let k = 0; v[0] = 0; z[0] = -Infinity; z[1] = Infinity;
    for (let q = 1; q < A; q += 1) {
      let s;
      for (;;) { const p = v[k]; s = (f[q] + q * q - f[p] - p * p) / (2 * (q - p)); if (s > z[k]) break; k -= 1; }
      k += 1; v[k] = q; z[k] = s; z[k + 1] = Infinity;
    }
    k = 0;
    for (let q = 0; q < A; q += 1) { while (z[k + 1] < q) k += 1; d[x + q * L] = (q - v[k]) ** 2 + f[v[k]]; }
  }
  return d;
}

/** O maior afastamento entre os contornos de dois robôs, em pontos da tela na distância da troca, com a pose e o rumo em que acontece. */
export function contornoEntreNiveis(a, b, { poses = POSES_DO_CONTORNO, rumos = RUMOS_DO_CONTORNO, pecasDeB = b.blocos } = {}) {
  const ponto = pontoDaTela(a.ficha.altura), passo = ponto / FINURA, L = Math.ceil(1600 / passo), A = Math.ceil(1600 / passo);
  let pior = { pontos: 0, onde: '' };
  for (const [id, parte] of poses) {
    const pa = naPostura(a, id, parte), pb = naPostura(b, id, parte, pecasDeB);
    for (const rumo of rumos) {
      const { sa, sb, l, h, x0, y0 } = recortar(sombra(pa, rumo, passo, L, A), sombra(pb, rumo, passo, L, A), L, A);
      /* a distância só se lê onde uma sombra cobre e a outra não */
      const soA = new Uint8Array(l), soB = new Uint8Array(l);
      for (let i = 0; i < sa.length; i += 1) if (sa[i] !== sb[i]) (sa[i] ? soA : soB)[i % l] = 1;
      const da = distancias(sa, l, h, soB), db = distancias(sb, l, h, soA);
      let maior = 0, em = 0;
      for (let i = 0; i < sa.length; i += 1) if (sa[i] !== sb[i] && (sa[i] ? db[i] : da[i]) > maior) { maior = sa[i] ? db[i] : da[i]; em = i; }
      const pontos = Math.sqrt(maior) / FINURA;
      /* `lado` e `altura` dizem onde, no plano da vista, e `so` qual dos dois cobre o lugar */
      if (pontos > pior.pontos) pior = { pontos, onde: `${id}@${parte} rumo ${rumo}`, lado: Math.round(((em % l) + x0 - L / 2) * passo), altura: Math.round((Math.floor(em / l) + y0) * passo - 100), so: sa[em] ? 'primeiro' : 'segundo' };
    }
  }
  return pior;
}

/* a varredura densa: cada movimento em instantes iguais, visto de 12 rumos; só de meia volta, porque a sombra de trás é o espelho da de frente */
export const INSTANTES_DA_VARREDURA = 6;
export const RUMOS_DA_VARREDURA = Object.freeze(Array.from({ length: 12 }, (_, i) => i * 15));
/** O contorno nas vistas da varredura densa, de 576 vistas; leva cerca de um minuto, e por isso é opção do comando e não caso do teste. */
export function varrerContorno(a, b) {
  const poses = a.movimentos.flatMap((m) => Array.from({ length: INSTANTES_DA_VARREDURA }, (_, k) => [m.id, k / INSTANTES_DA_VARREDURA]));
  return contornoEntreNiveis(a, b, { poses, rumos: RUMOS_DA_VARREDURA });
}
/* as vistas em que a varredura densa achou o contorno acima do teto, com as poses e os rumos de `contornoEntreNiveis` dentro dele, e as que ficaram mais perto do teto depois da correção */
export const PIORES_VISTAS = Object.freeze([
  ['virar', 2 / 6, 105], ['virar', 2 / 6, 150], ['virar', 5 / 6, 90], ['virar', 5 / 6, 30], ['medir', 5 / 6, 60], ['andar-lento', 0, 120], ['andar-lento', 0, 165], ['pegar', 3 / 6, 30], ['agachar', 4 / 6, 15],
  ['medir', 1 / 6, 150], ['andar', 1 / 6, 90],
]);
/** O pior contorno entre as `PIORES_VISTAS`. */
export function contornoNasPiores(a, b, { pecasDeB = b.blocos } = {}) {
  return PIORES_VISTAS.map(([id, parte, rumo]) => contornoEntreNiveis(a, b, { poses: [[id, parte]], rumos: [rumo], pecasDeB })).reduce((pior, x) => (x.pontos > pior.pontos ? x : pior));
}

/* ---- a folga entre as faces planas do disco e do suporte ---- */
export const FOLGA_IGUAL = 0.1, VARIACAO_NO_CURSO = 0.3, ALCANCE_DO_SUPORTE = 12;
const GRAU = Math.PI / 180;

/* a distância do raio que sai de `p` no sentido `s` do eixo `e` até o triangulo, ou nada */
function noEixo(p, e, s, [a, b, c]) {
  const u = (e + 1) % 3, v = (e + 2) % 3, det = (b[u] - a[u]) * (c[v] - a[v]) - (b[v] - a[v]) * (c[u] - a[u]);
  if (Math.abs(det) < 1e-9) return null;
  const i = ((p[u] - a[u]) * (c[v] - a[v]) - (p[v] - a[v]) * (c[u] - a[u])) / det, j = ((b[u] - a[u]) * (p[v] - a[v]) - (b[v] - a[v]) * (p[u] - a[u])) / det;
  return i < -1e-6 || j < -1e-6 || i + j > 1 + 1e-6 ? null : s * (a[e] + i * (b[e] - a[e]) + j * (c[e] - a[e]) - p[e]);
}

/** Em cada face plana de cada motor, a distância pelo eixo até a peça do osso que ele gira: `{ "osso +": mm }`. Sem suporte até `ALCANCE_DO_SUPORTE`, a face não entra.
 * `graus` dá o angulo da junta de cada motor; sem ele, o repouso. */
export function folgasDasFaces(robo, pecas = robo.blocos, graus = () => 0) {
  const saida = {};
  for (const m of pecas.filter((q) => q.motor)) {
    const { osso, eixo: e, centro, diametro, espessura } = m.motor, noEixoDele = m.vertices.map((v) => v[e]), meio = (Math.min(...noEixoDele) + Math.max(...noEixoDele)) / 2;
    const tris = pecas.filter((q) => q.osso === osso && !q.motor).flatMap((q) => q.faces.map((f) => f.map((i) => q.vertices[i])));
    /* o suporte que gira `g` graus em volta do motor é o mesmo que o ponto de medida girar `-g` em volta do eixo do osso */
    const junta = robo.motores.ossos.find((o) => o.nome === osso), pivo = vezes(junta.pivo, 1000), giro = giroNoEixo(Object.values(junta.eixos)[0], -graus(junta) * GRAU);
    for (const s of [1, -1]) {
      let menor = null;
      for (const r of [0, 0.3, 0.55]) for (let k = 0; k < (r ? 16 : 1); k += 1) {
        const p = [...centro], t = (2 * Math.PI * (k + 0.37)) / 16;
        /* a face é a do disco gerado, e não a do arranjo: um disco deslocado muda a folga. O meio é o dos extremos, porque a média dos vértices anda para o lado que tem chanfro */
        p[e] = meio + (s * espessura) / 2;
        p[(e + 1) % 3] += r * (diametro / 2) * Math.cos(t); p[(e + 2) % 3] += r * (diametro / 2) * Math.sin(t);
        const no = soma(pivo, girar(giro, menos(p, pivo)));
        for (const tri of tris) { const d = noEixo(no, e, s, tri); if (d !== null && d > -1 && d <= ALCANCE_DO_SUPORTE && (menor === null || d < menor)) menor = d; }
      }
      if (menor !== null) saida[`${osso} ${s > 0 ? '+' : '-'}`] = menor;
    }
  }
  return saida;
}

/* o repouso, os dois extremos do limite da junta e o meio entre eles */
const NO_CURSO = Object.freeze({ repouso: () => 0, minimo: ([de]) => de, meio: ([de, ate]) => (de + ate) / 2, maximo: ([, ate]) => ate });

/** `folgasDasFaces` no curso de cada junta: `{ "osso +@minimo": mm }`. */
export function folgasNoCurso(robo, pecas = robo.blocos) {
  return Object.fromEntries(Object.entries(NO_CURSO).flatMap(([nome, angulo]) => Object.entries(folgasDasFaces(robo, pecas, (junta) => angulo(Object.values(junta.limites)[0]))).map(([face, mm]) => [`${face}@${nome}`, mm])));
}

/** As faces cuja folga muda mais de `VARIACAO_NO_CURSO` no curso, ou que perdem o suporte em parte dele (`mm` nulo). */
export function variacoesNoCurso(folgas) {
  const por = {};
  for (const [k, mm] of Object.entries(folgas)) { const [face, onde] = k.split('@'); (por[face] ??= {})[onde] = mm; }
  return Object.entries(por).flatMap(([face, f]) => {
    const v = Object.values(f);
    if (v.length < Object.keys(NO_CURSO).length) return [{ face, mm: null, em: Object.keys(f) }];
    const mm = Math.max(...v) - Math.min(...v);
    return mm > VARIACAO_NO_CURSO ? [{ face, mm, em: f }] : [];
  });
}

/** As faces cuja folga muda mais de `FOLGA_IGUAL` de um nível para o outro, e as que só um deles tem. */
export function compararFolgas(a, b) {
  const diferentes = [], soDeUm = [];
  for (const k of [...new Set([...Object.keys(a), ...Object.keys(b)])].sort()) {
    if (a[k] === undefined || b[k] === undefined) soDeUm.push({ face: k, perto: a[k] ?? null, longe: b[k] ?? null });
    else if (Math.abs(a[k] - b[k]) > FOLGA_IGUAL) diferentes.push({ face: k, perto: a[k], longe: b[k] });
  }
  return { comparadas: Object.keys(a).filter((k) => b[k] !== undefined).length, diferentes, soDeUm };
}

