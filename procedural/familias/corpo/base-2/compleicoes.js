/* compleicoes.js — as compleições da base 2 como deslocamento da mesma malha, por dois números: `gordura`, de -1 (magro) a 1 (pesado), e `musculo`, de 0 a 1 (forte). 0 e 0 é o
 * médio, que sai sem passar por aqui. Os três campos (magro, forte e pesado) são dado, um deslocamento por ponto da alta, gravado por `tools/corpo/base-2-compleicoes.mjs`; entre
 * os pontos nomeados o corpo é a soma dos campos, e o músculo soma menos quanto mais gordura há por cima. Faces, ordem dos pontos, anéis, zonas, vincos e esqueleto são os do médio, e os
 * pesos também, fora os da frente do pescoço com gordura. A intermediária e a leve acompanham a pele da alta pela conta de `forma.js`. A forma não foi aprovada pela pessoa. */
import { levarAForma, normaisDaPele } from './forma.js';

export const COMPLEICOES_DA_BASE_2 = Object.freeze({
  magro: Object.freeze({ gordura: -1, musculo: 0 }), medio: Object.freeze({ gordura: 0, musculo: 0 }),
  forte: Object.freeze({ gordura: 0, musculo: 1 }), pesado: Object.freeze({ gordura: 1, musculo: 0 }),
});
export const FAIXAS_DA_COMPLEICAO = Object.freeze({ gordura: Object.freeze([-1, 1]), musculo: Object.freeze([0, 1]) });
export const CAMPOS_DA_COMPLEICAO = Object.freeze(['magro', 'forte', 'pesado']);
/* o passo do dado, em milímetro, e quanto do músculo a gordura de um pesado esconde */
export const PASSO_DO_CAMPO = 0.05;
const SOB_A_GORDURA = 0.5;

/** A compleição conferida: `{ gordura, musculo }`; o campo que falta é 0, e o que sai da faixa é recusado com o nome dele. */
export function conferirCompleicao(dada = {}) {
  for (const k of Object.keys(dada)) if (!Object.hasOwn(FAIXAS_DA_COMPLEICAO, k)) throw new Error(`base-2: a compleição não tem o campo '${k}'; tem gordura e musculo`);
  return Object.fromEntries(Object.entries(FAIXAS_DA_COMPLEICAO).map(([campo, [de, ate]]) => {
    const x = dada[campo] ?? 0;
    if (typeof x !== 'number' || !(x >= de && x <= ate)) throw new Error(`base-2: o campo '${campo}' é ${x === '' ? 'vazio' : x}; a faixa é de ${de} a ${ate}`);
    return [campo, x + 0];
  }));
}

/** `pesado` ou `gordura=0.5,musculo=0.3` em `{ gordura, musculo }`. */
export function lerCompleicao(texto) {
  if (Object.hasOwn(COMPLEICOES_DA_BASE_2, texto)) return { ...COMPLEICOES_DA_BASE_2[texto] };
  if (!texto.includes('=')) throw new Error(`base-2: a compleição '${texto}' não existe; use ${Object.keys(COMPLEICOES_DA_BASE_2).join(', ')} ou gordura=<n>,musculo=<n>`);
  const dada = {};
  for (const parte of texto.split(',')) {
    const [campo, valor, ...mais] = parte.split('=');
    if (Object.hasOwn(dada, campo)) throw new Error(`base-2: o campo '${campo}' aparece duas vezes`);
    dada[campo] = valor === undefined || valor.trim() === '' || mais.length ? '' : Number(valor);
    if (Number.isNaN(dada[campo])) dada[campo] = valor;
  }
  return conferirCompleicao(dada);
}

