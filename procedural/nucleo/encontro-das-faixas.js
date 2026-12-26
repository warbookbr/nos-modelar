/* encontro-das-faixas.js — onde as faixas de quina arredondada de um corpo pronto acabam em ponta, saem estreitas, morrem no meio de uma face ou deixam
 * uma sobra entre elas
 *
 * `conferirFaixas(corpo, larguraDe)` lê a malha depois da união e dos recortes: `corpo` é { vertices, triangulos, faceDoTriangulo, faces }, e
 * `larguraDe(nome)` diz, em mm, a largura que o raio e o giro pedem à face de nome `nome`, `Infinity` no remendo de um vértice e null na face
 * que não é de curva (`largurasDasFaixas`, abaixo, para o resultado de `solidoPelasVistas`). Nenhum limite é de tamanho: todos são em larguras da
 * própria faixa. Devolve [{ tipo, face, medida, onde: [x, y, z] }], com os tipos:
 *   ponta: a faixa afina até acabar em ponta por mais de 1 largura, o comprimento da meia-esquadria de 45 graus;
 *   estreita: um pedaço dela nunca chega a meia largura;
 *   noMeio: a ponta dela não encosta em outra faixa nem numa quina viva;
 *   sobra: uma face de fora da curva cercada só de faixas, com menos de meia largura.
 * Ensaiada em 2026-12-26 sobre um desenho em que a pessoa marcou seis pontos de encontro sujo: acusa quatro, e nada no corpo corrigido.
 * O que ela não vê: faixas inteiras que se encontram com raios diferentes, e a faixa que muda de direção numa quina viva.
 *
 * Função pura, determinística e sem domínio. */
import { pontaDaFaixa } from './quinas-arredondadas.js';

const escalar = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const menos = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const vetorial = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
const unitario = (v) => { const L = Math.hypot(...v) || 1; return v.map((c) => c / L); };
const PONTA = 1;
const ESTREITA = 0.5;
/* a ponta: a largura no fim, em larguras, abaixo da qual a faixa acabou em ponta */
const NA_PONTA = 0.1;
/* o giro, em graus, a partir do qual duas faces fazem quina viva */
const QUINA_VIVA = 10;

/** `larguraDe` do resultado de `solidoPelasVistas`, ou de vários, com o prefixo que a união põe nos nomes: { prefixo: quinas }. */
export function largurasDasFaixas(quinasPorPrefixo) {
  const larguras = new Map();
  for (const [prefixo, quinas] of Object.entries(quinasPorPrefixo)) for (const { nome, raio, faces, arestas } of quinas) {
    const giro = Math.max(...arestas.map((a) => a.giro)) * (Math.PI / 180);
    for (let k = 1; k <= faces; k += 1) larguras.set(`${prefixo}quina.${nome}.${k}`, 2 * raio * Math.tan(giro / (2 * (faces + 1))));
  }
  return (nome) => larguras.get(nome) ?? (/(^|:)encontro\./.test(nome) ? Infinity : null);
}

