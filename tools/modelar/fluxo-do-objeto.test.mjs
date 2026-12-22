/* fluxo-do-objeto.test.mjs — o passo do objeto e o próximo comando de cada peça, em fixtures montadas num diretório temporário, sem
 * executar receita nenhuma. */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { acaoSemMedir, acusacaoSemRodada, emTexto, fluxoDoObjeto, lerAceites, lerDeclaracaoSemRodada, moduloComum, partesDoAlinhamento, partesSemRodadaNoEnvio, rodar } from './fluxo-do-objeto.mjs';
import { FORMATO_DE_QUEM } from '../../src/autoria/laco-de-modelagem.js';
import { gravarRodada, impressaoDasFontes, lerRodadas } from './rodada-de-modelagem.mjs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

const raiz = mkdtempSync(join(tmpdir(), 'fluxo-do-objeto-'));
afterAll(() => rmSync(raiz, { recursive: true, force: true }));

const ALINHAMENTO = '# Objeto\n\n## Medidas (TABELA, em mm)\n\n| cota | valor |\n|---|---|\n| altura | 100 |\n\n## Partes\n\n- a, b, c, d\n';
const ACEITE = '\n## Aceite\n\n- alinhamento: aceito pela pessoa em 2026-11-11, "pode seguir".\n- rascunho: aceito pela pessoa em 2026-11-11, "a forma é essa".\n';
const escrever = (caminho, texto) => { mkdirSync(join(caminho, '..'), { recursive: true }); writeFileSync(caminho, texto, 'utf8'); };
const veredito = (defeitos) => ({
  alvo: 'referencias/lado.png', nota: defeitos.length ? 6 : 9, observacao: 'a silhueta geral bate com a referência de lado',
  defeitos: defeitos.map((onde) => ({ parte: 'corpo', tipo: 'comprimento', sentido: 'menor', onde, evidencia: 'na vista lateral a linha do alvo passa por fora' })),
});
const readFileSyncDe = (c) => readFileSync(c, 'utf8');
const RECEITA = (nome) => `export default { nome: '${nome}' };\n`;
const rodadaDe = (pasta, nome, receita, defeitos) => gravarRodada(`obj-de-prova/${nome}`, {
  partes: [{ nome: 'corpo', confere: true }], medidas: { passou: true, relatorio: 'ok' }, veredito: veredito(defeitos), notaDePassagem: 'nota',
}, { pasta: join(pasta, 'partes', nome, 'rodadas'), receitaTexto: receita, agora: () => '2026-11-11T00:00:00.000Z' });

function objetoDeProva(nome) {
  const pasta = join(raiz, nome, 'obj-de-prova');
  mkdirSync(pasta, { recursive: true });
  return pasta;
}

describe('o passo do objeto antes das receitas', () => {
  it('sem nada é o alinhamento; com ele, as referências; com elas, o rascunho e a conferência', async () => {
    const pasta = objetoDeProva('cedo');
    let f = await fluxoDoObjeto(pasta);
    expect(f.passo).toEqual({ numero: 1, nome: 'alinhamento' });
    expect(f.passos[0].falta).toEqual(['ALINHAMENTO.md']);
    escrever(join(pasta, 'ALINHAMENTO.md'), '# Objeto\n\nsem tabela\n');
    f = await fluxoDoObjeto(pasta);
    expect(f.passos[0].falta).toHaveLength(2);
    escrever(join(pasta, 'ALINHAMENTO.md'), ALINHAMENTO);
    f = await fluxoDoObjeto(pasta);
    expect(f.passo.nome).toBe('referencias');
    escrever(join(pasta, 'referencias', 'lado.png'), 'png');
    f = await fluxoDoObjeto(pasta);
    expect(f.passo.nome).toBe('rascunho');
    expect(f.passos[2].falta[0]).toMatch(/o rascunho/);
    escrever(join(pasta, 'referencias', 'corpo.esboco.mjs'), 'export default {};\n');
    f = await fluxoDoObjeto(pasta);
    expect(f.passos[2].falta[0]).toMatch(/a conferência do rascunho/);
    expect(f.comandos[0]).toMatch(/^escrever .*corpo\.conferir\.json com "objeto", "cores", "partes"/);
    expect(f.comandos[1]).toMatch(/^npm run conferir:vistas -- \S*corpo\.esboco\.mjs --config=\S*corpo\.conferir\.json --saida=\S*obj-de-prova\/conferencia\/corpo --captura=rapida,/);
    escrever(join(pasta, 'referencias', 'corpo.conferir.json'), '{}\n');
    f = await fluxoDoObjeto(pasta);
    expect(f.passo.nome).toBe('receitas');
    expect(f.passos[2]).toMatchObject({ estado: 'ressalva', feito: true });
    expect(f.passos[3].falta[0]).toMatch(/as receitas/);
    expect(f.comandos).toHaveLength(1);
    expect(f.comandos[0]).toMatch(/^levar o rascunho conferido à receita, uma peça por vez: npm run comecar -- modelar\/peca\/nova, .*skill criar-peca/);
  });
});

