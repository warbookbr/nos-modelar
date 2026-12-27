/* conferencia.js — a ficha conferida inteira: as malhas de todas as versões (fechadas, sem cruzar em repouso, com o rosto no lugar) e, nas contínuas, os pisos
   de volume, seção e cintura e o esticão do pescoço nas poses extremas. Os clipes ficam com `npm run corpo -- medir`, que demora mais. */
import { ESQUELETO_DO_CORPO } from './esqueleto.js';
import { VERSOES, malhaDaFicha } from './ficha.js';
import { abaixoDoPiso, acimaDoEsticao } from './limites.js';
import { juntasDaMalha, medirPostura, posturaDosGiros, prepararEsqueleto } from './medidas.js';
import { POSES_EXTREMAS } from './poses-extremas.js';

/** As recusas da ficha, uma por linha; vazio é que ela serve. */
export function conferirFicha(ficha) {
  const prep = prepararEsqueleto(ESQUELETO_DO_CORPO);
  return Object.entries(VERSOES).flatMap(([versao, opcoes]) => {
    let malha; try { malha = malhaDaFicha(ficha, opcoes); } catch (e) { return [`${versao}: ${e.message}`]; }
    /* a em partes não deforma: cada peça gira inteira */
    if (opcoes.nivel === 0) return [];
    const juntas = juntasDaMalha(malha, ESQUELETO_DO_CORPO);
    return POSES_EXTREMAS.flatMap((p) => { const m = medirPostura(malha, prep, posturaDosGiros(prep, p.giros), juntas, { cruzamento: false }); return [...abaixoDoPiso(p.id, m.juntas), ...acimaDoEsticao(p.id, m.esticao)].map((q) => `${versao}: ${q}`); });
  });
}
