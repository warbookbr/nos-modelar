/* risco.test.mjs — a separação por risco da bateria local, nos dois sentidos: o envio que toca o núcleo ou o formato salvo roda a
   bateria inteira, e o que não toca roda só as conferências rápidas. */
import { describe, expect, it } from 'vitest';
import { CONFERENCIAS_RAPIDAS, classificarRisco, relatarRisco, separarPorRisco } from './risco.mjs';
import { GATES, PESADOS_PARA_O_CI } from '../gates.mjs';

/* montados por partes para o gate de links não tomar os caminhos de ensaio por citação */
const DOC = ['docs', 'x.md'].join('/');
const ALVO = ['procedural/pecas/trator', 'alvo.md'].join('/');

describe('separação por risco', () => {
  it('o envio que toca o núcleo ou o formato salvo roda a bateria inteira e diz com quais arquivos', () => {
    const alterados = [DOC, 'procedural/nucleo/friso.js', 'procedural/pecas/trator/receita.js', 'procedural/pecas/aviao/montagem.json',
      'modulos/ficha-do-objeto/esquemas/ficha.schema.json', 'docs/modelar/gerado/schemas-operacoes.json'];
    const risco = classificarRisco(alterados);
    expect(risco.toca).toBe(true);
    expect(risco.arquivos.map((a) => a.tipo)).toEqual(['núcleo', 'receita', 'montagem', 'schema de pacote', 'contrato gerado']);
    expect(separarPorRisco(GATES, risco)).toEqual({ bateria: GATES, paraOCi: [] });
    expect(relatarRisco(risco)).toContain('procedural/nucleo/friso.js (núcleo)');
  });

  it('o envio de documento, ferramenta auxiliar ou peça sem receita roda só as conferências rápidas e deixa o resto ao CI', () => {
    const risco = classificarRisco([DOC, 'tools/gates.mjs', ALVO, 'procedural/pecas/trator/rodada-01.json']);
    expect(risco.toca).toBe(false);
    const { bateria, paraOCi } = separarPorRisco(GATES, risco);
    expect(bateria.every((g) => CONFERENCIAS_RAPIDAS.includes(g))).toBe(true);
    expect(bateria).toContain('territorio:check');
    for (const pesado of [...PESADOS_PARA_O_CI, 'test:rapidos', 'build']) expect(paraOCi).toContain(pesado);
    expect(relatarRisco(risco)).toMatch(/não toca o núcleo nem o formato salvo.*fica para o CI/);
  });

  it('sem saber o que mudou, conta como tocando', () => {
    const risco = classificarRisco(null);
    expect(risco.toca).toBe(true);
    expect(separarPorRisco(GATES, risco).bateria).toEqual(GATES);
  });

  it('toda conferência rápida é um gate da bateria', () => {
    for (const g of CONFERENCIAS_RAPIDAS) expect(GATES).toContain(g);
  });
});
