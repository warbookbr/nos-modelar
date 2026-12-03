/* importar-receita-passos-em-disco.test.mjs — os passos gerados guardados em disco entre processos (plano do laço mais rápido, fatia 5):
 * a receita importada por `importarReceita` e lida com a assinatura das fontes tirada na importação gera os passos uma vez por estado da
 * tabela e das fontes, e o processo seguinte os lê do disco com a mesma serialização exata. O processo seguinte é um processo de verdade,
 * e a corrida da revisão (a fonte salva entre a importação e a gravação) é presa aqui. */
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { assinaturaDaEntrada } from './entrada-de-medida.mjs';

const AQUI = import.meta.dirname;
const area = mkdtempSync(join(tmpdir(), 'passos-em-disco-'));
afterAll(() => rmSync(area, { recursive: true, force: true }));

/* um processo que importa a receita, opcionalmente regrava o arquivo logo depois da importação, e lê os passos com a assinatura */
const PROCESSO = `
import { writeFileSync } from 'node:fs';
const [modulo, arq, pasta, depois] = process.argv.slice(1);
const { importarReceita, receitaLida } = await import(modulo);
const mod = await importarReceita(arq);
if (depois) writeFileSync(arq, depois);
let gerados = 0;
const original = Object.getOwnPropertyDescriptor(mod.default, 'PASSOS').get;
Object.defineProperty(mod.default, 'PASSOS', { get() { gerados += 1; return original.call(this); }, configurable: true });
const r = receitaLida(mod.default, { chaveDasFontes: true, arquivo: arq, pasta });
console.log(JSON.stringify({ passos: r.PASSOS, gerados }));
`;
function processo(arq, pasta, depois = '') {
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', PROCESSO, join(AQUI, 'importar-receita.mjs'), arq, pasta, depois], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout.trim().split('\n').at(-1));
}
const receita = (lado, extra = '') => `export default { PARAMS: { lado: ${lado} }, get PASSOS() { return [['cubo', { origemId: 1, lado: this.PARAMS.lado, em: [0, -0, 0], extra: undefined, lista: [1, , 3]${extra} }], ['cubo', { origemId: 2, lado: NaN }]]; } };\n`;
function novaPeca(nome, texto) {
  const pasta = join(area, nome);
  mkdirSync(pasta, { recursive: true });
  const arq = join(pasta, 'receita.js');
  writeFileSync(arq, texto);
  return { arq, cache: mkdtempSync(join(area, `${nome}-cache-`)) };
}

describe('os passos gerados em disco', () => {
  it('o segundo processo lê os passos do disco, iguais pela serialização exata, com o buraco, o zero negativo, o NaN e o indefinido', () => {
    const { arq, cache } = novaPeca('a', receita(1));
    const primeiro = processo(arq, cache);
    expect(primeiro.gerados).toBe(1);
    const segundo = processo(arq, cache);
    expect(segundo.gerados).toBe(0);
    expect(segundo.passos).toEqual(primeiro.passos);
    expect(readdirSync(cache).filter((n) => n.endsWith('.v8'))).toHaveLength(1);
  });

  it('a tabela mudada no arquivo gera de novo, e só o último estado da receita fica na pasta', () => {
    const { arq, cache } = novaPeca('b', receita(1));
    processo(arq, cache);
    writeFileSync(arq, receita(2));
    const outra = processo(arq, cache);
    expect(outra.gerados).toBe(1);
    expect(outra.passos[0][1].lado).toBe(2);
    expect(readdirSync(cache).filter((n) => n.endsWith('.v8'))).toHaveLength(1);
  });

  it('defeito plantado da revisão: a fonte salva depois da importação não recebe os passos do módulo velho, e o processo seguinte gera os novos', () => {
    const { arq, cache } = novaPeca('c', receita(1));
    const corrida = processo(arq, cache, receita(5));
    expect(corrida.passos[0][1].lado).toBe(1);
    expect(readdirSync(cache).filter((n) => n.endsWith('.v8'))).toHaveLength(0);
    const seguinte = processo(arq, cache);
    expect(seguinte.gerados).toBe(1);
    expect(seguinte.passos[0][1].lado).toBe(5);
  });

  it('defeito plantado: o passo que se grava e não se confere pela serialização exata (um Map num argumento) não é gravado', () => {
    const { arq, cache } = novaPeca('d', receita(1, ', tabela: new Map([[1, 2]])'));
    processo(arq, cache);
    expect(processo(arq, cache).gerados).toBe(1);
    expect(readdirSync(cache).filter((n) => n.endsWith('.v8'))).toHaveLength(0);
  });

  it('a assinatura das fontes cobre os .json da pasta da peça e as versões das bibliotecas (package-lock.json)', () => {
    const { arq } = novaPeca('e', receita(1));
    const antes = assinaturaDaEntrada(arq);
    writeFileSync(join(area, 'e', 'medidas.json'), '{"lado": 3}\n');
    const comJson = assinaturaDaEntrada(arq);
    expect(comJson.chave).not.toBe(antes.chave);
    expect([...comJson.marcas.keys()].some((f) => f.endsWith('package-lock.json'))).toBe(true);
  });
});
