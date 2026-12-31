/* realista-enxugar.js — a malha de um corpo do carro realista com menos triângulos e sem as lascas que os cortes deixam. Cada vértice que sai vai para
   um vizinho, e só sai quando a forma e o reflexo não mudam: a superfície anda no máximo `desvio` mm, a normal que se perde fica a até `reflexo`
   graus da que a malha nova interpola ali, e nenhuma face vira. A quina e a divisa entre dois materiais só perdem pontos ao longo delas mesmas.
   Função pura e determinística. */

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const vezes = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const escalar = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const tamanho = (a) => Math.sqrt(escalar(a, a));
const LADO = 2 ** 25;
const aresta = (a, b) => (a < b ? a * LADO + b : b * LADO + a);
const graus = (g) => Math.cos((g * Math.PI) / 180);
/* a quina: duas faces que giram mais que isto uma para a outra */
const QUINA = graus(40);
/* o quanto uma face boa gira, no máximo, quando a vizinha dela é resto de corte e some */
const FIRME = graus(20);
/* a forma da face, a área pelo quadrado do maior lado: 0,43 na de lados iguais */
const forma = (a, b, c) => {
  const ux = b[0] - a[0]; const uy = b[1] - a[1]; const uz = b[2] - a[2]; const wx = c[0] - a[0]; const wy = c[1] - a[1]; const wz = c[2] - a[2];
  const vx = b[0] - c[0]; const vy = b[1] - c[1]; const vz = b[2] - c[2];
  const nx = uy * wz - uz * wy; const ny = uz * wx - ux * wz; const nz = ux * wy - uy * wx;
  return Math.sqrt(nx * nx + ny * ny + nz * nz) / 2 / Math.max(ux * ux + uy * uy + uz * uz, wx * wx + wy * wy + wz * wz, vx * vx + vy * vy + vz * vz, 1e-12);
};
/* abaixo disto a face é lasca, e perde o vértice mesmo que a forma das vizinhas piore um pouco */
const BOA = 0.05;
const LASCA = 0.004;
/* o dobro da área, em mm², abaixo do qual a bancada recusa a face, com folga */
const SEM_AREA = 0.02;
/* a aresta mais curta que isto, em mm, é resto de corte: some mesmo na quina */
const MIUDA = 0.25;

/** A distância de um ponto a um triângulo, e as frações dos três cantos no ponto mais perto. */
export function ateOTriangulo(p, a, b, c) {
  const bx = b[0] - a[0]; const by = b[1] - a[1]; const bz = b[2] - a[2]; const cx = c[0] - a[0]; const cy = c[1] - a[1]; const cz = c[2] - a[2]; const px = p[0] - a[0]; const py = p[1] - a[1]; const pz = p[2] - a[2];
  const nx = by * cz - bz * cy; const ny = bz * cx - bx * cz; const nz = bx * cy - by * cx;
  const n2 = nx * nx + ny * ny + nz * nz;
  if (n2 > 1e-18) {
    const v = ((py * cz - pz * cy) * nx + (pz * cx - px * cz) * ny + (px * cy - py * cx) * nz) / n2;
    const w = ((by * pz - bz * py) * nx + (bz * px - bx * pz) * ny + (bx * py - by * px) * nz) / n2;
    if (v >= 0 && w >= 0 && v + w <= 1) return [Math.abs(px * nx + py * ny + pz * nz) / Math.sqrt(n2), [1 - v - w, v, w]];
  }
  /* fora da face vale a aresta mais perto */
  let perto = Infinity;
  let em = 0;
  let onde = 0;
  for (let i = 0; i < 3; i += 1) {
    const p0 = i === 0 ? a : i === 1 ? b : c;
    const p1 = i === 0 ? b : i === 1 ? c : a;
    const dx = p1[0] - p0[0]; const dy = p1[1] - p0[1]; const dz = p1[2] - p0[2];
    const t = Math.min(1, Math.max(0, ((p[0] - p0[0]) * dx + (p[1] - p0[1]) * dy + (p[2] - p0[2]) * dz) / (dx * dx + dy * dy + dz * dz || 1)));
    const rx = p[0] - (p0[0] + dx * t); const ry = p[1] - (p0[1] + dy * t); const rz = p[2] - (p0[2] + dz * t);
    const r = Math.sqrt(rx * rx + ry * ry + rz * rz);
    if (r < perto) { perto = r; em = t; onde = i; }
  }
  if (perto === Infinity) return [Infinity, null];
  return [perto, onde === 0 ? [1 - em, em, 0] : onde === 1 ? [0, 1 - em, em] : [em, 0, 1 - em]];
}

