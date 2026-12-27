/* pele.js — o que o .glb ganha com `esqueleto` e `clipes`: os ossos em árvore de nós, a pele (matrizes inversas de ligação),
   JOINTS_0 e WEIGHTS_0 por vértice, uma animação por clipe e o conteúdo do arquivo ao lado (`modelar.movimentos-do-glb@1`,
   modulos/movimento/FORMATO.md). O repouso é a identidade no pivô: o nó do osso só tem translação, a do pivô menos a do pai.
   Puro: sem disco, relógio nem acaso. */
import { createHash } from 'node:crypto';
import { comAuxiliares, conferirAuxiliares, influenciasDoVertice, validarClipe } from '../../../procedural/nucleo/animacao.js';

export const FORMATO_DOS_MOVIMENTOS = 'modelar.movimentos-do-glb@1';
const arredonda = (v) => Math.round(v * 1e6) / 1e6 + 0;

/* o JSON com as chaves em ordem, para o hash do clipe não depender de como o objeto foi montado */
const emOrdem = (v) => (Array.isArray(v) ? v.map(emOrdem)
  : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, emOrdem(v[k])])) : v);
export const hashDoClipe = (clipe) => createHash('sha256').update(JSON.stringify(emOrdem(clipe))).digest('hex');

/** Confere o esqueleto e os pesos da malha; devolve as influências por vértice e o que os nós e a pele precisam. */
export function prepararPele(neutro, esqueleto, usados, Erro, teto = null) {
  if (teto !== null && ![1, 2, 3, 4].includes(teto)) throw new Erro('teto-invalido', `'ossosPorVertice' precisa ser 1, 2, 3 ou 4, e veio ${teto}.`);
  const nao = (codigo, m, detalhes = {}) => { throw new Erro(codigo, m, detalhes); };
  const ossos = esqueleto?.ossos;
  if (!Array.isArray(ossos) || !ossos.length) nao('esqueleto-invalido', "O esqueleto precisa de 'ossos', uma lista.");
  const idx = new Map();
  ossos.forEach((o, i) => {
    if (typeof o.nome !== 'string' || !o.nome || idx.has(o.nome)) nao('esqueleto-invalido', `Osso sem nome ou repetido: '${o.nome}'.`, { osso: o.nome });
    idx.set(o.nome, i);
  });
  const pivos = ossos.map((o) => {
    const p = o.pivo ?? [0, 0, 0];
    if (!Array.isArray(p) || p.length !== 3 || !p.every(Number.isFinite)) nao('esqueleto-invalido', `O pivô do osso '${o.nome}' precisa ter três números (use o esqueleto resolvido, neutro.esqueleto).`, { osso: o.nome });
    return p.map(arredonda);
  });
  for (const o of ossos) {
    const visto = new Set();
    for (let c = o; c.pai != null; c = ossos[idx.get(c.pai)]) {
      if (!idx.has(c.pai)) nao('esqueleto-invalido', `O osso '${c.nome}' tem pai '${c.pai}', que não existe.`, { osso: c.nome });
      if (visto.has(c.nome)) nao('esqueleto-invalido', `Ciclo de pais no osso '${o.nome}'.`, { osso: o.nome });
      visto.add(c.nome);
    }
  }
  try { conferirAuxiliares(ossos.map((o, i) => ({ ...o, pai: o.pai ?? null, pivo: pivos[i] }))); } catch (e) { nao('esqueleto-invalido', e.message); }
  const influencias = new Map();
  const sem = [];
  const cortados = [];
  for (const id of [...usados].sort((a, b) => a - b)) {
    const pesos = neutro.pesos?.get(id);
    for (const nome of pesos?.keys() ?? []) if (!idx.has(nome)) nao('osso-ausente', `O vértice ${id} tem peso no osso '${nome}', que o esqueleto dado não tem.`, { vertice: id, osso: nome });
    const quantos = [...(pesos?.values() ?? [])].filter((w) => w > 0).length;
    if (teto !== null && quantos > teto) nao('ossos-demais', `O vértice ${id} tem peso em ${quantos} ossos, e o teto pedido é ${teto}; pese-o em menos ossos ou suba 'ossosPorVertice'.`, { vertice: id, ossos: quantos, teto });
    if (quantos > 4) cortados.push(id);
    const inf = influenciasDoVertice(pesos, idx);
    if (!(inf.w[0] > 0)) sem.push(id); else influencias.set(id, inf);
  }
  if (sem.length) nao('vertice-sem-peso', `${sem.length} de ${usados.size} vértices não têm peso (ex.: vértice ${sem[0]}).`, { quantos: sem.length, exemplo: sem[0] });
  return { ossos, idx, pivos, influencias, cortados };
}

