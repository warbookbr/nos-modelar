/* Testes de `rascunho-jogo/carro-lowpoly/carro-lowpoly.mjs`: a validação dos parâmetros (mensagens claras, com defeito plantado em cada regra) e os carros do jogo
 * (n1, n2, n3) dentro do orçamento de triângulos, com as medidas declaradas e a mesma saída para os mesmos parâmetros. */
import { describe, it, expect } from 'vitest';
import { gerarCarro, gerarCarroDaPredefinicao, validarCarro, carregarPredefinicoes, ErroDeCarro } from '../../../rascunho-jogo/carro-lowpoly/carro-lowpoly.mjs';
import { triangulosDaReceita } from '../../../tools/modelar/triangulos-da-receita.mjs';
import n1 from './receita.js';
import n2 from '../jogo-carro-n2/receita.js';
import n3 from '../jogo-carro-n3/receita.js';

const caixa = (tris) => {
  const v = (k) => tris.flatMap((t) => t.p.map((q) => q[k]));
  const ext = (k) => [Math.min(...v(k)), Math.max(...v(k))];
  return { x: ext(0), y: ext(1), z: ext(2) };
};
const erros = (p) => validarCarro(p).join(' | ');

describe('validação dos parâmetros', () => {
  it('aceita os padrões e as quatro predefinições', () => {
    expect(validarCarro({})).toEqual([]);
    for (const nome of Object.keys(carregarPredefinicoes())) expect(() => gerarCarroDaPredefinicao(nome)).not.toThrow();
  });
  it('recusa entreEixos maior que o comprimento', () => {
    expect(erros({ comprimento: 3000, entreEixos: 3200 })).toMatch(/entreEixos \(3200 mm\) maior que o comprimento \(3000 mm\)/);
  });
  it('recusa balanços que não fecham com o comprimento', () => {
    expect(erros({ comprimento: 4000, entreEixos: 2400, balancoDianteiro: 900, balancoTraseiro: 900 })).toMatch(/balanços \(900 \+ 900 mm\) mais entreEixos/);
  });
  it('recusa coluna B à frente da A', () => {
    expect(erros({ colunaB: 1200, parabrisaPe: 1500 })).toMatch(/coluna B \(1200 mm da frente\) à frente da A/);
  });
  it('recusa coluna C à frente da B', () => {
    expect(erros({ colunaC: 2000, colunaB: 2350 })).toMatch(/coluna C \(2000 mm da frente\) à frente da B/);
  });
  it('recusa cor fora da paleta e sugere a parecida', () => {
    expect(erros({ cores: { carroceria: 'vermelo' } })).toMatch(/cor 'vermelo' \(carroceria\) não está na paleta; você quis dizer 'vermelho'/);
  });
  it('recusa parâmetro com nome errado e sugere o certo', () => {
    expect(erros({ entreEixo: 2400 })).toMatch(/parâmetro desconhecido 'entreEixo'; você quis dizer 'entreEixos'/);
  });
  it('recusa capô acima da cintura, vidro traseiro que passa da traseira e arco que chega à cintura', () => {
    expect(erros({ alturaCapo: 1000, alturaCintura: 930 })).toMatch(/alturaCapo \(1000 mm\) acima da alturaCintura/);
    expect(erros({ traseira: 'sedan', tetoFim: 3700, vidroTraseiroInclinacao: 40 })).toMatch(/vidro traseiro passa da traseira/);
    expect(erros({ rodaDiametro: 900, folgaDaRoda: 100 })).toMatch(/arco .* chega à cintura/);
  });
  it('gerarCarro lança ErroDeCarro com todas as mensagens', () => {
    try { gerarCarro({ comprimento: 3000, entreEixos: 3200, cores: { carroceria: 'x' } }); throw new Error('não lançou'); } catch (e) {
      expect(e).toBeInstanceOf(ErroDeCarro);
      expect(e.erros.length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('os carros do jogo', () => {
  const casos = [['n1', n1, 4050], ['n2', n2, 3900], ['n3', n3, 4100]];
  for (const [nome, receita, comprimento] of casos) {
    it(`${nome}: dentro de 4.500 triângulos, com o comprimento declarado e as rodas no chão`, () => {
      const { tris, partes } = triangulosDaReceita(receita);
      expect(tris.length).toBeGreaterThan(500);
      expect(tris.length).toBeLessThanOrEqual(4500);
      const b = caixa(tris);
      expect(b.z[1] - b.z[0]).toBeCloseTo(comprimento, 0);
      expect(b.y[0]).toBeCloseTo(0, 3);
      expect(partes).toEqual(expect.arrayContaining(['carroceria', 'cabine', 'parabrisa', 'pneuFrenteDir', 'pneuTrasEsq']));
    });
  }
  it('n1 leva o para-lama azul e o bagageiro; n3 leva o teto em outra cor que a carroceria', () => {
    expect(n1.partes).toEqual(expect.arrayContaining(['paraLamaFrenteDir', 'trilhoDir', 'travessa1']));
    expect(n1.partes).not.toContain('paraLamaTrasDir');
    expect(JSON.stringify(n3.PASSOS)).toContain('"usa":"carvao"');
    expect(Object.keys(n3.MATERIAIS)).toEqual(expect.arrayContaining(['branco-quente', 'carvao']));
  });
  it('mesmos parâmetros, mesma receita (determinístico)', () => {
    const a = gerarCarroDaPredefinicao('hatch-compacto', { cores: { carroceria: 'azul-escuro' } });
    const b = gerarCarroDaPredefinicao('hatch-compacto', { cores: { carroceria: 'azul-escuro' } });
    expect(JSON.stringify(a.PASSOS)).toBe(JSON.stringify(b.PASSOS));
  });
  it('um parâmetro muda a forma: carro 100 mm mais alto fica 100 mm mais alto', () => {
    const base = gerarCarroDaPredefinicao('hatch-compacto');
    const alto = gerarCarroDaPredefinicao('hatch-compacto', { altura: 1550 });
    expect(caixa(triangulosDaReceita(alto).tris).y[1] - caixa(triangulosDaReceita(base).tris).y[1]).toBeCloseTo(100, 0);
  });
});
