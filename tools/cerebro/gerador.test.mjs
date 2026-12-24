/* A peça que sai de um gerador: a ficha curta com o contrato da família, e o aceite da pessoa que muda de lugar só para ela. As peças de prova
   nascem numa pasta temporária, com o passo que lança erro se alguém o executar.
 * ---
 * defeito: peça feita do zero que gera sem o aceite do alinhamento, peça de gerador que fecha sem a pessoa aceitar a forma, ficha curta que cresce ou que não traz o que a família aceita
 * escopo: [tools/cerebro/gerador.mjs, tools/cerebro/lugar.mjs, docs/modelar/cerebro/etapas/alinhar-gerador.md, docs/modelar/cerebro/etapas/alinhar.md, procedural/familias/]
 * camada: rapido
 * teto: 12
 * origem: plano a entrada do Cérebro para peça que sai de gerador, fatia 2, 2026-12-24
 * prova: tools/cerebro/gerador.test.mjs, caso "a peça de gerador com tudo pronto não fecha sem o aceite da forma"
 * --- */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { FAMILIAS } from '../../procedural/familias/index.js';
import { impressaoDasFontes } from '../modelar/rodada-de-modelagem.mjs';
import { rodar as rodarAlinhamento } from './alinhamento.mjs';
import { lugarDaPeca, rodar } from './lugar.mjs';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const RAIZ = mkdtempSync(join(tmpdir(), 'gerador-'));
afterAll(() => rmSync(RAIZ, { recursive: true, force: true }));
const pastaDe = (nome) => join(RAIZ, 'procedural/pecas', nome);
const gravar = (nome, arquivo, conteudo) => { const alvo = join(pastaDe(nome), arquivo); mkdirSync(dirname(alvo), { recursive: true }); writeFileSync(alvo, typeof conteudo === 'string' ? conteudo : JSON.stringify(conteudo)); };
/* a receita importa o registro de verdade, como a do exemplo da ficha */
const IMPORTA = `import { FAMILIAS } from '${join(REPO, 'procedural/familias/index.js')}';\n`;
const FECHADA = { passou: true, veredito: { formato: 'mecanifica.veredito-de-forma', versao: 1, alvo: 'referencias/alvo.md', nota: 9, defeitos: [], observacao: 'prova' } };

function peca(nome, { familia = 'mola', tecnicas = [['familia'], ['familia', 'acabamento']], importa = true, pedido = 'uma mola de 80 mm', partes = ['corpo', 'ponta'], semRodada = null, rodada = null, decisao = null, escala = 80 } = {}) {
  gravar(nome, 'receita.js', `${importa ? IMPORTA : ''}export default {
  PLANO: {
    objeto: 'peça de prova do caminho de gerador', referencias: ['referencias/alvo.md'], escala: { medida: 'comprimento', milimetros: ${escala} },
    ${familia ? `familiaProcedural: '${familia}',` : ''}
    partes: ${JSON.stringify(partes.map((p, i) => ({ nome: p, forma: `forma de prova da parte ${p}`, tecnica: 'a que a família usa', ...(tecnicas[i] ? { tecnicas: tecnicas[i] } : {}) })))},
    criteriosDeReprovacao: ['a mola não tem o comprimento pedido'],
  },
  PASSOS: ${JSON.stringify(partes)}.map((nome) => ['parte', { nome, get args() { throw new Error('a ferramenta do lugar executou o passo'); } }]),
};\n`);
  if (pedido !== null) gravar(nome, 'referencias/alvo.md', pedido);
  const { sha256 } = impressaoDasFontes(join(pastaDe(nome), 'receita.js'));
  if (rodada) gravar(nome, 'rodadas/rodada-01.json', { formato: 'mecanifica.rodada-de-modelagem', versao: 1, peca: nome, numero: 1, registradaEm: '2026-12-24T10:00:00.000Z', medidas: { passou: rodada.passou, relatorio: 'prova' }, partes: partes.map((p) => ({ nome: p, confere: true, observacao: '' })),
    receita: { sha256, fontes: sha256, diferenca: { primeira: true, removidas: 0, acrescentadas: 0, linhas: [] } }, ...(rodada.veredito ? { veredito: rodada.veredito } : {}) });
  if (decisao) gravar(nome, 'rodadas/decisoes-da-pessoa.json', { formato: 'mecanifica.decisoes-da-pessoa', versao: 2, peca: nome, decisoes: [{ rodada: 1, decisao: 'Prova, 2026-12-24: palavras da pessoa', gravadaEm: '2026-12-24T11:00:00.000Z', efeito: decisao }] });
  if (semRodada) gravar(nome, 'rodadas/sem-rodada.json', { receita: sha256, por: 'Prova, 2026-12-24: segue sem rodada', motivo: 'peça de prova', ...semRodada });
  return nome;
}
const lugarDe = (nome) => lugarDaPeca(nome, { raiz: RAIZ });
const onde = async (nome) => { const l = await lugarDe(nome); return [l.lugar, l.regra]; };
const bytes = (texto) => Buffer.byteLength(texto);

