/* quinas-arredondadas.js — a quina de um corpo de faces planas arredondada por poucos planos tangentes a um cilindro, com o vértice em que
 * três delas se encontram fechado por uma esfera do mesmo raio
 *
 * FICHA quinasArredondadas
 * serve: arredondar com raio declarado, em faces planas, as quinas de um corpo de `solidoPelasVistas`, ditas pelo nome dos dois trechos
 *   que se encontram nelas. É o campo opcional `quinas` dele; sem o campo, a saída é a mesma, byte a byte.
 * quando: gabinete, tampa, casco facetado que pede canto de peça moldada. Para a curva lisa, a gaiola subdividida; para a quina de uma malha
 *   já unida, `chanfro` e `filete`, aresta por aresta. A quina em pé de um desenho 2D sai igual por `cantoArredondado`, na própria vista.
 * unidades: mm e graus.
 * campos:
 *   quinas: [{ nome, entre: [<face>, <face>], raio, faces }, ...], na chamada de `solidoPelasVistas`.
 *     entre: os dois trechos que se encontram, `<vista>.<trecho>` ou `corte.<nome>`; o mesmo trecho duas vezes são as quinas entre os
 *       lados dele. Entram todas as arestas convexas entre os dois: parta o trecho em dois nomes para arredondar só uma.
 *     raio: o do cilindro que toca as duas faces. faces: quantas faces planas a curva tem (padrão 2, de 1 a 12).
 * a curva é CIRCUNSCRITA: cada face nova toca o cilindro no meio dela, à distância `raio` do eixo, e as arestas entre elas ficam por fora, a
 *   raio / cos(giro / (2 (faces + 1))): 3,5% além do raio na quina de 90 graus com 2 faces e 0,5% com 7. A face vizinha perde
 *   raio (tan(giro / 2) - tan(giro / (2 (faces + 1)))) de largura, 0,73 do raio na de 90 graus com 2 faces.
 * o encontro: onde três quinas chegam ao mesmo vértice, o remendo são planos tangentes à esfera do mesmo raio (nenhum com 1 face, um com 2,
 *   três com 3), e as faixas acabam nele com a largura delas. Por isso as três pedem o mesmo raio e o mesmo número de faces. A quina que
 *   chega sozinha a um vértice acaba na face que a atravessa.
 * devolve: no resultado de `solidoPelasVistas`, as faces novas com os nomes `quina.<nome>.<i>` (da primeira face de `entre` à segunda) e
 *   `encontro.<nome>+<nome>+<nome>`, e `quinas`: [{ nome, raio, faces, arestas: [{ entre, giro, comprimento, contato }], ponta }]. `contato`
 *   é quanto da aresta, em mm, tem o cilindro tocando as duas faces; `ponta`, o maior trecho em que uma faixa afina, em larguras dela.
 * recusas, com a medida: face que não existe; faces que não se encontram em aresta convexa; raio que não cabe (o cilindro não toca uma das
 *   faces, o plano tira material fora da quina, uma face some ou a faixa acaba em ponta), com o raio que serve; encontro de raios
 *   diferentes; quina vizinha que falta, quando nenhum raio serve.
 * exemplo:
 *   solidoPelasVistas({ lado: { trechos: { base: [[0, 0], [800, 0]], fundo: [[800, 0], [800, 700]], tampa: [[800, 700], [0, 700]],
 *     porta: [[0, 700], [0, 0]] } }, frente: { trechos: { base: [[-250, 0], [250, 0]], dir: [[250, 0], [250, 700]],
 *     topo: [[250, 700], [-250, 700]], esq: [[-250, 700], [-250, 0]] } }, planta: { trechos: { porta: [[-250, 0], [250, 0]],
 *     dir: [[250, 0], [250, 800]], fundo: [[250, 800], [-250, 800]], esq: [[-250, 800], [-250, 0]] } },
 *     quinas: [{ nome: 'tampaPorta', entre: ['lado.tampa', 'lado.porta'], raio: 60, faces: 2 },
 *       { nome: 'tampaDir', entre: ['lado.tampa', 'frente.dir'], raio: 60, faces: 2 },
 *       { nome: 'portaDir', entre: ['lado.porta', 'frente.dir'], raio: 60, faces: 2 }] })
 * peça: procedural/familias/carro-lowpoly/camadas.js (o corpo de baixo e a cabine).
 * FIM DA FICHA
 *
 * FICHA cantoArredondado
 * serve: o canto de um desenho 2D arredondado pela mesma conta das quinas do sólido, para a peça que encosta num corpo arredondado
 *   (a tampa, o friso, a lente que dobra o canto) sair com as faces no mesmo plano das dele.
 * quando: a quina corre no eixo livre de uma vista, e o canto está no desenho dela.
 * unidades: mm.
 * campos:
 *   antes: o ponto [a, b] do contorno antes do canto; a chamada é cantoArredondado(antes, canto, depois, { raio, faces }).
 *   canto: o ponto do canto.
 *   depois: o ponto depois do canto.
 *   raio: o do círculo que toca os dois lados.
 *   faces: quantas faces planas a curva tem, de 1 a 12 (padrão 2).
 * devolve: os faces + 1 pontos que tomam o lugar do canto, em ordem. Recusa o raio que passa de um dos dois lados, com o que serve.
 * exemplo:
 *   cantoArredondado([0, 0], [500, 0], [500, 300], { raio: 80, faces: 2 })
 * peça: procedural/familias/carro-lowpoly/detalhes.js (o para-choque e as luzes que dobram o canto).
 * FIM DA FICHA
 *
 * POR QUE PLANOS. O corte por plano acha a quina no corpo antes da união, sem passar pela malha: a faixa tem a largura da conta e o corpo segue
 * de faces planas. O plano não tem fim, e por isso cada corte é conferido: o que ele tira fica entre as duas faces da quina e encosta nela.
 *
 * O ENCONTRO SUJO. Dois defeitos passavam por sólido fechado e zero face fina (2026-12-26): a faixa que segue reta onde a face vizinha se
 * inclina, e acaba num triângulo comprido; e três faixas de raios diferentes no mesmo vértice, que se cortam em lascas. O primeiro é a
 * `ponta`, medida na faixa que saiu; o segundo é recusado antes do corte. A ponta não acusa a faixa que uma face muito inclinada corta em menos de
 * 1,3 largura (um chanfro largo, de 1 face, sobre uma base que recua pouco mede 1), e o que acontece depois da união com outro corpo é de quem une.
 *
 * Função pura, determinística e sem domínio. */

