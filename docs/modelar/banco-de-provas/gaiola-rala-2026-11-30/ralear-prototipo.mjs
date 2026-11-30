/* ralear-prototipo.mjs — o protótipo da raleação da gaiola nomeada (fora do núcleo, só para medir).
 *
 * A ENTRADA. A gaiola do passo `subdivisao` do núcleo na forma nomeada: `vertices` (nomes), `faces` (listas de nomes), `vincos` (objetos com nome, pontos e
 * nitidez), `cantos` (nomes), e a posição de cada nome em metro. Mais o conjunto dos nomes citados (ponto citado por vinco, canto, porta, vão, luz ou outra
 * operação nunca sai).
 *
 * O QUE FAZ. Termina uma linha da gaiola: tira de uma só vez uma fila de pontos consecutivos (a fila anda por uma coluna, ou por um anel) e funde cada par de
 * faces que a fila separava num polígono só. O ponto de fora em cada ponta da fila (o ponto onde a linha termina) fica com uma aresta a menos e o polígono
 * dali ganha esse ponto como canto alinhado (um pentágono, quando as duas faces eram quadriláteros). Como cada ponto que sai era de valência 4 e as faces ao redor
 * eram quadriláteros, os pontos de dentro da fila não deixam vértice de valência menor que 3, e a ponta fica com valência 3: nenhum vértice termina com duas faces.
 * O ponto de fora só serve de ponta se tinha valência 4 ou mais. A fila só entra se cada ponto dela estiver a até `alfa` x tolerância da reta entre os dois
 * vizinhos que atravessam a fila (o filtro barato), e só fica se a superfície que a gaiola entrega (o refino do passo, um nível, o mesmo que a chapa tem no produto)
 * desvia da original menos que `aceite` x tolerância em posição e `aceite` x graus em normal, medido perto da fila (`medir` abaixo, que não é a conferência independente).
 * A simetria: a fila da esquerda (`_e`) leva a imagem espelhada (`_d`) junto, ou nenhuma das duas.
 *
 * AS RODADAS. Cada rodada acha as filas candidatas na gaiola de agora, escolhe as que ficam a mais de três arestas uma da outra (a influência de uma fila no refino não
 * chega mais longe), aplica todas, mede o desvio de cada uma contra a superfície ORIGINAL (o desvio é cumulativo) e guarda só as que passam. A fila reprovada é partida
 * ao meio na rodada seguinte, até um ponto só. Para quando uma rodada não guarda nenhuma fila e não há fila nova a tentar.
 *
 * Não toca o núcleo. A malha que sai tem polígonos de mais de quatro cantos e de canto alinhado, que a subdivisão do núcleo já aceita. */
import { pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(AQUI, '../../../..');
const imp = (p) => import(pathToFileURL(resolve(REPO, p)).href);
const { subdividirCatmullClark } = await imp('procedural/nucleo/subdivisao.js');
const { gaiolaDoPasso } = await imp('procedural/nucleo/operacoes/subdivisao.js');
const { triangularFace } = await imp('procedural/nucleo/triangulacao-face.js');

const lado = (n) => (n.endsWith('_e') ? 'e' : n.endsWith('_d') ? 'd' : null);
export const espelhoDe = (n) => (n.endsWith('_e') ? `${n.slice(0, -2)}_d` : n.endsWith('_d') ? `${n.slice(0, -2)}_e` : n);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/* ---------- a superfície que a gaiola entrega: o refino do passo, em triângulos ---------- */

/** O refino de um nível da gaiola (índices) em triângulos, em milímetro; `facesDaGaiola[k]` diz de que face da gaiola desce cada triângulo. */
export function superficie(vertices, faces, vincos, cantos) {
  const r = subdividirCatmullClark({ vertices, faces, vincos, cantos, niveis: 1, borda: 'cantos' });
  const P = r.vertices.map((p) => [p[0] * 1000, p[1] * 1000, p[2] * 1000]);
  const tris = [];
  r.faces.forEach((f) => { for (const [a, b, c] of triangularFace(f.map((i) => r.vertices[i]))) tris.push([f[a], f[b], f[c]]); });
  return { P, tris };
}

/* ---------- distância ponto a triângulo, com uma grade ---------- */

function pontoNoTriangulo(p, a, b, c) {
  const ab = sub(b, a), ac = sub(c, a), ap = sub(p, a);
  const d1 = dot(ab, ap), d2 = dot(ac, ap);
  if (d1 <= 0 && d2 <= 0) return a;
  const bp = sub(p, b); const d3 = dot(ab, bp), d4 = dot(ac, bp);
  if (d3 >= 0 && d4 <= d3) return b;
  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3 || 1); return [a[0] + v * ab[0], a[1] + v * ab[1], a[2] + v * ab[2]]; }
  const cp = sub(p, c); const d5 = dot(ab, cp), d6 = dot(ac, cp);
  if (d6 >= 0 && d5 <= d6) return c;
  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6 || 1); return [a[0] + w * ac[0], a[1] + w * ac[1], a[2] + w * ac[2]]; }
  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / ((d4 - d3) + (d5 - d6) || 1); return [b[0] + w * (c[0] - b[0]), b[1] + w * (c[1] - b[1]), b[2] + w * (c[2] - b[2])]; }
  const den = 1 / (va + vb + vc || 1); const v = vb * den, w = vc * den;
  return [a[0] + ab[0] * v + ac[0] * w, a[1] + ab[1] * v + ac[1] * w, a[2] + ab[2] * v + ac[2] * w];
}