describe('o lugar da peça de gerador', () => {
  it('a peça de gerador gera e mede sem o aceite, e a feita do zero continua parada em alinhar', async () => {
    expect(await onde(peca('de-gerador'))).toEqual(['criticar', 8]);
    /* o defeito plantado: a mesma peça sem o que a faz de gerador, uma coisa por vez */
    const paradas = {
      'do-zero': { familia: null, tecnicas: [['primitivas'], ['revolucao']] },
      'familia-que-nao-existe': { familia: 'suv' },
      'com-parte-a-mao': { tecnicas: [['familia'], ['primitivas']] },
      'so-diz-que-e': { importa: false },
    };
    for (const [nome, mudanca] of Object.entries(paradas)) {
      expect(await onde(peca(nome, mudanca)), nome).toEqual(['alinhar', 2]);
      gravar(nome, 'ALINHAMENTO.md', '# P\n\n## Medidas\n\n| M | mm |\n| --- | --- |\n| a | 80 |\n\n## Partes\n\nPeça única.\n\n## Aceite\n');
      expect(await onde(nome), nome).toEqual(['alinhar', 3]);
      expect(await onde(peca(nome, { ...mudanca, rodada: FECHADA })), nome).toEqual(['situacao-irregular', 1]);
    }
  });

  it('o pedido escrito, as técnicas e o PLANO completo continuam obrigatórios, com a ficha curta', async () => {
    const casos = [['sem-pedido', { pedido: null }, 'referencias/alvo.md'], ['pedido-vazio', { pedido: ' \n' }, 'referencias/alvo.md'], ['sem-tecnicas', { tecnicas: [['familia']] }, '`tecnicas` de `ponta`'], ['sem-escala', { escala: 0 }, 'o PLANO completo']];
    for (const [nome, mudanca, falta] of casos) {
      const l = await lugarDe(peca(nome, mudanca));
      expect([l.lugar, l.regra], nome).toEqual(['alinhar', 2]);
      expect(l.falta, nome).toContain(falta);
      expect(l.ficha.arquivo, nome).toMatch(/alinhar-gerador\.md$/);
      expect(l.ficha.texto, nome).not.toContain('{{');
    }
  });

  it('a peça de gerador com tudo pronto não fecha sem o aceite da forma', async () => {
    expect(await onde(peca('pronta', { rodada: FECHADA }))).toEqual(['decidir', 9]);
    expect(await onde(peca('pausada', { rodada: FECHADA, decisao: 'pausa' }))).toEqual(['decidir', 9]);
    expect(await onde(peca('aceita', { rodada: FECHADA, decisao: 'aceita' }))).toEqual(['fechada', 13]);
    /* dispensar a rodada não é aceitar a forma */
    const l = await lugarDe(peca('sem-rodada', { semRodada: {} }));
    expect([l.lugar, l.regra]).toEqual(['decidir', 9]);
    expect(l.falta).toContain('o aceite da pessoa à forma, vendo a imagem');
    expect(l.ficha.texto).toContain('caso: a receita ficou sem rodada, e falta a pessoa aceitar a forma');
    expect(await onde(peca('sem-rodada-aceita', { semRodada: { decisao: { decisao: 'Prova, 2026-12-24: vi e aceito', efeito: 'aceita', gravadaEm: '2026-12-24T12:00:00.000Z' } } }))).toEqual(['fechada', 13]);
  });

  it('npm run alinhamento não grava aceite antes da imagem na peça de gerador', async () => {
    const r = await rodarAlinhamento([peca('aceite-cedo'), '--aceite', 'Fulana, 2026-12-24: pode'], { raiz: RAIZ, agora: '2026-12-24T12:00:00.000Z' });
    expect(r).toMatchObject({ codigo: 2, texto: expect.stringContaining('o aceite dela é o da forma') });
  });
});

