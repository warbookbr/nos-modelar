/* pintor.js — a imagem de cor de um personagem, pintada por código a partir da ficha: as cores por zona, a camada `pintura` e a própria malha. Cada pixel acha o ponto
   do corpo que ele cobre e a cor sai desse ponto, e por isso a mancha atravessa as emendas. A mesma ficha dá os mesmos bytes em toda máquina. Este módulo também
   apresenta o gerador `personagem` ao material: `imagem: { gerador: 'personagem', ficha }`. */
import { preencher, sangrar } from '../../../modulos/textura/src/pintura.js';
import { registrarGerador } from '../../../modulos/textura/src/imagem-de-cor.js';
import { malhaDaFicha, montar, resolver } from './ficha.js';
import { cruz, lugaresDe, menos, normais, tamanho } from './pintor-lugares.js';
import { pintorDaMao } from './pintor-mao.js';
import { DE_PELE, pintorDaPele } from './pintor-pele.js';
import { DE_PANO, pintorDaRoupa } from './pintor-roupa.js';

export const LADOS_DA_IMAGEM = Object.freeze([256, 512]);

/** O quanto de cada coisa a pintura leva, de 0 a 1. O que `pintura.detalhes` não diz sai do estado: quanto a pele morreu (o peso da tinta dela) e se há ferida. */
export function detalhesDe(ficha) {
  const { estado, pintura } = resolver(ficha).camadas; const morte = estado.tinta.pele?.peso ?? 0; const feridas = estado.novos.feridas.length + estado.novos.feridasDoRosto.length;
  return { morte, detalhes: { sujeira: morte ? 0.15 + 0.45 * morte : 0, sangue: feridas ? 0.55 : 0, veia: morte, olheira: Math.min(1, 0.35 + 0.6 * morte), semente: 1, ...pintura.detalhes } };
}

/**
 * `{ largura, altura, rgba, dono, dentro }`: a imagem, a face de cada pixel (-1 no sangrado) e 1 onde o centro do pixel cai dentro dela. `malha`, a de
 * `malhaDaFicha(ficha, { imagem: true })`, poupa gerá-la de novo. `passos` limita a sangria, para os testes.
 */
