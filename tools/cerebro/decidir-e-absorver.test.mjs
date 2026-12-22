/* As ferramentas das fichas de `decidir`, `criticar` e `absorver-ajuste`: a folha lado a lado sai do pacote da receita que a rodada julgou,
   o ajuste só se dá por absorvido quando a receita chega e o parâmetro novo diz de onde veio, e a declaração sem rodada grava a receita de hoje.
 * ---
 * defeito: folha de decisão feita com o pacote de outra receita, ajuste marcado como absorvido sem a forma ter chegado ou com número sem origem, declaração sem rodada gravada com a receita errada
 * escopo: [tools/cerebro/folha-da-decisao.mjs, tools/modelar/absorver-ajuste.mjs, tools/modelar/rodada-de-modelagem.mjs]
 * camada: rapido
 * teto: 12
 * origem: plano cérebro por etapa e técnica, fatia 4, 2026-12-22
 * prova: tools/cerebro/decidir-e-absorver.test.mjs, caso "só grava quando a forma chega e o parâmetro novo tem origem"
 * --- */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import sharp from 'sharp';
import { afterAll, describe, expect, it } from 'vitest';
import { capturarAlvo } from '../../src/autoria/alvo-do-ajuste.js';
import { executarReceita } from '../../src/autoria/executar-receita.js';
import { rodar as absorver } from '../modelar/absorver-ajuste.mjs';
import { gravarSemRodada, impressaoDasFontes } from '../modelar/rodada-de-modelagem.mjs';
import { pastaDaRodada } from '../modelar/vistas-de-superficie.mjs';
import { montarFolha, pacoteDaRodada, referenciasDaFolha } from './folha-da-decisao.mjs';

/* a receita só se resolve dentro do repositório; `out/` não é versionada */
mkdirSync('tools/bancadas/out', { recursive: true });
const AREA = mkdtempSync(resolve('tools/bancadas/out/decidir-'));
afterAll(() => rmSync(AREA, { recursive: true, force: true }));
const png = (cor, largura = 40, altura = 20) => sharp({ create: { width: largura, height: altura, channels: 3, background: cor } }).png().toBuffer();
const gravar = (caminho, conteudo) => { mkdirSync(resolve(caminho, '..'), { recursive: true }); writeFileSync(caminho, typeof conteudo === 'string' || Buffer.isBuffer(conteudo) ? conteudo : JSON.stringify(conteudo)); return caminho; };

