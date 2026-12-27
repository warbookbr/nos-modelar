/* solido.js — o sólido do carro low poly de base: cada camada de `camadas.js` é uma chamada de `solidoPelasVistas` (o
   ajudante do núcleo), a carroceria é a união delas pela Manifold, com cada face levando o nome da camada e do trecho que
   a gerou, e as quatro rodas são sólidos à parte, postos nos centros das rodas do esqueleto. Os seis vidros (`vidros.js`)
   são sólidos à parte também, cada um uma chamada do ajudante: no rebaixado rente, o escolhido, a carroceria perde o recorte de
   cada um e o vidro o enche, com a face de fora no plano da estufa; na placa, o ensaio que perdeu, ficam sobre a estufa por fora.

   A união guarda a identidade das faces pelo faceID, como o ajudante: cada face de cada interseção entra com um faceID
   próprio, e o que sai nomeia a face da carroceria por `<camada>:<vista>.<trecho>`, com a interseção de onde veio (a chave
   `corpoDeBaixo.caixaDianteira` é a parte `caixaDianteira` da camada `corpoDeBaixo`). A sombra da carroceria em cada vista sai pela `sombrasNasVistas` do
   ajudante, simplificada como a dele, da borda de fora (sem as caixas de roda, camadas de dentro), para `fidelidadeDasVistas` (tools/modelar/prancha/prancha-contra-contornos.mjs) medir
   contra a prancha.
   Função pura e determinística: os mesmos parâmetros dão a mesma malha e a mesma impressão (`impressao`). Não grava malha. */
import { solidoPelasVistas, sombrasNasVistas } from '../../nucleo/lacos-pelas-vistas.js';
import { manifoldCarregada, erroDaCargaDaManifold } from '../../nucleo/manifold.js';
import { LIMITE_DE_FACE_FINA } from '../../nucleo/topologia.js';
import { sha256Hex } from '../../nucleo/sha256.js';
import { camadasDaFamilia } from './camadas.js';
import { vistasDaCacamba } from './cacamba.js';
import { vistasDaBarraEDaCapota, vistasDoVao } from './cabine-aberta.js';
import { interiorDaCabine } from './interior.js';
import { RECUO, TECNICA_DO_VIDRO, TODOS_OS_VIDROS, vistasDosVidros } from './vidros.js';
import { rodaComAro } from './roda.js';
import { vistasDosDetalhes } from './detalhes.js';
import { PARTES_DO_DETALHADO, camadaDetalhada, ehDetalhado } from './detalhado.js';
import { rodaComRaios } from './roda-com-raios.js';

const r4 = (v) => Math.round(v * 1e4) / 1e4;
/* a distância, em mm, em cada eixo, abaixo da qual dois vértices da união são o mesmo */
const SOLDA = 2e-2;
/* a tolerância da união, em mm: a Manifold tira o triângulo de cantos alinhados a menos disso (a fatia sem área entre duas faces
   quase no mesmo plano, que o adaptador da bancada recusa), movendo a superfície menos que isso */
const TOLERANCIA_DA_UNIAO = 0.01;
const erro = (texto) => { throw new Error(`carro-lowpoly: ${texto}`); };

