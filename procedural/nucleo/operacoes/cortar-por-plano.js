/* cortar-por-plano.js (operação) — `cortarPorPlano`: corta uma malha triangular fechada por um plano e devolve duas partes
   nomeadas e fechadas, a de cima (lado para onde a normal aponta) e a de baixo. Plano
   `docs/modelar/planos/2026-12-14-vistas-de-revisao-e-corte.md`, fatia 2; as medidas estão em
   `docs/modelar/banco-de-provas/vistas-e-corte-2026-12-14/README.md`.

   A operação é geral: recebe vértices, triângulos e âncoras nomeadas, e não sabe o que a malha representa.

   O CORTE. A distância assinada de cada vértice ao plano decide o lado; a menos de `tolerancia` (padrão 1e-12 vezes a maior
   coordenada, no mínimo 1e-15) o vértice está sobre o plano e entra nas duas partes. Cada triângulo é recortado contra os dois
   semiespaços (Sutherland–Hodgman); o ponto novo de uma aresta é calculado sempre do vértice de menor índice para o de maior, de
   modo que as duas faces vizinhas e as duas partes recebem o mesmo ponto bit a bit, e a casca continua fechada. O triângulo
   inteiro sobre o plano não entra em nenhuma parte: a tampa o substitui.

   A TAMPA. As arestas da parte recortada que só aparecem num sentido são a borda aberta deixada pelo corte; elas são encadeadas em
   laços, projetadas numa base do plano e triangulados por orelhas, sem tirar os pontos colineares (tirá-los abriria a casca). A
   parte de baixo recebe os mesmos triângulos da tampa com o giro invertido, então as duas tampas têm a mesma contagem.

   AS ÂNCORAS ficam na parte do lado em que estão; a que cai sobre o plano fica nas duas.

   A PARTE VAZIA. O plano que não cruza a malha devolve a parte inteira de um lado e a outra com `vazia: true`, sem triângulos.

   AS RECUSAS, todas com a causa: malha que não é fechada e orientada, normal nula, nomes iguais ou vazios, borda do corte que não
   fecha em laço, laço dentro de outro laço (corte com furo no plano, fora desta versão) e laço que as orelhas não triangulam. */

export const FORMATO_CORTE_POR_PLANO = 'mecanifica.corte-por-plano@1';

export class ErroCortePorPlano extends Error {
  constructor(mensagem) { super(`cortarPorPlano: ${mensagem}`); this.name = 'ErroCortePorPlano'; }
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function vetor3(valor, onde) {
  if (!Array.isArray(valor) || valor.length !== 3 || valor.some((n) => typeof n !== 'number' || !Number.isFinite(n))) {
    throw new ErroCortePorPlano(`${onde} exige [x, y, z] finito`);
  }
  return valor;
}

/* Confere que cada aresta dirigida aparece uma vez e a oposta também: a malha é fechada e orientada. */
export function malhaFechada(triangulos) {
  const arestas = new Map();
  for (const [a, b, c] of triangulos) for (const [p, q] of [[a, b], [b, c], [c, a]]) {
    const chave = `${p},${q}`;
    arestas.set(chave, (arestas.get(chave) ?? 0) + 1);
  }
  for (const [chave, n] of arestas) {
    if (n !== 1) return false;
    const [p, q] = chave.split(',');
    if (arestas.get(`${q},${p}`) !== 1) return false;
  }
  return true;
}

/* Volume pelo teorema da divergência, positivo para a malha orientada para fora. */
export function volumeDaMalha(vertices, triangulos) {
  let v = 0;
  for (const [a, b, c] of triangulos) v += dot(vertices[a], cross(vertices[b], vertices[c]));
  return v / 6;
}

function baseDoPlano(n) {
  const ax = Math.abs(n[0]), ay = Math.abs(n[1]), az = Math.abs(n[2]);
  const apoio = ax <= ay && ax <= az ? [1, 0, 0] : ay <= az ? [0, 1, 0] : [0, 0, 1];
  const u = cross(apoio, n); const lu = Math.hypot(...u);
  const uu = [u[0] / lu, u[1] / lu, u[2] / lu];
  return [uu, cross(n, uu)];
}

const area2 = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);

function dentroOuSobre(p, a, b, c, eps) {
  return area2(a, b, p) >= -eps && area2(b, c, p) >= -eps && area2(c, a, p) >= -eps;
}

