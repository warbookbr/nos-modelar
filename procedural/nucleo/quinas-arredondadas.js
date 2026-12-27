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
 *       lados dele. Entram todas as arestas convexas entre os dois. As que ficam nos mesmos dois planos saem do mesmo corte, mesmo com
 *       nomes diferentes: pedir só uma é recusado, e pedidas todas, com o mesmo raio, cada face nova leva o nome das quinas dela.
 *     raio: o do cilindro que toca as duas faces. faces: quantas faces planas a curva tem (padrão 2, de 1 a 12).
 *     a ordem da lista muda a triangulação, e não a superfície: a mesma lista na mesma ordem dá a mesma malha, byte a byte.
 * a curva é CIRCUNSCRITA: cada face nova toca o cilindro no meio dela, à distância `raio` do eixo, e as arestas entre elas ficam por fora, a
 *   raio / cos(giro / (2 (faces + 1))): 3,5% além do raio na quina de 90 graus com 2 faces e 0,5% com 7. A face vizinha perde
 *   raio (tan(giro / 2) - tan(giro / (2 (faces + 1)))) de largura, 0,73 do raio na de 90 graus com 2 faces.
 * o encontro: onde três quinas chegam ao mesmo vértice, o remendo são planos tangentes à esfera do mesmo raio (nenhum com 1 face, um com 2,
 *   três com 3), e as faixas acabam nele com a largura delas. Por isso as três pedem o mesmo raio e o mesmo número de faces. A quina que
 *   chega sozinha a um vértice acaba na face que a atravessa.
 * devolve: no resultado de `solidoPelasVistas`, as faces novas com os nomes `quina.<nome>.<i>` (da primeira face de `entre` à segunda) e
 *   `encontro.<nome>+<nome>+<nome>`, e `quinas`: [{ nome, raio, faces, arestas: [{ entre, giro, comprimento, contato, eixo, normais }], ponta }]. `contato`
 *   é quanto da aresta, em mm, tem o cilindro tocando as duas faces; `ponta`, o maior trecho em que uma faixa afina, em larguras dela.
 * recusas, com a medida: face que não existe; faces que não se encontram em aresta convexa; raio que não cabe (o cilindro não toca uma das
 *   faces, o plano tira material fora da quina, uma face some ou a faixa acaba em ponta), com o raio que serve, ou a quina vizinha que
 *   falta ou que tem outro raio; raio que dá faixa de menos de 0,04 mm, com o menor que serve; encontro de três raios diferentes.
 * exemplo:
 *   solidoPelasVistas({ lado: { trechos: { base: [[0, 0], [800, 0]], fundo: [[800, 0], [800, 700]], tampa: [[800, 700], [0, 700]],
 *     porta: [[0, 700], [0, 0]] } }, frente: { trechos: { base: [[-250, 0], [250, 0]], dir: [[250, 0], [250, 700]],
 *     topo: [[250, 700], [-250, 700]], esq: [[-250, 700], [-250, 0]] } }, planta: { trechos: { porta: [[-250, 0], [250, 0]],
 *     dir: [[250, 0], [250, 800]], fundo: [[250, 800], [-250, 800]], esq: [[-250, 800], [-250, 0]] } },
 *     quinas: [{ nome: 'tampaPorta', entre: ['lado.tampa', 'lado.porta'], raio: 60, faces: 2 },
 *       { nome: 'tampaDir', entre: ['lado.tampa', 'frente.dir'], raio: 60, faces: 2 },
 *       { nome: 'portaDir', entre: ['lado.porta', 'frente.dir'], raio: 60, faces: 2 }] })
 * peça: procedural/nucleo/quinas-arredondadas.test.mjs (os corpos de prova; numa família, `git grep quinas: -- procedural/familias`).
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
 * peça: procedural/nucleo/quinas-arredondadas.test.mjs (o corpo e a planta dele com os mesmos planos).
 * FIM DA FICHA
 *
 * POR QUE PLANOS. O corte por plano acha a quina no corpo antes da união, sem passar pela malha: a faixa tem a largura da conta e o corpo segue
 * de faces planas. O plano não tem fim, e por isso cada corte é conferido: cada pedaço que ele tira fica entre as duas faces e contém a aresta pedida.
 *
 * O ENCONTRO SUJO. Dois defeitos passavam por sólido fechado e zero face fina (2026-12-26): a faixa que segue reta onde a face vizinha se
 * inclina, e acaba num triângulo comprido; e três faixas de raios diferentes no mesmo vértice, que se cortam em lascas. O primeiro é a
 * `ponta`, medida na faixa que saiu contra a face em que ela afina (`faixa-da-quina.js`); o segundo é recusado antes do corte. Duas quinas de raios
 * diferentes no mesmo vértice passam enquanto nenhuma afina demais. A ponta não acusa a faixa que uma face muito inclinada corta em menos de
 * 1,3 largura (um chanfro largo, de 1 face, sobre uma base que recua pouco mede 1), e o que acontece depois da união com outro corpo é da
 * conferência do corpo pronto (`encontro-das-faixas.js`).
 *
 * Função pura, determinística e sem domínio. */

