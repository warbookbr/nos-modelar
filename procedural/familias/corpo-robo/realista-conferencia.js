/* realista-conferencia.js — o que a medida dos movimentos não vê: cada junta 3 graus para cada lado nas poses-chave, o curso inteiro das juntas do pescoço, que nenhum movimento usa, casca solta dentro do próprio osso e vão que deixa ver através do
   robô nas emendas do pescoço, da cintura, do ombro e do quadril. Milímetro e grau. */
import { cinematicaDireta, lerClipe, prepararEsqueleto } from '../../../modulos/movimento/src/cinematica.js';
import { GRAU, compor, giroNoEixo, menos, soma, unitario, cruz, vezes, escalar } from '../../../modulos/movimento/src/vetor.js';
import { LIMITE, amostras, arvore, par, perto, posto, prepararContato, voltas } from './realista-contato.js';
import { clipeComDedos } from './realista.js';

export const DESVIO = 3, ENCOSTO = 0.6;
/* o movimento e a fração da duração de cada pose-chave */
export const POSES_CHAVE = Object.freeze([['parado', 0], ['andar', 0.05], ['andar', 0.3], ['andar', 0.55], ['andar', 0.8], ['virar', 0.3], ['virar', 0.7], ['agachar', 0.5], ['pegar', 0.62], ['medir', 0.5], ['desligar', 1]]);

/* a pior entrada por par entre o que a junta `i` move e o resto, na postura dada */
function medidaDeContato(robo, pecas) {
  const ossos = robo.motores.ossos, prep = prepararEsqueleto(robo.motores), preparadas = prepararContato(ossos, pecas), pior = new Map();
  const desce = ossos.map((_, i) => { const l = [i]; for (let j = i; prep.pai[j] >= 0; j = prep.pai[j]) l.push(prep.pai[j]); return new Set(l); });
  const contar = (i, postura, onde) => {
    const corpo = cinematicaDireta(prep, postura), resto = preparadas.filter((q) => !desce[q.i].has(i)), meios = new Map(resto.map((q) => [q, posto(q, corpo)]));
    for (const a of preparadas.filter((q) => desce[q.i].has(i))) {
      const m = posto(a, corpo);
      for (const b of resto) {
        if (Math.hypot(...menos(m, meios.get(b))) > a.raio + b.raio) continue;
        const mm = par(a, b, corpo, LIMITE);
        if (mm <= LIMITE) continue;
        const k = `${a.nome} | ${b.nome}`;
        if (mm > (pior.get(k)?.mm ?? 0)) pior.set(k, { a: a.nome, b: b.nome, mm, onde });
      }
    }
  };
  return { prep, preparadas, pior, contar };
}

export const JUNTAS_DO_PESCOCO = Object.freeze(['pescoco', 'cabeca']);

/** Cada junta do pescoço de um limite declarado ao outro, de `passo` em `passo` graus, com a outra nos dois limites e no zero, sobre o repouso. */
export function contatoNoCursoDoPescoco(robo, { passo = 5, pecas = robo.blocos } = {}) {
  const ossos = robo.motores.ossos, { prep, pior, contar } = medidaDeContato(robo, pecas);
  const repouso = lerClipe(prep, { duracao: 1, repete: false, canais: [] }).postura(0);
  const juntas = JUNTAS_DO_PESCOCO.map((nome) => { const i = ossos.findIndex((o) => o.nome === nome); return { i, nome, eixo: Object.values(ossos[i].eixos)[0], limite: Object.values(ossos[i].limites)[0] }; });
  for (const [a, b] of [juntas, [...juntas].reverse()]) {
    const [de, ate] = a.limite, n = Math.ceil((ate - de) / passo);
    for (const fixo of [...b.limite, 0]) for (let k = 0; k <= n; k += 1) {
      const graus = de + ((ate - de) * k) / n, giros = [...repouso.giros];
      giros[a.i] = compor(giros[a.i], giroNoEixo(a.eixo, graus * GRAU));
      giros[b.i] = compor(giros[b.i], giroNoEixo(b.eixo, fixo * GRAU));
      contar(a.i, { giros, translacoes: repouso.translacoes }, `${a.nome} ${Math.round(graus)}, ${b.nome} ${fixo}`);
    }
  }
  return [...pior.values()].sort((x, y) => y.mm - x.mm);
}