/* Orelhas num polígono anti-horário em 2D; devolve triângulos de índices locais. */
function triangularPorOrelhas(pts, eps) {
  const resto = pts.map((_, i) => i);
  const tris = [];
  let guarda = 0;
  while (resto.length > 3) {
    let achou = false;
    for (let k = 0; k < resto.length; k++) {
      const i0 = resto[(k + resto.length - 1) % resto.length], i1 = resto[k], i2 = resto[(k + 1) % resto.length];
      const a = pts[i0], b = pts[i1], c = pts[i2];
      if (area2(a, b, c) <= eps) continue;
      let bloqueada = false;
      for (const j of resto) {
        if (j === i0 || j === i1 || j === i2) continue;
        if (dentroOuSobre(pts[j], a, b, c, eps)) { bloqueada = true; break; }
      }
      if (bloqueada) continue;
      tris.push([i0, i1, i2]); resto.splice(k, 1); achou = true; break;
    }
    if (!achou || ++guarda > pts.length * pts.length) return null;
  }
  if (area2(pts[resto[0]], pts[resto[1]], pts[resto[2]]) <= eps) return null;
  tris.push([resto[0], resto[1], resto[2]]);
  return tris;
}

function pontoNoPoligono(p, poli) {
  let dentro = false;
  for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) {
    const [xi, yi] = poli[i], [xj, yj] = poli[j];
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) dentro = !dentro;
  }
  return dentro;
}

/* Recorta um triângulo contra o lado `s` (+1 ou -1); devolve a lista de chaves de vértice do polígono recortado. */
function recortar(tri, d, s, chaveDoCruzamento) {
  const saida = [];
  for (let k = 0; k < 3; k++) {
    const p = tri[k], q = tri[(k + 1) % 3];
    const dp = d[p] * s, dq = d[q] * s;
    if (dp >= 0) saida.push(`v${p}`);
    if ((dp > 0 && dq < 0) || (dp < 0 && dq > 0)) saida.push(chaveDoCruzamento(p, q));
  }
  return saida;
}

/**
 * @param {{vertices: number[][], triangulos: number[][], ancoras?: Record<string, number[]>}} malha
 * @param {{ponto: number[], normal: number[], nomes?: {acima?: string, abaixo?: string}, tolerancia?: number}} plano
 */