/** O repouso de cada osso em relação ao pai. */
const repousoDe = (pele, i) => {
  const pai = pele.ossos[i].pai;
  const pp = pai == null ? [0, 0, 0] : pele.pivos[pele.idx.get(pai)];
  return pele.pivos[i].map((v, k) => arredonda(v - pp[k]));
};

/** Acrescenta a `nodes` os nós dos ossos e devolve { juntas, raiz }. Com mais de um osso sem pai, um nó `esqueleto` os junta. */
export function nosDosOssos(nodes, pele, Erro) {
  const nomes = new Set(nodes.map((n) => n.name));
  const inicio = nodes.length;
  const juntas = pele.ossos.map((_, i) => inicio + i);
  pele.ossos.forEach((o, i) => {
    if (nomes.has(o.nome)) throw new Erro('no-duplicado', `O osso '${o.nome}' tem o nome de outro nó do arquivo.`, { nome: o.nome });
    const t = repousoDe(pele, i);
    const filhos = juntas.filter((_, j) => pele.ossos[j].pai === o.nome);
    nodes.push({ name: o.nome, ...(t.some((v) => v !== 0) ? { translation: t } : {}), ...(filhos.length ? { children: filhos } : {}) });
  });
  const raizes = juntas.filter((_, i) => pele.ossos[i].pai == null);
  if (raizes.length === 1) return { juntas, raiz: raizes[0] };
  if (nomes.has('esqueleto') || pele.idx.has('esqueleto')) throw new Erro('no-duplicado', "O nome 'esqueleto' é do nó que junta as raízes.", { nome: 'esqueleto' });
  nodes.push({ name: 'esqueleto', children: raizes });
  return { juntas, raiz: nodes.length - 1 };
}

export function matrizesInversas(pele) {
  const m = new Float32Array(pele.ossos.length * 16);
  pele.pivos.forEach((p, i) => m.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0 - p[0], 0 - p[1], 0 - p[2], 1], 16 * i));
  return m;
}

/* O glTF manda girar pelo arco entre duas chaves, e a Unity mistura as componentes: num trecho de 90 graus a ponta de um braço de 0,7 m se
   afasta 11 mm, e num de 15 graus, 0,05 mm. O trecho linear maior que isto ganha chaves sobre o mesmo arco, e o movimento não muda. */
export const GIRO_MAXIMO_ENTRE_CHAVES = 15;
export function adensarRotacao(tempos, valores, maximoEmGraus = GIRO_MAXIMO_ENTRE_CHAVES) {
  const t = [tempos[0]];
  const v = [valores[0]];
  for (let i = 1; i < tempos.length; i += 1) {
    const a = valores[i - 1];
    const b = valores[i];
    /* o clipe conferido tem o sinal do vizinho, e o produto não é negativo */
    const meio = Math.acos(Math.min(1, a.reduce((soma, x, k) => soma + x * b[k], 0)));
    const partes = Math.max(1, Math.ceil((meio * 360) / Math.PI / maximoEmGraus - 1e-6));
    for (let k = 1; k < partes; k += 1) {
      const u = k / partes;
      const pa = Math.sin((1 - u) * meio) / Math.sin(meio);
      const pb = Math.sin(u * meio) / Math.sin(meio);
      const tempo = arredonda(tempos[i - 1] + (tempos[i] - tempos[i - 1]) * u);
      /* onde o trecho é curto demais, o tempo não cabe em precisão simples e a chave não entra */
      if (!temposSobem([t[t.length - 1], tempo, tempos[i]])) continue;
      t.push(tempo);
      v.push(a.map((x, j) => arredonda(x * pa + b[j] * pb)));
    }
    t.push(tempos[i]);
    v.push(valores[i]);
  }
  return { tempos: t, valores: v };
}

