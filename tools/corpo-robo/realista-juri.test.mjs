/* A rodada do júri cego só vale com todas as figuras: a que falta, a vazia e a que sobrou de outra rodada são recusadas.
 * ---
 * defeito: figura do júri ausente, vazia ou de rodada anterior aceita como se valesse
 * escopo: [tools/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: o júri do robô humanoide, em que dois críticos receberam nomes no lugar das figuras e não julgaram nada
 * prova: tools/corpo-robo/realista-juri.test.mjs, os três defeitos plantados numa pasta temporária
 * --- */
import { mkdirSync, mkdtempSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { conferirFiguras, figurasDoJuri } from './realista-juri.mjs';

describe('as figuras do júri cego', () => {
  it('são dezessete, e a que falta, a vazia e a antiga são recusadas', () => {
    const pasta = mkdtempSync(join(tmpdir(), 'juri-'));
    try {
      const nomes = figurasDoJuri(), por = (nome, bytes) => { mkdirSync(dirname(join(pasta, nome)), { recursive: true }); writeFileSync(join(pasta, nome), Buffer.alloc(bytes, 1)); };
      expect(nomes).toHaveLength(17);
      for (const nome of nomes) por(nome, 30000);
      expect(() => conferirFiguras(pasta)).not.toThrow();
      expect(() => conferirFiguras(pasta, { desde: Date.now() + 60000 })).toThrow('rodada anterior');
      por('ordem2/fig-03.png', 0);
      expect(() => conferirFiguras(pasta)).toThrow('ordem2/fig-03.png: vazia');
      unlinkSync(join(pasta, 'ordem2/fig-03.png'));
      expect(() => conferirFiguras(pasta)).toThrow('ordem2/fig-03.png: falta');
    } finally { rmSync(pasta, { recursive: true, force: true }); }
  });
});