const erro = (texto) => { throw new Error(`solidoPelasVistas: ${texto}`); };
const br = (n) => String(Math.round(n * 1000) / 1000).replace('.', ',');
const graus = (a) => (a * 180) / Math.PI;
const escalar = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vetorial = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
const unitario = (v) => { const L = Math.hypot(...v); return v.map((c) => c / L); };

const MAXIMO_DE_FACES = 12;
/* duas faces com menos que isto de giro, em graus, são a mesma, e não têm quina */
const GIRO_MINIMO = 1;
/* a distância, em mm, até a qual um ponto da malha conta como no plano ou na aresta (a malha sai em float32) */
const NO_PLANO = 0.02;
/* o menor contato do cilindro com cada face, em mm */
const CONTATO_MINIMO = 0.01;
/** O maior trecho em que uma faixa pode afinar no fim, em larguras dela. A meia-esquadria de duas faixas a 45 graus mede 0,95, e a faixa boa mais
    comprida medida em 2026-12-26, 1,17, num pedaço cortado por outro corpo; a que segue reta sobre uma face inclinada mediu de 1,36 a 2, e a
    cortada rente, 16. Com 1,5, o primeiro valor, a saia do corpo em que o defeito foi visto passava com 1,45. */
export const PONTA_MAXIMA = 1.3;
/* a faixa conta como inteira a partir desta fração da largura maior dela */
const INTEIRA = 0.95;

