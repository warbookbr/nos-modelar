/* conformar-na-chapa-estruturas.test.mjs — as estruturas da chapa (o raio, a grade e as faces de cada vértice) feitas uma vez por conteúdo
 * (plano da reconstrução rápida, a geração dos passos por dependência): a segunda chamada na mesma chapa, ou noutra de mesmo conteúdo,
 * as reaproveita e dá o mesmo resultado da conta do zero; a chapa alterada depois de usada as faz de novo. */
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { conformarNaChapa, definirTetoDasEstruturas, ESTATISTICAS_DAS_ESTRUTURAS, esquecerEstruturasDaChapa } from './conformar-na-chapa.js';
import { nucleo } from './entrada.js';

function chapa(flecha = 40) {
  const vertices = []; const faces = [];
  for (let iy = 0; iy <= 4; iy += 1) for (let ix = 0; ix <= 8; ix += 1) { const x = -160 + 40 * ix; const u = x / 160; vertices.push([x, -90 + 45 * iy, flecha * (1 - u * u)]); }
  for (let iy = 0; iy < 4; iy += 1) for (let ix = 0; ix < 8; ix += 1) { const a = iy * 9 + ix; faces.push([a, a + 1, a + 10, a + 9]); }
  return nucleo([['subdivisao', { origemId: 1, vertices, faces, niveis: 2 }]], {}, {}, {}, null, []);
}
const conformar = (st, trilho) => conformarNaChapa({ malha: { st }, vista: 'z', trilho, secao: { largura: 8, altura: 4 }, origemId: 10 });
const doZero = (st, trilho) => { esquecerEstruturasDaChapa(); return conformar(st, trilho); };
const texto = (passos) => JSON.stringify(passos);

describe('as estruturas da chapa por conteúdo', () => {
  it('defeito plantado: a mesma chapa e outra de mesmo conteúdo reaproveitam; a chapa alterada depois de usada faz de novo, com o resultado da conta do zero', () => {
    const st = chapa();
    const t1 = [[-100, -30], [100, -30]]; const t2 = [[-80, 40], [90, 20]];
    const esperado1 = texto(doZero(st, t1)); const esperado2 = texto(doZero(st, t2));
    esquecerEstruturasDaChapa();
    const antes = { ...ESTATISTICAS_DAS_ESTRUTURAS };
    expect(texto(conformar(st, t1))).toBe(esperado1);
    expect(texto(conformar(st, t2))).toBe(esperado2);
    /* a mesma chapa executada de novo é outro objeto, com o mesmo conteúdo */
    const outra = chapa();
    expect(texto(conformar(outra, t1))).toBe(esperado1);
    /* as mesmas faces com outros ids não são a mesma chapa: o raio devolve a face pelo id */
    const renumerada = { V: outra.V, F: new Map([...outra.F].map(([id, f]) => [id + 100000, { ...f, id: id + 100000 }])) };
    expect(texto(conformar(renumerada, t1))).toBe(texto(doZero(renumerada, t1)));
    esquecerEstruturasDaChapa(); conformar(st, t1);
    expect(ESTATISTICAS_DAS_ESTRUTURAS.feitas - antes.feitas).toBe(4);
    expect(ESTATISTICAS_DAS_ESTRUTURAS.reaproveitadas - antes.reaproveitadas).toBe(2);
    /* a chapa usada sobe 7 mm no lugar (os mesmos pontos, alterados): a estrutura guardada não serve */
    for (const q of outra.V.values()) q[2] += 7;
    const alterado = texto(conformar(outra, t1));
    expect(alterado).not.toBe(esperado1);
    expect(alterado).toBe(texto(doZero(outra, t1)));
  });
  it('defeito plantado: a chapa alterada depois do uso não muda a estrutura que outra chapa, de conteúdo igual ao de antes, reaproveita', () => {
    const t1 = [[-100, -30], [100, -30]];
    esquecerEstruturasDaChapa();
    const a = chapa();
    conformar(a, t1);
    for (const q of a.V.values()) q[2] += 7;
    const b = chapa();
    const reaproveitado = texto(conformar(b, t1));
    expect(reaproveitado).toBe(texto(doZero(b, t1)));
  });

  it('defeito plantado: depois da geração, o coletor solta as estruturas, e o heap volta ao de antes', () => {
    /* num processo filho, com o coletor à mão: a geração é um trabalho síncrono, e o que ela guardou sai no coletor seguinte */
    const modulo = new URL('./conformar-na-chapa.js', import.meta.url).href;
    const entrada = new URL('./entrada.js', import.meta.url).href;
    const programa = `
      const { conformarNaChapa, bytesDasEstruturasGuardadas } = await import(${JSON.stringify(modulo)});
      const { nucleo } = await import(${JSON.stringify(entrada)});
      const vertices = []; const faces = [];
      for (let iy = 0; iy <= 20; iy += 1) for (let ix = 0; ix <= 40; ix += 1) { const x = -200 + 10 * ix; vertices.push([x, -100 + 10 * iy, 40 * (1 - (x / 200) ** 2)]); }
      for (let iy = 0; iy < 20; iy += 1) for (let ix = 0; ix < 40; ix += 1) { const a = iy * 41 + ix; faces.push([a, a + 1, a + 42, a + 41]); }
      const st = nucleo([['subdivisao', { origemId: 1, vertices, faces, niveis: 3 }]], {}, {}, {}, null, []);
      const pausa = () => new Promise((ok) => setTimeout(ok, 0));
      await pausa(); globalThis.gc(); await pausa(); globalThis.gc();
      const antes = process.memoryUsage().heapUsed;
      let guardado = 0;
      (() => {
        for (const y of [-30, 0, 30]) conformarNaChapa({ malha: { st }, vista: 'z', trilho: [[-150, y], [150, y]], secao: { largura: 8, altura: 4 }, origemId: 10 });
        guardado = bytesDasEstruturasGuardadas();
      })();
      await pausa(); globalThis.gc(); await pausa(); globalThis.gc();
      console.log(JSON.stringify({ guardado, depois: bytesDasEstruturasGuardadas(), retidoMB: (process.memoryUsage().heapUsed - antes) / 1e6 }));
    `;
    const saida = JSON.parse(execFileSync(process.execPath, ['--expose-gc', '--input-type=module', '-e', programa], { encoding: 'utf8', cwd: fileURLToPath(new URL('.', import.meta.url)) }).trim().split('\n').pop());
    expect(saida.guardado).toBeGreaterThan(20e6);
    expect(saida.depois).toBe(0);
    expect(saida.retidoMB).toBeLessThan(saida.guardado / 1e6 / 4);
  }, 60_000);
  it('defeito plantado: a estrutura maior que o teto em bytes não é guardada', () => {
    const t1 = [[-100, -30], [100, -30]];
    esquecerEstruturasDaChapa();
    const anterior = definirTetoDasEstruturas(1000);
    try {
      const st = chapa();
      const antes = { ...ESTATISTICAS_DAS_ESTRUTURAS };
      const primeiro = texto(conformar(st, t1));
      expect(texto(conformar(st, t1))).toBe(primeiro);
      expect(ESTATISTICAS_DAS_ESTRUTURAS.reaproveitadas - antes.reaproveitadas).toBe(0);
      expect(ESTATISTICAS_DAS_ESTRUTURAS.feitas - antes.feitas).toBe(2);
    } finally {
      definirTetoDasEstruturas(anterior);
    }
  });
});
