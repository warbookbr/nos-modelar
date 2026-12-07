/* importar-receita-passos-em-disco.test.mjs — os passos gerados guardados em disco entre processos (plano do laço mais rápido, fatia 5):
 * a receita importada por `importarReceita` e lida com a assinatura das fontes tirada na importação gera os passos uma vez por estado da
 * tabela e das fontes, e o processo seguinte os lê do disco com a mesma serialização exata. O processo seguinte é um processo de verdade,
 * e a corrida da revisão (a fonte salva entre a importação e a gravação) é presa aqui. */
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { assinaturaDaEntrada } from './entrada-de-medida.mjs';
import { receitaLida } from './importar-receita.mjs';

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

  it('a gravação dos passos que falha no meio não deixa o `.parcial` na pasta', () => {
    const { arq, cache } = novaPeca('f', receita(1, ", longo: 'y'.repeat(2e6)"));
    const r = spawnSync('bash', ['-c', `trap '' XFSZ; ulimit -f 500; exec "$0" "$@"`, process.execPath, '--input-type=module', '-e', PROCESSO, join(AQUI, 'importar-receita.mjs'), arq, cache, ''], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    expect(r.status).toBe(0);
    expect(JSON.parse(r.stdout.trim().split('\n').at(-1)).gerados).toBe(1);
    expect(readdirSync(cache)).toEqual([]);
  });

  it('o TOPO gerado vai ao disco com os passos: o segundo processo não o deriva, e a tabela mudada deriva de novo', () => {
    const comTopo = (lado) => `export default { PARAMS: { lado: ${lado} }, get TOPO() { globalThis.topos = (globalThis.topos ?? 0) + 1; return { origem: 'o centro', canto: [this.PARAMS.lado, -0, 0] }; }, get PASSOS() { return [['cubo', { origemId: 1, lado: this.PARAMS.lado }]]; } };\n`;
    const LER_TOPO = PROCESSO.replace('console.log(JSON.stringify({ passos: r.PASSOS, gerados }));', 'const topo = r.TOPO; r.TOPO; console.log(JSON.stringify({ topo, topos: globalThis.topos ?? 0, negativo: Object.is(topo.canto[1], -0) }));');
    const rodar = (arq, cache) => { const r = spawnSync(process.execPath, ['--input-type=module', '-e', LER_TOPO, join(AQUI, 'importar-receita.mjs'), arq, cache, ''], { encoding: 'utf8' }); if (r.status !== 0) throw new Error(r.stderr); return JSON.parse(r.stdout.trim().split('\n').at(-1)); };
    const { arq, cache } = novaPeca('topo', comTopo(1));
    const primeiro = rodar(arq, cache);
    expect(primeiro.topos).toBe(1);
    const segundo = rodar(arq, cache);
    expect(segundo.topos).toBe(0);
    expect(segundo.topo).toEqual(primeiro.topo);
    expect(segundo.negativo).toBe(true);
    writeFileSync(arq, comTopo(2));
    const mudado = rodar(arq, cache);
    expect(mudado.topos).toBe(1);
    expect(mudado.topo.canto[0]).toBe(2);
  });

  it('defeito plantado: o getter da lista (o `vaos`) é lido uma vez e guardado em disco, como os passos, e a impressão da receita não o gera de novo', () => {
    const LER = `
const [modulo, arq, pasta] = process.argv.slice(1);
const { importarReceita, receitaLida, esquecerPassosEmDisco } = await import(modulo);
const { impressaoDaReceita } = await import(${JSON.stringify(join(AQUI, '../../procedural/nucleo/planejador/neutro-em-texto.js'))});
const mod = await importarReceita(arq);
let gerados = 0;
const original = Object.getOwnPropertyDescriptor(mod.default, 'vaos').get;
Object.defineProperty(mod.default, 'vaos', { get() { gerados += 1; return original.call(this); }, configurable: true, enumerable: true });
const r = receitaLida(mod.default, { chaveDasFontes: true, arquivo: arq, pasta });
const impressao = impressaoDaReceita(r); impressaoDaReceita(r);
if (process.argv[4] === 'esquecer') esquecerPassosEmDisco(arq, { pasta });
console.log(JSON.stringify({ vaos: r.vaos, gerados, impressao }));
`;
    const rodar = (arq, pasta, extra = '') => { const x = spawnSync(process.execPath, ['--input-type=module', '-e', LER, join(AQUI, 'importar-receita.mjs'), arq, pasta, extra], { encoding: 'utf8' }); if (x.status !== 0) throw new Error(x.stderr); return JSON.parse(x.stdout.trim().split('\n').at(-1)); };
    const { arq, cache } = novaPeca('vaos', 'export default { PARAMS: { n: 3 }, PASSOS: [], get vaos() { return [{ nome: "v", n: this.PARAMS.n }]; } };\n');
    const primeiro = rodar(arq, cache);
    expect(primeiro.gerados).toBe(1);
    /* defeito plantado da revisão: a lista `.campos`, gravada sem trava, não existe mais; os campos guardados são uma lista fixa */
    expect(readdirSync(cache).filter((f) => f.endsWith('.campos'))).toEqual([]);
    const segundo = rodar(arq, cache, 'esquecer');
    expect(segundo.gerados).toBe(0);
    expect(segundo).toEqual({ ...primeiro, gerados: 0 });
    /* esquecer leva também o campo que não é dos de sempre */
    expect(rodar(arq, cache).gerados).toBe(1);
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

describe('o descrever com o cache lê os passos do disco (plano da reconstrução rápida)', () => {
  /* o descrever sozinho gerava os passos a cada comando, mesmo com a execução lida do cache: 34 s na lataria pesada do carro */
  const RECEITA = join(AQUI, '../../procedural/pecas/trator-sirene/receita.js');
  function descrever(...extra) {
    const saida = join(area, `leituras-${Math.random().toString(36).slice(2)}.json`);
    const r = spawnSync(process.execPath, ['--import', join(AQUI, 'guardas/contar-leituras-dos-passos.mjs'), join(AQUI, 'descrever-peca.mjs'), 'trator-sirene', ...extra],
      { encoding: 'utf8', env: { ...process.env, CONTAR_PASSOS_RECEITA: RECEITA, CONTAR_PASSOS_SAIDA: saida } });
    return { ...JSON.parse(readFileSync(saida, 'utf8')), stdout: r.stdout };
  }
  it('o segundo processo não gera os passos, e a saída é a mesma; --sem-cache gera', () => {
    const primeiro = descrever();
    const segundo = descrever();
    expect(segundo.getter).toBe(true);
    expect(segundo.leituras).toBe(0);
    expect(segundo.stdout).toBe(primeiro.stdout);
    expect(descrever('--sem-cache').leituras).toBeGreaterThan(0);
  }, 120_000);
});

/* A revisão da captura depois do `descrever`: a guarda vale pelo texto de `PARAMS`, e por isso só os getters da lista declarada entram nela;
   e o valor guardado fora dos gerados sai em cópia a cada leitura. */
describe('os getters guardados pela receita lida', () => {
  it('defeito plantado: o getter fora da lista, que lê `this.PLANO`, é lido de novo a cada vez e acompanha a mudança', () => {
    const r = receitaLida({ PARAMS: { n: 1 }, PLANO: { x: 1 }, PASSOS: [], get extra() { return this.PLANO.x; } });
    expect(r.extra).toBe(1);
    r.PLANO.x = 2;
    expect(r.extra).toBe(2);
  });

  it('defeito plantado: o `PONTOS` mudado por quem o leu não aparece na leitura seguinte', () => {
    let gerados = 0;
    const r = receitaLida({ PARAMS: { n: 2 }, PASSOS: [], get PONTOS() { gerados += 1; return [[0, 0, this.PARAMS.n]]; } });
    r.PONTOS.push([9, 9, 9]);
    const segunda = r.PONTOS;
    expect(segunda).toEqual([[0, 0, 2]]);
    segunda[0][2] = 7;
    expect(r.PONTOS).toEqual([[0, 0, 2]]);
    expect(gerados).toBe(1);
  });
});
