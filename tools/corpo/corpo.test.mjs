/* corpo.test.mjs — a página do corpo sai autônoma, com os 13 movimentos e um botão por pose, e a linha de comando recusa nome errado. O que ela mede está em `deformacao.test.mjs`.
 * ---
 * defeito: página que pede arquivo de fora ou sem movimento, comando que aceita nome ou opção errada
 * escopo: [tools/corpo/, procedural/familias/corpo/]
 * camada: lento
 * teto: 90
 * origem: plano de corpo com ossos e movimento, fatia 3, 2026-12-26; desde a fatia 5 dos humanoides `conferir` roda os treze movimentos, e desde a fatia 10 do corpo por nível todos os do corpo
 * prova: tools/corpo/corpo.test.mjs, caso "recusa corpo e comando que não existem"
 * --- */
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { POSES_EXTREMAS } from '../../procedural/familias/corpo/poses-extremas.js';
import { clipesDoZumbi, exportarCorpo } from './biblioteca.mjs';
import { lerArgumentos } from './corpo.mjs';
import { montarPagina } from './pagina.mjs';
import { montarPrimeiroZumbi } from './primeiro-zumbi.mjs';
import { lerAjustes } from '../movimento/biblioteca.mjs';

const REPO = process.cwd();
const rodar = (...a) => spawnSync(process.execPath, [join(REPO, 'tools/corpo/corpo.mjs'), ...a], { cwd: REPO, encoding: 'utf8' });

