/* corpo.test.mjs — a página do corpo sai autônoma, com os 13 movimentos e um botão por pose, e a linha de comando mede e recusa nome errado.
 * ---
 * defeito: página que pede arquivo de fora ou sem movimento, medida que não sai na linha de comando, comando que aceita nome errado
 * escopo: [tools/corpo/, procedural/familias/corpo/]
 * camada: rapido
 * teto: 12
 * origem: plano de corpo com ossos e movimento, fatia 3, 2026-12-26
 * prova: tools/corpo/corpo.test.mjs, caso "recusa corpo e comando que não existem"
 * --- */
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { POSES_EXTREMAS } from '../../procedural/familias/corpo/poses-extremas.js';
import { clipesDoZumbi, exportarCorpo } from './biblioteca.mjs';
import { medirCorpo, tabela } from './corpo.mjs';
import { montarPagina } from './pagina.mjs';

const REPO = process.cwd();
const rodar = (...a) => spawnSync(process.execPath, [join(REPO, 'tools/corpo/corpo.mjs'), ...a], { cwd: REPO, encoding: 'utf8' });

describe('a ferramenta do corpo', () => {
  it('a página leva o corpo, os 13 movimentos e as poses, sem pedir nada à rede', async () => {
    const resolvidas = clipesDoZumbi(); expect(resolvidas).toHaveLength(13); const { bytes, json } = exportarCorpo('zumbi', resolvidas); expect(json.animations).toHaveLength(13);
    const html = await montarPagina(REPO, { corpos: [{ id: 'zumbi', titulo: 'Zumbi', versao: 'x', bytes }], poses: POSES_EXTREMAS.map((p) => ({ id: p.id, titulo: p.titulo, vista: p.vista, postura: {} })), resolvidas });
    const dados = JSON.parse(/<script[^>]*id="dados"[^>]*>([\s\S]*?)<\/script>/.exec(html)[1]); expect(dados.poses).toHaveLength(10); expect(dados.grupos.flatMap((g) => g.variantes)).toHaveLength(13);
    expect(Buffer.from(dados.corpos[0].glb, 'base64').equals(Buffer.from(bytes))).toBe(true); const moldura = html.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/g, '$1');
    expect([...moldura.matchAll(/<\w+[^>]*\s(?:src|href)="([^"]*)"/g)].map((m) => m[1]).filter((u) => !u.startsWith('data:'))).toEqual([]);
  });
  it('mede as dez poses, com 2 e 4 ossos por vértice', () => {
    const m = medirCorpo('zumbi'); expect(m.cruzadasEmRepouso).toBe(0); expect(m.poses).toHaveLength(10); expect(tabela(m)).toMatch(/joelho-130.*canela\.E 130° volume 0\.\d\d \(0\.\d\d\) seção/);
  });
  it('recusa corpo e comando que não existem', () => {
    for (const [a, diz] of [[['medir', 'gato'], /corpo "gato" não existe/], [['voar'], /comando "voar" não existe/], [['medir', '--cor=1'], /--cor não existe/]]) { const r = rodar(...a); expect(r.status).toBe(1); expect(r.stderr).toMatch(diz); }
    expect(rodar('--ajuda').status).toBe(0);
  });
});