export function pintarPersonagem(ficha, { lado = 512, malha = null, passos } = {}) {
  const r = resolver(ficha); const m = malha ?? malhaDaFicha(r, { imagem: true }); const { cores, esqueleto } = montar(r); const { morte, detalhes } = detalhesDe(r);
  const semente = Math.imul(detalhes.semente + 1, 7919) | 0; const lugares = lugaresDe(m, esqueleto);
  const triangulos = m.cantos.map((c) => c.map(([u, v]) => [u * lado, v * lado])); const { dono, pesos, dentro } = preencher(lado, lado, triangulos, { folga: 1.5 });
  const N = normais(m);
  /* a largura da beira macia de cada face é o tamanho de um pixel nela, em milímetro */
  const pixel = m.faces.map((f, i) => { const [a, b, c] = f.map((v) => m.vertices[v]), [p, q, s] = triangulos[i]; const area = tamanho(cruz(menos(b, a), menos(c, a))), na = Math.abs((q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0])); return na > 1e-6 ? Math.sqrt(area / na) : 4; });
  const mao = pintorDaMao({ malha: m, lugares, morte, semente });
  const pele = pintorDaPele({ lugares, cores, morte, detalhes, semente, mao }); const roupa = pintorDaRoupa({ malha: m, lugares, cores, morte, detalhes, semente, mao });
  const queixo = lugares.ponto('m-queixo')[1];
  /* a beira entre duas zonas cai no meio de pixels: ali a cor é a média de quatro amostras, e no resto, uma só */
  const fino = preencher(2 * lado, 2 * lado, triangulos.map((t) => t.map(([x, y]) => [2 * x, 2 * y])), { folga: 0 });
  const zonaDe = (i) => (m.ilhas[i].startsWith('ferida-') ? `${m.zonas[i]}!` : m.zonas[i]);
  const cor = new Uint8Array(3 * lado * lado), cheio = new Uint8Array(lado * lado);
  const a = { p: [0, 0, 0], n: [0, 0, 0], zona: '', ilha: '', w: 1 };
  function corDe(i, w0, w1, w2) {
    const f = m.faces[i];
    const P = [m.vertices[f[0]], m.vertices[f[1]], m.vertices[f[2]]], Q = [N[f[0]], N[f[1]], N[f[2]]];
    for (let e = 0; e < 3; e += 1) { a.p[e] = w0 * P[0][e] + w1 * P[1][e] + w2 * P[2][e]; a.n[e] = w0 * Q[0][e] + w1 * Q[1][e] + w2 * Q[2][e]; }
    const t = tamanho(a.n) || 1; for (let e = 0; e < 3; e += 1) a.n[e] /= t;
    a.zona = m.zonas[i]; a.ilha = m.ilhas[i];
    /* do queixo para baixo a beira é a do corpo, para a nitidez não mudar no meio do pescoço, onde os pixels por centímetro caem */
    a.w = a.p[1] > queixo ? pixel[i] : Math.max(pixel[i], 3.6);
    const sobrancelha = a.zona === 'cabelo' && a.ilha === 'rosto';
    if (roupa.dentro[i]) return a.zona === 'osso' ? roupa.osso(a) : roupa.ferida(a);
    if (DE_PELE.includes(a.zona) || sobrancelha) { if (sobrancelha) a.zona = 'pele'; const c = roupa.sujar(a, pele.pele(a)); return a.zona === 'palpebra' ? c : roupa.sangue(a, c); }
    if (DE_PANO.includes(a.zona)) return roupa.sangue(a, roupa.sujar(a, roupa.pano(a)));
    if (a.zona === 'olho' || a.zona === 'iris') return pele.olho(a);
    if (a.zona === 'labio') return roupa.sangue(a, pele.labio(a));
    if (a.zona === 'boca') return pele.boca(a);
    if (a.zona === 'dente') return roupa.sangue(a, pele.dente(a));
    if (a.zona === 'osso') return roupa.osso(a);
    if (a.zona === 'ferida') return roupa.ferida(a);
    if (a.zona === 'cabelo' || a.zona === 'mecha') return pele.cabelo(a);
    throw new Error(`corpo: a zona '${a.zona}' não tem pintura`);
  }
  for (let y = 0; y < lado; y += 1) for (let x = 0; x < lado; x += 1) {
    const k = y * lado + x, i = dono[k];
    const sub = [0, 1, 2 * lado, 2 * lado + 1].map((d) => 4 * y * lado + 2 * x + d).filter((q) => fino.dono[q] >= 0);
    const misturada = sub.some((q) => zonaDe(fino.dono[q]) !== zonaDe(fino.dono[sub[0]]));
    if (i < 0 && !misturada) continue;
    let c;
    if (misturada) { c = [0, 0, 0]; for (const q of sub) { const d = corDe(fino.dono[q], fino.pesos[3 * q], fino.pesos[3 * q + 1], fino.pesos[3 * q + 2]); for (let e = 0; e < 3; e += 1) c[e] += d[e] / sub.length; } } else c = corDe(i, pesos[3 * k], pesos[3 * k + 1], pesos[3 * k + 2]);
    cor[3 * k] = Math.round(c[0]); cor[3 * k + 1] = Math.round(c[1]); cor[3 * k + 2] = Math.round(c[2]); cheio[k] = 1;
  }
  sangrar({ largura: lado, altura: lado, cor, cheio }, passos);
  const rgba = new Uint8ClampedArray(4 * lado * lado);
  for (let k = 0; k < lado * lado; k += 1) { rgba[4 * k] = cor[3 * k]; rgba[4 * k + 1] = cor[3 * k + 1]; rgba[4 * k + 2] = cor[3 * k + 2]; rgba[4 * k + 3] = 255; }
  return { largura: lado, altura: lado, rgba, dono, dentro };
}

/* na declaração do material vai a ficha, sem os sha256 que se guardam ao lado dela */
const semSha = (ficha) => { const { malha: _, cores: __, imagem: ___, repouso: ____, aceites: _____, ...resto } = resolver(ficha); return resto; };
registrarGerador('personagem', { lado: { opcoes: LADOS_DA_IMAGEM, padrao: 512 }, ficha: { confere: semSha } }, ({ lado, ficha }) => pintarPersonagem(ficha, { lado }));
