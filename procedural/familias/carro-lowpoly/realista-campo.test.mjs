/* O campo da chapa do carro realista pula a conta da parede que não chega à mistura, por um limite barato de cada uma. Aqui ele se compara com o campo em que nenhuma conta se
 * pula: o valor tem de ser o mesmo, em todos os perfis realistas. Quem muda uma parede e esquece o limite dela reprova.
 * ---
 * defeito: parede do campo mudada sem o limite que diz até onde ela chega, com a chapa errada onde a conta dela se pulou
 * escopo: [procedural/familias/carro-lowpoly/realista-campo.js]
 * camada: rapido
 * teto: 12
 * origem: em 2026-12-30 o campo passou a pular contas, no mesmo dia em que outro ramo mudava a traseira do SUV no mesmo arquivo
 * prova: procedural/familias/carro-lowpoly/realista-campo.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { esqueletoDaFamilia } from './contornos.js';
import { parametrosDoCarro } from './index.js';
import { campoDoCarro } from './realista-campo.js';
import { vizinho } from './vizinhos-do-realista.mjs';

const PERFIS = ['base', 'compacto', 'grande', 'alto', 'baixo', 'hatch', 'suv', 'suv-longo', 'suv-curto', 'picape', 'picape-estendida', 'picape-dupla'];
/* os pontos em que os dois campos diferem, em toda a caixa da forma e mais perto das duas pontas */
function diferem(perfil, sobra, parametros = parametrosDoCarro({ perfil, detalhe: 'realista', construcao: 'interior', farol: 'projetores' })) {
  const E = esqueletoDaFamilia(parametros);
  const [rapido, inteiro] = [campoDoCarro(E, { sobra }), campoDoCarro(E, { sobra: Infinity })];
  const { x: X, y: [y0, y1], z: [z0, z1] } = rapido.limites;
  let r = 12345;
  const dado = () => { r = (r * 1103515245 + 12345) % 2147483648; return r / 2147483648; };
  const lugares = { carro: 0, corpo: 0, cabine: 0 };
  for (let i = 0; i < 24000; i += 1) {
    const [a, b, c] = [dado(), dado(), dado()];
    const z = i % 3 === 0 ? z0 + 700 * c : i % 3 === 1 ? z1 - 700 * c : z0 + (z1 - z0) * c;
    for (const qual of Object.keys(lugares)) if (!Object.is(rapido[qual](X * (2 * a - 1), y0 + (y1 - y0) * b, z), inteiro[qual](X * (2 * a - 1), y0 + (y1 - y0) * b, z))) lugares[qual] += 1;
  }
  return lugares;
}

describe('o campo da chapa do carro realista', () => {
  it('o campo que pula contas dá o valor do que não pula, em todos os perfis', () => {
    for (const perfil of PERFIS) expect(diferem(perfil), perfil).toEqual({ carro: 0, corpo: 0, cabine: 0 });
    /* dois tamanhos com as paredes que só valem neles: a da cabine antes da traseira, na tampa curta, e a do para-lama que chega ao ombro */
    for (const [perfil, n] of [['compacto', 2], ['baixo', 8]]) expect(diferem(perfil, undefined, vizinho(perfil, n)), `${perfil} ${n}`).toEqual({ carro: 0, corpo: 0, cabine: 0 });
  });

  it('defeito plantado: os limites aquém do que as paredes alcançam mudam o corpo, a 30 mm, e a cabine, a 150', () => {
    expect(diferem('suv', -30).corpo).toBeGreaterThan(0);
    expect(diferem('suv', -150).cabine).toBeGreaterThan(0);
  });
});