/** Os planos tangentes de uma quina: `{ planos: [{ normal, d }], giro }`, do lado de fora em normal·p > d, da primeira face à segunda. */
export function planosDaQuina([a, b], raio, faces) {
  const cos = Math.max(-1, Math.min(1, escalar(a.normal, b.normal)));
  const giro = Math.acos(cos);
  /* o eixo do cilindro passa a `raio` das duas faces, na bissetriz: com q na aresta, c = q - raio (na + nb) / (1 + cos) */
  const planos = [];
  for (let j = 1; j <= faces; j += 1) {
    const t = j / (faces + 1);
    const [pa, pb] = [Math.sin((1 - t) * giro) / Math.sin(giro), Math.sin(t * giro) / Math.sin(giro)];
    /* normal = pa na + pb nb, e na aresta normal·q = pa da + pb db */
    const normal = a.normal.map((v, e) => pa * v + pb * b.normal[e]);
    const noEixo = pa * a.d + pb * b.d - raio * (pa + pb);
    planos.push({ normal, d: noEixo + raio });
  }
  return { planos, giro };
}

/* os planos do remendo em que três quinas se encontram, tangentes à esfera de `raio` que toca as três faces */
function planosDoEncontro(tres, raio, faces) {
  const [A, B, C] = tres.map((f) => f.normal);
  const det = escalar(A, vetorial(B, C));
  const ds = tres.map((f) => f.d - raio);
  const [bc, ca, ab] = [vetorial(B, C), vetorial(C, A), vetorial(A, B)];
  const centro = [0, 1, 2].map((e) => (ds[0] * bc[e] + ds[1] * ca[e] + ds[2] * ab[e]) / det);
  const n = faces + 1;
  const planos = [];
  for (let i = 1; i < n; i += 1) for (let j = 1; i + j < n; j += 1) {
    const normal = unitario([0, 1, 2].map((e) => i * A[e] + j * B[e] + (n - i - j) * C[e]));
    planos.push({ normal, d: escalar(normal, centro) + raio });
  }
  return planos;
}

/** O canto de um contorno 2D arredondado pela conta das quinas do sólido (FICHA cantoArredondado). */
export function cantoArredondado(antes, canto, depois, { raio, faces = 2 } = {}) {
  const recusar = (texto) => { throw new Error(`cantoArredondado: ${texto}`); };
  const ponto = (p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite);
  if (![antes, canto, depois].every(ponto)) recusar('esperados três pontos [a, b] finitos: o de antes, o canto e o de depois');
  if (!(Number.isFinite(raio) && raio > 0)) recusar(`raio: recebido ${JSON.stringify(raio)}; esperado um número maior que zero, em mm`);
  if (!Number.isInteger(faces) || faces < 1 || faces > MAXIMO_DE_FACES) recusar(`faces: recebido ${JSON.stringify(faces)}; esperado um inteiro de 1 a ${MAXIMO_DE_FACES}`);
  const [u, w] = [[canto[0] - antes[0], canto[1] - antes[1]], [depois[0] - canto[0], depois[1] - canto[1]]];
  const [Lu, Lw] = [Math.hypot(...u), Math.hypot(...w)];
  const giro = Math.atan2(u[0] * w[1] - u[1] * w[0], u[0] * w[0] + u[1] * w[1]);
  if (!(Lu > 0 && Lw > 0) || Math.abs(graus(giro)) < GIRO_MINIMO || Math.abs(graus(giro)) > 180 - GIRO_MINIMO) recusar(`o contorno vira ${br(graus(giro))} graus no ponto [${canto.map(br).join('; ')}]; não há canto a arredondar`);
  const tangente = raio * Math.tan(Math.abs(giro) / 2);
  const menor = Math.min(Lu, Lw);
  if (tangente > menor + 1e-9) recusar(`o raio de ${br(raio)} mm pede ${br(tangente)} mm de cada lado do canto, e o menor lado tem ${br(menor)}; serve até ${br(Math.floor((menor / Math.tan(Math.abs(giro) / 2)) * 10) / 10)} mm`);
  /* os encontros das tangentes seguidas: o primeiro a tan(giro / 2(faces + 1)) raio além do ponto de tangência */
  const passo = giro / (faces + 1);
  const lado = 2 * raio * Math.tan(Math.abs(passo) / 2);
  const du = [u[0] / Lu, u[1] / Lu];
  let p = [canto[0] - du[0] * (tangente - lado / 2), canto[1] - du[1] * (tangente - lado / 2)];
  const pontos = [p];
  for (let j = 1; j <= faces; j += 1) {
    const [c, s] = [Math.cos(passo * j), Math.sin(passo * j)];
    p = [p[0] + lado * (du[0] * c - du[1] * s), p[1] + lado * (du[0] * s + du[1] * c)];
    pontos.push(p);
  }
  return pontos;
}