export function cortarPorPlano(malha, plano) {
  if (!malha || !Array.isArray(malha.vertices) || !Array.isArray(malha.triangulos)) throw new ErroCortePorPlano('malha exige vertices e triangulos');
  const vertices = malha.vertices.map((v, i) => vetor3(v, `vertices[${i}]`));
  const triangulos = malha.triangulos.map((t, i) => {
    if (!Array.isArray(t) || t.length !== 3 || t.some((k) => !Number.isInteger(k) || k < 0 || k >= vertices.length)) throw new ErroCortePorPlano(`triangulos[${i}] exige três índices de vértice`);
    return t;
  });
  if (!triangulos.length) throw new ErroCortePorPlano('malha sem triângulos');
  if (!malhaFechada(triangulos)) throw new ErroCortePorPlano('a malha não é fechada e orientada (aresta sem a oposta ou repetida)');
  const ponto = vetor3(plano?.ponto, 'plano.ponto');
  const bruto = vetor3(plano?.normal, 'plano.normal');
  const tam = Math.hypot(...bruto);
  if (!(tam > 0)) throw new ErroCortePorPlano('plano.normal é nula');
  const n = [bruto[0] / tam, bruto[1] / tam, bruto[2] / tam];
  const nomeAcima = plano.nomes?.acima ?? 'acima', nomeAbaixo = plano.nomes?.abaixo ?? 'abaixo';
  for (const nome of [nomeAcima, nomeAbaixo]) if (typeof nome !== 'string' || !nome.trim()) throw new ErroCortePorPlano('nome de parte vazio');
  if (nomeAcima === nomeAbaixo) throw new ErroCortePorPlano(`as duas partes têm o mesmo nome '${nomeAcima}'`);
  let escala = 1;
  for (const v of vertices) for (const c of v) escala = Math.max(escala, Math.abs(c));
  const tol = plano.tolerancia ?? Math.max(1e-15, 1e-12 * escala);
  const d = vertices.map((v) => { const x = dot(sub(v, ponto), n); return Math.abs(x) <= tol ? 0 : x; });

  /* Pontos novos: um por aresta cruzada, sempre do menor índice para o maior. */
  const cruzamentos = new Map();
  const chaveDoCruzamento = (p, q) => {
    const a = Math.min(p, q), b = Math.max(p, q), chave = `e${a},${b}`;
    if (!cruzamentos.has(chave)) {
      const t = d[a] / (d[a] - d[b]);
      const va = vertices[a], vb = vertices[b];
      cruzamentos.set(chave, [va[0] + (vb[0] - va[0]) * t, va[1] + (vb[1] - va[1]) * t, va[2] + (vb[2] - va[2]) * t]);
    }
    return chave;
  };
  const posicao = (chave) => (chave[0] === 'v' ? vertices[Number(chave.slice(1))] : cruzamentos.get(chave));

  const ladoBruto = (s) => {
    const tris = [];
    for (const tri of triangulos) {
      if (d[tri[0]] === 0 && d[tri[1]] === 0 && d[tri[2]] === 0) continue;
      const poli = recortar(tri, d, s, chaveDoCruzamento);
      if (poli.length < 3) continue;
      if (poli.every((k) => k[0] === 'e' || d[Number(k.slice(1))] === 0)) continue; // só toca o plano
      for (let k = 1; k + 1 < poli.length; k++) tris.push([poli[0], poli[k], poli[k + 1]]);
    }
    return tris;
  };
  const trisAcima = ladoBruto(1), trisAbaixo = ladoBruto(-1);

  /* Borda aberta da parte de cima: arestas dirigidas sem a oposta. */
  const dirigidas = new Set();
  for (const [a, b, c] of trisAcima) for (const [p, q] of [[a, b], [b, c], [c, a]]) dirigidas.add(`${p}|${q}`);
  const proxima = new Map();
  for (const chave of [...dirigidas].sort()) {
    const [p, q] = chave.split('|');
    if (dirigidas.has(`${q}|${p}`)) continue;
    if (proxima.has(p)) throw new ErroCortePorPlano(`a borda do corte passa duas vezes pelo ponto ${JSON.stringify(posicao(p))}`);
    proxima.set(p, q);
  }
  const lacos = [];
  const visitados = new Set();
  for (const inicio of [...proxima.keys()].sort()) {
    if (visitados.has(inicio)) continue;
    const laco = [];
    let atual = inicio;
    while (!visitados.has(atual)) {
      visitados.add(atual); laco.push(atual);
      atual = proxima.get(atual);
      if (atual === undefined) throw new ErroCortePorPlano('a borda do corte não fecha em laço');
    }
    if (atual !== inicio) throw new ErroCortePorPlano('a borda do corte não fecha em laço');
    lacos.push(laco);
  }

  /* Tampa: a borda da parte de cima corre no sentido em que a tampa a fecha com o giro oposto. */
  const [bu, bv] = baseDoPlano(n);
  const tampa = [];
  const planos = lacos.map((laco) => laco.map((k) => { const r = sub(posicao(k), ponto); return [dot(r, bu), dot(r, bv)]; }));
  for (let i = 0; i < planos.length; i++) for (let j = 0; j < planos.length; j++) {
    if (i !== j && pontoNoPoligono(planos[i][0], planos[j])) throw new ErroCortePorPlano('um laço do corte fica dentro de outro (corte com furo no plano, fora desta versão)');
  }
  for (let i = 0; i < lacos.length; i++) {
    /* A borda que a parte de cima deixa gira no anti-horário visto de +n (em (bu, bv), com bu×bv = n); a tampa olha para -n,
       então cada orelha anti-horária entra com a ordem trocada. */
    const laco = lacos[i], pts = planos[i];
    let area = 0;
    for (let k = 0; k < pts.length; k++) area += area2([0, 0], pts[k], pts[(k + 1) % pts.length]);
    if (!(area > 0)) throw new ErroCortePorPlano('laço do corte com orientação inesperada');
    const eps = tol * tol;
    const tris = triangularPorOrelhas(pts, eps);
    if (!tris) throw new ErroCortePorPlano(`o laço de ${laco.length} pontos não se triangula por orelhas`);
    for (const [a, b, c] of tris) tampa.push([laco[a], laco[c], laco[b]]);
  }

  const ancoras = Object.keys(malha.ancoras ?? {}).sort().map((nome) => {
    const p = vetor3(malha.ancoras[nome], `ancoras.${nome}`);
    const x = dot(sub(p, ponto), n);
    return { nome, p: [...p], lado: Math.abs(x) <= tol ? 0 : Math.sign(x) };
  });

  const montar = (nome, trisLado, trisTampa, s) => {
    const indice = new Map(), vs = [];
    const id = (k) => { if (!indice.has(k)) { indice.set(k, vs.length); vs.push([...posicao(k)]); } return indice.get(k); };
    const tris = trisLado.map((t) => t.map(id));
    const trisDaTampa = trisTampa.map((t) => t.map(id));
    const ancorasDaParte = {};
    for (const a of ancoras) if (a.lado === 0 || a.lado === s) ancorasDaParte[a.nome] = a.p;
    const vazia = tris.length === 0;
    return { nome, vazia, vertices: vazia ? [] : vs, triangulos: vazia ? [] : [...tris, ...trisDaTampa], triangulosDaTampa: vazia ? 0 : trisDaTampa.length, ancoras: ancorasDaParte };
  };
  const tampaAbaixo = tampa.map(([a, b, c]) => [a, c, b]);
  return {
    formato: FORMATO_CORTE_POR_PLANO,
    plano: { ponto: [...ponto], normal: n },
    partes: [montar(nomeAcima, trisAcima, tampa, 1), montar(nomeAbaixo, trisAbaixo, tampaAbaixo, -1)],
  };
}