describe('a ficha curta', () => {
  const pedir = (...args) => rodar(['peca-que-nao-existe', ...args]);

  it('cabe em 4.000 bytes em toda família, com as formas e as faixas do contrato', async () => {
    for (const { contrato } of FAMILIAS) {
      const { codigo, texto } = await pedir('--nova', `--familia=${contrato.id}`);
      expect(codigo, contrato.id).toBe(0);
      expect(bytes(texto), contrato.id).toBeLessThanOrEqual(4000);
      expect(texto, contrato.id).not.toContain('{{');
      for (const perfil of Object.keys(contrato.perfis ?? {})) expect(texto, contrato.id).toContain(perfil);
      expect(texto, contrato.id).toMatch(/medidas principais, em mm: \w+ de [\d.]+ a [\d.]+/);
    }
    const { texto } = await pedir('--nova', '--familia=carro-lowpoly');
    const { comprimento } = FAMILIAS.find((f) => f.contrato.id === 'carro-lowpoly').contrato.parametros;
    expect(texto).toContain(`comprimento de ${comprimento.minimo} a ${comprimento.maximo}; largura de`);
    expect(texto).toContain('perfilDaTraseira (tres-volumes, hatch, perua)');
  });

  it('a ficha geral ganhou até 300 bytes, com os geradores e o que faz quem está sem a pessoa', async () => {
    const { texto } = await pedir('--nova');
    /* 10.540 bytes com um nome de 15 letras, medidos em 2026-12-24 */
    const comONome = (await rodar(['carro-inventado', '--nova'])).texto;
    expect(bytes(comONome)).toBeLessThanOrEqual(10_540 + 300);
    expect(texto).toContain('`npm run familia -- ver`');
    expect(texto).toContain('`npm run lugar -- peca-que-nao-existe --nova --familia=<id>`');
    for (const t of [texto, (await pedir('--nova', '--familia=mola')).texto]) expect(t).toMatch(/Sem a pessoa por perto.*`## Decisões que dependem da pessoa`/);
  });

  it('a família que não existe é recusada com as que existem, e --familia só vale com --nova', async () => {
    const ruim = await pedir('--nova', '--familia=suv');
    expect(ruim.codigo).toBe(2);
    for (const { contrato } of FAMILIAS) expect(ruim.texto).toContain(contrato.id);
    expect(await rodar(['de-gerador', '--familia=mola'], { raiz: RAIZ })).toMatchObject({ codigo: 2, texto: expect.stringContaining('familiaProcedural') });
    expect((await rodar(['--familia=mola'])).codigo).toBe(2);
  });

  it('o exemplo que a ficha manda usar vira peça de gerador só com a troca dos imports', async () => {
    const exemplo = readFileSync(join(REPO, 'procedural/familias/exemplo/receita.js'), 'utf8').replace("'../index.js'", `'${join(REPO, 'procedural/familias/index.js')}'`).replace("'../../nucleo/", `'${join(REPO, 'procedural/nucleo')}/`);
    gravar('do-exemplo', 'receita.js', exemplo);
    gravar('do-exemplo', 'referencias/alvo.md', 'um forninho');
    expect(await onde('do-exemplo')).toEqual(['criticar', 8]);
  });
});
