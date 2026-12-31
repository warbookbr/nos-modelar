/* indice-das-verificacoes.test.mjs — o gate do índice das verificações reprova pelo defeito plantado (plano Cérebro 6, fatia 1).
 * ---
 * defeito: gate que aceita verificação nova sem um campo do cabeçalho ou com tempo guardado acima do teto, ou que reprova a árvore em dia
 * escopo: [tools/mapa/indice-das-verificacoes.mjs, tools/fixtures/indice-das-verificacoes]
 * camada: rapido
 * teto: 10
 * origem: brecha notada pela pessoa no contrato das verificações, 2026-12-15
 * prova: tools/mapa/indice-das-verificacoes.test.mjs
 * --- */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { CAMPOS, cabecalhoDaVerificacao, classificar, conferir, conferirPendentes, declaracaoGerada } from './indice-das-verificacoes.mjs';
import { milissegundosDaLinha } from '../fixtures/tempo-da-linha.mjs';

const FIX = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'fixtures', 'indice-das-verificacoes');
const ler = (c) => readFileSync(path.join(FIX, c), 'utf8');
const COMPLETA = 'completa.mjs';
const rodar = (verificacoes, extra = {}) => classificar({ verificacoes: verificacoes.map((caminho) => ({ caminho, tipo: 'teste' })), antigas: new Set(), ler, ...extra });