describe('a ferramenta do corpo', () => {
  it('a página leva o corpo, os 13 movimentos e as poses, sem pedir nada à rede', async () => {
    const resolvidas = clipesDoZumbi(); expect(resolvidas).toHaveLength(13); const { bytes, json } = exportarCorpo('zumbi', resolvidas); expect(json.animations).toHaveLength(13);
    const html = await montarPagina(REPO, { corpos: [{ id: 'zumbi', titulo: 'Zumbi', versao: 'x', bytes }], poses: POSES_EXTREMAS.map((p) => ({ id: p.id, titulo: p.titulo, vista: p.vista, postura: {} })), resolvidas, piores: [{ id: 'pior-1', titulo: 'x' }] });
    const dados = JSON.parse(/<script[^>]*id="dados"[^>]*>([\s\S]*?)<\/script>/.exec(html)[1]); expect(dados.poses).toHaveLength(17); expect(dados.piores).toHaveLength(1); expect(html).toContain('id="piores"'); expect(dados.grupos.flatMap((g) => g.variantes)).toHaveLength(13);
    expect(Buffer.from(dados.corpos[0].glb, 'base64').equals(Buffer.from(bytes))).toBe(true); const moldura = html.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/g, '$1');
    expect([...moldura.matchAll(/<\w+[^>]*\s(?:src|href)="([^"]*)"/g)].map((m) => m[1]).filter((u) => !u.startsWith('data:'))).toEqual([]);
  });
  it('a página do primeiro zumbi leva a pintura, os 13 movimentos e um novo por candidato, e não pede nada à rede', async () => {
    const html = await montarPrimeiroZumbi(REPO), dados = JSON.parse(/<script[^>]*id="dados"[^>]*>([\s\S]*?)<\/script>/.exec(html)[1]), doZumbi = new Set(clipesDoZumbi().map((r) => r.clipe.id)), ids = Object.keys(lerAjustes().candidatos).filter((id) => doZumbi.has(id)); /* candidato de movimento que o zumbi não usa fica fora da página */
   
    const glb = Buffer.from(dados.glb, 'base64'), json = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString('utf8'));
    expect(dados.movimentos).toHaveLength(13); expect(dados.mudados.map((m) => m.id).sort()).toEqual(ids.sort()); expect(json.animations).toHaveLength(13 + ids.length); expect(json.images).toHaveLength(1);
    const moldura = html.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/g, '$1'); expect([...moldura.matchAll(/<\w+[^>]*\s(?:src|href)="([^"]*)"/g)].map((m) => m[1]).filter((u) => !u.startsWith('data:'))).toEqual([]);
  });
  it('recusa corpo e comando que não existem', () => {
    for (const [a, diz] of [
      [['medir', 'gato'], /corpo "gato" não existe/], [['voar'], /comando "voar" não existe/], [['toString'], /não existe/], [['medir', '--cor=1'], /--cor não existe/], [['exportar', '--transicao=1'], /exportar não usa --transicao/], [['medir', '--transicao=9'], /de 0\.3 a/],
      [['medir', '--detalhe=medio'], /--detalhe é medio; use perto ou longe/], [['medir', '--transicao='], /use um número/], [['medir', '--transicao=abc'], /use um número/], [['medir', 'zumbi', 'neutro'], /nome a mais: "neutro"/], [['medir', 'zumbi-rigido'], /não existe em medir/], [['pagina', 'zumbi'], /não recebe corpo/], [['medir', '--json=sim'], /não recebe valor/], [['guardar', 'zumbi-b', '--aceite'], /--aceite pede o texto/], [['guardar', 'zumbi-b', '--aceite='], /--aceite pede o texto/],
    ]) expect(() => lerArgumentos(a), a.join(' ')).toThrow(diz);
    expect(lerArgumentos(['medir', 'zumbi', '--transicao=0.8'])).toMatchObject({ quais: ['zumbi'], transicao: 0.8, detalhe: 'perto' }); const r = rodar('medir', 'gato'); expect(r.status).toBe(1); expect(r.stderr).toMatch(/gato/);
    expect(rodar('--ajuda').status).toBe(0);
    expect(lerArgumentos(['exportar', '--pintado'])).toMatchObject({ quais: ['neutro', 'zumbi'], pintado: true }); expect(() => lerArgumentos(['exportar', 'zumbi-longe', '--pintado'])).toThrow(/--pintado serve a neutro e zumbi/); expect(() => lerArgumentos(['exportar', '--pintado', '--xadrez'])).toThrow(/um de cada vez/); expect(() => lerArgumentos(['medir', '--pintado'])).toThrow(/medir não usa --pintado/); expect(lerArgumentos(['exportar', '--xadrez'])).toMatchObject({ quais: ['neutro', 'zumbi'], xadrez: true }); expect(() => lerArgumentos(['exportar', 'zumbi-longe', '--xadrez'])).toThrow(/"zumbi-longe" não leva imagem; --xadrez serve a neutro e zumbi/); expect(() => lerArgumentos(['medir', '--xadrez'])).toThrow(/medir não usa --xadrez/);
    expect(() => lerArgumentos(['ficha'])).toThrow(/ficha precisa do nome de uma: pessoa-1/); expect(() => lerArgumentos(['ficha', 'neutro'])).toThrow(/ficha "neutro" não existe/); expect(() => lerArgumentos(['conferir', 'zumbi'])).toThrow(/não recebe corpo/);
    /* medir aceita uma ficha, pelo nome ou pelo caminho; guardar com --de, um nome novo */
    expect(lerArgumentos(['medir', 'pessoa-1']).quais).toEqual(['pessoa-1']); expect(lerArgumentos(['medir', 'tmp/a.json']).quais).toEqual(['tmp/a.json']);
    expect(lerArgumentos(['guardar', 'novo', '--de=a.json'])).toMatchObject({ quais: ['novo'], de: 'a.json', substituir: false }); expect(() => lerArgumentos(['guardar', 'novo'])).toThrow(/não existe/); expect(() => lerArgumentos(['guardar', '--de=a.json'])).toThrow(/--de pede/);
    /* imagens aceita ficha, perfil e arquivo, e recusa o que não é dela */
    expect(lerArgumentos(['imagens', 'pessoa-1', '--critico', '--semente=3'])).toMatchObject({ quais: ['pessoa-1'], critico: true, semente: 3 }); expect(lerArgumentos(['imagens']).quais).toEqual(['neutro', 'zumbi']); expect(lerArgumentos(['imagens', 'tmp/a.json.gz#forte']).quais).toEqual(['tmp/a.json.gz#forte']); expect(() => lerArgumentos(['imagens', '--semente=x'])).toThrow(/--semente é x/); expect(() => lerArgumentos(['medir', '--critico'])).toThrow(/medir não usa --critico/);
    const c = rodar('conferir'); expect(c.status).toBe(0); expect(c.stdout).toMatch(/zumbi-b: a mesma malha/);
  });
});
