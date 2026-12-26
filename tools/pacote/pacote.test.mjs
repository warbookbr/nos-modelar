/* pacote.test.mjs — a linha de comando no disco: montar, conferir e comparar, e o que ela se recusa a gravar por cima.
---
defeito: o comando grava por cima de um pacote com nome sumido, troca os clipes de outro pacote sem aviso ou aceita opção errada
escopo: [tools/pacote/, modulos/pacote-gltf/]
camada: rapido
teto: 25
origem: 2026-12-26, plano do pacote para o jogo, fatias 1 e 2
prova: tools/pacote/pacote.test.mjs, casos de recusa sobre um pacote que passa
--- */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { articulado, caixa, mexer } from '../../modulos/pacote-gltf/tests/casos.js';
import { lerArgumentos } from './pacote.mjs';

const REPO = process.cwd();
const pasta = mkdtempSync(join(tmpdir(), 'pacote-'));
afterAll(() => rmSync(pasta, { recursive: true, force: true }));
const rodar = (...a) => spawnSync(process.execPath, [join(REPO, 'tools/pacote/pacote.mjs'), ...a], { cwd: REPO, encoding: 'utf8' });
const gravar = (nome, dados) => { const a = join(pasta, nome); writeFileSync(a, dados); return a; };
const saida = join(pasta, 'saida');
const montar = (id, versao, glb, ...extra) => rodar('montar', `--id=${id}`, `--versao=${versao}`, `--saida=${saida}`, `--nivel=perto=${glb}`, ...extra);

describe('a ferramenta do pacote', () => {
  it('faz da caixa sem ossos um pacote conferido, e ignora os .meta da Unity', () => {
    const glb = gravar('caixa.glb', caixa());
    const r = montar('caixa', '1.0.0', glb);
    expect([r.status, r.stderr]).toEqual([0, '']);
    gravar('saida/caixa/modelo.perto.glb.meta', 'x');
    expect(rodar('conferir', join(saida, 'caixa'), `--nivel=perto=${glb}`).status).toBe(0);
    expect(rodar('comparar', join(saida, 'caixa'), join(saida, 'caixa')).stdout).toContain('mudança: igual');
    gravar('saida/caixa/modelo.perto.glb', new Uint8Array(12));
    const ruim = rodar('conferir', join(saida, 'caixa'));
    expect([ruim.status, ruim.stderr]).toEqual([1, expect.stringContaining('sha256-errado')]);
  });

  it('recusa gravar por cima uma mudança maior sem tabela, e grava com ela', () => {
    const x = articulado();
    const movimentos = `--movimentos=${gravar('m.json', JSON.stringify(x.movimentos))}`;
    expect(montar('obj', '1.0.0', gravar('a.glb', x.bytes), movimentos).status).toBe(0);
    const antes = readFileSync(join(saida, 'obj/pacote.json'), 'utf8');
    const renomeado = gravar('b.glb', mexer(x.bytes, (j) => { j.nodes.find((n) => n.name === 'forma').name = 'outra'; }));
    const r = montar('obj', '2.0.0', renomeado, movimentos);
    expect([r.status, r.stderr]).toEqual([1, expect.stringContaining("'perto/forma' sumiu")]);
    expect(readFileSync(join(saida, 'obj/pacote.json'), 'utf8')).toBe(antes);
    const tabela = gravar('t.json', JSON.stringify({ nos: { forma: 'outra' }, malhas: {} }));
    expect(montar('obj', '2.0.0', renomeado, movimentos, `--tabela=${tabela}`).status).toBe(0);
  });

  it('não troca os clipes que outro pacote usa sem --trocar-clipes', () => {
    const x = articulado();
    const movimentos = `--movimentos=${gravar('m.json', JSON.stringify(x.movimentos))}`;
    const a = gravar('a.glb', x.bytes);
    expect(montar('um', '1.0.0', a, movimentos).status).toBe(0);
    expect(montar('dois', '1.0.0', a, movimentos).status).toBe(0);
    const novos = { ...x.movimentos, clipes: x.movimentos.clipes.map((c) => ({ ...c, velocidade: [0, 0, 9] })) };
    const corrigido = `--movimentos=${gravar('m2.json', JSON.stringify(novos))}`;
    const r = montar('um', '1.0.1', a, corrigido);
    expect([r.status, r.stderr]).toEqual([1, expect.stringContaining('--trocar-clipes')]);
    const forcado = montar('um', '1.0.1', a, corrigido, '--trocar-clipes');
    expect(forcado.status).toBe(0);
    expect(forcado.stderr).toContain('monte de novo: dois');
    expect(rodar('conferir', join(saida, 'dois')).stderr).toContain('sha256-errado');
    expect(existsSync(join(saida, 'um/pacote.json'))).toBe(true);
  });

  it('recusa comando, opção e valor que não existem', () => {
    for (const [a, diz] of [
      [['fazer'], /não existe/], [['montar', '--id=a'], /pede --versao/], [['montar', '--id=a', '--versao=1.0.0', '--saida=x'], /--nivel/],
      [['montar', '--id=a', '--versao=1.0.0', '--saida=x', '--nivel=a.glb'], /<nome>=<arquivo\.glb>/], [['conferir'], /pede 1/], [['comparar', 'a', 'b', '--nivel=a=b'], /não usa --nivel/],
      [['conferir', 'a', '--trocar-clipes'], /não usa/], [['montar', '--id'], /pede um valor/],
    ]) expect(() => lerArgumentos(a), a.join(' ')).toThrow(diz);
  });
});
