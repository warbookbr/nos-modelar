/* index.js — o construtor da base 2, a segunda base da família de corpos. A primeira (tubos, `corpo.js`) não muda.
 *
 *   construirBase2(versao, dados)                            a forma gravada, com os pesos da versão
 *   construirBase2(versao, dados, { posicoes, pesar })       o ponto de troca: outra forma parada (um ponto por ponto da gravada) e outra função de pesos
 *
 * `dados` são os bytes já descomprimidos de `dados/<versao>.bin.br`; quem lê o disco é `tools/corpo/base-2.mjs`, porque a família não lê arquivo. Na alta os dados são a
 * forma parada com os pesos de partida, e os das juntas saem de `pesos/`. Com `posicoes`, as normais gravadas deixam de valer e saem da malha. Trocar a forma alta pede
 * `tools/corpo/base-2-forma.mjs`, que leva a forma nova à intermediária e à leve. A forma não foi aprovada pela pessoa.
 * Com `musculos` (o que `tools/corpo/base-2-musculos.mjs` grava), o corpo ganha os ossos de músculo e os pesos das regiões deles; o repouso é o mesmo. */
import { decodificar } from './codec.js';
import { esqueletoCom, AUXILIARES } from './esqueleto.js';
import { VERSOES_DA_BASE_2 } from './versoes.js';

export { BASE_2, VERSOES_DA_BASE_2 } from './versoes.js';
export { PARTES, partesDosPontos } from './partes.js';

export function construirBase2(versao, dados, { posicoes, pesar, musculos } = {}) {
  if (!Object.hasOwn(VERSOES_DA_BASE_2, versao)) throw new Error(`base-2: a versão '${versao}' não existe; use ${Object.keys(VERSOES_DA_BASE_2).join(', ')}`);
  const malha = decodificar(dados);
  if (posicoes) {
    if (posicoes.length !== malha.vertices.length || !posicoes.every((p) => p?.length === 3 && p.every(Number.isFinite))) throw new Error(`base-2: posicoes pede ${malha.vertices.length} pontos de três números, e vieram ${posicoes.length}`);
    malha.vertices = posicoes.map((p) => [...p]); delete malha.normais;
  }
  const passo = pesar ?? VERSOES_DA_BASE_2[versao].pesar; if (passo) malha.pesos = passo(malha);
  const esqueleto = esqueletoCom(AUXILIARES[versao]);
  if (!musculos) return { esqueleto, malha };
  const pesos = [...malha.pesos]; for (const [v, w] of musculos.pesos) pesos[v] = new Map(w);
  return { esqueleto: { ...esqueleto, ossos: [...esqueleto.ossos, ...musculos.ossos] }, malha: { ...malha, pesos } };
}
