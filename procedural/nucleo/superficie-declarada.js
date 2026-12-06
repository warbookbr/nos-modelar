/* superficie-declarada.js — a superfície-guia de um retalho de `gaiolaPorRede` declarada como dado, no lugar da função.
 *
 * FICHA superficieDeclarada
 * serve: projetar o miolo de um retalho na superfície-guia por uma declaração de dados, com tipo nomeado e parâmetros numéricos, que a rede
 *   valida, avalia sempre do mesmo jeito e compara pelo conteúdo. A função `(pontoMm) => [x, y, z]` continua aceita, como recurso provisório:
 *   ela não tem chave de conteúdo, e a rede que a usa não se guarda entre processos (`memoria-da-geracao.js`).
 * tipos:
 *   secoesPorGuias: a coordenada de `saida` como função de `parametro` e `altura`, pelas guias. Cada guia é a Catmull-Rom centrípeta
 *     (`curvaCentripeta`) por pontos [parametro, saida, altura], com o parâmetro monótono ao longo dela; no parâmetro do ponto, cada guia dá
 *     o seu par [saida, altura] (a busca binária de `iteracoes` passos na fração do comprimento; fora do intervalo da guia, a ponta), a seção
 *     é a Catmull-Rom centrípeta por esses pares, na ordem das guias, com a altura monótona ao longo dela, e a saída é a da seção na altura
 *     do ponto (a mesma busca; fora do intervalo, a ponta). `pisoDaAltura` sobe a altura do ponto a ele antes da conta, e o ponto devolvido
 *     leva a altura subida; `deslocamentoDoParametro` é subtraído do parâmetro do ponto antes de ler as guias (as guias de uma forma posta
 *     noutro lugar ao longo do parâmetro), e o ponto devolvido leva o parâmetro de entrada; `arredondar` arredonda cada coordenada devolvida
 *     a essa quantidade de casas decimais.
 *     { tipo: 'secoesPorGuias', eixos: { parametro, saida, altura } (três eixos distintos de 'x', 'y', 'z'), guias: [[[p, s, h], ...], ...]
 *       (duas ou mais guias de dois ou mais pontos finitos), pisoDaAltura?: número, deslocamentoDoParametro?: número, iteracoes?: inteiro de 1 a 64 (16), arredondar?: inteiro
 *       de 0 a 12 }
 * unidades: mm, como o ponto que a rede projeta.
 * Determinística: a mesma declaração dá a mesma conta, bit a bit; duas declarações de mesmo conteúdo dão o mesmo avaliador (o mesmo objeto),
 * e a rede, que agrupa as superfícies de um vértice pelo avaliador, as trata como uma só. */

import { curvaCentripeta } from './gaiola-interpolada.js';
import { chaveExata } from './memoria-de-pura.js';

export class ErroSuperficieDeclarada extends Error {
  constructor(mensagem) { super(`superficie: ${mensagem}`); this.name = 'ErroSuperficieDeclarada'; }
}
const falha = (m) => { throw new ErroSuperficieDeclarada(m); };

export const TIPOS_DE_SUPERFICIE = Object.freeze(['secoesPorGuias']);
const EIXOS = ['x', 'y', 'z'];
const ehNumero = (x) => typeof x === 'number' && Number.isFinite(x);

/* os avaliadores feitos, pela chave exata da declaração: o mesmo conteúdo, o mesmo avaliador */
const AVALIADORES = new Map();
const MAXIMO_DE_AVALIADORES = 64;

/** A superfície é uma declaração de dados (e não uma função)? */
export function ehSuperficieDeclarada(valor) {
  return valor !== null && typeof valor === 'object' && !Array.isArray(valor) && typeof valor.tipo === 'string';
}

