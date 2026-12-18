/* campos-de-material.test.mjs — o gate do efeito de cada campo de material e da receita que lê valor de material, com os defeitos plantados.
 *
 * Plano da ferramenta de material, fatia 7 (item 6 do gate de saída): todo campo do schema tem efeito declarado, a declaração é
 * medida no adaptador e o comentário do adaptador bate com a tabela. Cada defeito plantado (campo sem declaração, declaração sem
 * campo, efeito trocado nos dois sentidos, comentário velho, receita que lê valor de material) tem de reprovar. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { CAMPOS } from '../../src/autoria/material-da-receita.js';
import { EFEITO_DOS_CAMPOS } from '../../src/autoria/adaptar-three.js';
import { avisoDaTrocaSobreMalha, conferirEfeitosDosCampos, leiturasDeMaterial } from './campos-de-material.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const FONTE = readFileSync(path.join(REPO, 'src/autoria/adaptar-three.js'), 'utf8');

describe('conferência dos efeitos dos campos', () => {
  it('o schema e o adaptador de hoje passam', () => {
    expect(conferirEfeitosDosCampos()).toEqual([]);
    expect(Object.keys(EFEITO_DOS_CAMPOS).sort()).toEqual(Object.keys(CAMPOS).sort());
  });

  it('campo plantado no schema sem declaração reprova', () => {
    const campos = { ...CAMPOS, cintilancia: { tipo: 'numero', min: 0, max: 1, padrao: 0 } };
    expect(conferirEfeitosDosCampos({ campos })).toContain("campo 'cintilancia' do schema sem declaração de efeito em EFEITO_DOS_CAMPOS");
  });

  it('declaração sem campo no schema reprova', () => {
    const efeitos = { ...EFEITO_DOS_CAMPOS, brilhoDoFloco: { efeito: 'traduzido' } };
    expect(conferirEfeitosDosCampos({ efeitos }).join('\n')).toMatch(/brilhoDoFloco', que o schema não tem/);
  });

  it('traduzido que não muda a cena reprova, e guardado que muda também', () => {
    const efeitos = { ...EFEITO_DOS_CAMPOS, semLuz: { efeito: 'traduzido' }, aspereza: { efeito: 'guardado', por: 'ninguém' } };
    const r = conferirEfeitosDosCampos({ efeitos }).join('\n');
    expect(r).toMatch(/'semLuz': declarado traduzido, mas mudar o valor não muda/);
    expect(r).toMatch(/'aspereza': declarado guardado, mas mudar o valor muda/);
  });

  it('o efeito dependente sem o campo de que depende reprova (asperezaDoVerniz sem verniz)', () => {
    const efeitos = { ...EFEITO_DOS_CAMPOS, asperezaDoVerniz: { efeito: 'traduzido' } };
    expect(conferirEfeitosDosCampos({ efeitos }).join('\n')).toMatch(/'asperezaDoVerniz': declarado traduzido/);
  });

  it('o comentário velho do adaptador reprova', () => {
    const velho = FONTE.replace(/(traduzido: .*), flocos, relevo$/m, '$1').replace(/(guardado: .*)$/m, '$1, flocos, relevo');
    expect(velho).not.toBe(FONTE);
    const r = conferirEfeitosDosCampos({ fonteDoAdaptador: velho }).join('\n');
    expect(r).toMatch(/lista em 'traduzido:'/);
    expect(r).toMatch(/lista em 'guardado:'/);
  });
});

describe('a receita que lê valor de material', () => {
  const fonte = (mapa) => (a) => mapa[path.basename(a)];
  const existe = (a) => ['receita.js', 'gerar.js', 'comum.js'].includes(path.basename(a));
  const raiz = path.join(REPO, 'tools/fixtures/plantada');

  it('a leitura num passo é achada, e a declaração e Object.keys não contam', () => {
    const lerFonte = fonte({
      'receita.js': [
        "import { BORRACHA } from './comum.js';",
        '/* MATERIAIS.pneu.cor no comentário não conta */',
        'export const MATERIAIS = { pneu: { cor: "#111111" }, roda: BORRACHA };',
        'const nomes = Object.keys(MATERIAIS);',
        "export const PASSOS = [['pincel', { cor: MATERIAIS.pneu.cor }]];",
      ].join('\n'),
      'comum.js': 'export const BORRACHA = { cor: "#222222" };',
    });
    const r = leiturasDeMaterial(path.join(raiz, 'receita.js'), { raiz, lerFonte, existe });
    expect(r).toEqual([{ arquivo: 'receita.js', linha: 5, trecho: "export const PASSOS = [['pincel', { cor: MATERIAIS.pneu.cor }]];" }]);
    expect(avisoDaTrocaSobreMalha(path.join(raiz, 'receita.js'), { raiz, lerFonte, existe })).toMatch(/receita\.js:5/);
  });

  it('a leitura por nome próprio e por índice, num módulo importado, é achada', () => {
    const lerFonte = fonte({
      'receita.js': "import { gerar } from './gerar.js';\nexport default { PASSOS: gerar(), MATERIAIS: TINTAS };",
      'gerar.js': "export default { MATERIAIS: TINTAS };\nexport const gerar = (usa) => [['pincel', { cor: TINTAS[usa].cor }]];",
    });
    expect(leiturasDeMaterial(path.join(raiz, 'receita.js'), { raiz, lerFonte, existe }).map((l) => `${l.arquivo}:${l.linha}`)).toEqual(['gerar.js:2']);
  });

  it('a receita sem leitura não avisa', () => {
    const lerFonte = fonte({ 'receita.js': 'export const MATERIAIS = { a: { cor: "#fff" } };\nexport default { MATERIAIS };' });
    expect(avisoDaTrocaSobreMalha(path.join(raiz, 'receita.js'), { raiz, lerFonte, existe })).toBeNull();
  });

  it('acha o caso real do acervo: a roda da empilhadeira põe a cor do material no pincel', () => {
    const r = leiturasDeMaterial(path.join(REPO, 'procedural/pecas/empilhadeira/partes/roda-traseira/receita.js'), { raiz: REPO });
    expect(r.map((l) => l.arquivo)).toContain('procedural/pecas/empilhadeira/partes/roda-dianteira/receita.js');
  });

  it('o furgão realista e a peça de prova dos materiais não leem valor de material', () => {
    for (const r of ['procedural/pecas/furgao-realista/receita.js', 'tools/fixtures/acervo/materiais-de-prova/receita.js']) {
      expect(leiturasDeMaterial(path.join(REPO, r), { raiz: REPO })).toEqual([]);
    }
  });
});