/* as quinas lidas, com o nome, o raio e o número de faces conferidos */
function lerQuinas(quinas, nomesDasFaces) {
  if (!Array.isArray(quinas)) erro(`quinas: recebido ${typeof quinas}; esperada uma lista [{ nome, entre: [<face>, <face>], raio, faces }]`);
  const vistos = new Set();
  return quinas.map((q, k) => {
    const { nome, entre, raio, faces = 2 } = q ?? {};
    if (typeof nome !== 'string' || !nome || /[.+]/.test(nome)) erro(`quinas[${k}]: esperado um nome de texto sem ponto nem +, recebido ${JSON.stringify(nome)}`);
    if (vistos.has(nome)) erro(`quinas[${k}]: o nome ${nome} já foi usado; cada quina tem nome próprio, que vai às faces novas`);
    vistos.add(nome);
    if (!Array.isArray(entre) || entre.length !== 2 || !entre.every((f) => typeof f === 'string')) erro(`quina ${nome}: entre: esperados os nomes das duas faces que se encontram, ['<vista>.<trecho>', '<vista>.<trecho>'], recebido ${JSON.stringify(entre)}`);
    if (!(Number.isFinite(raio) && raio > 0)) erro(`quina ${nome}: raio: recebido ${JSON.stringify(raio)}; esperado um número maior que zero, em mm`);
    if (!Number.isInteger(faces) || faces < 1 || faces > MAXIMO_DE_FACES) erro(`quina ${nome}: faces: recebido ${JSON.stringify(faces)}; esperado um inteiro de 1 a ${MAXIMO_DE_FACES}`);
    for (const f of entre) if (!nomesDasFaces.includes(f)) erro(`quina ${nome}: a face ${f} não existe neste corpo; as que têm face são ${nomesDasFaces.join(', ')}`);
    return { nome, entre, raio, faces };
  });
}

/* as arestas convexas da malha entre faces de planos diferentes: { a, b (planos), pontos: [p, q] }, com `a` à esquerda de p a q */
function arestasConvexas(malha, planoDe) {
  const dono = new Map();
  malha.triangulos.forEach((t, i) => t.forEach((k, j) => dono.set(`${k},${t[(j + 1) % 3]}`, i)));
  const saida = [];
  malha.triangulos.forEach((t, i) => t.forEach((k, j) => {
    const l = t[(j + 1) % 3];
    const o = dono.get(`${l},${k}`);
    if (k > l || o === undefined) return;
    const [a, b] = [planoDe[malha.ids[i]], planoDe[malha.ids[o]]];
    if (a === b) return;
    const [p, q] = [malha.vertices[k], malha.vertices[l]];
    const convexa = escalar(vetorial(a.normal, b.normal), [q[0] - p[0], q[1] - p[1], q[2] - p[2]]) > 0;
    saida.push({ a, b, idA: malha.ids[i], idB: malha.ids[o], convexa, pontos: [p, q] });
  }));
  return saida;
}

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
    if (pts.length === 2) soma += Math.hypot(pts[0][0] - pts[1][0], pts[0][1] - pts[1][1], pts[0][2] - pts[1][2]);
  }
  return soma;
}

/**
 * Quanto uma faixa plana afina no fim dela, em larguras: de cada ponta, a distância até onde ela tem a largura inteira, no eixo `u`. A que acaba
 * reta mede 0, a meia-esquadria de 45 graus, 1, e a que acaba num triângulo comprido, quantas larguras ele tem de altura.
 * @param {number[][][]} tris os triângulos da faixa, cada um com três pontos [x, y, z]
 */
