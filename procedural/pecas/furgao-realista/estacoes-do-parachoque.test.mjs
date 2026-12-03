import { describe, expect, it } from 'vitest';
import { TABELA, derivarPlastico, forma } from './receita.js';
import { estacoesDaReta } from './receita/plastico.js';

/* As estações dos para-choques (fatia 3 do plano gaiola-rala-na-origem): a reta tem a seção igual de ponta a ponta e só leva estação onde algo muda. */
describe('estações da reta do para-choque', () => {
  const T = { ...TABELA, parachoque_passo_x: 600, parachoque_estacao_da_quina: 100 };
  const xReta = 740; const xPlaca = 200 / xReta;

  it('com o passo largo fica em oito estações: as pontas, a vizinha da quina, as duas bordas do lugar da placa e a vizinha de cada borda', () => {
    const xs = estacoesDaReta(T, xReta, xPlaca, 50);
    expect(xs).toHaveLength(8);
    const mm = xs.map((x) => Math.round(x * xReta));
    expect(mm).toEqual([-740, -640, -200, -150, 150, 200, 640, 740]);
  });

  it('um passo curto reparte os vãos, e nenhum vão passa do passo (o outro sentido)', () => {
    const xs = estacoesDaReta({ ...T, parachoque_passo_x: 100 }, xReta, xPlaca, 50);
    expect(xs.length).toBeGreaterThan(8);
    for (let i = 1; i < xs.length; i += 1) expect((xs[i] - xs[i - 1]) * xReta).toBeLessThanOrEqual(100 + 1e-6);
    /* as estações das feições continuam lá */
    for (const mm of [-740, -640, -200, -150, 150, 200, 640, 740]) expect(xs.some((x) => Math.abs(x * xReta - mm) < 1e-6)).toBe(true);
  });

  it('é simétrica e sem repetição', () => {
    const xs = estacoesDaReta(T, 920, 200 / 830, 16);
    expect(new Set(xs).size).toBe(xs.length);
    xs.forEach((x, i) => expect(x).toBeCloseTo(-xs[xs.length - 1 - i], 12));
  });
});

describe('gaiola dos para-choques', () => {
  const faces = (T) => Object.fromEntries(derivarPlastico(T, forma(T)).filter((p) => p.nome.startsWith('parachoque')).map((p) => [p.nome, p.faces.length]));

  it('tem menos faces que com os parâmetros densos de antes (só a contagem; a gaiola antiga não volta por parâmetro)', () => {
    const novo = faces(TABELA);
    const denso = faces({ ...TABELA, parachoque_passo_x: 100, parachoque_lado_t: [0.25, 0.5, 0.75, 1], parachoque_descida_passos: 12 });
    expect(novo.parachoqueDianteiro).toBeLessThan(denso.parachoqueDianteiro);
    expect(novo.parachoqueTraseiro).toBeLessThan(denso.parachoqueTraseiro);
    expect(novo.parachoqueDianteiro).toBeLessThan(denso.parachoqueDianteiro * 0.85);
  });

  it('é a mesma em duas execuções', () => {
    expect(JSON.stringify(derivarPlastico(TABELA, forma(TABELA)).filter((p) => p.nome.startsWith('parachoque')).map((p) => [p.vertices, p.faces]))).toBe(
      JSON.stringify(derivarPlastico(TABELA, forma(TABELA)).filter((p) => p.nome.startsWith('parachoque')).map((p) => [p.vertices, p.faces])),
    );
  });
});
