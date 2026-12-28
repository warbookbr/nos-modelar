/* versoes.mjs — as quatro versões do mesmo pedido no mesmo formato: `{ nome, E, pecas, ms }`, com cada peça em `{ nome, grupo, m, malha }`. A
   versão 0 é o carro detalhado do gerador de hoje, sem mudança, e as outras três saem de `carro-curvo.mjs`. */
import { MATERIAL_DA_PARTE } from '../../../../procedural/pecas/carro-lowpoly-base/receita.js';
import { MATERIAL_DO_DETALHADO, parametrosDoCarro } from '../../../../procedural/familias/carro-lowpoly/index.js';
import { solidoDoCarro } from '../../../../procedural/familias/carro-lowpoly/solido.js';
import { carroCurvo } from './carro-curvo.mjs';
import { malha, wasm } from './solidos.mjs';

export const VERSOES = [
  ['hoje', '0. Detalhado de hoje'], ['suavizada', '1. Suavizada'], ['intermediaria', '2. Intermediária'], ['realistaAntes', '3. Realista'],
];
/** A versão 3 com a lateral numa curva só e o teto firme, que tomou o lugar da que a pessoa viu primeiro. */
export const DEPOIS = ['realista', '3. Realista, com a lateral e o teto novos'];
const MATERIAL = { ...MATERIAL_DA_PARTE, ...MATERIAL_DO_DETALHADO };
const DA_RODA = { aro: 'aro', fundo: 'bolsao', bordaDoAro: 'aro', calota: 'aro', ladoDoMiolo: 'aro', tampaDoMiolo: 'aro' };
const GRUPO = { carroceria: 'lataria', farois: 'faróis e grade', grade: 'faróis e grade', barras: 'faróis e grade', fundos: 'faróis e grade', molduras: 'faróis e grade', paraChoques: 'para-choques', pesDosRetrovisores: 'retrovisores', espelhos: 'retrovisores', macanetas: 'maçanetas' };
function daFace(parte, nomes) {
  const nome = nomes[0].split(':')[1] ?? nomes[0];
  if (parte === 'rodas') return DA_RODA[nome] ?? 'pneu';
  if (parte === 'escapamento' && nomes[0].startsWith('recorte:')) return 'bolsao';
  if (parte !== 'carroceria') return MATERIAL[parte];
  return /[aA]rco|Caixa/.test(nomes.join()) ? 'bolsao' : 'lataria';
}
function deHoje(pedido) {
  const s = solidoDoCarro(parametrosDoCarro({ ...pedido, detalhe: 'detalhado' }));
  const pecas = [];
  for (const parte of ['carroceria', ...Object.keys(MATERIAL).filter((k) => k !== 'carroceria')]) for (const [nome, c] of parte === 'carroceria' ? [['lataria', s.carroceria]] : Object.entries(s[parte] ?? {})) {
    const m = new wasm.Manifold(new wasm.Mesh({ numProp: 3, vertProperties: Float32Array.from(c.vertices.flat()), triVerts: Uint32Array.from(c.triangulos.flat()) }));
    pecas.push({ nome: parte === 'rodas' ? `roda ${nome}` : nome, grupo: GRUPO[parte] ?? parte, m, malha: { vertices: c.vertices, triangulos: c.triangulos, materiais: c.faceDoTriangulo.map((f) => daFace(parte, c.faces[f].nomes)) } });
  }
  return { E: s.esqueleto, pecas };
}
export function versao(nome, pedido, opcoes = {}) {
  const t = performance.now();
  const c = nome === 'hoje' ? deHoje(pedido) : carroCurvo(pedido, nome, opcoes);
  const pecas = c.pecas ?? c.corpos.map((q) => ({ ...q, malha: malha(q.m) }));
  return { ...c, nome, pecas, ms: Math.round(performance.now() - t), triangulos: pecas.reduce((s, p) => s + p.malha.triangulos.length, 0) };
}
