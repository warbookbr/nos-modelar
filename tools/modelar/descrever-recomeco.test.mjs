/* descrever-recomeco.test.mjs — o `descrever` que recomeça de um ponto guardado pelo cache por prefixo (plano do cache por passo, fatia 4)
   informa o passo da receita, e não a contagem das consultas que sobraram, e não perde os tempos por passo. */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { descreverPecaReutilizavel, registroCronometrado } from './descrever-peca.mjs';
import { REGISTRO_OPERACOES } from '../../procedural/nucleo/entrada.js';
import abertura, { gerarPassos } from '../fixtures/abertura-de-prova/receita.js';

const pasta = mkdtempSync(join(tmpdir(), 'recomeco-'));
afterAll(() => rmSync(pasta, { recursive: true, force: true }));

const receita = (ladoDoPasso4) => ({
  meta: { nome: 'recomeco' }, PARAMS: {}, MATERIAIS: {},
  PASSOS: [1, 2, 3, 4, ladoDoPasso4, 6].map((lado, k) => ['cubo', { lado, id: k + 1 }]),
});

describe('o cronômetro depois de um recomeço', () => {
  it('conta o passo da receita pelo deslocamento e não descarta os tempos', () => {
    const tempos = new Map(); const batidas = [];
    const { registro, fechar } = registroCronometrado(REGISTRO_OPERACOES, { total: 4, tempos, aoPasso: (i, total, op) => batidas.push([i, total, op]), deslocamento: () => 2 });
    registro.resolver('cubo'); registro.resolver('parte');
    fechar([['a', {}], ['b', {}], ['cubo', {}], ['parte', {}]]);
    expect([...tempos.keys()]).toEqual([2, 3]);
    expect(batidas).toEqual([[2, 4, 'cubo'], [3, 4, 'parte']]);
    fechar([['a', {}], ['cubo', {}], ['parte', {}]]);
    expect(tempos.size).toBe(0);
  });
});

describe('o descrever que recomeça do estado guardado', () => {
  it('informa o passo da receita no progresso', async () => {
    const rodar = async (lado) => {
      const linhas = [];
      await descreverPecaReutilizavel({ peca: 'tools/fixtures/recomeco/receita', modulo: receita(lado), cachePorPrefixo: true, pastaDoCachePorPrefixo: pasta, aoProgredir: (l) => linhas.push(l), intervaloDoProgressoMs: 1e-6 });
      return linhas;
    };
    await rodar(5);
    await rodar(50);
    const linhas = await rodar(500);
    expect(linhas.some((l) => l.includes('cache por prefixo: recomeçou'))).toBe(true);
    const passos = linhas.map((l) => /no passo (\d+) de 6/.exec(l)?.[1]).filter(Boolean).map(Number);
    expect(passos.length).toBeGreaterThan(0);
    expect(Math.min(...passos)).toBeGreaterThanOrEqual(5);
  });
});

/* A GUARDA COM E SEM CACHE DÁ O MESMO RELATO. A chapa com o vão por contorno (passos 0 a 4) é guardada pelo cache; a segunda execução muda só o último passo
   e recomeça do estado guardado. As aberturas da booleana, os órfãos, os avisos e o texto que o `descrever` imprime têm de ser os da execução do zero. */
describe('o descrever com cache dá o mesmo relato que o do zero', () => {
  const modulo = (ultimo, passosAntes = gerarPassos()) => ({
    meta: abertura.meta, PARAMS: abertura.PARAMS, TOPO: abertura.TOPO, vaos: abertura.vaos, PLANO: abertura.PLANO,
    PASSOS: [...passosAntes, ['cubo', { origemId: 90, lado: ultimo }]],
  });
  const rodar = async (mod, opcoes) => {
    const linhas = [];
    const r = await descreverPecaReutilizavel({ peca: 'tools/fixtures/abertura-de-prova/receita', modulo: mod, aoProgredir: (l) => linhas.push(l), ...opcoes });
    return { r, recomecou: linhas.some((l) => l.includes('cache por prefixo: recomeçou')) };
  };
  const relato = ({ r }) => JSON.stringify({
    stdout: r.stdout, stderr: r.stderr,
    aberturas: r.resultado.neutro.aberturas, chapas: r.resultado.neutro.chapas, frisos: r.resultado.neutro.frisos,
    orfaos: r.resultado.neutro.orfaos, avisos: r.resultado.neutro.avisos, molduras: r.resultado.molduras ?? null,
  });

  it('recomeça do estado guardado e devolve as aberturas, os órfãos e o texto do zero', async () => {
    await rodar(modulo(0.001), { cachePorPrefixo: true, pastaDoCachePorPrefixo: pasta });
    const comCache = await rodar(modulo(0.002), { cachePorPrefixo: true, pastaDoCachePorPrefixo: pasta });
    const doZero = await rodar(modulo(0.002), { cachePorPrefixo: false });
    expect(comCache.recomecou).toBe(true);
    expect(comCache.r.resultado.neutro.aberturas.length).toBeGreaterThan(0);
    expect(relato(comCache)).toBe(relato(doZero));
  });

  it('a peça com passo recusado antes do último também: os órfãos saem iguais', async () => {
    const recusado = [...gerarPassos(), ['aberturaPorContorno', { origemId: 7, chapa: { origem: { op: 'subdivisao', id: 1 } }, vista: 'y', contorno: { inicio: [0.9, 0.9], trechos: [{ reto: [0.95, 0.9] }, { reto: [0.92, 0.95] }, { reto: [0.9, 0.9] }] } }]];
    await rodar(modulo(0.001, recusado), { cachePorPrefixo: true, pastaDoCachePorPrefixo: pasta });
    const comCache = await rodar(modulo(0.002, recusado), { cachePorPrefixo: true, pastaDoCachePorPrefixo: pasta });
    const doZero = await rodar(modulo(0.002, recusado), { cachePorPrefixo: false });
    expect(comCache.recomecou).toBe(true);
    expect(comCache.r.resultado.neutro.orfaos.length).toBeGreaterThan(0);
    expect(relato(comCache)).toBe(relato(doZero));
  });
});
