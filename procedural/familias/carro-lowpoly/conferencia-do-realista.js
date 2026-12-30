/* conferencia-do-realista.js — o que a imagem não prova no carro realista, medido nos corpos prontos de `carroRealistaDe`, em mm e graus:

   - aberta: a aresta que não tem uma face de cada lado;
   - virada: a face de chapa que olha para dentro, contra a normal do campo;
   - ondulada: o quanto a chapa afunda numa linha em que ninguém pediu vale (o teto, o para-brisa, o capô, a tampa, a porta e o ombro);
   - dobrada: a face de chapa cuja normal foge da do campo, e a linha de porta, ou a chapa em planta, que muda de sentido;
   - longe: a face da lataria que se afasta do campo;
   - fora da chapa: a peça rente que passa da chapa, e a barra da grade que aparece na silhueta de lado;
   - solta: a peça que não chega à lataria, de contato em contato, e o pedaço de óptica ou de lente que não toca a caixa dela;
   - cruzada: o que duas peças ocupam juntas, pela grossura média do pedaço comum;
   - a maçaneta sobre a linha da porta: o quanto ela deixa até a fresta mais próxima;
   - o vidro dobrado: o quanto a face de fora de um vidro vira do pé ao alto dele, na linha do meio do carro;
   - o vinco: o quanto a chapa embaixo do vidro de trás vira em 4 mm, e a quina de trás em 5, no carro sem tampa;
   - amassada: no carro de traseira de uma face, o quanto a sombra da chapa pronta volta atrás na tampa e na quina, de alto a baixo e de través, onde ela só podia
     virar para um lado; e o quanto o lado do vidro de trás dobra. Nos outros carros sem tampa as duas medidas saem, e não reprovam;
   - o pé do retrovisor, que fica no triângulo da janela e longe da lataria;
   - a fresta da lente, medida em volta dela;
   - as medidas do carro contra as pedidas, sem os retrovisores.

   Não mede se a forma agrada nem se a peça está no lugar certo: isso é a imagem e a pessoa. */
import { anguloDoCanto, fatorDaFaceLisa, normalLisaDoCanto } from '../../nucleo/liso-por-angulo.js';
import { MARGEM, distanciaEntre } from './conferencia-da-distancia.js';
import { noCaminho, normal, traseiraDeUmaFace } from './realista-campo.js';
import { caixa, naOficina, solido } from './realista-solidos.js';
import { FRESTA_DA_LENTE, PASSO_DA_MEDIDA } from './realista-luzes.js';

/** Os limites. `encosto`, `cruzada` e `ruido` (mm³) têm a folga de duas peças que perdem triângulos cada uma por si; o resto é da forma. */
export const LIMITES = Object.freeze({ onda: 0.8, dobra: 18, trocas: 0, longe: 1.5, foraDaChapa: 1, moldura: 3.5, placa: 2, encosto: 0.25, cruzada: 0.4, ruido: 20, pe: 8, lente: 0.15, fresta: 0.4, medida: 1, macaneta: 14, vidro: 15, vinco: 8, vincoDaQuina: 14, amassado: 2.5, ladoDoVidro: 2 });
const DA_LATARIA = ['carroceria', 'portas'];
const PASSAM_DA_CHAPA = [...DA_LATARIA, 'macanetas', 'retrovisores', 'pesDosRetrovisores', 'espelhos', 'limpadores', 'escapamento', 'rodas'];
const GRAU = 180 / Math.PI;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const vezes = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const tamanho = (a) => Math.hypot(a[0], a[1], a[2]);

/** As arestas que não têm uma face de cada lado, cada uma no sentido dela. */
export function abertas({ triangulos }) {
  const n = new Map();
  for (const t of triangulos) for (let k = 0; k < 3; k += 1) { const c = `${t[k]},${t[(k + 1) % 3]}`; n.set(c, (n.get(c) ?? 0) + 1); }
  let soma = 0;
  for (const c of n.keys()) { const [a, b] = c.split(','); if (n.get(`${b},${a}`) !== n.get(c)) soma += 1; }
  return soma;
}

