/* medidas.js — o que a pele faz quando os ossos giram: volume e seção de cada junta contra o repouso, triângulo que vira ou some, malha que se atravessa longe da junta
   e até que profundidade, e quanto muda com outro teto de ossos por vértice. `conferirPele` recusa a malha que não serve para pele, e `limites.js` diz os pisos.
   Nada aqui diz que a forma está boa.

   A malha é `{ vertices, faces, pesos, aneis }` em milímetro, como `tubos.js` a dá, e serve qualquer esqueleto. A postura é a de `modulos/movimento/`. O osso auxiliar
   conta como o osso de que ele é parte. */
import { comMusculos, donoDe, ehAcessorio, posturaComMusculos } from './musculos.js';
import { comAuxiliares, giroDoAuxiliar } from '../../nucleo/animacao.js';
import { cinematicaDireta, giroDosEixos, lerClipe, posturaDeRepouso, prepararEsqueleto } from '../../../modulos/movimento/src/cinematica.js';
import { cruz, distancia, escalar, girar, menos, soma, tamanho, unitario, vezes } from '../../../modulos/movimento/src/vetor.js';

const centroDe = (V, vs) => vezes(vs.map((v) => V[v]).reduce(soma, [0, 0, 0]), 1 / vs.length);
export const normalDe = (V, [a, b, c]) => cruz(menos(V[b], V[a]), menos(V[c], V[a]));
/* a área da volta, pela soma dos produtos: vale para a volta que não é plana */
const areaDaVolta = (V, vs) => { const c = centroDe(V, vs); return tamanho(vs.map((v, i) => cruz(menos(V[v], c), menos(V[vs[(i + 1) % vs.length]], c))).reduce(soma, [0, 0, 0])) / 2; };
const triplo = (a, b, c) => escalar(a, cruz(b, c)) / 6;

/** Recusa a malha que não serve para pele: número que não é finito, peso em osso que o esqueleto não tem, sem peso ou com soma diferente de 1, malha aberta, do avesso ou que se atravessa em repouso. Com `encaixes`, os pedaços fechados podem entrar uns nos outros, como no corpo de partes rígidas. */
export function conferirPele({ vertices, faces, pesos }, esqueleto, { encaixes = false } = {}) {
  const nao = (m) => { throw new Error(`corpo: ${m}`); }; const ossos = new Set(esqueleto.ossos.map((o) => o.nome));
  const torto = vertices.findIndex((p) => p.length !== 3 || !p.every(Number.isFinite)); if (torto >= 0) nao(`o vértice ${torto} está em ${vertices[torto].join(' ')}, que não são três números; confira as medidas da seção de que ele sai`);
  const sem = vertices.map((_, v) => v).filter((v) => !pesos[v]?.size); if (sem.length) nao(`${sem.length} de ${vertices.length} vértices sem peso (o primeiro é o ${sem[0]}); eles ficariam parados enquanto o resto anda`);
  pesos.forEach((m, v) => {
    for (const [n, w] of m) { if (!ossos.has(n)) nao(`o vértice ${v} pesa no osso '${n}', que o esqueleto não tem`); if (!Number.isFinite(w) || w <= 0) nao(`o vértice ${v} tem peso ${w} no osso '${n}'; o peso é um número maior que zero`); }
    const total = [...m.values()].reduce((a, b) => a + b, 0); if (Math.abs(total - 1) > 1e-6) nao(`os pesos do vértice ${v} somam ${total}, e precisam somar 1`);
  });
  const total = vertices.length, arestas = new Set(); for (const [a, b, c] of faces) arestas.add(a * total + b).add(b * total + c).add(c * total + a); const soltas = []; for (const x of arestas) { const b = x % total, a = (x - b) / total; if (!arestas.has(b * total + a)) soltas.push(`${a}>${b}`); }
  if (soltas.length || arestas.size !== 3 * faces.length) nao(`a malha está aberta ou tem aresta com mais de duas faces (${soltas.length} arestas sem par${soltas.length ? `, a primeira ${soltas[0]}` : ''})`);
  const pedacos = pedacosDe(faces);
  for (const pedaco of pedacos) { const v = pedaco.reduce((s, f) => s + triplo(...f.map((k) => menos(vertices[k], vertices[pedaco[0][0]]))), 0); if (!(v > 0)) nao(`o pedaço fechado da face ${faces.indexOf(pedaco[0])} tem volume ${v.toFixed(0)} mm³: as faces estão viradas para dentro`); }
  const cruzadas = encaixes ? pedacos.flatMap((l) => facesCruzadas(vertices, l)) : facesCruzadas(vertices, faces); if (cruzadas.length) nao(`${cruzadas.length} pares de faces se atravessam em repouso (o primeiro, ${cruzadas[0].join(' e ')})`);
}
/* as faces de cada pedaço ligado da malha */
function pedacosDe(faces) {
  const pai = new Map(); const raiz = (x) => { let q = x; while (pai.get(q) !== q) { pai.set(q, pai.get(pai.get(q))); q = pai.get(q); } return q; };
  for (const f of faces) { for (const v of f) if (!pai.has(v)) pai.set(v, v); pai.set(raiz(f[0]), raiz(f[1])); pai.set(raiz(f[1]), raiz(f[2])); }
  const l = new Map(); for (const f of faces) { const q = raiz(f[0]); if (!l.has(q)) l.set(q, []); l.get(q).push(f); } return [...l.values()];
}

