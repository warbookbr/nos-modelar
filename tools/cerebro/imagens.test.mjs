/* As imagens de referência nas regras 2 e 4 do lugar e na ficha do modelador, em objetos simulados numa pasta temporária.
 * ---
 * defeito: aceite gravado com imagem sem papel, referência dada por pronta com o contorno ou a prancha sem fechamento, prancha antiga que volta a `referencia`, ficha sem a prancha, os contornos ou o eixo da vista
 * escopo: [tools/cerebro/imagens.mjs, tools/cerebro/lugar.mjs, docs/modelar/cerebro/]
 * camada: rapido
 * teto: 6
 * origem: reflexão do caminho com imagem do plano cérebro por etapa e técnica, 2026-12-21
 * prova: tools/cerebro/imagens.test.mjs, caso "a prancha só fecha a etapa com as rodadas fechadas, e a antiga vale pelo arquivo"
 * --- */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { rodar as rodarAlinhamento } from './alinhamento.mjs';
import { lugarDaPeca } from './lugar.mjs';

const RAIZ = mkdtempSync(join(tmpdir(), 'imagens-'));
afterAll(() => rmSync(RAIZ, { recursive: true, force: true }));

const PLANO = { objeto: 'peça de prova das imagens', referencias: ['referencias/lateral.png', 'referencias/alvo.md'], escala: { medida: 'altura', milimetros: 100 },
  partes: [{ nome: 'base', forma: 'caixa reta de prova, parte base', tecnica: 'cubo no chão', tecnicas: ['primitivas'] }], criteriosDeReprovacao: ['a base não assenta no chão'] };
const papel = (imagens) => ({ 'referencias/papeis.json': { imagens } });
const PRINCIPAL = papel({ lateral: { papel: 'principal' } });
function gravar(nome, arquivos) {
  for (const [arquivo, conteudo] of Object.entries(arquivos)) {
    const alvo = join(RAIZ, 'procedural/pecas', nome, arquivo);
    mkdirSync(dirname(alvo), { recursive: true });
    writeFileSync(alvo, typeof conteudo === 'string' ? conteudo : JSON.stringify(conteudo));
  }
  return nome;
}
const peca = (nome, arquivos = {}, { aceite = true, plano = PLANO } = {}) => gravar(nome, {
  'receita.js': `export default { PLANO: ${JSON.stringify(plano)}, TOPO: { origem: 'centro da base no chão' }, contatos: [], PASSOS: [] };\n`,
  'ALINHAMENTO.md': `# P\n\n## Medidas\n\n| Medida | Milímetros | Fonte |\n| --- | --- | --- |\n| altura | 100 | prova |\n\n## Partes\n\n1. A peça única, \`prova\`.\n\n## Aceite\n\n${aceite ? '- alinhamento: aceito pela pessoa em 2026-12-21, "pode seguir"\n' : ''}`,
  ...arquivos,
});
const lugar = (nome, mais = {}) => lugarDaPeca(nome, { raiz: RAIZ, ...mais });
const rodada = (nota) => ({ numero: 1, regioes: {}, julgado: {}, veredito: { alvo: 'lateral.png', nota, defeitos: nota >= 9 ? [] : [{ parte: 'base', tipo: 'cota', onde: 'embaixo', sentido: 'sobreposta', evidencia: 'prova' }] } });

describe('as imagens nas regras do lugar', () => {
  it('antes do aceite a imagem sem papel falta, também a que o PLANO cita de locais/; a imagem de um esboço e a peça já aceita não', async () => {
    peca('sem-papel', { 'referencias/lateral.png': '', 'referencias/opcoes.png': '', 'referencias/opcoes.esboco.json': {} }, { aceite: false });
    expect(await lugar('sem-papel')).toMatchObject({ lugar: 'alinhar', regra: 2, falta: 'o papel de `lateral.png` em referencias/papeis.json' });
    const aceite = () => rodarAlinhamento(['sem-papel', '--aceite', 'Fulana, 2026-12-21: pode'], { raiz: RAIZ, agora: '2026-12-21T12:00:00.000Z' });
    expect(await aceite()).toMatchObject({ codigo: 2, texto: expect.stringContaining('antes do aceite falta o papel de `lateral.png`') });
    gravar('sem-papel', PRINCIPAL);
    expect(await aceite()).toMatchObject({ codigo: 0, texto: expect.stringContaining('lugar: referencia (regra 4)') });
    expect((await lugar(peca('so-em-locais', {}, { aceite: false, plano: { ...PLANO, referencias: ['referencias/locais/frente.jpg'] } }))).falta).toBe('o papel de `frente.jpg` em referencias/papeis.json');
    expect(await lugar(peca('ja-aceita', { 'referencias/lateral.png': '' }))).toMatchObject({ lugar: 'modelar-parte', regra: 7 });
  });

  it('a prancha só fecha a etapa com as rodadas fechadas, e a antiga vale pelo arquivo', async () => {
    const nome = peca('com-rodadas', { ...PRINCIPAL, 'referencias/lateral.regioes.json': {}, 'referencias/lateral.prancha.json': {}, 'referencias/lateral.prancha.png': '' });
    expect(await lugar(nome)).toMatchObject({ regra: 4, falta: expect.stringMatching(/^o fechamento do contorno .*nenhuma rodada ainda.*npm run contorno -- --regioes=procedural\/pecas\/com-rodadas\/referencias\/lateral\.regioes\.json --acao$/) });
    gravar(nome, { 'referencias/lateral.regioes.rodadas/rodada-01.json': rodada(9) });
    expect((await lugar(nome)).falta).toMatch(/^o fechamento da prancha .*nenhuma rodada ainda/);
    gravar(nome, { 'referencias/lateral.prancha.rodadas/rodada-01.json': rodada(7) });
    expect(await lugar(nome)).toMatchObject({ regra: 4, falta: expect.stringContaining('nota 7 na rodada 1') });
    gravar(nome, { 'referencias/lateral.prancha.rodadas/aceite.json': { por: 'Fulana, 2026-12-21: serve' } });
    expect(await lugar(nome)).toMatchObject({ lugar: 'modelar-parte', regra: 7 });
    for (const [antiga, arquivos] of [['a-mao', { 'referencias/lateral.prancha.mjs': '', 'referencias/lateral.prancha.svg': '' }], ['sem-escolhas', { 'referencias/lateral.prancha.svg': '' }]]) {
      expect(await lugar(peca(antiga, { ...PRINCIPAL, ...arquivos })), antiga).toMatchObject({ lugar: 'modelar-parte', regra: 7 });
    }
    expect((await lugar(peca('sem-prancha', PRINCIPAL))).falta).toContain('a prancha da referência principal lateral');
  });
});

