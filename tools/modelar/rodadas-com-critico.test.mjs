/* rodadas-com-critico.test.mjs — o aceite humano grava quem, quando, a última
   nota, os defeitos abertos e as pendências, fecha a série, recusa aceite sem
   autor ou sem rodada e vai junto para o arquivo na nova série.
 * ---
 * defeito: série fechada por aceite ou por veredito que não diz quem o deu, e aceite que se perde na nova série
 * escopo: [tools/modelar/rodadas-com-critico.mjs, modulos/contorno-da-imagem/src/rodadas.js]
 * camada: rapido
 * teto: 6
 * origem: teste cego do cérebro por etapa e técnica, 2026-12-22
 * prova: tools/modelar/rodadas-com-critico.test.mjs, caso "o registro sem `por` é recusado e nada se grava; com ele, o fechamento diz quem; a rodada antiga sem `por` continua fechando"
 * --- */
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { acaoDaPasta, aceitar, lerAceite, novaSerie, registrarRodada } from './rodadas-com-critico.mjs';

let pasta;
const nova = () => { pasta = join(mkdtempSync(join(tmpdir(), 'rodadas-')), 'x.rodadas'); return pasta; };
afterEach(() => { if (pasta) rmSync(join(pasta, '..'), { recursive: true, force: true }); });
const defeito = [{ parte: 'antebraco', problema: 'borda serrilhada' }];
const registrar = (p, nota) => registrarRodada(p, { campo: 'regioes', julgado: {}, por: 'critico-visual, 2026-12-22' }, { nota, defeitos: nota < 9 ? defeito : [] });

describe('quem julgou', () => {
  it('o registro sem `por` é recusado e nada se grava; com ele, o fechamento diz quem; a rodada antiga sem `por` continua fechando', () => {
    const p = nova();
    expect(() => registrarRodada(p, { campo: 'regioes', julgado: {} }, { nota: 9, defeitos: [] })).toThrow(/não diz quem o deu; esperado --por/);
    expect(() => registrarRodada(p, { campo: 'regioes', julgado: {}, por: ' ' }, { nota: 9, defeitos: [] })).toThrow(/--por/);
    expect(existsSync(p)).toBe(false);
    const { arquivo } = registrarRodada(p, { campo: 'regioes', julgado: {} }, { nota: 9, defeitos: [], por: 'veredito simulado' });
    expect(JSON.parse(readFileSync(arquivo, 'utf8')).por).toBe('veredito simulado');
    expect(acaoDaPasta(p)).toMatchObject({ acao: 'fechou', motivo: 'nota 9 na rodada 1, por veredito simulado.', por: 'veredito simulado' });
    writeFileSync(arquivo, JSON.stringify({ numero: 1, regioes: {}, veredito: { nota: 9, defeitos: [] } }));
    expect(acaoDaPasta(p)).toMatchObject({ acao: 'fechou', motivo: 'nota 9 na rodada 1.', por: null });
  });
});

describe('aceite humano', () => {
  it('recusa sem --por e sem rodada registrada', () => {
    const p = nova();
    expect(() => aceitar(p, { por: 'pessoa' })).toThrow(/ao menos uma rodada/);
    registrar(p, 7);
    expect(() => aceitar(p, { por: '  ' })).toThrow(/--por/);
    expect(lerAceite(p)).toBeNull();
  });

  it('grava o aceite e fecha a série com defeito aberto', () => {
    const p = nova();
    registrar(p, 7);
    expect(acaoDaPasta(p).acao).toBe('desenhar');
    const { aceite, proxima } = aceitar(p, { por: 'pessoa, 2026-09-26: aceita', pendencias: 'borda', quando: '2026-09-26' });
    expect(aceite).toEqual({ por: 'pessoa, 2026-09-26: aceita', quando: '2026-09-26', rodada: 1, nota: 7, defeitos: defeito, pendencias: 'borda' });
    expect(proxima).toMatchObject({ acao: 'fechou', aceite: true });
    expect(acaoDaPasta(p).motivo).toMatch(/aceite humano/);
    expect(() => registrar(p, 8)).toThrow(/não cabe rodada nova/);
    expect(() => aceitar(p, { por: 'outra' })).toThrow(/já tem aceite/);
  });

  it('vale sobre série já fechada e vai junto na nova série', () => {
    const p = nova();
    registrar(p, 9);
    aceitar(p, { por: 'pessoa', pendencias: 'punho', quando: 'q' });
    expect(lerAceite(p)).toMatchObject({ nota: 9, defeitos: [], pendencias: 'punho' });
    const destino = novaSerie(p, 'pessoa');
    expect(JSON.parse(readFileSync(join(destino, 'aceite.json'), 'utf8')).pendencias).toBe('punho');
    expect(existsSync(join(p, 'aceite.json'))).toBe(false);
    expect(acaoDaPasta(p).acao).toBe('desenhar');
  });
});