/** A faixa em graus em que a junta gira a partir do repouso sem nada bater, dentro do limite declarado, de `passo` em `passo`, com o primeiro par que bate de cada lado. */
export function cursoLivre(robo, junta, { passo = 5, pecas = robo.blocos } = {}) {
  const ossos = robo.motores.ossos, i = ossos.findIndex((o) => o.nome === junta), [eixo] = Object.values(ossos[i].eixos), [de, ate] = Object.values(ossos[i].limites)[0];
  const ir = (limite) => {
    for (let livre = 0; ; ) {
      if (livre === limite) return { graus: limite, para: null };
      const graus = limite < 0 ? Math.max(limite, livre - passo) : Math.min(limite, livre + passo), { prep, pior, contar } = medidaDeContato(robo, pecas);
      const repouso = lerClipe(prep, { duracao: 1, repete: false, canais: [] }).postura(0), giros = [...repouso.giros];
      giros[i] = compor(giros[i], giroNoEixo(eixo, graus * GRAU));
      contar(i, { giros, translacoes: repouso.translacoes }, `${junta} ${graus}`);
      if (pior.size) { const [x] = [...pior.values()].sort((m, n) => n.mm - m.mm); return { graus: livre, para: `${x.a} em ${x.b}` }; }
      livre = graus;
    }
  };
  return { de: ir(de), ate: ir(ate) };
}

/** Cada junta `graus` para cada lado nas poses-chave: a pior entrada por par de peças, só entre o que a junta move e o resto. */
export function contatoComFolga(robo, { graus = DESVIO, poses = POSES_CHAVE, juntas = null, pecas = robo.blocos } = {}) {
  const ossos = robo.motores.ossos, { prep, preparadas, pior, contar } = medidaDeContato(robo, pecas);
  for (const [id, parte] of poses) {
    const mov = robo.movimentos.find((m) => m.id === id), clipe = clipeComDedos(mov, robo.motores), postura = lerClipe(prep, clipe).postura(parte * clipe.duracao);
    for (let i = 1; i < ossos.length; i += 1) {
      /* os dedos ficam na pose do movimento: no pegar e no medir eles já encostam */
      if (juntas ? !juntas.includes(ossos[i].nome) : /^(indicador|medio|anelar|minimo|polegar)-/.test(ossos[i].nome)) continue;
      for (const lado of [-graus, graus]) {
        const giros = [...postura.giros];
        giros[i] = compor(giros[i], giroNoEixo(Object.values(ossos[i].eixos)[0], lado * GRAU));
        contar(i, { giros, translacoes: postura.translacoes }, `${id}@${parte} ${ossos[i].nome} ${lado > 0 ? '+' : ''}${lado}`);
      }
    }
  }
  return [...pior.values()].sort((a, b) => b.mm - a.mm);
}

/* as cascas fechadas de uma peça, pelos vértices ligados */
function cascas({ vertices, faces }) {
  const pai = vertices.map((_, i) => i), raiz = (i) => { while (pai[i] !== i) { pai[i] = pai[pai[i]]; i = pai[i]; } return i; };
  for (const [a, b, c] of faces) { pai[raiz(a)] = raiz(b); pai[raiz(c)] = raiz(b); }
  const por = new Map();
  for (const f of faces) { const k = raiz(f[0]); (por.get(k) ?? por.set(k, []).get(k)).push(f); }
  return [...por.values()];
}