import { MESMO_RAIO, PONTA_MAXIMA, escalar, finsSujos, menos, normaisDaMalha, pedacosDaMalha, pontaDaFaixa, unitario, vetorial } from './faixa-da-quina.js';

export { PONTA_MAXIMA, pontaDaFaixa };

const erro = (texto) => { throw new Error(`solidoPelasVistas: ${texto}`); };
const br = (n) => String(Math.abs(n) < 1e-3 && n !== 0 ? Number(n.toPrecision(2)) : Math.round(n * 1000) / 1000).replace('.', ',');
const graus = (a) => (a * 180) / Math.PI;

const MAXIMO_DE_FACES = 12;
/* duas faces com menos que isto de giro, em graus, são a mesma, e não têm quina */
const GIRO_MINIMO = 1;
/* a distância, em mm, até a qual um ponto da malha conta como no plano ou na aresta (a malha sai em float32) */
const NO_PLANO = 0.02;
/* o menor contato do cilindro com cada face, em mm */
const CONTATO_MINIMO = 0.01;
/* a menor largura de uma face da curva, em mm: abaixo dela as duas arestas da faixa caem na mesma tolerância */
const FAIXA_MINIMA = 2 * NO_PLANO;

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
  if (!Array.isArray(quinas)) erro(`quinas: recebido ${quinas === null ? 'null' : typeof quinas}; esperada uma lista [{ nome, entre: [<face>, <face>], raio, faces }]`);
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

/* a distância de um ponto ao trecho [p, q] */
function distanciaAoTrecho(v, [p, q]) {
  const [d, w] = [menos(q, p), menos(v, p)];
  const k = Math.max(0, Math.min(1, escalar(d, w) / escalar(d, d)));
  return Math.hypot(...menos(w, d.map((c) => c * k)));
}

/** A largura, em mm, de cada face da curva de uma quina de `giro` radianos: a tangente ao cilindro no meio dela. */
export const larguraDaFaixa = (raio, giro, faces) => 2 * raio * Math.tan(giro / (2 * (faces + 1)));

/* o valor que serve, arredondado para baixo na casa que a pessoa usa */
const paraBaixo = (raio) => { const casa = raio >= 10 ? 10 : raio >= 1 ? 100 : 1e4; return Math.floor(raio * casa) / casa; };

/**
 * Arredonda as `quinas` de um sólido da Manifold: chamada por `solidoPelasVistas`, que dá `planos(id)`, o plano de cada entrada, e `ler(solido)`, a
 * malha { vertices, triangulos, ids, nomes }, com `ids` a entrada de cada triângulo e `nomes`, os de cada id. `entrada(nomes, plano)` cria a entrada
 * de uma face nova e devolve o id, e `marcar(solido, id)` a liga à face que o último corte criou. Devolve o sólido novo, e a lista `quinas` da
 * ficha; o de entrada é liberado.
 */
