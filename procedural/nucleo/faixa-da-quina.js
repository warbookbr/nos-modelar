/* faixa-da-quina.js — a medida de uma faixa de quina arredondada na malha: a largura dela, quanto afina em cada fim e contra que face, com o
 * limite que o ajudante (`quinas-arredondadas.js`) e a conferência do corpo pronto (`encontro-das-faixas.js`) dividem
 *
 * A FAIXA SUJA. Uma faixa plana que acaba reta não afina; a que encontra outra do mesmo raio acaba em esquadria, tão comprida quanto o canto é
 * agudo, e está certa. Suja é a que afina por mais de `PONTA_MAXIMA` larguras contra uma face que continua uma das dela (a base que recua), ou
 * contra uma faixa de outro raio. A que uma face virada para trás corta (a ponta de uma cunha) acaba numa quina que o corpo já tinha.
 *
 * Função pura, determinística e sem domínio. */

export const escalar = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const menos = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const vetorial = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
export const unitario = (v) => { const L = Math.hypot(...v) || 1; return v.map((c) => c / L); };

/** O maior trecho em que uma faixa pode afinar contra uma face que continua a dela, ou contra uma faixa de outro raio, em larguras da faixa.
    Medidos em 2026-12-26: a que segue reta sobre uma base inclinada, de 1,23 a 2; a esquadria de duas quinas de 90 graus, 0,82; a faixa boa
    mais comprida que outro corpo cortou, 0,97. */
export const PONTA_MAXIMA = 1.3;
/** Quanto dois raios podem diferir e ainda ser o mesmo, em fração. */
export const MESMO_RAIO = 0.02;
/* a faixa conta como inteira a partir desta fração da largura */
const INTEIRA = 0.95;
/* uma aresta com menos disto fora do eixo, em larguras, é o lado da faixa, e não o fim dela */
const FORA_DO_EIXO = 0.01;

/* a largura de um conjunto de triângulos coplanares, cortados na altura s do eixo u: a soma dos trechos de cada um */
function larguraEm(tris, u, s) {
  let soma = 0;
  for (const t of tris) {
    const pts = [];
    for (let i = 0; i < 3; i += 1) {
      const [p, q] = [t[i], t[(i + 1) % 3]];
      const [sp, sq] = [escalar(p, u) - s, escalar(q, u) - s];
      if (sp * sq < 0) { const k = sp / (sp - sq); pts.push(p.map((v, e) => v + k * (q[e] - v))); }
    }
    if (pts.length === 2) soma += Math.hypot(...menos(pts[0], pts[1]));
  }
  return soma;
}

/**
 * A largura de uma faixa plana no eixo `u`, e quanto ela afina em cada fim: `{ largura, ponta, fins: [{ sentido, afina, noFim, em, fim }] }`. `afina` é
 * a distância do fim até onde ela tem a largura inteira, em larguras `inteira` (a pedida; sem ela, a maior da faixa); `noFim`, a largura no fim,
 * na mesma conta; `em`, a altura no eixo em que ela fica inteira; `fim`, o ponto mais longe; `ponta`, o maior `afina`.
 * @param {number[][][]} tris os triângulos da faixa, cada um com três pontos [x, y, z]
 */
export function pontaDaFaixa(tris, u, inteira) {
  const pontos = tris.flat();
  const ss = [...new Set(pontos.map((p) => Math.round(escalar(p, u) * 1e4) / 1e4))].sort((a, b) => a - b);
  /* a largura é linear entre duas alturas de vértice: medida logo dentro de cada trecho */
  const amostras = ss.slice(1).flatMap((s, i) => { const [p, q] = [ss[i], s]; const e = (q - p) * 1e-3; return [[p, larguraEm(tris, u, p + e)], [q, larguraEm(tris, u, q - e)]]; });
  const largura = Math.max(...amostras.map(([, w]) => w));
  const pedida = inteira ?? largura;
  const alvo = INTEIRA * Math.min(pedida, largura);
  const fins = [1, -1].map((sentido) => {
    const lista = sentido > 0 ? [...amostras].reverse() : amostras;
    const k = lista.findIndex(([, w]) => w >= alvo);
    const [antes, chega] = [lista[Math.max(0, k - 1)], lista[k]];
    const em = k > 0 && chega[1] > antes[1] ? antes[0] + ((chega[0] - antes[0]) * (alvo - antes[1])) / (chega[1] - antes[1]) : chega[0];
    const fim = pontos.reduce((m, p) => (sentido * escalar(p, u) > sentido * escalar(m, u) ? p : m));
    return { sentido, afina: Math.abs(lista[0][0] - em) / pedida, noFim: lista[0][1] / pedida, em, fim };
  });
  return { largura, ponta: Math.max(...fins.map((f) => f.afina)), fins };
}