/* O PASSO DE RECEITA. `['cortarPorPlano', { ponto, normal, ficar, nomes }]` corta a malha inteira do estado pelo plano. `ficar` diz
   o que sobra: 'acima' (o lado para onde a normal aponta), 'abaixo' ou 'ambos'; com 'ambos' as duas partes viram cascas separadas
   (os vértices do plano são duplicados para a de baixo), e cada lado ganha o nome de parte de `nomes`, que nesse caso é obrigatório.
   Trabalha sobre os polígonos do estado, sem triangular: a face inteira de um lado fica com id, cantos e atributos; a face cruzada
   (convexa) é recortada, fica com o id no lado que sobra e, com 'ambos', o pedaço de baixo ganha id novo com os mesmos atributos;
   cada laço do corte vira uma face de tampa por lado. Os ids novos seguem a ordem das chaves, no bloco do passo. Recusa, antes de
   mexer na malha: malha não fechada, face cruzada não convexa, laço dentro de outro laço e plano que não deixa nada do lado pedido. */
export function criarOperacoesCortarPorPlano(servicos) {
  const { idDoPasso, grita, addV, addF, nomeDeParteInvalido, parte, tirarDosPedacosDaDivisao } = servicos;
  const OP = 'cortarPorPlano';

  /* Escrito como método `nome(st, a, i)`, a forma que o mapa do motor (`tools/arquitetura/mapear-motor-procedural.mjs`) lê. */
  const operacoes = {
  cortarPorPlano(st, a, i) {
    const ponto = a.ponto != null ? st.vec(a.ponto) : null;
    const bruto = a.normal != null ? st.vec(a.normal) : null;
    if (!ponto || ponto.some((x) => !Number.isFinite(x))) return grita(st, i, OP, 'ponto', `ponto é um ponto do plano [x, y, z]; veio ${JSON.stringify(a.ponto)}`);
    const tam = bruto ? Math.hypot(...bruto) : 0;
    if (!(tam > 0) || !Number.isFinite(tam)) return grita(st, i, OP, 'normal', `normal é um vetor [x, y, z] não nulo; veio ${JSON.stringify(a.normal)}`);
    const n = bruto.map((x) => x / tam);
    if (!['acima', 'abaixo', 'ambos'].includes(a.ficar)) return grita(st, i, OP, 'ficar', `ficar é 'acima' (lado da normal), 'abaixo' ou 'ambos'; veio ${JSON.stringify(a.ficar)}`);
    const nomes = a.nomes ?? {};
    if (typeof nomes !== 'object' || Array.isArray(nomes) || Object.keys(nomes).some((k) => k !== 'acima' && k !== 'abaixo')) return grita(st, i, OP, 'nomes', `nomes é { acima, abaixo }; veio ${JSON.stringify(a.nomes)}`);
    const fica = { 1: a.ficar !== 'abaixo', [-1]: a.ficar !== 'acima' };
    for (const [lado, s] of [['acima', 1], ['abaixo', -1]]) {
      if (a.ficar === 'ambos' && nomes[lado] == null) return grita(st, i, OP, `nomes.${lado}`, "com ficar 'ambos' cada lado precisa de nome de parte");
      if (nomes[lado] != null) {
        if (!fica[s]) return grita(st, i, OP, `nomes.${lado}`, `o lado '${lado}' não fica (ficar '${a.ficar}') e não pode ter nome`);
        const erro = nomeDeParteInvalido(nomes[lado]);
        if (erro) return grita(st, i, OP, `nomes.${lado}`, `nome de parte inválido: ${erro}`);
      }
    }
    if (a.ficar === 'ambos' && nomes.acima === nomes.abaixo) return grita(st, i, OP, 'nomes', `as duas partes têm o mesmo nome '${nomes.acima}'`);

    const faces = [...st.F.values()].sort((x, y) => x.id - y.id);
    if (!faces.length) return grita(st, i, OP, 'malha', 'não há malha a cortar');
    const contagem = new Map();
    for (const f of faces) for (let k = 0; k < f.vs.length; k++) {
      const chave = `${f.vs[k]},${f.vs[(k + 1) % f.vs.length]}`;
      contagem.set(chave, (contagem.get(chave) ?? 0) + 1);
    }
    for (const [chave, c] of contagem) {
      const [p, q] = chave.split(',');
      if (c !== 1 || contagem.get(`${q},${p}`) !== 1) return grita(st, i, OP, 'malha', `a malha não é fechada e orientada: a aresta ${p}→${q} aparece ${c} vez(es) e a oposta ${contagem.get(`${q},${p}`) ?? 0}`);
    }
    let escala = 1;
    for (const f of faces) for (const v of f.vs) for (const c of st.V.get(v)) escala = Math.max(escala, Math.abs(c));
    const tol = Math.max(1e-15, 1e-12 * escala);
    const d = new Map();
    for (const f of faces) for (const v of f.vs) if (!d.has(v)) { const x = dot(sub(st.V.get(v), ponto), n); d.set(v, Math.abs(x) <= tol ? 0 : x); }

    /* Planejamento: nada muda no estado até o fim das conferências. */
    const cruz = new Map();
    const chaveCruz = (p, q) => {
      const x = Math.min(p, q), y = Math.max(p, q), chave = `e${x},${y}`;
      if (!cruz.has(chave)) {
        const t = d.get(x) / (d.get(x) - d.get(y)), va = st.V.get(x), vb = st.V.get(y);
        cruz.set(chave, [va[0] + (vb[0] - va[0]) * t, va[1] + (vb[1] - va[1]) * t, va[2] + (vb[2] - va[2]) * t]);
      }
      return chave;
    };
    const pos = (k) => (k[0] === 'e' ? cruz.get(k) : st.V.get(Number(k.slice(1))));
    const planos = [];   // { f, lado, vs: chaves, inteira }
    const saem = [];
    for (const f of faces) {
      const ds = f.vs.map((v) => d.get(v));
      if (ds.every((x) => x === 0)) { saem.push(f.id); continue; }
      const temMais = ds.some((x) => x > 0), temMenos = ds.some((x) => x < 0);
      if (!(temMais && temMenos)) { planos.push({ f, lado: temMais ? 1 : -1, vs: f.vs.map((v) => `v${v}`), inteira: true }); continue; }
      /* Convexa no plano da própria face (normal de Newell). */
      const P = f.vs.map((v) => st.V.get(v));
      const nf = [0, 0, 0];
      for (let k = 0; k < P.length; k++) { const c = cross(P[k], P[(k + 1) % P.length]); nf[0] += c[0]; nf[1] += c[1]; nf[2] += c[2]; }
      for (let k = 0; k < P.length; k++) {
        const g = dot(cross(sub(P[(k + 1) % P.length], P[k]), sub(P[(k + 2) % P.length], P[(k + 1) % P.length])), nf);
        if (g < -tol * tol) return grita(st, i, OP, f.id, `a face ${f.id} que o plano cruza não é convexa; divida-a antes do corte`);
      }
      for (const s of [1, -1]) {
        const vs = [];
        for (let k = 0; k < f.vs.length; k++) {
          const p = f.vs[k], q = f.vs[(k + 1) % f.vs.length], dp = d.get(p) * s, dq = d.get(q) * s;
          if (dp >= 0) vs.push(`v${p}`);
          if ((dp > 0 && dq < 0) || (dp < 0 && dq > 0)) vs.push(chaveCruz(p, q));
        }
        planos.push({ f, lado: s, vs, inteira: false });
      }
    }
    const lado = (s) => planos.filter((p) => p.lado === s);
    const dirigidas = new Set();
    for (const p of lado(1)) for (let k = 0; k < p.vs.length; k++) dirigidas.add(`${p.vs[k]}|${p.vs[(k + 1) % p.vs.length]}`);
    const proxima = new Map();
    for (const chave of [...dirigidas].sort()) {
      const [p, q] = chave.split('|');
      if (dirigidas.has(`${q}|${p}`)) continue;
      if (proxima.has(p)) return grita(st, i, OP, 'plano', `a borda do corte passa duas vezes pelo ponto ${JSON.stringify(pos(p))}`);
      proxima.set(p, q);
    }
    const lacos = []; const vistos = new Set();
    for (const inicio of [...proxima.keys()].sort()) {
      if (vistos.has(inicio)) continue;
      const laco = []; let atual = inicio;
      while (atual !== undefined && !vistos.has(atual)) { vistos.add(atual); laco.push(atual); atual = proxima.get(atual); }
      if (atual !== inicio) return grita(st, i, OP, 'plano', 'a borda do corte não fecha em laço');
      lacos.push(laco);
    }
    const [bu, bv] = baseDoPlano(n);
    const lacos2d = lacos.map((l) => l.map((k) => { const r = sub(pos(k), ponto); return [dot(r, bu), dot(r, bv)]; }));
    for (let x = 0; x < lacos2d.length; x++) for (let y = 0; y < lacos2d.length; y++) {
      if (x !== y && pontoNoPoligono(lacos2d[x][0], lacos2d[y])) return grita(st, i, OP, 'plano', 'um laço do corte fica dentro de outro (corte com furo no plano, fora desta versão)');
    }
    for (const s of [1, -1]) if (fica[s] && !lado(s).length) return grita(st, i, OP, 'plano', `o plano não deixa nada do lado '${s > 0 ? 'acima' : 'abaixo'}' que ficaria`);

    /* Mutação. */
    let k = 0;
    const novoId = () => idDoPasso(i, k++);
    const idDe = { 1: new Map(), [-1]: new Map() };
    const ambos = a.ficar === 'ambos';
    for (const chave of [...cruz.keys()].sort()) { const id = novoId(); addV(st, id, [...cruz.get(chave)]); idDe[1].set(chave, id); idDe[-1].set(chave, id); }
    if (ambos) {
      const doPlano = new Set();
      for (const p of planos) for (const c of p.vs) if (c[0] === 'e' || d.get(Number(c.slice(1))) === 0) doPlano.add(c);
      for (const chave of [...doPlano].sort()) { const id = novoId(); addV(st, id, [...pos(chave)]); idDe[-1].set(chave, id); }
    }
    const resolve = (s, c) => idDe[s].get(c) ?? Number(c.slice(1));
    const daParte = { 1: [], [-1]: [] };
    const usados = new Set(faces.flatMap((f) => f.vs));
    for (const p of planos) {
      if (!fica[p.lado]) { if (!p.inteira && fica[-p.lado]) continue; saem.push(p.f.id); continue; }
      const vs = p.vs.map((c) => resolve(p.lado, c));
      const ficaComId = p.inteira || p.lado === 1 || !fica[1];
      if (ficaComId) { p.f.vs = vs; daParte[p.lado].push(p.f.id); } else {
        const id = novoId(); addF(st, id, vs);
        const nova = st.F.get(id);
        Object.assign(nova, { ...p.f, id, vs, tinta: [...(p.f.tinta ?? [])] });
        daParte[p.lado].push(id);
      }
    }
    for (const laco of lacos) for (const s of [1, -1]) {
      if (!fica[s]) continue;
      const ordem = s === 1 ? [...laco].reverse() : laco;
      const id = novoId(); addF(st, id, ordem.map((c) => resolve(s, c)));
      daParte[s].push(id);
    }
    const unicos = [...new Set(saem)].sort((x, y) => x - y);
    for (const id of unicos) st.F.delete(id);
    if (unicos.length) tirarDosPedacosDaDivisao(st, unicos);
    const vivos = new Set([...st.F.values()].flatMap((f) => f.vs));
    for (const v of [...usados].sort((x, y) => x - y)) if (!vivos.has(v)) st.V.delete(v);
    for (const [ladoNome, s] of [['acima', 1], ['abaixo', -1]]) {
      if (nomes[ladoNome] != null) parte(st, { nome: nomes[ladoNome], substituir: true, faces: daParte[s].sort((x, y) => x - y) }, i);
    }
  },
  };
  return operacoes;
}
