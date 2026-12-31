/* realista-nivel-principal-reducao.js — o ponto de partida do nível principal: as peças de uma parte do realista, feitas com a opção de detalhe, menos as miúdas, com o osso e o
   material de cada uma. Cada arquivo de região parte daqui e troca, peça por peça, a flecha ou a peça. */
import { comDetalhe } from './realista-detalhe.js';
import { normaisPorQuadrilatero } from './realista-nivel-perto-formas.js';

/* quanto a superfície pode se afastar da do realista, em mm: com o robô de 1,30 m enchendo uma tela de 1080 linhas, um ponto vale 1,2 mm */
export const FLECHA = 0.8;
export const VINCO = 50;
export const detalheDoPrincipal = (flecha = FLECHA) => ({ flecha, vinco: VINCO, normais: normaisPorQuadrilatero });
/** Os parafusos e os rebaixos deles. */
export const MIUDOS = /^(parafusos|rebaixos|coroa)-/;
/** O nome de uma peça sem o lado. */
export const semLado = (nome) => nome.replace(/\.[ED]$/, '');

/**
 * As peças de `parte(ficha, arranjo)` reduzidas. `flecha` vale para todas, `por` troca a de algumas pelo nome sem o lado (`{ calota: 0.4 }`) e `fora` diz, pelo nome, as que saem.
 * A parte roda uma vez por flecha diferente.
 */
export function reduzidas(parte, ficha, arranjo, { flecha = FLECHA, por = {}, fora = MIUDOS } = {}) {
  const feitas = new Map();
  const com = (mm) => {
    if (!feitas.has(mm)) feitas.set(mm, new Map(comDetalhe(detalheDoPrincipal(mm), () => parte(ficha, arranjo)).map((q) => [q.nome, q])));
    return feitas.get(mm);
  };
  return [...com(flecha).values()].filter((q) => !fora?.test(q.nome)).map((q) => (por[semLado(q.nome)] ? com(por[semLado(q.nome)]).get(q.nome) : q));
}