export function indiceDe({ P, tris }, celula = 40) {
  const grade = new Map(); const normais = [];
  const chave = (i, j, k) => `${i},${j},${k}`;
  tris.forEach(([a, b, c], t) => {
    const A = P[a], B = P[b], C = P[c]; const n = cruz(sub(B, A), sub(C, A)); const l = Math.hypot(...n) || 1; normais.push([n[0] / l, n[1] / l, n[2] / l]);
    const lo = [0, 1, 2].map((e) => Math.floor(Math.min(A[e], B[e], C[e]) / celula)), hi = [0, 1, 2].map((e) => Math.floor(Math.max(A[e], B[e], C[e]) / celula));
    for (let i = lo[0]; i <= hi[0]; i++) for (let j = lo[1]; j <= hi[1]; j++) for (let k = lo[2]; k <= hi[2]; k++) { const c2 = chave(i, j, k); let l2 = grade.get(c2); if (!l2) grade.set(c2, l2 = []); l2.push(t); }
  });
  /** o triângulo mais perto de `p`: { d, t } */
  const maisPerto = (p, maxD = 1e9) => {
    const c0 = [0, 1, 2].map((e) => Math.floor(p[e] / celula)); let melhor = Infinity, tm = -1;
    for (let r = 0; r < 200; r++) {
      if (tm >= 0 && (r - 1) * celula > melhor) break;
      if (r * celula > maxD + celula) break;
      for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) {
        if (Math.max(Math.abs(i), Math.abs(j), Math.abs(k)) !== r) continue;
        const l = grade.get(chave(c0[0] + i, c0[1] + j, c0[2] + k)); if (!l) continue;
        for (const t of l) { const [a, b, c] = tris[t]; const q = pontoNoTriangulo(p, P[a], P[b], P[c]); const d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (d < melhor) { melhor = d; tm = t; } }
      }
    }
    return { d: melhor, t: tm };
  };
  return { maisPerto, normais };
}

/** Amostras de uma superfície: os vértices (só distância) e os centros dos triângulos (distância e normal). */
function amostras(S, nomalDe) {
  const lista = S.P.map((p) => ({ p, normal: null }));
  S.tris.forEach(([a, b, c], t) => { const A = S.P[a], B = S.P[b], C = S.P[c]; lista.push({ p: [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3, (A[2] + B[2] + C[2]) / 3], normal: nomalDe[t] }); });
  return lista;
}