/* o dado: o número de pontos e, por campo e eixo, a diferença de cada inteiro para o do ponto anterior, com o byte baixo e o alto em blocos separados, que comprimem melhor */
/** Os campos `{ magro, forte, pesado }`, um deslocamento em mm por ponto da alta, em um `Uint8Array`. */
export function codificarCampos(campos) {
  const n = campos[CAMPOS_DA_COMPLEICAO[0]].length, total = CAMPOS_DA_COMPLEICAO.length * 3 * n, saida = new Uint8Array(4 + 2 * total);
  new DataView(saida.buffer).setUint32(0, n, true);
  let i = 0;
  for (const nome of CAMPOS_DA_COMPLEICAO) for (let e = 0; e < 3; e += 1) {
    if (campos[nome].length !== n) throw new Error(`base-2: o campo '${nome}' tem ${campos[nome].length} pontos, e o primeiro tem ${n}`);
    let antes = 0;
    for (const d of campos[nome]) {
      const q = Math.round(d[e] / PASSO_DO_CAMPO), dif = q - antes; antes = q;
      if (dif < -32768 || dif > 32767) throw new Error(`base-2: o campo '${nome}' salta ${d[e]} mm, que não cabe no dado`);
      saida[4 + i] = dif & 255; saida[4 + total + i] = (dif >> 8) & 255; i += 1;
    }
  }
  return saida;
}

export function decodificarCampos(bytes) {
  const b = Uint8Array.from(bytes), n = new DataView(b.buffer).getUint32(0, true), total = CAMPOS_DA_COMPLEICAO.length * 3 * n;
  if (b.length !== 4 + 2 * total) throw new Error(`base-2: o dado das compleições tem ${b.length} bytes, e ${n} pontos pedem ${4 + 2 * total}`);
  let i = 0;
  return Object.fromEntries(CAMPOS_DA_COMPLEICAO.map((nome) => {
    const campo = Array.from({ length: n }, () => [0, 0, 0]);
    for (let e = 0; e < 3; e += 1) {
      let q = 0;
      for (let v = 0; v < n; v += 1) { q += ((b[4 + i] | (b[4 + total + i] << 8)) << 16) >> 16; campo[v][e] = q * PASSO_DO_CAMPO; i += 1; }
    }
    return [nome, campo];
  }));
}

/** O deslocamento de cada ponto da alta nesta compleição. */
export function deslocamentoDaCompleicao(campos, { gordura, musculo }) {
  const g = gordura < 0 ? campos.magro : campos.pesado, a = Math.abs(gordura), m = musculo * (1 - SOB_A_GORDURA * Math.max(0, gordura));
  return g.map((d, v) => d.map((x, e) => a * x + m * campos.forte[v][e]));
}

const casas = (x) => Math.round(x * 1e4) / 1e4 + 0;
const unit = (a) => { const t = Math.hypot(...a) || 1; return a.map((x) => x / t); };
/* média com os vizinhos, `voltas` vezes */
function alisar(campo, vizinhos, voltas) {
  let c = campo;
  for (let k = 0; k < voltas; k += 1) c = c.map((v, i) => v.map((x, e) => 0.5 * x + (0.5 * vizinhos[i].reduce((s, j) => s + c[j][e], 0)) / vizinhos[i].length));
  return c;
}
/* a faixa acima do joelho, onde os anéis da base são densos e a coxa grossa desenha um risco: ali a normal se alisa com a gordura */
const faixaDoJoelho = ([x, y]) => Math.min(1, 1.5 * Math.exp(-(((y - 578) / (y < 578 ? 28 : 34)) ** 2))) * Math.min(1, Math.max(0, (y - 520) / 25)) * (Math.abs(x) < 260 ? 1 : 0);