export function pontaDaFaixa(tris, u) {
  const ss = [...new Set(tris.flat().map((p) => Math.round(escalar(p, u) * 1e4) / 1e4))].sort((a, b) => a - b);
  const [inicio, fim] = [ss[0], ss.at(-1)];
  /* a largura é linear entre duas alturas de vértice: medida logo dentro de cada trecho */
  const amostras = ss.slice(1).flatMap((s, i) => { const [p, q] = [ss[i], s]; const e = (q - p) * 1e-3; return [[p, larguraEm(tris, u, p + e)], [q, larguraEm(tris, u, q - e)]]; });
  const largura = Math.max(...amostras.map(([, w]) => w));
  const ate = (lista, de) => {
    let antes = null;
    for (const [s, w] of lista) {
      if (w >= INTEIRA * largura) return Math.abs((antes && w > antes[1] ? antes[0] + ((s - antes[0]) * (INTEIRA * largura - antes[1])) / (w - antes[1]) : s) - de);
      antes = [s, w];
    }
    return 0;
  };
  return { ponta: Math.max(ate(amostras, inicio), ate([...amostras].reverse(), fim)) / largura, largura };
}

/**
 * Arredonda as `quinas` de um sólido da Manifold: chamada por `solidoPelasVistas`, que dá `entradas` (o plano e o nome de cada face pelo id dela) e
 * `ler(solido)`, a malha { vertices, triangulos, ids, nomes }, com `ids` a entrada de cada triângulo e `nomes`, os de cada id. `entrada(nome)`
 * cria a entrada de uma face nova e devolve o id, e `marcar(solido, id)` a liga à face que o último corte criou. Devolve o sólido novo, e a
 * lista `quinas` da ficha; o de entrada é liberado.
 */