/** A linha de fora de uma malha no corte `eixo = valor`, em pares [ao longo, para fora]. */
function linhaDaMalha({ vertices, triangulos }, { eixo, valor, ao, fora, de, ate, passo = 10 }) {
  const n = Math.round((ate - de) / passo) + 1;
  const alto = new Array(n).fill(-Infinity);
  for (const t of triangulos) {
    const p = t.map((k) => vertices[k]);
    if (Math.min(p[0][eixo], p[1][eixo], p[2][eixo]) > valor || Math.max(p[0][eixo], p[1][eixo], p[2][eixo]) < valor) continue;
    const cruza = [];
    for (let k = 0; k < 3; k += 1) { const [a, b] = [p[k], p[(k + 1) % 3]]; if ((a[eixo] <= valor) !== (b[eixo] <= valor)) { const u = (valor - a[eixo]) / (b[eixo] - a[eixo]); cruza.push([a[ao] + (b[ao] - a[ao]) * u, a[fora] + (b[fora] - a[fora]) * u]); } }
    if (cruza.length < 2) continue;
    const [a, b] = cruza.sort((q, r) => q[0] - r[0]);
    for (let i = Math.max(0, Math.ceil((a[0] - de) / passo)); i < n && de + i * passo <= b[0]; i += 1) { const u = b[0] - a[0] < 1e-9 ? 0 : (de + i * passo - a[0]) / (b[0] - a[0]); alto[i] = Math.max(alto[i], a[1] + (b[1] - a[1]) * u); }
  }
  return alto.map((v, i) => [de + i * passo, v]).filter(([, v]) => v > -Infinity);
}
/** O quanto uma linha afunda da corda que a cobre: zero numa curva convexa, a altura da onda numa chapa ondulada. */
export function afundamento(linha) {
  const casco = [];
  for (const p of linha) { while (casco.length > 1) { const [a, b] = casco.slice(-2); if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= 0) casco.pop(); else break; } casco.push(p); }
  let pior = 0; let k = 0;
  for (const p of linha) { while (k + 2 < casco.length && casco[k + 1][0] < p[0]) k += 1; const [a, b] = [casco[k], casco[k + 1] ?? casco[k]]; const y = b[0] === a[0] ? a[1] : a[1] + ((b[1] - a[1]) * (p[0] - a[0])) / (b[0] - a[0]); pior = Math.max(pior, y - p[1]); }
  return pior;
}
/* as linhas em que ninguém pediu vale */
function linhasConvexas(E, C) {
  const { A } = E;
  const X = A.meiaLargura;
  const meio = (a, b, t) => a + (b - a) * t;
  return {
    'teto ao comprido': { eixo: 0, valor: 1, ao: 2, fora: 1, de: E.topoT[0] + 60, ate: E.topoD[0] - 60 },
    'teto de través': { eixo: 2, valor: E.pico[0], ao: 0, fora: 1, de: -0.62 * X, ate: 0.62 * X },
    'para-brisa de través': { eixo: 1, valor: meio(E.basePB[1], A.altura, 0.5), ao: 0, fora: 2, de: -0.6 * X, ate: 0.6 * X },
    'capô ao comprido': { eixo: 0, valor: 1, ao: 2, fora: 1, de: E.basePB[0] + 90, ate: E.luzes.frente.zFace - 120 },
    'porta no alto dela': { eixo: 1, valor: C.yLinha(0) - 30, ao: 2, fora: 0, de: A.zT + A.raioDoArco + 280, ate: A.zD - A.raioDoArco - 280 },
    /* no carro baixo o volume do para-lama chega ao ombro, e a linha dele tem o vale entre as rodas que a forma pede */
    ...(E.corpo.at(-1)[1] - 50 > A.R + A.raioDoArco + 60 ? { 'ombro ao comprido': { eixo: 1, valor: E.corpo.at(-1)[1] - 50, ao: 2, fora: 0, de: A.zT + 100, ate: A.zD - 100 } } : {}),
    ...(C.semTampa ? {} : { 'tampa de través': { eixo: 2, valor: meio(E.baseTampa[0], E.linhaTraseira[0][0], 0.6), ao: 0, fora: 1, de: -0.6 * X, ate: 0.6 * X } }),
  };
}

