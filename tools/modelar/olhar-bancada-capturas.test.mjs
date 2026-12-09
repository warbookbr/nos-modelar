/* olhar-bancada-capturas.test.mjs — `--capturas`, várias capturas numa abertura da bancada (plano do laço mais rápido, fatia 5): a lista
 * lida e conferida, os argumentos de cada captura e as recusas, sem abrir navegador. A captura de verdade, com as imagens iguais byte a
 * byte às dos comandos separados, está medida no andamento do plano. */
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { argumentosDaCaptura, comoCLI, lerCapturas, OPCOES_DA_CLI } from './olhar-bancada.mjs';

const REPO = join(import.meta.dirname, '..', '..');
const pasta = mkdtempSync(join(REPO, 'tmp', 'capturas-'));
afterAll(() => rmSync(pasta, { recursive: true, force: true }));

describe('--capturas', () => {
  it('lê a lista em JSON ou num arquivo .json, e cada captura troca só as opções dela', () => {
    const lista = [{ selecionadas: 'farol', modo: 'isolar', focar: true, vistas: 'frontal' }, { vistas: ['isometrica', 'direita'], arame: true }];
    expect(lerCapturas(JSON.stringify(lista))).toEqual(lista);
    const arquivo = join(pasta, 'lista.json');
    writeFileSync(arquivo, JSON.stringify(lista));
    expect(lerCapturas(arquivo)).toEqual(lista);
    const argv = ['peca-x', '--vistas=superior', '--saida=tmp/x', '--sobrescrever', `--capturas=${JSON.stringify(lista)}`];
    expect(argumentosDaCaptura(argv, lista[0], { primeira: true })).toEqual(['peca-x', '--saida=tmp/x', '--sobrescrever', '--selecionadas=farol', '--modo=isolar', '--focar', '--vistas=frontal']);
    /* a segunda captura não apaga a pasta que a primeira encheu */
    expect(argumentosDaCaptura(argv, lista[1], { primeira: false })).toEqual(['peca-x', '--saida=tmp/x', '--vistas=isometrica,direita', '--arame']);
    expect(argumentosDaCaptura(argv, { focar: false }, { primeira: false })).toEqual(['peca-x', '--vistas=superior', '--saida=tmp/x']);
    expect(OPCOES_DA_CLI).toContain('capturas');
  });

  it('recusa a lista que não se lê, a opção que não existe, a que só vale fora da lista e o valor do tipo errado, dizendo o recebido', () => {
    expect(() => lerCapturas('nada')).toThrow(/--capturas espera uma lista em JSON ou o caminho de um \.json que existe, e veio 'nada'/);
    expect(() => lerCapturas('[')).toThrow(/não é JSON válido/);
    expect(() => lerCapturas('[]')).toThrow(/ao menos uma captura/);
    expect(() => lerCapturas('[3]')).toThrow(/a captura 1 não é um objeto de opções/);
    expect(() => lerCapturas('[{"vista":"frontal"}]')).toThrow(/a captura 1 traz 'vista', que não é opção da bancada/);
    expect(() => lerCapturas('[{"vistas":"frontal"},{"saida":"tmp/y"}]')).toThrow(/a captura 2 traz 'saida', que só vale fora da lista/);
    expect(() => lerCapturas('[{"focar":"sim"}]')).toThrow(/'focar' é bandeira e leva true ou false, e veio "sim"/);
    expect(() => lerCapturas('[{"vistas":{"a":1}}]')).toThrow(/'vistas' leva um texto, um número ou uma lista deles/);
  });

  it('a recusa sai antes de abrir servidor e navegador, e --capturas não se mistura com --analise', async () => {
    const errada = await comoCLI(['peca-x', '--capturas=[{"vista":"frontal"}]']);
    expect(errada.ok).toBe(false);
    expect(`${errada.stdout}${errada.stderr}`).toMatch(/'vista', que não é opção da bancada/);
    const comAnalise = await comoCLI(['peca-x', '--analise', '--capturas=[{"vistas":"frontal"}]']);
    expect(comAnalise.ok).toBe(false);
    expect(`${comAnalise.stdout}${comAnalise.stderr}`).toMatch(/--capturas não se mistura com --analise/);
  });
});
