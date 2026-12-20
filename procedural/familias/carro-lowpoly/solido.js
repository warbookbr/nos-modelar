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
import { sha256Hex } from '../../nucleo/sha256.js';
import { camadasDaFamilia } from './camadas.js';
import { RECUO, TECNICA_DO_VIDRO, VIDROS, vistasDosVidros } from './vidros.js';

const r4 = (v) => Math.round(v * 1e4) / 1e4;
/* a distância, em mm, em cada eixo, abaixo da qual dois vértices da união são o mesmo */
const SOLDA = 1e-3;
/* a tolerância da união, em mm: a Manifold tira o triângulo de cantos alinhados a menos disso (a fatia sem área entre duas faces
   quase no mesmo plano, que o adaptador da bancada recusa), movendo a superfície menos que isso */
const TOLERANCIA_DA_UNIAO = 0.01;
const erro = (texto) => { throw new Error(`carro-lowpoly: ${texto}`); };

/* a malha de um ou mais sólidos do ajudante unidos: vértices soldados, triângulos, a face (índice em `nomes`) de cada
   triângulo, fechada ou não, volume e a sombra em cada vista. A sombra (`projecoes`) é a da borda de fora: a união sem as
   partes `interna`, que ficam dentro das outras na frente e na planta e enchem o arco no meio do carro; `projecoesComAsInternas`
   é a da união inteira. */
function unir(wasm, partes, recortes = []) {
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
  /* os recortes (o rebaixo dos vidros), que a união perde, com as faces nomeadas `recorte:<vista>.<trecho>` */
  const doRecorte = [];
  for (const { nome, solido } of recortes) {
    const base = nomes.length;
    for (const f of solido.faces) { nomes.push(f.nomes.map((n) => `recorte:${n}`)); origens.push(`recorte.${nome}`); }
    const m = new wasm.Manifold(new wasm.Mesh({
      numProp: 3,
      vertProperties: Float32Array.from(solido.vertices.flat()),
      triVerts: Uint32Array.from(solido.triangulos.flat()),
      faceID: Uint32Array.from(solido.faceDoTriangulo.map((k) => base + k)),
    }));
    doRecorte.push(m);
    if (m.status() !== 'NoError') { liberar(); for (const r of doRecorte) r.delete(); erro(`o recorte ${nome} não entrou na união (${m.status()})`); }
  }
  const recorte = doRecorte.length ? wasm.Manifold.union(doRecorte) : null;
  for (const r of doRecorte) r.delete();
  const somado = manifolds.length === 1 ? manifolds[0] : wasm.Manifold.union(manifolds);
  const unido = recorte ? somado.subtract(recorte) : somado;
  const resultado = unido.setTolerance(TOLERANCIA_DA_UNIAO);
  if (manifolds.length > 1) somado.delete();
  if (recorte) unido.delete();
  const deFora = manifolds.filter((m, k) => !partes[k].interna);
  let projecoes = null;
  let projecoesComAsInternas = null;
  if (deFora.length < manifolds.length) {
    const somada = deFora.length === 1 ? deFora[0] : wasm.Manifold.union(deFora);
    const casca = recorte ? somada.subtract(recorte) : somada;
    projecoes = sombrasNasVistas(casca);
    if (deFora.length > 1) somada.delete();
    if (recorte) casca.delete();
  }
  liberar();
  recorte?.delete();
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
  if (projecoes) projecoesComAsInternas = sombrasNasVistas(resultado);
  else projecoes = sombrasNasVistas(resultado);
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

/** A carroceria das vistas de cada camada (`camadasDaFamilia`), sem os vidros: a união delas, como em `solidoDoCarro`, para medir
    uma camada mudada (o defeito plantado de um teste). */
export function carroceriaDasVistas(vistas, internas = []) {
  const wasm = manifoldCarregada();
  if (!wasm) erro(`a Manifold não carregou (${erroDaCargaDaManifold()?.message ?? 'sem causa registrada'}); a união das camadas precisa dela`);
  return unir(wasm, Object.entries(vistas).map(([intersecao, v]) => ({ intersecao, solido: solidoPelasVistas(v), interna: internas.includes(intersecao) })));
}

/**
 * O carro de base pelas camadas: `{ esqueleto, vistas, camadas, carroceria, rodas, vidros, numeroDeTriangulos, impressao }`.
 * `camadas` traz o resultado do ajudante para cada camada; `carroceria` é a união delas, menos os recortes dos vidros no
 * rebaixado; `rodas` são os quatro sólidos do ajudante, já nos centros; `vidros`, os seis vidros (`vidros.js`), cada um um
 * sólido do ajudante. `numeroDeTriangulos` soma a carroceria, as rodas e os vidros. `vidro` é a técnica dos vidros, `rebaixado`
 * (a escolhida, rente) ou `placa`, e `recuoDoVidro`, o recuo do rebaixado em mm (`RECUO`, zero), para o ensaio que os compara.
 */
export function solidoDoCarro(parametros, { vidro = TECNICA_DO_VIDRO, recuoDoVidro = RECUO } = {}) {
  const wasm = manifoldCarregada();
  if (!wasm) erro(`a Manifold não carregou (${erroDaCargaDaManifold()?.message ?? 'sem causa registrada'}); a união das camadas precisa dela`);
  const { esqueleto, camadas: vistas, internas, rodas: vistasDasRodas } = camadasDaFamilia(parametros);
  const camadas = Object.fromEntries(Object.entries(vistas).map(([nome, v]) => [nome, solidoPelasVistas(v)]));
  const { vidros: vistasDosVidro, recortes } = vistasDosVidros(esqueleto, vidro, { recuo: recuoDoVidro });
  const vidros = Object.fromEntries(VIDROS.map((nome) => [nome, solidoPelasVistas(vistasDosVidro[nome])]));
  const carroceria = unir(
    wasm,
    Object.entries(camadas).map(([intersecao, solido]) => ({ intersecao, solido, interna: internas.includes(intersecao) })),
    Object.entries(recortes).map(([nome, v]) => ({ nome, solido: solidoPelasVistas(v) })),
  );
  const rodas = Object.fromEntries(Object.entries(vistasDasRodas).map(([nome, { centro, vistas: v }]) => {
    const s = solidoPelasVistas(v);
    return [nome, { centro, ...s }];
  }));
  const numeroDeTriangulos = carroceria.numeroDeTriangulos + [...Object.values(rodas), ...Object.values(vidros)].reduce((soma, r) => soma + r.numeroDeTriangulos, 0);
  const impressao = sha256Hex(JSON.stringify({
    carroceria: [carroceria.vertices, carroceria.triangulos, carroceria.faces.map((f) => f.nomes)],
    rodas: Object.entries(rodas).map(([nome, r]) => [nome, r.vertices, r.triangulos]),
    vidros: Object.entries(vidros).map(([nome, v]) => [nome, v.vertices, v.triangulos]),
  }));
  return { esqueleto, vistas, camadas, carroceria, rodas, vistasDasRodas, vidros, vistasDosVidros: vistasDosVidro, tecnicaDoVidro: vidro, numeroDeTriangulos, impressao };
}
