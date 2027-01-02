/* vivos.test.mjs — os movimentos de pessoa viva passam nas medidas e na anatomia, andam como gente e seguem sem aprovação.
 * ---
 * defeito: pessoa viva fora dos limites ou da anatomia, braço que vai junto com a perna do mesmo lado, tronco que gira com a bacia, corrida sem voo, andar sem apoio duplo, movimento novo dado como aprovado, pé que salta ao tocar ou sair do chão, passagem do andar à corrida com o pé escorregando, clipe recusado adotado por aprovar ou trocar
 * escopo: [tools/movimento/, procedural/movimentos/, modulos/movimento/]
 * camada: rapido
 * teto: 20
 * origem: plano de movimento de pessoa viva, fatia 3, 2026-12-29
 * prova: tools/movimento/vivos.test.mjs, caso "a mesma conta acusa o braço que vai junto com a perna"
 * --- */
import { describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { cinematicaDireta, lerClipe, pontoDoApoio, prepararEsqueleto, resolverMovimento } from '../../modulos/movimento/src/index.js';
import { prepararMarcha, quadroDaMarcha } from '../../modulos/movimento/src/marcha.js';
import { girar, menos, unitario } from '../../modulos/movimento/src/vetor.js';
import { HUMANOIDE } from '../../procedural/movimentos/esqueletos.js';
import { ANDAR_VIVO, CORRER_VIVO } from '../../procedural/movimentos/vivos.js';
import { aEsperar, conferir, gravarAprovacao, lerAprovacao } from './aprovacao.mjs';
import { conferirCorpo, escolher, lerAjustes, medir, medirVizinhas, resolver } from './biblioteca.mjs';
import { aprovarClipes } from './movimento.mjs';
import { ARQUIVO_DOS_AJUSTES, serializarAjustes, trocar } from './trocar.mjs';

const NOVOS = ['parado-vivo', 'andar-vivo', 'correr-vivo'];
const prep = prepararEsqueleto(HUMANOIDE), I = (n) => prep.indice.get(n);
const vivos = resolver(escolher(NOVOS));

/* 100 instantes do ciclo: quanto o braço e a coxa esquerdos vão à frente, o giro da bacia e do tórax e quantos pés estão no chão */
function ciclo(clipe) {
  const leitor = lerClipe(prep, clipe);
  return Array.from({ length: 100 }, (_, i) => {
    const t = (clipe.duracao * i) / 100, c = leitor.corpo(t), frente = (a, b) => unitario(menos(c.posicoes[I(b)], c.posicoes[I(a)]))[2];
    const giro = (n) => -girar(c.orientacoes[I(n)], [1, 0, 0])[2];
    return {
      braco: frente('braco.E', 'antebraco.E'), coxa: frente('coxa.E', 'canela.E'), bacia: giro('quadril'), torax: giro('torax'),
      pes: ['pe.E', 'pe.D'].filter((p) => clipe.contatos.some((k) => k.apoio === p && t >= k.de && t <= k.ate)).length,
    };
  });
}
function junto(l, a, b) {
  const meio = (k) => l.reduce((s, x) => s + x[k], 0) / l.length, ma = meio(a), mb = meio(b);
  const soma = (f) => l.reduce((s, x) => s + f(x), 0);
  return soma((x) => (x[a] - ma) * (x[b] - mb)) / Math.sqrt(soma((x) => (x[a] - ma) ** 2) * soma((x) => (x[b] - mb) ** 2));
}

describe('os movimentos de pessoa viva', () => {
  it('passam nas medidas de movimento e na anatomia em modo de pessoa viva, sem exceção', () => {
    for (const r of vivos) {
      expect(medir(r).recusas, r.clipe.id).toEqual([]);
      expect(medir(r).medidas.limiteDeJunta.valor, r.clipe.id).toBe(0);
      expect(conferirCorpo(r), r.clipe.id).toMatchObject({ viva: true, recusas: [], avisos: [] });
    }
  });

  it('o braço vai contra a perna do mesmo lado e o tórax contra a bacia; o andar tem apoio duplo e a corrida, voo', () => {
    for (const [id, apoio] of [['andar-vivo', { de: 1, ate: 2 }], ['correr-vivo', { de: 0, ate: 1 }]]) {
      const l = ciclo(vivos.find((r) => r.clipe.id === id).clipe), pes = l.map((x) => x.pes);
      expect(junto(l, 'braco', 'coxa'), id).toBeLessThan(-0.5);
      expect(junto(l, 'bacia', 'torax'), id).toBeLessThan(-0.8);
      expect([Math.min(...pes), Math.max(...pes)], id).toEqual([apoio.de, apoio.ate]);
    }
  });

  it('a mesma conta acusa o braço que vai junto com a perna', () => {
    for (const m of [ANDAR_VIVO, CORRER_VIVO]) {
      const g = m.giros, trocado = { ...m, giros: { ...g, 'braco.E': g['braco.D'], 'braco.D': g['braco.E'], 'ombro.E': g['ombro.D'], 'ombro.D': g['ombro.E'] } };
      expect(junto(ciclo(resolverMovimento(HUMANOIDE, trocado).clipe), 'braco', 'coxa'), m.id).toBeGreaterThan(0.5);
    }
  });

  it('nenhum está aprovado, e só o grupo que aguarda passa sem aprovação', () => {
    const aprovacao = lerAprovacao(process.cwd()), todas = resolver(escolher());
    expect(aEsperar(todas, aprovacao)).toEqual(NOVOS);
    for (const id of NOVOS) expect(aprovacao.clipes[id]).toBeUndefined();
    expect(conferir(todas, aprovacao)).toEqual([]);
    const sem = todas.map((r) => ({ ...r, grupo: { ...r.grupo, aguarda: false } }));
    expect(conferir(sem, aprovacao)).toEqual(NOVOS.map((id) => `${id}: existe e não foi aprovado`));
  });

  /* mm que o calcanhar e a ponta andam em 2 milionésimos de ciclo, no toque e na saída de cada pé: o pior de todos */
  function salto(m) {
    const k = prepararMarcha(prep, m);
    return Math.max(...Object.entries(m.apoios).flatMap(([n, a]) => [a.fase, a.fase + a.fracaoDeApoio].flatMap((f) => ['calcanhar', 'ponta'].map((ponto) => {
      const [antes, depois] = [-1e-6, 1e-6].map((d) => pontoDoApoio(prep, cinematicaDireta(prep, quadroDaMarcha(k, (f + d + 1) % 1).postura), n, ponto));
      return 1000 * Math.hypot(...menos(depois, antes));
    }))));
  }

  it('o pé não salta ao tocar nem ao sair do chão, e sem `chegaExata` salta', () => {
    for (const m of [ANDAR_VIVO, CORRER_VIVO]) {
      expect(salto(m), m.id).toBeLessThan(0.1);
      const sem = { ...m, apoios: Object.fromEntries(Object.entries(m.apoios).map(([n, a]) => [n, { ...a, chegaExata: false }])) };
      expect(salto(sem), m.id).toBeGreaterThan(1);
    }
  });

  it('a passagem do andar à corrida passa na medida de mistura, e a corrida que sai do chão a 60 graus, não', () => {
    const par = vivos.filter((r) => r.clipe.id !== 'parado-vivo');
    expect(medirVizinhas(par)).toMatchObject([{ ids: ['andar-vivo', 'correr-vivo'], situacao: 'passa' }]);
    const apoios = Object.fromEntries(Object.entries(CORRER_VIVO.apoios).map(([n, a]) => [n, { ...a, saida: 60 }]));
    const torta = { ...par[1], clipe: resolverMovimento(HUMANOIDE, { ...CORRER_VIVO, apoios }).clipe };
    expect(medirVizinhas([par[0], torta])).toMatchObject([{ situacao: 'recusa' }]);
  });

  it('o clipe que a anatomia recusa não entra por `aprovar` nem por `trocar`, e nada é escrito', () => {
    const planta = { formato: lerAjustes().formato, adotados: {}, candidatos: { 'parado-vivo': { bracos: { 'braco.E': { abre: 90 } } } } };
    const [ruim] = resolver(escolher(['parado-vivo']), { ajustes: planta, candidatos: true });
    expect(medir(ruim).recusas).toEqual([]);
    const pasta = mkdtempSync(join(tmpdir(), 'vivos-'));
    try {
      mkdirSync(join(pasta, 'procedural/movimentos'), { recursive: true });
      writeFileSync(join(pasta, ARQUIVO_DOS_AJUSTES), serializarAjustes(planta));
      gravarAprovacao(pasta, lerAprovacao(process.cwd()));
      const ler = () => [ARQUIVO_DOS_AJUSTES, 'procedural/movimentos/aprovacao.json'].map((a) => readFileSync(join(pasta, a), 'utf8')), antes = ler();
      expect(() => aprovarClipes(pasta, [ruim], '2027-01-02')).toThrow('clavícula E');
      expect(() => trocar(pasta, ['parado-vivo'], '2027-01-02')).toThrow('clavícula E');
      expect(ler()).toEqual(antes);
    } finally { rmSync(pasta, { recursive: true, force: true }); }
  });

  it('a mesma entrada dá o mesmo clipe', () => {
    expect(resolver(escolher(NOVOS)).map((r) => r.sha256)).toEqual(vivos.map((r) => r.sha256));
  });
});
