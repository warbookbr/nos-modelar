/* medidas.js — o que se mede nos movimentos além das medidas do módulo: a reserva de curso de cada motor, o centro de massa sobre os pés, as palmas na caixa, a caixa fora do corpo e o
   medidor no alto. Tudo se lê no clipe dos motores, com os blocos da ficha. Milímetro, grau, quilo. */
import { cinematicaDireta, lerClipe, prepararEsqueleto } from '../../../modulos/movimento/src/cinematica.js';
import { compor, cruz, escalar, girar, inverso, menos, soma, unitario, vezes } from '../../../modulos/movimento/src/vetor.js';

export const RESERVA_DE_CURSO = 3, FOLGA_DA_PALMA = 2, ENTRADA_DA_CAIXA = 0.3, CHAO = 2, FOLGA_DA_ALTURA = 10, POR_SEGUNDO = 60;
/* massa por volume de cada tipo de peça, em kg por m³ (suposição): o motor é denso, a carcaça é oca */
export const DENSIDADE = Object.freeze({ motor: 2600, carcaca: 500, sola: 1100 });

const instantes = (de, ate) => { const n = Math.max(1, Math.ceil((ate - de) * POR_SEGUNDO)); return Array.from({ length: n + 1 }, (_, i) => de + ((ate - de) * i) / n); };

/* volume e centro de uma malha fechada, pelos tetraedros até a origem */
function massaDaPeca(p) {
  let v = 0; const c = [0, 0, 0];
  for (const [i, j, k] of p.faces) {
    const a = p.vertices[i], b = p.vertices[j], d = p.vertices[k], t = escalar(a, cruz(b, d)) / 6;
    v += t;
    for (let e = 0; e < 3; e += 1) c[e] += (t * (a[e] + b[e] + d[e])) / 4;
  }
  return { massa: Math.abs(v) * 1e-9 * DENSIDADE[p.cor], centro: vezes(c, 1 / v) };
}

/* leva um ponto do repouso de um osso ao corpo posto */
function levar(robo, prep, corpo, osso) {
  const i = prep.indice.get(osso), pivo = vezes(robo.motores.ossos[i].pivo, 1000), q = corpo.orientacoes[i], o = vezes(corpo.posicoes[i], 1000);
  return { ponto: (p) => soma(o, girar(q, menos(p, pivo))), giro: q };
}

/** `(t) => { corpo, pecas, objetos }` de um movimento; cada peça posta tem `vertices` e `giro`, cada objeto `{ nome, centro, giro, tamanho }`. */
export function cena(robo, mov) {
  const prep = prepararEsqueleto(robo.motores), leitor = lerClipe(prep, mov.clipe);
  const objetos = (mov.objetos ?? []).map((o) => {
    if (o.doMundo) return () => ({ ...o, giro: [0, 0, 0, 1] });
    const mao = `mao.${o.preso.mao}`;
    /* o que está na mão segue a mão a partir de onde a pegaram; antes disso fica onde começou */
    let fixo = o.preso.repouso, volta = [0, 0, 0, 1];
    if (fixo === undefined) {
      const m = levar(robo, prep, cinematicaDireta(prep, leitor.postura(o.preso.em)), mao), i = prep.indice.get(mao);
      volta = inverso(m.giro);
      fixo = soma(vezes(robo.motores.ossos[i].pivo, 1000), girar(volta, menos(o.centro, m.ponto(vezes(robo.motores.ossos[i].pivo, 1000)))));
    }
    return (t, corpo) => {
      if (o.preso.em !== undefined && t < o.preso.em) return { ...o, giro: [0, 0, 0, 1] };
      const m = levar(robo, prep, corpo, mao);
      return { ...o, centro: m.ponto(fixo), giro: compor(m.giro, volta) };
    };
  });
  return {
    prep,
    em(t) {
      const corpo = cinematicaDireta(prep, leitor.postura(t));
      /* os vértices só são levados quando alguém os lê: o peso usa as solas e a palma usa as mãos, e levar o robô inteiro a cada instante era quase todo o tempo das medidas */
      const pecas = robo.blocos.map((p) => { const m = levar(robo, prep, corpo, p.osso); let postos; return { peca: p, giro: m.giro, get vertices() { return (postos ??= p.vertices.map(m.ponto)); }, ponto: m.ponto }; });
      return { corpo, pecas, objetos: objetos.map((f) => f(t, corpo)) };
    },
  };
}

/** A menor folga entre o ângulo de um motor e o limite dele, no clipe. */
export function reservaDeCurso(robo, mov) {
  let pior = null;
  for (const [junta, m] of Object.entries(mov.reparticao.motores)) {
    const [nome, eixo] = junta.split('/'), limite = robo.motores.ossos.find((o) => o.nome === nome).limites?.[eixo];
    if (!limite) continue;
    const valor = Math.min(m.min - limite[0], limite[1] - m.max);
    if (!pior || valor < pior.valor) pior = { valor, junta };
  }
  return { ...pior, recusa: pior.valor < RESERVA_DE_CURSO - 1e-6 };
}

