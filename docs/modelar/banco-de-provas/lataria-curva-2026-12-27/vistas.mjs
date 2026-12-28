/* vistas.mjs — as câmeras e as cores de todas as folhas. As câmeras seguem as medidas do carro, e são as mesmas em toda versão. */
import { MATERIAIS } from '../../../../procedural/pecas/carro-lowpoly-base/receita.js';

export const CORES = { ...Object.fromEntries(Object.entries(MATERIAIS).map(([k, v]) => [k, v.cor])), placa: '#c9c8c0', espelho: '#b9c4ca', borracha: '#141517', bolsao: '#0d0d0e', vidro: '#1b2023', farol: '#dfe0d6', aro: '#a9adb0',
  /* as cores dos faróis em três opções: nenhuma existe na receita do carro */
  lenteClara: '#eef3f6', lenteFume: '#7a1015', lenteVermelha: '#b3141a', lenteAmbar: '#e08a14', refletor: '#d9dde0', projetor: '#2f3a42', mascara: '#25282c', luzDia: '#f3f4ee', luzVermelha: '#d3201c', ambar: '#e07d12' };

export function vistas(E) {
  const { A } = E;
  const f = Math.max((A.zFrente - A.zTras) / 4120, A.altura / 1420);
  const zM = (A.zFrente + A.zTras) / 2;
  const X = A.meiaLargura;
  const luz = E.luzes.frente.pecas[0].y[1];
  const [l, a] = [1080, 620];
  const daPorta = E.janelas?.dianteira ?? [[A.zD * 0.6, A.yCintura]];
  const [zR, yR] = [Math.max(...daPorta.map((p) => p[0])) - 100, Math.min(...daPorta.map((p) => p[1])) + 60];
  return {
    frente: { olho: [4300 * f, 2100 * f, 6200 * f + zM], alvo: [0, 0.42 * A.altura, zM + 40], campo: 20, l, a },
    tras: { olho: [4300 * f, 2100 * f, -6200 * f + zM], alvo: [0, 0.42 * A.altura, zM - 40], campo: 20, l, a },
    lado: { olho: [9000, 0.5 * A.altura, zM], alvo: [0, 0.5 * A.altura, zM], meia: 500 * f, sem: true, l, a: 440 },
    pontaDaFrente: { olho: [1500 * f, luz + 420, A.zFrente + 2600], alvo: [170, luz - 90, A.zFrente - 300], campo: 27, l, a: 700 },
    pontaDeTras: { olho: [1500 * f, luz + 560, A.zTras - 2700], alvo: [170, luz - 60, A.zTras + 300], campo: 27, l, a: 700 },
    farolDePerto: { olho: [X * 0.62 + 1150, luz + 330, E.luzes.frente.zFace + 1350], alvo: [X - 150, luz - 40, E.luzes.frente.zFace - 60], campo: 20, l, a: 700 },
    farolDeFrente: { olho: [X * 0.72, luz + 60, E.luzes.frente.zFace + 1900], alvo: [X * 0.72, luz - 45, E.luzes.frente.zFace], campo: 17, l, a: 700 },
    lanternaDePerto: { olho: [X * 0.62 + 1050, luz + 330, E.luzes.traseira.zFace - 1450], alvo: [X - 150, luz - 40, E.luzes.traseira.zFace + 60], campo: 20, l, a: 700 },
    retrovisor: { olho: [X + 1000, yR + 260, zR + 1350], alvo: [X - 10, yR - 20, zR - 40], campo: 19, l, a: 700 },
    retrovisorDeTras: { olho: [X + 850, yR + 170, zR - 1450], alvo: [X - 10, yR - 20, zR], campo: 19, l, a: 700 },
    paraLama: { olho: [X + 1900, 1000, A.zD + 1500], alvo: [X - 80, A.R + 170, A.zD - 30], campo: 28, l, a: 700 },
    cintura: { olho: [X + 1700, E.corpo.at(-1)[1] + 380, A.zT - 300], alvo: [X - 80, E.corpo.at(-1)[1] - 130, 250], campo: 43, l, a: 700 },
  };
}
