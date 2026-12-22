/* O aceite novo de `etapas --fixar` confere o encaixe: a peça diz onde fica, e nenhuma fica enterrada em outra sem declaração.
 * ---
 * defeito: objeto que fecha com uma peça dentro da outra, ou com peça modelada fora do lugar, porque só a junta declarada era medida
 * escopo: [tools/modelar/etapas-da-montagem.mjs]
 * camada: rapido
 * teto: 12
 * origem: reflexão da montagem no plano cérebro por etapa e técnica, 2026-12-21
 * prova: tools/modelar/etapas-encaixe.test.mjs, caso "plantado: a peça enterrada é recusada, a encaixada passa e a invasão declarada passa"
 * --- */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { registrarRodada } from '../../src/autoria/laco-de-modelagem.js';
import { arquivoDoRegistro, estadoDasEtapas, fixarComLeitura, gravarRegistro } from './etapas-da-montagem.mjs';

const AREA = mkdtempSync(join(tmpdir(), 'encaixe-'));
afterAll(() => rmSync(AREA, { recursive: true, force: true }));
const arquivo = join(AREA, 'dupla.json');
const porta = (id, papel, y) => ['publicarPorta', { id, de: { op: 'cubo', id: 1 }, interface: { forma: 'cilindro', papel, eixo: [0, 1, 0], centro: [0, y, 0], raio: 0.01, inicio: 0, fim: 0.01 } }];
const bloco = (nome, ...mais) => ({ meta: { nome }, PASSOS: [['cubo', { origemId: 1, larg: 0.1, alt: 0.1, prof: 0.1 }], ['parte', { nome: 'corpo', sel: { origem: { op: 'cubo', id: 1 } } }], ...mais] });
const receitas = { 'bloco-de-baixo': bloco('bloco-de-baixo', porta('topo', 'externa', 0.1)), 'bloco-de-cima': bloco('bloco-de-cima', porta('pe', 'interna', 0)) };
const IDENTIDADE = { rotacao: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], deslocamento: [0, 0, 0] };
const rodadasDe = (peca) => [registrarRodada({ peca, numero: 1, medidas: { passou: true, relatorio: 'ok' }, partes: [{ nome: 'corpo', confere: true }],
  veredito: { alvo: 'referencias/x.png', nota: 9, defeitos: [], observacao: 'a peça bate com a referência nas quatro vistas' }, notaDePassagem: 'nota' })];
function montar({ pose, posicoes = [], ...mais } = {}) {
  writeFileSync(arquivo, JSON.stringify({ formato: 'mecanifica.montagem', versao: 5, id: 'dupla', relacoes: [], vinculos: [], posicoes, etapas: ['baixo', 'cima'], ...mais,
    instancias: [{ id: 'baixo', alvo: { tipo: 'peca', ref: 'bloco-de-baixo' } }, { id: 'cima', alvo: { tipo: 'peca', ref: 'bloco-de-cima' }, ...(pose ? { pose } : {}) }] }));
}
const fixar = (instancia, anterior, r = receitas) => fixarComLeitura(arquivo, instancia, { por: 'pessoa' }, { receitas: r, anterior, rodadasDe });
const ENCAIXE = [{ id: 'emCima', instancia: 'cima', porta: 'pe', em: { instancia: 'baixo', porta: 'topo' }, unidade: 'mm', afastamento: 1 }];

describe('o encaixe no aceite novo', () => {
  it('a primeira peça fixa sem posição; a segunda diz onde fica, por `posicoes` ou por `pose`', async () => {
    montar();
    const { registro } = await fixar('baixo', null, { ...receitas, 'bloco-de-cima': { ...receitas['bloco-de-cima'], PASSOS: [] } });
    await expect(fixar('cima', registro)).rejects.toMatchObject({ codigo: 'etapa-sem-posicao', message: expect.stringContaining('"pose"') });
    montar({ pose: { ...IDENTIDADE, deslocamento: [0, 0.101, 0] } });
    expect((await fixar('cima', registro)).leitura.etapas.map((e) => e.estado)).toEqual(['fixa', 'fixa']);
  });

  it('plantado: a peça enterrada é recusada, a encaixada passa e a invasão declarada passa', async () => {
    montar({ posicoes: ENCAIXE });
    const { registro } = await fixar('baixo', null);
    expect((await fixar('cima', registro)).avisos).toEqual([]);
    const enterrada = [{ ...ENCAIXE[0], afastamento: -40 }];
    montar({ posicoes: enterrada });
    await expect(fixar('cima', registro)).rejects.toMatchObject({ codigo: 'etapa-interpenetra', message: expect.stringMatching(/REPROVA baixo x cima: interpenetram/) });
    /* a de baixo também não se fixa com a outra já enterrada nela */
    await expect(fixar('baixo', null)).rejects.toMatchObject({ codigo: 'etapa-interpenetra' });
    montar({ posicoes: enterrada, auditoriaIntersecoes: { toleranciaNumerica: 1e-6, expectativas: [{ id: 'embutida', a: { caminho: ['baixo'] }, b: { caminho: ['cima'] }, motivo: 'o bloco de cima entra no de baixo de propósito' }] } });
    expect((await fixar('cima', registro)).leitura.proxima).toBeNull();
  });

  it('o aceite já gravado continua valendo quando a peça não diz onde fica, e a leitura não o reescreve', async () => {
    montar({ pose: IDENTIDADE, auditoriaIntersecoes: { toleranciaNumerica: 1e-6, expectativas: [{ id: 'mesmoLugar', a: { caminho: ['baixo'] }, b: { caminho: ['cima'] }, motivo: 'os dois blocos ocupam o mesmo lugar na prova' }] } });
    const base = await fixar('baixo', null);
    gravarRegistro(arquivo, (await fixar('cima', base.registro)).registro);
    const gravado = readFileSync(arquivoDoRegistro(arquivo), 'utf8');
    montar();
    expect((await estadoDasEtapas(arquivo, { receitas })).leitura.etapas.map((e) => e.estado)).toEqual(['fixa', 'fixa']);
    expect(readFileSync(arquivoDoRegistro(arquivo), 'utf8')).toBe(gravado);
  });
});