/** As cascas que não se ligam, por encosto ou entrada, ao corpo principal do osso delas. O motor conta no osso que ele faz girar e no pai. */
export function pecasSoltas(pecas, { encosto = ENCOSTO } = {}) {
  const por = new Map();
  for (const q of pecas) for (const [k, faces] of cascas(q).entries()) {
    const c = { nome: q.nome, casca: k, vertices: q.vertices, faces }, usados = [...new Set(faces.flat())], v = usados.map((i) => q.vertices[i]);
    c.no = arvore(faces.map((f) => f.map((i) => q.vertices[i])));
    c.pontos = amostras({ vertices: v, faces: faces.map((f) => f.map((i) => usados.indexOf(i))) }, 2);
    for (const osso of q.motor ? [q.osso, q.motor.osso] : [q.osso]) (por.get(osso) ?? por.set(osso, []).get(osso)).push(c);
  }
  const caixas = (a, b) => [0, 1, 2].every((e) => a.no.caixa[0][e] <= b.no.caixa[1][e] + encosto && a.no.caixa[1][e] >= b.no.caixa[0][e] - encosto);
  const toca = (a, b) => a.pontos.some((p) => [0, 1, 2].every((e) => p[e] >= b.no.caixa[0][e] - encosto && p[e] <= b.no.caixa[1][e] + encosto) && (perto(b.no, p, encosto ** 2 * 1.001) <= encosto ** 2 || voltas(b.no, p) !== 0));
  const ligadas = new Set(), soltas = [];
  for (const [osso, lista] of por) {
    const vistas = new Set(), grupos = [];
    for (const semente of lista) {
      if (vistas.has(semente)) continue;
      const grupo = [semente]; vistas.add(semente);
      for (let i = 0; i < grupo.length; i += 1) for (const b of lista) if (!vistas.has(b) && caixas(grupo[i], b) && (toca(grupo[i], b) || toca(b, grupo[i]))) { vistas.add(b); grupo.push(b); }
      grupos.push(grupo);
    }
    /* o corpo principal é o de mais triângulos: pela contagem de cascas, um punhado de parafusos passaria à frente */
    const peso = (g) => g.reduce((s, c) => s + c.faces.length, 0);
    grupos.sort((a, b) => peso(b) - peso(a));
    for (const c of grupos[0]) ligadas.add(c);
    /* o motor repartido entre dois ossos vale se prender em um deles */
    for (const c of grupos.slice(1).flat()) soltas.push({ osso, c });
  }
  const achadas = new Map();
  for (const { osso, c } of soltas) {
    if (ligadas.has(c)) continue;
    const mm = Math.sqrt(Math.min(...por.get(osso).filter((b) => ligadas.has(b)).map((b) => c.pontos.reduce((m, p) => perto(b.no, p, m), 1e12)), 1e12));
    const k = c.nome, antes = achadas.get(k) ?? { peca: c.nome, osso, cascas: 0, mm: 0 };
    achadas.set(k, { ...antes, cascas: antes.cascas + 1, mm: Math.max(antes.mm, mm) });
  }
  return [...achadas.values()].sort((a, b) => b.mm - a.mm);
}

/* o raio de `p` na direção `d` acerta o triângulo? */
function acerta(no, p, d) {
  const [lo, hi] = no.caixa;
  let t0 = -Infinity, t1 = Infinity;
  for (let e = 0; e < 3; e += 1) {
    if (Math.abs(d[e]) < 1e-12) { if (p[e] < lo[e] || p[e] > hi[e]) return false; continue; }
    const a = (lo[e] - p[e]) / d[e], b = (hi[e] - p[e]) / d[e];
    t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b));
  }
  if (t0 > t1) return false;
  if (no.filhos) return acerta(no.filhos[0], p, d) || acerta(no.filhos[1], p, d);
  return no.tris.some(([a, b, c]) => {
    const u = menos(b, a), v = menos(c, a), h = cruz(d, v), det = escalar(u, h);
    if (Math.abs(det) < 1e-9) return false;
    const s = menos(p, a), x = escalar(s, h) / det, q = cruz(s, u), y = escalar(d, q) / det;
    return x >= -1e-6 && y >= -1e-6 && x + y <= 1 + 1e-6 && escalar(v, q) / det >= 0;
  });
}

