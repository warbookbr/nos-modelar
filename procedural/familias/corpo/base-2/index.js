/* index.js — o construtor da base 2, a segunda base da família de corpos. A primeira (tubos, `corpo.js`) não muda.
 *
 *   construirBase2(versao, dados)                            a forma gravada, com os pesos da versão
 *   construirBase2(versao, dados, { posicoes, pesar })       o ponto de troca: outra forma parada (um ponto por ponto da gravada) e outra função de pesos
 *   construirBase2(versao, dados, { compleicao })            `{ gordura, musculo, campos, alta }`: os dois números de `compleicoes.js`, o dado dos campos e os bytes da alta
 *
 * `dados` são os bytes já descomprimidos de `dados/<versao>.bin.br`; quem lê o disco é `tools/corpo/base-2.mjs`, porque a família não lê arquivo. Na alta os dados são a
 * forma parada com os pesos de partida, e os das juntas saem de `pesos/`. Com `posicoes`, as normais gravadas deixam de valer e saem da malha. Trocar a forma alta pede
 * `tools/corpo/base-2-forma.mjs`, que leva a forma nova à intermediária e à leve. A forma não foi aprovada pela pessoa. */
import { decodificar } from './codec.js';
import { esqueletoCom, AUXILIARES } from './esqueleto.js';
import { VERSOES_DA_BASE_2 } from './versoes.js';
import { comCompleicao, conferirCompleicao, decodificarCampos } from './compleicoes.js';

export { BASE_2, VERSOES_DA_BASE_2 } from './versoes.js';
export { PARTES, partesDosPontos } from './partes.js';
export { COMPLEICOES_DA_BASE_2, FAIXAS_DA_COMPLEICAO, conferirCompleicao, lerCompleicao } from './compleicoes.js';

export function construirBase2(versao, dados, { posicoes, pesar, compleicao } = {}) {
  if (!Object.hasOwn(VERSOES_DA_BASE_2, versao)) throw new Error(`base-2: a versão '${versao}' não existe; use ${Object.keys(VERSOES_DA_BASE_2).join(', ')}`);
  let malha = decodificar(dados);
  if (posicoes) {
    if (posicoes.length !== malha.vertices.length || !posicoes.every((p) => p?.length === 3 && p.every(Number.isFinite))) throw new Error(`base-2: posicoes pede ${malha.vertices.length} pontos de três números, e vieram ${posicoes.length}`);
    malha.vertices = posicoes.map((p) => [...p]); delete malha.normais;
  }
  const passo = pesar ?? VERSOES_DA_BASE_2[versao].pesar; if (passo) malha.pesos = passo(malha);
  /* os pesos saem da forma do médio, e a compleição anda os pontos depois; 0 e 0 não passa por conta nenhuma */
  const pedida = compleicao && conferirCompleicao({ gordura: compleicao.gordura, musculo: compleicao.musculo });
  if (pedida && (pedida.gordura !== 0 || pedida.musculo !== 0)) {
    if (posicoes) throw new Error('base-2: use posicoes ou compleicao, uma de cada vez');
    malha = comCompleicao(versao, malha, versao === 'alto' ? malha : decodificar(compleicao.alta), decodificarCampos(compleicao.campos), pedida);
  }
  return { esqueleto: esqueletoCom(AUXILIARES[versao]), malha };
}