/** Os pedaços ligados de cada face da malha: `[{ face, tris, borda: [{ a, b, vizinho }] }]`, com os triângulos e os vértices pelo índice. */
export function pedacosDaMalha({ triangulos, faceDoTriangulo }) {
  const dono = new Map();
  triangulos.forEach((t, i) => t.forEach((a, j) => dono.set(`${a},${t[(j + 1) % 3]}`, i)));
  const visto = new Set();
  const pedacos = [];
  triangulos.forEach((_, inicio) => {
    if (visto.has(inicio)) return;
    const face = faceDoTriangulo[inicio];
    const tris = [inicio];
    const borda = [];
    visto.add(inicio);
    for (let k = 0; k < tris.length; k += 1) triangulos[tris[k]].forEach((a, j) => {
      const b = triangulos[tris[k]][(j + 1) % 3];
      const vizinho = dono.get(`${b},${a}`);
      if (vizinho === undefined || faceDoTriangulo[vizinho] !== face) borda.push({ a, b, vizinho });
      else if (!visto.has(vizinho)) { visto.add(vizinho); tris.push(vizinho); }
    });
    pedacos.push({ face, tris, borda });
  });
  return pedacos;
}

/** A normal de cada triângulo da malha. */
export const normaisDaMalha = ({ vertices, triangulos }) => triangulos.map(([a, b, c]) => unitario(vetorial(menos(vertices[b], vertices[a]), menos(vertices[c], vertices[a]))));

/**
 * Os fins sujos de um pedaço de faixa: `[{ afina, fim, vizinho }]`, com `vizinho` o triângulo contra o qual ela afina.
 * @param {object} pedaco de `pedacosDaMalha`
 * @param {{ vertices: number[][], triangulos: number[][] }} malha
 * @param {number[][]} normais de `normaisDaMalha`
 * @param {{ u: number[], largura: number, relacao: (triangulo: number) => 'irma' | 'igual' | 'outra' | null }} faixa o eixo, a largura pedida, e o que
 *   o triângulo vizinho é para ela: outra face da mesma curva, faixa do mesmo raio (ou o remendo do vértice), faixa de outro raio, ou nenhuma
 */
export function finsSujos(pedaco, { vertices, triangulos }, normais, { u, largura, relacao }) {
  const medida = pontaDaFaixa(pedaco.tris.map((t) => triangulos[t].map((k) => vertices[k])), u, largura);
  return medida.fins.filter(({ afina }) => afina > PONTA_MAXIMA).flatMap(({ sentido, afina, em, fim }) => {
    /* a aresta contra a qual ela afina: a de maior alcance no eixo, das que saem dele depois do ponto em que ela é inteira */
    let maior = null;
    for (const e of pedaco.borda) {
      const [p, q] = [vertices[e.a], vertices[e.b]];
      const d = menos(q, p);
      const alcance = Math.abs(escalar(d, u));
      const fora = Math.sqrt(Math.max(0, escalar(d, d) - alcance * alcance));
      const depois = Math.max(sentido * escalar(p, u), sentido * escalar(q, u)) > sentido * em + 1e-3;
      if (depois && fora > FORA_DO_EIXO * largura && e.vizinho !== undefined && relacao(e.vizinho) !== 'irma' && !(maior?.alcance >= alcance)) maior = { alcance, vizinho: e.vizinho };
    }
    if (!maior) return [{ afina, fim, vizinho: undefined }];
    const tipo = relacao(maior.vizinho);
    if (tipo === 'igual' || (tipo === null && escalar(normais[maior.vizinho], normais[pedaco.tris[0]]) <= 0)) return [];
    return [{ afina, fim, vizinho: maior.vizinho }];
  }).map((f) => ({ ...f, ponta: medida.ponta }));
}
