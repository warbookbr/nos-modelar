/* As medidas que a família do robô acrescenta nos movimentos de poses, cada uma com um defeito plantado: joelho para a frente e tornozelo no batente, peso fora do pé, palma longe da caixa,
 * caixa no joelho e medidor baixo ou erguido por pouco tempo.
 * ---
 * defeito: medida da família que deixa passar o que devia recusar
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: a fatia 2 do plano do robô humanoide, 2026-12-29
 * prova: procedural/familias/corpo-robo/medidas.test.mjs, caso "a bacia que não passa para o pé de apoio derruba a virada"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { giroNoEixo } from '../../../modulos/movimento/src/vetor.js';
import { agachar } from './agachar.js';
import { medir } from './medir.js';
import { medidorNoAlto, objetoNoCorpo, palmaNaCaixa, pesoNosPes, reservaDeCurso } from './medidas.js';
import { pegar } from './pegar.js';
import { conferirReparticao } from './reparticao.js';
import { montarRobo, resolverNoRobo } from './robo.js';
import { virar } from './virar.js';

const primeiro = JSON.parse(readFileSync(new URL('./fichas/primeiro.json', import.meta.url), 'utf8'));
const robo = montarRobo(primeiro), { controle, motores } = robo;
const mov = (id) => robo.movimentos.find((m) => m.id === id);
const resolver = ({ movimento, ...resto }) => Object.assign(resolverNoRobo(controle, motores, movimento), resto);

describe('os defeitos plantados', () => {
  it('o joelho 5 graus para a frente e o agachado sem o recuo não têm reserva de curso', () => {
    const m = mov('parado'), torto = structuredClone(m.clipe), q = giroNoEixo([1, 0, 0], (-5 * Math.PI) / 180);
    for (const c of torto.canais) if (c.osso === 'canela.E') c.valores = c.valores.map(() => q);
    const joelho = reservaDeCurso(robo, { reparticao: conferirReparticao(controle, motores, m.controle, torto) });
    expect([joelho.junta, joelho.recusa]).toEqual(['canela.E/dobrar', true]);
    expect(joelho.valor).toBeCloseTo(-5, 3);
    const fundo = reservaDeCurso(robo, resolver(agachar(primeiro, { atras: 0 })));
    expect([fundo.junta, fundo.recusa]).toEqual(['tornozelo.E/inclinar', true]);
  });

  it('a bacia que não passa para o pé de apoio derruba a virada', () => {
    expect(pesoNosPes(robo, mov('virar')).recusa).toBe(false);
    const caindo = pesoNosPes(robo, resolver(virar(primeiro, { apoio: 0.2 })));
    expect(caindo.recusa).toBe(true); expect(caindo.valor).toBeLessThan(-10);
  });

  it('o ombro 3 graus aberto e a caixa 10 mm mais estreita soltam a palma', () => {
    for (const estragar of [
      (a) => { for (const p of a.movimento.poses) for (const L of ['E', 'D']) p.giros[`braco.${L}`].abrir += 3; },
      (a) => { a.objetos[0].tamanho[0] -= 10; },
    ]) {
      const a = pegar(primeiro); estragar(a);
      const r = palmaNaCaixa(robo, resolver(a));
      expect(r.recusa).toBe(true); expect(r.valor).toBeGreaterThan(4);
    }
  });

  it('a caixa 50 mm mais perto bate no joelho', () => {
    expect(objetoNoCorpo(robo, mov('pegar')).recusa).toBe(false);
    const a = pegar(primeiro); a.objetos[0].centro[2] -= 50;
    const r = objetoNoCorpo(robo, resolver(a));
    expect(r.recusa).toBe(true); expect(r.peca).toMatch(/^motor-canela/); expect(r.valor).toBeGreaterThan(10);
  });

  it('o medidor baixo ou erguido por 4 segundos é recusado', () => {
    expect(medidorNoAlto(robo, mov('medir')).recusa).toBe(false);
    expect(medidorNoAlto(robo, resolver(medir(primeiro, { altura: 900 }))).recusa).toBe(true);
    const pouco = medidorNoAlto(robo, resolver(medir(primeiro, { espera: 4 })));
    expect(pouco.recusa).toBe(true); expect(pouco.valor).toBeLessThan(4.5);
  });
});
