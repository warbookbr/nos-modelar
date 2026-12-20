/* A coerência das folhas com a TABELA da receita: além das folhas no padrão (`ESPEC`), `prancha:coerencia` confere as folhas com as
   escolhas da TABELA (`especDaFolha(TABELA)`), com a receita descoberta pela pasta da peça ou declarada em `--receita`.
 * ---
 * defeito: folha que diverge das outras só com as escolhas da TABELA da peça, que a coerência do padrão deixa passar
 * escopo: [tools/modelar/prancha/prancha-coerencia.mjs, tools/fixtures/coerencia-pela-receita/]
 * camada: rapido
 * teto: 6
 * origem: a cintura da lateral do carro de base com a TABELA ia a z -1.350 contra -1.447,5 na folha de cima, 2026-12-20
 * prova: tools/modelar/prancha/prancha-coerencia-receita.test.mjs
 * --- */
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { carregarConjuntos, conferirCoerencia, receitaDasFolhas } from './prancha-coerencia.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const FIX = join(REPO, 'tools/fixtures/coerencia-pela-receita');
const CLI = join(REPO, 'tools/modelar/prancha/prancha-coerencia.mjs');
const rodar = (args) => spawnSync(process.execPath, [CLI, ...args], { cwd: REPO, encoding: 'utf8' });
const divergencias = (conjuntos) => Object.fromEntries(conjuntos.map(({ nome, entradas }) => [nome.split(' ')[0], conferirCoerencia(entradas).divergencias]));

describe('prancha:coerencia com a TABELA da receita', () => {
  it('descobre a receita da peça pela pasta de cima das folhas e confere o padrão e a TABELA', async () => {
    const pasta = join(FIX, 'certa/referencias');
    expect(receitaDasFolhas([join(pasta, 'lateral.prancha.mjs')])).toBe(join(FIX, 'certa/receita.js'));
    const conjuntos = await carregarConjuntos([pasta]);
    expect(conjuntos).toHaveLength(2);
    expect(conjuntos[0].nome).toBe('padrão');
    expect(conjuntos[1].nome).toMatch(/^TABELA de .*coerencia-pela-receita\/certa\/receita\.js$/);
    /* a TABELA leva a faixa à cauda longa nas duas folhas */
    expect(conjuntos[1].entradas.map((e) => e.spec.camadas[1].pts[0][0])).toEqual([-150, -150]);
    expect(divergencias(conjuntos)).toEqual({ padrão: [], TABELA: [] });
  });

  it('acusa a folha que ignora a escolha da TABELA, que o padrão deixa passar (defeito plantado)', async () => {
    const res = divergencias(await carregarConjuntos([join(FIX, 'errada/referencias')]));
    expect(res.padrão).toEqual([]);
    expect(res.TABELA).toEqual(['camada "faixa" no eixo z: desvio 50 mm (tolerância 12 mm) — lateral[-150..100] vs planta[-100..100]']);
  });

  it('pela linha de comando: sai com 1 e imprime os dois conjuntos; a receita declarada vale no lugar da descoberta', () => {
    const errada = rodar([join(FIX, 'errada/referencias')]);
    expect(errada.status).toBe(1);
    expect(errada.stdout).toMatch(/folhas no padrão:[\s\S]*0 divergência\(s\)[\s\S]*folhas no TABELA de [^\n]*errada\/receita\.js:[\s\S]*\[ERRO\] camada faixa \(z\): desvio 50 mm/);
    expect(rodar([join(FIX, 'certa/referencias')]).status).toBe(0);
    /* a receita da peça errada declarada para as folhas certas: as duas desenham a cauda dela e concordam */
    const declarada = rodar([join(FIX, 'certa/referencias'), `--receita=${join(FIX, 'errada/receita.js')}`]);
    expect(declarada.status).toBe(0);
    expect(declarada.stdout).toMatch(/folhas no TABELA de [^\n]*errada\/receita\.js/);
  });

  it('recusa folhas de duas peças e a receita declarada que não existe, dizendo o recebido, o esperado e o conserto', () => {
    const duas = rodar([join(FIX, 'certa/referencias'), join(FIX, 'errada/referencias')]);
    expect(duas.status).toBe(2);
    expect(duas.stderr).toMatch(/as folhas são de 2 receitas .*; esperada uma; confira as folhas de uma peça por vez ou declare --receita=<receita\.js>/);
    const sem = rodar([join(FIX, 'certa/referencias'), '--receita=nao/existe/receita.js']);
    expect(sem.status).toBe(2);
    expect(sem.stderr).toMatch(/--receita=nao\/existe\/receita\.js: o arquivo não existe; esperada a receita\.js da peça das folhas/);
  });

  it('a pasta sem receita nem especDaFolha confere só o padrão, como antes', async () => {
    const conjuntos = await carregarConjuntos([join(REPO, 'procedural/pecas/carro-quadrado/referencias')]);
    expect(conjuntos.map((c) => c.nome)).toEqual(['padrão']);
  });
});