/** `{ vertices, triangulos, etiquetas }` enxuta. `normalEm(ponto, etiqueta)` dá a normal da superfície de origem num vértice, ou `null` quando ela vem
    das faces. `peloMeio` é o quanto o meio
    de uma aresta nova pode se afastar das faces que saem, em mm. `girarMenos` é `{ em, giro }`: nos vértices em que `em(ponto)` vale, a face gira no máximo `giro` graus. `escondida` é
    `{ eh, reflexo, giro, desvio }`: as superfícies em que `eh(etiqueta)` vale só se veem com a peça vizinha fora do lugar, e nelas os três limites são estes; com `so`, só elas perdem triângulos. */
export function enxugarMalha({ vertices, triangulos, etiquetas: deFora }, { desvio = 0.1, reflexo = 1, giro = 9, normalEm = () => null, voltas = 30, peloMeio = Infinity, girarMenos = null, escondida = null } = {}) {
  const etiquetas = [...deFora];
  const V = vertices.map((p) => [...p]);
  const T = triangulos.map((t) => [...t]);
  const vivo = new Uint8Array(T.length).fill(1);
  const de = V.map(() => []);
  T.forEach((t, i) => { for (const v of t) de[v].push(i); });
  const daFace = (a, b, c) => { const n = vezes(sub(b, a), sub(c, a)); const L = tamanho(n); return L > 1e-12 ? [n[0] / L, n[1] / L, n[2] / L] : null; };
  const normalDe = (t) => daFace(V[t[0]], V[t[1]], V[t[2]]);
  const formaDe = (t) => forma(V[t[0]], V[t[1]], V[t[2]]);
  const area = (t) => tamanho(vezes(sub(V[t[1]], V[t[0]]), sub(V[t[2]], V[t[0]])));
  /* a normal e a forma de cada face como ela está: os vértices não andam até a última conta, e as duas só mudam com a face */
  const normais = T.map(normalDe);
  const formas = Float64Array.from(T, formaDe);
  const mudar = (i, t) => { T[i] = t; normais[i] = normalDe(t); formas[i] = formaDe(t); };

  /* as superfícies: as faces ligadas sem quina nem troca de material no meio */
  const vizinhas = new Map();
  T.forEach((t, i) => { for (let k = 0; k < 3; k += 1) { const c = aresta(t[k], t[(k + 1) % 3]); const l = vizinhas.get(c); if (l) l.push(i); else vizinhas.set(c, [i]); } });
  const pai = T.map((_, i) => i);
  const raiz = (i) => { while (pai[i] !== i) { pai[i] = pai[pai[i]]; i = pai[i]; } return i; };
  const marcadas = new Set();
  for (const [c, [i, j]] of vizinhas) {
    /* a lasca não tem normal que preste: ela segue a vizinha do mesmo material */
    const lasca = [i, j].some((k) => !normais[k] || formas[k] < LASCA);
    if (etiquetas[i] !== etiquetas[j] || (!lasca && escalar(normais[i], normais[j]) < QUINA)) marcadas.add(c); else pai[Math.max(raiz(i), raiz(j))] = Math.min(raiz(i), raiz(j));
  }
  const superficie = T.map((_, i) => raiz(i));
  const quinas = V.map(() => 0);
  for (const c of marcadas) { quinas[Math.floor(c / LADO)] += 1; quinas[c % LADO] += 1; }

  /* a normal de cada vértice em cada superfície que passa por ele: a da origem, ou a média das faces pelo ângulo do canto */
  const guardadas = V.map(() => new Map());
  T.forEach((t, i) => {
    if (!normais[i]) return;
    for (let k = 0; k < 3; k += 1) {
      const [p, a, b] = [V[t[k]], V[t[(k + 1) % 3]], V[t[(k + 2) % 3]]];
      const [u, w] = [sub(a, p), sub(b, p)];
      const g = Math.acos(Math.min(1, Math.max(-1, escalar(u, w) / (tamanho(u) * tamanho(w) || 1))));
      const soma = guardadas[t[k]].get(superficie[i]) ?? [0, 0, 0];
      for (let c = 0; c < 3; c += 1) soma[c] += normais[i][c] * g;
      guardadas[t[k]].set(superficie[i], soma);
    }
  });
  guardadas.forEach((m, v) => { for (const [s, soma] of m) { const daOrigem = normalEm(V[v], etiquetas[s]); const L = tamanho(soma) || 1; const n = soma.map((x) => x / L); m.set(s, daOrigem ? (escalar(daOrigem, n) < 0 ? daOrigem.map((x) => -x) : daOrigem) : n); } });

  const erro = new Float64Array(V.length);
  const [noReflexo, giroGeral, giroMenor, reflexoEscondido, giroEscondido] = [reflexo, giro, girarMenos?.giro ?? giro, escondida?.reflexo ?? reflexo, escondida?.giro ?? giro].map(graus);
  const ehEscondida = escondida && superficie.map((s) => escondida.eh(etiquetas[s]));
  const anel = (v) => { const s = []; for (const i of de[v]) for (const w of T[i]) if (w !== v && !s.includes(w)) s.push(w); return s; };
  /* o vértice `v` pode ir para `w`? Devolve a pior forma das faces que ficam, ou -1 */
  const cabe = (v, w, doAnel, antes) => {
    const oculto = ehEscondida && de[v].every((i) => ehEscondida[i]); const atePode = oculto ? escondida.desvio : desvio;
    if (escondida?.so && !oculto) return -1;
    const apertado = antes < LASCA; const naQuina = quinas[v]; const noGiro = girarMenos?.em(V[v]) ? giroMenor : giroGeral;
    /* a quina que não corre pelo vértice só sai como lasca */
    if (antes >= BOA && naQuina && (naQuina !== 2 || !marcadas.has(aresta(v, w)))) return -1;
    const dele = V[v];
    const alvo = V[w];
    let comuns = 0;
    for (const u of doAnel) { if (u === w) continue; for (const i of de[w]) if (T[i].includes(u)) { comuns += 1; break; } }
    if (comuns !== 2) return -1;
    if (antes < BOA && tamanho(sub(dele, alvo)) < MIUDA) {
      let pior = 1;
      for (const i of de[v]) {
        const t = T[i];
        if (t.includes(w)) continue;
        const a = t[0] === v ? alvo : V[t[0]]; const b = t[1] === v ? alvo : V[t[1]]; const c = t[2] === v ? alvo : V[t[2]];
        const n = daFace(a, b, c); const era = normais[i];
        if (!n || (era && formas[i] > LASCA && escalar(n, era) < FIRME)) return -1;
        pior = Math.min(pior, forma(a, b, c));
      }
      if (pior > antes) return pior;
    }
    if (apertado && de[v].length === 3) {
      /* o vértice de três faces com uma lasca: tirá-lo deixa a face dos três vizinhos, se ele está nela ou se é a ponta de uma folha sem grossura */
      const i = de[v].find((k) => !T[k].includes(w));
      const cantos = T[i].map((x) => V[x === v ? w : x]);
      const q = forma(...cantos);
      if (q > antes && (ateOTriangulo(dele, ...cantos)[0] < desvio || Math.abs(escalar(vezes(sub(cantos[1], cantos[0]), sub(cantos[2], cantos[0])), sub(dele, cantos[0]))) < 0.05)) return q;
    }
    if (naQuina && naQuina !== 2) return -1;
    const outra = naQuina ? doAnel.find((u) => u !== w && marcadas.has(aresta(v, u))) : null;
    if (naQuina) {
      if (outra === undefined || !marcadas.has(aresta(v, w)) || marcadas.has(aresta(w, outra))) return -1;
      const a = V[outra]; const b = alvo;
      const d = sub(b, a); const L = tamanho(d);
      if (L < 1e-9 || erro[v] + tamanho(vezes(sub(dele, a), d)) / L > atePode) return -1;
    }
    let pior = 1;
    /* a face nova mais perto do vértice em cada superfície, com a normal que a malha nova interpola ali */
    const perto = [];
    for (const i of de[v]) {
      const t = T[i];
      if (t.includes(w)) continue;
      const t0 = t[0] === v ? w : t[0]; const t1 = t[1] === v ? w : t[1]; const t2 = t[2] === v ? w : t[2];
      const a = V[t0]; const b = V[t1]; const c = V[t2];
      const q = forma(a, b, c);
      if (q < LASCA && !(apertado && q > antes)) return -1;
      const n = daFace(a, b, c);
      if (!n) return -1;
      pior = Math.min(pior, q);
      const s = superficie[i];
      const na = guardadas[t0].get(s); const nb = guardadas[t1].get(s); const nc = guardadas[t2].get(s);
      if (!na || !nb || !nc) return -1;
      const mx = na[0] + nb[0] + nc[0]; const my = na[1] + nb[1] + nc[1]; const mz = na[2] + nb[2] + nc[2];
      if (mx * n[0] + my * n[1] + mz * n[2] < (ehEscondida?.[i] ? giroEscondido : noGiro) * Math.sqrt(mx * mx + my * my + mz * mz)) return -1;
      const [d, f] = ateOTriangulo(dele, a, b, c);
      const antiga = perto.find((x) => x.s === s);
      if (!antiga || d < antiga.d) {
        const normalAli = [na[0] * f[0] + nb[0] * f[1] + nc[0] * f[2], na[1] * f[0] + nb[1] * f[1] + nc[1] * f[2], na[2] * f[0] + nb[2] * f[1] + nc[2] * f[2]];
        if (antiga) { antiga.d = d; antiga.n = normalAli; } else perto.push({ s, d, n: normalAli });
      }
    }
    let anda = 0;
    for (const { s, d, n } of perto) {
      anda = Math.max(anda, d);
      const m = guardadas[v].get(s);
      if (!m) return -1;
      if (!apertado && escalar(n, m) < (ehEscondida?.[s] ? reflexoEscondido : noReflexo) * tamanho(n)) return -1;
    }
    if (erro[v] + anda > atePode) return -1;
    /* o meio de cada aresta nova, contra as faces que saem: numa tira de faces compridas o vértice da beira volta à face nova, e o meio dela não. Na chapa de fora
       quem cuida disso é a normal da origem; na recuada assenta o vidro, e com a folga da normal ele entrava 0,4 mm nela */
    const meioAte = oculto ? 2 * atePode : peloMeio;
    if (meioAte < Infinity && de[v].some((i) => !etiquetas[i].campo || etiquetas[i].recuo)) for (const u of doAnel) {
      if (u === w || de[w].some((i) => T[i].includes(u))) continue;
      const m = [0, 1, 2].map((k) => (V[u][k] + alvo[k]) / 2);
      if (!de[v].some((i) => ateOTriangulo(m, ...T[i].map((x) => V[x]))[0] <= meioAte)) return -1;
    }
    return pior;
  };

  const doisDe = (a, b) => de[a].filter((i) => T[i].includes(b));
  /* a aresta de uma face que mudou de superfície é quina quando a do outro lado é outra, ou quando a dobra é mesmo de quina */
  const remarcar = (a, b) => {
    const [i, j] = doisDe(a, b);
    const [n, m] = [normais[i], normais[j]];
    const quina = superficie[i] !== superficie[j] || (marcadas.has(aresta(a, b)) && n && m && escalar(n, m) < QUINA);
    if (quina === marcadas.has(aresta(a, b))) return;
    if (quina) marcadas.add(aresta(a, b)); else marcadas.delete(aresta(a, b));
    for (const x of [a, b]) quinas[x] += quina ? 1 : -1;
  };
  /* a face achatada que não perde vértice troca o lado maior pela outra diagonal; se esse lado é quina, a quina passa a seguir pelo vértice do meio.
     Devolve os vértices em volta das trocas */
  const virarAchatadas = () => {
    const mexidos = new Set();
    for (let i = 0; i < T.length; i += 1) {
      if (!vivo[i]) continue;
      const q = formas[i];
      if (q >= LASCA) continue;
      const L = [0, 1, 2].map((k) => tamanho(sub(V[T[i][k]], V[T[i][(k + 1) % 3]])));
      const k = L.indexOf(Math.max(...L));
      const [a, b, c] = [0, 1, 2].map((s) => T[i][(k + s) % 3]);
      const quina = marcadas.has(aresta(a, b));
      if (quina && 2 * q * L[k] > desvio) continue;
      const j = doisDe(a, b).find((x) => x !== i);
      const d = T[j].find((x) => x !== a && x !== b);
      if (c === d || doisDe(c, d).length) continue;
      const novas = [[a, d, c], [d, b, c]];
      const daVizinha = normais[j];
      if (novas.some((t) => { const n = normalDe(t); return !n || (daVizinha && escalar(n, daVizinha) < FIRME) || (formaDe(t) <= q && area(t) < 10 * area(T[i])); })) continue;
      if (quina) {
        marcadas.delete(aresta(a, b));
        quinas[a] -= 1; quinas[b] -= 1;
        etiquetas[i] = etiquetas[j]; superficie[i] = superficie[j];
        if (!guardadas[c].has(superficie[j])) guardadas[c].set(superficie[j], guardadas[a].get(superficie[j]) ?? guardadas[b].get(superficie[j]) ?? daVizinha ?? [0, 0, 0]);
      }
      mudar(i, novas[0]); mudar(j, novas[1]);
      de[a] = de[a].filter((x) => x !== i && x !== j); de[a].push(i);
      de[b] = de[b].filter((x) => x !== i && x !== j); de[b].push(j);
      de[c].push(j); de[d].push(i);
      if (quina) for (const x of [a, b]) remarcar(x, c);
      for (const x of [a, b, c, d]) mexidos.add(x);
    }
    return mexidos;
  };

  let fila = V.map((_, v) => v).filter((v) => de[v].length);
  for (let volta = 0; volta < voltas && fila.length; volta += 1) {
    const mexidos = new Set();
    for (const v of fila) {
      if (!de[v].length) continue;
      const doAnel = anel(v);
      const antes = de[v].reduce((m, i) => Math.min(m, formas[i]), 1);
      let [melhor, alvo] = [-1, null];
      for (const w of doAnel) { const q = cabe(v, w, doAnel, antes); if (q > melhor) [melhor, alvo] = [q, w]; }
      if (alvo === null || (melhor < BOA && melhor <= antes)) continue;
      /* a troca */
      const marcados = doAnel.filter((u) => marcadas.has(aresta(v, u)));
      const anda = de[v].filter((i) => !T[i].includes(alvo)).reduce((m, i) => Math.min(m, ateOTriangulo(V[v], ...T[i].map((x) => V[x === v ? alvo : x]))[0]), Infinity);
      erro[alvo] = Math.max(erro[alvo], erro[v] + (Number.isFinite(anda) ? anda : 0));
      const tres = de[v].length === 3 ? doAnel : null;
      if (tres) {
        const [fica, maior] = [de[v].find((k) => !T[k].includes(alvo)), de[v].reduce((a, b) => (area(T[b]) > area(T[a]) ? b : a))];
        etiquetas[fica] = etiquetas[maior]; superficie[fica] = superficie[maior];
      }
      for (const i of de[v]) {
        if (T[i].includes(alvo)) { vivo[i] = 0; for (const x of T[i]) if (x !== v) de[x] = de[x].filter((j) => j !== i); continue; }
        mudar(i, T[i].map((x) => (x === v ? alvo : x)));
        de[alvo].push(i);
      }
      de[v] = [];
/* as quinas de `v` passam para o alvo; onde duas viram uma só, fica quina se as superfícies dos dois lados são outras */
      for (const u of marcados) {
        marcadas.delete(aresta(v, u)); quinas[v] -= 1; quinas[u] -= 1;
        if (u === alvo) continue;
        const nova = aresta(alvo, u);
        const [i, j] = doisDe(alvo, u);
        if (!marcadas.has(nova)) { marcadas.add(nova); quinas[alvo] += 1; quinas[u] += 1; } else if (superficie[i] === superficie[j]) { marcadas.delete(nova); quinas[alvo] -= 1; quinas[u] -= 1; }
      }
      if (tres) for (const [k, x] of tres.entries()) remarcar(x, tres[(k + 1) % 3]);
      for (const [s, n] of guardadas[v]) if (!guardadas[alvo].has(s)) guardadas[alvo].set(s, n);
      for (const u of doAnel) mexidos.add(u);
    }
    for (const v of virarAchatadas()) mexidos.add(v);
    fila = [...mexidos].sort((a, b) => a - b);
  }

  /* a lasca solta que se reduziu a duas faces, uma de costas para a outra, sai: ela não tem volume, e contava como mais um corpo */
  T.forEach((t, i) => { if (vivo[i] && t.every((v) => de[v].length === 2)) { vivo[i] = 0; } });

  /* a face que ainda não tem área anda um dos cantos dela uns centésimos de milímetro, na direção de um vizinho, até ter */
  for (let volta = 0; volta < 8; volta += 1) {
    let faltam = 0;
    for (let i = 0; i < T.length; i += 1) {
      if (!vivo[i] || area(T[i]) >= SEM_AREA) continue;
      faltam += 1;
      let melhor = [1e-9, null, null];
      for (const v of T[i]) {
        const era = V[v];
        const soma = () => de[v].reduce((m, j) => m + Math.min(area(T[j]), SEM_AREA), 0);
        const tinha = soma();
        const antes = de[v].map((j) => (area(T[j]) >= SEM_AREA ? normalDe(T[j]) : null));
        for (const u of anel(v)) for (const passo of [0.04, 0.08, 0.16]) {
          const d = sub(V[u], era); const L = tamanho(d);
          if (L < 4 * passo) continue;
          V[v] = era.map((x, k) => x + (d[k] / L) * passo);
          const vira = de[v].some((j, k) => { const n = antes[k] && normalDe(T[j]); return antes[k] && (!n || escalar(n, antes[k]) < 0.9); });
          const ganho = soma() - tinha;
          if (!vira && ganho > melhor[0]) melhor = [ganho, v, V[v]];
          V[v] = era;
        }
      }
      if (melhor[1] !== null) V[melhor[1]] = melhor[2];
    }
    if (!faltam) break;
  }

  const novo = new Map();
  const saida = { vertices: [], triangulos: [], etiquetas: [] };
  T.forEach((t, i) => {
    if (!vivo[i]) return;
    saida.triangulos.push(t.map((v) => { if (!novo.has(v)) { novo.set(v, saida.vertices.length); saida.vertices.push(V[v]); } return novo.get(v); }));
    saida.etiquetas.push(etiquetas[i]);
  });
  return saida;
}

