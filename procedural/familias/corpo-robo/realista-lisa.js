/* realista-lisa.js — a carcaça lisa do nível realista, opção declarada sobre os mesmos ossos: volumes contínuos e claros nos membros, com as juntas e a bacia escuras.
   Cada região troca as peças de mesmo lugar da carcaça de placas; o cubo do tornozelo, a gola, as orelhas e os pinos do pé são os da outra.
   Contrato: `arranjoLiso(ficha)` é o arranjo com o motor da cintura mais estreito, e `PARTES_LISAS` tem as mesmas três partes de `PARTES`, em mm no repouso. */
import { arranjoDoRealista } from './realista-arranjo.js';
import { bracos } from './realista-bracos.js';
import { bracosLisos, SAEM_DOS_BRACOS } from './realista-lisa-bracos.js';
import { cabecaLisa, GOLA_ATRAS, saiDaCabeca } from './realista-lisa-cabeca.js';
import { cinturaLisa, SAEM_DA_CINTURA } from './realista-lisa-cintura.js';
import { maosLisas, saiDaMao } from './realista-lisa-maos.js';
import { canelasLisas, SAEM_DAS_PERNAS } from './realista-lisa-pernas.js';
import { peitoLiso, SAEM_DO_PEITO } from './realista-lisa-peito.js';
import { pernas } from './realista-pernas.js';
import { quadrilLiso, SAEM_DO_QUADRIL } from './realista-lisa-quadril.js';
import { tronco } from './realista-tronco.js';

/* os quatro dedos abrem em leque a partir do médio, que segue a mão; o indicador vai para o lado do polegar */
const LEQUE = { graus: [-4, 0, 4, 8], vira: 0 };
/* as poses dos dedos desta carcaça, em graus por junta; a terceira junta dos quatro dedos não tem peça. Solta, cada dedo fecha um pouco mais que o anterior, do indicador ao mínimo, até onde não toca a coxa com o braço caído */
const DEDOS = {
  solta: { indicador: [9, 19, 0], medio: [11, 23, 0], anelar: [14, 27, 0], minimo: [19, 32, 0], polegar: [8, 14, 14] },
  segura: { indicador: [55, 12, 0], medio: [55, 18, 0], anelar: [55, 12, 0], minimo: [45, 27, 0], polegar: [35, -4, 15] },
  abraca: { indicador: [0, 29, 0], medio: [9, 87, 0], anelar: [50, 64.5, 0], minimo: [70, 69, 0], polegar: [0, 6, 86.5] },
};

/** O arranjo do realista com os dedos em leque, a coluna da cintura fina, o volume da coxa que sobe até o quadril, o do tronco até a gola alta atrás e o do braço até embaixo do motor do cotovelo. Os outros motores não mudam. */
export function arranjoLiso(f) {
  const a = arranjoDoRealista(f, { leque: LEQUE }), { p } = a, x = p.ladoDoQuadril, v = a.volumes.pernas, b = a.volumes.bracos, [baixo, alto] = a.volumes.tronco.tronco;
  return {
    ...a,
    dedos: DEDOS,
    motores: { ...a.motores, tronco: { ...a.motores.tronco, diametro: 1.18 * f.motorMedio.diametro } },
    volumes: { ...a.volumes, tronco: { ...a.volumes.tronco, tronco: [baixo, [alto[0], alto[1] + GOLA_ATRAS, alto[2]]] }, bracos: { ...b, mao: [[b.mao[0][0], b.mao[0][1] - 1, b.mao[0][2]], b.mao[1]], 'ombro-inclinar': [[b['ombro-inclinar'][0][0] - 1, ...b['ombro-inclinar'][0].slice(1)], b['ombro-inclinar'][1]], braco: [[b.braco[0][0], p.cotovelo - 34, b.braco[0][2]], b.braco[1]] }, pernas: { ...v, 'quadril-abrir': [[v['quadril-abrir'][0][0], p.joelho + 180, -50], [x + 55, p.quadril + 50, 58]] } },
  };
}

const sem = (pecas, saem) => pecas.filter((q) => !saem.has(q.nome.replace(/\.[ED]$/, '')));
export const PARTES_LISAS = Object.freeze({
  pernas: (f, a) => [...sem(sem(pernas(f, a), SAEM_DO_QUADRIL), SAEM_DAS_PERNAS), ...quadrilLiso(f, a), ...canelasLisas(f, a)],
  bracos: (f, a) => [...sem(bracos(f, a), SAEM_DOS_BRACOS).filter((q) => !saiDaMao(q)), ...bracosLisos(f, a), ...maosLisas(f, a)],
  tronco: (f, a) => [...sem(sem(tronco(f, a), SAEM_DA_CINTURA), SAEM_DO_PEITO).filter((q) => !saiDaCabeca(q)), ...cinturaLisa(f, a), ...peitoLiso(f, a), ...cabecaLisa(f, a)],
});