function lerSecoesPorGuias(d, onde) {
  const permitidos = new Set(['tipo', 'eixos', 'guias', 'pisoDaAltura', 'deslocamentoDoParametro', 'iteracoes', 'arredondar']);
  for (const k of Object.keys(d)) if (!permitidos.has(k)) falha(`${onde}: o campo ${JSON.stringify(k)} não existe em secoesPorGuias; os campos são ${[...permitidos].join(', ')}`);
  const e = d.eixos;
  if (!e || typeof e !== 'object' || ![e.parametro, e.saida, e.altura].every((x) => EIXOS.includes(x)) || new Set([e.parametro, e.saida, e.altura]).size !== 3) {
    falha(`${onde}: eixos precisa ser { parametro, saida, altura }, três eixos distintos de 'x', 'y' e 'z', e veio ${JSON.stringify(e)}`);
  }
  if (!Array.isArray(d.guias) || d.guias.length < 2) falha(`${onde}: guias precisa ser lista de duas ou mais guias, e veio ${d.guias?.length ?? JSON.stringify(d.guias)}`);
  d.guias.forEach((g, k) => {
    if (!Array.isArray(g) || g.length < 2) falha(`${onde}: a guia ${k} precisa de dois ou mais pontos [parametro, saida, altura]`);
    g.forEach((p, i) => { if (!Array.isArray(p) || p.length !== 3 || !p.every(ehNumero)) falha(`${onde}: o ponto ${i} da guia ${k} precisa ser [parametro, saida, altura] finitos, e veio ${JSON.stringify(p)}`); });
    /* o parâmetro estritamente monótono, ponto a ponto: a guia que vai e volta tem dois pontos no mesmo parâmetro, e a busca acharia um deles */
    const sinal = Math.sign(g[1][0] - g[0][0]);
    for (let i = 1; i < g.length; i += 1) {
      if (sinal === 0 || Math.sign(g[i][0] - g[i - 1][0]) !== sinal) falha(`${onde}: o parâmetro da guia ${k} precisa ser estritamente monótono ponto a ponto, e vai de ${g[i - 1][0]} a ${g[i][0]} entre os pontos ${i - 1} e ${i}`);
    }
  });
  if (d.pisoDaAltura != null && !ehNumero(d.pisoDaAltura)) falha(`${onde}: pisoDaAltura precisa ser número finito, e veio ${JSON.stringify(d.pisoDaAltura)}`);
  if (d.deslocamentoDoParametro != null && !ehNumero(d.deslocamentoDoParametro)) falha(`${onde}: deslocamentoDoParametro precisa ser número finito, e veio ${JSON.stringify(d.deslocamentoDoParametro)}`);
  const iteracoes = d.iteracoes ?? 16;
  if (!Number.isInteger(iteracoes) || iteracoes < 1 || iteracoes > 64) falha(`${onde}: iteracoes precisa ser inteiro de 1 a 64, e veio ${JSON.stringify(d.iteracoes)}`);
  if (d.arredondar != null && (!Number.isInteger(d.arredondar) || d.arredondar < 0 || d.arredondar > 12)) falha(`${onde}: arredondar precisa ser inteiro de 0 a 12 casas, e veio ${JSON.stringify(d.arredondar)}`);
  return { eixos: e, guias: d.guias, piso: d.pisoDaAltura ?? null, deslocamento: d.deslocamentoDoParametro ?? null, iteracoes, arredondar: d.arredondar ?? null };
}

/* a busca binária na fração da curva pela coordenada `k` do ponto da curva, como as receitas a escreviam: `decresce` diz o sentido */
function buscar(curva, k, alvo, decresce, iteracoes) {
  let lo = 0;
  let hi = 1;
  for (let it = 0; it < iteracoes; it += 1) {
    const mid = (lo + hi) / 2;
    const v = curva.naFracao(mid)[k];
    if (decresce ? v > alvo : v < alvo) lo = mid;
    else hi = mid;
  }
  return curva.naFracao((lo + hi) / 2);
}