/* casca convexa no chão (x, z), no sentido anti-horário */
function casca(pontos) {
  const p = [...pontos].sort((a, b) => a[0] - b[0] || a[1] - b[1]), lado = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const meia = (l) => { const s = []; for (const q of l) { while (s.length > 1 && lado(s.at(-2), s.at(-1), q) <= 0) s.pop(); s.push(q); } s.pop(); return s; };
  return [...meia(p), ...meia([...p].reverse())];
}
/* distância do ponto à borda, positiva dentro */
function dentro(poligono, [x, z]) {
  let menor = Infinity, fora = false;
  poligono.forEach((a, i) => {
    const b = poligono[(i + 1) % poligono.length], dx = b[0] - a[0], dz = b[1] - a[1], n = Math.hypot(dx, dz);
    const d = (dx * (z - a[1]) - dz * (x - a[0])) / n;
    if (d < 0) fora = true;
    const u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (n * n)));
    menor = Math.min(menor, Math.hypot(x - a[0] - u * dx, z - a[1] - u * dz));
  });
  return fora ? -menor : menor;
}

/* O defeito que o plano dá para esta medida, o tronco 15 graus à frente, não tira o peso dos pés: parado, o centro de massa fica atrás do meio da sola, e a folga sobe de 65 para 99 mm
 * (45 graus ainda deixam 39). O defeito plantado é a virada sem passar o peso para o pé de apoio. */
/** A menor folga do centro de massa (projetado no chão) para dentro da área dos pés apoiados; negativa, está fora e cairia. */
export function pesoNosPes(robo, mov) {
  const c = cena(robo, mov), massas = robo.blocos.map(massaDaPeca);
  let pior = { valor: Infinity, instante: null }, massa = 0;
  for (const t of instantes(0, mov.clipe.duracao)) {
    const q = c.em(t), soma3 = [0, 0, 0], apoio = [];
    massa = 0;
    q.pecas.forEach((p, i) => {
      const { massa: m, centro } = massas[i], w = p.ponto(centro);
      massa += m;
      for (let e = 0; e < 3; e += 1) soma3[e] += m * w[e];
      if (p.peca.cor === 'sola') for (const v of p.vertices) if (v[1] <= CHAO) apoio.push([v[0], v[2]]);
    });
    for (const o of q.objetos) {
      if (o.doMundo || !o.massa || (o.preso.em !== undefined && t < o.preso.em)) continue;
      massa += o.massa;
      for (let e = 0; e < 3; e += 1) soma3[e] += o.massa * o.centro[e];
    }
    const valor = apoio.length > 2 ? dentro(casca(apoio), [soma3[0] / massa, soma3[2] / massa]) : -Infinity;
    if (valor < pior.valor) pior = { valor, instante: t };
  }
  return { ...pior, massa, recusa: !(pior.valor > 0) };
}

/* os cantos, as normais e as arestas de um sólido convexo, para a conta dos eixos separadores */
function solido(vertices, faces) {
  const normais = [], arestas = [], novo = (l, v) => { if (!l.some((u) => Math.abs(escalar(u, v)) > 0.999999)) l.push(v); };
  for (const [i, j, k] of faces) {
    const n = unitario(cruz(menos(vertices[j], vertices[i]), menos(vertices[k], vertices[i])));
    novo(normais, n);
    for (const [a, b] of [[i, j], [j, k], [k, i]]) novo(arestas, unitario(menos(vertices[b], vertices[a])));
  }
  const de = [0, 1, 2].map((e) => Math.min(...vertices.map((v) => v[e]))), ate = [0, 1, 2].map((e) => Math.max(...vertices.map((v) => v[e])));
  return { vertices, normais, arestas, de, ate };
}
/* quanto um entra no outro: a menor sobreposição entre as projeções, 0 se há um eixo que os separa */
function entrada(a, b) {
  if ([0, 1, 2].some((e) => a.ate[e] <= b.de[e] || b.ate[e] <= a.de[e])) return 0;
  const eixos = [...a.normais, ...b.normais];
  for (const u of a.arestas) for (const v of b.arestas) { const n = cruz(u, v), t = Math.hypot(...n); if (t > 1e-6) eixos.push(vezes(n, 1 / t)); }
  let menor = Infinity;
  for (const n of eixos) {
    const pa = a.vertices.map((v) => escalar(v, n)), pb = b.vertices.map((v) => escalar(v, n));
    const s = Math.min(Math.max(...pa) - Math.min(...pb), Math.max(...pb) - Math.min(...pa));
    if (s <= 0) return 0;
    menor = Math.min(menor, s);
  }
  return menor;
}

