/* descrever-onde-do-contato.test.mjs — o relato de contato não declarado e o de parte que atravessa a outra dizem ONDE: o ponto de amostragem mais fundo, em mm, e dentro de qual parte. */
import { describe, expect, it } from 'vitest';
import { descreverPecaReutilizavel, ondeDoAfundamento } from './descrever-peca.mjs';
import { contatosDaPeca } from '../../src/autoria/contatos-da-peca.js';
import { nucleo } from '../../procedural/nucleo/entrada.js';

const cubo = (id, nome, em = [0, 0, 0]) => [
  ['cubo', { origemId: id, larg: 0.01, alt: 0.01, prof: 0.01 }],
  ...(em.some((c) => c !== 0) ? [['transladar', { d: em, sel: { origem: { op: 'cubo', id } } }]] : []),
  ['parte', { nome, sel: { origem: { op: 'cubo', id } } }],
];
/* dois cubos de 10 mm, o segundo 6 mm para o lado: os dois se atravessam em 4 mm */
const receita = (contatos) => ({
  meta: { nome: 'dois-cubos-atravessados' },
  PASSOS: [...cubo(1, 'a'), ...cubo(2, 'b', [0.006, 0, 0])],
  ...(contatos ? { contatos } : {}),
});
const descrever = (modulo) => descreverPecaReutilizavel({ peca: 'tools/fixtures/onde-do-contato/receita', modulo });

describe('onde o par se atravessa', () => {
  it('formata o ponto em mm e a parte', () => {
    expect(ondeDoAfundamento({ profundidade: 0.002, ponto: [0.001, -0.0025, 0.005], dentroDe: 'b' })).toBe("ponto mais fundo em [1, -2,5, 5] mm, dentro de 'b', a 2,00 mm da superfície");
  });

  it('o contato não declarado traz o ponto mais fundo', async () => {
    const r = await descrever(receita(null));
    expect(r.ok).toBe(false);
    expect(r.stderr).toMatch(/1 CONTATO\(S\) NÃO DECLARADO\(S\)/);
    expect(r.stderr).toMatch(/a ↔ b: interpenetram \([^)]*\); ponto mais fundo em \[[-\d, ]+\] mm, dentro de '[ab]', a [\d]+,\d\d mm da superfície/);
  });

  it('o atravessamento declarado acima do limite traz o ponto mais fundo', async () => {
    const r = await descrever(receita([{ par: ['a', 'b'], motivo: 'encaixe de prova', penetracaoMaxima: 0.001 }]));
    expect(r.ok).toBe(false);
    expect(r.stderr).toMatch(/CONTATO\(S\) DECLARADO\(S\) EM QUE UMA PARTE ATRAVESSA A OUTRA/);
    expect(r.stderr).toMatch(/a ↔ b: entra [\d]+,\d\d mm contra o limite de [\d]+,\d\d mm .*; ponto mais fundo em \[[-\d, ]+\] mm, dentro de '[ab]', a [\d]+,\d\d mm da superfície/);
  });

  it('a medida do ponto só roda quando pedida: a bancada, que chama contatosDaPeca sem opção, não a paga', () => {
    const neutro = nucleo(receita(null).PASSOS, {}, {});
    const sem = contatosDaPeca(neutro, receita(null));
    expect(sem.naoDeclarados).toHaveLength(1);
    expect(sem.naoDeclarados[0].afundamento).toBeUndefined();
    const com = contatosDaPeca(neutro, receita(null), { comOnde: true });
    expect(com.naoDeclarados[0].afundamento.ponto).toHaveLength(3);
    expect(com.naoDeclarados[0].afundamento.profundidade).toBeGreaterThan(0);
  });
});