export function conferirFaixas(corpo, larguraDe) {
  const { vertices, triangulos, faceDoTriangulo, faces } = corpo;
  const nomeDe = (t) => faces[faceDoTriangulo[t]].nomes[0];
  const normal = triangulos.map(([a, b, c]) => unitario(vetorial(menos(vertices[b], vertices[a]), menos(vertices[c], vertices[a]))));
  const dono = new Map();
  triangulos.forEach((t, i) => t.forEach((a, j) => dono.set(`${a},${t[(j + 1) % 3]}`, i)));
  const larguraDoTriangulo = triangulos.map((_, i) => larguraDe(nomeDe(i)));
  /* os pedaços ligados de cada face, com as arestas da borda: { tris, borda: [{ a, b, vizinho }] } */
  const visto = new Set();
  const pedacos = [];
  triangulos.forEach((_, inicio) => {
    if (visto.has(inicio)) return;
    const tris = [inicio];
    const borda = [];
    visto.add(inicio);
    for (let k = 0; k < tris.length; k += 1) triangulos[tris[k]].forEach((a, j) => {
      const b = triangulos[tris[k]][(j + 1) % 3];
      const o = dono.get(`${b},${a}`);
      if (o !== undefined && faceDoTriangulo[o] === faceDoTriangulo[inicio]) { if (!visto.has(o)) { visto.add(o); tris.push(o); } } else borda.push({ a, b, vizinho: o });
    });
    pedacos.push({ tris, borda, face: faceDoTriangulo[inicio], nome: nomeDe(inicio), largura: larguraDoTriangulo[inicio] });
  });
  const comprimento = ({ a, b }) => Math.hypot(...menos(vertices[b], vertices[a]));
  const giroEm = (i, o) => (Math.acos(Math.max(-1, Math.min(1, escalar(normal[i], normal[o])))) * 180) / Math.PI;
  /* o eixo de cada faixa: a aresta mais comprida de todos os pedaços da mesma face */
  const eixo = new Map();
  for (const p of pedacos) if (p.largura) for (const e of p.borda) if (!(eixo.get(p.face)?.L >= comprimento(e))) eixo.set(p.face, { L: comprimento(e), u: unitario(menos(vertices[e.b], vertices[e.a])) });
  /* as quinas vivas que saem de cada vértice: as que não têm faixa de nenhum lado */
  const vivas = new Set();
  triangulos.forEach((t, i) => t.forEach((a, j) => {
    const b = t[(j + 1) % 3];
    const o = dono.get(`${b},${a}`);
    if (o !== undefined && larguraDoTriangulo[i] === null && larguraDoTriangulo[o] === null && giroEm(i, o) >= QUINA_VIVA) { vivas.add(a); vivas.add(b); }
  }));
  const defeitos = [];
  const arred = (v) => Math.round(v * 100) / 100;
  const acusar = (tipo, p, medida, onde) => defeitos.push({ tipo, face: p.nome, medida: arred(medida), onde: onde.map((v) => Math.round(v)) });
  const meio = (p) => { const vs = p.tris.flatMap((t) => triangulos[t]); return [0, 1, 2].map((e) => vs.reduce((s, v) => s + vertices[v][e], 0) / vs.length); };

  for (const p of pedacos) {
    if (p.largura === null) {
      const faixas = p.borda.map((e) => larguraDoTriangulo[e.vizinho] ?? null);
      if (!faixas.every((w) => w !== null)) continue;
      const area = p.tris.reduce((s, t) => { const [a, b, c] = triangulos[t].map((v) => vertices[v]); return s + Math.hypot(...vetorial(menos(b, a), menos(c, a))) / 2; }, 0);
      const medida = (2 * area) / p.borda.reduce((s, e) => s + comprimento(e), 0) / Math.min(...faixas);
      if (medida < ESTREITA) acusar('sobra', p, medida, meio(p));
      continue;
    }
    if (p.largura === Infinity) continue;
    const { u } = eixo.get(p.face);
    const tris = p.tris.map((t) => triangulos[t].map((v) => vertices[v]));
    const perfil = pontaDaFaixa(tris, u);
    if (perfil.largura < ESTREITA * p.largura) { acusar('estreita', p, perfil.largura / p.largura, meio(p)); continue; }
    for (const sentido of [1, -1]) {
      const { afina, noFim, fim } = afinando(tris, u, sentido, p.largura);
      if (noFim > NA_PONTA) continue;
      if (afina > PONTA) acusar('ponta', p, afina, fim);
      const v = p.borda.map((e) => e.a).find((k) => Math.hypot(...menos(vertices[k], fim)) < 1e-6);
      const emFaixa = pedacos.some((o) => o !== p && o.largura !== null && !irmas(o.nome, p.nome) && o.borda.some((e) => e.a === v));
      /* a base ou a parede que corta a faixa também é quina viva: a aresta do fim, fora do eixo, contra uma face que não é de curva */
      const cortada = p.borda.some((e) => (e.a === v || e.b === v) && larguraDoTriangulo[e.vizinho] === null && giroEm(p.tris[0], e.vizinho) >= QUINA_VIVA
        && Math.abs(escalar(unitario(menos(vertices[e.b], vertices[e.a])), u)) < 0.98);
      if (!emFaixa && !cortada && !vivas.has(v)) acusar('noMeio', p, 0, fim);
    }
  }
  return defeitos.sort((a, b) => a.tipo.localeCompare(b.tipo) || a.face.localeCompare(b.face) || a.onde[0] - b.onde[0]);
}

/* as faces vizinhas da mesma curva, que têm só o número diferente; a de mesmo número é a continuação da faixa, do outro lado de uma dobra */
const semNumero = (nome) => nome.replace(/\.\d+$/, '');
const irmas = (a, b) => a !== b && semNumero(a) === semNumero(b);
/* o fim da faixa no sentido dado: em quantas larguras ela vai da largura do fim a 95% da inteira, e a largura do fim, em larguras */
function afinando(tris, u, sentido, inteira) {
  const pts = tris.flat();
  const s = (p) => sentido * escalar(p, u);
  const fim = pts.reduce((m, p) => (s(p) > s(m) ? p : m));
  const lista = [...new Set(pts.map((p) => Math.round(s(p) * 1e4) / 1e4))].sort((a, b) => b - a);
  const larguraEm = (em) => tris.reduce((soma, t) => {
    const c = [0, 1, 2].flatMap((i) => { const [p, q] = [t[i], t[(i + 1) % 3]]; const [sp, sq] = [s(p) - em, s(q) - em]; return sp * sq < 0 ? [p.map((v, e) => v + (sp / (sp - sq)) * (q[e] - v))] : []; });
    return c.length === 2 ? soma + Math.hypot(...menos(c[0], c[1])) : soma;
  }, 0);
  const amostras = lista.slice(1).flatMap((b, i) => { const e = (lista[i] - b) * 1e-3; return [[lista[i], larguraEm(lista[i] - e)], [b, larguraEm(b + e)]]; });
  const alvo = 0.95 * Math.min(inteira, Math.max(...amostras.map(([, w]) => w)));
  const k = amostras.findIndex(([, w]) => w >= alvo);
  const [a, b] = [amostras[Math.max(0, k - 1)], amostras[k]];
  const em = b[1] > a[1] && a[0] !== b[0] ? a[0] + ((b[0] - a[0]) * (alvo - a[1])) / (b[1] - a[1]) : b[0];
  return { afina: (lista[0] - em) / inteira, noFim: amostras[0][1] / inteira, fim };
}
