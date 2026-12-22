/* rodadas-com-critico.test.mjs — o aceite humano grava quem, quando, a última
   nota, os defeitos abertos e as pendências, fecha a série, recusa aceite sem
   autor ou sem rodada e vai junto para o arquivo na nova série.
 * ---
 * defeito: série fechada por aceite ou por veredito que não diz quem o deu, aceite que se perde na nova série, fechamento que vale para um desenho mudado, e nota sobre o que o comando reprovou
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
import { acaoDaPasta, aceitar, lerAceite, lerVeredito, novaSerie, registrarRodada } from './rodadas-com-critico.mjs';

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

describe('o desenho julgado', () => {
  const POR = 'critico-visual, 2026-12-22';
  const estado = (n, pendencia = null) => ({ impressao: { contornos: n }, pendencia });
  const com = (p, nota, e) => registrarRodada(p, { campo: 'regioes', julgado: {}, por: POR, estado: e }, { nota, defeitos: nota < 9 ? defeito : [] });

  it('o fechamento vale para o desenho julgado e reabre quando ele muda; o aceite velho fica guardado ao lado da nota nova', () => {
    const p = nova();
    com(p, 7, estado('a'));
    aceitar(p, { por: 'pessoa, 2026-12-22: serve', quando: 'q', estado: estado('a') });
    expect(acaoDaPasta(p, estado('a')).acao).toBe('fechou');
    expect(acaoDaPasta(p, estado('b'))).toMatchObject({ acao: 'desenhar', envelhecido: true, motivo: expect.stringContaining('é de antes da mudança') });
    expect(com(p, 9, estado('b')).proxima.acao).toBe('fechou');
    expect(existsSync(join(p, 'aceite-da-rodada-01.json'))).toBe(true);
    expect(acaoDaPasta(p, estado('b')).acao).toBe('fechou');
    /* a rodada de antes de a impressão existir continua valendo */
    const antiga = nova();
    registrar(antiga, 9);
    expect(acaoDaPasta(antiga, estado('b', 'mudou')).acao).toBe('fechou');
  });

  it('o que o comando reprovou não recebe nota nem aceite, e nada se grava', () => {
    const p = nova();
    expect(() => com(p, 9, estado('a', 'lateral.prancha.svg tem 2 colisão(ões)'))).toThrow(/não há o que julgar: lateral\.prancha\.svg tem 2 colisão/);
    expect(existsSync(p)).toBe(false);
    com(p, 7, estado('a'));
    expect(() => aceitar(p, { por: 'pessoa', estado: estado('a', 'mudou') })).toThrow(/não há o que julgar/);
  });

  it('o veredito se lê do JSON puro e da resposta inteira do crítico', async () => {
    const p = nova();
    const arquivo = join(p, '..', 'v.txt');
    for (const texto of ['{ "nota": 9, "defeitos": [] }', 'Etapa 1: sem achado.\n\n```json\n{ "nota": 9, "defeitos": [] }\n```\n']) {
      writeFileSync(arquivo, texto);
      expect(await lerVeredito(arquivo)).toEqual({ nota: 9, defeitos: [] });
    }
  });
});