describe('o objeto novo, antes de a pasta existir', () => {
  const acervo = join(raiz, 'acervo');
  mkdirSync(acervo, { recursive: true });
  const json = async (args) => { const r = await rodar([...args, '--json'], { acervo }); expect(r.codigo).toBe(0); return JSON.parse(r.texto); };
  const doAlinhamento = (f) => {
    expect(f.passo).toEqual({ numero: 1, nome: 'alinhamento' });
    expect(f.comandos.find((c) => c.includes('skill alinhar-modelagem'))).toMatch(/ALINHAMENTO\.md com o objeto .*escala.*tabela de medidas.*fonte de cada medida.*"Partes" com a ordem de montagem.*juntas.*o que reprova/);
    /* o agora é só o alinhamento: as referências e o rascunho são de passos seguintes */
    expect(f.comandos.some((c) => /referencias\/ |esboco|--sem-cores/.test(c))).toBe(false);
  };

  it('a pasta inexistente no acervo, pelo nome ou pelo caminho, é o passo 1 com o que criar', async () => {
    const pelo = await json(['carrinho']);
    doAlinhamento(pelo);
    expect(pelo).toMatchObject({ objeto: 'carrinho', existe: false, pecas: [] });
    expect(pelo.comandos[0]).toMatch(/^criar a pasta \S*carrinho\/$/);
    expect(await json([join(acervo, 'carrinho')])).toEqual(pelo);
    expect(emTexto(pelo).split('\n')[0]).toMatch(/passo 1 de 6, alinhamento$/);
  });

  it('a pasta vazia é o passo 1 sem pedir para criá-la', async () => {
    mkdirSync(join(acervo, 'vazio'));
    const f = await json(['vazio']);
    doAlinhamento(f);
    expect(f.existe).toBe(true);
    expect(f.comandos.some((c) => c.startsWith('criar a pasta'))).toBe(false);
  });

  it('só com o alinhamento pede as referências e o rascunho, com o comando de vê-lo', async () => {
    escrever(join(acervo, 'alinhado', 'ALINHAMENTO.md'), ALINHAMENTO);
    const f = await json(['alinhado']);
    expect(f.passo).toEqual({ numero: 2, nome: 'referencias' });
    expect(f.comandos).toHaveLength(1);
    expect(f.comandos[0]).toMatch(/referencias\/ as imagens de referência/);
    expect(f.passos[2].comandos[0]).toMatch(/npm run esboco:nucleo -- \S*alinhado\/referencias\/<nome>\.esboco\.mjs --vista <v> --saida <png> --sem-cores$/);
  });

  it('o rascunho sem conferência diz como criar a config e conferir', async () => {
    const pasta = join(acervo, 'rascunhado');
    escrever(join(pasta, 'ALINHAMENTO.md'), ALINHAMENTO);
    escrever(join(pasta, 'referencias', 'lado.png'), 'png');
    escrever(join(pasta, 'referencias', 'rascunhado.esboco.mjs'), 'export default {};\n');
    const f = await json(['rascunhado']);
    expect(f.passo).toEqual({ numero: 3, nome: 'rascunho' });
    expect(f.comandos[0]).toMatch(/^escrever \S*rascunhado\/referencias\/rascunhado\.conferir\.json /);
    expect(f.comandos[1]).toMatch(/^npm run conferir:vistas -- \S*rascunhado\.esboco\.mjs --config=\S*rascunhado\.conferir\.json --saida=\S*rascunhado\/conferencia\/rascunhado --captura=rapida/);
  });

  it('recusa o caminho que é arquivo e a pasta inexistente fora do acervo, dizendo o que espera', async () => {
    const arquivo = join(acervo, 'alinhado', 'ALINHAMENTO.md');
    const r1 = await rodar([arquivo], { acervo });
    expect(r1.codigo).toBe(2);
    expect(r1.texto).toMatch(/é um arquivo; espera-se a pasta de um objeto/);
    const r2 = await rodar([join(raiz, 'fora', 'nada')], { acervo });
    expect(r2.codigo).toBe(2);
    expect(r2.texto).toMatch(/a pasta não existe e está fora de .*espera-se a pasta de um objeto, existente ou a criar em .*\/<objeto>\//);
  });
});

describe('os passos fora de ordem e a conferência rodada', () => {
  const acervo = join(raiz, 'acervo-ordem');
  mkdirSync(acervo, { recursive: true });
  const json = async (args) => { const r = await rodar([...args, '--json'], { acervo }); expect(r.codigo).toBe(0); return JSON.parse(r.texto); };
  const resumo = (esboco, sobras = []) => JSON.stringify({ formato: 'modelar.conferir-vistas@1', esboco, vistas: {}, sobras });

  it('o esboço escrito sem alinhamento: o passo 1 pede só o alinhamento e reconhece o rascunho, sem mandar refazê-lo', async () => {
    escrever(join(acervo, 'adiantado', 'referencias', 'adiantado.esboco.mjs'), 'export default {};\n');
    const f = await json(['adiantado']);
    expect(f.passo).toEqual({ numero: 1, nome: 'alinhamento' });
    expect(f.passos[2].falta).toEqual([expect.stringMatching(/^a conferência do rascunho/)]);
    expect(f.passos[2].esbocos).toEqual(['adiantado.esboco.mjs']);
    expect(f.comandos).toHaveLength(1);
    expect(f.comandos[0]).toMatch(/skill alinhar-modelagem/);
    expect(f.comandos.join('\n')).not.toMatch(/esboco|--sem-cores|criar \S*referencias/);
  });

  it('com contornos e configuração e sem alinhamento, o agora não repete instrução de passo feito', async () => {
    const pasta = join(acervo, 'contornado');
    escrever(join(pasta, 'referencias', 'contornado.esboco.mjs'), 'export default {};\n');
    escrever(join(pasta, 'referencias', 'contornado.contornos.json'), '{}\n');
    escrever(join(pasta, 'referencias', 'contornado.conferir.json'), '{}\n');
    const f = await json(['contornado']);
    expect(f.passo.nome).toBe('alinhamento');
    expect(f.passos[1]).toMatchObject({ estado: 'feito', comandos: [] });
    expect(f.passos[2]).toMatchObject({ estado: 'ressalva', comandos: [] });
    expect(f.comandos).toEqual([expect.stringMatching(/^conduzir o alinhamento com a pessoa/)]);
    escrever(join(pasta, 'ALINHAMENTO.md'), '# Objeto\n\n## Medidas\n\n| a | b |\n');
    expect((await json(['contornado'])).comandos).toEqual([expect.stringMatching(/^completar \S*ALINHAMENTO\.md com a seção das partes/)]);
  });

  it('a conferência configurada é "não rodada" até haver resumo; o resumo com sobra acima da tolerância fica como ressalva', async () => {
    const pasta = join(acervo, 'conferido');
    escrever(join(pasta, 'ALINHAMENTO.md'), ALINHAMENTO + ACEITE);
    escrever(join(pasta, 'referencias', 'lado.png'), 'png');
    escrever(join(pasta, 'referencias', 'conferido.esboco.mjs'), 'export default {};\n');
    escrever(join(pasta, 'referencias', 'conferido.conferir.json'), '{}\n');
    let f = await json(['conferido']);
    expect(f.passos[2]).toMatchObject({ estado: 'ressalva', feito: true, conferencias: [{ rodada: false, estado: 'configurada, não rodada', resumo: null }] });
    expect(f.passos[2].ressalvas[0]).toMatch(/configurada, não rodada; rodar com npm run conferir:vistas -- \S*conferido\.esboco\.mjs --config=\S*conferido\.conferir\.json --saida=\S*conferido\/conferencia\/conferido --captura=rapida$/);
    expect(emTexto(f)).toMatch(/3\. rascunho: feito, com ressalva: a conferência de conferido\.esboco\.mjs está configurada, não rodada/);
    /* sobra dentro da tolerância: `passa: false` no resumo (não passa da tolerância) */
    escrever(join(pasta, 'conferencia', 'conferido', 'resumo.json'), resumo('procedural/pecas/conferido/referencias/conferido.esboco.mjs',
      [{ vista: 'superior', contida: 'mancais', continente: 'chassi', maxMm: 0.5, areaMm2: 4, passa: false }]));
    f = await json(['conferido']);
    expect(f.passos[2]).toMatchObject({ estado: 'feito', ressalvas: [], conferencias: [{ rodada: true, sobrasAcima: 0 }] });
    expect(f.passos[2].conferencias[0].resumo).toMatch(/conferido\/conferencia\/conferido\/resumo\.json$/);
    const fora = join(raiz, 'saida-fora');
    escrever(join(fora, 'resumo.json'), resumo('x/conferido.esboco.mjs', [{ vista: 'superior', contida: 'eixo', continente: 'chassi', maxMm: 7.5, passa: true }, { vista: 'superior', contida: 'travessas', continente: 'cacamba', maxMm: 0, passa: false }]));
    f = await json(['conferido', `--conferencia=${fora}`]);
    expect(f.passos[2].estado).toBe('ressalva');
    expect(f.passos[2].ressalvas[0]).toMatch(/1 sobra\(s\) acima da tolerância: eixo em chassi na vista superior \(7\.5 mm\)/);
    const r = await rodar(['conferido', `--conferencia=${join(raiz, 'nao-ha')}`], { acervo });
    expect(r.codigo).toBe(2);
    expect(r.texto).toMatch(/a pasta não existe/);
  });

  it('no passo das receitas, as peças saem da ordem de montagem do alinhamento, com a próxima e o roteiro de cada uma', async () => {
    const pasta = join(acervo, 'montavel');
    const partes = '## Partes e ordem de montagem\n\nTexto antes.\n\n1. `chassi`: o tubo e os `mancais`;\n   o `eixo` fica nele.\n2. `pes`: os dois V.\n'
      + '3. `roda`: o `pneu`, pela família\n   `procedural/familias/roda-pneu/`, perfil `carrinho-de-mao`.\n\nParágrafo depois com `solto`.\n\n## Contatos\n\n1. `nada`\n';
    escrever(join(pasta, 'ALINHAMENTO.md'), ALINHAMENTO.replace(/## Partes[\s\S]*$/, partes));
    escrever(join(pasta, 'referencias', 'lado.png'), 'png');
    escrever(join(pasta, 'referencias', 'montavel.esboco.mjs'), 'export default {};\n');
    escrever(join(pasta, 'referencias', 'montavel.conferir.json'), '{}\n');
    let f = await json(['montavel']);
    expect(f.passo.nome).toBe('receitas');
    expect(f.pecas.map((p) => p.peca)).toEqual(['chassi', 'pes', 'roda']);
    expect(f.passos[3].falta).toEqual(['chassi (sem receita)', 'pes (sem receita)', 'roda (sem receita)']);
    expect(f.comandos).toEqual([expect.stringMatching(/^criar a peça montavel\/chassi \(1 de 3 na ordem de montagem do ALINHAMENTO\.md\): npm run comecar -- modelar\/peca\/nova, .*skill criar-peca.*montavel\/partes\/chassi\/receita\.js$/)]);
    expect(f.pecas[2].proximo).toMatch(/^criar a peça montavel\/roda \(3 de 3 .*\): npm run comecar -- modelar\/peca\/familia, pela família procedural\/familias\/roda-pneu\/, perfil carrinho-de-mao,/);
    escrever(join(pasta, 'partes', 'chassi', 'receita.js'), RECEITA('chassi'));
    f = await json(['montavel']);
    expect(f.comandos).toHaveLength(2);
    expect(f.comandos[0]).toMatch(/^npm run vistas:critica -- montavel\/chassi/);
    expect(f.comandos[1]).toMatch(/^criar a peça montavel\/pes \(2 de 3/);
  });
});

describe('as peças e a montagem', () => {
  const pasta = objetoDeProva('meio');
  escrever(join(pasta, 'ALINHAMENTO.md'), ALINHAMENTO);
  escrever(join(pasta, 'referencias', 'lado.png'), 'png');
  for (const nome of ['a', 'b', 'c']) escrever(join(pasta, 'partes', nome, 'receita.js'), RECEITA(nome));
  rodadaDe(pasta, 'b', RECEITA('b'), []);
  rodadaDe(pasta, 'c', RECEITA('c'), ['ponta de cima do corpo']);
  const instancias = ['a', 'b', 'c', 'd'].map((id) => ({ id, alvo: { tipo: 'peca', ref: `obj-de-prova/${id}` } }));
  escrever(join(pasta, 'montagem.json'), JSON.stringify({ id: 'obj', instancias, etapas: ['a', 'b', 'c', 'd'] }));
  /* o estado de cada etapa sai da leitura pela impressão do aceite, que o teste dá pronta */
  const REGISTRO = { etapas: [{ instancia: 'a', estado: 'fixa' }, { instancia: 'b', estado: 'aberta' }] };

  it('dá a ação e o próximo comando de cada peça, e as etapas abertas e fixas', async () => {
    const f = await fluxoDoObjeto(pasta, { registroDasEtapas: REGISTRO });
    expect(f.passo).toEqual({ numero: 4, nome: 'receitas' });
    const porNome = Object.fromEntries(f.pecas.map((p) => [p.peca, p]));
    expect(porNome.a).toMatchObject({ estado: 'fixa', proximo: null });
    expect(porNome.b).toMatchObject({ acao: 'parar-fechou', medida: true });
    expect(porNome.b.proximo).toBe('fixar: npm run etapas -- ' + `${f.passos[4].arquivo} --fixar b --por ${FORMATO_DE_QUEM}`);
    expect(porNome.c).toMatchObject({ acao: 'modelar', defeitos: ['corpo: comprimento menor em ponta de cima do corpo'] });
    expect(porNome.c.proximo).toMatch(/^despachar o modelador .*com os defeitos em aberto: corpo: comprimento menor em ponta de cima do corpo/);
    expect(porNome.d).toMatchObject({ estado: 'sem receita', acao: 'modelar', receita: null });
    expect(f.passos[4]).toMatchObject({ feito: false, fixas: 1, abertas: ['b', 'c', 'd'], proxima: 'b' });
    expect(f.passos[3].falta).toEqual(['c (modelar)', 'd (sem receita)']);
    const texto = emTexto(f);
    expect(texto.split('\n')[0]).toMatch(/passo 4 de 6, receitas$/);
    expect(texto).toContain('peças: 4, 1 fixa(s), 3 em aberto:');
  });

  it('a receita mudada depois da rodada pede o crítico, sem medir, e a sem rodada também', () => {
    const [rodada] = [rodadaDe(objetoDeProva('solta'), 'x', RECEITA('x'), []).rodada];
    expect(acaoSemMedir([rodada], RECEITA('x'), {})).toMatchObject({ acao: 'parar-fechou', medida: true });
    expect(acaoSemMedir([rodada], RECEITA('x2'), {})).toMatchObject({ acao: 'revisar', medida: false });
    expect(acaoSemMedir([], RECEITA('y'), {})).toMatchObject({ acao: 'revisar', medida: false });
  });

  it('na parada sem convergência aponta convergenciaDesde, e não o limite; com a decisão gravada a peça segue e o motivo diz por quem', async () => {
    const parado = objetoDeProva('parado');
    escrever(join(parado, 'ALINHAMENTO.md'), ALINHAMENTO);
    escrever(join(parado, 'partes', 'p', 'receita.js'), RECEITA('p'));
    for (let k = 0; k < 3; k += 1) rodadaDe(parado, 'p', RECEITA('p'), ['ponta de cima do corpo']);
    let [peca] = (await fluxoDoObjeto(parado)).pecas;
    expect(peca.acao).toBe('parar-sem-convergencia');
    expect(peca.proximo).toContain('declarar em rodadas/limite.json a rodada a partir da qual a convergência volta a contar ("convergenciaDesde": 4, a próxima a registrar)');
    expect(peca.proximo).not.toContain('estender o limite');
    const por = "a pessoa, 2026-11-18: 'pode seguir'";
    escrever(join(parado, 'partes', 'p', 'rodadas', 'limite.json'), JSON.stringify({ convergenciaDesde: 4, por, motivo: 'a pessoa mandou seguir' }));
    [peca] = (await fluxoDoObjeto(parado)).pecas;
    expect(peca.acao).toBe('modelar');
    expect(peca.motivo).toContain(`Segue por decisão gravada em rodadas/limite.json (por: ${por}); sem ela a ação seria parar-sem-convergencia.`);
    /* a parada no limite continua apontando a extensão do limite */
    const noLimite = objetoDeProva('no-limite');
    escrever(join(noLimite, 'ALINHAMENTO.md'), ALINHAMENTO);
    escrever(join(noLimite, 'partes', 'p', 'receita.js'), RECEITA('p'));
    for (let k = 6; k > 0; k -= 1) rodadaDe(noLimite, 'p', RECEITA('p'), Array.from({ length: k }, (_, i) => `ponta ${i} do corpo`));
    [peca] = (await fluxoDoObjeto(noLimite)).pecas;
    expect(peca.acao).toBe('parar-limite');
    expect(peca.proximo).toContain('estender o limite em rodadas/limite.json');
  });

  it('com todas as etapas fixas é o fechamento, com a auditoria e o custo por peça', async () => {
    const fechado = objetoDeProva('fim');
    escrever(join(fechado, 'ALINHAMENTO.md'), ALINHAMENTO);
    escrever(join(fechado, 'partes', 'a', 'receita.js'), RECEITA('a'));
    rodadaDe(fechado, 'a', RECEITA('a'), []);
    escrever(join(fechado, 'montagem.json'), JSON.stringify({ id: 'obj', instancias: instancias.slice(0, 1), etapas: ['a'] }));
    const f = await fluxoDoObjeto(fechado, { registroDasEtapas: { etapas: [{ instancia: 'a', estado: 'fixa' }] } });
    expect(f.passo).toEqual({ numero: 6, nome: 'fechamento' });
    expect(f.passos[5].feito).toBe(true);
    expect(f.comandos).toHaveLength(2);
    expect(f.comandos[0]).toMatch(/^npm run etapas -- .*montagem\.json --auditar$/);
    expect(f.comandos[1]).toMatch(/^npm run custo:peca -- /);
  });

  it('o objeto de receita única sem montagem não pede montagem', async () => {
    const unico = objetoDeProva('unico');
    escrever(join(unico, 'receita.js'), RECEITA('u'));
    const f = await fluxoDoObjeto(unico);
    expect(f.pecas.map((p) => p.ref)).toEqual(['obj-de-prova']);
    expect(f.passo.nome).toBe('receitas');
    expect(f.passos[4]).toMatchObject({ feito: true, nota: 'peça única, sem montagem' });
    expect(f.passos[0].feito).toBe(false);
  });

  it('a linha de comando dá o JSON estável e recusa argumento ruim', async () => {
    const um = await rodar([pasta, '--json']);
    expect(um.codigo).toBe(0);
    expect(JSON.parse(um.texto).formato).toBe('modelar.fluxo-do-objeto');
    expect((await rodar([pasta, '--json'])).texto).toBe(um.texto);
    expect((await rodar([join(raiz, 'nao-existe')])).codigo).toBe(2);
    expect((await rodar([pasta, '--x'])).codigo).toBe(2);
  });
});

describe('a parte cuja receita mudou sem rodada', () => {
  const COM_PASSOS = (v) => `export default { nome: 'p', PASSOS: [['caixa', { origemId: 1, largura: ${v} }]] };\n`;
  const sha = (t) => `sha256:${createHash('sha256').update(t).digest('hex')}`;
  const montar = (nome) => {
    const pasta = objetoDeProva(nome);
    escrever(join(pasta, 'ALINHAMENTO.md'), ALINHAMENTO + ACEITE);
    escrever(join(pasta, 'referencias', 'lado.png'), 'png');
    return pasta;
  };
  const doCorpo = async (pasta) => (await fluxoDoObjeto(pasta, { registroDasEtapas: null })).pecas[0];

  it('acusa a receita com passos e nenhuma rodada, e a que mudou depois da última rodada; a rodada do texto de hoje a livra', async () => {
    const pasta = montar('sem-rodada');
    const receita = join(pasta, 'receita.js');
    escrever(receita, COM_PASSOS(1));
    let f = await fluxoDoObjeto(pasta, { registroDasEtapas: null });
    expect(f.pecas[0].semRodada.motivo).toMatch(/^a receita tem passos e nenhuma rodada registrada: registrar uma rodada/);
    expect(f.passos[3]).toMatchObject({ feito: false });
    expect(f.passos[3].falta).toEqual(['obj-de-prova (revisar)']);
    expect(emTexto(f)).toContain('SEM RODADA');
    gravarRodada('obj-de-prova', { partes: [{ nome: 'corpo', confere: true }], medidas: { passou: true, relatorio: 'ok' }, veredito: veredito([]), notaDePassagem: 'nota' }, { pasta: join(pasta, 'rodadas'), receitaTexto: COM_PASSOS(1), agora: () => '2026-11-11T00:00:00.000Z' });
    expect((await doCorpo(pasta)).semRodada).toBeUndefined();
    escrever(receita, COM_PASSOS(2));
    expect((await doCorpo(pasta)).semRodada.motivo).toMatch(/^a receita mudou desde a rodada 1, a última registrada/);
  });

  it('a declaração da pessoa vale para o texto que ela viu e deixa de valer quando a receita muda; a malformada não vale e diz por quê', async () => {
    const pasta = montar('declarada');
    const receita = join(pasta, 'receita.js');
    escrever(receita, COM_PASSOS(1));
    const declarar = (texto, extra = {}) => escrever(join(pasta, 'rodadas', 'sem-rodada.json'), JSON.stringify({ receita: sha(texto), por: 'Tiago, 2026-11-27: pode seguir sem rodada', motivo: 'ajuste só de número', ...extra }));
    declarar(COM_PASSOS(1));
    expect((await doCorpo(pasta)).semRodada).toBeUndefined();
    escrever(receita, COM_PASSOS(2));
    const velha = await doCorpo(pasta);
    expect(velha.semRodada.declaracao).toMatch(/declara a receita .* e a de hoje é .*; a declaração vale para o texto que a pessoa viu/);
    declarar(COM_PASSOS(2), { por: 'sem data' });
    expect((await doCorpo(pasta)).semRodada.declaracao).toMatch(/'por' recebido "sem data" \(está fora do molde\); esperado/);
    declarar(COM_PASSOS(2), { motivo: '' });
    expect((await doCorpo(pasta)).semRodada.declaracao).toMatch(/falta o 'motivo'/);
    declarar(COM_PASSOS(2));
    expect((await doCorpo(pasta)).semRodada).toBeUndefined();
    expect(lerDeclaracaoSemRodada(join(pasta, 'rodadas'), sha(COM_PASSOS(2)))).toMatchObject({ valida: true });
    expect(lerDeclaracaoSemRodada(join(pasta, 'nada'), sha('x'))).toBeNull();
  });

  it('a receita sem passos (por família ou composição) não é acusada', async () => {
    const pasta = montar('sem-passos');
    escrever(join(pasta, 'receita.js'), RECEITA('x'));
    expect((await doCorpo(pasta)).semRodada).toBeUndefined();
  });
});

describe('a parte cuja receita é dividida em módulos, e a que não importa', () => {
  const PRINCIPAL = "import { L } from './receita/medidas.js';\nexport default { nome: 'p', PASSOS: [['caixa', { origemId: 1, largura: L }]] };\n";
  const medidas = (v) => `export const L = ${v};\n`;
  const rodadaDasFontes = (pasta, receitaAbs, texto) => gravarRodada('obj-de-prova', { partes: [{ nome: 'corpo', confere: true }], medidas: { passou: true, relatorio: 'ok' }, veredito: veredito([]), notaDePassagem: 'nota' },
    { pasta: join(pasta, 'rodadas'), receitaTexto: texto, fontes: impressaoDasFontes(receitaAbs).sha256, agora: () => '2026-11-11T00:00:00.000Z' });
  const montar = (nome) => { const pasta = objetoDeProva(nome); escrever(join(pasta, 'ALINHAMENTO.md'), ALINHAMENTO + ACEITE); escrever(join(pasta, 'referencias', 'lado.png'), 'png'); return pasta; };
  const lerRodadasReais = (pasta) => lerRodadas('obj-de-prova', { pasta: join(pasta, 'rodadas') });

  it('a mudança em receita/*.js depois da rodada é acusada, e a rodada das fontes de hoje a livra; a rodada de antes de receita.fontes compara só o texto', async () => {
    const pasta = montar('dividida');
    const receita = join(pasta, 'receita.js');
    escrever(receita, PRINCIPAL); escrever(join(pasta, 'receita', 'medidas.js'), medidas(1));
    expect(impressaoDasFontes(receita).composta).toBe(true);
    rodadaDasFontes(pasta, receita, PRINCIPAL);
    const rodadas = () => lerRodadasReais(pasta);
    expect(rodadas()[0].receita.fontes).toBe(impressaoDasFontes(receita).sha256);
    expect(rodadas()[0].receita.sha256).not.toBe(rodadas()[0].receita.fontes);
    expect(await acusacaoSemRodada(receita, rodadas(), join(pasta, 'rodadas'))).toBeNull();
    escrever(join(pasta, 'receita', 'medidas.js'), medidas(2));
    expect((await acusacaoSemRodada(receita, rodadas(), join(pasta, 'rodadas'))).motivo).toMatch(/^a receita mudou desde a rodada 1, a última registrada/);
    /* a conferência da receita de hoje sobre a última rodada a livra; a de outra rodada ou de outra receita, não */
    const conferida = (dado) => escrever(join(pasta, 'rodadas', 'conferencia.json'), JSON.stringify({ rodada: 1, receita: impressaoDasFontes(receita).sha256, conferidaEm: '2026-12-22T00:00:00.000Z', ...dado }));
    conferida({});
    expect(await acusacaoSemRodada(receita, rodadas(), join(pasta, 'rodadas'))).toBeNull();
    for (const outra of [{ rodada: 2 }, { receita: `sha256:${'0'.repeat(64)}` }]) { conferida(outra); expect((await acusacaoSemRodada(receita, rodadas(), join(pasta, 'rodadas'))).motivo, JSON.stringify(outra)).toContain('--conferir'); }
    rmSync(join(pasta, 'rodadas', 'conferencia.json'));
    /* o fluxo mostra a mesma acusação */
    expect((await fluxoDoObjeto(pasta, { registroDasEtapas: null })).pecas[0].semRodada.motivo).toMatch(/mudou desde a rodada 1/);
    /* a rodada antiga, sem `fontes`, só tinha o texto do receita.js: sem o envio informado o submódulo mudado não se vê, e com o envio que o mudou é acusado */
    const antiga = rodadas().map(({ receita: r, ...resto }) => ({ ...resto, receita: { sha256: r.sha256 } }));
    expect(await acusacaoSemRodada(receita, antiga, join(pasta, 'rodadas'))).toBeNull();
    const acervo = dirname(pasta);
    const daUnidade = `${basename(pasta)}/receita/medidas.js`;
    expect((await acusacaoSemRodada(receita, antiga, join(pasta, 'rodadas'), { mudadosNoEnvio: [daUnidade], acervo })).motivo).toMatch(/o envio mudou arquivo das fontes da receita, e a rodada 1/);
    expect(await acusacaoSemRodada(receita, antiga, join(pasta, 'rodadas'), { mudadosNoEnvio: ['outro-objeto/receita/medidas.js'], acervo })).toBeNull();
    escrever(receita, `${PRINCIPAL}// outro texto\n`);
    expect((await acusacaoSemRodada(receita, antiga, join(pasta, 'rodadas'))).motivo).toMatch(/mudou desde a rodada 1/);
  });

  it('a receita dividida que não importa, com a rodada antiga e o texto do receita.js igual, é acusada mesmo sem o envio informado', async () => {
    const pasta = montar('dividida-quebrada');
    const receita = join(pasta, 'receita.js');
    escrever(receita, PRINCIPAL); escrever(join(pasta, 'receita', 'medidas.js'), 'export const L = ;\n');
    rodadaDasFontes(pasta, receita, PRINCIPAL);
    const antiga = lerRodadasReais(pasta).map(({ receita: r, ...resto }) => ({ ...resto, receita: { sha256: r.sha256 } }));
    expect((await acusacaoSemRodada(receita, antiga, join(pasta, 'rodadas'))).motivo).toMatch(/^a receita não importa.*é de antes de receita\.fontes/);
  });

  it('o módulo comum que a receita importa entra nas fontes, e o que ela não importa não', async () => {
    const objeto = objetoDeProva('com-comum');
    const parte = join(objeto, 'partes', 'p');
    const receita = join(parte, 'receita.js');
    escrever(receita, "import { C } from '../_comum/c.js';\nexport default { nome: 'p', PASSOS: [['caixa', { origemId: 1, largura: C }]] };\n");
    escrever(join(objeto, 'partes', '_comum', 'c.js'), 'export const C = 1;\n');
    const antes = impressaoDasFontes(receita);
    expect(antes.composta).toBe(true);
    escrever(join(objeto, 'partes', '_comum', 'c.js'), 'export const C = 2;\n');
    expect(impressaoDasFontes(receita).sha256).not.toBe(antes.sha256);
    escrever(receita, "export default { nome: 'p', PASSOS: [['caixa', { origemId: 1, largura: 3 }]] };\n");
    expect(impressaoDasFontes(receita).composta).toBe(false);
    expect(impressaoDasFontes(receita).sha256).toBe(`sha256:${createHash('sha256').update(readFileSyncDe(receita)).digest('hex')}`);
  });

  it('as fontes seguem os imports relativos de forma recursiva dentro da pasta do objeto, e o que sai dela ou é rodada não entra', async () => {
    const objeto = objetoDeProva('recursivo');
    const parte = join(objeto, 'partes', 'p');
    const receita = join(parte, 'receita.js');
    escrever(receita, "import { A } from '../../comum/a.mjs';\nimport { I } from '../irma/receita.js';\nimport { F } from '../../../fora-do-objeto.js';\nimport { C } from '../_comum/index.js';\nexport default { nome: 'p', PASSOS: [['caixa', { origemId: 1, largura: A + I + F + C }]] };\n");
    escrever(join(objeto, 'comum', 'a.mjs'), "import { B } from './b/fundo.mjs';\nexport const A = B;\n");
    escrever(join(objeto, 'comum', 'b', 'fundo.mjs'), 'export const B = 1;\n');
    escrever(join(objeto, 'partes', 'irma', 'receita.js'), 'export const I = 1;\n');
    escrever(join(objeto, 'partes', '_comum', 'index.js'), "export { C } from './c.js';\n");
    escrever(join(objeto, 'partes', '_comum', 'c.js'), "import { D } from '../../comum/d.mjs';\nexport const C = D;\n");
    escrever(join(objeto, 'comum', 'd.mjs'), 'export const D = 1;\n');
    escrever(join(raiz, 'fora-do-objeto.js'), 'export const F = 1;\n');
    const caminhos = (r) => r.arquivos.map((a) => a.slice(objeto.length + 1)).sort();
    const antes = impressaoDasFontes(receita);
    expect(antes.composta).toBe(true);
    expect(caminhos(antes)).toEqual(['comum/a.mjs', 'comum/b/fundo.mjs', 'comum/d.mjs', 'partes/_comum/c.js', 'partes/_comum/index.js', 'partes/irma/receita.js', 'partes/p/receita.js'].sort());
    expect(impressaoDasFontes(receita).sha256).toBe(antes.sha256);
    for (const [arquivo, texto] of [['comum/b/fundo.mjs', 'export const B = 2;\n'], ['partes/irma/receita.js', 'export const I = 2;\n'], ['comum/d.mjs', 'export const D = 2;\n']]) {
      const anterior = impressaoDasFontes(receita).sha256;
      escrever(join(objeto, arquivo), texto);
      expect(impressaoDasFontes(receita).sha256, arquivo).not.toBe(anterior);
    }
    const antesDoFora = impressaoDasFontes(receita).sha256;
    escrever(join(raiz, 'fora-do-objeto.js'), 'export const F = 2;\n');
    escrever(join(objeto, 'comum', 'rodadas', 'x.js'), 'export const X = 1;\n');
    expect(impressaoDasFontes(receita).sha256).toBe(antesDoFora);
  });

  it('a receita que não importa ou que lança ao ler o PASSOS é acusada, e a declaração da pessoa a livra', async () => {
    const pasta = montar('quebrada');
    const receita = join(pasta, 'receita.js');
    escrever(receita, "export default { nome: 'p', get PASSOS() { throw new Error('quebrada de propósito'); } };\n");
    const acusacao = await acusacaoSemRodada(receita, [], join(pasta, 'rodadas'));
    expect(acusacao.motivo).toMatch(/^a receita não importa ou não deixa ler o PASSOS \(quebrada de propósito\), e a receita tem passos e nenhuma rodada registrada/);
    escrever(receita, 'export default {;\n');
    expect((await acusacaoSemRodada(receita, [], join(pasta, 'rodadas'))).motivo).toMatch(/^a receita não importa/);
    expect((await fluxoDoObjeto(pasta, { registroDasEtapas: null })).pecas[0].semRodada).toBeDefined();
  });
});

describe('a declaração sem rodada é da pessoa, e de hoje ou antes', () => {
  const pasta = () => { const p = objetoDeProva('declaracao'); mkdirSync(join(p, 'rodadas'), { recursive: true }); return join(p, 'rodadas'); };
  const grava = (dir, por, extra = {}) => escrever(join(dir, 'sem-rodada.json'), JSON.stringify({ receita: 'sha256:abc', por, motivo: 'pressa', ...extra }));
  const agora = '2026-11-27T12:00:00.000Z';
  it('recusa a data futura e o papel de agente em quem declara, e aceita a pessoa com data de hoje ou antes', () => {
    const dir = pasta();
    grava(dir, 'Ana, 2099-01-01: segue');
    expect(lerDeclaracaoSemRodada(dir, 'sha256:abc', { agora })).toMatchObject({ valida: false, problema: expect.stringMatching(/a data 2099-01-01 é futura/) });
    for (const papel of ['modelador', 'o crítico', 'agente', 'implementador', 'Subagente', 'Claude', 'orquestrador', 'Opus', 'Sonnet 5', 'haiku', 'GPT-5', 'Gemini', 'a pessoa', 'o usuário', 'Pessoa']) {
      grava(dir, `${papel}, 2026-11-27: segue`);
      expect(lerDeclaracaoSemRodada(dir, 'sha256:abc', { agora }), papel).toMatchObject({ valida: false, problema: expect.stringMatching(/não nomeia quem decidiu.*a pessoa confere ao revisar o envio/) });
    }
    grava(dir, 'agente, 2026-11-27: segue');
    expect(lerDeclaracaoSemRodada(dir, 'sha256:abc', { agora }).problema).toMatch(/'agente' não nomeia quem decidiu/);
    for (const pessoa of ['Ana, 2026-11-27: segue', 'Pedro Alves, 2026-11-01: segue', 'Tiago, 2026-11-27: a pessoa disse para seguir']) {
      grava(dir, pessoa);
      expect(lerDeclaracaoSemRodada(dir, 'sha256:abc', { agora }), pessoa).toMatchObject({ valida: true });
    }
    grava(dir, 'Ana, 2026-13-45: segue');
    expect(lerDeclaracaoSemRodada(dir, 'sha256:abc', { agora }).problema).toMatch(/não existe no calendário/);
  });
});

describe('as partes sem rodada dos objetos que o envio mudou (o gate rodadas:check)', () => {
  const git = (cwd, ...a) => execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', ...a], { cwd, encoding: 'utf8' });
  /* `cubo` com `lado`: a mudança de `v` muda a malha (a que só muda porta ou comentário não é cobrada, mudanca-so-de-porta.mjs) */
  const COM_PASSOS = (v) => `export default { nome: 'p', PASSOS: [['cubo', { origemId: 1, lado: ${v} }]] };\n`;
  it('só cobra o objeto que o envio mudou: a parte sem rodada de um objeto antigo e intocado não entra', async () => {
    const r = join(raiz, 'envio'); mkdirSync(r, { recursive: true });
    for (const o of ['antigo', 'novo']) escrever(join(r, 'procedural/pecas', o, 'receita.js'), COM_PASSOS(1));
    git(r, 'init', '-q'); git(r, 'add', '.'); git(r, 'commit', '-qm', 'base'); git(r, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
    expect(await partesSemRodadaNoEnvio(r)).toEqual([]);
    escrever(join(r, 'procedural/pecas/novo/receita.js'), COM_PASSOS(2));
    const achadas = await partesSemRodadaNoEnvio(r);
    expect(achadas.map((a) => `${a.objeto}/${a.peca}`)).toEqual(['novo/novo']);
    expect(achadas[0].motivo).toMatch(/nenhuma rodada registrada/);
    const doComando = await rodar(['--rodadas-do-envio', `--raiz=${r}`]);
    expect(doComando.codigo).toBe(1);
    expect(doComando.texto).toMatch(/rodadas:check FALHOU.*novo\/novo: a receita tem passos e nenhuma rodada registrada/s);
    expect((await rodar(['--rodadas-do-envio', `--raiz=${r}`, '--base=nao-existe'])).codigo).toBe(2);
    git(r, 'update-ref', '-d', 'refs/remotes/origin/main');
    expect(await partesSemRodadaNoEnvio(r)).toEqual([]);
  });
});

describe('o aceite da pessoa', () => {
  const PENDENTES = `${ALINHAMENTO}\n## Decisões que dependem da pessoa\n\nA referência tem duas janelas por lado. A recomendação é manter as quatro portas.\n\nA chapa tem 1 mm e o vão 4 mm.\nA recomendação é ficar com esses valores.\n`;
  const preparar = (nome, alinhamento, { esboco = true } = {}) => {
    const pasta = objetoDeProva(nome);
    escrever(join(pasta, 'ALINHAMENTO.md'), alinhamento);
    escrever(join(pasta, 'referencias', 'lado.png'), 'png');
    if (esboco) {
      escrever(join(pasta, 'referencias', 'corpo.esboco.mjs'), 'export default {};\n');
      escrever(join(pasta, 'referencias', 'corpo.conferir.json'), '{}\n');
    }
    return pasta;
  };

  it('lê a linha de aceite com data, a delegação que vale para os dois e o registro anterior ao formato', () => {
    expect(lerAceites(ALINHAMENTO + ACEITE)).toMatchObject({ alinhamento: { origem: 'registrado', texto: expect.stringContaining('pode seguir') }, rascunho: { origem: 'registrado' }, decisoes: [] });
    const delegado = lerAceites(`${ALINHAMENTO}\n## Aceite\n\n- delegação: pela pessoa em 2026-11-11, "deixo sobre sua tutoria".\n`);
    expect(delegado.alinhamento.origem).toBe('registrado');
    expect(delegado.rascunho.origem).toBe('registrado');
    /* a linha sem data não é aceite */
    expect(lerAceites(`${ALINHAMENTO}\n## Aceite\n\n- alinhamento: tudo certo, sem data nenhuma.\n`).alinhamento).toBeNull();
    expect(lerAceites('# X\n\nDecidido pela IA que conduz, por delegação da pessoa em 2026-11-09; o resto.\n').alinhamento.origem).toBe('anterior');
    expect(lerAceites('# X\n\nNo mesmo dia a pessoa deixou a condução do carrinho e o aceite da forma com a IA.\n').rascunho.origem).toBe('anterior');
    expect(lerAceites('# X\n\nO objeto e as partes foram combinados com a pessoa no alinhamento.\n').alinhamento.origem).toBe('anterior');
    /* Com a seção de decisões pendentes o arquivo está no formato novo, e a frase solta sobre a prancha não vale como aceite. */
    expect(lerAceites('# X\n\nA prancha foi aceita pela pessoa.\n\n## Decisões que dependem da pessoa\n\nA largura da coluna.\n'))
      .toMatchObject({ alinhamento: null, rascunho: null, decisoes: ['A largura da coluna.'] });
    expect(lerAceites(PENDENTES)).toMatchObject({ alinhamento: null, rascunho: null, decisoes: [expect.stringMatching(/^A referência tem duas janelas/), expect.stringMatching(/^A chapa tem 1 mm e o vão 4 mm\. A recomendação/)] });
  });

  it('o alinhamento com decisões pendentes e sem aceite é "proposto, aguardando a pessoa" e não manda criar receita', async () => {
    const pasta = preparar('proposto', PENDENTES);
    escrever(join(pasta, 'ALINHAMENTO.md'), PENDENTES.replace('- a, b, c, d', '1. `chassi`: a base.\n2. `teto`: o teto.'));
    const f = await fluxoDoObjeto(pasta);
    expect(f.passo).toEqual({ numero: 1, nome: 'alinhamento' });
    expect(f.passos[0]).toMatchObject({ estado: 'proposto', feito: false, aceite: null });
    expect(f.passos[0].decisoes).toHaveLength(2);
    expect(f.passos[2]).toMatchObject({ estado: 'proposto', feito: false });
    expect(f.comandos[0]).toMatch(/^o alinhamento está proposto, aguardando a pessoa: levar a ela as 2 decisão\(ões\).*seção "Aceite".*sem esse registro não criar receita/);
    expect(f.comandos.slice(1)).toHaveLength(2);
    expect(f.comandos.some((c) => /criar a peça|modelar\/peca/.test(c))).toBe(false);
    expect(f.pecas.map((p) => [p.peca, p.proximo])).toEqual([['chassi', null], ['teto', null]]);
    expect(f.pecas[0].espera).toMatch(/proposto, aguardando a pessoa/);
    const texto = emTexto(f);
    expect(texto).toMatch(/1\. alinhamento: proposto, aguardando a pessoa \(2 decisão\(ões\) sem aceite\)/);
    expect(texto).not.toMatch(/próximo: criar a peça/);
  });

  it('com o aceite do alinhamento o passo 1 sai feito, e o rascunho proposto segura o passo 3', async () => {
    const pasta = preparar('aceito', `${PENDENTES}\n## Aceite\n\n- alinhamento: aceito pela pessoa em 2026-11-11, "pode seguir".\n`);
    const f = await fluxoDoObjeto(pasta);
    expect(f.passos[0]).toMatchObject({ estado: 'feito', feito: true, aceite: { origem: 'registrado' } });
    expect(f.passo).toEqual({ numero: 3, nome: 'rascunho' });
    expect(f.passos[2]).toMatchObject({ estado: 'proposto', feito: false });
    expect(f.comandos[0]).toMatch(/^o rascunho está proposto, aguardando a pessoa/);
    escrever(join(pasta, 'ALINHAMENTO.md'), `${PENDENTES}${ACEITE}`);
    const g = await fluxoDoObjeto(pasta);
    expect(g.passos[2].aceite.origem).toBe('registrado');
    expect(g.passo.nome).toBe('receitas');
  });

  it('sem aceite e sem decisões pendentes, o aviso "sem registro de aceite" não trava; o objeto que já tem receita também não trava', async () => {
    const pasta = preparar('sem-registro', ALINHAMENTO);
    let f = await fluxoDoObjeto(pasta);
    expect(f.passos[0]).toMatchObject({ estado: 'ressalva', feito: true });
    expect(f.passos[0].ressalvas[0]).toMatch(/sem registro de aceite da pessoa ao alinhamento/);
    expect(emTexto(f)).toMatch(/1\. alinhamento: feito, com ressalva: sem registro de aceite/);
    const pasta2 = preparar('com-receita', PENDENTES, { esboco: false });
    escrever(join(pasta2, 'partes', 'corpo', 'receita.js'), RECEITA('corpo'));
    f = await fluxoDoObjeto(pasta2);
    expect(f.passos[0]).toMatchObject({ estado: 'ressalva', feito: true });
    expect(f.passos[0].ressalvas[0]).toMatch(/2 decisão\(ões\) pendente\(s\)/);
    expect(f.passo.nome).toBe('receitas');
  });
});

describe('o nome da peça na lista do alinhamento', () => {
  it('o nome em camelCase com pasta em hífen vira a peça; sem pasta, a recusa diz que o item é a peça', () => {
    const pasta = objetoDeProva('nomes');
    const lista = (...itens) => `# O\n\n## Medidas\n\n| a | b |\n|---|---|\n\n## Partes\n\n${itens.map((t, i) => `${i + 1}. ${t}`).join('\n')}\n`;
    escrever(join(pasta, 'ALINHAMENTO.md'), lista('`eixoDianteiro` com as rodas.', '`teto`: o teto.'));
    expect(() => partesDoAlinhamento(pasta)).toThrow(/o item 1 da lista de partes .* cita `eixoDianteiro`, e o item da lista é a peça, com nome de pasta em letras minúsculas, dígitos e hífen \(por exemplo `eixo-dianteiro`\); os nomes das partes de dentro da peça, em camelCase, vêm depois/);
    mkdirSync(join(pasta, 'partes', 'eixo-dianteiro'), { recursive: true });
    expect(partesDoAlinhamento(pasta).map((p) => p.nome)).toEqual(['eixo-dianteiro', 'teto']);
  });
});

describe('o módulo comum do objeto', () => {
  it('não é peça, lista as receitas que o importam e avisa quando mudou depois da última rodada', async () => {
    const pasta = objetoDeProva('comum');
    escrever(join(pasta, 'ALINHAMENTO.md'), ALINHAMENTO + ACEITE);
    escrever(join(pasta, 'partes', '_comum', 'superficie.js'), 'export const S = 1;\n');
    escrever(join(pasta, 'partes', 'teto', 'receita.js'), `import { S } from '../_comum/superficie.js';\nexport default { S };\n`);
    escrever(join(pasta, 'partes', 'capo', 'receita.js'), `import { S } from '../_comum/superficie.js';\nexport default { S };\n`);
    escrever(join(pasta, 'partes', 'vidro', 'receita.js'), RECEITA('vidro'));
    escrever(join(pasta, 'partes', 'vidro', 'rodadas', 'rodada-00.js'), `import { S } from '../../_comum/superficie.js';\n`);
    rodadaDe(pasta, 'teto', readFileSyncDe(join(pasta, 'partes', 'teto', 'receita.js')), []);
    rodadaDe(pasta, 'vidro', RECEITA('vidro'), []);
    const passado = new Date('2026-11-20T00:00:00Z');
    for (const a of ['superficie.js']) utimesSync(join(pasta, 'partes', '_comum', a), passado, passado);
    let f = await fluxoDoObjeto(pasta);
    expect(f.pecas.map((p) => p.peca).sort()).toEqual(['capo', 'teto', 'vidro']);
    expect(f.comum).toMatchObject({ pasta: 'partes/_comum', arquivos: 1, usadaPor: ['capo', 'teto'] });
    expect(f.comum.assinatura).toMatch(/^sha256:/);
    /* a rodada do teto é de 2026-11-11 e o módulo é de 2026-11-20: mudou depois */
    expect(f.comum.mudouDepoisDe).toEqual([{ peca: 'teto', rodada: 1, registradaEm: '2026-11-11T00:00:00.000Z' }]);
    expect(f.avisos).toEqual([expect.stringMatching(/o módulo comum partes\/_comum\/ mudou depois da rodada 1 de teto .*que depende dele/)]);
    expect(emTexto(f)).toMatch(/módulo comum partes\/_comum\/ \(1 arquivo\(s\), .*\): importado por capo, teto\naviso: o módulo comum/);
    /* o módulo mais velho que a rodada não avisa */
    const velho = new Date('2026-11-01T00:00:00Z');
    utimesSync(join(pasta, 'partes', '_comum', 'superficie.js'), velho, velho);
    f = await fluxoDoObjeto(pasta);
    expect(f.comum.mudouDepoisDe).toEqual([]);
    expect(f.avisos).toEqual([]);
    expect(moduloComum(join(pasta, '..', 'sem-comum'), [])).toBeNull();
  });
});