describe('as imagens na ficha do modelador', () => {
  it('a principal vem primeiro, com a prancha, os contornos, a escala e o eixo; a substituída não aparece', async () => {
    const nome = peca('ficha', {
      ...papel({ antiga: { papel: 'substituida', por: 'lateral', motivo: 'velha' }, frente: { papel: 'apoio', motivo: 'mostra a largura' }, lateral: { papel: 'principal' } }),
      'referencias/lateral.png': '', 'referencias/frente.png': '', 'referencias/antiga.png': '', 'referencias/lateral.prancha.png': '',
      'referencias/lateral.contornos.json': { mmPorPx: 0.5, regioes: { base: { contornoMm: [[0, 0], [1, 0], [1, 1]] } } },
    });
    const { ficha } = await lugar(nome, { papel: 'modelador' });
    const [estado] = ficha.texto.split('## As decisões em vigor');
    expect(estado).toContain('- origem da peça: centro da base no chão');
    expect(estado).toContain('- outras referências, a partir da pasta da receita: `referencias/alvo.md`');
    expect(estado).toContain('- `lateral`, principal: `lateral.png`; prancha `lateral.prancha.png`; contornos `lateral.contornos.json`, 0,5 mm por pixel; na vista lateral, a direita da imagem é +z e o alto é +y\n- o contorno de `base` em `lateral`: `regioes.base.contornoMm`');
    expect(estado).toContain('- `frente`, apoio (mostra a largura): `frente.png`');
    expect(estado.indexOf('`lateral`, principal')).toBeLessThan(estado.indexOf('`frente`, apoio'));
    expect(estado).not.toContain('antiga');
  });

  it('o estado diz quem fechou o contorno e a prancha, para os dois papéis, e que o registro antigo não diz; o lugar referencia aponta as skills', async () => {
    const nome = peca('quem-fechou', { ...PRINCIPAL, 'referencias/lateral.regioes.json': {}, 'referencias/lateral.prancha.json': {}, 'referencias/lateral.prancha.png': '' });
    expect((await lugar(nome)).semFicha).toMatch(/^a ficha de referencia ainda não existe; siga as skills, nesta ordem: contorno-da-imagem \(.+\), que .+; prancha-dos-contornos \(.+\), que /);
    gravar(nome, { 'referencias/lateral.regioes.rodadas/rodada-01.json': rodada(9), 'referencias/lateral.prancha.rodadas/rodada-01.json': { ...rodada(9), por: 'veredito simulado' } });
    for (const papelDaFicha of ['modelador', 'quem-conduz']) {
      const { texto } = (await lugar(nome, { papel: papelDaFicha })).ficha;
      expect(texto).toContain('- fechamento do contorno de `lateral`: nota 9 na rodada 1; o registro não diz quem julgou\n');
      expect(texto).toContain('- fechamento da prancha de `lateral`: nota 9 na rodada 1, por veredito simulado\n');
    }
  });

  it('sem imagem, a ficha não ganha o bloco', async () => {
    const { ficha } = await lugar(peca('sem-imagem', {}, { plano: { ...PLANO, referencias: ['referencias/alvo.md'] } }), { papel: 'modelador' });
    expect(ficha.texto).toContain('- referências, a partir da pasta da receita: `referencias/alvo.md`');
    expect(ficha.texto).not.toMatch(/As imagens, em|outras referências/);
  });
});