/* os pontos de uma linha a passo igual, com dez milímetros entre eles */
function repartida(l) {
  const s = [0];
  for (let i = 1; i < l.length; i += 1) s.push(s[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]));
  const n = Math.max(2, Math.round(s.at(-1) / 10));
  let k = 0;
  return Array.from({ length: n + 1 }, (_, i) => { const t = (s.at(-1) * i) / n; while (k < s.length - 2 && s[k + 1] < t) k += 1; const u = (t - s[k]) / (s[k + 1] - s[k] || 1); return [l[k][0] + (l[k + 1][0] - l[k][0]) * u, l[k][1] + (l[k + 1][1] - l[k][1]) * u]; });
}
/** Quantas vezes uma linha muda de sentido, contando o trecho que vira `vira` graus ou mais: menos que um, em 100 mm, é flecha de 0,4 mm. */
export function trocas(linha, vira = 1) {
  const l = repartida(linha);
  const d = [];
  for (let i = 2; i < l.length - 2; i += 1) { let g = Math.atan2(l[i + 2][1] - l[i - 2][1], l[i + 2][0] - l[i - 2][0]) * GRAU; if (d.length) { while (g - d.at(-1) > 180) g -= 360; while (g - d.at(-1) < -180) g += 360; } d.push(g); }
  let [sentido, pico, n, baixo, alto] = [0, d[0], 0, d[0], d[0]];
  for (const g of d) {
    if (!sentido) { baixo = Math.min(baixo, g); alto = Math.max(alto, g); if (alto - baixo >= vira) { sentido = g === alto ? 1 : -1; pico = g; } continue; }
    if (sentido * (g - pico) > 0) pico = g; else if (sentido * (pico - g) >= vira) { sentido = -sentido; pico = g; n += 1; }
  }
  return n;
}
/* as linhas das portas, sem os cantos: de lado e na seção (a chapa que elas atravessam), e a chapa em planta no meio da porta */
function trocasDasPortas({ esqueleto: E, campo: C, linhasDasPortas }) {
  const saida = {};
  for (const [nome, l] of Object.entries(linhasDasPortas)) {
    const [y0, y1] = [Math.min(...l.map((p) => p[1])), Math.max(...l.map((p) => p[1]))];
    /* a borda da coluna do meio fica num z só; a outra é o resto */
    const zMeio = nome === 'dianteira' ? Math.min(...l.map((p) => p[2])) : Math.max(...l.map((p) => p[2]));
    for (const lado of ['do meio', 'de fora']) {
      const daqui = (p) => p[1] > y0 + 60 && p[1] < y1 - 60 && (Math.abs(p[2] - zMeio) < 2) === (lado === 'do meio');
      const comeco = l.findIndex((p, i) => daqui(p) && !daqui(l.at(i - 1)));
      const pts = [...l.slice(comeco), ...l.slice(0, comeco)].filter(daqui);
      if (pts.length < 5) continue;
      /* de lado, a borda da porta de trás contorna o arco da roda e volta a subir: a mudança de sentido dela é o desenho */
      if (nome !== 'traseira' || lado === 'do meio') saida[`porta ${nome}, borda ${lado}, de lado`] = trocas(pts.map((p) => [p[2], p[1]]));
      /* por cima da roda a linha da porta de trás corre deitada: contra a altura, um milímetro de largura vira dez graus. Ali ela se mede contra o caminho
         andado de lado, e a passagem da estufa inclinada para o lado em pé vira até 2 graus sem onda nenhuma */
      let andado = 0;
      const peloCaminho = pts.map((p, i) => { andado += i ? Math.hypot(p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]) : 0; return [p[0], andado]; });
      const contraAltura = trocas(pts.map((p) => [p[0], p[1]]));
      saida[`porta ${nome}, borda ${lado}, na seção`] = nome === 'traseira' && lado === 'de fora' ? Math.min(contraAltura, trocas(peloCaminho, 2.5)) : Math.min(contraAltura, trocas(peloCaminho));
    }
  }
  const [y, todas] = [(E.A.ySoleira + E.corpo.at(-1)[1]) / 2, Object.values(linhasDasPortas).flat().filter((p) => Math.abs(p[1] - (E.A.ySoleira + E.corpo.at(-1)[1]) / 2) < 30).map((p) => p[2])];
  const emPlanta = [];
  for (let z = Math.min(...todas); z <= Math.max(...todas); z += 10) emPlanta.push([noCaminho(C.carro, [E.A.meiaLargura + 80, y, z], [0, y, z])[0], z]);
  saida['chapa em planta'] = trocas(emPlanta);
  return saida;
}

/* a distância com sinal de um ponto ao campo, em mm */
function ateOCampo(f, p) {
  const h = 0.5;
  const g = Math.hypot(...[0, 1, 2].map((k) => { const [a, b] = [[...p], [...p]]; a[k] += h; b[k] -= h; return f(...a) - f(...b); })) / (2 * h);
  return f(...p) / Math.max(g, 0.3);
}
/* a face que veio da chapa contra o campo dela: a normal e, na lataria, a distância. A de menos de 8 mm², ou de 1 mm de altura, é
   costura de corte, sem direção firme */
