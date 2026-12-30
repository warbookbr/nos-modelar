/* realista-tronco-pecas.js — as ferragens que o tronco, o pescoço e a cabeça do nível realista repetem: cilindro, anel, parafuso com sextavado num rebaixo, fio e contorno de cantos redondos. */
import { loft, placa } from './realista-tronco-casca.js';
import { aro, cabo, chapa, concha, juntar as unir, perfil, revolucao } from './realista-solidos.js';

export { aro, cabo, chapa, concha, loft, placa, revolucao };
/** Várias cascas numa peça só, mesmo em listas dentro de listas. */
export const juntar = (...partes) => unir(partes.flat(Infinity));
/** Uma medida que muda com a altura, numa curva que passa pelos pontos `[altura, valor]`, para a beirada não quebrar. */
export const porAltura = (dados) => { const f = perfil(dados); return (h) => f(h)[0]; };
export const LADOS = [1, -1];
export const cilindro = ({ centro = [0, 0, 0], eixo, raio, de, ate, borda = 1.5, n = 20 }) => revolucao([[raio - borda, de], [raio, de + borda], [raio, ate - borda], [raio - borda, ate]], { centro, eixo, n });
export const fio = (pontos, raio, { lados = 8, passos = 4 } = {}) => cabo(pontos, raio, { lados, passos });

/**
 * Os parafusos assentados em `lugares` `[{ centro, eixo }]`, na face da placa: o rebaixo é o anel escuro em volta, e dentro dele a cabeça clara com o sextavado fundo.
 * Duas peças, porque são dois materiais.
 */
export function parafusos(um, nome, osso, lugares, raio = 3) {
  um(`rebaixos-${nome}`, osso, 'preto', juntar(lugares.map((l) => revolucao([[raio * 1.05, -1.2], [raio * 1.6, -1.2], [raio * 1.55, 0.7], [raio * 1.1, 0.8]], { ...l, n: 8, anel: true }))));
  um(`parafusos-${nome}`, osso, 'prata', juntar(lugares.map((l) => revolucao([[raio * 1.1, -1.2], [raio * 1.1, 0.4], [raio * 0.8, 0.9], [raio * 0.45, -0.2]], { ...l, n: 6, vinco: 30 }))));
}

/** O retângulo de cantos redondos no plano, anti-horário: `canto` divisões em cada canto, que ficam redondos com poucos pontos, e `lado` pontos a mais em cada lado reto. */
export function retangulo(a, b, meiaA, meiaB, r, canto = 2, lado = 0) {
  const x = meiaA - r, y = meiaB - r, cantos = [[x, y], [-x, y], [-x, -y], [x, -y]];
  const arco = (q) => Array.from({ length: canto + 1 }, (_, i) => { const t = (Math.PI / 2) * (q + i / canto); return [a + cantos[q][0] + r * Math.cos(t), b + cantos[q][1] + r * Math.sin(t)]; });
  const arcos = [0, 1, 2, 3].map(arco);
  return arcos.flatMap((l, q) => {
    const de = l.at(-1), ate = arcos[(q + 1) % 4][0];
    return [...l, ...Array.from({ length: lado }, (_, i) => de.map((v, e) => v + ((ate[e] - v) * (i + 1)) / (lado + 1)))];
  });
}