describe('indice-das-verificacoes', () => {
  it('lê os seis campos do bloco do comentário', () => {
    const c = cabecalhoDaVerificacao(ler(COMPLETA));
    expect(CAMPOS.filter((k) => !(k in c))).toEqual([]);
    expect(c.escopo).toEqual(['src/soma.mjs']);
  });

  it('a verificação completa e dentro do teto passa', () => {
    const r = rodar([COMPLETA], { historico: { [COMPLETA]: [1000, 1500, 1200] } });
    expect(r.falhas).toEqual([]);
    expect(r.contagem.completas).toBe(1);
  });

  it('defeito plantado: verificação nova sem `prova` reprova dizendo o campo', () => {
    const r = rodar(['sem-prova.mjs']);
    expect(r.falhas).toHaveLength(1);
    expect(r.falhas[0]).toMatch(/sem-prova\.mjs: verificação nova com cabeçalho sem prova$/);
  });

  it('defeito plantado: cada um dos seis campos que falta é nomeado', () => {
    const base = ler(COMPLETA);
    for (const campo of CAMPOS) {
      const texto = base.replace(new RegExp(`^ \\* ${campo}:.*\\n`, 'm'), '');
      const r = classificar({ verificacoes: [{ caminho: 'x.test.mjs', tipo: 'teste' }], antigas: new Set(), ler: () => texto });
      expect(r.falhas).toEqual([`x.test.mjs: verificação nova com cabeçalho sem ${campo}`]);
    }
  });

  it('defeito plantado: tempo guardado acima do teto reprova dizendo o tempo e o teto', () => {
    const r = rodar([COMPLETA], { historico: { [COMPLETA]: [3000, 4000, 5000] } });
    expect(r.falhas).toEqual([`${COMPLETA}: tempo guardado 4.0 s passa do teto declarado 2 s`]);
  });

  it('defeito plantado: teto que só cabe nesta máquina reprova antes do CI, com a folga dele', () => {
    const historico = { [COMPLETA]: [1500, 1500, 1500] };
    expect(rodar([COMPLETA], { historico }).falhas).toEqual([]);
    expect(rodar([COMPLETA], { historico, folga: 1.8 }).falhas).toEqual([`${COMPLETA}: tempo guardado 2.7 s (com a folga de 1.8 do CI) passa do teto declarado 2 s`]);
  });

  it('com menos de três execuções guardadas o tempo não reprova, e a terceira acima do teto reprova', () => {
    const falhas = (l) => rodar([COMPLETA], { historico: { [COMPLETA]: l } }).falhas;
    expect(falhas([24000])).toEqual([]); expect(falhas([24000, 1000])).toEqual([]); expect(falhas([24000, 1000, 1000])).toEqual([]);
    expect(falhas([24000, 24000, 24000])).toHaveLength(1); expect(rodar([COMPLETA], { pesos: { [COMPLETA]: 9 } }).falhas).toHaveLength(1);
  });

  it('o teste encurtado passa na primeira execução dentro do teto, e a volta acima dele reprova', () => {
    const falhas = (l) => rodar([COMPLETA], { historico: { [COMPLETA]: l } }).falhas;
    expect(falhas([24000, 24000, 1000])).toEqual([]);
    expect(falhas([24000, 24000, 1000, 3000])).toHaveLength(1);
  });

  it('o script de shell traz o cabeçalho nas linhas `#` do topo', () => {
    const c = cabecalhoDaVerificacao(ler('completa.sh'));
    expect(CAMPOS.filter((k) => !(k in c))).toEqual([]);
    expect(rodar(['completa.sh']).falhas).toEqual([]);
    const sem = ler('completa.sh').replace(/^# prova:.*\n/m, '');
    expect(classificar({ verificacoes: [{ caminho: 'x.sh', tipo: 'gate' }], antigas: new Set(), ler: () => sem }).falhas)
      .toEqual(['x.sh: verificação nova com cabeçalho sem prova']);
  });

  it('a verificação antiga sem cabeçalho fica pendente e não reprova', () => {
    const r = classificar({ verificacoes: [{ caminho: 'sem-prova.mjs', tipo: 'gate' }], antigas: new Set(['sem-prova.mjs']), ler });
    expect(r.falhas).toEqual([]);
    expect(r.contagem).toMatchObject({ pendentes: 1, gatesPendentes: 1 });
  });

  it('a verificação antiga sem cabeçalho ganha a declaração gerada, só do que é versionado', () => {
    const contexto = { lentos: new Set(['sem-prova.mjs']), segundos: { 'sem-prova.mjs': 30 }, origens: { 'sem-prova.mjs': 'abc1234 2026-01-02' } };
    const r = classificar({ verificacoes: [{ caminho: 'sem-prova.mjs', tipo: 'teste' }, { caminho: COMPLETA, tipo: 'teste' }], antigas: new Set(['sem-prova.mjs', COMPLETA]), ler,
      declarar: (c, t) => declaracaoGerada(c, t, contexto) });
    expect(r.linhas.find((l) => l.caminho === 'sem-prova.mjs').declaracao).toEqual({ gerada: true, camada: 'lento', segundos: 30, origem: 'abc1234 2026-01-02' });
    expect(r.linhas.find((l) => l.caminho === COMPLETA).declaracao).toBeUndefined();
    expect(declaracaoGerada('x.test.mjs', 'teste', { lentos: new Set(), segundos: {}, origens: {} })).toEqual({ gerada: true, camada: 'rapido' });
  });

  it('defeito plantado: a contagem de pendentes que sobe 1 reprova; a que fica ou cai passa', () => {
    expect(conferirPendentes(783, 782)).toEqual(['a contagem de pendentes subiu de 782 para 783; ela só pode cair (dê o cabeçalho completo à verificação)']);
    expect(conferirPendentes(782, 782)).toEqual([]);
    expect(conferirPendentes(700, 782)).toEqual([]);
    expect(conferirPendentes(783, null)).toEqual([]);
  });

  it('a árvore em dia passa, em menos de 3 s', () => {
    const t = milissegundosDaLinha();
    const r = conferir({ tempos: false });
    expect(milissegundosDaLinha() - t).toBeLessThan(3000);
    expect(r.falhas).toEqual([]);
    expect(r.contagem.gates).toBeGreaterThanOrEqual(46);
    expect(r.contagem.gatesPendentes).toBe(0);
    expect(r.linhas.filter((l) => !l.completo && !l.declaracao?.gerada)).toEqual([]);
    expect(r.linhas.find((l) => l.caminho === 'tools/mapa/indice-das-verificacoes.mjs').completo).toBe(true);
  });
});