/** Os tempos continuam crescentes na precisão simples em que o `.glb` os grava. */
export const temposSobem = (tempos) => tempos.every((t, i) => !i || Math.fround(t) > Math.fround(tempos[i - 1]));

/** As animações do glTF. `acessor(tipado, tipo, comLimites)` grava no pacote e devolve o índice. */
export function animacoesDe(clipes, esqueleto, pele, juntas, acessor, Erro) {
  if (!Array.isArray(clipes) || !clipes.length) throw new Erro('clipe-invalido', "'clipes' precisa ser uma lista com ao menos um clipe.");
  const ids = new Set();
  return clipes.map((clipe) => {
    try { validarClipe(clipe, esqueleto); } catch (e) { throw new Erro('clipe-invalido', e.message, { clipe: clipe?.id }); }
    if (ids.has(clipe.id)) throw new Erro('clipe-invalido', `Dois clipes se chamam '${clipe.id}'.`, { clipe: clipe.id });
    ids.add(clipe.id);
    const samplers = [];
    const channels = [];
    const entradas = new Map();
    let completo;
    try { completo = comAuxiliares(clipe, esqueleto); } catch (e) { throw new Erro('clipe-invalido', e.message, { clipe: clipe.id }); }
    for (const canal of completo.canais) {
      const c = canal.caminho === 'rotacao' && canal.interpolacao !== 'degrau' ? { ...canal, ...adensarRotacao(canal.tempos, canal.valores) } : canal;
      const chave = c.tempos.join(' ');
      if (!temposSobem(c.tempos)) throw new Erro('clipe-invalido', `No clipe '${clipe.id}', os tempos de '${c.osso}' empatam em precisão simples.`, { clipe: clipe.id });
      if (!entradas.has(chave)) entradas.set(chave, acessor(Float32Array.from(c.tempos), 'SCALAR', true));
      const i = pele.idx.get(c.osso);
      const rotacao = c.caminho === 'rotacao';
      const valores = rotacao ? c.valores : (() => { const r = repousoDe(pele, i); return c.valores.map((v) => v.map((x, k) => x + r[k])); })();
      samplers.push({ input: entradas.get(chave), interpolation: c.interpolacao === 'degrau' ? 'STEP' : 'LINEAR', output: acessor(Float32Array.from(valores.flat()), rotacao ? 'VEC4' : 'VEC3', false) });
      channels.push({ sampler: samplers.length - 1, target: { node: juntas[i], path: rotacao ? 'rotation' : 'translation' } });
    }
    /* o que só o .movimentos.json dizia vai também no .glb, pela mesma conta, para um se conferir contra o outro */
    const { id, ...movimento } = movimentoDoClipe(clipe);
    return { name: id, samplers, channels, extras: { movimento } };
  });
}

const movimentoDoClipe = (c) => ({
  id: c.id, duracao: c.duracao, repete: c.repete, velocidade: c.velocidade ?? null, fase: c.fase ?? {}, contatos: c.contatos ?? [],
  eventos: c.eventos ?? [], comanda: c.comanda ?? null, saiDe: c.saiDe ?? null, voltaA: c.voltaA ?? null, deslocamento: c.deslocamento ?? [],
  sha256: hashDoClipe(c),
});

/** O conteúdo do `<nome>.movimentos.json`, que o script do jogo aplica. */
export function movimentosDoGlb(clipes) {
  return {
    formato: FORMATO_DOS_MOVIMENTOS,
    clipes: clipes.map(movimentoDoClipe),
  };
}
