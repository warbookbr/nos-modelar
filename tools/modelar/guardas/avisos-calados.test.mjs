/* Os dois erros que passavam em toda medição saem como AVISO na guarda e no `--acao`, sem reprovar: o vão fechado por dentro e a medida que o passo omite.
 * ---
 * defeito: ferramenta curta que fecha o vão por dentro, ou passo sem uma medida e com 1 metro no lugar dela, aprovados sem uma palavra
 * escopo: [tools/modelar/guardas/medida-omitida.mjs, tools/modelar/guardas/guarda-acervo.mjs, tools/modelar/reguas-de-malha/corpo-ao-avesso.mjs]
 * camada: rapido
 * teto: 12
 * origem: reflexão da montagem no plano cérebro por etapa e técnica, 2026-12-21
 * prova: tools/modelar/guardas/avisos-calados.test.mjs, caso "plantado: a ferramenta curta avisa a parte e o centro; a que atravessa não avisa"
 * --- */
import { describe, expect, it } from 'vitest';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { medirCorpoAoAvesso } from '../reguas-de-malha/corpo-ao-avesso.mjs';
import { descreverPecaReutilizavel } from '../descrever-peca.mjs';
import { linhasDeAviso, medirReceita } from '../rodada-de-modelagem.mjs';
import { avisoDoOcoFechado } from './guarda-acervo.mjs';
import { avisoDeMedidaOmitida, MEDIDAS_COM_PADRAO, medidasOmitidas } from './medida-omitida.mjs';

const forma = (PASSOS) => { const { neutro } = executarReceita({ meta: { nome: 'prova' }, PASSOS }); expect(neutro.orfaos).toEqual([]); return neutro; };
const caixas = (neutro) => { const p = [...neutro.V.values()]; return [0, 1, 2].map((k) => Math.max(...p.map((v) => v[k])) - Math.min(...p.map((v) => v[k]))); };
const comVao = (altura) => forma([
  ['cubo', { origemId: 1, larg: 0.1, alt: 0.1, prof: 0.1 }], ['cubo', { origemId: 2, larg: 0.04, alt: altura, prof: 0.04, em: [0, 0.02, 0] }],
  ['subtrair', { origemId: 3, solidos: [{ origem: { op: 'cubo', id: 1 } }, { origem: { op: 'cubo', id: 2 } }] }], ['parte', { nome: 'caixa', sel: { tudo: true } }]]);

describe('os avisos do que passava calado', () => {
  it('plantado: a ferramenta curta avisa a parte e o centro; a que atravessa não avisa', () => {
    expect(avisoDoOcoFechado(medirCorpoAoAvesso(comVao(0.04)).ocos)).toMatch(/^1 VÃO\(S\) FECHADO\(S\) POR DENTRO\n {2}parte caixa: 64000 mm³, com o centro em \[0; 40; 0\] mm\n {2}Não reprova/);
    expect(avisoDoOcoFechado(medirCorpoAoAvesso(comVao(0.1)).ocos)).toBeNull();
  });

  it('plantado: a medida omitida diz o passo, a operação e o campo; `lado` vale pelas três da caixa', () => {
    const passos = [['cubo', { origemId: 1, lado: 0.1 }], ['cubo', { origemId: 2, larg: 0.1, prof: 0.1 }], ['extrusao', { origemId: 3, perfil: [] }], ['parte', { nome: 'x' }], ['cilindro', { raio: 0.1, altura: 0, lados: 8 }]];
    expect(medidasOmitidas(passos).map((o) => [o.passo, o.campo])).toEqual([[1, 'alt'], [2, 'altura']]);
    expect(avisoDeMedidaOmitida(passos)).toContain('  passo 1, `cubo` de origemId 2: falta `alt`, que vale 1000 mm');
    expect(avisoDeMedidaOmitida([passos[0]])).toBeNull();
  });

  it('o padrão que a tabela diz é o que o núcleo usa', () => {
    /* o tamanho da caixa do gerador sem medida nenhuma, em milímetro */
    const esperado = { cubo: [1000, 1000, 1000], chamferBox: [1000, 1000, 1000], cilindro: [1000, 1000, 1000], cone: [1000, 1000, 1000], esfera: [1000, 1000, 1000], extrusao: [20, 1000, 20] };
    expect(Object.keys(esperado)).toEqual(Object.keys(MEDIDAS_COM_PADRAO));
    for (const [op, caixa] of Object.entries(esperado)) {
      const lados = ['cilindro', 'cone', 'esfera'].includes(op) ? { lados: 8 } : {};
      const perfil = op === 'extrusao' ? { perfil: [[0, 0], [0.02, 0], [0.02, 0.02], [0, 0.02]] } : {};
      expect(caixas(forma([[op, { origemId: 1, ...lados, ...perfil }], ['parte', { nome: 'x', sel: { tudo: true } }]])).map((x) => Math.round(x * 1000)), op).toEqual(caixa);
    }
  });

  it('a tabela curta do descrever diz onde a caixa começa, e a medida rápida não solta linha de progresso', async () => {
    const receita = { meta: { nome: 'prova' }, PASSOS: [['cubo', { origemId: 1, larg: 0.1, alt: 0.1, prof: 0.1, em: [0, -0.04, 0] }], ['parte', { nome: 'caixa', sel: { tudo: true } }]] };
    const linhas = [];
    const medir = (progressoDepoisDeMs) => descreverPecaReutilizavel({ peca: 'prova', modulo: { default: receita }, aoProgredir: (l) => linhas.push(l), progressoDepoisDeMs });
    const { stdout } = await medir(60000);
    expect(linhas).toEqual([]);
    expect(stdout).toMatch(/começa em \(x · y · z\)\ncaixa .* -0\.050000 · -0\.040000 · -0\.050000/);
    await medir(0);
    expect(linhas.length).toBeGreaterThan(0);
  });

  it('o aviso da rodada chega a quem mede uma peça, sem reprovar, e o que é só da guarda não', async () => {
    const acervo = async () => ({ reprovadas: [], esperando: [], avisos: [{ peca: 'balcao-liso', motivo: '1 MEDIDA(S) OMITIDA(S)', naRodada: true }, { peca: 'balcao-liso', motivo: 'só da guarda' }] });
    const medicao = await medirReceita('balcao-liso', { rodadas: [], conferirAcervoDaPeca: acervo });
    expect(medicao.passou).toBe(true);
    expect(linhasDeAviso(medicao)).toContain('aviso: 1 MEDIDA(S) OMITIDA(S)\n');
    expect(linhasDeAviso(medicao)).not.toContain('só da guarda');
  });
});