function daChapa(corpos, f) {
  let [viradas, dobra, longe] = [0, 0, 0];
  for (const { parte, vertices, triangulos, etiquetas } of corpos) triangulos.forEach((t, i) => {
    const { campo, material, recuo } = etiquetas[i];
    if (!campo || recuo) return;
    const p = t.map((v) => vertices[v]);
    const n = vezes(sub(p[1], p[0]), sub(p[2], p[0]));
    if (tamanho(n) < 16 || tamanho(n) / Math.max(tamanho(sub(p[1], p[0])), tamanho(sub(p[2], p[1])), tamanho(sub(p[0], p[2]))) < 1) return;
    const centro = [0, 1, 2].map((k) => (p[0][k] + p[1][k] + p[2][k]) / 3);
    const m = normal(campo, centro);
    const cosseno = (n[0] * m[0] + n[1] * m[1] + n[2] * m[2]) / tamanho(n);
    if (!DA_LATARIA.includes(parte) || material !== 'lataria' || campo !== f) return;
    if (cosseno < 0) viradas += 1; else dobra = Math.max(dobra, Math.acos(Math.min(1, cosseno)) * GRAU);
    longe = Math.max(longe, Math.abs(ateOCampo(f, centro)));
  });
  return { viradas, dobra, longe };
}

const tocam = (a, b, d) => { const [p, q] = [a.caixa(), b.caixa()]; return [0, 1, 2].every((e) => p.min[e] <= q.max[e] + d && q.min[e] <= p.max[e] + d); };
/* as peças que não se ligam à lataria e os pares que ocupam o mesmo lugar. A roda fica no vão dela, sem encostar */
function contatos(pecas) {
  const vizinhas = new Map(pecas.map((p) => [p, []]));
  const cruzadas = [];
  pecas.forEach((a, i) => pecas.slice(i + 1).forEach((b) => {
    if (!tocam(a.s, b.s, LIMITES.encosto)) return;
    /* a peneira acha quem fica longe, e a Manifold faz a conta de quem se toca e de quem está na beira do limite */
    const d = distanciaEntre(a, b, LIMITES.encosto + MARGEM);
    if (d >= LIMITES.encosto + MARGEM) return;
    const comum = d < MARGEM && a.s.comum(b.s);
    if (comum && comum.volume() > LIMITES.ruido) for (const q of comum.pedacos()) { const grossura = (2 * q.volume()) / q.m.surfaceArea(); if (q.volume() > LIMITES.ruido && grossura > LIMITES.cruzada) cruzadas.push(`${a.nome} e ${b.nome}, ${Math.round(q.volume())} mm³ de ${grossura.toFixed(2)} mm`); }
    if (d < LIMITES.encosto - MARGEM || a.s.m.minGap(b.s.m, LIMITES.encosto * 2) <= LIMITES.encosto) { vizinhas.get(a).push(b); vizinhas.get(b).push(a); }
  }));
  const presas = new Set([pecas.find((p) => p.parte === 'carroceria')]);
  for (const p of presas) for (const q of vizinhas.get(p)) presas.add(q);
  return { soltas: pecas.filter((p) => !presas.has(p) && p.parte !== 'rodas').map((p) => p.nome), cruzadas };
}
/* a fresta em volta de cada lente, a meio milímetro da chapa: do meio dela à lente mais do meio à lataria */
function largurasDaFresta(pecas, f, voltas) {
  const daCarroceria = pecas.find((p) => p.parte === 'carroceria').s;
  return Object.entries(voltas).flatMap(([parte, volta]) => {
    const xs = [0, 1, 2].map((k) => { const v = volta.map((p) => p[k]); return [Math.min(...v) - 25, Math.max(...v) + 25]; });
    const chapa = daCarroceria.comum(caixa(...xs, { material: 'lataria' }));
    const lentes = pecas.filter((p) => p.parte === 'lentes' && p.nome.endsWith(`Do${parte === 'farois' ? 'Farol' : 'Lanterna'}Esq`));
    return volta.filter((_, i) => i % PASSO_DA_MEDIDA === 0).map((p) => {
      const n = normal(f, p);
      const [x, y, z] = p.map((v, k) => v - 0.5 * n[k]);
      const gota = caixa([x - 0.05, x + 0.05], [y - 0.05, y + 0.05], [z - 0.05, z + 0.05], { material: 'lataria' }).m;
      return Math.min(...lentes.map((l) => l.s.m.minGap(gota, 30))) + chapa.m.minGap(gota, 30) + 0.1;
    });
  });
}