/** As emendas olhadas: a janela `x` e `y` em mm, no plano que passa pelo eixo, e os rumos em graus (0 é de frente). */
const DESENHADO = { quadril: 1, ombro: 1, cintura: 1, cabeca: 1 };
export function janelasDasEmendas({ arranjo }) {
  const { quadril: kq, ombro: ko, cintura: kc, cabeca: kp } = arranjo.escalas ?? DESENHADO, { p, motores, pescoco, cabeca } = arranjo, abrir = motores['quadril-abrir.E'], inclinar = motores['ombro-inclinar.E'];
  /* as duas faces de cada motor de giro do lado esquerdo, por onde o membro gira: vistas de frente e de lado, numa janela que cabe dentro do motor */
  const giros = ['coxa.E', 'braco.E', 'mao.E'].flatMap((osso) => {
    const q = motores[osso], k = osso === 'coxa.E' ? kq : osso === 'braco.E' ? ko : kp, meia = q.diametro / 2 - 6 * k;
    return [['de cima', 1], ['de baixo', -1]].map(([face, s]) => {
      const y = q.centro[1] + (s * q.espessura) / 2;
      return { nome: `${osso} ${face}`, x: [q.centro[0] - meia, q.centro[0] + meia], y: [y - 4 * k, y + 4 * k], rumos: [0, 90], escala: k };
    });
  });
  return [
    ...giros,
    { nome: 'pescoço', x: [-14 * kp, 14 * kp], y: [pescoco - 30 * kp, cabeca], rumos: [0, 35, 90], escala: kp },
    { nome: 'cintura', x: [-25 * kc, 25 * kc], y: [motores.tronco.centro[1] - 25 * kc, p.cintura + 90 * kc], rumos: [0, 35, 90], escala: kc },
    { nome: 'ombro', x: [inclinar.centro[0] - 15 * ko, p.ladoDoOmbro - 10 * ko], y: [p.ombro - 18 * ko, p.ombro + 18 * ko], rumos: [0, 180], escala: ko },
    { nome: 'quadril', x: [p.ladoDoQuadril - abrir.diametro / 2 - 12 * kq, p.ladoDoQuadril], y: [p.quadril - 18 * kq, p.quadril + 18 * kq], rumos: [0, 180], escala: kq },
  ];
}

/** Em cada emenda, no repouso, quantos raios de uma grade de `passo` mm atravessam o robô sem bater em nada. A grade cresce com a região, para os raios caírem nos mesmos lugares do desenho em todo porte. Com `largura`, o raio só conta quando os quatro vizinhos a meia largura dele também passam: a fresta mais estreita se acharia ou não por sorte da grade. */
export function vaosNasEmendas(robo, { pecas = robo.blocos, passo = 1.5, largura = 0 } = {}) {
  const todas = arvore(pecas.flatMap((q) => q.faces.map((f) => f.map((i) => q.vertices[i]))));
  return janelasDasEmendas(robo).map(({ nome, x, y, rumos, escala }) => {
    const anda = passo * escala;
    let raios = 0, vazados = 0;
    for (const rumo of rumos) {
      const d = [Math.sin(rumo * GRAU), 0, Math.cos(rumo * GRAU)], lado = [Math.cos(rumo * GRAU), 0, -Math.sin(rumo * GRAU)];
      const centro = [(x[0] + x[1]) / 2, 0, 0], meia = (x[1] - x[0]) / 2;
      for (let u = -meia; u <= meia; u += anda) for (let h = y[0]; h <= y[1]; h += anda) {
        const de = soma(soma(centro, vezes(lado, u + 0.013 * escala)), [0, h + 0.017 * escala, 0]);
        raios += 1; const passa = (x, y) => !acerta(todas, soma(soma(de, soma(vezes(lado, x), [0, y, 0])), vezes(unitario(d), -600)), d), meio = (largura * escala) / 2;
        if (passa(0, 0) && (!meio || (passa(meio, 0) && passa(-meio, 0) && passa(0, meio) && passa(0, -meio)))) vazados += 1;
      }
    }
    return { nome, raios, vazados };
  });
}

