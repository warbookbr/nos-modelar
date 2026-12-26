/* candidatos.test.mjs — os candidatos ficam ao lado dos aprovados, passam nas medidas, deixam os golpes em até 1,2 s e tiram a mão de dentro do corpo; `trocar` os adota.
 * ---
 * defeito: candidato que muda o clipe aprovado sem a pessoa ver, golpe acima de 1,2 s, mão que continua mais de 10 mm dentro da perna ou da outra mão, troca pela metade
 * escopo: [tools/movimento/, procedural/movimentos/, modulos/movimento/]
 * camada: lento
 * teto: 120
 * origem: plano dos humanoides com variações, fatia 5, 2026-12-26
 * prova: tools/movimento/candidatos.test.mjs, caso "os aprovados têm a mão mais de 10 mm dentro nos seis clipes, e os candidatos, não"
 * --- */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { medirClipes } from '../corpo/corpo.mjs';
import { lerSalva } from '../corpo/fichas.mjs';
import { aprovar, conferir, gravarAprovacao, lerAprovacao } from './aprovacao.mjs';
import { escolher, lerAjustes, medir, resolver } from './biblioteca.mjs';
import { ARQUIVO_DOS_AJUSTES, serializarAjustes, trocar } from './trocar.mjs';

const REPO = process.cwd();
/* o que a fatia propôs, já adotado ou ainda candidato: o teste vale antes e depois de a pessoa dizer sim, inteiro ou em parte */
const ajustes = lerAjustes(), propostos = { ...ajustes.adotados, ...ajustes.candidatos }, ids = Object.keys(propostos);
const CRUS = { adotados: {}, candidatos: {} }, TODOS = { adotados: {}, candidatos: propostos };

/* a mão ou o antebraço dentro da coxa, da canela, da bacia, da cintura ou do braço do outro lado */
const daMao = ({ ossos }) => ossos.some((o) => /^(mao|antebraco)/.test(o)) && !(ossos.every((o) => /^(mao|antebraco|braco)/.test(o)) && ossos[0].slice(-1) === ossos[1].slice(-1));
const fundo = (c) => Math.max(0, ...c.atravessa.filter(daMao).map((a) => a.profundidade));

describe('os candidatos de movimento', () => {
  it('mudam só o que declaram, sem tocar no aprovado, e passam nas medidas', () => {
    expect(conferir(resolver(escolher()), lerAprovacao(REPO))).toEqual([]);
    const todas = resolver(escolher(), { ajustes: CRUS }), com = resolver(escolher(), { ajustes: TODOS, candidatos: true });
    expect(com.filter((r, i) => r.sha256 !== todas[i].sha256).map((r) => r.clipe.id).sort()).toEqual([...ids].sort());
    for (const r of com.filter((x) => ids.includes(x.clipe.id))) expect(medir(r).recusas, r.clipe.id).toEqual([]);
    for (const r of com.filter((x) => x.grupo.id === 'golpe')) expect(r.clipe.duracao, r.clipe.id).toBeLessThanOrEqual(1.2);
  });
  it('os aprovados têm a mão mais de 10 mm dentro nos seis clipes, e os candidatos, não', () => {
    const escolhidas = escolher(['parado', 'arrastado', 'trote', 'perseguir', 'golpe']);
    for (const nome of ['zumbi-b', 'pessoa-1']) {
      const antes = medirClipes(lerSalva(nome), resolver(escolhidas, { ajustes: CRUS })), depois = medirClipes(lerSalva(nome), resolver(escolhidas, { ajustes: TODOS, candidatos: true }));
      expect(antes.filter((c) => fundo(c) > 10).map((c) => c.clipe), nome).toEqual(['arrastado-a', 'arrastado-b', 'arrastado-c', 'trote-c', 'golpe-b', 'golpe-c']);
      expect(depois.filter((c) => fundo(c) > 10).map((c) => `${c.clipe} ${fundo(c).toFixed(1)}`), nome).toEqual([]);
    }
  });
  it('trocar adota o candidato e regrava só a aprovação dele, e não escreve nada quando recusa', () => {
    const pasta = mkdtempSync(join(tmpdir(), 'trocar-'));
    try {
      mkdirSync(join(pasta, 'procedural/movimentos'), { recursive: true });
      /* o ponto de partida é montado aqui: nada adotado, e a aprovação dos clipes sem ajuste */
      writeFileSync(join(pasta, ARQUIVO_DOS_AJUSTES), serializarAjustes({ formato: ajustes.formato, ...TODOS }));
      gravarAprovacao(pasta, aprovar(lerAprovacao(REPO), resolver(escolher(), { ajustes: CRUS }), '2027-01-01'));
      const ler = (a) => readFileSync(join(pasta, a), 'utf8'); const antes = [ler(ARQUIVO_DOS_AJUSTES), ler('procedural/movimentos/aprovacao.json')];
      expect(() => trocar(pasta, ['parado'], '2027-01-02')).toThrow('sem candidato: parado');
      expect(() => trocar(pasta, ['golpe-a'], undefined)).toThrow('--pessoa');
      expect([ler(ARQUIVO_DOS_AJUSTES), ler('procedural/movimentos/aprovacao.json')]).toEqual(antes);
      const [feito] = trocar(pasta, ['golpe-a'], '2027-01-02');
      const novo = JSON.parse(ler(ARQUIVO_DOS_AJUSTES)), a = lerAprovacao(pasta);
      expect([Object.keys(novo.adotados), Object.keys(novo.candidatos)]).toEqual([['golpe-a'], ids.filter((i) => i !== 'golpe-a')]);
      expect(a.clipes['golpe-a']).toMatchObject({ sha256: feito.sha256, pessoa: '2027-01-02' });
      expect(conferir(resolver(escolher(), { ajustes: novo }), a)).toEqual([]);
      expect(ler(ARQUIVO_DOS_AJUSTES)).toBe(serializarAjustes(novo));
      expect(trocar(pasta, [], '2027-01-02').map((x) => x.id)).toEqual(ids.filter((i) => i !== 'golpe-a'));
    } finally { rmSync(pasta, { recursive: true, force: true }); }
  });
});