/* o dobro da área de cada face, em mm² */
const areaDaFace = (V, [a, b, c]) => tamanho(vezes(sub(V[b], V[a]), sub(V[c], V[a])));
/* a malha só com as faces `ficam` e os vértices que elas usam */
function soDestas(malha, triangulos, ficam) {
  const novo = new Map(); const vertices = [];
  const indice = (v) => { if (!novo.has(v)) { novo.set(v, vertices.length); vertices.push(malha.vertices[v]); } return novo.get(v); };
  return { ...malha, triangulos: ficam.map((i) => triangulos[i].map(indice)), vertices, etiquetas: ficam.map((i) => malha.etiquetas[i]) };
}

/** A malha sem os pedaços soltos que o corte e o enxugo achataram num ponto ou num fio: a bancada recusa a peça que tem uma face sem área. A malha que não tem nenhum volta
    como veio. `semArea` é o dobro da área da face que não tem nenhuma, em mm², e `semVolume`, o volume do pedaço que sai, em mm³. */
export function semMigalhas(malha, semArea = 1e-4, semVolume = 0.01) {
  const { vertices: V, triangulos } = malha;
  if (!triangulos.some((t) => areaDaFace(V, t) < semArea)) return malha;
  const pai = V.map((_, i) => i);
  const raiz = (i) => { let r = i; while (pai[r] !== r) r = pai[r]; pai[i] = r; return r; };
  for (const [a, b, c] of triangulos) { pai[raiz(a)] = raiz(b); pai[raiz(b)] = raiz(c); }
  const volume = new Map();
  /* contado a partir de um canto do próprio pedaço, para o tamanho do carro não entrar na conta */
  for (const [a, b, c] of triangulos) { const r = raiz(a); const o = V[r]; volume.set(r, (volume.get(r) ?? 0) + escalar(sub(V[a], o), vezes(sub(V[b], o), sub(V[c], o))) / 6); }
  return soDestas(malha, triangulos, triangulos.map((_, i) => i).filter((i) => Math.abs(volume.get(raiz(triangulos[i][0]))) > semVolume));
}