/* A MANGA. A junta do ombro pode guardar volume e a manga, logo abaixo dele, achatar quando o braço sobe. A medida corta a pele de través do braço, a cada 15 mm de 15 a
   90 mm do pivô, e compara a menor largura do contorno (o fecho dos pontos do corte) com a do repouso no mesmo lugar. Entram as faces que o braço pesa. */
export const CORTES_DA_MANGA = Object.freeze([15, 30, 45, 60, 75, 90]);
const PESO_DA_MANGA = 0.15, RAIO_DO_CORTE = 110;
function eixoDoBraco(prep, postura, lado) {
  const { posicoes } = cinematicaDireta(prep, postura); const a = vezes(posicoes[prep.indice.get(`braco.${lado}`)], 1000); return [a, unitario(menos(vezes(posicoes[prep.indice.get(`antebraco.${lado}`)], 1000), a))];
}
export function fechoConvexo(P) {
  P.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const meia = (l) => { const h = []; for (const p of l) { while (h.length > 1) { const o = h.at(-2), a = h.at(-1); if ((a[0] - o[0]) * (p[1] - o[1]) - (a[1] - o[1]) * (p[0] - o[0]) > 0) break; h.pop(); } h.push(p); } h.pop(); return h; };
  return [...meia(P), ...meia([...P].reverse())];
}
export const menorLargura = (H) => Math.min(...H.map((a, i) => { const b = H[(i + 1) % H.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return Math.max(...H.map((p) => Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / L)); }));
function corteDoBraco(V, faces, [origem, eixo], d) {
  const c = soma(origem, vezes(eixo, d)); const u = unitario(cruz(eixo, Math.abs(eixo[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), v = cruz(eixo, u); const P = [];
  for (const f of faces) for (let i = 0; i < 3; i += 1) {
    const a = V[f[i]], b = V[f[(i + 1) % 3]], x = escalar(menos(a, c), eixo), y = escalar(menos(b, c), eixo); if ((x < 0) === (y < 0)) continue;
    const q = menos(soma(a, vezes(menos(b, a), x / (x - y))), c); if (tamanho(q) < RAIO_DO_CORTE) P.push([escalar(q, u), escalar(q, v)]);
  }
  return P.length > 2 ? menorLargura(fechoConvexo(P)) : null;
}
/** O que se calcula uma vez por malha: as faces de cada braço e a largura de cada corte em repouso. */
export function mangaDaMalha(malha, prep) {
  const repouso = posturaDosGiros(prep, {});
  return Object.fromEntries(['E', 'D'].map((lado) => {
    const doBraco = new Set([`braco.${lado}`, `meio-braco.${lado}`, `antebraco.${lado}`]); const peso = (v) => [...malha.pesos[v]].reduce((s, [n, w]) => s + (doBraco.has(n) ? w : 0), 0);
    const faces = malha.faces.filter((f) => f.reduce((s, v) => s + peso(v), 0) / 3 > PESO_DA_MANGA); const eixo = eixoDoBraco(prep, repouso, lado);
    return [lado, { faces, repouso: CORTES_DA_MANGA.map((d) => corteDoBraco(malha.vertices, faces, eixo, d)) }];
  }));
}
/** A menor largura de cada braço na postura, sobre a de repouso no mesmo corte; `vertices` é a malha já deformada nela. */
export function larguraDaManga(manga, prep, postura, vertices) {
  return Object.fromEntries(Object.entries(manga).map(([lado, { faces, repouso }]) => {
    const eixo = eixoDoBraco(prep, postura, lado);
    return [lado, Math.min(...CORTES_DA_MANGA.map((d, i) => { const l = repouso[i] && corteDoBraco(vertices, faces, eixo, d); return l ? l / repouso[i] : Infinity; }))];
  }));
}

/** A postura de graus nos eixos nomeados de cada osso: `{ 'coxa.E': { flexao: -90 } }`. */
export function posturaDosGiros(prep, giros) {
  const p = posturaDeRepouso(prep); const nomes = Object.keys(giros).filter((n) => !prep.indice.has(n)); if (nomes.length) throw new Error(`corpo: o esqueleto não tem o osso '${nomes[0]}'`);
  const g = prep.nomes.map((n, i) => (giros[n] ? giroDosEixos(prep.esqueleto.ossos[i], giros[n]) : p.giros[i]));
  return posturaComMusculos(prep, { ...p, giros: prep.esqueleto.ossos.map((o, i) => { if (!o.auxiliar) return g[i]; const q = g[prep.indice.get(o.auxiliar.de)]; return giroDoAuxiliar(o.auxiliar, q[3] < 0 ? q.map((x) => -x) : q); }) });
}
/** O leitor do clipe neste corpo, com a trilha dos ossos auxiliares, que é a que sai no `.glb`. */
export const lerClipeDoCorpo = (prep, clipe) => lerClipe(prep, comMusculos(comAuxiliares(clipe, prep.esqueleto), prep.esqueleto));

/** Os vértices na postura, pela mistura linear que o glTF manda. */
export function deformar({ vertices, pesos }, prep, postura) {
  const { posicoes, orientacoes } = cinematicaDireta(prep, postura); const pivos = prep.esqueleto.ossos.map((o) => vezes(o.pivo, 1000)); const lugares = posicoes.map((p) => vezes(p, 1000));
  /* a mesma conta de `girar`, escrita por extenso: são alguns milhares de vértices por quadro */
  return vertices.map((p, v) => {
    let [sx, sy, sz] = [0, 0, 0];
    for (const [n, w] of pesos[v]) {
      const i = prep.indice.get(n), q = orientacoes[i], o = pivos[i], l = lugares[i]; const x = p[0] - o[0], y = p[1] - o[1], z = p[2] - o[2];
      const tx = (q[1] * z - q[2] * y) * 2, ty = (q[2] * x - q[0] * z) * 2, tz = (q[0] * y - q[1] * x) * 2;
      sx += (l[0] + (x + tx * q[3] + (q[1] * tz - q[2] * ty))) * w; sy += (l[1] + (y + ty * q[3] + (q[2] * tx - q[0] * tz))) * w; sz += (l[2] + (z + tz * q[3] + (q[0] * ty - q[1] * tx))) * w;
    }
    return [sx, sy, sz];
  });
}

/* as beiras de um pedaço da malha, cada uma uma lista de arestas; não dependem de onde os vértices estão */
function beirasDe(faces) {
  const beira = new Map(); for (const f of faces) f.forEach((a, i) => { const b = f[(i + 1) % 3]; if (!beira.delete(`${b}>${a}`)) beira.set(`${a}>${b}`, [a, b]); });
  const grupo = new Map(); const raiz = (x) => { let r = x; while (grupo.get(r) !== r) r = grupo.get(r); return r; };
  for (const [a, b] of beira.values()) { for (const x of [a, b]) if (!grupo.has(x)) grupo.set(x, x); grupo.set(raiz(a), raiz(b)); }
  const voltas = new Map(); for (const [a, b] of beira.values()) { const r = raiz(a); if (!voltas.has(r)) voltas.set(r, []); voltas.get(r).push([a, b]); }
  return [...voltas.values()];
}
/* as tampas: cada beira fechada por um leque no centro dela */
const tampasDe = (V, faces, beiras = beirasDe(faces)) => beiras.flatMap((l) => { const c = centroDe(V, l.map(([a]) => a)); return l.map(([a, b]) => [V[b], V[a], c]); });
function volumeDoPedaco(V, faces, beiras) {
  const c0 = centroDe(V, faces[0]); return [...faces.map((f) => f.map((v) => V[v])), ...tampasDe(V, faces, beiras)].reduce((s, f) => s + triplo(...f.map((p) => menos(p, c0))), 0);
}

/** O osso de que cada um é parte: o próprio, ou o do auxiliar. */
export const donoDosOssos = (esqueleto) => new Map(esqueleto.ossos.map((o) => [o.nome, donoDe(o)]));
/** O osso que mais pesa em cada ponto, com o peso do auxiliar somado ao do osso de que é parte; no empate, o primeiro nome em ordem alfabética. */
export function donosDosPontos({ pesos }, esqueleto) {
  const dono = donoDosOssos(esqueleto);
  return pesos.map((w) => { const s = new Map(); for (const [n, x] of w) s.set(dono.get(n), (s.get(dono.get(n)) ?? 0) + x); return [...s].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0][0]; });
}
/* A cintura do trecho entre dois anéis vizinhos: a área da volta no meio dele, com os pontos nas retas de um anel ao outro. O anel de um osso só nunca muda de seção, e a
   torção estrangula entre os anéis. A dobra de β graus também fecha o meio, por cos(β/2), em qualquer trecho reto, e o volume já a mostra: ela sai da conta. */
const normalDaVolta = (V, vs) => { const c = centroDe(V, vs); return unitario(vs.map((v, i) => cruz(menos(V[v], c), menos(V[vs[(i + 1) % vs.length]], c))).reduce(soma, [0, 0, 0])); };
const areaDoMeio = (V, a, b) => { const P = a.map((v, i) => vezes(soma(V[v], V[b[i]]), 0.5)); return areaDaVolta(P, P.map((_, i) => i)); };
const anguloDosAneis = (V, a, b) => Math.acos(Math.min(1, Math.max(-1, escalar(normalDaVolta(V, a), normalDaVolta(V, b)))));
const cinturaDe = (V, x) => areaDoMeio(V, x.de, x.ate) / x.area / Math.max(0.05, Math.cos(Math.abs(anguloDosAneis(V, x.de, x.ate) - x.angulo) / 2));

/**
 * As juntas da malha: por osso com pai, o raio do anel mais próximo do pivô, as faces a menos de 1,8 raio dele com o volume no repouso, os anéis a essa distância
 * e os trechos que tocam um deles.
 */
export function juntasDaMalha(malha, esqueleto) {
  const { vertices: V, faces, aneis } = malha; const dono = donoDosOssos(esqueleto); const pesa = malha.pesos.map((w) => new Set([...w.keys()].map((n) => dono.get(n))));
  return esqueleto.ossos.filter((o) => o.pai !== null && !ehAcessorio(o)).flatMap((o) => {
    const p = vezes(o.pivo, 1000); const usa = (v) => pesa[v].has(o.nome);
    const perto = aneis.map((a, i) => ({ a, i, d: distancia(centroDe(V, a.vs), p) })).filter(({ a }) => a.vs.some(usa)).sort((x, y) => x.d - y.d); if (!perto.length) return [];
    const c = centroDe(V, perto[0].a.vs); const raio = perto[0].a.vs.reduce((s, v) => s + distancia(V[v], c), 0) / perto[0].a.vs.length; const alcance = 1.8 * raio;
    const dentro = faces.map((f, i) => i).filter((i) => distancia(centroDe(V, faces[i]), p) < alcance); if (!dentro.length) return [];
    const daJunta = new Set(perto.filter((x) => x.d < alcance).map((x) => x.i)); const secoes = [...daJunta].map((i) => ({ vs: aneis[i].vs, area: areaDaVolta(V, aneis[i].vs) })); const trechos = [];
    aneis.forEach((a, i) => { const b = aneis[i + 1]; if (b && b.tubo === a.tubo && b.vs.length === a.vs.length && (daJunta.has(i) || daJunta.has(i + 1))) trechos.push({ de: a.vs, ate: b.vs, area: areaDoMeio(V, a.vs, b.vs), angulo: anguloDosAneis(V, a.vs, b.vs) }); });
    const pedaco = dentro.map((i) => faces[i]), beiras = beirasDe(pedaco); return [{ osso: o.nome, pivo: p, raio, alcance, pedaco, beiras, volume: volumeDoPedaco(V, pedaco, beiras), secoes, trechos }];
  });
}

/* a aresta de uma face que passa pelo miolo da outra */
export function fura(V, f, t) {
  return [0, 1, 2].some((i) => {
    const o = V[f[i]], d = menos(V[f[(i + 1) % 3]], o), a = V[t[0]], e1 = menos(V[t[1]], a), e2 = menos(V[t[2]], a), h = cruz(d, e2), det = escalar(e1, h); if (Math.abs(det) < 1e-9) return false;
    const s = menos(o, a), u = escalar(s, h) / det, q = cruz(s, e1), v = escalar(d, q) / det, r = escalar(e2, q) / det, m = 1e-4; return u > m && v > m && u + v < 1 - m && r > m && r < 1 - m;
  });
}
/** Os pares de faces que se atravessam, sem vértice em comum. Varre no eixo em que a malha é mais comprida, para não comparar cada face com todas. */
export function facesCruzadas(V, faces) {
  const N = faces.length, min = [0, 1, 2].map(() => new Float64Array(N)), max = [0, 1, 2].map(() => new Float64Array(N));
  faces.forEach(([a, b, c], i) => { const [p, q, r] = [V[a], V[b], V[c]]; for (let e = 0; e < 3; e += 1) { min[e][i] = Math.min(p[e], q[e], r[e]); max[e][i] = Math.max(p[e], q[e], r[e]); } });
  const vao = [0, 1, 2].map((e) => { let [a, b] = [Infinity, -Infinity]; for (let i = 0; i < N; i += 1) { a = Math.min(a, min[e][i]); b = Math.max(b, max[e][i]); } return b - a; }); const k = vao.indexOf(Math.max(...vao)), [m, n] = [0, 1, 2].filter((e) => e !== k);
  const ordem = Array.from({ length: N }, (_, i) => i).sort((a, b) => min[k][a] - min[k][b] || a - b); const [de, m0, m1, n0, n1] = [min[k], min[m], max[m], min[n], max[n]].map((l) => Float64Array.from(ordem, (i) => l[i])); const pares = [];
  for (let x = 0; x < N; x += 1) {
    const A = ordem[x], f = faces[A], ate = max[k][A], [a0, a1, b0, b1] = [m0[x], m1[x], n0[x], n1[x]];
    for (let y = x + 1; y < N && de[y] <= ate; y += 1) {
      if (a0 > m1[y] || m0[y] > a1 || b0 > n1[y] || n0[y] > b1) continue;
      const B = ordem[y], g = faces[B]; if (g.includes(f[0]) || g.includes(f[1]) || g.includes(f[2])) continue;
      if (fura(V, f, g) || fura(V, g, f)) pares.push([Math.min(A, B), Math.max(A, B)]);
    }
  }
  return pares.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}

const SOME = 0.05;
/* a aresta menor que isto, em milímetro, dobra de tamanho sem que se veja */
const ARESTA = 6;
/** O maior esticão da pele do pescoço: a aresta que mais cresce entre os pontos presos só ao pescoço e à cabeça, com ao menos um no pescoço, em vezes o tamanho do repouso. O volume e a seção da junta não a mostram. */
export function esticaoDoPescoco({ vertices: V, faces, pesos }, D) {
  const dele = pesos.map((p) => [...p.keys()].every((n) => n === 'pescoco' || n === 'cabeca'));
  let maior = 1; for (const f of faces) f.forEach((a, i) => { const b = f[(i + 1) % f.length]; if (!dele[a] || !dele[b] || (!pesos[a].has('pescoco') && !pesos[b].has('pescoco'))) return; const l = distancia(V[a], V[b]); if (l > ARESTA) maior = Math.max(maior, distancia(D[a], D[b]) / l); });
  return maior;
}
/* A normal de cada face no repouso e o peso de cada osso na face inteira, para girar a normal uma vez por osso. É a mesma em todas as posturas, e fica guardada
   enquanto a malha existir; a malha com outros vértices, faces ou pesos é outra. */
const repousos = new WeakMap();
function repousoDe({ vertices: V, faces, pesos }) {
  const g = repousos.get(faces); if (g && g.V === V && g.pesos === pesos) return g;
  const novo = { V, pesos, normais: faces.map((f) => normalDe(V, f)), donos: faces.map((f) => { const w = new Map(); for (const v of f) for (const [o, x] of pesos[v]) w.set(o, (w.get(o) ?? 0) + x); return [...w]; }) };
  repousos.set(faces, novo); return novo;
}
const menorDe = (l) => (l.length ? Math.min(...l) : null);
/**
 * As medidas de uma postura: `juntas` traz só as que giram mais de 1 grau, com o volume, a menor seção e a menor cintura em fração do repouso (nulas na junta sem anel perto); `virados` e `sumidos` são faces;
 * `longe` são os pares que se atravessam sem estar os dois na vizinhança de uma mesma junta, e `perto`, os da dobra.
 */
export function medirPostura(malha, prep, postura, juntas = juntasDaMalha(malha, prep.esqueleto), { cruzamento = true } = {}) {
  const { vertices: V, faces, pesos } = malha; const D = deformar(malha, prep, postura); const { orientacoes } = cinematicaDireta(prep, postura);
  const virados = [], sumidos = [], giros = new Map(prep.nomes.map((n, i) => [n, orientacoes[i]]));
  const { normais, donos } = repousoDe(malha);
  /* a face de um osso só gira inteira com ele: não vira nem some */
  faces.forEach((f, i) => {
    if (donos[i].length === 1) return; const n = normais[i], d = normalDe(D, f); if (tamanho(d) < SOME * tamanho(n)) { sumidos.push(i); return; }
    let espera = 0; for (const [o, x] of donos[i]) espera += escalar(d, girar(giros.get(o), n)) * x; if (espera < 0) virados.push(i);
  });
  const graus = (n) => { const q = postura.giros[prep.indice.get(n)]; return 2 * Math.atan2(Math.hypot(q[0], q[1], q[2]), Math.abs(q[3])) * 180 / Math.PI; };
  const giram = juntas.filter((j) => graus(j.osso) > 1).map((j) => ({ osso: j.osso, graus: graus(j.osso), volume: volumeDoPedaco(D, j.pedaco, j.beiras) / j.volume, secao: menorDe(j.secoes.map((x) => areaDaVolta(D, x.vs) / x.area)), cintura: menorDe(j.trechos.map((x) => cinturaDe(D, x))) }));
  /* dois tubos de raio r dobrados num ângulo se tocam até r·tan(ângulo/2) da junta: a dobra vai até lá, e o que se atravessa depois disso é outra coisa */
  const cruzadas = cruzamento ? facesCruzadas(D, faces) : [];
  const da = faces.map(() => new Set()); if (cruzadas.length) juntas.forEach((j, k) => { const ate = Math.max(j.alcance, j.raio * (1 + Math.tan(Math.min(150, graus(j.osso)) * Math.PI / 360))); faces.forEach((f, i) => { if (distancia(centroDe(V, f), j.pivo) < ate) da[i].add(k); }); });
  const longe = cruzadas.filter(([a, b]) => ![...da[a]].some((k) => da[b].has(k)));
  return { vertices: D, esticao: esticaoDoPescoco(malha, D), juntas: giram, virados, sumidos, longe, perto: cruzadas.length - longe.length };
}

/* a distância de um ponto a um triângulo */
export function atePlaca(p, [a, b, c]) {
  const n = cruz(menos(b, a), menos(c, a)); const t = tamanho(n); if (t > 1e-9 && [[a, b], [b, c], [c, a]].every(([x, y]) => escalar(cruz(menos(y, x), menos(p, x)), n) >= 0)) return Math.abs(escalar(menos(p, a), n)) / t;
  return Math.min(...[[a, b], [b, c], [c, a]].map(([x, y]) => { const d = menos(y, x); const u = Math.min(1, Math.max(0, escalar(menos(p, x), d) / (escalar(d, d) || 1))); return distancia(p, soma(x, vezes(d, u))); }));
}
/* o ponto está dentro do pedaço quando o ângulo sólido das faces, com as beiras fechadas por leques, dá a volta inteira */
function dentroDe(p, placas) {
  let s = 0; for (const [a, b, c] of placas) { const [x, y, z] = [a, b, c].map((q) => menos(q, p)); const [i, j, k] = [x, y, z].map(tamanho); s += 2 * Math.atan2(escalar(x, cruz(y, z)), i * j * k + escalar(x, y) * k + escalar(y, z) * i + escalar(z, x) * j); }
  return s > 2 * Math.PI;
}
/** O osso que mais pesa em cada face, com o auxiliar contado como o osso de que é parte. */
export function ossosDasFaces({ faces, pesos }, esqueleto) {
  const dono = donoDosOssos(esqueleto); return faces.map((f) => { const w = new Map(); for (const v of f) for (const [n, x] of pesos[v]) w.set(dono.get(n), (w.get(dono.get(n)) ?? 0) + x); return [...w].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0][0]; });
}
/**
 * Os pares de faces que se atravessam, juntados por par de ossos: `{ ossos: [a, b], pares, profundidade }`. A profundidade, em milímetro, é a do vértice de uma parte que
 * mais entrou na outra, até a pele dela; zero quer dizer que só as arestas se cruzam.
 */
export function atravessamentos(D, faces, donos, pares) {
  const l = new Map(); for (const [a, b] of pares) { const ossos = [donos[a], donos[b]].sort(); if (ossos[0] === ossos[1]) continue; const k = ossos.join(' x '); if (!l.has(k)) l.set(k, { ossos, pares: 0 }); l.get(k).pares += 1; }
  return [...l.values()].map((x) => {
    const partes = x.ossos.map((o) => faces.filter((_, i) => donos[i] === o)); const placas = partes.map((fs) => ({ pele: fs.map((f) => f.map((v) => D[v])), tampas: tampasDe(D, fs) }));
    const fundo = [[0, 1], [1, 0]].map(([a, b]) => Math.max(0, ...[...new Set(partes[a].flat())].map((v) => D[v]).filter((p) => dentroDe(p, [...placas[b].pele, ...placas[b].tampas])).map((p) => Math.min(...placas[b].pele.map((q) => atePlaca(p, q))))));
    return { ...x, profundidade: Math.max(...fundo) };
  }).sort((a, b) => b.profundidade - a.profundidade || b.pares - a.pares);
}

/** A maior distância entre os mesmos vértices de duas malhas na mesma postura, que é o que muda com outro teto de ossos por vértice. */
export function diferencaDePeso(a, b, prep, postura) {
  const [A, B] = [a, b].map((m) => deformar(m, prep, postura)); const d = A.map((p, v) => distancia(p, B[v])); const maior = Math.max(...d); return { maior, vertice: d.indexOf(maior), media: d.reduce((s, x) => s + x, 0) / d.length };
}
export { prepararEsqueleto };

/**
 * A área, em mm², do fundo que se vê através da malha e não toca a borda da janela: um furo de um lado a outro, fechado pela própria pele. A malha pode estar fechada e
 * ter um, entre um membro e o tronco que deixaram de se tocar. A vista é ortográfica, de frente virada `rumo` e levantada `cima` (radianos), numa janela quadrada de
 * meio lado `raio` em volta de `centro`, com pontos a cada `passo` milímetros.
 */
export function vaoQueSeVe(V, faces, centro, { raio = 130, passo = 1, rumo = 0, cima = 0 } = {}) {
  const d = [Math.sin(rumo) * Math.cos(cima), Math.sin(cima), Math.cos(rumo) * Math.cos(cima)]; const direita = [Math.cos(rumo), 0, -Math.sin(rumo)]; const alto = cruz(d, direita);
  const n = Math.ceil((2 * raio) / passo); const cheio = new Uint8Array(n * n);
  const P = V.map((p) => [direita, alto].map((e) => (escalar(menos(p, centro), e) + raio) / passo));
  for (const f of faces) {
    const [a, b, c] = f.map((v) => P[v]); const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(area) < 1e-9) continue;
    const [x0, y0] = [0, 1].map((e) => Math.max(0, Math.floor(Math.min(a[e], b[e], c[e])))); const [x1, y1] = [0, 1].map((e) => Math.min(n - 1, Math.ceil(Math.max(a[e], b[e], c[e]))));
    for (let y = y0; y <= y1; y += 1) for (let x = x0; x <= x1; x += 1) {
      const dentro = (p, q) => ((q[0] - p[0]) * (y + 0.5 - p[1]) - (q[1] - p[1]) * (x + 0.5 - p[0])) / area >= -1e-9; if (dentro(a, b) && dentro(b, c) && dentro(c, a)) cheio[y * n + x] = 1;
    }
  }
  const fila = []; const poe = (i) => { if (!cheio[i]) { cheio[i] = 2; fila.push(i); } };
  for (let i = 0; i < n; i += 1) { poe(i); poe((n - 1) * n + i); poe(i * n); poe(i * n + n - 1); }
  while (fila.length) { const i = fila.pop(), x = i % n; if (x) poe(i - 1); if (x < n - 1) poe(i + 1); if (i >= n) poe(i - n); if (i < n * (n - 1)) poe(i + n); }
  return cheio.reduce((s, x) => s + (x === 0 ? 1 : 0), 0) * passo * passo;
}