describe('a folha da decisão', () => {
  it('usa o pacote mais novo da receita da rodada, e recusa quando só há o de outra receita', () => {
    const base = join(AREA, 'pacotes');
    const pacote = (n, receita) => gravar(join(pastaDaRodada('caixa', base), `rodada-0${n}/pacote.json`), { receita, imagens: [{ arquivo: `${n}.png`, tipo: 'conjunto', vista: 'frontal' }] });
    pacote(1, 'sha256:a'); pacote(2, 'sha256:a'); pacote(3, 'sha256:b');
    expect(pacoteDaRodada('caixa', { numero: 2, receita: { sha256: 'sha256:a' } }, { base }).imagens[0].arquivo).toBe('2.png');
    expect(() => pacoteDaRodada('caixa', { numero: 4, receita: { sha256: 'sha256:c' } }, { base })).toThrow('gere-o com `npm run vistas:critica -- caixa`');
  });

  it('a referência é a de papel principal da pasta do objeto; sem papéis, a imagem que o PLANO cita; a que falta no disco é dita', async () => {
    const objeto = join(AREA, 'objeto');
    const receita = join(objeto, 'partes/corpo/receita.js');
    gravar(join(objeto, 'referencias/lado.png'), await png('#ff0000'));
    gravar(join(objeto, 'referencias/papeis.json'), { imagens: { lado: { papel: 'principal' }, outra: { papel: 'apoio', motivo: 'mostra o fundo' } } });
    expect(referenciasDaFolha(receita, null)).toEqual({ imagens: [join(objeto, 'referencias/lado.png')], faltam: [] });
    const soApoio = join(AREA, 'so-apoio/receita.js');
    gravar(join(AREA, 'so-apoio/referencias/foto.png'), await png('#ff0000'));
    gravar(join(AREA, 'so-apoio/referencias/papeis.json'), { imagens: { foto: { papel: 'apoio', motivo: 'mostra a forma' } } });
    expect(referenciasDaFolha(soApoio, { referencias: ['referencias/foto.png'] }).imagens).toEqual([join(AREA, 'so-apoio/referencias/foto.png')]);
    const avulsa = join(AREA, 'avulsa/receita.js');
    gravar(join(AREA, 'avulsa/referencias/foto.png'), await png('#ff0000'));
    expect(referenciasDaFolha(avulsa, { referencias: ['referencias/alvo.md', 'referencias/foto.png', 'locais/sumiu.jpg'] }))
      .toEqual({ imagens: [join(AREA, 'avulsa/referencias/foto.png')], faltam: [join(AREA, 'avulsa/locais/sumiu.jpg')] });
  });

  it('a primeira célula é a referência e a segunda, à direita dela, a vista, cada uma inteira', async () => {
    const arquivo = async (nome, cor) => ({ arquivo: gravar(join(AREA, `${nome}.png`), await png(cor)), texto: nome });
    const itens = [await arquivo('referencia', '#ff0000'), ...await Promise.all(['a', 'b', 'c'].map((n) => arquivo(n, '#0000ff')))];
    const folha = sharp(await montarFolha(itens));
    const { width, height } = await folha.metadata();
    expect([width, height]).toEqual([12 + 3 * 572, 12 + 2 * 466]);
    const cor = async (x, y) => [...await folha.clone().extract({ left: x, top: y, width: 1, height: 1 }).raw().toBuffer()].slice(0, 3);
    const meio = (coluna, linha) => [12 + coluna * 572 + 280, 12 + linha * 466 + 34 + 210];
    expect(await cor(...meio(0, 0))).toEqual([255, 0, 0]);
    for (const [c, l] of [[1, 0], [2, 0], [0, 1]]) expect(await cor(...meio(c, l))).toEqual([0, 0, 255]);
    expect(await cor(...meio(1, 1))).toEqual([255, 255, 255]);
  });
});

