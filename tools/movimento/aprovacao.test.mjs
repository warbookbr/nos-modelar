/* aprovacao.test.mjs — os clipes de hoje são os que a pessoa aprovou, e a conferência acusa o que mudou, sobrou ou sumiu.
 * ---
 * defeito: clipe ou esqueleto mudado depois de a pessoa aprovar, clipe novo sem aprovação, aprovação de clipe que não existe, exceção de medida que sobrou
 * escopo: [tools/movimento/, procedural/movimentos/, modulos/movimento/]
 * camada: rapido
 * teto: 12
 * origem: revisão da fatia 2 do plano de corpo com ossos e movimento, 2026-12-26
 * prova: tools/movimento/aprovacao.test.mjs, caso "acusa pelo nome o clipe diferente, o a mais, o a menos e o esqueleto mudado"
 * --- */
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { EXCECOES } from '../../procedural/movimentos/index.js';
import { aprovar, clipesDoCommit, conferir, lerAprovacao, maiorDeslocamento } from './aprovacao.mjs';
import { escolher, medir, resolver } from './biblioteca.mjs';

const REPO = process.cwd();
const todas = resolver(escolher()), aprovacao = lerAprovacao(REPO);
const rodar = (...a) => spawnSync(process.execPath, ['tools/movimento/movimento.mjs', ...a], { cwd: REPO, encoding: 'utf8' });

describe('aprovação dos movimentos', () => {
  it('os clipes e os esqueletos de hoje são os aprovados', () => {
    expect(conferir(todas, aprovacao)).toEqual([]);
  });

  it('acusa pelo nome o clipe diferente, o a mais, o a menos e o esqueleto mudado', () => {
    const outro = structuredClone(aprovacao);
    outro.clipes['trote-a'].sha256 = '0'.repeat(64);
    delete outro.clipes['golpe-b'];
    outro.clipes.dança = outro.clipes.parado;
    expect(conferir(todas, outro).map((f) => f.split(':')[0]).sort()).toEqual(['dança', 'golpe-b', 'trote-a']);
    const comprido = todas.map((r) => (r.clipe.id === 'parado' ? { ...r, esqueleto: { ...r.esqueleto, ossos: r.esqueleto.ossos.map((o) => (o.nome === 'mao.E' ? { ...o, pivo: [0.7, 0.9, 0] } : o)) } } : r));
    expect(conferir(comprido, aprovacao)).toEqual([expect.stringContaining('parado: o esqueleto')]);
  });

  it('aprovar regrava só o nome pedido e recusa sem o dia da pessoa', () => {
    const golpe = todas.filter((r) => r.clipe.id === 'golpe-a').map((r) => ({ ...r, sha256: 'f'.repeat(64) }));
    const nova = aprovar(aprovacao, golpe, '2027-01-02');
    expect(nova.clipes['golpe-a']).toMatchObject({ sha256: 'f'.repeat(64), pessoa: '2027-01-02' });
    expect({ ...nova.clipes, 'golpe-a': null }).toEqual({ ...aprovacao.clipes, 'golpe-a': null });
    for (const dia of [undefined, true, 'hoje', '2027-02-30']) expect(() => aprovar(aprovacao, golpe, dia)).toThrow('--pessoa');
  });

  it('toda exceção é de um clipe que existe e ainda é usada', () => {
    const porClipe = new Map(todas.map((r) => [r.clipe.id, r]));
    for (const [id, l] of Object.entries(EXCECOES)) {
      const { acimaDoLimite } = medir(porClipe.get(id)).medidas.limiteDeJunta;
      expect(l.map((x) => x.osso).sort(), id).toEqual(acimaDoLimite.map((j) => j.osso).sort());
      for (const x of l) expect(x.motivo.length).toBeGreaterThan(20);
    }
  });

  it('o deslocamento vem com o osso e o instante, inclusive o de um giro que não move o pivô', () => {
    const r = todas.find((x) => x.clipe.id === 'parado');
    expect(maiorDeslocamento(r, r).mm).toBe(0);
    const clipe = structuredClone(r.clipe), k = clipe.canais.find((c) => c.osso === 'quadril' && c.caminho === 'translacao');
    k.valores = k.valores.map((v) => [v[0] + 0.03, v[1], v[2]]);
    expect(maiorDeslocamento(r, { ...r, clipe }).mm).toBeCloseTo(30, 6);
    const vira = structuredClone(r.clipe), q = vira.canais.find((c) => c.osso === 'cabeca' && c.caminho === 'rotacao');
    q.valores = q.valores.map(() => [0, 1, 0, 0]);
    const volumes = { cabeca: [{ ate: [0, 1.7, 0.1], raio: 0.1 }] };
    expect(maiorDeslocamento(r, { ...r, clipe: vira }, volumes)).toMatchObject({ osso: 'cabeca', instante: expect.any(Number) });
  });

  it('resolve o clipe com o código de um commit', () => {
    const { clipes } = clipesDoCommit(REPO, 'HEAD', ['parado']);
    expect(Object.keys(clipes)).toEqual(['parado']);
    expect(maiorDeslocamento(clipes.parado, clipes.parado).mm).toBe(0);
    expect(clipes.parado.sha256).toMatch(/^[0-9a-f]{64}$/);
  });

  it('o commit que não existe é recusado com o motivo', () => {
    expect(() => clipesDoCommit(REPO, 'nao-existe', ['parado'])).toThrow('não existe');
  });

  it('pela linha de comando: confere, e recusa comparar e aprovar mal pedidos', () => {
    const certo = rodar('conferir');
    expect(certo.stderr + certo.stdout).toContain('17 clipes iguais');
    expect(certo.status).toBe(0);
    for (const [a, dito] of [[['comparar', 'golpe-a'], '--com'], [['aprovar', 'golpe-a'], '--pessoa'], [['aprovar'], 'um nome só'], [['medir', '--com=HEAD'], 'só vale em comparar']]) {
      const r = rodar(...a);
      expect(r.status).toBe(1);
      expect(r.stderr).toContain(dito);
    }
  });
});