export const ALCANCE_DO_FURO = 3, FRENTE = 0.6;

/** Cada `contorno-da-X` que aparece por cima de `X`, a peça que ele emoldura: quantos pontos à vista do contorno têm a face de `X` logo atrás, e a maior altura em mm. Os dois são do mesmo osso,
 * e por isso nenhuma medida de contato os compara. Só contam as faces viradas para fora do osso, e não as beiradas. */
export function contornosQueFuram(pecas, { passo = 2 } = {}) {
  const meio = (V) => vezes(V.reduce((s, v) => soma(s, v), [0, 0, 0]), 1 / V.length), triangulos = (q) => q.faces.map((f) => f.map((i) => q.vertices[i]));
  return pecas.filter((q) => q.nome.startsWith('contorno-da-')).flatMap((q) => {
    const dona = pecas.find((x) => x.nome === q.nome.slice('contorno-da-'.length));
    if (!dona) return [{ peca: q.nome, pontos: 0, mm: null }];
    const doOsso = pecas.filter((x) => x.osso === q.osso), todas = arvore(doOsso.flatMap(triangulos));
    const [dx, , dz] = menos(meio(dona.vertices), meio(doOsso.flatMap((x) => x.vertices))), fora = unitario([dx, 0, dz]);
    const deFrente = (x) => triangulos(x).map((t) => ({ t, n: cruz(menos(t[1], t[0]), menos(t[2], t[0])) })).filter(({ n }) => Math.hypot(...n) > 1e-9).map(({ t, n }) => ({ t, n: unitario(n) })).filter(({ n }) => escalar(n, fora) > FRENTE);
    const faces = deFrente(dona);
    let pontos = 0, mm = 0;
    for (const { t: [a, b, d], n } of deFrente(q)) {
      const u = menos(b, a), v = menos(d, a), k = Math.max(2, Math.ceil(Math.max(Math.hypot(...u), Math.hypot(...v)) / passo));
      for (let i = 0; i <= k; i += 1) for (let j = 0; i + j <= k; j += 1) {
        const p = soma(a, soma(vezes(u, i / k), vezes(v, j / k)));
        /* a altura de p sobre a face de X, pelo raio que volta contra a normal do contorno */
        const alturas = faces.flatMap((f) => {
          const longe = escalar(menos(p, f.t[0]), f.n) / escalar(f.n, n), no = menos(p, vezes(n, longe));
          return longe > 0.05 && longe < ALCANCE_DO_FURO && [0, 1, 2].every((e) => escalar(cruz(menos(f.t[(e + 1) % 3], f.t[e]), menos(no, f.t[e])), f.n) >= -1e-6) ? [longe] : [];
        });
        if (alturas.length && !acerta(todas, soma(p, vezes(n, 0.02)), n)) { pontos += 1; mm = Math.max(mm, ...alturas); }
      }
    }
    return pontos ? [{ peca: q.nome, pontos, mm }] : [];
  });
}

/* pontos espalhados por um triângulo, com as quinas e as arestas: a ponta que fura é pequena, e no meio da face não se acha */
const NA_FACE = Array.from({ length: 9 }, (_, i) => Array.from({ length: 9 - i }, (_, j) => [i / 8, j / 8])).flat();

/* a folga da conta: o ponto que cai na aresta do meio das costas é das duas faces dela, e sem isto o arredondamento o tirava das duas */
const NA_ARESTA = 1e-6;