describe('a absorção do ajuste', () => {
  const textoDaReceita = (altura, extra = '') => `export const PARAMS = { altura: ${altura}${extra} };
export default { PARAMS, PASSOS: [['cubo', { origemId: 1, larg: 0.1, alt: PARAMS.altura, prof: 0.1 }], ['parte', { nome: 'corpo', sel: { origem: { op: 'cubo', id: 1 } } }]] };
`;
  const rodar = (...args) => absorver(args);

  it('só grava quando a forma chega e o parâmetro novo tem origem', async () => {
    const pasta = join(AREA, 'puxada');
    const receita = gravar(join(pasta, 'receita.js'), textoDaReceita(0.1));
    gravar(join(pasta, 'rodadas/receita-01.js'), textoDaReceita(0.1));
    const nome = relative(process.cwd(), receita);
    const alvo = gravar(join(AREA, 'alvo/receita.js'), textoDaReceita(0.12));
    const baixado = gravar(join(AREA, 'ajuste-puxada.json'), { ...capturarAlvo(executarReceita((await import(alvo)).default).neutro, { peca: 'puxada' }), receitaDeOrigem: nome });

    const semPartes = gravar(join(AREA, 'ajuste-vazio.json'), { formato: 'mecanifica.alvo-do-ajuste/1', peca: 'puxada', toleranciaMm: 0.5, partes: [] });
    expect(await rodar(semPartes, `--receita=${nome}`)).toMatchObject({ codigo: 2, texto: expect.stringContaining('não declara parte nenhuma') });
    expect(await rodar(baixado, `--receita=${nome}`, '--gravar')).toMatchObject({ codigo: 2, texto: expect.stringContaining('--guardar') });
    const deOutra = gravar(join(AREA, 'ajuste-de-outra.json'), { ...JSON.parse(readFileSync(baixado, 'utf8')), peca: 'garrafa-de-vidro' });
    expect(await rodar(deOutra, `--receita=${nome}`, '--guardar')).toMatchObject({ codigo: 2, texto: expect.stringContaining("o ajuste é da peça 'garrafa-de-vidro'") });
    expect(await rodar(baixado, `--receita=${nome}`, '--guardar')).toMatchObject({ codigo: 0 });
    const guardado = join(pasta, 'rodadas/ajustes/ajuste-01.json');
    expect(JSON.parse(readFileSync(guardado, 'utf8'))).toEqual(JSON.parse(readFileSync(baixado, 'utf8')));
    expect(await rodar(baixado, `--receita=${nome}`, '--guardar')).toMatchObject({ codigo: 2, texto: expect.stringContaining('já está guardado em rodadas/ajustes/ajuste-01.json') });

    const absorvido = () => JSON.parse(readFileSync(guardado, 'utf8')).absorvidoPor;
    expect(await rodar(guardado, `--receita=${nome}`, '--gravar')).toMatchObject({ codigo: 1, texto: expect.stringMatching(/NÃO CHEGOU[\s\S]*nada foi gravado/) });
    /* a receita reescrita no próprio arquivo é a que o ajuste cita; o parâmetro novo aparece contra a cópia da última rodada */
    gravar(receita, textoDaReceita(0.12, ', recuo: 0.003'));
    expect(await rodar(guardado, `--receita=${nome}`, '--gravar')).toMatchObject({ codigo: 1, texto: expect.stringMatching(/'recuo' é novo e não diz de onde veio[\s\S]*CHEGOU/) });
    expect(absorvido()).toBeUndefined();
    gravar(receita, textoDaReceita(0.12));
    expect(await rodar(guardado, `--receita=${nome}`)).toMatchObject({ codigo: 0 });
    expect(absorvido()).toBeUndefined();
    expect(await rodar(guardado, `--receita=${nome}`, '--gravar')).toMatchObject({ codigo: 0 });
    expect(absorvido()).toBe(impressaoDasFontes(receita).sha256);
  });
});

describe('a declaração sem rodada', () => {
  it('grava a impressão da receita de hoje, recusa a segunda e não deixa gravado o texto que não se lê', async () => {
    const receita = gravar(join(AREA, 'declarada/receita.js'), 'export default {};\n');
    const pasta = join(AREA, 'declarada/rodadas');
    const arquivo = join(pasta, 'sem-rodada.json');
    const opcoes = { receita, pasta, agora: '2026-12-22T12:00:00.000Z' };
    await expect(gravarSemRodada('declarada', { por: 'pode seguir', motivo: 'só o texto mudou' }, opcoes)).rejects.toThrow('Nada foi gravado');
    expect(existsSync(arquivo)).toBe(false);
    const por = 'Prova, 2026-12-22: pode seguir assim';
    await gravarSemRodada('declarada', { por, motivo: 'só o texto mudou' }, opcoes);
    expect(JSON.parse(readFileSync(arquivo, 'utf8'))).toEqual({ receita: impressaoDasFontes(receita).sha256, por, motivo: 'só o texto mudou' });
    await expect(gravarSemRodada('declarada', { por, motivo: 'de novo' }, opcoes)).rejects.toThrow('já está declarada');
    writeFileSync(receita, 'export default { PASSOS: [] };\n');
    await gravarSemRodada('declarada', { por, motivo: 'a receita mudou, e a pessoa declarou de novo' }, opcoes);
    expect(JSON.parse(readFileSync(arquivo, 'utf8')).receita).toBe(impressaoDasFontes(receita).sha256);
  });
});