/** O desvio entre duas superfícies perto de cada região: `regioes[k]` = { nucleo: [pontos mm] }. Devolve, por região, { desvioMm, normalGraus }. */
export function medir(A, B, regioes, { raio = 150 } = {}) {
  const iA = indiceDe(A), iB = indiceDe(B);
  const grade = new Map(); const cel = raio; const key = (p) => p.map((x) => Math.floor(x / cel)).join(',');
  regioes.forEach((r, k) => r.nucleo.forEach((p) => { const c = key(p); let l = grade.get(c); if (!l) grade.set(c, l = []); l.push([k, p]); }));
  const dono = (p) => {
    const c0 = p.map((x) => Math.floor(x / cel)); let melhor = Infinity, k = -1;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let l = -1; l <= 1; l++) for (const [kk, q] of grade.get(`${c0[0] + i},${c0[1] + j},${c0[2] + l}`) ?? []) { const d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (d < melhor) { melhor = d; k = kk; } }
    return melhor <= raio ? k : -1;
  };
  const saida = regioes.map(() => ({ desvioMm: 0, normalGraus: 0, onde: null }));
  const passar = (de, ideDe, para, iPara) => {
    for (const { p, normal } of amostras(de, ideDe.normais)) {
      const k = dono(p); if (k < 0) continue;
      const { d, t } = iPara.maisPerto(p, 5);
      if (d > saida[k].desvioMm) { saida[k].desvioMm = d; saida[k].onde = p.map((x) => +x.toFixed(1)); }
      if (normal && t >= 0) { const c = dot(normal, iPara.normais[t]); if (c > 0) { const g = Math.acos(Math.min(1, c)) * 180 / Math.PI; if (g > saida[k].normalGraus) saida[k].normalGraus = g; } }
    }
  };
  passar(A, iA, B, iB); passar(B, iB, A, iA);
  return saida;
}

/* ---------- a topologia ---------- */

export class Malha {
  constructor(faces, nV) {
    this.nV = nV; this.faces = faces.map((f) => [...f]); this.viva = this.faces.map(() => true);
    this.arestas = new Map(); this.doVertice = Array.from({ length: nV }, () => new Set());
    this.faces.forEach((f, i) => { f.forEach((v, k) => { this.doVertice[v].add(i); const w = f[(k + 1) % f.length]; const c = v < w ? v * nV + w : w * nV + v; let l = this.arestas.get(c); if (!l) this.arestas.set(c, l = []); l.push(i); }); });
  }

  chave(a, b) { return a < b ? a * this.nV + b : b * this.nV + a; }
  facesDaAresta(a, b) { return this.arestas.get(this.chave(a, b)) ?? []; }
  /** Os vizinhos de um vértice (pelas faces). */
  vizinhos(v) { const s = new Set(); for (const i of this.doVertice[v]) { const f = this.faces[i]; const k = f.indexOf(v); s.add(f[(k + 1) % f.length]); s.add(f[(k - 1 + f.length) % f.length]); } return [...s]; }
  /** Os vizinhos de um vértice interior na ordem em volta dele (cada par seguido divide uma face), ou null se o vértice é de borda ou não fecha o ciclo. */
  ciclo(v) {
    const fs = [...this.doVertice[v]]; if (fs.length < 3) return null;
    const par = fs.map((i) => { const f = this.faces[i]; const k = f.indexOf(v); return [f[(k - 1 + f.length) % f.length], f[(k + 1) % f.length]]; });
    const prox = new Map(); for (const [a, b] of par) { if (prox.has(a)) return null; prox.set(a, b); }
    const inicio = par[0][0]; const ciclo = [inicio]; let x = prox.get(inicio);
    while (x !== inicio) { if (x === undefined || ciclo.length > fs.length) return null; ciclo.push(x); x = prox.get(x); }
    return ciclo.length === fs.length ? ciclo : null;
  }

  /** Um vértice interior de valência 4 (as faces em volta podem ter até `maxCantos` cantos): { opostos: [[a, c], [b, d]] }, ou null. */
  regular(v, maxCantos = 6) {
    const c = this.ciclo(v); if (!c || c.length !== 4) return null;
    if ([...this.doVertice[v]].some((i) => this.faces[i].length > maxCantos)) return null;
    if (c.some((n) => this.facesDaAresta(v, n).length !== 2)) return null;
    return { opostos: [[c[0], c[2]], [c[1], c[3]]] };
  }

  interior(v) { const viz = this.vizinhos(v); return viz.length >= 3 && viz.every((n) => this.facesDaAresta(v, n).length === 2); }
  valencia(v) { return this.vizinhos(v).length; }
}

const distanciaAoSegmento = (p, a, b) => { const ab = sub(b, a); const t = Math.max(0, Math.min(1, dot(sub(p, a), ab) / (dot(ab, ab) || 1))); return Math.hypot(...sub(p, [a[0] + t * ab[0], a[1] + t * ab[1], a[2] + t * ab[2]])); };