/** O que cada maçaneta da esquerda deixa até a linha de porta mais próxima, em mm. */
export function macanetasALinha({ corpos, linhasDasPortas }) {
  const trechos = Object.values(linhasDasPortas).flatMap((l) => l.map((a, i) => [a, l[(i + 1) % l.length]]));
  const ate = (p) => trechos.reduce((m, [a, b]) => { const d = sub(b, a); const u = Math.min(1, Math.max(0, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1))); return Math.min(m, Math.hypot(p[0] - a[0] - d[0] * u, p[1] - a[1] - d[1] * u, p[2] - a[2] - d[2] * u)); }, Infinity);
  return Object.fromEntries(corpos.filter((c) => c.parte === 'macanetas' && c.nome.endsWith('Esq')).map((c) => [c.nome, Math.min(...c.vertices.map(ate))]));
}
/** O quanto a face de fora de um vidro vira do pé ao alto dele, em graus, no meio do carro. `q` é 1 no de frente e -1 no de trás. */
export function viradaDoVidro({ vertices, triangulos }, q) {
  const angulos = triangulos.flatMap((t) => {
    const p = t.map((v) => vertices[v]);
    if (Math.min(...p.map((v) => v[0])) > 60 || Math.max(...p.map((v) => v[0])) < -60) return [];
    const n = vezes(sub(p[1], p[0]), sub(p[2], p[0]));
    /* a borda do vidro tem a grossura dele, e a face de fora, o tamanho */
    if (tamanho(n) < 200 || n[2] * q <= 0 || Math.max(...p.map((v) => v[1])) - Math.min(...p.map((v) => v[1])) < 8) return [];
    return [Math.atan2(n[1], n[2] * q) * GRAU];
  });
  return angulos.length ? Math.max(...angulos) - Math.min(...angulos) : 0;
}

const viradaEntre = (a, b) => Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])) * GRAU;
/** O quanto a quina de trás vira em 5 mm de altura, da lanterna à cintura, no pior lugar da volta, em graus: ali a cabine encontra o corpo. */
export function vincoNaQuina({ A }, f) {
  let pior = 0;
  for (let g = 20; g <= 80; g += 4) {
    const [c, s] = [700 * Math.cos(g / GRAU), 700 * Math.sin(g / GRAU)];
    const [x, z] = [A.meiaLargura - 260, A.zTras + 300];
    let antes = null;
    for (let y = A.yCauda - 160; y < A.yCintura - 10; y += 5) {
      const p = noCaminho(f, [x + c, y, z - s], [x, y, z], 0, 400);
      const n = p && normal(f, p);
      if (n && antes) pior = Math.max(pior, viradaEntre(antes, n));
      antes = n;
    }
  }
  return pior;
}

/** O quanto a chapa embaixo do vidro de trás vira em 4 mm de altura, no pior lugar, em graus: um vinco ali corre a tampa de lado a lado. */
export function vincoAtras({ A, baseTampa }, f) {
  let [pior, antes] = [0, null];
  for (let y = A.yCauda - 110; y <= baseTampa[1] - 10; y += 4) {
    const x = 0.2 * A.meiaLargura;
    const p = noCaminho(f, [x, y, A.zTras - 300], [x, y, 0], 0, 400);
    if (!p) continue;
    const n = normal(f, p);
    if (antes) pior = Math.max(pior, viradaEntre(antes, n));
    antes = n;
  }
  return pior;
}

/** O quanto a chapa pronta de trás volta atrás ao virar, em graus, em cada linha: em pé na tampa e em volta da quina, do para-choque ao vidro, e de través na tampa.
    Ao subir a normal só se deita para cima, e do meio para o lado ela só se abre; a volta é uma onda, que se vê como amassado. A normal é a que a tela mostra,
    a das faces em volta de cada canto, e por isso a medida pega a onda do campo e a da malha. A abertura da lanterna, da placa e do vidro fica de fora. */