/* quantos milímetros a peça `dentro` passa da peça `capa` no sentido `sentido` do eixo `e`: 0 quando ela fica toda por baixo. Só conta onde a capa cobre a linha de visada */
function passaDaCapa(pecas, dentro, capa, e, sentido) {
  const da = (nome) => { const q = pecas.find((x) => x.nome === nome); return q ? q.faces.map((f) => f.map((i) => q.vertices[i])) : []; }, [x, y] = [0, 1, 2].filter((i) => i !== e);
  const triangulos = da(capa).map(([a, b, c]) => ({ a, u: menos(b, a), v: menos(c, a) })).map((t) => ({ ...t, det: t.u[x] * t.v[y] - t.v[x] * t.u[y] })).filter((t) => Math.abs(t.det) > 1e-9);
  let mm = 0;
  const faixa = (l, i) => [Math.min(...l.map((v) => v[i])), Math.max(...l.map((v) => v[i]))];
  for (const t of triangulos) { const l = [t.a, soma(t.a, t.u), soma(t.a, t.v)]; t.caixa = [...faixa(l, x), ...faixa(l, y)]; }
  for (const [a, b, c] of da(dentro)) {
   const [x0, x1] = faixa([a, b, c], x), [y0, y1] = faixa([a, b, c], y), perto = triangulos.filter(({ caixa: [a0, a1, b0, b1] }) => a0 <= x1 + NA_ARESTA && a1 >= x0 - NA_ARESTA && b0 <= y1 + NA_ARESTA && b1 >= y0 - NA_ARESTA);
   for (const [i, j] of NA_FACE) {
    const p = soma(a, soma(vezes(menos(b, a), i), vezes(menos(c, a), j)));
    /* a face mais de fora da capa na linha de visada que passa por p */
    let fora = -Infinity;
    for (const t of perto) {
      const X = p[x] - t.a[x], Y = p[y] - t.a[y], k = (X * t.v[y] - t.v[x] * Y) / t.det, l = (t.u[x] * Y - X * t.u[y]) / t.det;
      if (k >= -NA_ARESTA && l >= -NA_ARESTA && k + l <= 1 + NA_ARESTA) fora = Math.max(fora, sentido * (t.a[e] + k * t.u[e] + l * t.v[e]));
    }
    if (fora > -Infinity) mm = Math.max(mm, sentido * p[e] - fora);
   }
  }
  return mm;
}
/** Quantos milímetros a gola aparece para trás da casca das costas, que a cobre. As duas são do mesmo osso, e a medida de contato não as compara. */
export const golaPelasCostas = (pecas) => passaDaCapa(pecas, 'gola', 'costas', 2, -1);
/** Quantos milímetros o miolo escuro do peito aparece por cima da gola. */
export const mioloPelaGola = (pecas) => passaDaCapa(pecas, 'miolo-do-peito', 'gola', 1, 1);

/**
 * Quanto a aresta de uma peça quebra de um trecho para o outro, em mm: a altura do triângulo que dois trechos seguidos dela fazem. Curva bem dividida dá décimos; a linha de poucos trechos,
 * que aparece facetada no contorno, dá milímetros. Aresta é onde as faces dobram `dobra` graus ou mais, tenha ela luz lisa ou não. A quina de verdade, de `quina` graus ou mais, fica de fora,
 * e `onde` diz em que pontos medir.
 */
export function quebraDaAresta(q, { dobra = 40, quina = 50, onde = () => true } = {}) {
  const chave = (v) => v.map((x) => x.toFixed(3)).join(), lados = new Map(), vizinhos = new Map(), lugar = new Map(), limite = Math.cos((dobra * Math.PI) / 180);
  for (const f of q.faces) {
    const t = f.map((i) => q.vertices[i]), n = cruz(menos(t[1], t[0]), menos(t[2], t[0])), N = Math.hypot(...n);
    if (N < 1e-9) continue;
    t.forEach((v, k) => {
      const [p, r] = [chave(v), chave(t[(k + 1) % 3])], id = p < r ? `${p}|${r}` : `${r}|${p}`, outro = lados.get(id), u = n.map((x) => x / N);
      lugar.set(p, v);
      if (!outro) lados.set(id, u);
      else if (u[0] * outro[0] + u[1] * outro[1] + u[2] * outro[2] < limite) for (const [x, y] of [[p, r], [r, p]]) vizinhos.set(x, [...(vizinhos.get(x) ?? []), y]);
    });
  }
  let pior = { mm: 0, em: null };
  for (const [b, l] of vizinhos) if (l.length === 2 && onde(lugar.get(b))) {
    const B = lugar.get(b), u = menos(B, lugar.get(l[0])), v = menos(lugar.get(l[1]), B), U = Math.hypot(...u), W = Math.hypot(...v), giro = Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / (U * W))));
    const mm = (U * W * Math.sin(giro)) / Math.hypot(...soma(u, v));
    if (giro < (quina * Math.PI) / 180 && mm > pior.mm) pior = { mm, em: B };
  }
  return pior;
}