/** Aplica a remoção de uma fila a `faces` (devolve as faces novas e as que saíram) ou lança. `fila` = { caminho: [Q0, v1..vk, Qk] }. */
function removerFila(malha, caminho) {
  const S = new Set(caminho.slice(1, -1)); const grupos = [];
  for (let m = 0; m + 1 < caminho.length; m++) {
    const fs = malha.facesDaAresta(caminho[m], caminho[m + 1]); if (fs.length !== 2) throw new Error('aresta da fila sem duas faces');
    grupos.push(fs);
  }
  const novas = []; const retiradas = new Set();
  for (const [a, b] of grupos) {
    retiradas.add(a); retiradas.add(b);
    const dirigidas = new Map(); const nome = (f) => malha.faces[f];
    const arestas = [];
    for (const f of [a, b]) { const l = nome(f); l.forEach((v, k) => arestas.push([v, l[(k + 1) % l.length]])); }
    const chaves = new Set(arestas.map(([x, y]) => `${x}>${y}`));
    for (const [x, y] of arestas) if (!chaves.has(`${y}>${x}`)) { if (dirigidas.has(x)) throw new Error('borda do polígono fundido não é um laço simples'); dirigidas.set(x, y); }
    const inicio = dirigidas.keys().next().value; const laco = [inicio];
    for (let v = dirigidas.get(inicio); v !== inicio; v = dirigidas.get(v)) { if (v === undefined || laco.length > 40) throw new Error('borda do polígono fundido não fecha'); laco.push(v); }
    const poligono = laco.filter((v) => !S.has(v));
    if (poligono.length < 3 || poligono.length > 8 || new Set(poligono).size !== poligono.length) throw new Error('polígono fundido degenerado ou de mais de oito cantos');
    novas.push(poligono);
  }
  return { novas, retiradas: [...retiradas] };
}

/* ---------- as filas candidatas ---------- */

/** As filas maximais de pontos removíveis, regulares e planos (a até `alfa` x tolerância da reta entre os dois vizinhos que cruzam a fila), cada uma com os dois
 *  pontos de ponta que ficam. `tamanhoMax` (por ponto) parte a fila onde uma tentativa reprovou. */
export function candidatos({ malha, V, removivel, tolMm, alfa, tamanhoMax }) {
  const alfaMm = (alfa * tolMm) / 1000; const saida = []; const visto = new Set(); const info = new Map();
  const reg = (v) => { if (!info.has(v)) info.set(v, removivel(v) ? malha.regular(v) : null); return info.get(v); };
  const serve = (x, rr, par) => distanciaAoSegmento(V[x], V[rr.opostos[1 - par][0]], V[rr.opostos[1 - par][1]]) <= alfaMm;
  const estender = (ant, atual) => {
    const fila = [];
    for (;;) {
      const rr = reg(atual); if (!rr) return { fila, ponta: atual };
      const par = rr.opostos.findIndex((p) => p.includes(ant)); if (par < 0 || !serve(atual, rr, par) || visto.has(atual * 2 + par)) return { fila, ponta: atual };
      visto.add(atual * 2 + par); fila.push(atual);
      const prox = rr.opostos[par].find((x) => x !== ant); ant = atual; atual = prox;
      if (fila.length > 600) return { fila, ponta: atual };
    }
  };
  for (let v = 0; v < malha.nV; v++) {
    const r = reg(v); if (!r) continue;
    for (let par = 0; par < 2; par++) {
      if (visto.has(v * 2 + par) || !serve(v, r, par)) continue;
      visto.add(v * 2 + par);
      const [a, c] = r.opostos[par];
      const para = estender(v, c); const de = estender(v, a);
      const meio = [...de.fila.reverse(), v, ...para.fila];
      /* parte a fila onde uma tentativa antes reprovou */
      const pedacos = []; let i = 0;
      while (i < meio.length) {
        let j = i; let max = Infinity;
        while (j < meio.length) { const m = Math.min(max, tamanhoMax.get(meio[j]) ?? Infinity); if (j - i + 1 > m) break; max = m; j++; }
        if (j === i) { i++; continue; }
        pedacos.push([i, j]); i = j;
      }
      for (const [i0, j0] of pedacos) {
        const ini = i0 === 0 ? de.ponta : meio[i0 - 1]; const fim = j0 === meio.length ? para.ponta : meio[j0];
        if (ini === fim || ![ini, fim].every((q) => malha.interior(q) && malha.valencia(q) >= 4)) continue;
        saida.push({ caminho: [ini, ...meio.slice(i0, j0), fim] });
      }
    }
  }
  return saida;
}

