/* olhar-bancada-materiais.test.mjs — o `--materiais` da captura (plano da ferramenta de material, fatia 2): a troca de material na
 * sessão da ativação mantém o neutro gravado válido para a página, que então não executa a receita, e recusa o que não é da receita. */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ativarReceitaBancada } from './ativar-bancada.mjs';
import { aplicarMateriaisNaSessao, lerMateriaisDaCaptura } from './olhar-bancada.mjs';
import { lerNeutroPorPartes, processarPayloadSessao } from '../../src/bancada/sessao/carregar-sessao.js';
import { lerNeutroEmTexto } from '../../procedural/nucleo/planejador/neutro-em-texto.js';

const RAIZ = new URL('../..', import.meta.url).pathname.replace(/\/$/, '');
const ALVO = 'tools/fixtures/acervo/materiais-de-prova/receita.js';
let pasta;
beforeAll(() => { pasta = mkdtempSync(join(RAIZ, 'tmp', 'materiais-da-captura-')); });
afterAll(() => rmSync(pasta, { recursive: true, force: true }));

async function ativar(nome, extras = {}) {
  const arquivo = join(pasta, `${nome}.json`);
  await ativarReceitaBancada({ alvo: ALVO, raiz: RAIZ, arquivoDaSessao: arquivo, ...extras });
  return arquivo;
}
/* a página, em Node: o neutro em texto lido do disco pelo caminho relativo ao repositório */
const abrirNaPagina = (arquivo) => processarPayloadSessao(JSON.parse(readFileSync(arquivo, 'utf8')), {
  lerNeutro: (citado) => lerNeutroEmTexto(readFileSync(join(RAIZ, citado), 'utf8')),
  lerPorPartes: (citado, opcoes) => lerNeutroPorPartes(citado, { ...opcoes, ler: (caminho) => new Uint8Array(readFileSync(join(RAIZ, caminho))), guardadas: new Map(), campos: new Map() }),
});

describe('--materiais sobre a malha da ativação', () => {
  it('troca o material e a página usa o neutro gravado, com o material novo', async () => {
    const arquivo = await ativar('troca');
    expect(abrirNaPagina(arquivo).origemDoNeutro.origem).toBe('gravado');
    const troca = aplicarMateriaisNaSessao(arquivo, { tintaComVerniz: { cor: '#c03020', aspereza: 0.3 } }, { raiz: RAIZ });
    expect(troca).toEqual({ trocados: ['tintaComVerniz'], neutroAjustado: true });
    const modelo = abrirNaPagina(arquivo);
    expect(modelo.origemDoNeutro.origem).toBe('gravado');
    expect(JSON.parse(readFileSync(arquivo, 'utf8')).receita.MATERIAIS.tintaComVerniz).toEqual({ cor: '#c03020', aspereza: 0.3 });
  }, 120_000);

  it('no neutro por partes (a abertura compartilhada), a cabeça leva a impressão nova', async () => {
    const arquivo = await ativar('partes', { neutroPorPartes: true });
    expect(aplicarMateriaisNaSessao(arquivo, { vidro: { cor: '#203040' } }, { raiz: RAIZ }).neutroAjustado).toBe(true);
    expect(abrirNaPagina(arquivo).origemDoNeutro.origem).toBe('gravado');
  }, 120_000);

  it('trocas seguidas na mesma sessão partem da receita com base, e a página segue sem executar', async () => {
    const arquivo = await ativar('seguidas', { neutroPorPartes: true });
    const base = JSON.parse(readFileSync(arquivo, 'utf8')).receita.MATERIAIS;
    aplicarMateriaisNaSessao(arquivo, { vidro: { cor: '#203040' }, tintaComVerniz: { cor: '#c03020' } }, { raiz: RAIZ, base });
    expect(aplicarMateriaisNaSessao(arquivo, { vidro: { cor: '#405060' } }, { raiz: RAIZ, base }).neutroAjustado).toBe(true);
    const materiais = JSON.parse(readFileSync(arquivo, 'utf8')).receita.MATERIAIS;
    expect(materiais.vidro).toEqual({ cor: '#405060' });
    expect(materiais.tintaComVerniz).toEqual(base.tintaComVerniz);
    expect(abrirNaPagina(arquivo).origemDoNeutro.origem).toBe('gravado');
    /* controle: sem a base, a segunda troca herda a tinta da primeira */
    aplicarMateriaisNaSessao(arquivo, { tintaComVerniz: { cor: '#c03020' } }, { raiz: RAIZ });
    aplicarMateriaisNaSessao(arquivo, { vidro: { cor: '#102030' } }, { raiz: RAIZ });
    expect(JSON.parse(readFileSync(arquivo, 'utf8')).receita.MATERIAIS.tintaComVerniz).toEqual({ cor: '#c03020' });
  }, 120_000);

  it('o material da própria receita não muda byte nenhum da sessão nem do neutro', async () => {
    const arquivo = await ativar('igual');
    const payload = JSON.parse(readFileSync(arquivo, 'utf8'));
    const neutroAntes = readFileSync(join(RAIZ, payload.neutro.arquivo));
    const troca = aplicarMateriaisNaSessao(arquivo, { vidro: payload.receita.MATERIAIS.vidro }, { raiz: RAIZ });
    expect(troca.neutroAjustado).toBe(true);
    expect(readFileSync(join(RAIZ, payload.neutro.arquivo)).equals(neutroAntes)).toBe(true);
    expect(JSON.parse(readFileSync(arquivo, 'utf8'))).toEqual(payload);
  }, 120_000);

  it('controle: sem ajustar o neutro, a troca faria a página executar a receita', async () => {
    const arquivo = await ativar('controle');
    const payload = JSON.parse(readFileSync(arquivo, 'utf8'));
    payload.receita.MATERIAIS.vidro = { cor: '#000000' };
    writeFileSync(arquivo, JSON.stringify(payload));
    expect(abrirNaPagina(arquivo).origemDoNeutro.origem).toBe('executado');
  }, 120_000);

  it('recusa nome fora da receita, campo inválido e arquivo que não é JSON de materiais', async () => {
    const arquivo = await ativar('recusa');
    expect(() => aplicarMateriaisNaSessao(arquivo, { inexistente: {} }, { raiz: RAIZ })).toThrow(/não é material da receita/);
    expect(() => aplicarMateriaisNaSessao(arquivo, { vidro: { aspereza: 2 } }, { raiz: RAIZ })).toThrow(/fora da faixa/);
    expect(() => lerMateriaisDaCaptura('nao-existe.json', { raiz: RAIZ })).toThrow(/--materiais espera/);
    const vazio = join(pasta, 'vazio.json');
    writeFileSync(vazio, '{}');
    expect(() => lerMateriaisDaCaptura(relative(RAIZ, vazio), { raiz: RAIZ })).toThrow(/ao menos um material/);
  }, 120_000);
});
