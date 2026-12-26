/* O exportador de receita em modo de leitura: cada operação da receita executada ganha a classe da tabela (cabe direto, tradução
   automática ou pendência), com a parte e os triângulos que gerou, e a operação que a tabela não conhece grita com o nome.
 * ---
 * defeito: operação fora da tabela classificada em silêncio, material de parte da peça contado como escolha por peça, ou triângulos que não somam a malha
 * escopo: [modulos/exportador-receita/, tools/modelar/exportar-receita.mjs, tools/fixtures/exportar-receita/]
 * camada: rapido
 * teto: 12
 * origem: plano exportar a receita para o nos, fatia 1, 2026-12-21
 * prova: tools/modelar/exportar-receita.test.mjs
 * --- */
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { classificarReceita, ErroOperacaoDesconhecida, TABELA_POR_OPERACAO } from '../../modulos/exportador-receita/src/index.js';
import { classificarAlvo } from './exportar-receita.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const FIX = join(REPO, 'tools/fixtures/exportar-receita');
const CLI = join(REPO, 'tools/modelar/exportar-receita.mjs');
const rodar = (args) => spawnSync(process.execPath, [CLI, ...args], { cwd: REPO, encoding: 'utf8' });

describe('exportar-receita: a receita de cada classe', () => {
  it('dá uma operação de cada classe, com a pendência na extensão nativa e os triângulos somando a malha', async () => {
    const r = await classificarAlvo(join(FIX, 'cada-classe.js'));
    expect(r.operacoes.map(({ operacao, classe }) => [operacao, classe])).toEqual([
      ['estruturaDeBarras', 'pendencia'], ['parte', 'traducao-automatica'], ['material', 'cabe-direto'], ['solido', 'traducao-automatica'],
    ]);
    expect(r.triangulos).toBe(64);
    expect(Object.values(r.totais).reduce((s, t) => s + t.triangulos, 0)).toBe(r.triangulos);
    expect(r.totais).toEqual({ 'cabe-direto': { operacoes: 1, triangulos: 0 }, 'traducao-automatica': { operacoes: 2, triangulos: 0 }, pendencia: { operacoes: 1, triangulos: 64 } });
    expect(r.pendencias).toHaveLength(1);
    const [p] = r.pendencias;
    expect(p).toMatchObject({ passo: 0, operacao: 'estruturaDeBarras', parte: 'frente, (sem parte)', triangulos: 64 });
    expect(p.motivo).toMatch(/extensão nativa/);
    /* a técnica do PLANO da parte (o prisma) soma a sua sugestão */
    expect(p.reescrita).toMatch(/frente: o prisma vira extrusão do perfil poligonal/);
  });

  it('dá o mesmo resultado nas duas execuções', async () => {
    const a = await classificarAlvo(join(FIX, 'cada-classe.js'));
    const b = await classificarAlvo(join(FIX, 'cada-classe.js'));
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it('grita com o nome da operação que a tabela não conhece, antes de executar', async () => {
    await expect(classificarAlvo(join(FIX, 'com-operacao-desconhecida.js'))).rejects.toThrow(ErroOperacaoDesconhecida);
    await expect(classificarAlvo(join(FIX, 'com-operacao-desconhecida.js'))).rejects.toThrow(/'cubo' \(passo 4\)/);
    const r = rodar([join(FIX, 'com-operacao-desconhecida.js'), '--leitura']);
    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/não conhece a operação 'cubo'/);
  });
});

describe('exportar-receita: a condição do material por peça', () => {
  /* duas peças de dois triângulos cada, nomeadas por dois passos `parte`; o material do passo 3 toca as faces dadas */
  const classificar = (tocadas) => classificarReceita({
    passos: [['gerador', {}], ['parte', { nome: 'a' }], ['parte', { nome: 'b' }], ['material', { usa: 'm' }]],
    faces: [0, 1, 2, 3].map((id) => ({ id, vs: [0, 1, 2], parte: id < 2 ? 'a' : 'b' })),
    procedencia: { passos: [{ passo: 0, saidas: { faces: [0, 1, 2, 3] } }, { passo: 1, saidas: { faces: [0, 1] } }, { passo: 2, saidas: { faces: [2, 3] } }, { passo: 3, saidas: { faces: tocadas } }] },
    categoriaDe: (nome) => (nome === 'gerador' ? 'extensao' : null),
  });

  it('o material da peça inteira cabe direto (controle)', () => {
    expect(classificar([0, 1]).operacoes[3].classe).toBe('cabe-direto');
    expect(classificar([0, 1, 2, 3]).operacoes[3].classe).toBe('cabe-direto');
  });

  it('o material de parte das faces de uma peça vira pendência (defeito plantado)', () => {
    const r = classificar([0]);
    expect(r.operacoes[3].classe).toBe('pendencia');
    expect(r.pendencias.at(-1)).toMatchObject({ passo: 3, operacao: 'material', parte: 'a' });
    expect(classificar([1, 2, 3]).operacoes[3].classe).toBe('pendencia');
  });

  it('cada entrada da tabela tem classe válida e justificativa de uma linha', () => {
    for (const [nome, e] of Object.entries(TABELA_POR_OPERACAO)) {
      expect(['cabe-direto', 'traducao-automatica', 'pendencia'], nome).toContain(e.classe);
      expect(e.justificativa, nome).toMatch(/^[^\n]{20,}$/);
    }
  });
});

describe('exportar-receita: a linha de comando', () => {
  it('responde a --ajuda e recusa sem --leitura, dizendo que a gravação é a fatia 3', () => {
    const ajuda = rodar(['--ajuda']);
    expect(ajuda.status).toBe(0);
    expect(ajuda.stdout).toMatch(/--leitura/);
    const sem = rodar([join(FIX, 'cada-classe.js')]);
    expect(sem.status).toBe(2);
    expect(sem.stderr).toMatch(/fatia 3/);
    const desconhecida = rodar([join(FIX, 'cada-classe.js'), '--leitura', '--formato=x']);
    expect(desconhecida.status).toBe(2);
    expect(desconhecida.stderr).toMatch(/opção desconhecida --formato=x/);
  });
});
