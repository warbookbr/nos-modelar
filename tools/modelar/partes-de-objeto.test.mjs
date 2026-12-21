/* partes-de-objeto.test.mjs — um objeto de várias partes é uma pasta com as
   partes dentro de `partes/`, e cada ferramenta acha a parte pelo nome curto
   `objeto/parte`. O teste monta um objeto de duas partes numa raiz temporária e
   prova o resolvedor, a pasta de rodadas e a lista do acervo. */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { resolverCaminhoReceita } from './resolver-caminho-receita.mjs';
import { lerRodadas, pastaDeRodadas } from './rodada-de-modelagem.mjs';
import { etapaQueEspera, motivoDaPlanejada, pecasDoAcervo, pecasPedidas } from './guardas/guarda-acervo.mjs';

let raiz;
let pecas;

beforeAll(() => {
  raiz = mkdtempSync(join(tmpdir(), 'objeto-com-partes-'));
  pecas = join(raiz, 'procedural/pecas');
  for (const parte of ['base', 'anel-cintura']) {
    mkdirSync(join(pecas, 'objeto-de-prova/partes', parte), { recursive: true });
    writeFileSync(join(pecas, 'objeto-de-prova/partes', parte, 'receita.js'), 'export default { PASSOS: [] };\n');
  }
  writeFileSync(join(pecas, 'objeto-de-prova/montagem.json'), '{}\n');
});

afterAll(() => rmSync(raiz, { recursive: true, force: true }));

describe('parte de objeto', () => {
  it('o resolvedor acha a parte pelo nome curto, sem partes/', () => {
    expect(resolverCaminhoReceita('objeto-de-prova/base', { raiz }))
      .toBe(join(pecas, 'objeto-de-prova/partes/base/receita.js'));
  });

  it('as rodadas da parte moram na pasta da parte', () => {
    expect(pastaDeRodadas('objeto-de-prova/anel-cintura', { raiz }))
      .toBe(join(pecas, 'objeto-de-prova/partes/anel-cintura/rodadas'));
  });

  it('o nome com segunda barra ou com .. continua recusado', () => {
    expect(() => pastaDeRodadas('objeto-de-prova/partes/base', { raiz })).toThrow(/não é nome de peça/);
    expect(() => lerRodadas('objeto-de-prova/..', { pasta: raiz })).toThrow(/não é nome de peça/);
    expect(() => lerRodadas('../base', { pasta: raiz })).toThrow(/não é nome de peça/);
  });

  it('o acervo lista a parte pelo mesmo nome curto', () => {
    expect(pecasDoAcervo(pecas)).toEqual(['objeto-de-prova/anel-cintura', 'objeto-de-prova/base']);
  });
});

describe('parte planejada que espera a etapa', () => {
  const montagem = (etapas) => JSON.stringify({
    instancias: [{ id: 'base', alvo: { tipo: 'peca', ref: 'objeto-de-prova/base' } }], etapas,
  });

  it('espera quando está numa etapa ainda não fixa', () => {
    writeFileSync(join(pecas, 'objeto-de-prova/montagem.json'), montagem(['base']));
    expect(etapaQueEspera('objeto-de-prova/base', { raiz: pecas, semPassos: true }))
      .toEqual({ montagem: 'objeto-de-prova/montagem.json', instancia: 'base' });
  });

  it('não espera quando a receita tem passos (etapa fixa só existe com geometria), nem quando nenhuma etapa a cita', () => {
    expect(etapaQueEspera('objeto-de-prova/base', { raiz: pecas })).toBe(null);
    writeFileSync(join(pecas, 'objeto-de-prova/montagem.json'), montagem([]));
    expect(etapaQueEspera('objeto-de-prova/base', { raiz: pecas, semPassos: true })).toBe(null);
    expect(etapaQueEspera('objeto-de-prova/anel-cintura', { raiz: pecas, semPassos: true })).toBe(null);
  });
});