/* o quanto, em mm, o vértice que sai pode estar fora do plano dos vizinhos */
const DA_DOBRA = 0.3;
/** A malha sem a dobra que os cortes deixam na chapa: um vértice de três faces, no plano dos três vizinhos, com uma das faces virada por cima das outras duas. Ele sai, e fica a face
    dos três vizinhos. A malha que não tem nenhuma volta como veio. */
export function semDobras(malha) {
  const { vertices: V, triangulos, etiquetas } = malha;
  const de = V.map(() => []);
  triangulos.forEach((t, i) => { for (const v of t) de[v].push(i); });
  const [T, vivo] = [triangulos.map((t) => [...t]), triangulos.map(() => true)];
  const direcao = (t) => { const n = vezes(sub(V[t[1]], V[t[0]]), sub(V[t[2]], V[t[0]])); const L = tamanho(n) || 1; return n.map((x) => x / L); };
  V.forEach((p, v) => {
    const suas = de[v];
    if (suas.length !== 3 || suas.some((i) => !vivo[i] || etiquetas[i].material !== etiquetas[suas[0]].material)) return;
    const [a, b, c] = suas.map((i) => direcao(T[i]));
    if (Math.min(escalar(a, b), escalar(b, c), escalar(c, a)) > -0.5) return;
    const [x, y] = [0, 1].map((k) => T[suas[0]][(T[suas[0]].indexOf(v) + 1 + k) % 3]);
    const z = [...new Set(suas.flatMap((i) => T[i]))].find((u) => u !== v && u !== x && u !== y);
    const nova = [x, y, z];
    if (z === undefined || Math.abs(escalar(direcao(nova), sub(p, V[x]))) > DA_DOBRA) return;
    const [fica, ...saem] = suas;
    T[fica] = nova;
    for (const i of saem) vivo[i] = false;
    de[z].push(fica);
  });
  return vivo.every(Boolean) ? malha : soDestas({ ...malha, triangulos: T }, T, T.map((_, i) => i).filter((i) => vivo[i]));
}

