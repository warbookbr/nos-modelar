/* corpo.test.mjs — a página do corpo sai autônoma, com os 13 movimentos e um botão por pose, e a linha de comando mede e recusa nome errado.
 * ---
 * defeito: página que pede arquivo de fora ou sem movimento, medida que não sai, junta abaixo do piso que passa, comando que aceita nome ou opção errada
 * escopo: [tools/corpo/, procedural/familias/corpo/]
 * camada: rapido
 * teto: 20
 * origem: plano de corpo com ossos e movimento, fatia 3, 2026-12-26
 * prova: tools/corpo/corpo.test.mjs, caso "recusa corpo e comando que não existem"
 * --- */
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { POSES_EXTREMAS } from '../../procedural/familias/corpo/poses-extremas.js';
import { clipesDoZumbi, exportarCorpo } from './biblioteca.mjs';
import { lerArgumentos, medirClipes, medirCorpo, pioresInstantes, tabela, tabelaDosClipes } from './corpo.mjs';
import { montarPagina } from './pagina.mjs';

const REPO = process.cwd();
const rodar = (...a) => spawnSync(process.execPath, [join(REPO, 'tools/corpo/corpo.mjs'), ...a], { cwd: REPO, encoding: 'utf8' });

describe('a ferramenta do corpo', () => {
  it('a página leva o corpo, os 13 movimentos e as poses, sem pedir nada à rede', async () => {
    const resolvidas = clipesDoZumbi(); expect(resolvidas).toHaveLength(13); const { bytes, json } = exportarCorpo('zumbi', resolvidas); expect(json.animations).toHaveLength(13);
    const html = await montarPagina(REPO, { corpos: [{ id: 'zumbi', titulo: 'Zumbi', versao: 'x', bytes }], poses: POSES_EXTREMAS.map((p) => ({ id: p.id, titulo: p.titulo, vista: p.vista, postura: {} })), resolvidas, piores: [{ id: 'pior-1', titulo: 'x' }] });
    const dados = JSON.parse(/<script[^>]*id="dados"[^>]*>([\s\S]*?)<\/script>/.exec(html)[1]); expect(dados.poses).toHaveLength(14); expect(dados.piores).toHaveLength(1); expect(html).toContain('id="piores"'); expect(dados.grupos.flatMap((g) => g.variantes)).toHaveLength(13);
    expect(Buffer.from(dados.corpos[0].glb, 'base64').equals(Buffer.from(bytes))).toBe(true); const moldura = html.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/g, '$1');
    expect([...moldura.matchAll(/<\w+[^>]*\s(?:src|href)="([^"]*)"/g)].map((m) => m[1]).filter((u) => !u.startsWith('data:'))).toEqual([]);
  });
  it('mede as poses, com 2 e 4 ossos por vértice, sem nenhuma abaixo do piso', () => {
    const m = medirCorpo('zumbi'); expect(m.poses).toHaveLength(14); expect(m.poses.flatMap((p) => p.recusas)).toEqual([]); expect(tabela(m)).toMatch(/joelho-130.*canela\.E 130° 0\.\d\d\/0\.\d\d\/0\.\d\d \(0\.\d\d/);
  });
  it('mede os clipes dos dois lados, acusa a mão que entra na coxa e escolhe os piores instantes', () => {
    const l = medirClipes('zumbi', clipesDoZumbi().filter((r) => r.clipe.id === 'trote-c')); expect(l[0].recusas).toEqual([]); expect(l[0].juntas.map((j) => j.osso)).toEqual(expect.arrayContaining(['canela.E', 'canela.D', 'braco.E', 'braco.D']));
    const a = l[0].atravessa.find((x) => x.ossos.join() === 'coxa.D,mao.D'); expect(a.profundidade).toBeGreaterThan(20); expect(a.instante).toBeGreaterThan(0.1); expect(tabelaDosClipes('zumbi', l)).toMatch(/atravessa: coxa\.D x mao\.D, \d+ mm em 0\.\d\d s/);
    const p = pioresInstantes(l); expect(p.some((x) => /ombro com \d+% do volume/.test(x.titulo))).toBe(true); expect(p.some((x) => /mão entra \d+ mm em/.test(x.titulo))).toBe(true); expect(p.every((x) => x.posicao >= 0 && x.posicao <= 1)).toBe(true);
  });
  it('recusa corpo e comando que não existem', () => {
    for (const [a, diz] of [
      [['medir', 'gato'], /corpo "gato" não existe/], [['voar'], /comando "voar" não existe/], [['toString'], /não existe/], [['medir', '--cor=1'], /--cor não existe/], [['exportar', '--transicao=1'], /exportar não usa --transicao/], [['medir', '--transicao=9'], /de 0\.3 a/],
      [['medir', '--transicao='], /use um número/], [['medir', '--transicao=abc'], /use um número/], [['medir', 'zumbi', 'neutro'], /nome a mais: "neutro"/], [['medir', 'zumbi-rigido'], /não existe em medir/], [['pagina', 'zumbi'], /não recebe corpo/], [['medir', '--json=sim'], /não recebe valor/],
    ]) expect(() => lerArgumentos(a), a.join(' ')).toThrow(diz);
    expect(lerArgumentos(['medir', 'zumbi', '--transicao=0.8'])).toMatchObject({ quais: ['zumbi'], transicao: 0.8 }); const r = rodar('medir', 'gato'); expect(r.status).toBe(1); expect(r.stderr).toMatch(/gato/);
    expect(rodar('--ajuda').status).toBe(0);
  });
});