export function ondulacaoAtras({ esqueleto: { A, luzes, paraChoques, cacamba }, campo: C, corpos, fechados }) {
  const { vertices: V, triangulos: T, etiquetas } = (fechados ?? corpos).find((c) => c.parte === 'carroceria');
  const M = A.meiaLargura;
  const zFace = luzes.traseira.zFace;
  const { yAte } = paraChoques.traseiro;
  /* acima da curva com que a tampa sai do para-choque, que muda de lado porque a forma pede, e da última face dela, que chega a 30 mm */
  const yDe = yAte + Math.max(50, 0.32 * (luzes.traseira.yAte - yAte)) + 30;
  /* na picape a tampa acaba na borda da caçamba, e o canto dela começa 60 mm antes */
  const [ateOAlto, ateACintura] = cacamba ? [cacamba.borda - 60, cacamba.borda - 60] : [A.altura - 160, A.yBaseTampa];
  const [chapa, de] = [[], new Map()];
  T.forEach((t, i) => {
    const p = t.map((v) => V[v]);
    if (!etiquetas[i].liso || p.every((q) => q[2] > (cacamba ? cacamba.zFrente : zFace) + 500) || p.every((q) => q[1] < yAte) || p.every((q) => q[0] < 0)) return;
    const n = vezes(sub(p[1], p[0]), sub(p[2], p[0]));
    const u = n.map((v) => v / (tamanho(n) || 1));
    t.forEach((v, k) => { const w = anguloDoCanto(p[(k + 2) % 3], p[k], p[(k + 1) % 3]) * fatorDaFaceLisa(p); if (!de.has(v)) de.set(v, []); de.get(v).push({ u, n: u.map((c) => c * w) }); });
    if (etiquetas[i].campo === C.carro && !etiquetas[i].recuo && etiquetas[i].material === 'lataria') chapa.push({ t, p, u, liso: etiquetas[i].liso });
  });
  /* a normal que se vê no primeiro ponto da chapa a partir de `o`, na direção `d` */
  const vista = (o, d) => {
    let perto = [Infinity];
    for (const f of chapa) {
      const [a, b, c] = f.p;
      const [e1, e2, s] = [sub(b, a), sub(c, a), sub(o, a)];
      const [h, q] = [vezes(d, e2), vezes(s, e1)];
      const det = e1[0] * h[0] + e1[1] * h[1] + e1[2] * h[2];
      if (Math.abs(det) < 1e-9) continue;
      const [u, v, x] = [s[0] * h[0] + s[1] * h[1] + s[2] * h[2], d[0] * q[0] + d[1] * q[1] + d[2] * q[2], e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]].map((w) => w / det);
      if (u >= 0 && v >= 0 && u + v <= 1 && x < perto[0]) perto = [x, f, [1 - u - v, u, v]];
    }
    const [, f, pesos] = perto;
    if (!f) return null;
    const soma = f.t.reduce((r, v, k) => { const n = normalLisaDoCanto(f.u, f.liso, de.get(v)) ?? f.u; return r.map((w, c) => w + n[c] * pesos[k]); }, [0, 0, 0]);
    return soma.map((w) => w / tamanho(soma));
  };
  const volta = (angulos) => { let [alto, pior] = [-Infinity, 0]; for (const g of angulos) { alto = Math.max(alto, g); pior = Math.max(pior, alto - g); } return pior; };
  const ate = (a, b, passo) => Array.from({ length: Math.max(1, Math.floor((b - a) / passo) + 1) }, (_, i) => a + i * passo);
  const emPe = (o, d) => volta(ate(yDe, ateOAlto, 10).map((y) => vista([o[0], y, o[1]], [d[0], 0, d[1]])).filter(Boolean).map((n) => Math.asin(n[1]) * GRAU));
  const saida = {};
  for (const x of [0.02, 0.2, 0.4, 0.55, 0.65, 0.75]) saida[`tampa em pé, a ${Math.round(x * M)} mm do meio`] = emPe([x * M, A.zTras - 300], [0, 1]);
  for (let g = 20; g <= 80; g += 10) { const [c, s] = [Math.cos(g / GRAU), Math.sin(g / GRAU)]; saida[`quina, a ${90 - g} graus de trás`] = emPe([M - 260 + 700 * c, A.zTras + 300 - 700 * s], [-c, s]); }
  for (const y of ate(yDe, ateACintura, 40)) saida[`tampa de través, a ${Math.round(y)} mm do chão`] = volta(ate(0.02 * M, M - 60, 10).map((x) => vista([x, y, A.zTras - 300], [0, 0, 1])).filter(Boolean).map((n) => Math.atan2(n[0], -n[2]) * GRAU));
  /* a parede de trás da cabine da picape, entre a curva com que ela sai da borda da caçamba e a borracha do vidro, até a quina */
  if (cacamba) for (const y of [0.55, 0.75]) { const alto = cacamba.borda + y * (A.yBaseTampa - cacamba.borda); saida[`parede da cabine, a ${Math.round(alto)} mm do chão`] = volta(ate(0.02 * M, 0.7 * M, 10).map((x) => vista([x, alto, A.zTras - 300], [0, 0, 1])).filter(Boolean).map((n) => Math.atan2(n[0], -n[2]) * GRAU)); }
  return saida;
}

/** O quanto o lado do vidro de trás dobra, em graus, entre dois trechos vizinhos de 80 mm de altura, fora dos cantos. */
export function dobraDoLadoDoVidro(vidro) {
  const [ys, zs] = [1, 2].map((k) => vidro.vertices.map((p) => p[k]));
  const [y0, y1] = [Math.min(...ys) + 55, Math.max(...ys) - 75];
  const n = Math.max(3, Math.round((y1 - y0) / 80));
  const borda = Array.from({ length: n + 1 }, (_, i) => { const y = y0 + ((y1 - y0) * i) / n; return [Math.max(...linhaDaMalha(vidro, { eixo: 1, valor: y, ao: 2, fora: 0, de: Math.min(...zs), ate: Math.max(...zs), passo: 1 }).map(([, x]) => x)), y]; });
  const g = borda.slice(1).map(([x, y], i) => Math.atan2(borda[i][0] - x, y - borda[i][1]) * GRAU);
  return Math.max(...g.slice(1).map((v, i) => Math.abs(v - g[i])));
}