function avaliadorDeSecoesPorGuias({ eixos, guias, piso, deslocamento, iteracoes, arredondar }) {
  const iP = EIXOS.indexOf(eixos.parametro); const iS = EIXOS.indexOf(eixos.saida); const iH = EIXOS.indexOf(eixos.altura);
  const feitas = guias.map((pts, k) => ({ pts, curva: curvaCentripeta(pts, `guia ${k}`), decresce: pts[0][0] > pts[pts.length - 1][0] }));
  /* o par [saida, altura] da guia no parâmetro t */
  const naGuia = ({ pts, curva, decresce }, t) => {
    const ult = pts[pts.length - 1];
    if (decresce ? t >= pts[0][0] : t <= pts[0][0]) return [pts[0][1], pts[0][2]];
    if (decresce ? t <= ult[0] : t >= ult[0]) return [ult[1], ult[2]];
    const p = buscar(curva, 0, t, decresce, iteracoes);
    return [p[1], p[2]];
  };
  const saidaEm = (t, h) => {
    const pts = feitas.map((g) => naGuia(g, t));
    const ult = pts[pts.length - 1];
    /* a seção de altura constante segue a regra da que sobe: até a altura, o primeiro par; acima dela, o último */
    const sobe = !(pts[0][1] > ult[1]);
    if (sobe ? h <= pts[0][1] : h >= pts[0][1]) return pts[0][0];
    if (sobe ? h >= ult[1] : h <= ult[1]) return ult[0];
    const secao = curvaCentripeta(pts, 'secao');
    return buscar(secao, 1, h, !sobe, iteracoes)[0];
  };
  const fator = arredondar === null ? null : 10 ** arredondar;
  return (ponto) => {
    const t = ponto[iP];
    const h = piso === null ? ponto[iH] : Math.max(piso, ponto[iH]);
    const q = [0, 0, 0];
    q[iP] = t; q[iH] = h; q[iS] = saidaEm(deslocamento === null ? t : t - deslocamento, h);
    return fator === null ? q : q.map((x) => Math.round(x * fator) / fator);
  };
}

/**
 * O avaliador `(pontoMm) => [x, y, z]` da superfície declarada, validada (recusa com `ErroSuperficieDeclarada`, dizendo o campo). Declarações
 * de mesmo conteúdo dão o mesmo avaliador. `onde` diz quem declarou, para a recusa.
 */
export function avaliadorDaSuperficie(declaracao, onde = 'a superfície') {
  if (!ehSuperficieDeclarada(declaracao)) falha(`${onde}: a superfície declarada é { tipo, ... }, e veio ${JSON.stringify(declaracao)}`);
  if (!TIPOS_DE_SUPERFICIE.includes(declaracao.tipo)) falha(`${onde}: o tipo ${JSON.stringify(declaracao.tipo)} não existe; os tipos são ${TIPOS_DE_SUPERFICIE.join(', ')}`);
  const chave = chaveExata(declaracao);
  if (chave === null) falha(`${onde}: a superfície declarada só leva dados (números, textos, listas e objetos simples)`);
  const feito = AVALIADORES.get(chave);
  if (feito) return feito;
  const avaliador = avaliadorDeSecoesPorGuias(lerSecoesPorGuias(declaracao, onde));
  AVALIADORES.set(chave, avaliador);
  if (AVALIADORES.size > MAXIMO_DE_AVALIADORES) AVALIADORES.delete(AVALIADORES.keys().next().value);
  return avaliador;
}

/* O REGISTRO DA SUPERFÍCIE EM FUNÇÃO, para o gate que lista as receitas que ainda a usam (`tools/modelar/guardas/superficie-em-funcao.mjs`):
   enquanto `fn` roda, cada retalho de rede com a superfície em função é anotado pelo nome. Fora do registro, anotar não faz nada. */
let anotadas = null;

/** Abre o registro e devolve quem o encerra, que devolve os nomes anotados, na ordem: para quem importa a receita (assíncrono) dentro dele. */
export function abrirRegistroDeSuperficiesEmFuncao() {
  const anterior = anotadas; const retalhos = [];
  anotadas = retalhos;
  return () => { anotadas = anterior; return retalhos; };
}

/** registrarSuperficiesEmFuncao(fn) -> { resultado, retalhos }: os nomes dos retalhos com superfície em função das redes montadas por `fn`, na ordem. */
export function registrarSuperficiesEmFuncao(fn) {
  const encerrar = abrirRegistroDeSuperficiesEmFuncao();
  let resultado;
  try { resultado = fn(); } catch (erro) { encerrar(); throw erro; }
  return { resultado, retalhos: encerrar() };
}

/** Anota o retalho de rede com a superfície em função, no registro em curso. */
export function anotarSuperficieEmFuncao(retalho) {
  if (anotadas) anotadas.push(retalho);
}

