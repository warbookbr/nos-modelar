/* realista-lisa-cintura.js — a cintura da carcaça lisa: uma coluna escura e fina de discos sobre o motor, que afina para cima e termina no travessão em que o peito assenta.
   Devolve peças `{ nome, osso, material, vertices, faces, normais }`, em mm no repouso, todas no osso do tronco. */
import { cabo, chapa, juntar, revolucao } from './realista-solidos.js';

/* as peças da cintura de placas que esta troca */
export const SAEM_DA_CINTURA = new Set(['disco-da-cintura', 'flange-da-cintura', 'nucleo-da-cintura', 'disco-de-cima', 'saia-da-cintura', 'garfo-da-cintura', 'pinos-do-garfo', 'carenagem-da-cintura', 'rebaixos-da-carenagem', 'parafusos-da-carenagem', 'cabo-da-bateria', 'prensa-do-cabo']);

export function cinturaLisa(f, a) {
  const { p, folga: g } = a, motor = a.motores.tronco, r = motor.diametro / 2, de = motor.centro[1] + motor.espessura / 2 + g, c = p.cintura;
  const um = (nome, material, q) => ({ nome, osso: 'tronco', material, ...q });
  const giro = (perfil, opcoes = {}) => revolucao(perfil, { eixo: [0, 1, 0], n: 36, ...opcoes });
  return [
    /* a saia desce por fora do motor sem encostar e fecha a fresta entre o que gira e o que fica */
    um('saia-da-cintura', 'borracha', giro([[r - 6, de + 0.2], [r + 3, de + 0.2], [r + 3, de - 8], [r + 6.5, de - 6.5], [r + 7, de + 7], [r + 5, de + 9], [r - 6, de + 9]], { anel: true })),
    um('disco-da-cintura', 'preto', giro([[r - 2, de + 0.2], [r - 2, de + 12], [r - 1, de + 13], [r - 1, de + 19], [r - 3, de + 21]])),
    um('disco-de-cima', 'borracha', giro([[r - 11, de + 20], [r - 11, de + 22], [r - 9, de + 24], [r - 9, de + 32], [r - 11, de + 34]])),
    um('nucleo-da-cintura', 'preto', giro([[r - 17, de + 33], [r - 17, c + 82]])),
    /* o travessão, mais largo que a coluna, com as duas escoras que sobem para dentro do peito */
    um('travessao-da-cintura', 'borracha', chapa([[-52, -27], [-46, -33], [46, -33], [52, -27], [52, 31], [46, 37], [-46, 37], [-52, 31]].map(([x, z]) => [z, x]), { eixo: 1, de: de + 38, ate: c + 82, borda: 3 })),
    um('escoras-da-cintura', 'preto', juntar([-1, 1].map((s) => chapa([[-20, s * 24 - 11], [22, s * 24 - 11], [22, s * 24 + 11], [-20, s * 24 + 11]], { eixo: 1, de: c + 80, ate: c + 96, borda: 2 })))),
    /* o cabo da bateria sai da tomada da caixa lombar e entra no disco de cima */
    um('cabo-da-bateria', 'borracha', cabo([[76, c + 111.5, -66], [85, c + 106, -62], [83, c + 84, -52], [62, c + 68, -36], [r - 13, c + 62, -17]], 4.5, { lados: 8, passos: 4 })),
    um('prensa-do-cabo', 'preto', revolucao([[6.5, -4], [7.5, -3], [7.5, 5], [6, 6.5]], { centro: [r - 9, c + 62.5, -21], eixo: [0.78, 0.22, -0.58], n: 16 })),
  ];
}
