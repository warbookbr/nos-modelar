/* movimento.test.mjs — a biblioteca inteira dentro dos limites, a tira, a página e a linha de comando.
 * ---
 * defeito: movimento da biblioteca fora dos limites do plano, página que pede arquivo de fora, comando que aceita nome errado
 * escopo: [tools/movimento/, procedural/movimentos/, modulos/movimento/]
 * camada: rapido
 * teto: 12
 * origem: plano de corpo com ossos e movimento, fatia 2, 2026-12-26
 * prova: tools/movimento/movimento.test.mjs, caso "nenhum clipe passa dos limites que recusam"
 * --- */
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GRUPOS, VOLUMES } from '../../procedural/movimentos/index.js';
import { escolher, medir, medirVizinhas, resolver } from './biblioteca.mjs';
import { montarPagina } from './pagina.mjs';
import { tiraEmSvg } from './tira.mjs';

const REPO = process.cwd();
const todas = resolver(escolher());
const rodar = (...a) => spawnSync(process.execPath, [join(REPO, 'tools/movimento/movimento.mjs'), ...a], { cwd: REPO, encoding: 'utf8' });

describe('os movimentos em palitos', () => {
  it('nenhum clipe passa dos limites que recusam', () => {
    expect(todas.map((r) => [r.clipe.id, medir(r).recusas]).filter(([, l]) => l.length)).toEqual([]);
  });
  it('nenhuma mistura entre velocidades vizinhas passa de 0,2 m/s', () => {
    const l = medirVizinhas(todas);
    expect(l).toHaveLength(18);
    expect(l.filter((m) => m.situacao !== 'passa').map((m) => [m.ids, m.valor])).toEqual([]);
  });
  it('o golpe avisa o contato e tem 0,4 s de preparo', () => {
    for (const r of resolver(escolher(['golpe']))) {
      expect(r.clipe).toMatchObject({ saiDe: 'parado', voltaA: 'parado' });
      expect(r.movimento.poses.some((p) => p.tempo === 0.4)).toBe(true);
      expect(r.clipe.eventos.find((e) => e.nome === 'contato').tempo).toBeGreaterThan(0.4);
    }
  });
});

describe('npm run movimento', () => {
  it('a tira tem os quadros pedidos', () => {
    const r = todas[0], { svg } = tiraEmSvg({ esqueleto: r.esqueleto, clipe: r.clipe, volumes: VOLUMES[r.esqueleto.id], titulo: 'x', quadros: 5 });
    expect(svg).toContain('5: ');
    expect(svg).not.toContain('6: ');
  });
  it('a página é um arquivo só, com todos os movimentos e sem endereço de fora', async () => {
    const html = await montarPagina(REPO, todas, VOLUMES);
    expect(html).not.toMatch(/<(script|link|img)[^>]+(src|href)="(?!data:)/);
    const dados = JSON.parse(html.match(/id="dados">([\s\S]*?)<\/script>/)[1]);
    expect(dados.grupos.map((g) => g.id)).toEqual(GRUPOS.map((g) => g.id));
    expect(html).not.toContain('/*PROGRAMA*/');
  });
  it('mede pelo nome, e recusa nome, comando e opção que não existem', () => {
    const certo = rodar('medir', 'parado');
    expect(certo.status).toBe(0);
    expect(certo.stdout).toContain('parado');
    for (const [a, dito] of [[['medir', 'voar'], '"voar"'], [['danca'], '"danca"'], [['medir', '--cor=1'], '--cor']]) {
      const r = rodar(...a);
      expect(r.status).toBe(1);
      expect(r.stderr).toContain(dito);
    }
  });
});