/** ralear(gaiola, opcoes) -> { gaiola, historico, ... }; ver o comentário do arquivo. `medirFn(A, B, regioes)` devolve o desvio por região. */
export function ralear(gaiola, { tolMm, graus, citados, alfa = 2, aceite = 0.8, maximoDeRodadas = 40, log = () => {}, medirFn = medir, so = null, profundidade = 2, depurar = null, raioDoPior = 0, bloquear = null, superficieFn = null }) {
  const { vertices: nomes, faces: facesNome, vincos, cantos } = gaiola;
  const indice = new Map(nomes.map((n, i) => [n, i]));
  const g0 = gaiolaDoPasso({ vertices: nomes, faces: facesNome, vincos, cantos }, { vec: (n) => gaiola.posicoes.get(n), num: (x) => x });
  if (g0.erro) throw new Error(`gaiola: ${g0.erro.join(': ')}`);
  const base = g0.gaiola; const V = base.vertices; const nV = V.length;
  /* a superfície que se mede: o refino de um nível da gaiola, ou, com `superficieFn(facesNomeadas)`, a que quem chama fabrica (a chapa com espessura: uma lista de superfícies, medidas uma a uma) */
  const fabricar = (fs) => (superficieFn ? superficieFn(fs.map((f) => f.map((i) => nomes[i]))) : [superficie(V, fs, base.vincos, base.cantos)]);
  const original = fabricar(base.faces);
  const mestre = nomes.map((n) => indice.get(espelhoDe(n)));
  const bloqueados = new Set(); if (bloquear) for (const n of bloquear) if (indice.has(n)) bloqueados.add(indice.get(n));
  const noCentro = (v) => lado(nomes[v]) === null && Math.abs(V[v][0]) < 1e-9;
  const removivel = (v) => !bloqueados.has(v) && !citados.has(nomes[v]) && (lado(nomes[v]) !== null || noCentro(v)) && (so === null || so(nomes[v]));
  let faces = base.faces.map((f) => [...f]); const tamanhoMax = new Map(); const historico = [];
  const aplicar = (malhaDe, lista) => {
    const tirar = new Set(); const novas = [];
    for (const caminho of lista) { const r = removerFila(malhaDe, caminho); r.retiradas.forEach((f) => tirar.add(f)); novas.push(...r.novas); }
    return { tirar, novas };
  };
  for (let rodada = 1; rodada <= maximoDeRodadas; rodada++) {
    const malha = new Malha(faces, nV);
    const cands = candidatos({ malha, V, removivel, tolMm, alfa, tamanhoMax }).filter((c) => c.caminho.length > 2);
    const validas = []; const rec = {};
    const nao = (k) => { rec[k] = (rec[k] ?? 0) + 1; };
    for (const c of cands) {
      const meio = c.caminho.slice(1, -1); const temCentro = meio.some(noCentro);
      if (!temCentro && !meio.every((v) => lado(nomes[v]) === 'e')) { nao('lado-d'); continue; }
      const esp = c.caminho.map((v) => mestre[v]);
      if (esp.some((x) => x === undefined)) { nao('sem-espelho'); continue; }
      let aplicarEm;
      if (temCentro) { if (esp.slice().reverse().join() !== c.caminho.join()) { nao('centro-assimetrico'); continue; } aplicarEm = [c.caminho]; } else {
        if (esp.slice(1, -1).some((x, k) => x === meio[k])) { nao('espelho-igual'); continue; }
        if (!esp.slice(1, -1).every((v) => removivel(v) && malha.regular(v))) { nao('espelho-nao-removivel'); continue; }
        aplicarEm = [c.caminho, esp];
      }
      /* as pontas ficam com uma aresta a menos por fila que acaba nelas: precisam de valência 4 mais o número de filas que acabam nelas, menos uma */
      const fins = new Map(); for (const cm of aplicarEm) for (const q of [cm[0], cm.at(-1)]) fins.set(q, (fins.get(q) ?? 0) + 1);
      if ([...fins].some(([q, n]) => !malha.interior(q) || malha.valencia(q) - n < 3)) { nao('ponta-sem-valencia'); continue; }
      const r0 = malha.regular(meio[0]); const cr = r0.opostos.find((p) => !c.caminho.includes(p[0]) && !c.caminho.includes(p[1])) ?? r0.opostos[0];
      try { for (const cm of aplicarEm) removerFila(malha, cm); } catch { nao('poligono'); continue; }
      validas.push({ ...c, espelho: esp, aplicarEm, vao: Math.hypot(...sub(V[cr[0]], V[cr[1]])) });
    }
    validas.sort((a, b) => a.vao - b.vao || b.caminho.length - a.caminho.length || a.caminho[1] - b.caminho[1]);
    const ocupado = new Set(); const escolhidas = [];
    const vizinhanca = (vs, prof) => { let borda = new Set(vs); const todos = new Set(vs); for (let k = 0; k < prof; k++) { const nova = new Set(); for (const v of borda) for (const n of malha.vizinhos(v)) if (!todos.has(n)) { todos.add(n); nova.add(n); } borda = nova; } return todos; };
    for (const c of validas) {
      const dois = c.aplicarEm.flat(); const viz = vizinhanca(dois, profundidade);
      if ([...viz].some((v) => ocupado.has(v))) continue;
      for (const v of viz) ocupado.add(v);
      escolhidas.push({ ...c, nucleo: [...vizinhanca(dois, 1)] });
    }
    if (!escolhidas.length) { log(`rodada ${rodada}: nenhuma fila a tentar (${cands.length} filas achadas, ${validas.length} válidas, ${bloqueados.size} pontos bloqueados)`); break; }
    /* a operação pode recusar a combinação (a chapa com espessura se dobra) e nomeia os pontos: as filas perto deles saem da rodada */
    let ativas = escolhidas; let nova = null; let medidas = null;
    for (let tentativa = 0; tentativa < 10 && ativas.length; tentativa++) {
      const todas = aplicar(malha, ativas.flatMap((c) => c.aplicarEm));
      try { nova = fabricar(faces.filter((_, i) => !todas.tirar.has(i)).concat(todas.novas)); } catch (e) {
        if (!e.nomes) throw e;
        const alvos = e.nomes.map((n) => indice.get(n)).filter((x) => x !== undefined).map((i) => V[i]);
        const perto = (c) => c.aplicarEm.flat().some((v) => alvos.some((a) => Math.hypot(V[v][0] - a[0], V[v][1] - a[1], V[v][2] - a[2]) * 1000 <= 250));
        const ruins = ativas.filter(perto); if (!ruins.length) throw e;
        for (const c of ruins) for (const v of c.aplicarEm.flat()) if (alvos.some((a) => Math.hypot(V[v][0] - a[0], V[v][1] - a[1], V[v][2] - a[2]) * 1000 <= 250)) bloqueados.add(v);
        ativas = ativas.filter((c) => !ruins.includes(c)); nova = null; continue;
      }
      break;
    }
    if (!nova) { log(`rodada ${rodada}: a operação recusou todas as filas`); if (ativas.length === 0 && escolhidas.length) { escolhidas.length = 0; } break; }
    escolhidas.splice(0, escolhidas.length, ...ativas);
    const regioes = escolhidas.map((c) => ({ nucleo: c.nucleo.map((v) => V[v].map((x) => x * 1000)) }));
    const porSuperficie = nova.map((sup, k) => medirFn(original[k], sup, regioes));
    medidas = regioes.map((_, j) => porSuperficie.reduce((m, arr) => ({ desvioMm: Math.max(m.desvioMm, arr[j].desvioMm), normalGraus: Math.max(m.normalGraus, arr[j].normalGraus), onde: arr[j].desvioMm > m.desvioMm ? arr[j].onde : m.onde }), { desvioMm: 0, normalGraus: 0, onde: null }));
    if (depurar) depurar({ escolhidas, medidas, nomes, V, rodada });
    const guardar = []; let porDesvio = 0; let porNormal = 0;
    escolhidas.forEach((c, k) => {
      const m = medidas[k]; const meio = c.caminho.slice(1, -1);
      if (m.desvioMm <= aceite * tolMm && m.normalGraus <= aceite * graus) guardar.push(c);
      else {
        if (m.desvioMm > aceite * tolMm) porDesvio++; else porNormal++;
        /* a fila reprovada fica sem os pontos que estão a até \`raioDoPior\` mm do lugar do pior desvio (e sempre sem o mais perto dele), e volta partida em duas na rodada seguinte */
        const onde = m.onde ? m.onde.map((x) => x / 1000) : null; const todos = [...new Set(c.aplicarEm.flatMap((cm) => cm.slice(1, -1)))];
        if (onde) {
          const d = (v) => Math.hypot(V[v][0] - onde[0], V[v][1] - onde[1], V[v][2] - onde[2]);
          const perto = todos.reduce((a, b) => (d(b) < d(a) ? b : a)); bloqueados.add(perto);
          for (const v of todos) if (d(v) * 1000 <= raioDoPior) bloqueados.add(v);
          if (meio.length <= 2) for (const v of todos) bloqueados.add(v);
        } else for (const v of todos) tamanhoMax.set(v, Math.min(tamanhoMax.get(v) ?? Infinity, Math.floor(meio.length / 2)));
      }
    });
    const m2 = new Malha(faces, nV);
    const f2 = aplicar(m2, guardar.flatMap((c) => c.aplicarEm));
    faces = faces.filter((_, i) => !f2.tirar.has(i)).concat(f2.novas);
    historico.push({ rodada, tentadas: escolhidas.length, guardadas: guardar.length, reprovadasPorDesvio: porDesvio, reprovadasPorNormal: porNormal, pontosTirados: guardar.reduce((s, c) => s + c.aplicarEm.reduce((t, cm) => t + cm.length - 2, 0), 0), facesDaGaiola: faces.length, desvioMaxDasGuardadasMm: +Math.max(0, ...escolhidas.map((c, k) => (guardar.includes(c) ? medidas[k].desvioMm : 0))).toFixed(4) });
    log(`rodada ${rodada}: ${JSON.stringify(rec)} ${cands.length} filas achadas, ${validas.length} válidas, ${escolhidas.length} tentadas, ${guardar.length} guardadas, ${bloqueados.size} bloqueados, gaiola com ${faces.length} faces`);
    if (!guardar.length && escolhidas.every((c) => c.caminho.length <= 3)) break;
  }
  const usados = new Set(faces.flat());
  return {
    gaiola: { vertices: nomes.filter((_, i) => usados.has(i)), faces: faces.map((f) => f.map((i) => nomes[i])), vincos, cantos, posicoes: gaiola.posicoes },
    historico, facesAntes: base.faces.length, facesDepois: faces.length, pontosAntes: new Set(base.faces.flat()).size, pontosDepois: usados.size,
  };
}

