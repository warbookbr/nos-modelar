/* Toda peça do acervo recebe um lugar do mapa do Cérebro, com número de regra. O teste não diz em que lugar cada uma está: a peça viva muda
   de lugar quando o trabalho anda, e as regras se provam em `lugar.test.mjs`, em peças montadas para elas.
 * ---
 * defeito: peça do acervo em que a ferramenta do lugar quebra ou responde um lugar que o mapa não tem
 * escopo: [tools/cerebro/, docs/modelar/cerebro/, procedural/pecas/]
 * camada: lento
 * teto: 60
 * origem: reflexão da ficha de alinhar, 2026-12-21: o teste preso a quatro peças vivas quebrava quando a pessoa gravava a decisão pedida
 * prova: tools/cerebro/acervo-no-mapa.test.mjs, caso "toda peça recebe um lugar do mapa com número de regra"
 * --- */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { lugarDaPeca, REGRAS, REPO } from './lugar.mjs';

describe('o acervo', () => {
  it('toda peça recebe um lugar do mapa com número de regra', async () => {
    const doMapa = [...readFileSync(join(REPO, 'docs/modelar/cerebro/README.md'), 'utf8').split('## As etapas')[1].split('## Os papéis')[0].matchAll(/^\| `([^`]+)` \|/gm)].map((m) => m[1]);
    for (const nome of readdirSync(join(REPO, 'procedural/pecas'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)) {
      const { lugar, regra } = await lugarDaPeca(nome);
      expect([...doMapa, 'situacao-irregular'], nome).toContain(lugar);
      expect(regra >= 1 && regra <= REGRAS.length, nome).toBe(true);
    }
  }, 60_000);
});
