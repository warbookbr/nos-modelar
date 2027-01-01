/* realista-lisa-cintura.js — a cintura da carcaça lisa: uma coluna escura e fina de discos sobre o motor, que afina para cima e termina no travessão em que o peito assenta.
   Devolve peças `{ nome, osso, material, vertices, faces, normais }`, em mm no repouso, todas no osso do tronco. */
import { PISO_DO_PEITO } from './realista-lisa-peito.js';
import { chapa, revolucao } from './realista-solidos.js';

/* as peças da cintura de placas que esta troca */
export const SAEM_DA_CINTURA = new Set(['disco-da-cintura', 'flange-da-cintura', 'nucleo-da-cintura', 'disco-de-cima', 'saia-da-cintura', 'garfo-da-cintura', 'pinos-do-garfo', 'carenagem-da-cintura', 'rebaixos-da-carenagem', 'parafusos-da-carenagem']);

export function cinturaLisa(f, a) {
  const { p, folga: g } = a, motor = a.motores.tronco, r = motor.diametro / 2, de = motor.centro[1] + motor.espessura / 2 + g;
  const um = (nome, material, q) => ({ nome, osso: 'tronco', material, ...q });
  const giro = (perfil, opcoes = {}) => revolucao(perfil, { eixo: [0, 1, 0], n: 36, ...opcoes });
  return [
    /* a saia desce por fora do motor sem encostar e fecha a fresta entre o que gira e o que fica */
    um('saia-da-cintura', 'borracha', giro([[r - 6, de + 0.2], [r + 3, de + 0.2], [r + 3, de - 8], [r + 6.5, de - 6.5], [r + 7, de + 7], [r + 5, de + 9], [r - 6, de + 9]], { anel: true })),
    um('disco-da-cintura', 'preto', giro([[r - 2, de + 0.2], [r - 2, de + 11], [r - 1, de + 12], [r - 1, de + 14], [r - 3, de + 15.5]])),
    um('disco-de-cima', 'borracha', giro([[r - 9, de + 14], [r - 9, de + 16], [r - 7, de + 17.5], [r - 7, de + 19.5], [r - 9, de + 21]])),
    /* o travessão, mais largo que a coluna, em que o peito assenta */
    um('travessao-da-cintura', 'borracha', chapa([[-50, -27], [-44, -33], [44, -33], [50, -27], [50, 31], [44, 37], [-44, 37], [-50, 31]].map(([x, z]) => [z, x]), { eixo: 1, de: de + 20.5, ate: p.cintura + PISO_DO_PEITO + 6, borda: 2.5 })),
  ];
}