/** Mede o carro de `carroRealistaDe` e devolve `{ medidas, defeitos }`; `defeitos` é a lista do que passa de `LIMITES`, em texto. */
export const conferirRealista = (carro) => naOficina(() => conferir(carro));
function conferir(carro) {
  /* as portas se medem fechadas; o curso delas é de `conferencia-das-portas.js` */
  const { esqueleto: E, campo: C, chapa, voltasDasLentes } = carro;
  const corpos = carro.fechados ?? carro.corpos;
  const { A } = E;
  const defeitos = [];
  const medidas = {};
  const exigir = (nome, valor, certo, texto) => { medidas[nome] = valor; if (!certo) defeitos.push(texto); };
  const f2 = (v) => v.toFixed(2);

  const soma = corpos.map((c) => [c.nome, abertas(c)]).filter(([, n]) => n);
  exigir('abertas', soma.reduce((s, [, n]) => s + n, 0), !soma.length, `aberta: ${soma.map(([nome, n]) => `${nome} com ${n} arestas sem par`).join('; ')}`);

  const { viradas, dobra, longe } = daChapa(corpos, C.carro);
  exigir('viradas', viradas, !viradas, `virada: ${viradas} faces de chapa olham para dentro`);
  exigir('dobra', dobra, dobra <= LIMITES.dobra, `dobrada: uma face da lataria foge ${f2(dobra)} graus da normal da chapa`);
  exigir('longe', longe, longe <= LIMITES.longe, `longe: a lataria se afasta ${f2(longe)} mm da chapa`);
  medidas.ondas = Object.fromEntries(Object.entries(linhasConvexas(E, C)).map(([nome, l]) => [nome, afundamento(linhaDaMalha(chapa, l))]));
  for (const [nome, v] of Object.entries(medidas.ondas)) if (v > LIMITES.onda) defeitos.push(`ondulada: ${nome} afunda ${f2(v)} mm`);
  medidas.trocas = trocasDasPortas(carro);
  for (const [nome, v] of Object.entries(medidas.trocas)) if (v > LIMITES.trocas) defeitos.push(`dobrada: ${nome} muda de sentido ${v} vez(es)`);

  medidas.macanetas = macanetasALinha({ corpos, linhasDasPortas: carro.linhasDasPortas });
  for (const [nome, v] of Object.entries(medidas.macanetas)) if (v < LIMITES.macaneta) defeitos.push(`maçaneta: ${nome} fica a ${f2(v)} mm da linha da porta, e precisa de ${LIMITES.macaneta}`);
  medidas.vidros = Object.fromEntries([['paraBrisa', 1], ['vidroTraseiro', -1]].map(([nome, q]) => [nome, viradaDoVidro(corpos.find((c) => c.nome === nome), q)]));
  for (const [nome, v] of Object.entries(medidas.vidros)) if (v > LIMITES.vidro) defeitos.push(`vidro: ${nome} vira ${f2(v)} graus do pé ao alto`);

  if (C.semTampa) { const v = vincoAtras(E, C.carro); exigir('vinco', v, v <= LIMITES.vinco, `vinco: a chapa embaixo do vidro de trás vira ${f2(v)} graus em 4 mm`); const q = vincoNaQuina(E, C.carro); exigir('vincoDaQuina', q, q <= LIMITES.vincoDaQuina, `vinco: a quina de trás vira ${f2(q)} graus em 5 mm, acima da lanterna`);
    /* o hatch tem a tampa em duas faces e a pessoa o aceitou assim: nele as medidas saem, e só a traseira de uma face reprova */
    const reprova = traseiraDeUmaFace(E);
    medidas.amassado = ondulacaoAtras(carro);
    for (const [nome, g] of Object.entries(medidas.amassado)) if (reprova && g > LIMITES.amassado) defeitos.push(`amassada: ${nome}, a chapa volta ${f2(g)} graus`);
    const l = dobraDoLadoDoVidro(corpos.find((c) => c.nome === 'vidroTraseiro'));
    exigir('ladoDoVidro', l, !reprova || l <= LIMITES.ladoDoVidro, `amassada: o lado do vidro de trás dobra ${f2(l)} graus`);
  }

  /* a tampa da picape é uma face só, do para-choque à borda, e a onda nela se vê como amassado */
  if (E.cacamba) { medidas.amassado = ondulacaoAtras(carro); for (const [nome, g] of Object.entries(medidas.amassado)) if (g > LIMITES.amassado) defeitos.push(`amassada: ${nome}, a chapa volta ${f2(g)} graus`); }

  medidas.foraDaChapa = 0;
  for (const c of corpos.filter((q) => !PASSAM_DA_CHAPA.includes(q.parte))) {
    const alem = c.vertices.reduce((m, p) => Math.max(m, ateOCampo(C.carro, p)), -Infinity);
    if (c.parte !== 'molduras' && c.parte !== 'placas') medidas.foraDaChapa = Math.max(medidas.foraDaChapa, alem);
    if (alem > ({ molduras: LIMITES.moldura, placas: LIMITES.placa }[c.parte] ?? LIMITES.foraDaChapa)) defeitos.push(`fora da chapa: ${c.nome} passa ${f2(alem)} mm dela`);
  }
  for (const c of corpos.filter((q) => q.parte === 'barras')) {
    const [x, z] = [0, 2].map((k) => Math.max(...c.vertices.map((p) => p[k])));
    const y = c.vertices.reduce((s, p) => s + p[1], 0) / c.vertices.length;
    const dente = z - noCaminho(C.corpo, [x, y, C.limites.z[1]], [x, y, 0], 0, 800)[2];
    if (dente > 0.5) defeitos.push(`fora da chapa: ${c.nome} aparece ${f2(dente)} mm na silhueta de lado`);
  }

  if (soma.length) return { medidas, defeitos };
  const pecas = corpos.map((c) => ({ parte: c.parte, nome: c.nome, s: solido(c, { material: c.parte }), corpos: [c] }));
  const { soltas, cruzadas } = contatos(pecas);
  for (const c of pecas.filter((p) => ['farois', 'lanternas', 'lentes'].includes(p.parte) && p.nome.endsWith('Esq') && !p.nome.startsWith('caixa'))) {
    const dona = pecas.find((p) => p.nome === `caixaDo${/(Farol|Lanterna)Esq$/.exec(c.nome)[0]}`);
    for (const q of c.s.pedacos()) if (q.volume() > LIMITES.ruido && q.m.minGap(dona.s.m, LIMITES.encosto * 2) > LIMITES.encosto) soltas.push(`um pedaço de ${c.nome}`);
  }
  exigir('soltas', soltas.length, !soltas.length, `solta: ${soltas.join(', ')}`);
  exigir('cruzadas', cruzadas.length, !cruzadas.length, `cruzada: ${cruzadas.join('; ')}`);

  const com = (nome) => pecas.find((p) => p.nome === nome)?.s;
  const pe = com('peDoRetrovisorEsq');
  if (pe) {
    const [aLataria, aoTriangulo] = [Math.min(...pecas.filter((p) => DA_LATARIA.includes(p.parte)).map((p) => pe.m.minGap(p.s.m, 60))), pe.m.minGap(com('trianguloEsq').m, 60)];
    exigir('peALataria', aLataria, aLataria >= LIMITES.pe, `retrovisor: o pé fica a ${f2(aLataria)} mm da lataria, e precisa de ${LIMITES.pe}`);
    exigir('peAoTriangulo', aoTriangulo, aoTriangulo <= LIMITES.encosto, `retrovisor: o pé fica a ${f2(aoTriangulo)} mm do triângulo que o segura`);
  }
  const daLente = Math.min(...pecas.filter((p) => p.parte === 'lentes').map((p) => p.s.m.minGap(com('carroceria').m, 5)));
  exigir('lenteALataria', daLente, daLente >= LIMITES.lente, `fresta da lente: ela chega a ${f2(daLente)} mm da lataria`);
  const frestas = largurasDaFresta(pecas, C.corpo, voltasDasLentes);
  medidas.fresta = [Math.min(...frestas), Math.max(...frestas)];
  if (medidas.fresta.some((v) => Math.abs(v - FRESTA_DA_LENTE) > LIMITES.fresta)) defeitos.push(`fresta da lente: vai de ${medidas.fresta.map(f2).join(' a ')} mm, e o pedido é ${FRESTA_DA_LENTE}`);

  const semRetrovisor = corpos.filter((c) => !['retrovisores', 'pesDosRetrovisores', 'espelhos'].includes(c.parte));
  const pedidas = { largura: 2 * A.meiaLargura, altura: A.altura, comprimento: A.zFrente - A.zTras };
  medidas.medidas = Object.fromEntries(Object.keys(pedidas).map((nome, k) => { let [a, b] = [Infinity, -Infinity]; for (const c of semRetrovisor) for (const p of c.vertices) { if (p[k] < a) a = p[k]; if (p[k] > b) b = p[k]; } return [nome, b - a]; }));
  for (const [nome, v] of Object.entries(medidas.medidas)) if (Math.abs(v - pedidas[nome]) > LIMITES.medida) defeitos.push(`medida: ${nome} de ${f2(v)} mm, e o pedido é ${f2(pedidas[nome])}`);
  return { medidas, defeitos };
}
