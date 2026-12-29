/* anatomia.test.js — a conferência de anatomia num corpo que não é de gente: a conta vem da tabela, e não do nome do osso.
 * ---
 * defeito: tabela com osso, teto ou tipo que não existe aceita em silêncio, teto passado sem acusação, corpo vivo que só avisa, teto fraco que recusa, nome de osso dentro da conta
 * escopo: [modulos/movimento/]
 * camada: rapido
 * teto: 12
 * origem: plano de movimento de pessoa viva, fatia 1, 2026-12-29
 * prova: modulos/movimento/tests/anatomia.test.js, caso "recusa em corpo vivo, avisa fora dele, e o teto fraco só avisa"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { conferirAnatomia, resolverMovimento } from '../src/index.js';
import { ANDAR, CORPO } from './corpo-de-prova.js';

const clipe = resolverMovimento(CORPO, ANDAR).clipe;
const tabela = (graus, fraco = false) => ({
  formato: 'modelar.anatomia@1', folga: 2, tetos: { dobra: { graus, fonte: 'prova', fraco }, passa: { graus: 90, fonte: 'prova' } },
  medidas: [{ tipo: 'dobrar', lado: 'E', de: 'coxa.E', meio: 'canela.E', ate: 'pe.E', para: [0, 0, -1], tetos: { dobra: 'dobra', passa: 'passa' } }],
});

describe('anatomia', () => {
  it('recusa em corpo vivo, avisa fora dele, e o teto fraco só avisa', () => {
    const maior = conferirAnatomia(CORPO, tabela(150), clipe).juntas.find((j) => j.junta === 'dobra');
    expect(maior.angulo).toBeGreaterThan(30);
    expect(conferirAnatomia(CORPO, tabela(maior.angulo), clipe)).toMatchObject({ recusas: [], avisos: [] });
    const justo = maior.angulo - 2.1, viva = conferirAnatomia(CORPO, tabela(justo), clipe);
    expect(viva.avisos).toEqual([]);
    expect(viva.recusas).toEqual([expect.stringMatching(/^dobra E: \d+ em \d\.\d\d s, teto \d+ \(prova\), passa 2$/)]);
    expect(conferirAnatomia(CORPO, tabela(justo), clipe, { viva: false })).toMatchObject({ recusas: [], avisos: viva.recusas });
    expect(conferirAnatomia(CORPO, tabela(justo, true), clipe)).toMatchObject({ recusas: [], avisos: [`${viva.recusas[0]}; teto fraco`] });
  });

  it('recusa a tabela que cita o que não existe', () => {
    const com = (mudar) => { const t = tabela(150); mudar(t); return () => conferirAnatomia(CORPO, t, clipe); };
    expect(com((t) => { t.medidas[0].meio = 'canela.X'; })).toThrow('não tem o osso "canela.X"');
    expect(com((t) => { t.medidas[0].tetos.dobra = 'outro'; })).toThrow('teto "outro"');
    expect(com((t) => { t.medidas[0].tipo = 'medir'; })).toThrow('tipo de medida "medir"');
    expect(com((t) => { t.formato = 'x'; })).toThrow('formato');
  });

  it('a conta não traz nome de osso', () => {
    const fonte = readFileSync(new URL('../src/anatomia.js', import.meta.url), 'utf8');
    expect(fonte).not.toMatch(/['"`](quadril|lombar|torax|pescoco|cabeca|ombro|braco|antebraco|mao|coxa|canela|pe|bacia|tronco)\b|\.[ED]\b/);
  });
});