export function arredondarQuinas({ solido, quinas, ler, planos: planoDaEntrada, entrada, marcar }) {
  const malha = ler(solido);
  const nomesDasFaces = [...new Set(Object.values(malha.nomes).flat())];
  const lidas = lerQuinas(quinas, nomesDasFaces);
  if (!lidas.length) return { solido, quinas: [] };

  /* o plano de cada id; os ids do mesmo plano ficam com um só */
  const distintos = [];
  const planoDe = {};
  for (const id of Object.keys(malha.nomes)) {
    const { normal, d } = planoDaEntrada(Number(id));
    let p = distintos.find((o) => escalar(o.normal, normal) > 1 - 1e-9 && Math.abs(o.d - d) < NO_PLANO);
    if (!p) { p = { normal, d, chave: distintos.length, nomes: [] }; distintos.push(p); }
    p.nomes.push(...malha.nomes[id].filter((n) => !p.nomes.includes(n)));
    planoDe[id] = p;
  }
  const triangulosDoPlano = (p) => malha.triangulos.filter((_, i) => planoDe[malha.ids[i]] === p).map((t) => t.map((k) => malha.vertices[k]));

  const todas = arestasConvexas(malha, planoDe);
  /* as arestas de cada quina, um registro por par de planos */
  const arestas = [];
  for (const q of lidas) {
    const [f, g] = q.entre;
    const doPar = todas.filter(({ a, b }) => (a.nomes.includes(f) && b.nomes.includes(g)) || (a.nomes.includes(g) && b.nomes.includes(f)));
    const suas = doPar.filter(({ a, b, convexa }) => convexa && graus(Math.acos(Math.min(1, escalar(a.normal, b.normal)))) >= GIRO_MINIMO);
    if (!suas.length) {
      const concava = doPar.some(({ convexa }) => !convexa);
      const vizinhas = [...new Set(todas.filter(({ convexa, a, b }) => convexa && (a.nomes.includes(f) || b.nomes.includes(f))).flatMap(({ a, b }) => (a.nomes.includes(f) ? b : a).nomes))];
      erro(`quina ${q.nome}: ${f} e ${g} ${concava ? 'se encontram num canto para dentro, que não se arredonda por corte' : 'não se encontram em nenhuma aresta'}; ${f} faz quina com ${vizinhas.join(', ') || 'nenhuma face'}`);
    }
    for (const { a, b, pontos } of suas) {
      const [de, ate] = a.nomes.includes(f) && (f !== g || a.chave < b.chave) ? [a, b] : [b, a];
      let r = arestas.find((x) => x.quina === q && x.planos[0] === de && x.planos[1] === ate);
      const repetida = arestas.find((x) => x.quina !== q && x.planos.includes(de) && x.planos.includes(ate));
      if (repetida) erro(`quina ${q.nome}: a aresta entre ${de.nomes[0]} e ${ate.nomes[0]} já é da quina ${repetida.quina.nome}`);
      if (!r) { r = { quina: q, planos: [de, ate], trechos: [], eixo: unitario(vetorial(de.normal, ate.normal)) }; arestas.push(r); }
      r.trechos.push(pontos);
    }
  }
  for (const r of arestas) r.giro = Math.acos(Math.max(-1, Math.min(1, escalar(r.planos[0].normal, r.planos[1].normal))));

  /* os encontros: três planos com as três quinas pedidas e um vértice da malha nos três */
  const daQuina = (p, q) => arestas.find((r) => r.planos.includes(p) && r.planos.includes(q));
  const encontros = [];
  const pontas = arestas.flatMap((r) => r.trechos.flat());
  for (let i = 0; i < distintos.length; i += 1) for (let j = i + 1; j < distintos.length; j += 1) {
    const ij = daQuina(distintos[i], distintos[j]);
    if (!ij) continue;
    for (let l = j + 1; l < distintos.length; l += 1) {
      const tres = [distintos[i], distintos[j], distintos[l]];
      const suas = [ij, daQuina(tres[1], tres[2]), daQuina(tres[0], tres[2])];
      if (!suas[1] || !suas[2] || Math.abs(escalar(tres[0].normal, vetorial(tres[1].normal, tres[2].normal))) < 1e-3) continue;
      if (!pontas.some((v) => tres.every((p) => Math.abs(escalar(p.normal, v) - p.d) < NO_PLANO))) continue;
      const nomes = [...new Set(suas.map((r) => r.quina.nome))].sort();
      const diferente = suas.find((r) => r.quina.raio !== suas[0].quina.raio || r.quina.faces !== suas[0].quina.faces);
      if (diferente) erro(`as quinas ${nomes.join(', ')} chegam ao mesmo vértice com ${suas.map((r) => `raio ${br(r.quina.raio)} e ${r.quina.faces} faces`).join(', ')}; dê às três o mesmo raio e o mesmo número de faces, ou deixe vivas as que não são iguais`);
      encontros.push({ planos: tres, nome: `encontro.${nomes.join('+')}`, quinas: suas.map((r) => r.quina) });
    }
  }

  /* quanto, em mm, da aresta o cilindro toca as duas faces, com as outras quinas da mesma face tirando a parte delas */
  const noPlano = new Map(distintos.map((p) => [p, null]));
  const contatoDe = (r, raioDe, ativas) => Math.min(...r.planos.map((p, lado) => {
    if (!noPlano.get(p)) noPlano.set(p, triangulosDoPlano(p));
    /* num plano de face, a distância à aresta com o outro plano o é (d - normal·x) / sen(giro) */
    const aAte = (x, aresta, o) => (o.d - escalar(o.normal, x)) / Math.sin(aresta.giro);
    const t = (aresta) => raioDe(aresta.quina) * Math.tan(aresta.giro / 2);
    const outro = r.planos[1 - lado];
    const outras = ativas.filter((x) => x !== r && x.planos.includes(p));
    let soma = 0;
    for (const tri of noPlano.get(p)) {
      const pts = [];
      for (let i = 0; i < 3; i += 1) {
        const [a, b] = [tri[i], tri[(i + 1) % 3]];
        const [sa, sb] = [aAte(a, r, outro) - t(r), aAte(b, r, outro) - t(r)];
        if ((sa < 0) !== (sb < 0)) { const k = sa / (sa - sb); pts.push(a.map((v, e) => v + k * (b[e] - v))); }
      }
      if (pts.length !== 2) continue;
      let [k0, k1] = [0, 1];
      for (const x of outras) {
        const o = x.planos[1 - x.planos.indexOf(p)];
        const [s0, s1] = pts.map((q) => aAte(q, x, o) - t(x));
        if (s0 < 0 && s1 < 0) { k0 = 1; k1 = 0; } else if (s0 < 0) k0 = Math.max(k0, s0 / (s0 - s1)); else if (s1 < 0) k1 = Math.min(k1, s0 / (s0 - s1));
      }
      if (k1 > k0) soma += (k1 - k0) * Math.hypot(...pts[0].map((v, e) => v - pts[1][e]));
    }
    return soma;
  }));

  /* os cortes de um conjunto de quinas, com o raio que `raioDe` dá a cada uma */
  const cortesDe = (ativas, raioDe) => [
    ...arestas.filter((r) => ativas.includes(r.quina)).flatMap((r) => planosDaQuina(r.planos, raioDe(r.quina), r.quina.faces).planos.map((p, j) => ({ ...p, nome: `quina.${r.quina.nome}.${j + 1}`, vizinhos: r.planos, aresta: r }))),
    ...encontros.filter((e) => e.quinas.every((q) => ativas.includes(q))).flatMap((e) => planosDoEncontro(e.planos, raioDe(e.quinas[0]), e.quinas[0].faces).map((p) => ({ ...p, nome: e.nome, vizinhos: e.planos, aresta: null }))),
  ];

  /* o motivo por que um conjunto de raios não cabe, ou o sólido cortado: { motivo, quina } ou { feito, ponta } */
  const tentar = (ativas, raioDe) => {
    const suasArestas = arestas.filter((r) => ativas.includes(r.quina));
    for (const r of suasArestas) {
      const contato = contatoDe(r, raioDe, suasArestas);
      if (contato < CONTATO_MINIMO) return { quina: r.quina, motivo: `a curva não chega a tocar ${r.planos.map((p) => p.nomes[0]).join(' e ')}, que acabam antes de ${br(raioDe(r.quina) * Math.tan(r.giro / 2))} mm da quina` };
    }
    const cortes = cortesDe(ativas, raioDe);
    for (const c of cortes) {
      const fora = solido.trimByPlane(c.normal, c.d);
      const pedacos = fora.isEmpty() ? [] : fora.decompose();
      fora.delete();
      let sobra = 0;
      let solto = false;
      for (const pedaco of pedacos) {
        const g = pedaco.getMesh();
        const vs = Array.from({ length: g.vertProperties.length / g.numProp }, (_, k) => [...g.vertProperties.slice(k * g.numProp, k * g.numProp + 3)]);
        for (const v of vs) for (const p of c.vizinhos) sobra = Math.max(sobra, escalar(p.normal, v) - p.d);
        solto ||= !vs.some((v) => c.vizinhos.every((p) => Math.abs(escalar(p.normal, v) - p.d) < NO_PLANO));
        pedaco.delete();
      }
      const quina = c.aresta?.quina ?? ativas[0];
      if (sobra > 2 * NO_PLANO) return { quina, motivo: `o corpo passa ${br(sobra)} mm para fora do plano de ${c.vizinhos.map((p) => p.nomes[0]).join(' ou ')}, e o corte tiraria essa parte também; faça dela outro corpo` };
      if (solto) return { quina, motivo: `o corte alcança outra parte do corpo, longe de ${c.vizinhos.map((p) => p.nomes[0]).join(' e ')}; faça dela outro corpo` };
    }
    let atual = solido;
    const ids = [];
    for (const c of cortes) {
      const cortado = atual.trimByPlane(c.normal.map((v) => -v), -c.d);
      if (atual !== solido) atual.delete();
      atual = cortado;
      const id = entrada(c.nome, c);
      ids.push(id);
      marcar(atual, id);
    }
    const depois = ler(atual);
    const restam = new Set(Object.values(depois.nomes).flat());
    const recusar = (quina, motivo) => { atual.delete(); return { quina, motivo }; };
    const some = nomesDasFaces.find((n) => !restam.has(n));
    if (some) return recusar(ativas.find((q) => q.entre.includes(some)) ?? ativas.at(-1), `a face ${some} some inteira`);
    const ponta = new Map();
    for (const [k, c] of cortes.entries()) {
      if (!c.aresta) continue;
      const tris = depois.triangulos.filter((_, i) => depois.ids[i] === ids[k]).map((t) => t.map((v) => depois.vertices[v]));
      if (!tris.length) return recusar(c.aresta.quina, `a face ${c.nome} da curva não sobra`);
      const medida = pontaDaFaixa(tris, c.aresta.eixo);
      if (medida.ponta > PONTA_MAXIMA) return recusar(c.aresta.quina, `a faixa entre ${c.aresta.planos.map((p) => p.nomes[0]).join(' e ')} acaba em ponta, afinando por ${br(medida.ponta)} larguras (até ${br(PONTA_MAXIMA)}): ela segue sobre uma face vizinha que se inclina; arredonde também a quina dessa face, com o mesmo raio`);
      ponta.set(c.aresta.quina, Math.max(ponta.get(c.aresta.quina) ?? 0, medida.ponta));
    }
    return { feito: atual, ponta };
  };

  const doPedido = (q) => q.raio;
  const saida = tentar(lidas, doPedido);
  if (saida.motivo) {
    const { quina, motivo } = saida;
    const cabe = (raioDe) => { const r = tentar(lidas, raioDe); r.feito?.delete(); return !r.motivo; };
    /* o maior valor que cabe, por metades, em fração do pedido; as quinas do mesmo encontro mudam juntas */
    const maior = (raioCom) => {
      let [baixo, alto] = [0, 1];
      if (!cabe(raioCom(1 / 64))) return 0;
      baixo = 1 / 64;
      for (let i = 0; i < 12; i += 1) { const m = (baixo + alto) / 2; if (cabe(raioCom(m))) baixo = m; else alto = m; }
      return baixo;
    };
    const juntas = new Set([quina]);
    for (let n = 0; n !== juntas.size;) { n = juntas.size; for (const e of encontros) if (e.quinas.some((q) => juntas.has(q))) e.quinas.forEach((q) => juntas.add(q)); }
    const f = maior((k) => (q) => (juntas.has(q) ? k * q.raio : q.raio));
    const serve = (k) => `${br(Math.floor(k * quina.raio * 10) / 10)} mm${juntas.size > 1 ? ` (com ${[...juntas].filter((q) => q !== quina).map((q) => q.nome).join(', ')}, do mesmo encontro)` : ''}`;
    const g = f || juntas.size === lidas.length ? 0 : maior((k) => (q) => k * q.raio);
    solido.delete();
    erro(`quina ${quina.nome}: o raio de ${br(quina.raio)} mm não cabe: ${motivo}. ${f ? `Serve até ${serve(f)}` : g ? `Com as outras quinas como estão, nenhum raio serve; com todas a ${br(Math.floor(g * 1000) / 10)}% do pedido, serve` : 'Nenhum raio serve neste corpo'}`);
  }
  solido.delete();
  const dasArestas = (q) => arestas.filter((r) => r.quina === q).map((r) => ({
    entre: r.planos.map((p) => p.nomes[0]),
    giro: Math.round(graus(r.giro) * 1e4) / 1e4,
    comprimento: Math.round(r.trechos.reduce((s, [p, o]) => s + Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]), 0) * 1e3) / 1e3,
    contato: Math.round(contatoDe(r, doPedido, arestas) * 1e3) / 1e3,
  }));
  return { solido: saida.feito, quinas: lidas.map((q) => ({ nome: q.nome, raio: q.raio, faces: q.faces, arestas: dasArestas(q), ponta: Math.round(saida.ponta.get(q) * 1e3) / 1e3 })) };
}
