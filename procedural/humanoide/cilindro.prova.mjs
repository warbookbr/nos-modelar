/* cilindro.prova.mjs — a superfície de resposta conhecida dos testes: um esqueleto de três ossos e cilindros de raio dado em volta deles. */
import { normaisDosVertices } from './contas.js';
import { sha256DoEsqueleto } from './esqueleto.js';
import { FORMATO_DO_LUGAR } from './lugar.js';
import { FORMATO_DA_SUPERFICIE } from './superficie.js';

export const ESQUELETO = { formato: 'modelar.esqueleto@1', id: 'prova', ossos: [{ nome: 'a', pai: null, pivo: [0, 0, 0] }, { nome: 'b', pai: 'a', pivo: [0, 1, 0] }, { nome: 'c', pai: 'b', pivo: [0.25, 1.2, 0] }] };
export const lugar = (volta, em = 0.5, nome = 'gola') => ({ formato: FORMATO_DO_LUGAR, nome, osso: 'a', em, volta });

function cilindro(V, F, pesos, { raio, x = 0, osso = 'a', lados = 64, aberto = false }) {
  const de = V.length; const alturas = [-100, 300, 700, 1100];
  for (const y of alturas) for (let k = 0; k < lados; k += 1) { const g = 2 * Math.PI * k / lados; V.push([x + raio * Math.sin(g), y, raio * Math.cos(g)]); pesos.push([[osso, 1]]); }
  const v = (i, k) => de + i * lados + (k % lados);
  for (let i = 0; i + 1 < alturas.length; i += 1) for (let k = 0; k < lados; k += 1) F.push([v(i, k), v(i, k + 1), v(i + 1, k + 1)], [v(i, k), v(i + 1, k + 1), v(i + 1, k)]);
  const bocas = [Array.from({ length: lados }, (_, k) => v(0, k)), Array.from({ length: lados }, (_, k) => v(alturas.length - 1, k))];
  if (!aberto) for (let k = 1; k + 1 < lados; k += 1) { F.push([bocas[0][0], bocas[0][k + 1], bocas[0][k]]); F.push([bocas[1][0], bocas[1][k], bocas[1][k + 1]]); }
  return bocas;
}
/** O cilindro de `raio` em volta do osso `a`; com `vizinho`, outro ao lado, a essa distância entre os eixos, no osso `c`; com `aberto`, as duas pontas sem tampa. */
export function superficie({ raio = 100, vizinho = null, aberto = false } = {}) {
  const V = [], F = [], pesos = []; const bocas = cilindro(V, F, pesos, { raio, aberto });
  if (vizinho) cilindro(V, F, pesos, { raio, x: vizinho, osso: 'c' });
  return {
    formato: FORMATO_DA_SUPERFICIE, id: 'cilindro', esqueletoSha256: sha256DoEsqueleto(ESQUELETO), vertices: V, faces: F, normais: normaisDosVertices(V, F), pesos, zonas: F.map(() => 'pele'), cantos: null,
    lugares: [lugar(0)], buracos: aberto ? [{ nome: 'baixo', vertices: bocas[0] }, { nome: 'cima', vertices: bocas[1] }] : [], folga: V.map(() => null),
  };
}
