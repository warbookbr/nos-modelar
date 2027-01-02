/* postura.mjs — os blocos do robô postos numa postura, em malha de triângulos em milímetro, e a ficha lida do arquivo. */
import { readFileSync } from 'node:fs';
import { cinematicaDireta } from '../../modulos/movimento/src/cinematica.js';
import { cruz, girar, menos, soma, unitario, vezes } from '../../modulos/movimento/src/vetor.js';
import { lerFicha } from '../../procedural/familias/corpo-robo/ficha.js';
import { malhaDoObjeto } from '../../procedural/familias/corpo-robo/medidas.js';

export const FICHAS = new URL('../../procedural/familias/corpo-robo/fichas/', import.meta.url);
/** A ficha de um nome das que a família traz, ou de um arquivo `.json`. */
export const carregarFicha = (nome) => lerFicha(JSON.parse(readFileSync(nome.endsWith('.json') ? nome : new URL(`${nome}.json`, FICHAS), 'utf8')));

/** Tira `--ficha=` dos argumentos: `[ficha, os outros]`; sem ela, a de referência. */
export const fichaPedida = (args) => [args.find((a) => a.startsWith('--ficha='))?.slice(8) ?? 'realista', args.filter((a) => !a.startsWith('--ficha='))];

/** Junta à malha uma caixa posta (`{ centro, giro, tamanho }`), com as faces chapadas. */
export function somarObjeto(m, objeto, { dx = 0, dz = 0 } = {}) {
  const { vertices, faces } = malhaDoObjeto(objeto), base = m.V.length;
  for (const v of vertices) m.V.push([v[0] + dx, v[1], v[2] + dz]);
  for (const f of faces) {
    const n = unitario(cruz(menos(vertices[f[1]], vertices[f[0]]), menos(vertices[f[2]], vertices[f[0]])));
    m.faces.push(f.map((i) => i + base)); m.N.push([n, n, n]);
  }
  return m;
}

/** `{ V, faces, N }` dos blocos na postura; `dx` e `dz` afastam o robô, em milímetro. Sem postura, o repouso. */
export function malhaPosta(robo, prep, postura, { dx = 0, dz = 0 } = {}) {
  const corpo = postura && cinematicaDireta(prep, postura), V = [], faces = [], N = [];
  for (const peca of robo.blocos) {
    const i = prep.indice.get(peca.osso), pivo = vezes(robo.motores.ossos[i].pivo, 1000), base = V.length;
    for (const v of peca.vertices) {
      const p = corpo ? soma(vezes(corpo.posicoes[i], 1000), girar(corpo.orientacoes[i], menos(v, pivo))) : v;
      V.push([p[0] + dx, p[1], p[2] + dz]);
    }
    peca.faces.forEach((f, k) => { faces.push(f.map((j) => j + base)); N.push(corpo ? peca.normais[k].map((n) => girar(corpo.orientacoes[i], n)) : peca.normais[k]); });
  }
  return { V, faces, N };
}
