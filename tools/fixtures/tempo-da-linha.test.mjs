/* tempo-da-linha.test.mjs — nenhum teste novo cobra tempo de cálculo pelo relógio de parede, que reprova por carga da máquina.
 * ---
 * defeito: teste que compara o relógio de parede com um teto e reprova quando a máquina está ocupada, sem o código ter mudado
 * escopo: [procedural, src, tools, modulos]
 * camada: rapido
 * teto: 10
 * origem: baterias de 2026-12-22 que reprovaram por tempo em testes diferentes na mesma árvore
 * prova: tools/fixtures/tempo-da-linha.test.mjs
 * ---
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { milissegundosDaLinha } from './tempo-da-linha.mjs';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
/* Os que medem espera, arquivo, processo filho ou a razão entre duas chamadas, que é trabalho do relógio. */
const PELO_RELOGIO = Object.freeze([
  'modulos/manual/tests/desenho.test.js',
  'procedural/nucleo/paineis-por-vaos.test.ts',
  'procedural/nucleo/planejador/armazem-em-pasta.test.mjs',
  'tools/fixtures/tempo-da-linha.test.mjs',
  'tools/modelar/comecar.test.mjs',
  'tools/modelar/guardas/rodar-guardas.test.mjs',
  'tools/modelar/medidas-nomeadas.test.mjs',
]);

/** O texto guarda o relógio numa variável, subtrai dela e cobra um teto. */
export function cobraPeloRelogio(texto) {
  return /(?:performance|Date)\.now\(\) - \w+/.test(texto) && /(?:toBeLessThan|toBeLessThanOrEqual)\(/.test(texto)
    && [...texto.matchAll(/(?:const|let) (\w+) = [^;\n]*(?:performance|Date)\.now\(\) - /g)].map(([, v]) => v).concat('now\\(\\) - \\w+')
      .some((v) => new RegExp(`expect\\([^\\n]*(?:${v}|segundos)[^\\n]*toBeLessThan`).test(texto));
}

function* testes(pasta) {
  for (const e of readdirSync(join(REPO, pasta), { withFileTypes: true })) {
    const caminho = `${pasta}/${e.name}`;
    if (e.isDirectory()) { if (e.name !== 'node_modules' && !e.name.startsWith('.')) yield* testes(caminho); }
    else if (/\.test\.(?:mjs|js|ts)$/.test(e.name)) yield caminho;
  }
}

describe('o tempo que os testes cobram', () => {
  it('nenhum teste fora da lista cobra tempo de cálculo pelo relógio de parede; use milissegundosDaLinha', () => {
    const achados = ['procedural', 'src', 'tools', 'modulos'].flatMap((p) => [...testes(p)])
      .filter((c) => !PELO_RELOGIO.includes(c) && cobraPeloRelogio(readFileSync(join(REPO, c), 'utf8')));
    expect(achados).toEqual([]);
  });

  it('reconhece as duas formas de cobrar, e deixa passar a data usada para outra coisa', () => {
    expect(cobraPeloRelogio('const t = Date.now();\nf();\nexpect(Date.now() - t).toBeLessThan(2000);')).toBe(true);
    expect(cobraPeloRelogio('const t = performance.now();\nconst ms = performance.now() - t;\nexpect(ms).toBeLessThan(9);')).toBe(true);
    expect(cobraPeloRelogio('const velho = Date.now() - 100;\nexpect(tamanho).toBeLessThan(9);')).toBe(false);
  });

  it('a espera não entra na conta, e o trabalho entra', () => {
    const a = milissegundosDaLinha();
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 300);
    const espera = milissegundosDaLinha() - a;
    expect(espera).toBeLessThan(100);
    const b = milissegundosDaLinha(); let s = 0;
    for (let i = 0; i < 3e7; i++) s += Math.sqrt(i);
    expect(s).toBeGreaterThan(0);
    expect(milissegundosDaLinha() - b).toBeGreaterThan(5);
  });
});
