/* O comando que confere a cena declarada: lê a caixa de cada GLB a partir da pasta da cena, diz a peça, a regra e a medida, e sai com o código certo.
 * ---
 * defeito: comando que aprova a cena com defeito, que lê a caixa errada do GLB ou que confunde declaração ilegível com cena aprovada
 * escopo: [tools/modelar/conferir-cena.mjs, docs/modelar/banco-de-provas/conferencias-de-cena-2026-12-24/exemplo.json]
 * camada: rapido
 * teto: 12
 * origem: plano do encaixe com giro e das conferências de cena, 2026-12-24
 * prova: tools/modelar/conferir-cena.test.mjs, caso "a peça por GLB entra na faixa livre e o comando sai com 1, com a regra, a peça e a medida"
 * --- */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { exportarArquivoGltf } from './exportar-gltf.mjs';
import { conferirArquivoDeCena } from './conferir-cena.mjs';
import { REPO } from './resolver-caminho-receita.mjs';

const EXEMPLO = 'docs/modelar/banco-de-provas/conferencias-de-cena-2026-12-24/exemplo.json';
const pasta = mkdtempSync(join(tmpdir(), 'conferir-cena-'));
afterAll(() => rmSync(pasta, { recursive: true, force: true }));
const rodar = (...args) => spawnSync(process.execPath, ['tools/modelar/conferir-cena.mjs', ...args], { cwd: REPO, encoding: 'utf8' });
const gravar = (nome, dado) => { const arquivo = join(pasta, nome); writeFileSync(arquivo, typeof dado === 'string' ? dado : JSON.stringify(dado)); return arquivo; };
/* a peça de prova tem 252 por 212 mm; girada 90 graus, os 252 mm ficam em z */
const cena = (z, giro = 90) => ({
  formato: 'mecanifica.cena-declarada', versao: 1, pecas: [{ id: 'prova', glb: 'prova.glb', posicao: [0, 0, z], giro }],
  faixas: [{ nome: 'passagem', centro: [0, 0.5], tamanho: [1, 0.2] }],
});

describe('conferir-cena', () => {
  it('a peça por GLB entra na faixa livre e o comando sai com 1, com a regra, a peça e a medida', async () => {
    await exportarArquivoGltf({ peca: 'tools/fixtures/jogo/caixa-de-prova/receita.js', saida: join(pasta, 'prova.glb') });
    expect(conferirArquivoDeCena(gravar('certa.json', cena(0.27))).achados).toEqual([]);
    const r = rodar(gravar('errada.json', cena(0.28)));
    expect(r.status).toBe(1);
    expect(r.stdout).toContain("faixa-livre: 'prova' entra 0.006 m na faixa livre 'passagem'");
    expect(r.stdout).toContain('apoio: não conferida, a cena não a declara');
    expect(conferirArquivoDeCena(gravar('sem-giro.json', cena(0.28, 0))).aprovada).toBe(true);
  });

  it('o exemplo da documentação roda, passa nas cinco e reprova quando uma peça vai para a faixa', () => {
    const r = rodar(EXEMPLO, '--json');
    expect(r).toMatchObject({ status: 0, stderr: '' });
    expect(Object.values(JSON.parse(r.stdout).conferidas).every((n) => n > 0)).toBe(true);
    const mexido = JSON.parse(readFileSync(resolve(REPO, EXEMPLO), 'utf8'));
    mexido.pecas.find((p) => p.id === 'bloco-2').posicao[2] = 1;
    expect(conferirArquivoDeCena(gravar('mexido.json', mexido)).achados.map((a) => [a.regra, ...a.pecas])).toEqual([['faixa-livre', 'bloco-2']]);
  });

  it('a declaração que não se lê sai com 2 e diz o conserto, e a ajuda responde', () => {
    for (const [args, mensagem] of [
      [[gravar('quebrada.json', '{')], /não é JSON válido.*Conserto/],
      [[join(pasta, 'nao-ha.json')], /não existe.*Conserto/],
      [[gravar('sem-glb.json', { ...cena(0), pecas: [{ id: 'p', glb: 'nao-ha.glb', posicao: [0, 0, 0] }] })], /'nao-ha\.glb' não existe.*Conserto/],
      [[], /recebido 0 arquivo/],
      [[EXEMPLO, '--tudo'], /opção desconhecida '--tudo'/],
    ]) {
      const r = rodar(...args);
      expect(r.status).toBe(2);
      expect(r.stderr).toMatch(mensagem);
    }
    expect(rodar('--ajuda')).toMatchObject({ status: 0, stderr: '' });
  });
});
