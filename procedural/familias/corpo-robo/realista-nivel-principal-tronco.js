/* realista-nivel-principal-tronco.js — o tronco com a cintura, o pescoço e a cabeça do nível principal, em até 5.200 triângulos. Este arquivo tem um dono só. As peças são as de `realista-tronco.js`, nas mesmas
   medidas e com os mesmos nomes, refeitas com as formas enxutas de `realista-nivel-principal-tronco-formas.js`; os parafusos e os rebaixos saem. Milímetro. */
import { pescocoECabeca } from './realista-nivel-principal-tronco-cabeca.js';
import { cintura, corpoDoTronco, costas, peito } from './realista-nivel-principal-tronco-corpo.js';

export function tronco(f, a) {
  const { p, folga: g, motores } = a;
  const pecas = [];
  const um = (nome, osso, material, q) => pecas.push({ nome, osso, material, ...q });
  const L = corpoDoTronco(p);
  cintura(um, p, g, motores.tronco);
  peito(um, p, L, motores['ombro-inclinar.E']);
  costas(um, p, L);
  pescocoECabeca(um, f.altura, a);
  return pecas;
}