export function arredondarQuinas({ solido, quinas, ler, planos: planoDaEntrada, entrada, marcar }) {
  const malha = ler(solido);
  const nomesDasFaces = [...new Set(Object.values(malha.nomes).flat())];
  const lidas = lerQuinas(quinas, nomesDasFaces);
  if (!lidas.length) return { solido, quinas: [] };

  /* o plano de cada id; os ids do mesmo plano ficam com um só, mas cada face guarda os nomes dela */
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
  const giroEntre = (a, b) => Math.acos(Math.max(-1, Math.min(1, escalar(a.normal, b.normal))));
  /* as arestas de cada quina, um registro por par de planos: { planos, quinas, quina (a primeira), trechos: [{ pontos, quina, entre }], eixo, giro } */
  const arestas = [];
  const donas = new Map();
  for (const q of lidas) {
    const [f, g] = q.entre;
    const tem = (id, nome) => malha.nomes[id].includes(nome);
    const doPar = todas.filter(({ idA, idB }) => (tem(idA, f) && tem(idB, g)) || (tem(idA, g) && tem(idB, f)));
    const suas = doPar.filter(({ a, b, convexa }) => convexa && graus(giroEntre(a, b)) >= GIRO_MINIMO);
    if (!suas.length) {
      const deitada = doPar.find(({ a, b }) => graus(giroEntre(a, b)) < GIRO_MINIMO);
      const vizinhas = [...new Set(todas.filter(({ convexa, idA, idB }) => convexa && (tem(idA, f) || tem(idB, f))).flatMap(({ idA, idB }) => malha.nomes[tem(idA, f) ? idB : idA]))];
      const porque = deitada ? `se encontram com ${br(graus(giroEntre(deitada.a, deitada.b)))} graus de giro, e abaixo de ${GIRO_MINIMO} as duas contam como a mesma face`
        : doPar.length ? 'se encontram num canto para dentro, que não se arredonda por corte' : 'não se encontram em nenhuma aresta';
      erro(`quina ${q.nome}: ${f} e ${g} ${porque}; ${f} faz quina com ${vizinhas.join(', ') || 'nenhuma face'}`);
    }
    for (const aresta of suas) {
      const { a, b, idA, idB, pontos } = aresta;
      const direta = tem(idA, f) && tem(idB, g) && (f !== g || a.chave < b.chave);
      const [de, ate] = direta ? [a, b] : [b, a];
      const entre = (direta ? [idA, idB] : [idB, idA]).map((id) => malha.nomes[id][0]);
      if (donas.has(aresta)) erro(`quina ${q.nome}: a aresta entre ${entre.join(' e ')} já é da quina ${donas.get(aresta).nome}`);
      donas.set(aresta, q);
      let r = arestas.find((x) => x.planos.includes(de) && x.planos.includes(ate));
      if (r && (r.quina.raio !== q.raio || r.quina.faces !== q.faces)) erro(`as quinas ${r.quina.nome} e ${q.nome} ficam nos mesmos dois planos, e o corte de uma arredonda a outra; dê às duas o mesmo raio e o mesmo número de faces (vieram raio ${br(r.quina.raio)} e ${r.quina.faces} faces, e raio ${br(q.raio)} e ${q.faces} faces)`);
      if (!r) { r = { quina: q, quinas: [], planos: [de, ate], trechos: [], eixo: unitario(vetorial(de.normal, ate.normal)), giro: giroEntre(de, ate) }; arestas.push(r); }
      if (!r.quinas.includes(q)) r.quinas.push(q);
      r.trechos.push({ pontos, quina: q, entre });
    }
  }
  /* o plano do corte segue pelas faces do mesmo plano: a aresta que ele também arredondaria tem de ter sido pedida */
  for (const r of arestas) {
    const outra = todas.find((x) => x.convexa && !donas.has(x) && r.planos.includes(x.a) && r.planos.includes(x.b));
    if (outra) erro(`quina ${r.quina.nome}: a aresta entre ${malha.nomes[outra.idA][0]} e ${malha.nomes[outra.idB][0]} está nos mesmos dois planos da pedida, e o corte a arredonda também; peça as duas, com o mesmo raio`);
  }

  /* os encontros: três planos com as três quinas pedidas e um vértice da malha nos três */
  const daQuina = (p, q) => arestas.find((r) => r.planos.includes(p) && r.planos.includes(q));
  const encontros = [];
  const pontas = arestas.flatMap((r) => r.trechos.flatMap((t) => t.pontos));
  for (let i = 0; i < distintos.length; i += 1) for (let j = i + 1; j < distintos.length; j += 1) {
    const ij = daQuina(distintos[i], distintos[j]);
    if (!ij) continue;
    for (let l = j + 1; l < distintos.length; l += 1) {
      const tres = [distintos[i], distintos[j], distintos[l]];
      const suas = [ij, daQuina(tres[1], tres[2]), daQuina(tres[0], tres[2])];
      if (!suas[1] || !suas[2] || Math.abs(escalar(tres[0].normal, vetorial(tres[1].normal, tres[2].normal))) < 1e-3) continue;
      const vertice = pontas.find((v) => tres.every((p) => Math.abs(escalar(p.normal, v) - p.d) < NO_PLANO));
      if (!vertice) continue;
      const noVertice = suas.map((r) => (r.trechos.find((t) => t.pontos.some((p) => Math.hypot(...menos(p, vertice)) < NO_PLANO)) ?? r.trechos[0]).quina);
      const nomes = [...new Set(noVertice.map((q) => q.nome))].sort();
      if (noVertice.some((q) => q.raio !== noVertice[0].raio || q.faces !== noVertice[0].faces)) erro(`as quinas ${nomes.join(', ')} chegam ao mesmo vértice com ${noVertice.map((q) => `raio ${br(q.raio)} e ${q.faces} faces em ${q.nome}`).join(', ')}; dê às três o mesmo raio e o mesmo número de faces, ou deixe vivas as que não são iguais`);
      encontros.push({ planos: tres, nome: `encontro.${nomes.join('+')}`, quinas: suas.map((r) => r.quina), vertice });
    }
  }

  /* quanto, em mm, da aresta o cilindro toca as duas faces, com as outras quinas da mesma face tirando a parte delas */
  const noPlano = new Map();
  const contatoDe = (r, raioDe) => Math.min(...r.planos.map((p, lado) => {
    if (!noPlano.has(p)) noPlano.set(p, triangulosDoPlano(p));
    /* num plano de face, a distância à aresta com o outro plano o é (d - normal·x) / sen(giro) */
    const aAte = (x, aresta, o) => (o.d - escalar(o.normal, x)) / Math.sin(aresta.giro);
    const t = (aresta) => raioDe(aresta.quina) * Math.tan(aresta.giro / 2);
    const outro = r.planos[1 - lado];
    const outras = arestas.filter((x) => x !== r && x.planos.includes(p));
    let soma = 0;
    for (const tri of noPlano.get(p)) {
      const pts = [];
      for (let i = 0; i < 3; i += 1) {
        const [a, b] = [tri[i], tri[(i + 1) % 3]];
        const [sa, sb] = [aAte(a, r, outro) - t(r), aAte(b, r, outro) - t(r)];
        if ((sa < 0) !== (sb < 0)) { const k = sa / (sa - sb); pts.push(a.map((v, e) => v + k * (b[e] - v))); }
      }
      if (pts.length !== 2) continue;
      /* o que cada outra curva tira: do pé dela até a aresta dela, e não o que fica do outro lado, num canto para dentro */
      const tirados = [];
      for (const x of outras) {
        const o = x.planos[1 - x.planos.indexOf(p)];
        const [s0, s1] = pts.map((q) => aAte(q, x, o));
        const [a, b] = [-NO_PLANO, t(x)];
        if (Math.abs(s1 - s0) < 1e-9) { if (s0 >= a && s0 < b) tirados.push([0, 1]); continue; }
        const ks = [(a - s0) / (s1 - s0), (b - s0) / (s1 - s0)].sort((m, n) => m - n);
        const [k0, k1] = [Math.max(0, ks[0]), Math.min(1, ks[1])];
        if (k1 > k0) tirados.push([k0, k1]);
      }
      let [livre, ate] = [1, 0];
      for (const [k0, k1] of tirados.sort((m, n) => m[0] - n[0])) { if (k1 > ate) { livre -= k1 - Math.max(k0, ate); ate = k1; } }
      soma += Math.max(0, livre) * Math.hypot(...menos(pts[0], pts[1]));
    }
    return soma;
  }));
  const semContato = (raioDe) => {
    for (const r of arestas) if (contatoDe(r, raioDe) < CONTATO_MINIMO) return { quina: r.quina, motivo: `a curva não chega a tocar ${r.trechos[0].entre.join(' e ')}, que acabam antes de ${br(raioDe(r.quina) * Math.tan(r.giro / 2))} mm da quina` };
    return null;
  };

  /* os cortes, com o raio que `raioDe` dá a cada quina */
  const cortesDe = (raioDe) => [
    ...arestas.flatMap((r) => planosDaQuina(r.planos, raioDe(r.quina), r.quina.faces).planos.map((p, j) => ({ ...p, nomes: r.quinas.map((q) => `quina.${q.nome}.${j + 1}`), vizinhos: r.planos, aresta: r, quina: r.quina }))),
    ...encontros.flatMap((e) => planosDoEncontro(e.planos, raioDe(e.quinas[0]), e.quinas[0].faces).map((p) => ({ ...p, nomes: [e.nome], vizinhos: e.planos, aresta: null, vertice: e.vertice, quina: e.quinas[0] }))),
  ];

  /* por que o fim de uma faixa está sujo: a face que falta arredondar, ou a quina vizinha de outro raio */
  const motivoDaPonta = (r, { afina, vizinho }, depois, daFace, raioDe) => {
    const inicio = `a faixa entre ${r.trechos[0].entre.join(' e ')} acaba em ponta, afinando por ${br(afina)} larguras (até ${br(PONTA_MAXIMA)})`;
    const id = depois.ids[vizinho];
    const outra = daFace.get(id)?.aresta;
    if (outra) return { motivo: `${inicio}: ela encontra a da quina ${outra.quina.nome}, de raio ${br(raioDe(outra.quina))}; dê às duas o mesmo raio`, vizinha: outra.quina };
    if (vizinho === undefined || !planoDe[id]) return { motivo: inicio };
    const c = planoDe[id];
    const [segue, fica] = [...r.planos].sort((a, b) => escalar(b.normal, c.normal) - escalar(a.normal, c.normal));
    const falta = todas.find((x) => x.convexa && [x.a, x.b].includes(c) && [x.a, x.b].includes(fica));
    const nomeDe = (p) => (p === c ? depois.nomes[id][0] : r.trechos[0].entre[r.planos.indexOf(p)]);
    return { motivo: `${inicio}: ela segue reta sobre ${nomeDe(c)}, que se inclina ${br(graus(giroEntre(segue, c)))} graus em relação a ${nomeDe(segue)}${falta ? `; arredonde também a quina entre ${nomeDe(c)} e ${nomeDe(fica)}, com o mesmo raio` : ''}` };
  };

  /* se um conjunto de raios cabe: { motivo, quina, vizinha? }, ou o sólido cortado: { feito, ponta } */
  const tentar = (raioDe) => {
    const curto = semContato(raioDe);
    if (curto) return curto;
    const cortes = cortesDe(raioDe);
    for (const c of cortes) {
      const fora = solido.trimByPlane(c.normal, c.d);
      const pedacos = fora.isEmpty() ? [] : fora.decompose();
      fora.delete();
      const pior = { sobra: 0, plano: null };
      let solto = null;
      for (const pedaco of pedacos) {
        const g = pedaco.getMesh();
        const vs = Array.from({ length: g.vertProperties.length / g.numProp }, (_, k) => [...g.vertProperties.slice(k * g.numProp, k * g.numProp + 3)]);
        for (const v of vs) for (const p of c.vizinhos) { const s = escalar(p.normal, v) - p.d; if (s > pior.sobra) { pior.sobra = s; pior.plano = p; } }
        /* o pedaço tem de conter um trecho da aresta pedida, ou o vértice do remendo; e nada mais dele toca a reta dela */
        const naReta = vs.filter((v) => c.vizinhos.every((p) => Math.abs(escalar(p.normal, v) - p.d) < NO_PLANO));
        /* o ponto a NO_PLANO dos dois planos fica mais longe da reta quanto mais raso o giro */
        const naQuina = (v) => (c.aresta ? c.aresta.trechos.some((t) => distanciaAoTrecho(v, t.pontos) < (2 * NO_PLANO) / Math.sin(c.aresta.giro)) : Math.hypot(...menos(v, c.vertice)) < 2 * NO_PLANO);
        solto ??= naReta.length ? naReta.find((v) => !naQuina(v)) ?? null : vs[0];
        pedaco.delete();
      }
      const entre = c.aresta ? c.aresta.trechos[0].entre : c.vizinhos.map((p) => p.nomes[0]);
      if (pior.sobra > 2 * NO_PLANO) return { quina: c.quina, motivo: `o corpo passa ${br(pior.sobra)} mm para fora do plano de ${entre[c.vizinhos.indexOf(pior.plano)]}, e o corte tiraria essa parte também; faça dela outro corpo` };
      if (solto) return { quina: c.quina, motivo: `o corte alcança outra parte do corpo, em [${solto.map(br).join('; ')}], longe da quina entre ${entre.join(' e ')}; faça dela outro corpo` };
    }
    let atual = solido;
    const daFace = new Map();
    for (const c of cortes) {
      const cortado = atual.trimByPlane(c.normal.map((v) => -v), -c.d);
      if (atual !== solido) atual.delete();
      atual = cortado;
      const id = entrada(c.nomes, c);
      daFace.set(id, c);
      marcar(atual, id);
    }
    const depois = ler(atual);
    const restam = new Set(Object.values(depois.nomes).flat());
    const recusar = (quina, porque) => { atual.delete(); return { quina, ...porque }; };
    const some = nomesDasFaces.find((n) => !restam.has(n));
    if (some) return recusar(lidas.find((q) => q.entre.includes(some)) ?? lidas.at(-1), { motivo: `a face ${some} some inteira` });
    const semFace = cortes.find((c) => c.aresta && !restam.has(c.nomes[0]));
    if (semFace) return recusar(semFace.quina, { motivo: `a face ${semFace.nomes[0]} da curva não sobra` });
    const normais = normaisDaMalha(depois);
    const ponta = new Map();
    for (const pedaco of pedacosDaMalha({ triangulos: depois.triangulos, faceDoTriangulo: depois.ids })) {
      const c = daFace.get(pedaco.face);
      if (!c?.aresta) continue;
      const largura = larguraDaFaixa(raioDe(c.quina), c.aresta.giro, c.quina.faces);
      const relacao = (t) => {
        const o = daFace.get(depois.ids[t]);
        if (!o) return null;
        if (!o.aresta) return 'igual';
        if (o.aresta === c.aresta) return 'irma';
        return Math.abs(raioDe(o.quina) / raioDe(c.quina) - 1) <= MESMO_RAIO ? 'igual' : 'outra';
      };
      const [sujo] = finsSujos(pedaco, depois, normais, { u: c.aresta.eixo, largura, relacao });
      if (sujo) return recusar(c.quina, motivoDaPonta(c.aresta, sujo, depois, daFace, raioDe));
      const medida = pontaDaFaixa(pedaco.tris.map((t) => depois.triangulos[t].map((k) => depois.vertices[k])), c.aresta.eixo, largura).ponta;
      for (const q of c.aresta.quinas) ponta.set(q, Math.max(ponta.get(q) ?? 0, medida));
    }
    return { feito: atual, ponta };
  };

  /* o menor raio de cada quina: abaixo dele a faixa é mais estreita que a precisão da malha */
  const minimoDe = (q) => Math.max(...arestas.filter((r) => r.quinas.includes(q)).map((r) => FAIXA_MINIMA / larguraDaFaixa(1, r.giro, q.faces)));
  for (const q of lidas) if (q.raio < minimoDe(q)) erro(`quina ${q.nome}: o raio de ${br(q.raio)} mm é pequeno demais: cada face da curva sairia com menos de ${br(FAIXA_MINIMA)} mm, que a malha não distingue. Serve a partir de ${br(Math.ceil(minimoDe(q) * 1e3) / 1e3)} mm`);

  const doPedido = (q) => q.raio;
  const saida = tentar(doPedido);
  if (saida.motivo) {
    const { quina } = saida;
    let ultima = saida;
    const cabe = (raioDe) => { const r = tentar(raioDe); r.feito?.delete(); if (r.motivo) ultima = r; return !r.motivo; };
    /* o maior valor que cabe, em fração do pedido, entre o menor raio e ele. O contato do cilindro, que não corta nada, dá o teto; o corte só confere
       daí para baixo */
    const maior = (raioCom, kMinimo) => {
      let teto = 1;
      while (teto > kMinimo && semContato(raioCom(teto))) teto /= 2;
      if (teto < 1) { let alto = 2 * teto; for (let i = 0; i < 40; i += 1) { const m = (teto + alto) / 2; if (semContato(raioCom(m))) alto = m; else teto = m; } }
      if (teto <= kMinimo) return 0;
      if (cabe(raioCom(teto))) return teto;
      let [baixo, alto] = [teto / 4, teto];
      while (!cabe(raioCom(Math.max(baixo, kMinimo)))) { if (baixo <= kMinimo) return 0; alto = baixo; baixo /= 4; }
      baixo = Math.max(baixo, kMinimo);
      for (let i = 0; i < 12; i += 1) { const m = (baixo + alto) / 2; if (cabe(raioCom(m))) baixo = m; else alto = m; }
      return baixo;
    };
    const juntas = new Set([quina]);
    const grupos = [...encontros, ...arestas].map((x) => x.quinas);
    for (let n = 0; n !== juntas.size;) { n = juntas.size; for (const g of grupos) if (g.some((q) => juntas.has(q))) g.forEach((q) => juntas.add(q)); }
    const kMinimo = (qs) => Math.max(...[...qs].map((q) => minimoDe(q) / q.raio));
    const f = maior((k) => (q) => (juntas.has(q) ? k * q.raio : q.raio), kMinimo(juntas));
    const comQuem = [...juntas].filter((q) => q !== quina).map((q) => q.nome).sort();
    let resposta;
    if (f) resposta = `Serve até ${br(paraBaixo(f * quina.raio))} mm${comQuem.length ? ` (com ${comQuem.join(', ')}, do mesmo encontro ou do mesmo plano)` : ''}`;
    else {
      const { vizinha, motivo } = ultima;
      const igual = vizinha && cabe((q) => (q === vizinha || juntas.has(q) ? quina.raio : q.raio));
      const g = igual || juntas.size === lidas.length ? 0 : maior((k) => (q) => k * q.raio, kMinimo(lidas));
      resposta = igual ? `A causa é a vizinha: com a quina ${vizinha.nome} também a ${br(quina.raio)} mm, serve`
        : g ? `Com as outras quinas como estão, nenhum raio menor serve; com todas a ${br(Math.floor(g * 1000) / 10)}% do pedido, serve`
          : `Nenhum raio menor serve com estas quinas${motivo && motivo !== saida.motivo && ultima.quina !== quina ? `: na ${ultima.quina.nome}, ${motivo}` : ''}`;
    }
    solido.delete();
    erro(`quina ${quina.nome}: o raio de ${br(quina.raio)} mm não cabe: ${saida.motivo}. ${resposta}`);
  }
  solido.delete();
  const em6 = (v) => v.map((c) => Math.round(c * 1e6) / 1e6 + 0);
  const dasArestas = (q) => arestas.filter((r) => r.quinas.includes(q)).map((r) => {
    const seus = r.trechos.filter((t) => t.quina === q);
    return {
      entre: seus[0].entre,
      giro: Math.round(graus(r.giro) * 1e4) / 1e4,
      comprimento: Math.round(seus.reduce((s, { pontos: [p, o] }) => s + Math.hypot(...menos(p, o)), 0) * 1e3) / 1e3,
      contato: Math.round(contatoDe(r, doPedido) * 1e3) / 1e3,
      eixo: em6(r.eixo),
      normais: planosDaQuina(r.planos, q.raio, q.faces).planos.map((p) => em6(p.normal)),
    };
  });
  return { solido: saida.feito, quinas: lidas.map((q) => ({ nome: q.nome, raio: q.raio, faces: q.faces, arestas: dasArestas(q), ponta: Math.round(saida.ponta.get(q) * 1e3) / 1e3 })) };
}