/** A alta com a compleição: os pontos andam e a normal de canto gira o quanto a da pele girou, com a diferença alisada para não riscar os anéis densos. */
export function altaComCompleicao(alta, campos, compleicao) {
  if (campos.magro.length !== alta.vertices.length) throw new Error(`base-2: as compleições são de uma alta de ${campos.magro.length} pontos, e esta tem ${alta.vertices.length}; grave-as de novo com tools/corpo/base-2-compleicoes.mjs`);
  const D = deslocamentoDaCompleicao(campos, compleicao);
  const vertices = alta.vertices.map((p, v) => { const q = p.map((x, e) => casas(x + D[v][e])); if (Math.abs(p[0]) < 1e-3) q[0] = p[0]; return q; });
  const viz = alta.vertices.map(() => new Set());
  for (const f of alta.faces) f.forEach((a, i) => { viz[a].add(f[(i + 1) % 3]); viz[f[(i + 1) % 3]].add(a); });
  const vizinhos = viz.map((s) => [...s]);
  const antes = normaisDaPele(alta.vertices, alta.faces), depois = normaisDaPele(vertices, alta.faces);
  const giro = alisar(depois.map((n, v) => n.map((x, e) => x - antes[v][e])), vizinhos, 6), lisa = alisar(depois, vizinhos, 20).map(unit);
  const joelho = alta.vertices.map((p) => faixaDoJoelho(p) * Math.max(0, compleicao.gordura));
  const normais = alta.normais.map((cantos, i) => cantos.map((n, k) => {
    const v = alta.faces[i][k], g = giro[v], j = joelho[v];
    if (j === 0 && Math.hypot(...g) < 1e-7) return n;
    const q = unit([n[0] + g[0], n[1] + g[1], n[2] + g[2]]);
    return unit(q.map((x, e) => x * (1 - j) + lisa[v][e] * j)).map(casas);
  }));
  return { ...alta, vertices, normais };
}

/* A PAPADA. A bolsa sob o queixo leva a pele para longe do pivô da cabeça, e com os pesos do médio ela estica acima do teto quando a cabeça gira. Na frente do pescoço o peso
   da cabeça se alisa entre vizinhos, na proporção da gordura; só entram os pontos presos ao pescoço e à cabeça, e quem decide o lugar é a forma do médio */
const VOLTAS_DA_PAPADA = 20, DO_PESCOCO = new Set(['pescoco', 'cabeca']);
const sobOQueixo = ([x, y, z]) => Math.abs(x) < 70 && y > 1500 && y < 1590 && z > 20;
export function pesosDaPapada({ vertices, faces, pesos }, gordura) {
  if (!(gordura > 0)) return pesos;
  const dele = pesos.map((w) => [...w.keys()].every((n) => DO_PESCOCO.has(n))), viz = vertices.map(() => new Set());
  for (const f of faces) f.forEach((a, i) => { viz[a].add(f[(i + 1) % 3]); viz[f[(i + 1) % 3]].add(a); });
  const mexe = vertices.map((p, v) => (dele[v] && sobOQueixo(p) ? [...viz[v]].filter((u) => dele[u]) : null));
  const antes = pesos.map((w) => w.get('cabeca') ?? 0);
  let c = antes;
  for (let k = 0; k < VOLTAS_DA_PAPADA; k += 1) c = c.map((x, v) => (mexe[v]?.length ? 0.5 * x + (0.5 * mexe[v].reduce((s, u) => s + c[u], 0)) / mexe[v].length : x));
  return pesos.map((w, v) => {
    const novo = casas(antes[v] + gordura * (c[v] - antes[v]));
    if (!mexe[v] || novo === antes[v]) return w;
    return new Map([['pescoco', casas(1 - novo)], ['cabeca', novo]].filter(([, x]) => x > 0));
  });
}

/** A versão `malha` na compleição: a alta recebe o campo; a intermediária e a leve, a alta nova levada a elas. `alta` é a alta gravada. */
export function comCompleicao(versao, malha, alta, campos, compleicao) {
  const nova = altaComCompleicao(versao === 'alto' ? malha : alta, campos, compleicao);
  const andada = versao === 'alto' ? nova : levarAForma(malha, alta, nova);
  return { ...andada, pesos: pesosDaPapada(malha, compleicao.gordura) };
}
