/* conferir-plano-da-receita.test.mjs — a medida do PLANO contra a TABELA, com a meia largura plantada da peca-c03. */
import { describe, expect, it } from 'vitest';
import receita, { TABELA } from '../fixtures/acervo/peca-c03/receita.js';
import { conferirPlanoDaReceita, motivoDoPlanoDaReceita } from './conferir-plano-da-receita.mjs';
import { normalizarPlanoDeModelagem } from '../../src/autoria/plano-de-modelagem.js';

const LARGURA = [{ nome: 'largura da cabeça', milimetros: 160, tabela: 'cabeca.meiaLargura', fator: 2 }];
const tabelaCom = (meiaLargura) => ({ ...TABELA, cabeca: { ...TABELA.cabeca, meiaLargura } });

describe('conferir o PLANO da receita contra a TABELA', () => {
  it('a meia largura plantada em 50 reprova contra os 160 mm do PLANO, com recebido, esperado e conserto', () => {
    const plano = { ...receita.PLANO, medidas: LARGURA };
    const achados = conferirPlanoDaReceita(plano, tabelaCom(50));
    expect(achados).toHaveLength(1);
    expect(achados[0]).toMatchObject({ nome: 'largura da cabeça', recebido: 100, esperado: 160 });
    expect(motivoDoPlanoDaReceita(plano, tabelaCom(50), { peca: 'x' })).toMatch(/MEDIDA\(S\) DO PLANO FORA DA TABELA[\s\S]*Conserte[\s\S]*guarda:acervo -- x/);
  });
  it('com 80, e dentro de 0,5 mm, passa; fora de 0,5 mm reprova', () => {
    const plano = { ...receita.PLANO, medidas: LARGURA };
    expect(conferirPlanoDaReceita(plano, tabelaCom(80))).toEqual([]);
    expect(conferirPlanoDaReceita(plano, tabelaCom(80.25))).toEqual([]);
    expect(conferirPlanoDaReceita(plano, tabelaCom(80.3))).toHaveLength(1);
  });
  it('a receita sem medidas não é conferida, mesmo com a TABELA errada', () => {
    expect(conferirPlanoDaReceita(receita.PLANO, tabelaCom(50))).toEqual([]);
  });
  it('o caminho que não existe na TABELA reprova', () => {
    const achados = conferirPlanoDaReceita({ ...receita.PLANO, medidas: [{ ...LARGURA[0], tabela: 'cabeca.largura' }] }, TABELA);
    expect(achados[0].mensagem).toMatch(/não é número na TABELA/);
  });
  it('o normalizador recusa medida malformada e aceita o plano normalizado', () => {
    expect(() => normalizarPlanoDeModelagem({ ...receita.PLANO, medidas: [{ ...LARGURA[0], fator: 0 }] })).toThrow(/fator/);
    expect(() => normalizarPlanoDeModelagem({ ...receita.PLANO, medidas: [{ ...LARGURA[0], tabela: '../x' }] })).toThrow(/tabela/);
    expect(() => normalizarPlanoDeModelagem({ ...receita.PLANO, medidas: [{ ...LARGURA[0], extra: 1 }] })).toThrow(/não é permitido/);
    expect(() => normalizarPlanoDeModelagem({ ...receita.PLANO, medidas: [...LARGURA, ...LARGURA] })).toThrow(/repetir/);
    const normal = normalizarPlanoDeModelagem({ ...receita.PLANO, medidas: LARGURA });
    expect(conferirPlanoDaReceita(normal, tabelaCom(50))).toHaveLength(1);
  });
});
