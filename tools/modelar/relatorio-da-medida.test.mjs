/* O relatório da medida reprovada guarda a causa: os avisos saem antes do corte, falha por falha.
 * ---
 * defeito: relatório cortado que só traz avisos e perde a parte prometida e não entregue, ou aviso do fim de uma falha que leva a falha seguinte
 * escopo: [tools/modelar/relatorio-da-medida.mjs, tools/modelar/rodada-de-modelagem.mjs]
 * camada: rapido
 * teto: 6
 * origem: reflexão do caminho com imagem do plano cérebro por etapa e técnica, 2026-12-21
 * prova: tools/modelar/relatorio-da-medida.test.mjs, caso "a rodada guarda a parte prometida e não entregue mesmo com avisos além do teto"
 * --- */
import { describe, expect, it } from 'vitest';
import { LIMITE_DO_RELATORIO, relatorioDasFalhas, semAvisos } from './relatorio-da-medida.mjs';
import { medirReceita } from './rodada-de-modelagem.mjs';

const AVISO = `\nAVISO: 40 régua(s) de malha com achado\n${Array.from({ length: 40 }, (_, i) => `  parte p${i}: 126 triângulo(s) fino(s) na borda do furo de prova`).join('\n')}\n`;
const FALTA = '\n1 PARTE(S) PROMETIDA(S) E NÃO ENTREGUE(S)\n  O plano de modelagem declara: tampa.\n';

describe('o relatório da medida', () => {
  it('a rodada guarda a parte prometida e não entregue mesmo com avisos além do teto', async () => {
    expect(AVISO.length).toBeGreaterThan(LIMITE_DO_RELATORIO);
    const m = await medirReceita('tools/fixtures/refina-forma-global/ok/receita.js', {
      conferirAcervoDaPeca: async () => ({ reprovadas: [{ peca: 'prova', motivo: AVISO + FALTA }], esperando: [], avisos: [] }),
    });
    expect(m.passou).toBe(false);
    expect(m.relatorio).toContain('O plano de modelagem declara: tampa.');
    expect(m.relatorio).not.toContain('triângulo');
  });

  it('o aviso no fim de uma falha não leva a falha seguinte, e o texto longo sem aviso ainda é cortado', () => {
    const texto = relatorioDasFalhas([`guarda:acervo reprovou 'x':\n${FALTA}${AVISO}`, "guarda:referencial reprovou 'x':\n  a origem não confere"]);
    expect(texto).toContain('declara: tampa');
    expect(texto).toContain('a origem não confere');
    expect(texto).not.toContain('triângulo');
    expect(relatorioDasFalhas(['a'.repeat(5000)])).toHaveLength(LIMITE_DO_RELATORIO);
    expect(semAvisos('AVISO: um')).toBe('AVISO: um');
  });
});
