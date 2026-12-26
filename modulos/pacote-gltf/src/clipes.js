/* clipes.js — a parte comum de um objeto que se move: o esqueleto (os nós que a pele ou um clipe usa, com os pais) e o arquivo só de clipes.
   A classe do esqueleto é o sha256 dos nomes, pais e repouso: quem tem a mesma classe toca os mesmos clipes. */
import { canonico, ordemDeTexto, recusar, sha256 } from './base.js';
import { Escritor, lerAcessor } from './documento.js';
import { GERADOR, NOME_DA_CENA } from './fundir.js';

export const FORMATO_DO_ESQUELETO = 'modelar.esqueleto-do-pacote@1';
export const FORMATO_DOS_MOVIMENTOS = 'modelar.movimentos-do-glb@1';

const paisDe = (json) => {
  const pai = new Map();
  json.nodes.forEach((n, i) => (n.children ?? []).forEach((c) => pai.set(c, i)));
  return pai;
};

/* os nós do esqueleto, na ordem do arquivo */
function nosDoEsqueleto(json) {
  const pai = paisDe(json);
  const usados = new Set();
  const sobe = (i) => { for (let c = i; c !== undefined && !usados.has(c); c = pai.get(c)) usados.add(c); };
  for (const s of json.skins ?? []) s.joints.forEach(sobe);
  for (const a of json.animations ?? []) for (const c of a.channels) {
    if (c.target.path === 'weights') recusar('conteudo-nao-suportado', 'O pacote ainda não leva clipe de morfo.');
    sobe(c.target.node);
  }
  return [...usados].sort((a, b) => a - b);
}

/** Os nós `indices` como ossos, em ordem de nome, e o sha256 deles. */
export function ossosDosNos(json, indices) {
  const pai = paisDe(json);
  return indices.map((i) => {
    const n = json.nodes[i];
    if (n.matrix) recusar('conteudo-nao-suportado', `O nó '${n.name}' se move e tem matriz; use translação, giro e escala.`, { nome: n.name });
    return { nome: n.name, pai: pai.has(i) ? json.nodes[pai.get(i)].name : null, translacao: n.translation ?? [0, 0, 0], rotacao: n.rotation ?? [0, 0, 0, 1], escala: n.scale ?? [1, 1, 1] };
  }).sort((a, b) => ordemDeTexto(a.nome, b.nome));
}
export const shaDoEsqueleto = (ossos) => sha256(canonico(ossos));

/** O esqueleto do documento, ou null para o objeto sem pele e sem clipe. */
export function esqueletoDe(json) {
  const indices = nosDoEsqueleto(json);
  if (!indices.length) return null;
  const ossos = ossosDosNos(json, indices);
  return { sha256: shaDoEsqueleto(ossos), ossos };
}

/** O .glb que só leva o esqueleto e os clipes. */
export function arquivoDosClipes(doc) {
  const { json } = doc;
  const indices = nosDoEsqueleto(json);
  const novo = new Map(indices.map((i, k) => [i, k]));
  const pai = paisDe(json);
  const nodes = indices.map((i) => {
    const { mesh: _, skin: __, children, ...n } = json.nodes[i];
    const filhos = (children ?? []).filter((c) => novo.has(c)).map((c) => novo.get(c));
    return { ...n, ...(filhos.length ? { children: filhos } : {}) };
  });
  const escritor = new Escritor();
  const copiados = new Map();
  const copiar = (i) => {
    if (!copiados.has(i)) copiados.set(i, escritor.acessor(lerAcessor(doc, i)));
    return copiados.get(i);
  };
  const animations = json.animations.map((a) => ({
    ...a,
    samplers: a.samplers.map((s) => ({ ...s, input: copiar(s.input), output: copiar(s.output) })),
    channels: a.channels.map((c) => ({ ...c, target: { ...c.target, node: novo.get(c.target.node) } })),
  }));
  return escritor.fechar({
    asset: { ...json.asset, generator: GERADOR },
    scene: 0,
    scenes: [{ name: NOME_DA_CENA, nodes: indices.filter((i) => !novo.has(pai.get(i))).map((i) => novo.get(i)) }],
    nodes,
    animations,
  });
}

const FOLGA_DA_DURACAO = 1e-3;

/** Os canais de cada clipe do arquivo, pelo nome do nó: o que o motor toca. */
export function canaisDe(doc) {
  return new Map((doc.json.animations ?? []).map((a) => {
    let fim = 0;
    const canais = a.channels.map((c) => {
      const s = a.samplers[c.sampler], tempos = [...lerAcessor(doc, s.input).dados];
      fim = Math.max(fim, tempos[tempos.length - 1]);
      return [doc.json.nodes[c.target.node].name, c.target.path, s.interpolation ?? 'LINEAR', tempos, [...lerAcessor(doc, s.output).dados]];
    }).sort((x, y) => ordemDeTexto(`${x[0]} ${x[1]}`, `${y[0]} ${y[1]}`));
    return [a.name, { fim, canais, extras: a.extras ?? null }];
  }));
}

/** As entradas do manifesto, com o arquivo de movimentos casado com os clipes do .glb; `conteudo` é o resumo dos canais. */
export function clipesDoManifesto(doc, movimentos) {
  const animacoes = canaisDe(doc);
  if (!animacoes.size && !movimentos) return [];
  if (movimentos?.formato !== FORMATO_DOS_MOVIMENTOS) recusar('movimentos-invalidos', `Os clipes pedem o arquivo de movimentos no formato '${FORMATO_DOS_MOVIMENTOS}'.`);
  const ids = movimentos.clipes.map((c) => c.id);
  const sobra = [...ids.filter((i) => !animacoes.has(i)), ...[...animacoes.keys()].filter((i) => !ids.includes(i))];
  if (sobra.length || new Set(ids).size !== ids.length) recusar('clipe-ausente', `O .glb e o arquivo de movimentos não têm os mesmos clipes: ${sobra.join(', ') || 'há id repetido'}.`, { clipes: sobra });
  return movimentos.clipes.map((c) => {
    const { fim, canais, extras } = animacoes.get(c.id);
    if (!(Math.abs(fim - c.duracao) <= FOLGA_DA_DURACAO)) recusar('clipe-errado', `O clipe '${c.id}' declara ${c.duracao} s e a última chave está em ${fim} s.`, { clipe: c.id });
    /* o .glb diz o mesmo que o arquivo de movimentos, clipe por clipe */
    const { id, ...declarado } = c;
    if (!extras?.movimento) recusar('clipe-errado', `O clipe '${id}' não traz o movimento no .glb; exporte o .glb de novo.`, { clipe: id });
    const difere = [...new Set([...Object.keys(declarado), ...Object.keys(extras.movimento)])].filter((k) => canonico(declarado[k] ?? null) !== canonico(extras.movimento[k] ?? null)).sort(ordemDeTexto);
    if (difere.length) recusar('clipe-errado', `O clipe '${id}' diz no arquivo de movimentos outra coisa que no .glb: ${difere.join(', ')}.`, { clipe: id });
    return { id: c.id, sha256: c.sha256, duracao: c.duracao, repete: c.repete, velocidade: c.velocidade ?? null, contatos: c.contatos ?? [], eventos: c.eventos ?? [], conteudo: sha256(canonico([canais, extras])) };
  });
}