describe('a peça avulsa planejada', () => {
  const avulsa = () => join(pecas, 'avulsa-de-prova');
  const PLANO = {
    objeto: 'caixa de prova com tampa solta', referencias: ['referencias/alvo.md'], escala: { medida: 'altura', milimetros: 100 },
    partes: ['caixa', 'tampa'].map((nome) => ({ nome, forma: 'caixa reta de prova com cantos vivos', tecnica: 'cubo no chão' })),
    criteriosDeReprovacao: ['a tampa não assenta na caixa'],
  };
  const contatos = [{ par: ['caixa', 'tampa'], motivo: 'a tampa assenta na borda da caixa' }];

  it('espera a modelagem até ter passo, e a que já teve rodada não espera', () => {
    mkdirSync(join(avulsa(), 'referencias'), { recursive: true });
    writeFileSync(join(avulsa(), 'receita.js'), 'export default { PASSOS: [] };\n');
    expect(etapaQueEspera('avulsa-de-prova', { raiz: pecas, semPassos: true })).toEqual({ montagem: null, instancia: null });
    expect(etapaQueEspera('avulsa-de-prova', { raiz: pecas })).toBe(null);
    mkdirSync(join(avulsa(), 'rodadas'));
    writeFileSync(join(avulsa(), 'rodadas/rodada-01.json'), '{}');
    expect(etapaQueEspera('avulsa-de-prova', { raiz: pecas, semPassos: true })).toBe(null);
    rmSync(join(avulsa(), 'rodadas'), { recursive: true });
  });

  it('confere o PLANO, as referências e os nomes dos pares sem geometria', () => {
    const motivo = (receita) => motivoDaPlanejada('avulsa-de-prova', receita, { raiz });
    expect(motivo({ PLANO, contatos })).toContain('referência(s) declarada(s) e ausente(s): referencias/alvo.md');
    writeFileSync(join(avulsa(), 'referencias/alvo.md'), 'uma caixa com tampa\n');
    expect(motivo({ PLANO, contatos })).toBeNull();
    expect(motivo({ PLANO, contatos: [{ ...contatos[0], par: ['caixa', 'tanpa'] }] })).toContain("não tem parte 'tanpa'");
    expect(motivo({ PLANO, separados: [{ par: ['caixa', 'fundo'], folgaMinima: 0.001, motivo: 'o fundo corre solto na caixa' }] })).toContain("não tem parte 'fundo'");
    expect(motivo({ PLANO: { ...PLANO, partes: [] } })).toContain('PLANO INVÁLIDO');
    rmSync(avulsa(), { recursive: true });
  });

  it('o nome do objeto vale pelas peças dele, e o desconhecido segue como veio', () => {
    expect(pecasPedidas(['objeto', 'solta', 'nada'], ['objeto/a', 'objeto/b', 'objeto-outro/c', 'solta'])).toEqual(['objeto/a', 'objeto/b', 'solta', 'nada']);
  });
});

describe('chão só na primeira etapa', () => {
  it('a primeira etapa e a peça solta respondem pelo chão; a parte encaixada não', async () => {
    const { primeiraEtapaOuSolta } = await import('./guardas/guarda-referencial.mjs');
    writeFileSync(join(pecas, 'objeto-de-prova/montagem.json'), JSON.stringify({
      instancias: [
        { id: 'base', alvo: { tipo: 'peca', ref: 'objeto-de-prova/base' } },
        { id: 'anel', alvo: { tipo: 'peca', ref: 'objeto-de-prova/anel-cintura' } },
      ],
      etapas: ['base', 'anel'],
    }));
    expect(primeiraEtapaOuSolta('objeto-de-prova/base', { raiz: pecas })).toBe(true);
    expect(primeiraEtapaOuSolta('objeto-de-prova/anel-cintura', { raiz: pecas })).toBe(false);
    expect(primeiraEtapaOuSolta('peca-solta', { raiz: pecas })).toBe(true);
  });

  it('a variação guardada segue a etapa da parte de que é variação', async () => {
    const { conferirUmaPeca } = await import('./guardas/guarda-referencial.mjs');
    expect(await conferirUmaPeca('braco-robotico/ombro-tambor')).toBeNull();
  });
});