/* a régua das lascas (tools/modelar/lascas-da-malha.mjs): a área do triângulo sobre o quadrado da maior aresta */
const subtrair = (p, q) => [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
const vetorial = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
function razao(a, b, c) {
  const area = Math.hypot(...vetorial(subtrair(a, b), subtrair(a, c))) / 2;
  const L = Math.max(Math.hypot(...subtrair(a, b)), Math.hypot(...subtrair(b, c)), Math.hypot(...subtrair(c, a)));
  return L > 0 ? area / (L * L) : 0;
}
/** Quantos triângulos de uma malha são finos pela régua. */
export const facesFinas = ({ vertices, triangulos }) => triangulos.filter((t) => razao(...t.map((k) => vertices[k])) < LIMITE_DE_FACE_FINA).length;
/* quanto as normais dos dois triângulos de uma aresta podem divergir para a troca da diagonal: só dentro de uma face plana */
const PLANO_DA_TROCA = 1e-6;
const MAXIMO_DE_PASSADAS = 200;

/**
 * Troca a diagonal entre dois triângulos da mesma face plana quando o pior dos dois melhora pela régua das lascas, até nenhuma
 * troca melhorar. A união triangula cada face em leque a partir de um canto, e numa face comprida e estreita (o chanfro do
 * ombro, a tampa atrás do vidro traseiro) o vértice que um recorte põe numa borda vira lasca, embora a face tenha triangulação
 * sem ela. A troca não move vértice nem muda a borda da face: a casca, o volume e a sombra são os mesmos. Cada troca aumenta a
 * lista ordenada das razões, então a busca acaba; a ordem é a dos triângulos, determinística. Muda `triangulos` no lugar e
 * devolve quantas trocas fez.
 */
export function trocarDiagonais(vertices, triangulos, faceDoTriangulo) {
  const chave = (a, b) => `${a},${b}`;
  const normal = (t) => {
    const [a, b, c] = t.map((k) => vertices[k]);
    const n = vetorial(subtrair(a, b), subtrair(a, c));
    const L = Math.hypot(...n);
    return L > 0 ? n.map((v) => v / L) : null;
  };
  const deAresta = new Map();
  const registrar = (t) => { for (let k = 0; k < 3; k += 1) deAresta.set(chave(triangulos[t][k], triangulos[t][(k + 1) % 3]), t); };
  const esquecer = (t) => { for (let k = 0; k < 3; k += 1) deAresta.delete(chave(triangulos[t][k], triangulos[t][(k + 1) % 3])); };
  triangulos.forEach((_, t) => registrar(t));
  let trocas = 0;
  for (let passada = 0; passada < MAXIMO_DE_PASSADAS; passada += 1) {
    let mudou = false;
    for (let t = 0; t < triangulos.length; t += 1) {
      for (let k = 0; k < 3; k += 1) {
        const [a, b, c] = [triangulos[t][k], triangulos[t][(k + 1) % 3], triangulos[t][(k + 2) % 3]];
        const u = deAresta.get(chave(b, a));
        if (u === undefined || u === t || faceDoTriangulo[u] !== faceDoTriangulo[t]) continue;
        const d = triangulos[u].find((v) => v !== a && v !== b);
        if (d === c || deAresta.has(chave(c, d)) || deAresta.has(chave(d, c))) continue;
        const [n0, n1] = [normal(triangulos[t]), normal(triangulos[u])];
        if (!n0 || !n1 || n0[0] * n1[0] + n0[1] * n1[1] + n0[2] * n1[2] < 1 - PLANO_DA_TROCA) continue;
        const novos = [[a, d, c], [d, b, c]];
        const [m0, m1] = novos.map(normal);
        if (!m0 || !m1 || m0[0] * n0[0] + m0[1] * n0[1] + m0[2] * n0[2] < 1 - PLANO_DA_TROCA || m1[0] * n0[0] + m1[1] * n0[1] + m1[2] * n0[2] < 1 - PLANO_DA_TROCA) continue;
        const antes = Math.min(razao(...triangulos[t].map((v) => vertices[v])), razao(...triangulos[u].map((v) => vertices[v])));
        const depois = Math.min(...novos.map((n) => razao(...n.map((v) => vertices[v]))));
        if (depois <= antes * (1 + 1e-9)) continue;
        esquecer(t); esquecer(u);
        [triangulos[t], triangulos[u]] = novos;
        registrar(t); registrar(u);
        trocas += 1;
        mudou = true;
        break;
      }
    }
    if (!mudou) break;
  }
  return trocas;
}

/* o vértice da borda entre duas faces planas fica na reta dos dois vizinhos dela a menos disto, em mm, para sair */
const COLINEAR = 0.01;

/**
 * Tira da malha cada vértice que fica no meio da aresta entre duas faces planas, na reta dos dois vizinhos dele nessa aresta, quando ele
 * toca uma face marcada (`marcada(face)`), juntando-o ao vizinho (o colapso da aresta). O corte de um plano oblíquo a uma face já
 * triangulada (o afunilamento do canto pelo chanfro do ombro) deixa um vértice onde ele cruza cada diagonal da face, todos na reta do
 * corte, e a face sai em leque com triângulos finos entre dois deles, que nenhuma troca de diagonal desfaz; sem eles, a face é a mesma.
 * O colapso só vale quando não vira nem degenera triângulo e quando os vizinhos comuns dos dois vértices são só os dos dois triângulos
 * da aresta (a casca fica fechada). Determinístico: na ordem dos vértices, até nenhum sair. Devolve a malha nova, com os vértices sem
 * triângulo fora e os outros na ordem de antes.
 */
export function tirarColineares(vertices, triangulos, faceDoTriangulo, marcada) {
  let tris = triangulos.map((t) => [...t]);
  let faces = [...faceDoTriangulo];
  const normal = (t) => {
    const [a, b, c] = t.map((k) => vertices[k]);
    const n = vetorial(subtrair(a, b), subtrair(a, c));
    const L = Math.hypot(...n);
    return L > 0 ? n.map((v) => v / L) : null;
  };
  const escalar = (u, w) => u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
  for (let passada = 0; passada < MAXIMO_DE_PASSADAS; passada += 1) {
    const incidentes = vertices.map(() => []);
    tris.forEach((t, i) => t.forEach((k) => incidentes[k].push(i)));
    let mudou = false;
    for (let v = 0; v < vertices.length && !mudou; v += 1) {
      const meus = incidentes[v];
      if (!meus.length || !meus.some((i) => marcada(faces[i]))) continue;
      /* os triângulos de v em planos: dois, cada um plano */
      const normais = meus.map((i) => normal(tris[i]));
      if (normais.some((n) => !n)) continue;
      const grupo = [];
      const planos = [];
      meus.forEach((i, k) => {
        const g = planos.findIndex((n) => escalar(n, normais[k]) > 1 - 1e-4);
        if (g >= 0) grupo.push(g); else { planos.push(normais[k]); grupo.push(planos.length - 1); }
      });
      if (planos.length !== 2) continue;
      /* os vizinhos de v na aresta entre os dois planos */
      const deGrupo = new Map(meus.map((i, k) => [i, grupo[k]]));
      const daAresta = new Map();
      for (const i of meus) tris[i].forEach((k, j) => daAresta.set(`${k},${tris[i][(j + 1) % 3]}`, i));
      const vincos = [];
      for (const i of meus) tris[i].forEach((k, j) => {
        const x = tris[i][(j + 1) % 3];
        if (k !== v) return;
        const outro = daAresta.get(`${x},${v}`);
        if (outro !== undefined && deGrupo.get(outro) !== deGrupo.get(i)) vincos.push(x);
      });
      if (vincos.length !== 2) continue;
      const [a, b] = vincos;
      const ab = subtrair(vertices[a], vertices[b]);
      const av = subtrair(vertices[a], vertices[v]);
      const t = escalar(av, ab) / escalar(ab, ab);
      if (!(t > 0 && t < 1)) continue;
      const fora = Math.hypot(...vetorial(ab, av)) / Math.hypot(...ab);
      if (fora > COLINEAR) continue;
      const vizinhos = (k) => new Set(incidentes[k].flatMap((i) => tris[i]).filter((x) => x !== k));
      for (const alvo of [a, b]) {
        const daAresta2 = meus.filter((i) => tris[i].includes(alvo));
        if (daAresta2.length !== 2) continue;
        const terceiros = new Set(daAresta2.map((i) => tris[i].find((x) => x !== v && x !== alvo)));
        const comuns = [...vizinhos(v)].filter((x) => vizinhos(alvo).has(x));
        if (comuns.length !== terceiros.size || !comuns.every((x) => terceiros.has(x))) continue;
        const novos = meus.filter((i) => !daAresta2.includes(i)).map((i) => [i, tris[i].map((x) => (x === v ? alvo : x))]);
        if (!novos.every(([i, n]) => { const m = normal(n); return m && escalar(m, normal(tris[i])) > 1 - 1e-4; })) continue;
        for (const [i, n] of novos) tris[i] = n;
        const sai = new Set(daAresta2);
        faces = faces.filter((_, i) => !sai.has(i));
        tris = tris.filter((_, i) => !sai.has(i));
        mudou = true;
        break;
      }
    }
    if (!mudou) break;
  }
  return semVerticesSoltos(vertices, tris, faces);
}

/**
 * Refaz as diagonais das faces planas que ainda têm triângulo fino pela regra de Delaunay: a diagonal troca quando a soma dos dois ângulos
 * de frente para ela passa de meia volta. `trocarDiagonais` só aceita a troca que melhora o par, e para num leque em que duas trocas
 * seguidas resolveriam; a de Delaunay chega ao maior menor ângulo da face inteira. Não move vértice nem muda a borda da face.
 * Determinístico. Devolve os triângulos novos quando sobram menos finos na malha, e senão `null`.
 */
export function porDelaunay(vertices, triangulos, faceDoTriangulo) {
  const daFace = new Set(faceDoTriangulo.filter((_, i) => facesFinas({ vertices, triangulos: [triangulos[i]] })));
  const tris = triangulos.map((t) => [...t]);
  const deAresta = new Map();
  const arestas = (t, fazer) => tris[t].forEach((v, k) => fazer(`${v},${tris[t][(k + 1) % 3]}`));
  const registrar = (t) => arestas(t, (e) => deAresta.set(e, t));
  tris.forEach((_, t) => registrar(t));
  const cruz = (a, b, c) => vetorial(subtrair(vertices[a], vertices[b]), subtrair(vertices[a], vertices[c]));
  const escalar = (u, w) => u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
  const angulo = (v, a, b) => Math.atan2(Math.hypot(...cruz(v, a, b)), escalar(subtrair(vertices[v], vertices[a]), subtrair(vertices[v], vertices[b])));
  for (let passada = 0, mudou = true; mudou && passada < MAXIMO_DE_PASSADAS; passada += 1) {
    mudou = false;
    for (let t = 0; t < tris.length; t += 1) for (let k = 0; k < 3 && daFace.has(faceDoTriangulo[t]); k += 1) {
      const [a, b, c] = [tris[t][k], tris[t][(k + 1) % 3], tris[t][(k + 2) % 3]];
      const u = deAresta.get(`${b},${a}`);
      if (u === undefined || faceDoTriangulo[u] !== faceDoTriangulo[t]) continue;
      const d = tris[u].find((v) => v !== a && v !== b);
      if (d === c || deAresta.has(`${c},${d}`) || deAresta.has(`${d},${c}`) || angulo(c, a, b) + angulo(d, a, b) <= Math.PI + 1e-9) continue;
      /* a troca só vale no quadrilátero convexo, com os dois triângulos novos virados como o de antes */
      const n = cruz(a, b, c);
      if (escalar(cruz(a, d, c), n) <= 0 || escalar(cruz(d, b, c), n) <= 0) continue;
      for (const s of [t, u]) arestas(s, (e) => deAresta.delete(e));
      [tris[t], tris[u]] = [[a, d, c], [d, b, c]];
      registrar(t); registrar(u);
      mudou = true;
      break;
    }
  }
  return facesFinas({ vertices, triangulos: tris }) < facesFinas({ vertices, triangulos }) ? tris : null;
}

/**
 * Reparte uma aresta comprida de uma face plana que tem triângulo fino, no pé da perpendicular do lado curto dele, e refaz as diagonais. É
 * o caso da faixa comprida com um encaixe estreito de um lado e só dois cantos do outro, em que nenhuma diagonal serve. O vértice novo
 * fica na aresta, então a superfície não muda; ele soma dois triângulos. Fica com a primeira aresta que deixa menos finos na malha.
 * Determinístico. Devolve `{ vertices, triangulos, faceDoTriangulo }`, ou `null` quando nenhuma serve.
 */
export function repartirAresta(vertices, triangulos, faceDoTriangulo) {
  const quantas = facesFinas({ vertices, triangulos });
  for (const [i, fino] of triangulos.entries()) {
    if (!facesFinas({ vertices, triangulos: [fino] })) continue;
    const lados = fino.map((v, k) => [v, fino[(k + 1) % 3]]);
    const medida = ([a, b]) => Math.hypot(...subtrair(vertices[a], vertices[b]));
    const [a, b] = lados.sort((p, q) => medida(p) - medida(q))[0];
    const meio = vertices[a].map((v, e) => (v + vertices[b][e]) / 2);
    for (const [t, tri] of triangulos.entries()) for (let k = 0; k < 3 && faceDoTriangulo[t] === faceDoTriangulo[i]; k += 1) {
      const [p, q, r] = [tri[k], tri[(k + 1) % 3], tri[(k + 2) % 3]];
      const u = triangulos.findIndex((x) => x.some((v, j) => v === q && x[(j + 1) % 3] === p));
      if (u < 0 || faceDoTriangulo[u] === faceDoTriangulo[t]) continue;
      const pq = subtrair(vertices[p], vertices[q]);
      const s = subtrair(vertices[p], meio).reduce((soma, v, e) => soma + v * pq[e], 0) / pq.reduce((soma, v) => soma + v * v, 0);
      if (!(s > 0 && s < 1)) continue;
      const novo = vertices.length;
      const comNovo = [...vertices, vertices[p].map((v, e) => r4(v + s * pq[e]))];
      const w = triangulos[u].find((v) => v !== p && v !== q);
      const tris = triangulos.flatMap((x, j) => (j === t ? [[p, novo, r], [novo, q, r]] : j === u ? [[q, novo, w], [novo, p, w]] : [x]));
      const faces = faceDoTriangulo.flatMap((f, j) => (j === t || j === u ? [f, f] : [f]));
      const refeitos = porDelaunay(comNovo, tris, faces) ?? tris;
      if (facesFinas({ vertices: comNovo, triangulos: refeitos }) < quantas) return { vertices: comNovo, triangulos: refeitos, faceDoTriangulo: faces };
    }
  }
  return null;
}

/* quanto a normal de um triângulo pode virar no colapso, em cosseno: 8 graus */
const GIRO_DO_COLAPSO = 0.99;

/**
 * Desfaz os triângulos finos que nenhuma troca de diagonal desfaz, juntando um vértice deles a um vizinho (o colapso da aresta) quando a
 * superfície anda no máximo `tolerancia` mm, medida do vizinho aos planos de todas as faces do vértice. É o caso dos vértices alinhados numa
 * aresta e dos que dois recortes põem quase no mesmo ponto. Tenta os colapsos do que menos anda ao que mais anda, e fica com o primeiro que,
 * trocadas as diagonais, deixa menos triângulos finos na malha inteira, até nenhum servir. O colapso só vale com os dois vértices ligados
 * só pelos dois triângulos da aresta (a casca fica fechada) e sem virar face. Determinístico. Devolve a malha nova, com os vértices sem
 * triângulo fora e os outros na ordem de antes. Com `repartindo`, o do carro detalhado, o que o colapso não resolve passa por `porDelaunay` e
 * `repartirAresta`; o carro simples não passa, para a malha das opções que já existem ficar como era.
 */
export function desfazerFinas(vertices, triangulos, faceDoTriangulo, tolerancia, { repartindo = false } = {}) {
  let tris = triangulos.map((t) => [...t]);
  let faces = [...faceDoTriangulo];
  const escalar = (u, w) => u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
  const normal = (t) => {
    const [a, b, c] = t.map((k) => vertices[k]);
    const n = vetorial(subtrair(a, b), subtrair(a, c));
    const L = Math.hypot(...n);
    return L > 0 ? n.map((v) => v / L) : null;
  };
  const passo = () => {
    const quantas = facesFinas({ vertices, triangulos: tris });
    if (!quantas) return false;
    const incidentes = vertices.map(() => []);
    tris.forEach((t, i) => t.forEach((k) => incidentes[k].push(i)));
    const vizinhos = (k) => new Set(incidentes[k].flatMap((i) => tris[i]).filter((x) => x !== k));
    const opcoes = [];
    const dosFinos = new Set(tris.filter((t) => facesFinas({ vertices, triangulos: [t] })).flat());
    for (const v of dosFinos) for (const w of vizinhos(v)) {
      const d = subtrair(vertices[v], vertices[w]);
      const anda = Math.max(...incidentes[v].map((i) => Math.abs(escalar(normal(tris[i]) ?? [0, 0, 0], d))));
      if (anda <= tolerancia) opcoes.push([anda, v, w]);
    }
    opcoes.sort((p, q) => p[0] - q[0] || p[1] - q[1] || p[2] - q[2]);
    for (const [, v, w] of opcoes) {
      const saem = new Set(incidentes[v].filter((i) => tris[i].includes(w)));
      const deW = vizinhos(w);
      if (saem.size !== 2 || [...vizinhos(v)].filter((x) => deW.has(x)).length !== 2) continue;
      const novos = new Map(incidentes[v].filter((i) => !saem.has(i)).map((i) => [i, tris[i].map((x) => (x === v ? w : x))]));
      const vira = ([i, t]) => { const [n, m] = [normal(tris[i]), normal(t)]; return !m || (n && escalar(n, m) < GIRO_DO_COLAPSO); };
      if ([...novos].some(vira)) continue;
      const tentativa = tris.map((t, i) => novos.get(i) ?? [...t]).filter((_, i) => !saem.has(i));
      const suasFaces = faces.filter((_, i) => !saem.has(i));
      trocarDiagonais(vertices, tentativa, suasFaces);
      if (facesFinas({ vertices, triangulos: tentativa }) >= quantas) continue;
      [tris, faces] = [tentativa, suasFaces];
      return true;
    }
    return false;
  };
  const refazer = () => { const novos = porDelaunay(vertices, tris, faces); if (novos) tris = novos; return Boolean(novos); };
  const repartir = () => {
    const r = repartirAresta(vertices, tris, faces);
    if (r) ({ vertices, triangulos: tris, faceDoTriangulo: faces } = r);
    return Boolean(r);
  };
  while (passo() || (repartindo && (refazer() || repartir())));
  return semVerticesSoltos(vertices, tris, faces);
}

/* a malha sem os vértices que nenhum triângulo usa, com os outros na ordem de antes */
function semVerticesSoltos(vertices, triangulos, faceDoTriangulo) {
  const usados = [...new Set(triangulos.flat())].sort((p, q) => p - q);
  const novo = new Map(usados.map((k, i) => [k, i]));
  return { vertices: usados.map((k) => vertices[k]), triangulos: triangulos.map((t) => t.map((k) => novo.get(k))), faceDoTriangulo };
}

/* a malha de um ou mais sólidos do ajudante unidos: vértices soldados, triângulos, a face (índice em `nomes`) de cada
   triângulo, fechada ou não, volume e a sombra em cada vista. A sombra (`projecoes`) é a da borda de fora: a união sem as
   partes `interna`, que ficam dentro das outras na frente e na planta e enchem o arco no meio do carro; `projecoesComAsInternas`
   é a da união inteira. Com `desfazer`, em mm, os triângulos finos que sobram passam por `desfazerFinas`. */
function unir(wasm, partes, recortes = [], desfazer = 0, repartindo = false) {
  const nomes = [];
  const manifolds = [];
  const liberar = () => { for (const m of manifolds) m.delete(); };
  const origens = [];
  for (const { intersecao, solido } of partes) {
    const base = nomes.length;
    const camada = intersecao.split('.')[0];
    for (const f of solido.faces) { nomes.push(f.nomes.map((nome) => `${camada}:${nome}`)); origens.push(intersecao); }
    const m = new wasm.Manifold(new wasm.Mesh({
      numProp: 3,
      vertProperties: Float32Array.from(solido.vertices.flat()),
      triVerts: Uint32Array.from(solido.triangulos.flat()),
      faceID: Uint32Array.from(solido.faceDoTriangulo.map((k) => base + k)),
    }));
    manifolds.push(m);
    if (m.status() !== 'NoError') { liberar(); erro(`a interseção ${intersecao} não entrou na união (${m.status()})`); }
  }
  /* os recortes (o rebaixo dos vidros e os dos detalhes), que a união perde, com as faces nomeadas `recorte:<vista>.<trecho>`; o recorte
     de `naSombra` falso (o de um detalhe, que o enche e fica no lugar dele) não sai da sombra */
  const doRecorte = [];
  const daSombra = [];
  /* as faces dos recortes que pedem a limpeza dos vértices colineares (`tirarColineares`) */
  const colineares = new Set();
  for (const { nome, solido, naSombra = true, limpar = false } of recortes) {
    if (limpar) for (let k = 0; k < solido.faces.length; k += 1) colineares.add(nomes.length + k);
    const base = nomes.length;
    for (const f of solido.faces) { nomes.push(f.nomes.map((n) => `recorte:${n}`)); origens.push(`recorte.${nome}`); }
    const m = new wasm.Manifold(new wasm.Mesh({
      numProp: 3,
      vertProperties: Float32Array.from(solido.vertices.flat()),
      triVerts: Uint32Array.from(solido.triangulos.flat()),
      faceID: Uint32Array.from(solido.faceDoTriangulo.map((k) => base + k)),
    }));
    doRecorte.push(m);
    daSombra.push(naSombra);
    if (m.status() !== 'NoError') { liberar(); for (const r of doRecorte) r.delete(); erro(`o recorte ${nome} não entrou na união (${m.status()})`); }
  }
  const recorte = doRecorte.length ? wasm.Manifold.union(doRecorte) : null;
  const naSombra = doRecorte.filter((_, k) => daSombra[k]);
  /* o recorte que sai da sombra: o mesmo, sem detalhe; só o dos vidros, com detalhe; nenhum, só com detalhe */
  const comDetalhe = naSombra.length < doRecorte.length;
  const recorteDaSombra = !comDetalhe ? recorte : naSombra.length ? wasm.Manifold.union(naSombra) : null;
  for (const r of doRecorte) r.delete();
  const somado = manifolds.length === 1 ? manifolds[0] : wasm.Manifold.union(manifolds);
  const unido = recorte ? somado.subtract(recorte) : somado;
  const resultado = unido.setTolerance(TOLERANCIA_DA_UNIAO);
  const sombraInteira = comDetalhe ? (recorteDaSombra ? somado.subtract(recorteDaSombra) : somado) : null;
  if (recorte) unido.delete();
  const deFora = manifolds.filter((m, k) => !partes[k].interna);
  let projecoes = null;
  let projecoesComAsInternas = null;
  if (deFora.length < manifolds.length) {
    const somada = deFora.length === 1 ? deFora[0] : wasm.Manifold.union(deFora);
    const casca = recorteDaSombra ? somada.subtract(recorteDaSombra) : somada;
    projecoes = sombrasNasVistas(casca);
    if (deFora.length > 1) somada.delete();
    if (recorteDaSombra) casca.delete();
  }
  if (sombraInteira) {
    projecoesComAsInternas = sombrasNasVistas(sombraInteira);
    projecoes ??= projecoesComAsInternas;
    if (sombraInteira !== somado) sombraInteira.delete();
  }
  if (manifolds.length > 1) somado.delete();
  liberar();
  recorte?.delete();
  if (comDetalhe) recorteDaSombra?.delete();
  const malha = resultado.getMesh();
  const nP = malha.numProp;
  const nV = malha.vertProperties.length / nP;
  const pai = Array.from({ length: nV }, (_, k) => k);
  const raiz = (k) => { while (pai[k] !== k) { pai[k] = pai[pai[k]]; k = pai[k]; } return k; };
  for (let k = 0; k < (malha.mergeFromVert?.length ?? 0); k += 1) {
    const [a, b] = [raiz(malha.mergeFromVert[k]), raiz(malha.mergeToVert[k])];
    if (a !== b) pai[Math.max(a, b)] = Math.min(a, b);
  }
  /* a união devolve vértices distintos a menos de um milésimo de mm uns dos outros (o arredondamento de float32 das interseções),
     e o triângulo entre eles sai sem área, que o adaptador da bancada recusa: os vértices a menos de `SOLDA` viram um, e o
     triângulo que fica com dois cantos iguais sai da malha, com o vizinho da mesma aresta, sem abrir a casca */
  const coordenada = (k, c) => malha.vertProperties[k * nP + c];
  for (let a = 0; a < nV; a += 1) for (let b = a + 1; b < nV; b += 1) {
    if (Math.abs(coordenada(a, 0) - coordenada(b, 0)) > SOLDA || Math.abs(coordenada(a, 1) - coordenada(b, 1)) > SOLDA || Math.abs(coordenada(a, 2) - coordenada(b, 2)) > SOLDA) continue;
    const [ra, rb] = [raiz(a), raiz(b)];
    if (ra !== rb) pai[Math.max(ra, rb)] = Math.min(ra, rb);
  }
  const indiceNovo = new Map();
  const vertices = [];
  const indiceDe = (k) => {
    const r = raiz(k);
    if (!indiceNovo.has(r)) { indiceNovo.set(r, vertices.length); vertices.push([0, 1, 2].map((c) => r4(malha.vertProperties[r * nP + c]))); }
    return indiceNovo.get(r);
  };
  const triangulos = [];
  const faceDoTriangulo = [];
  for (let t = 0; t < malha.triVerts.length / 3; t += 1) {
    const tri = [0, 1, 2].map((c) => indiceDe(malha.triVerts[3 * t + c]));
    if (tri[0] === tri[1] || tri[1] === tri[2] || tri[2] === tri[0]) continue;
    triangulos.push(tri);
    faceDoTriangulo.push(malha.faceID[t]);
  }
  const trocar = (limpa) => {
    vertices.splice(0, vertices.length, ...limpa.vertices);
    triangulos.splice(0, triangulos.length, ...limpa.triangulos);
    faceDoTriangulo.splice(0, faceDoTriangulo.length, ...limpa.faceDoTriangulo);
  };
  if (colineares.size) trocar(tirarColineares(vertices, triangulos, faceDoTriangulo, (id) => colineares.has(id)));
  trocarDiagonais(vertices, triangulos, faceDoTriangulo);
  if (desfazer) trocar(desfazerFinas(vertices, triangulos, faceDoTriangulo, desfazer, { repartindo }));
  if (!projecoesComAsInternas) {
    if (projecoes) projecoesComAsInternas = sombrasNasVistas(resultado);
    else projecoes = sombrasNasVistas(resultado);
  }
  const volume = r4(resultado.volume());
  resultado.delete();

  const arestas = new Map();
  for (const t of triangulos) for (let k = 0; k < 3; k += 1) {
    const chave = `${t[k]},${t[(k + 1) % 3]}`;
    arestas.set(chave, (arestas.get(chave) ?? 0) + 1);
  }
  let abertas = 0;
  for (const [chave, n] of arestas) {
    const [a, b] = chave.split(',');
    if (n !== 1 || arestas.get(`${b},${a}`) !== 1) abertas += 1;
  }
  /* as faces que sobraram, na ordem de entrada, com os triângulos de cada uma */
  const porFace = new Map();
  faceDoTriangulo.forEach((id, t) => { if (!porFace.has(id)) porFace.set(id, []); porFace.get(id).push(t); });
  const ids = [...porFace.keys()].sort((a, b) => a - b);
  const indice = new Map(ids.map((id, k) => [id, k]));
  return {
    vertices,
    triangulos,
    faceDoTriangulo: faceDoTriangulo.map((id) => indice.get(id)),
    faces: ids.map((id) => ({ nomes: nomes[id], intersecao: origens[id], triangulos: porFace.get(id) })),
    numeroDeTriangulos: triangulos.length,
    volume,
    fechado: abertas === 0,
    arestasAbertas: abertas,
    projecoes,
    projecoesComAsInternas: projecoesComAsInternas ?? projecoes,
  };
}

/* ------------------------------------------------------------ o chanfro do ombro no capô */

/* quanto o recorte do último trecho passa do nariz para a frente, em mm, para não ter face no plano da face da frente */
const ALEM_DO_NARIZ = 30;
/* quanto os recortes do chanfro no capô passam do capô para cima e da lataria para fora, em mm */
const FORA_DO_CHANFRO = 75;

/**
 * Os recortes do chanfro do ombro no capô (`esqueleto.chanfroNoCapo`, a escolha `ombroNaFrente: 'constante'`), em pares [nome, sólido]
 * no formato do ajudante: um por trecho do capô entre duas estações a e b, de cada lado. A seção do recorte em cada estação é o polígono
 * da linha do ombro, do lado de fora na altura dela e acima do capô, da vertical da borda do capô, da borda e da seção do ombro de volta
 * à linha; entre as duas seções, cada trecho do chanfro (da seção do ombro) vira dois triângulos planos, pela diagonal que deixa a
 * lataria convexa ali, e os quatro lados de fora são planos. A lataria perde o que fica fora do chanfro até acabar: acima do capô e
 * fora da meia largura não há nada. O último trecho passa `ALEM_DO_NARIZ` da face da frente, num prisma da seção do nariz.
 */
export function recortesDoChanfroNoCapo(esqueleto) {
  const capo = esqueleto.chanfroNoCapo;
  if (!capo) return [];
  const [xO, yO] = capo.ombro;
  const { estacoes } = capo;
  const yAlto = Math.max(...estacoes.map((e) => e.y)) + FORA_DO_CHANFRO;
  const xFora = xO + FORA_DO_CHANFRO;
  /* a seção: 0 a linha do ombro, 1 e 2 o lado de fora, 3 o alto, 4 a borda do capô e o resto a seção do ombro, da borda à linha */
  const secao = ({ x, z, secao: s }) => [[xO, yO], [xFora, yO], [xFora, yAlto], [x, yAlto], ...[...s].reverse()].map(([u, v]) => [u, v, z]);
  const n = estacoes[0].secao.length + 4;
  const ponto = [0, yO - 300];
  const pecas = [];
  for (let k = 1; k < estacoes.length; k += 1) {
    const [a, b] = [estacoes[k - 1], estacoes[k]];
    const ultimo = k === estacoes.length - 1;
    const vertices = [...secao(a), ...secao(b), ...(ultimo ? secao({ ...b, z: b.z + ALEM_DO_NARIZ }) : [])];
    const dentro = [...ponto, (a.z + b.z) / 2];
    const faces = { inicio: [...Array(n).keys()], fim: [...Array(n).keys()].reverse().map((i) => i + (ultimo ? 2 * n : n)) };
    const lado = (o1, o2, i) => [((i + 1) % n) + o1, i + o1, i + o2, ((i + 1) % n) + o2];
    const nomesDeFora = ['baixo', 'fora', 'alto', 'acimaDoCapo'];
    for (let i = 0; i < n; i += 1) {
      if (i < 4) { faces[nomesDeFora[i]] = lado(0, n, i); continue; }
      /* o trecho do chanfro do vértice i ao seguinte: a diagonal que deixa o quarto ponto do lado de dentro do plano do primeiro triângulo */
      const [wa, ua, ub, wb] = lado(0, n, i);
      const lateral = (p, q, r, t) => {
        const nn = vetorial(subtrair(vertices[p], vertices[q]), subtrair(vertices[p], vertices[r]));
        const d = (v) => nn[0] * (v[0] - vertices[p][0]) + nn[1] * (v[1] - vertices[p][1]) + nn[2] * (v[2] - vertices[p][2]);
        return d(vertices[t]) * d(dentro) >= -1e-9 * Math.hypot(...nn);
      };
      const nome = `chanfro${i - 3}`;
      if (lateral(wa, ua, wb, ub)) { faces[`${nome}A`] = [wa, ua, wb]; faces[`${nome}B`] = [ua, ub, wb]; } else { faces[`${nome}A`] = [wa, ua, ub]; faces[`${nome}B`] = [wa, ub, wb]; }
    }
    if (ultimo) for (let i = 0; i < n; i += 1) faces[`${i < 4 ? nomesDeFora[i] : `chanfro${i - 3}`}AlemDoNariz`] = lado(n, 2 * n, i);
    pecas.push([`chanfroNoCapo${k}`, vertices, faces]);
  }
  const solido = (nome, vertices, faces) => {
    let aneis = Object.values(faces);
    /* a orientação das faces dá o volume com sinal; o negativo vira tudo */
    const volume = aneis.reduce((soma, anel) => soma + anel.slice(1, -1).reduce((s2, _, i) => {
      const [p, q, r] = [vertices[anel[0]], vertices[anel[i + 1]], vertices[anel[i + 2]]];
      return s2 + (p[0] * (q[1] * r[2] - q[2] * r[1]) - p[1] * (q[0] * r[2] - q[2] * r[0]) + p[2] * (q[0] * r[1] - q[1] * r[0]));
    }, 0), 0);
    if (volume < 0) aneis = aneis.map((anel) => [...anel].reverse());
    const triangulos = [];
    const faceDoTriangulo = [];
    aneis.forEach((anel, f) => { for (let i = 1; i + 1 < anel.length; i += 1) { triangulos.push([anel[0], anel[i], anel[i + 1]]); faceDoTriangulo.push(f); } });
    return { vertices, triangulos, faceDoTriangulo, faces: Object.keys(faces).map((n) => ({ nomes: [`${nome}.${n}`] })) };
  };
  return pecas.flatMap(([nome, v, faces]) => [
    [`${nome}Esq`, solido(`chanfroNoCapo.${nome}Esq`, v, faces)],
    [`${nome}Dir`, solido(`chanfroNoCapo.${nome}Dir`, v.map(([x, y, z]) => [-x, y, z]), faces)],
  ]);
}

/** A carroceria das vistas de cada camada (`camadasDaFamilia`), sem os vidros: a união delas, como em `solidoDoCarro`, para medir
    uma camada mudada (o defeito plantado de um teste), menos os `recortes`, em vistas, pelo nome. */
export function carroceriaDasVistas(vistas, internas = [], recortes = {}) {
  const wasm = manifoldCarregada();
  if (!wasm) erro(`a Manifold não carregou (${erroDaCargaDaManifold()?.message ?? 'sem causa registrada'}); a união das camadas precisa dela`);
  return unir(wasm, Object.entries(vistas).map(([intersecao, v]) => ({ intersecao, solido: solidoPelasVistas(v), interna: internas.includes(intersecao) })), Object.entries(recortes).map(([nome, v]) => ({ nome, solido: solidoPelasVistas(v) })));
}

/* O acerto do carro cuja lataria sai com triângulo fino; o que sai sem nenhum não passa por ele e fica como era. Medido em 1.011 carros
   sorteados em volta dos 19 perfis (2026-12-26), 68 dos 2.152 finos eram triangulação ruim de uma face; os outros vinham de dois cantos do
   desenho a poucos milímetros um do outro. O acerto alinha no desenho, de onde as peças que encostam na lataria também saem, o vértice do
   arco com a quina de baixo da lateral (`arcoNaQuina`) e o ombro com o capô (`cortesDoOmbro`), e engrossa a parede do recorte dos vidros de
   rampa (`espessuraDaRampa`). Os que sobram se desfazem na malha, com a superfície andando até isto, em mm (`desfazerFinas`): quase todos
   são vértices no mesmo plano, que não andam nada, e a tira que o ombro deixa no capô da van pede 0,6 */
const DESFAZER = 0.6;
/* nas peças do carro detalhado, que não passam pelo acerto do desenho, a superfície não anda: só as diagonais e as arestas repartidas */
const DESFAZER_NA_PECA = 0.01;

/**
 * O carro de base pelas camadas: `{ esqueleto, vistas, camadas, carroceria, rodas, vidros, numeroDeTriangulos, impressao }`.
 * `camadas` traz o resultado do ajudante para cada camada; `carroceria` é a união delas, menos os recortes dos vidros no
 * rebaixado; `rodas` são os quatro sólidos do ajudante, já nos centros; `vidros`, os seis vidros (`vidros.js`), cada um um
 * sólido do ajudante. `numeroDeTriangulos` soma a carroceria, as rodas e os vidros. `vidro` é a técnica dos vidros, `rebaixado`
 * (a escolhida, rente) ou `placa`, e `recuoDoVidro`, o recuo do rebaixado em mm (`RECUO`, zero), para o ensaio que os compara.
 * O carro que sai com triângulo fino na lataria é refeito com o acerto (`DESFAZER`), e fica o que tiver menos; com `acertar` falso, para os
 * testes, sai o carro sem ele.
 */
export function solidoDoCarro(parametros, { acertar = true, ...opcoes } = {}) {
  const deAntes = construir(parametros, opcoes, false);
  const finas = facesFinas(deAntes.carroceria);
  if (!finas || !acertar) return deAntes;
  let acertado;
  /* o acerto que alguma camada recusa não recusa o pedido: fica o carro de antes */
  try { acertado = construir(parametros, opcoes, true); } catch { return deAntes; }
  const serve = acertado.carroceria.fechado && acertado.numeroDeTriangulos <= deAntes.numeroDeTriangulos && facesFinas(acertado.carroceria) < finas;
  return serve ? acertado : deAntes;
}

/* os faróis, a grade e as lanternas do carro detalhado ficam nas partes que o simples já tem; as outras são dele */
const luzesOuPeca = (parte, luzes, doDetalhado) => (PARTES_DO_DETALHADO.includes(parte) ? doDetalhado : luzes);

/* o carro de um jeito só, com o acerto das faces finas ou sem ele */
function construir(parametros, { vidro = TECNICA_DO_VIDRO, recuoDoVidro = RECUO }, acerto) {
  const wasm = manifoldCarregada();
  if (!wasm) erro(`a Manifold não carregou (${erroDaCargaDaManifold()?.message ?? 'sem causa registrada'}); a união das camadas precisa dela`);
  const { esqueleto, camadas: vistas, internas, rodas: vistasDasRodas } = camadasDaFamilia(parametros, acerto);
  const camadas = Object.fromEntries(Object.entries(vistas).map(([nome, v]) => [nome, solidoPelasVistas(v)]));
  const { vidros: vistasDosVidro, recortes } = vistasDosVidros(esqueleto, vidro, { recuo: recuoDoVidro });
  const vidros = Object.fromEntries(TODOS_OS_VIDROS.filter((nome) => vistasDosVidro[nome]).map((nome) => [nome, solidoPelasVistas(vistasDosVidro[nome])]));
  const vistasDosDetalhe = vistasDosDetalhes(esqueleto, vistas);
  /* no carro detalhado, as luzes com fundo tomam o lugar das rentes, e as peças novas trazem os recortes delas */
  const detalhado = ehDetalhado(esqueleto) ? camadaDetalhada(esqueleto) : null;
  if (detalhado) { for (const nome of Object.keys(vistasDosDetalhe.recortesDasLuzes)) delete vistasDosDetalhe.recortes[nome]; vistasDosDetalhe.luzes = {}; }
  const carroceria = unir(
    wasm,
    Object.entries(camadas).map(([intersecao, solido]) => ({ intersecao, solido, interna: internas.includes(intersecao) })),
    [
      /* no acerto, os dos vidros tiram os vértices colineares, para a parede mais grossa não somar triângulo */
      ...Object.entries(recortes).map(([nome, v]) => ({ nome, solido: solidoPelasVistas(v), limpar: acerto })),
      /* a caçamba não muda a sombra: vazada só na casca sem as caixas de roda, ela abria um furo na planta */
      ...Object.entries(vistasDaCacamba(esqueleto)).map(([nome, v]) => ({ nome, solido: solidoPelasVistas(v), naSombra: false, limpar: true })),
      /* o vão do conversível, do mesmo jeito */
      ...Object.entries(vistasDoVao(esqueleto)).map(([nome, v]) => ({ nome, solido: solidoPelasVistas(v), naSombra: false, limpar: true })),
      /* os do chanfro do ombro no capô, na escolha `ombroNaFrente: 'constante'`, que também tiram os vértices colineares: o corte de
         través deixava três triângulos finos no capô, junto da quebra */
      ...recortesDoChanfroNoCapo(esqueleto).map(([nome, solido]) => ({ nome, solido, limpar: true })),
      /* os das luzes (o afunilamento dos cantos e os recortes rentes) tiram os vértices colineares que o corte oblíquo deixa, e no
         conversível todos, porque a linha da porta e a que atravessa a borda do vão têm as paredes no mesmo plano */
      ...Object.entries(vistasDosDetalhe.recortes).map(([nome, v]) => ({ nome, solido: solidoPelasVistas(v), naSombra: false, limpar: Boolean(esqueleto.cabineAberta) || Object.hasOwn(vistasDosDetalhe.recortesDasLuzes, nome) })),
      ...(detalhado?.recortes ?? []).map(([nome, solido]) => ({ nome, solido, naSombra: false, limpar: true })),
    ],
    acerto ? DESFAZER : 0,
    Boolean(detalhado),
  );
  /* os detalhes: cada para-choque um sólido do ajudante, e as frestas de cada lado unidas num sólido só (as cadeias se sobrepõem nas
     pontas) */
  const doParaChoque = (nome) => (detalhado?.doParaChoque[nome] ?? []).map(([recorte, solido]) => ({ nome: recorte, solido, limpar: true }));
  const paraChoques = Object.fromEntries(Object.entries(vistasDosDetalhe.paraChoques).map(([nome, v]) => [nome, doParaChoque(nome).length ? unir(wasm, [{ intersecao: 'paraChoques', solido: solidoPelasVistas(v) }], doParaChoque(nome), DESFAZER_NA_PECA, true) : solidoPelasVistas(v)]));
  const pedacos = Object.entries(vistasDosDetalhe.frestas);
  const frestas = pedacos.length ? { frestas: unir(wasm, pedacos.map(([nome, v]) => ({ intersecao: `frestas.${nome}`, solido: solidoPelasVistas(v) }))) } : {};
  /* as luzes, cada peça um sólido do ajudante, juntas pela parte da receita que as pinta (`farois`, `grade`, `lanternas`) */
  const luzes = {};
  for (const [nome, { parte, vistas: v }] of Object.entries(vistasDosDetalhe.luzes)) (luzes[parte] ??= {})[nome] = solidoPelasVistas(v);
  /* as peças do carro detalhado, cada corpo a união dos sólidos dele menos os que ele perde */
  const doDetalhado = {};
  for (const { parte, nome, solidos, menos } of detalhado?.pecas ?? []) (luzesOuPeca(parte, luzes, doDetalhado)[parte] ??= {})[nome] = unir(wasm, solidos.map((solido) => ({ intersecao: parte, solido })), menos.map((solido) => ({ nome: parte, solido })), DESFAZER_NA_PECA, true);
  /* as rodas: com o aro na `calota`, o pneu com o aro (`roda.js`); no `liso`, o prisma das vistas */
  const rodas = Object.fromEntries(Object.entries(vistasDasRodas).map(([nome, { centro, vistas: v }]) => {
    if (esqueleto.aro !== 'calota') return [nome, { centro, ...solidoPelasVistas(v) }];
    const { A, p } = esqueleto;
    const medidas = { centro, sx: Math.sign(centro[0]), raio: A.R, meiaLargura: A.meiaLargura - p.recuoDaRoda - Math.abs(centro[0]), lados: p.ladosDoPneu };
    return [nome, { centro, ...unir(wasm, (detalhado ? rodaComRaios(medidas) : [rodaComAro(medidas)]).map((solido) => ({ intersecao: 'roda', solido }))) }];
  }));
  /* a cabine aberta: o interior, cada corpo a união dos sólidos dele, e a barra e a capota */
  const cabine = {};
  if (esqueleto.cabineAberta) {
    for (const [parte, corpos] of Object.entries(interiorDaCabine(esqueleto.cabineAberta))) {
      cabine[parte] = Object.fromEntries(Object.entries(corpos).map(([nome, solidos]) => [nome, unir(wasm, solidos.map((solido) => ({ intersecao: parte, solido })))]));
    }
    for (const [parte, corpos] of Object.entries(vistasDaBarraEDaCapota(esqueleto))) cabine[parte] = Object.fromEntries(Object.entries(corpos).map(([nome, v]) => [nome, solidoPelasVistas(v)]));
  }
  const daCamada = { paraChoques, frestas, ...luzes, ...cabine, ...doDetalhado };
  const numeroDeTriangulos = carroceria.numeroDeTriangulos + [...Object.values(rodas), ...Object.values(vidros), ...Object.values(daCamada).flatMap((corpos) => Object.values(corpos))].reduce((soma, r) => soma + r.numeroDeTriangulos, 0);
  /* os detalhes entram na impressão só quando existem: o carro sem eles tem a impressão de antes da camada */
  const doDetalhe = (nome, corpos) => (Object.keys(corpos).length ? { [nome]: Object.entries(corpos).map(([k, c]) => [k, c.vertices, c.triangulos]) } : {});
  const impressao = sha256Hex(JSON.stringify({
    carroceria: [carroceria.vertices, carroceria.triangulos, carroceria.faces.map((f) => f.nomes)],
    rodas: Object.entries(rodas).map(([nome, r]) => [nome, r.vertices, r.triangulos]),
    vidros: Object.entries(vidros).map(([nome, v]) => [nome, v.vertices, v.triangulos]),
    ...Object.assign({}, ...Object.entries(daCamada).map(([nome, corpos]) => doDetalhe(nome, corpos))),
  }));
  return { esqueleto, vistas, camadas, carroceria, rodas, vistasDasRodas, vidros, vistasDosVidros: vistasDosVidro, tecnicaDoVidro: vidro, paraChoques, frestas, farois: luzes.farois ?? {}, grade: luzes.grade ?? {}, lanternas: luzes.lanternas ?? {}, ...cabine, ...doDetalhado, ...(detalhado ? { detalhado: { linhas: detalhado.linhas, apoios: detalhado.pecas.flatMap(({ nome, apoios }) => apoios.map((a) => ({ peca: nome, ...a }))) } } : {}), vistasDosDetalhes: vistasDosDetalhe, numeroDeTriangulos, impressao };
}
