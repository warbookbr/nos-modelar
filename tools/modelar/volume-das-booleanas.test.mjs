/* volume-das-booleanas.test.mjs — a ferramenta que mede o volume de cada booleana, nos dois sentidos: mede certo onde o volume é conhecido,
   acusa o caso do backlog que entrega forma errada, e deixa a Manifold como a encontrou. */
import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { fileURLToPath } from 'node:url';
import { manifoldCarregada } from '../../procedural/nucleo/manifold.js';
import {
  instalarCaptura, lerArgumentos, lerCasos, medirBooleanasDoModulo, medirCasos, receitasDoAcervo, resumo, tabela,
} from './volume-das-booleanas.mjs';

const FERRAMENTA = fileURLToPath(new URL('./volume-das-booleanas.mjs', import.meta.url));
const sel = (id) => ({ origem: { op: 'cubo', id } });
const doisCubos = (op, em) => ({
  PASSOS: [['cubo', { origemId: 1, larg: 1, alt: 1, prof: 1, em: [0, 0, 0] }], ['cubo', { origemId: 2, larg: 1, alt: 1, prof: 1, em }], [op, { origemId: 9, solidos: [sel(1), sel(2)] }]],
  PARAMS: {},
});

describe('a medida de cada passo de booleana', () => {
  for (const [op, volume] of [['unir', 1.875], ['subtrair', 0.875], ['intersectar', 0.125]]) {
    it(`${op} de dois cubos que se cruzam: entregue e esperado em ${volume}, sem divergência`, () => {
      const [l] = medirBooleanasDoModulo(doisCubos(op, [0.5, 0.5, 0.5]));
      expect(l).toMatchObject({ passo: 2, op, situacao: 'ok' });
      expect(l.entregue).toBeCloseTo(volume, 6);
      expect(l.esperado).toBeCloseTo(volume, 5);
    });
  }

  it('o passo que o núcleo recusa vem como recusada, e não como medida', () => {
    const [l] = medirBooleanasDoModulo(doisCubos('intersectar', [5, 0, 0]));
    expect(l.situacao).toBe('recusada');
    expect(l.entregue).toBeUndefined();
  });

  it('só os passos de booleana entram, com o índice do passo na lista', () => {
    const m = doisCubos('unir', [0.5, 0.5, 0.5]);
    const linhas = medirBooleanasDoModulo({ ...m, PASSOS: [...m.PASSOS, ['cubo', { origemId: 3, larg: 1, alt: 1, prof: 1, em: [3, 0, 0] }]] });
    expect(linhas.map((l) => l.passo)).toEqual([2]);
  });

  it('soPassos mede só os passos pedidos, com o mesmo número que a medida de todos', () => {
    const m = doisCubos('unir', [0.5, 0.5, 0.5]);
    const dois = { ...m, PASSOS: [...m.PASSOS, ['subtrair', { origemId: 10, solidos: [sel(9), sel(2)] }]] };
    const todos = medirBooleanasDoModulo(dois);
    const so = medirBooleanasDoModulo(dois, { soPassos: [2] });
    expect(so.map((l) => l.passo)).toEqual([2]);
    expect(so[0].entregue).toBe(todos.find((l) => l.passo === 2).entregue);
    expect(medirBooleanasDoModulo(dois, { soPassos: [0, 1] })).toEqual([]);
  });

  it('a captura devolve a Manifold como a encontrou', () => {
    const wasm = manifoldCarregada();
    const antes = [wasm.Manifold.union, wasm.Manifold.difference, wasm.Manifold.intersection];
    medirBooleanasDoModulo(doisCubos('unir', [0.5, 0.5, 0.5]));
    expect([wasm.Manifold.union, wasm.Manifold.difference, wasm.Manifold.intersection]).toEqual(antes);
    const c = instalarCaptura(wasm);
    expect(wasm.Manifold.union).not.toBe(antes[0]);
    c.restaurar();
    expect(wasm.Manifold.union).toBe(antes[0]);
  });
});