/** As peças do peito cuja beirada, da cava para cima, quebra mais de `teto` mm no robô de 1,30 m: é onde o contorno aparece contra o fundo escuro. A emenda de cima do ombro, entre as duas cascas, fica de fora: ali só há o arredondado das pontas. */
export function beiradasFacetadas(robo, { teto = 2 } = {}) {
  const escala = robo.escala ?? 1, piso = robo.arranjo.p.ombro - 60 * escala;
  return robo.blocos.filter((q) => ['peito', 'costas', 'gola'].includes(q.nome)).map((q) => ({ peca: q.nome, mm: quebraDaAresta(q, { onde: (v) => v[1] > piso && Math.abs(v[2]) > 4 * escala }).mm })).filter((x) => x.mm > teto * escala);
}

/** Os frisos escuros em volta das tampas redondas que outra peça do osso cobre: olhando pelo eixo, cada ponto da face de cima do anel tem de ser o primeiro que se vê. Devolve os pontos cobertos de cada um. */
export function frisosCobertos(pecas, { alcance = 4 } = {}) {
  return pecas.filter((q) => q.nome.startsWith('aro-da-tampa-')).flatMap((q) => {
    const doOsso = pecas.filter((x) => x.osso === q.osso && x !== q), meio = vezes(q.vertices.reduce((s, v) => soma(s, v), [0, 0, 0]), 1 / q.vertices.length);
    /* o eixo é a direção em que o anel é mais fino, e o lado de fora é o que se afasta do resto do osso */
    const larguras = [0, 1, 2].map((e) => Math.max(...q.vertices.map((v) => v[e])) - Math.min(...q.vertices.map((v) => v[e]))), e = larguras.indexOf(Math.min(...larguras));
    const todos = doOsso.flatMap((x) => x.vertices), centro = todos.reduce((s, v) => s + v[e], 0) / todos.length, lado = meio[e] >= centro ? 1 : -1, [a, b] = [0, 1, 2].filter((i) => i !== e);
    const perto = doOsso.flatMap((x) => x.faces.map((f) => f.map((i) => x.vertices[i]))).filter((t) => [a, b].every((i) => Math.min(...t.map((v) => v[i])) < meio[i] + larguras[i] && Math.max(...t.map((v) => v[i])) > meio[i] - larguras[i]));
    let pontos = 0, cobertos = 0;
    for (const f of q.faces) {
      const t = f.map((i) => q.vertices[i]), n = cruz(menos(t[1], t[0]), menos(t[2], t[0]));
      if (n[e] * lado < 0.7 * Math.hypot(...n)) continue;
      const p = vezes(soma(soma(t[0], t[1]), t[2]), 1 / 3); pontos += 1;
      if (perto.some(([u, v, w]) => {
        const d = (v[a] - u[a]) * (w[b] - u[b]) - (w[a] - u[a]) * (v[b] - u[b]);
        if (Math.abs(d) < 1e-9) return false;
        const i = ((p[a] - u[a]) * (w[b] - u[b]) - (w[a] - u[a]) * (p[b] - u[b])) / d, j = ((v[a] - u[a]) * (p[b] - u[b]) - (p[a] - u[a]) * (v[b] - u[b])) / d, acima = (u[e] + i * (v[e] - u[e]) + j * (w[e] - u[e]) - p[e]) * lado;
        return i >= 0 && j >= 0 && i + j <= 1 && acima > 0.01 && acima < alcance;
      })) cobertos += 1;
    }
    return cobertos || !pontos ? [{ peca: q.nome, pontos, cobertos }] : [];
  });
}
