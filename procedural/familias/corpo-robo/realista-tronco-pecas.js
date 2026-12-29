/* realista-tronco-pecas.js — as ferragens que o tronco, o pescoço e a cabeça do nível realista repetem: cilindro, anel, parafuso com sextavado fundo, fio e contorno de cantos redondos. */
import { loft, placa } from './realista-tronco-casca.js';
import { aro, cabo, chapa, juntar as unir, perfil, revolucao } from './realista-solidos.js';

export { aro, cabo, chapa, loft, placa, revolucao };
/** Várias cascas numa peça só, mesmo em listas dentro de listas. */
export const juntar = (...partes) => unir(partes.flat(Infinity));
/** Uma medida que muda com a altura, numa curva que passa pelos pontos `[altura, valor]`, para a beirada não quebrar. */
export const porAltura = (dados) => { const f = perfil(dados); return (h) => f(h)[0]; };
export const LADOS = [1, -1];
export const cilindro = ({ centro = [0, 0, 0], eixo, raio, de, ate, borda = 1.5, n = 20 }) => revolucao([[raio - borda, de], [raio, de + borda], [raio, ate - borda], [raio - borda, ate]], { centro, eixo, n });
/** O parafuso assentado em `centro`: arruela baixa, cabeça e o sextavado fundo. */
export const parafuso = (centro, eixo, raio = 3.2) => revolucao([[raio, -1], [raio, 0.8], [raio * 0.6, 1.2], [raio * 0.42, 0.1]], { centro, eixo, n: 8, vinco: 30 });
export const fio = (pontos, raio, { lados = 8, passos = 4 } = {}) => cabo(pontos, raio, { lados, passos });
/** O friso: um cordão que acompanha o loft, pelos pontos `[u, h]`. */
export const friso = (L, pontos, fora, raio) => cabo(pontos.map(([u, h]) => L.afastado(u, h, fora)), raio, { lados: 6, passos: 2 });
export const embutido = (L, u, h, fora, raio = 3.2) => parafuso(L.afastado(u, h, fora), L.normal(u, h), raio);
/** A placa entre dois `x` (número ou função da altura) e duas alturas, na frente ou atrás. */
export const tira = (L, { x0, x1, atras = false, ...q }) => {
  const de = (x) => (typeof x === 'function' ? (h) => L.uDeX(x(h), h, atras) : (h) => L.uDeX(x, h, atras));
  return placa(L, { u0: de(x0), u1: de(x1), ...q });
};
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