describe('os casos do backlog em tools/fixtures/booleana-por-volume/', () => {
  const casos = Object.fromEntries(lerCasos().map((c) => [c.nome.replace('caso/', ''), c]));

  it('as quatro fixtures existem', () => {
    expect(Object.keys(casos).sort()).toEqual(['caixa-esguia-oca-no-subtrair', 'contato-por-aresta-parcial', 'contato-quase-coincidente-no-intersectar', 'parede-abaixo-de-15-um-no-subtrair']);
  });

  it('defeito reproduzido: a parede de 10 µm no subtrair entregaria a metade do volume da Manifold direta, e o núcleo a recusa pela conferência de volume (fatia 2)', () => {
    const grupos = medirCasos().filter((g) => g.peca.startsWith('caso/parede-abaixo-de-15-um-no-subtrair/'));
    const dezUm = grupos.find((g) => g.peca.endsWith('parede-10um')).linhas[0];
    expect(dezUm.situacao).toBe('recusada');
    expect(dezUm.motivo).toMatch(/o volume do resultado difere do da Manifold direta/);
  });

  it('controle: a parede de 100 µm, que o núcleo corta certo, fica abaixo de 1% e a medida a enxerga como mais próxima da Manifold', () => {
    const cem = medirCasos().find((g) => g.peca.endsWith('parede-100um')).linhas[0];
    expect(cem.diferencaRelativa).toBeLessThan(0.01);
  });

  it('o contato por aresta parcial passa como dois sólidos separados com o volume da soma: a medida de volume não o acusa', () => {
    const linhas = medirCasos().filter((g) => g.peca.startsWith('caso/contato-por-aresta-parcial/')).flatMap((g) => g.linhas);
    expect(linhas).toHaveLength(4);
    for (const l of linhas) { expect(l.situacao).toBe('ok'); expect(l.entregue).toBeCloseTo(2, 9); }
  });

  it('o contato quase coincidente no intersectar tem passos acima de 1e-6 e recusados, e nenhum erro de execução', () => {
    const linhas = medirCasos().filter((g) => g.peca.startsWith('caso/contato-quase-coincidente-no-intersectar/')).flatMap((g) => g.linhas);
    expect(linhas).toHaveLength(200);
    expect(linhas.some((l) => l.situacao === 'divergente')).toBe(true);
    expect(linhas.some((l) => l.situacao === 'recusada')).toBe(true);
    expect(linhas.some((l) => l.situacao === 'erro' || l.situacao === 'sem-captura')).toBe(false);
  });
});

describe('a tabela e a linha de comando', () => {
  it('o resumo conta divergentes acima do limite e acima de 1%', () => {
    const grupos = [{ peca: 'x', linhas: [
      { passo: 0, op: 'unir', situacao: 'ok', entregue: 1, esperado: 1, diferencaAbsoluta: 0, diferencaRelativa: 0 },
      { passo: 1, op: 'unir', situacao: 'divergente', entregue: 1, esperado: 1, diferencaAbsoluta: 0, diferencaRelativa: 1e-4 },
      { passo: 2, op: 'subtrair', situacao: 'divergente', entregue: 1, esperado: 2, diferencaAbsoluta: 1, diferencaRelativa: 0.5 },
      { passo: 3, op: 'unir', situacao: 'recusada', motivo: 'x' },
    ] }];
    expect(resumo(grupos)).toMatchObject({ booleanas: 4, medidas: 3, divergentes: 2, acimaDe1Porcento: 1, recusadas: 1 });
    expect(tabela(grupos, { soDivergentes: true }).split('\n')).toHaveLength(2 + 3);
  });

  it('lê as opções com igual e recusa a desconhecida, dizendo o que fazer', () => {
    expect(lerArgumentos(['--peca=furgao', '--limite=0.01', '--casos'])).toMatchObject({ peca: 'furgao', limite: 0.01, casos: true });
    expect(() => lerArgumentos(['--nada'])).toThrow(/--ajuda/);
    expect(() => lerArgumentos(['--limite=abc'])).toThrow(/--limite/);
    expect(lerArgumentos(['--peca=x', '--passo=654,657']).passos).toEqual([654, 657]);
    expect(() => lerArgumentos(['--passo=a'])).toThrow(/--passo/);
  });

  it('o acervo tem receitas para medir', () => {
    expect(receitasDoAcervo().length).toBeGreaterThan(50);
  });

  it('--ajuda imprime o uso e sai sem medir', () => {
    const texto = execFileSync('node', [FERRAMENTA, '--ajuda'], { encoding: 'utf8' });
    expect(texto).toMatch(/Uso: node tools\/modelar\/volume-das-booleanas\.mjs/);
    expect(texto).toMatch(/--peca=/);
  });
});
