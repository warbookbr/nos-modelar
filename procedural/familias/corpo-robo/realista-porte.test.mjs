/* Um robô de outro porte sai só da ficha: as escolhas dão uma ficha coerente ou uma recusa que diz o que mudar, os motores ficam redondos e no eixo, e nada se atravessa.
 * ---
 * defeito: robô de referência mudado pelo porte, escolha que dá ficha incoerente, motor fora do eixo ou oval, peça que entra noutra no porte novo, gola que fura as costas, medida da ficha ignorada em silêncio
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: a fatia 11 do plano do robô humanoide, 2027-01-02
 * prova: procedural/familias/corpo-robo/realista-porte.test.mjs, caso "anda, pega e segura o medidor sem peça dentro de outra, e a mão 24 mm para dentro bate na coxa"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ErroDeFicha, lerFicha } from './ficha.js';
import { ESCOLHAS, fichaDoPorte } from './ficha-do-porte.js';
import { golaPelasCostas } from './realista-conferencia.js';
import { noModelo, porteDaFicha } from './realista-porte.js';
import { contatoDoRealista, montarRealista } from './realista.js';

const ficha = (nome) => JSON.parse(readFileSync(new URL(`./fichas/${nome}.json`, import.meta.url), 'utf8'));
const pesado = ficha('pesado'), robo = montarRealista(pesado);

describe('a ficha por escolhas', () => {
  it('sem escolha é o robô de referência, e o pesado é 1.650 mm com robustez 1,2', () => {
    expect(fichaDoPorte({ nome: 'realista' })).toEqual(ficha('realista')); expect(noModelo(ficha('realista'))).toBe(true);
    expect(fichaDoPorte({ nome: 'pesado', altura: 1650, robustez: 1.2 })).toEqual(pesado); expect(noModelo(pesado)).toBe(false);
  });
  it('em toda a faixa dá uma ficha aceita ou uma recusa que nomeia a medida', () => {
    let aceitas = 0;
    for (const altura of [1150, 1300, 1500, 1650, 1850]) for (const robustez of [0.95, 1, 1.1, 1.2]) {
      expect(lerFicha(fichaDoPorte({ nome: 'x', altura, robustez })).altura).toBe(altura);
      for (const k of ['ombros', 'quadris', 'pernas', 'bracos']) for (const v of ESCOLHAS[k].faixa) {
        try { fichaDoPorte({ nome: 'x', altura, robustez, [k]: v }); aceitas += 1; } catch (e) { expect(e).toBeInstanceOf(ErroDeFicha); expect(e.message).toMatch(/"[a-zA-Z +]+"/); }
      }
    }
    expect(aceitas).toBeGreaterThan(100);
    expect(() => fichaDoPorte({ nome: 'x', robustez: 2 })).toThrow(/"robustez".*aceito de 0.95 a 1.2/); expect(() => fichaDoPorte({ nome: 'x', peso: 2 })).toThrow(/escolha desconhecida "peso"/);
  });
  it('recusa a medida que o porte ignoraria, o quadril largo demais e a mão sem lugar', () => {
    expect(() => porteDaFicha({ ...pesado, motorMedio: { diametro: 118.8, espessura: 90 } })).toThrow(/"motorMedio.espessura" é 90/);
    expect(() => porteDaFicha({ ...pesado, distanciaEntreQuadris: 270 })).toThrow(/da altura do quadril/);
    expect(() => porteDaFicha({ ...pesado, meiaLarguraEntreOmbros: 235, larguraTotal: 606 })).toThrow(/entre a palma e a coxa/);
  });
});

describe('o robô pesado', () => {
  it('tem os motores redondos e com o eixo na junta', () => {
    for (const [nome, { eixo, centro, diametro }] of Object.entries(robo.arranjo.motores)) {
      const pivo = robo.motores.ossos.find((o) => o.nome === nome).pivo.map((v) => v * 1000), fora = [0, 1, 2].filter((e) => e !== eixo);
      /* o motor de inclinar o tornozelo fica ao lado do ponto da junta, no próprio eixo, como os outros */
      expect(Math.hypot(...fora.map((e) => centro[e] - pivo[e])), nome).toBeLessThan(0.01);
      const raios = robo.blocos.find((q) => q.nome === `motor-${nome}`).vertices.map((v) => Math.hypot(...fora.map((e) => v[e] - centro[e])));
      expect(Math.max(...raios), nome).toBeCloseTo(diametro / 2, 3);
    }
    const y = robo.blocos.flatMap((q) => q.vertices.map((v) => v[1]));
    expect(Math.abs(Math.max(...y) - Math.min(...y) - 1650)).toBeLessThan(3);
  });
  it('tem a gola por dentro das costas, e 16 mm para trás ela é achada', () => {
    expect(golaPelasCostas(robo.blocos)).toBe(0);
    expect(golaPelasCostas(robo.blocos.map((q) => (q.nome === 'gola' ? { ...q, vertices: q.vertices.map(([x, y, z]) => [x, y, z - 16]) } : q)))).toBeGreaterThan(0.5);
  });
  it('anda, pega e segura o medidor sem peça dentro de outra, e a mão 24 mm para dentro bate na coxa', () => {
    expect(contatoDoRealista(robo, { quadros: 2, movimentos: ['parado', 'andar', 'pegar', 'medir'] })).toEqual([]);
    const torta = robo.blocos.map((q) => (/^(mao|anelar|medio)/.test(q.osso) && q.osso.endsWith('.E') ? { ...q, vertices: q.vertices.map(([x, y, z]) => [x - 24, y, z]) } : q)).filter((q) => /^(mao|anelar|medio|coxa|canela)/.test(q.osso));
    expect(contatoDoRealista(robo, { movimentos: [], pecas: torta }).some((x) => [x.a, x.b].some((n) => /coxa/.test(n)) && [x.a, x.b].some((n) => /^(mao|anelar|medio)/.test(n)))).toBe(true);
  });
});