const CAIXA_FACES = [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [3, 6, 2], [3, 7, 6], [0, 4, 7], [0, 7, 3], [1, 2, 6], [1, 6, 5]];
/** Os cantos e as faces de um objeto posto. */
export function malhaDoObjeto({ centro, giro, tamanho }) {
  const [x, y, z] = vezes(tamanho, 0.5);
  const V = [[-x, -y, -z], [x, -y, -z], [x, y, -z], [-x, y, -z], [-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]];
  return { vertices: V.map((v) => soma(centro, girar(giro, v))), faces: CAIXA_FACES };
}

/** A entrada de um objeto no corpo (ou do corpo no suporte) que mais passa do aceito, com a peça e o instante; a mão aceita a folga da palma. */
export function objetoNoCorpo(robo, mov) {
  const c = cena(robo, mov);
  let pior = { valor: 0, peca: null, objeto: null, instante: null }, excesso = -Infinity;
  for (const t of instantes(0, mov.clipe.duracao)) {
    const q = c.em(t), postos = q.pecas.map((p) => ({ p, s: null }));
    for (const o of q.objetos) {
      const m = malhaDoObjeto(o), s = solido(m.vertices, m.faces);
      for (const x of postos) {
        const de = x.p.vertices;
        if ([0, 1, 2].some((e) => Math.min(...de.map((v) => v[e])) >= s.ate[e] || Math.max(...de.map((v) => v[e])) <= s.de[e])) continue;
        x.s ??= solido(de, x.p.peca.faces);
        const valor = entrada(x.s, s), mao = x.p.peca.nome.startsWith('mao.') || (o.preso?.repouso && x.p.peca.nome === `mao.${o.preso.mao}`);
        const passa = valor - (mao ? FOLGA_DA_PALMA : ENTRADA_DA_CAIXA);
        if (valor > 0 && passa > excesso) { excesso = passa; pior = { valor, peca: x.p.peca.nome, objeto: o.nome, instante: t }; }
      }
    }
  }
  return { ...pior, recusa: excesso > 0 };
}

/** A maior distância entre a face de cada palma e o lado da caixa, enquanto a segura; `fora` é o meio da palma fora da face. */
export function palmaNaCaixa(robo, mov) {
  const { de, ate, objeto, centroDaPalma } = mov.palmas, c = cena(robo, mov);
  let pior = { valor: 0, lado: null, instante: null }, fora = false;
  for (const t of instantes(de, ate)) {
    const q = c.em(t), o = q.objetos.find((x) => x.nome === objeto), volta = inverso(o.giro);
    for (const [L, s] of [['E', 1], ['D', -1]]) {
      const p = q.pecas.find((x) => x.peca.nome === `mao.${L}`);
      /* a face da palma é a da mão voltada para o meio: os quatro cantos de menor x (lado esquerdo) no repouso */
      const xs = p.peca.vertices.map((v) => s * v[0]), menor = Math.min(...xs);
      const face = p.vertices.filter((_, i) => xs[i] - menor < 1e-6).map((v) => girar(volta, menos(v, o.centro)));
      for (const v of face) {
        const d = Math.abs(s * v[0] - o.tamanho[0] / 2);
        if (d > pior.valor) pior = { valor: d, lado: L, instante: t };
      }
      const meio = [0, 1, 2].map((e) => face.reduce((a, v) => a + v[e], 0) / face.length);
      if (Math.abs(meio[1]) > o.tamanho[1] / 2 || Math.abs(meio[2]) > o.tamanho[2] / 2) fora = true;
    }
  }
  return { ...pior, fora, centroDaPalma, recusa: fora || pior.valor > FOLGA_DA_PALMA };
}

/** Quanto tempo seguido o centro do medidor fica na altura pedida. */
export function medidorNoAlto(robo, mov) {
  const { objeto, altura, segundos } = mov.medicao, c = cena(robo, mov);
  let desde = null, valor = 0, maior = -Infinity;
  for (const t of instantes(0, mov.clipe.duracao)) {
    const y = c.em(t).objetos.find((x) => x.nome === objeto).centro[1];
    maior = Math.max(maior, y);
    if (Math.abs(y - altura) > FOLGA_DA_ALTURA) { desde = null; continue; }
    desde ??= t;
    valor = Math.max(valor, t - desde);
  }
  return { valor, altura: maior, recusa: valor < segundos - 1 / POR_SEGUNDO };
}

/** Todas as medidas de um movimento; as que não se aplicam faltam. `recusas` é a lista dos nomes. */
export function medirMovimento(robo, mov) {
  const m = { reserva: reservaDeCurso(robo, mov) };
  /* no andar o centro de massa sai do pé de propósito: a medida é a do que fica parado */
  if (!mov.clipe.velocidade[2]) m.peso = pesoNosPes(robo, mov);
  if (mov.objetos?.length) m.objeto = objetoNoCorpo(robo, mov);
  if (mov.palmas) m.palma = palmaNaCaixa(robo, mov);
  if (mov.medicao) m.medidor = medidorNoAlto(robo, mov);
  return { ...m, recusas: Object.keys(m).filter((k) => m[k].recusa) };
}