/** A valência mínima dos vértices e as arestas de menos de duas faces (a malha regular: nenhum vértice interior de duas faces). */
export function regularidade(gaiola) {
  const idx = new Map(gaiola.vertices.map((n, i) => [n, i])); const m = new Malha(gaiola.faces.map((f) => f.map((n) => idx.get(n))), gaiola.vertices.length);
  let minima = Infinity; let verticesDeDuasFaces = 0; let arestasDeMaisDeDuas = 0; let abertas = 0; let poligonos = 0; let triangulos = 0;
  for (let v = 0; v < gaiola.vertices.length; v++) { if (!m.interior(v)) continue; const n = m.valencia(v); minima = Math.min(minima, n); if (m.doVertice[v].size < 3) verticesDeDuasFaces++; }
  for (const l of m.arestas.values()) { if (l.length > 2) arestasDeMaisDeDuas++; if (l.length === 1) abertas++; }
  for (const f of m.faces) { if (f.length === 3) triangulos++; else if (f.length > 4) poligonos++; }
  return { valenciaMinima: minima, verticesDeDuasFaces, arestasDeMaisDeDuasFaces: arestasDeMaisDeDuas, arestasAbertas: abertas, faces: m.faces.length, triangulos, poligonosDeMaisDeQuatro: poligonos };
}