/** A malha sem face com o dobro da área até `piso`, em mm²: um canto da face vai para o vizinho mais perto que a tira sem virar as faces em volta. O enxugo já afasta os cantos
    uns centésimos de milímetro, e sobrava a face em que nenhum passo desses serve. A malha que não tem nenhuma volta como veio. */
export function semFacesFinas(malha, piso) {
  const { vertices: V, etiquetas } = malha;
  if (!malha.triangulos.some((t) => areaDaFace(V, t) <= piso)) return malha;
  const T = malha.triangulos.map((t) => [...t]);
  const vivo = T.map(() => true);
  const de = V.map(() => []);
  T.forEach((t, i) => { for (const v of t) de[v].push(i); });
  const anel = (v) => new Set(de[v].flatMap((i) => T[i]).filter((u) => u !== v));
  const corDe = (i) => etiquetas[i]?.material ?? etiquetas[i];
  const cores = (v) => [...new Set(de[v].map(corDe))];
  const direcao = (t) => { const n = vezes(sub(V[t[1]], V[t[0]]), sub(V[t[2]], V[t[0]])); const L = tamanho(n) || 1; return n.map((x) => x / L); };
  /* na última passada a vizinha miúda, de até cem vezes o piso, pode virar ou ficar fina, e sai na volta seguinte: num nó de lâminas de menos de 1 mm nenhuma troca deixava todas como estavam, e a parte ficava sem medida */
  let teima = false;
  const serve = (v, w, L) => {
    const dele = anel(w);
    if ([...anel(v)].filter((u) => dele.has(u)).length !== 2) return false;
    /* na divisa de dois materiais o canto só anda ao longo dela */
    const [a, b] = [cores(v), cores(w)];
    if (a.length > 1 && (a.some((c) => !b.includes(c)) || new Set(de[v].filter((i) => T[i].includes(w)).map(corDe)).size < 2)) return false;
    return de[v].every((i) => {
      if (T[i].includes(w)) return true;
      const nova = T[i].map((x) => (x === v ? w : x));
      /* a troca de mais de 2 mm só vale onde a malha é plana. A vizinha que também é fina só não pode piorar: a volta seguinte cuida dela */
      const era = areaDaFace(V, T[i]);
      return areaDaFace(V, nova) > (teima ? 0.1 * piso : Math.min(piso, era)) && escalar(direcao(nova), direcao(T[i])) > (teima && era < 100 * piso ? -1.1 : era < 10 * piso ? 0 : L < 2 ? 0.98 : 0.9999);
    });
  };
  let tirou = false;
  const tirarFina = (i) => {
    if (!vivo[i] || areaDaFace(V, T[i]) > piso) return;
    const [a, b, c] = T[i];
    const [troca] = [[a, b], [b, c], [c, a], [b, a], [c, b], [a, c]].map(([v, w]) => ({ v, w, L: tamanho(sub(V[v], V[w])) })).filter(({ L }) => L < 4).sort((p, q) => p.L - q.L).filter(({ v, w, L }) => serve(v, w, L));
    if (!troca) return;
    tirou = true;
    const { v, w } = troca;
    for (const k of de[v]) {
      if (T[k].includes(w)) { vivo[k] = false; for (const x of T[k]) if (x !== v) de[x] = de[x].filter((j) => j !== k); continue; }
      T[k] = T[k].map((x) => (x === v ? w : x));
      de[w].push(k);
    }
    de[v] = [];
  };
  for (teima of [false, true]) do { tirou = false; T.forEach((_, i) => tirarFina(i)); } while (tirou);
  return soDestas(malha, T, T.map((_, i) => i).filter((i) => vivo[i]));
}
