/* cilindro.prova.mjs — a superfície de resposta conhecida dos testes: um esqueleto de três ossos e cilindros de raio dado em volta deles. */
import { normaisDosVertices } from './contas.js';
import { sha256DoEsqueleto } from './esqueleto.js';
import { FORMATO_DO_LUGAR } from './lugar.js';
import { FORMATO_DA_SUPERFICIE } from './superficie.js';

export const ESQUELETO = { formato: 'modelar.esqueleto@1', id: 'prova', ossos: [{ nome: 'a', pai: null, pivo: [0, 0, 0] }, { nome: 'b', pai: 'a', pivo: [0, 1, 0] }, { nome: 'c.E', pai: 'b', pivo: [0.25, 0, 0] }] };
export const TRECHOS = { a: { de: [0, 0, 0], ate: [0, 1000, 0], frente: [0, 0, 1] }, b: { de: [0, 1000, 0], ate: [0, 1400, 0], frente: [0, 0, 1] }, 'c.E': { de: [250, 0, 0], ate: [250, 1000, 0], frente: [0, 0, 1] } };
export const lugar = (volta, em = 0.5, nome = 'gola', mais = {}) => ({ formato: FORMATO_DO_LUGAR, nome, osso: 'a', em, volta, mergulho: 0, ...mais });

function cilindro(V, F, pesos, { raio, x = 0, osso = 'a', lados = 64, aberto = false, dentro = false, alturas = [-100, 300, 700, 1100] }) {
  const de = V.length; const antes = F.length;
  for (const y of alturas) for (let k = 0; k < lados; k += 1) { const g = 2 * Math.PI * k / lados; V.push([x + raio * Math.sin(g), y, raio * Math.cos(g)]); pesos.push([[osso, 1]]); }
  const v = (i, k) => de + i * lados + (k % lados);
  for (let i = 0; i + 1 < alturas.length; i += 1) for (let k = 0; k < lados; k += 1) F.push([v(i, k), v(i, k + 1), v(i + 1, k + 1)], [v(i, k), v(i + 1, k + 1), v(i + 1, k)]);
  const bocas = [Array.from({ length: lados }, (_, k) => v(0, k)), Array.from({ length: lados }, (_, k) => v(alturas.length - 1, k))];
  if (!aberto) for (let k = 1; k + 1 < lados; k += 1) { F.push([bocas[0][0], bocas[0][k + 1], bocas[0][k]]); F.push([bocas[1][0], bocas[1][k], bocas[1][k + 1]]); }
  if (dentro) for (let i = antes; i < F.length; i += 1) F[i] = [F[i][0], F[i][2], F[i][1]];
  /* a volta de cada boca no sentido das arestas das faces */
  return dentro ? [[...bocas[0]].reverse(), bocas[1]] : [bocas[0], [...bocas[1]].reverse()];
}
/**
 * O cilindro de `raio` em volta do osso `a`; com `vizinho`, outro ao lado, a essa distância entre os eixos, no osso `c.E` (os dois são uma peça); com `aberto`, as
 * duas pontas sem tampa; com `avesso`, um segundo cilindro por dentro, virado para dentro, que faz a peça com espessura.
 */
export function superficie({ raio = 100, vizinho = null, aberto = false, avesso = null, tipo = vizinho || avesso ? 'peca' : 'corpo', lados = 64, ladosDoVizinho = 64 } = {}) {
  const V = [], F = [], pesos = []; const bocas = cilindro(V, F, pesos, { raio, aberto, lados });
  if (avesso) cilindro(V, F, pesos, { raio: avesso, dentro: true, lados });
  if (vizinho) cilindro(V, F, pesos, { raio, x: vizinho, osso: 'c.E', lados: ladosDoVizinho });
  const buraco = (nome, vertices) => ({ nome, tipo: 'abertura', lugares: [], vertices });
  return {
    formato: FORMATO_DA_SUPERFICIE, id: 'cilindro', tipo, esqueletoSha256: sha256DoEsqueleto(ESQUELETO), trechos: structuredClone(TRECHOS), vertices: V, faces: F, normais: normaisDosVertices(V, F),
    vincos: null, pesos, zonas: F.map(() => 'pele'), imagem: null, cantos: null, lugares: [lugar(0)], buracos: aberto ? [buraco('baixo', bocas[0]), buraco('cima', bocas[1])] : [], extras: {},
  };
}
