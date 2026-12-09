/* leitura-do-contexto.test.mjs — o cache por prefixo com a tabela e os materiais fora da chave (plano do laço de modelagem mais rápido,
 * fatia 5): a mudança numa entrada da tabela ou num material recomeça do último ponto cujos passos não a leram, e a saída é a da
 * execução inteira. O caso do defeito plantado é a memória que não confere as leituras: ela devolve a malha velha, e a conferência a
 * acusa. */
import { serialize, deserialize } from 'node:v8';
import { describe, expect, it } from 'vitest';
import { nucleo } from '../entrada.js';
import { criarMemoriaEmArmazem } from './memoria-em-armazem.js';
import { divergenciaDaImpressao } from './impressao-do-neutro.js';
import { leiturasConferem, objetoQueAnota } from './leitura-do-contexto.js';

function armazemNaMemoria() {
  const arquivos = new Map();
  return { arquivos, ler: (n) => arquivos.get(n) ?? null, gravar: (n, b) => { arquivos.set(n, b); }, apagar: (n) => { arquivos.delete(n); } };
}
const memoriaDe = (armazem, extra = {}) => criarMemoriaEmArmazem({ armazem, serializar: serialize, desserializar: deserialize, desserializarDevolveCopia: true, versao: 'v1', rotulo: 'receita', todoPasso: true, ...extra });

/* três cubos: o primeiro lê `ladoA` pelo nome, o terceiro lê `ladoC`; `ladoB` não é lido por passo nenhum */
const PASSOS = [
  ['cubo', { origemId: 1, lado: 'ladoA', em: [0, 0, 0] }],
  ['cubo', { origemId: 2, lado: 1, em: [3, 0, 0] }],
  ['cubo', { origemId: 3, larg: 'ladoC', alt: 1, prof: 1, em: [6, 0, 0] }],
  ['material', { usa: 'pintura', sel: { origem: { op: 'cubo', id: 3 } } }],
];
const TABELA = { ladoA: 1, ladoB: 7, ladoC: 1 };
const MATERIAIS = { pintura: { cor: '#102030' } };

function executar(PARAMS, materiais, memoria) {
  let executados = 0;
  const n = nucleo(PASSOS, PARAMS, {}, materiais, null, [], { ...(memoria ? { memoria, memoriaConferida: true } : {}), aoRastrear: () => { executados += 1; } });
  return { n, executados, recomecou: memoria?.estatisticas.recomecouDoPasso ?? 0 };
}

/** Executa com a tabela e os materiais de antes, depois com os novos na mesma memória, e confere contra a execução inteira. */
function mudar(depois, materiaisDepois = MATERIAIS) {
  const memoria = memoriaDe(armazemNaMemoria());
  expect(executar(TABELA, MATERIAIS, memoria).executados).toBe(PASSOS.length);
  memoria.estatisticas.recomecouDoPasso = 0;
  const y = executar(depois, materiaisDepois, memoria);
  expect(divergenciaDaImpressao(y.n, nucleo(PASSOS, depois, {}, materiaisDepois))).toBeNull();
  return y;
}

describe('a tabela e os materiais fora da chave do prefixo', () => {
  it('a entrada que nenhum passo lê muda e a execução recomeça do fim, sem passo nenhum', () => {
    const y = mudar({ ...TABELA, ladoB: 9 });
    expect(y.executados).toBe(0);
    expect(y.recomecou).toBe(PASSOS.length);
  });

  it('a entrada lida pelo terceiro passo muda e a execução recomeça dele, com a malha dele nova', () => {
    const y = mudar({ ...TABELA, ladoC: 2 });
    expect(y.recomecou).toBe(2);
    expect(y.executados).toBe(2);
  });

  it('a entrada lida pelo primeiro passo muda e a execução refaz tudo', () => {
    const y = mudar({ ...TABELA, ladoA: 2 });
    expect(y.executados).toBe(PASSOS.length);
  });

  it('o valor de um material muda e a execução recomeça do fim, com os materiais novos no neutro', () => {
    const novos = { pintura: { cor: '#ffffff' } };
    const y = mudar(TABELA, novos);
    expect(y.executados).toBe(0);
    expect(y.n.materiais).toEqual(novos);
  });

  it('o material que o passo usa some e a execução refaz o passo, que recusa como a execução inteira', () => {
    const y = mudar(TABELA, { outra: { cor: '#000000' } });
    expect(y.executados).toBeGreaterThan(0);
    expect(y.n.orfaos.length).toBeGreaterThan(0);
  });

  it('defeito plantado: a memória que serve o ponto sem conferir as leituras devolve a malha velha, e a impressão acusa', () => {
    const memoria = memoriaDe(armazemNaMemoria());
    executar(TABELA, MATERIAIS, memoria);
    /* a memória plantada apaga as leituras de cada ponto antes de devolvê-lo, como se a chave bastasse */
    const buscar = memoria.buscar.bind(memoria);
    memoria.buscar = (chave) => { const p = buscar(chave); if (p) p.estado.leiturasDoContexto = new Map(); return p; };
    const depois = { ...TABELA, ladoA: 2 };
    const plantada = nucleo(PASSOS, depois, {}, MATERIAIS, null, [], { memoria });
    expect(divergenciaDaImpressao(plantada, nucleo(PASSOS, depois, {}, MATERIAIS))).not.toBeNull();
  });

  it('as leituras anotadas distinguem o valor, a existência e a lista das chaves', () => {
    const leituras = new Map();
    const alvo = { a: 1, b: [1, 2] };
    const visto = objetoQueAnota(alvo, 'd', () => leituras);
    expect(visto.a).toBe(1);
    expect(Object.hasOwn(visto, 'b')).toBe(true);
    expect('c' in visto).toBe(false);
    expect(leiturasConferem(leituras, { dicionario: { a: 1, b: [9], d: 0 }, materiais: {} })).toBe(true);
    expect(leiturasConferem(leituras, { dicionario: { a: 2, b: [1, 2] }, materiais: {} })).toBe(false);
    expect(leiturasConferem(leituras, { dicionario: { a: 1, c: 0 }, materiais: {} })).toBe(false);
    Object.keys(visto);
    expect(leiturasConferem(leituras, { dicionario: { a: 1, b: 0, d: 0 }, materiais: {} })).toBe(false);
    expect(leiturasConferem(null, { dicionario: {}, materiais: {} })).toBe(false);
  });
});

describe('o descarte do índice cheio', () => {
  it('sai primeiro o ponto de um estado que já mudou, depois o de menor custo, e o ponto depois do passo caro fica', () => {
    const armazem = armazemNaMemoria();
    const memoria = memoriaDe(armazem, { todoPasso: false, maximo: 3, limiarDeCustoMs: 0 });
    memoria.ultimaCadeia = ['a', 'b', 'c', 'd'];
    const guardar = (i, chave, ms) => { memoria.deveGuardar(i, { ms, antesDaDivergencia: false, total: 99 }); memoria.guardar(chave, i, { i }); };
    guardar(0, 'velho', 1);
    memoria.ultimaCadeia = ['a', 'b', 'c', 'd'];
    guardar(0, 'a', 5000);
    guardar(1, 'b', 1);
    guardar(2, 'c', 1);
    expect(memoria.buscar('velho')).toBeNull();
    guardar(3, 'd', 1);
    expect(memoria.buscar('a')?.estado).toEqual({ i: 0 });
    expect(memoria.buscar('b')).toBeNull();
    expect(memoria.buscar('d')?.estado).toEqual({ i: 3 });
  });
});
