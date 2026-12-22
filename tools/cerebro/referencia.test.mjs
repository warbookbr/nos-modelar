/* As etapas `referencia` e `escolher-forma`, em objetos simulados numa pasta temporária: o ponto da imagem, a ficha de cada papel e a escolha.
 * ---
 * defeito: etapa que dá por pronto o apoio com medida e sem contorno, passo errado na ficha, ficha do crítico com semente, nota ou história, defeito de forma mandado à prancha, e escolha de forma que a regra 5 não vê ou que se grava sem a pessoa
 * escopo: [tools/cerebro/referencia.mjs, tools/cerebro/escolha-de-forma.mjs, tools/cerebro/lugar.mjs, tools/modelar/julgado-da-referencia.mjs, modulos/esboco-nucleo/src/ler-esboco.js, docs/modelar/cerebro/]
 * camada: rapido
 * teto: 6
 * origem: fatia 4 do plano cérebro por etapa e técnica, 2026-12-22
 * prova: tools/cerebro/referencia.test.mjs, caso "a imagem anda do contorno do apoio à prancha, cada passo com a ficha dele"
 * --- */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { lerEsboco } from '../../modulos/esboco-nucleo/src/ler-esboco.js';
import { codigoDoDesenho, comAsFontes, impressaoDasRegioes, julgadoDaPrancha, julgadoDoContorno } from '../modelar/julgado-da-referencia.mjs';
import { exigirContornosFechados, registrarRodada } from '../modelar/rodadas-com-critico.mjs';
import { rodar as rodarEscolha } from './escolha-de-forma.mjs';
import { lugarDaPeca } from './lugar.mjs';

const RAIZ = mkdtempSync(join(tmpdir(), 'referencia-'));
afterAll(() => rmSync(RAIZ, { recursive: true, force: true }));

const PLANO = { objeto: 'peça de prova da referência', referencias: ['referencias/lateral.png'], escala: { medida: 'altura', milimetros: 100 },
  partes: [{ nome: 'base', forma: 'caixa reta de prova, parte base', tecnica: 'cubo no chão', tecnicas: ['primitivas'] }], criteriosDeReprovacao: ['a base não assenta no chão'] };
const gravar = (nome, arquivos) => {
  for (const [arquivo, conteudo] of Object.entries(arquivos)) {
    const alvo = join(RAIZ, 'procedural/pecas', nome, arquivo);
    mkdirSync(dirname(alvo), { recursive: true });
    writeFileSync(alvo, typeof conteudo === 'string' ? conteudo : JSON.stringify(conteudo));
  }
  return nome;
};
const peca = (nome, arquivos = {}, aceite = true) => gravar(nome, {
  'receita.js': `export default { PLANO: ${JSON.stringify(PLANO)}, TOPO: { origem: 'centro da base no chão' }, contatos: [], PASSOS: [] };\n`,
  'ALINHAMENTO.md': `# P\n\n## Medidas\n\n| Medida | Milímetros | Fonte |\n| --- | --- | --- |\n| altura | 100 | prova |\n\n## Partes\n\n1. A peça única, \`prova\`.\n\n## Aceite\n\n${aceite ? '- alinhamento: aceito pela pessoa em 2026-12-21, "pode seguir"\n' : ''}`,
  ...arquivos,
});
const lugar = (nome, papel) => lugarDaPeca(nome, { raiz: RAIZ, ...(papel ? { papel } : {}) });
const papeis = (mede) => ({ 'referencias/papeis.json': { imagens: { lateral: { papel: 'principal' }, frontal: { papel: 'apoio', motivo: 'mostra a largura', ...(mede ? { mede } : {}) } } } });
const base = (nome, imagem) => join(RAIZ, 'procedural/pecas', nome, 'referencias', imagem);
const SEMENTE = 777;
const contorno = (nome, imagem, larg = 10, mais = {}) => {
  const regioes = { regioes: { base: [SEMENTE, larg] } };
  gravar(nome, { [`referencias/${imagem}.png`]: '', [`referencias/${imagem}.regioes.json`]: regioes, [`referencias/${imagem}.pacote/roteiro.md`]: `# Roteiro\n\n## Etapa 1\n\nAbra o alvo (/outra/maquina/procedural/pecas/${nome}/referencias/${imagem}.png).\n`,
    [`referencias/${imagem}.contornos.json`]: { mmPorPx: 1, regioesSha256: impressaoDasRegioes(regioes), regioes: { base: { contornoMm: [[0, 0], [larg, 0], [larg, 9]] } }, ...mais } });
};
const nota = (nome, imagem, serie, valor, defeitos = []) => registrarRodada(`${base(nome, imagem)}.${serie}.rodadas`, { campo: serie === 'regioes' ? 'regioes' : 'julgado', julgado: { base: [SEMENTE] }, por: 'veredito simulado, 2026-12-22',
  estado: (serie === 'regioes' ? julgadoDoContorno : julgadoDaPrancha)(base(nome, imagem)) }, { alvo: 'x.png', nota: valor, defeitos });
const prancha = (nome, colisoes = 0) => {
  const escolhas = { vista: 'lateral', cotas: [] };
  gravar(nome, { 'referencias/lateral.prancha.json': escolhas, 'referencias/lateral.prancha.pacote/roteiro.md': '# R\n\nAbra a prancha.\n' });
  gravar(nome, { 'referencias/lateral.prancha.svg': comAsFontes('<svg/>', base(nome, 'lateral'), escolhas, colisoes), 'referencias/lateral.prancha.png': '' });
};
const passo = async (nome) => { const l = await lugar(nome); return [l.regra, /passo de agora: ([^,\n]+), na imagem (\S+)/.exec(l.ficha?.texto ?? '')?.slice(1).join(', ') ?? null]; };

describe('a etapa referencia', () => {
  it('o apoio sem `mede` falta antes do aceite, e o vazio dispensa o contorno dele', async () => {
    const imagens = { 'referencias/lateral.png': '', 'referencias/frontal.png': '' };
    expect((await lugar(peca('sem-mede', { ...papeis(), ...imagens }, false))).falta).toContain('o campo `mede` do apoio `frontal`');
    expect(await lugar(peca('mede-vazio', { ...papeis([]), ...imagens }, false))).toMatchObject({ regra: 3 });
    /* a peça já aceita não volta por um campo que não existia */
    expect(await lugar(peca('antiga', { ...papeis(), ...imagens, 'referencias/lateral.prancha.svg': '' }))).toMatchObject({ regra: 7 });
  });

  it('a imagem anda do contorno do apoio à prancha, cada passo com a ficha dele', async () => {
    const n = peca('anda', papeis(['largura']));
    expect(await passo(n)).toEqual([4, 'contorno por desenhar, principal']);
    contorno(n, 'lateral');
    expect(await passo(n)).toEqual([4, 'contorno por criticar, principal']);
    nota(n, 'lateral', 'regioes', 9);
    expect(await passo(n)).toEqual([4, 'contorno por desenhar, de']);
    expect((await lugar(n)).falta).toBe('o contorno da referência de apoio frontal, que mede largura');
    contorno(n, 'frontal', 10, { reprovado: ['abaixo do mínimo na borda (0.8): base'] });
    expect(await passo(n)).toEqual([4, 'contorno por desenhar, de']);
    contorno(n, 'frontal');
    nota(n, 'frontal', 'regioes', 9);
    expect(await passo(n)).toEqual([4, 'prancha por desenhar, principal']);
    prancha(n, 2);
    expect(await passo(n)).toEqual([4, 'prancha por desenhar, principal']);
    prancha(n);
    expect(await passo(n)).toEqual([4, 'prancha por criticar, principal']);
    nota(n, 'lateral', 'prancha', 9);
    expect(await lugar(n)).toMatchObject({ lugar: 'modelar-parte', regra: 7 });
    /* o contorno que muda depois reabre as duas séries */
    contorno(n, 'lateral', 12);
    expect(await passo(n)).toEqual([4, 'contorno por criticar, principal']);
    nota(n, 'lateral', 'regioes', 9);
    expect(await passo(n)).toEqual([4, 'prancha por desenhar, principal']);
  });

  it('o defeito de forma visto na prancha volta ao contorno, e o de cota fica com a prancha', async () => {
    for (const [nome, tipo, sentido, esperado] of [['forma', 'espessura', 'maior', 'contorno'], ['cota', 'cota', 'mal_posta', 'prancha']]) {
      peca(nome, { 'referencias/papeis.json': { imagens: { lateral: { papel: 'principal' } } } });
      contorno(nome, 'lateral');
      nota(nome, 'lateral', 'regioes', 9);
      prancha(nome);
      nota(nome, 'lateral', 'prancha', 6, [{ parte: 'base', tipo, sentido, onde: 'no topo', evidencia: 'prova' }]);
      expect(await passo(nome)).toEqual([4, `${esperado} por desenhar, principal`]);
      expect((await lugar(nome, 'desenhista')).ficha.texto).toContain(`defeito 1, em \`base\`: \`${tipo}\` ${sentido} em no topo`);
    }
  });

  it('a ficha do crítico não traz semente, nota nem história, e o papel fora do passo é recusado com o motivo', async () => {
    const n = peca('critico', { 'referencias/papeis.json': { imagens: { lateral: { papel: 'principal' } } } });
    contorno(n, 'lateral');
    nota(n, 'lateral', 'regioes', 4, [{ parte: 'base', tipo: 'espessura', sentido: 'maior', onde: 'no topo', evidencia: 'o achado antigo' }]);
    expect((await lugar(n, 'critico')).semFicha).toContain('o passo de agora é contorno por desenhar, e o papel critico não entra nele');
    contorno(n, 'lateral', 12);
    const l = await lugar(n, 'critico');
    expect(l.falta).toBe('o veredito sobre o contorno de lateral');
    expect(l.ficha.texto).toContain(`#### Etapa 1\n\nAbra o alvo (procedural/pecas/${n}/referencias/lateral.png).`);
    expect(l.ficha.texto).toContain('### Passo: contorno por criticar');
    expect(l.ficha.texto).not.toMatch(/### Passo: prancha|\{\{|o achado antigo|rodada-|nota 4/);
    expect(l.ficha.texto).not.toContain(String(SEMENTE));
    expect((await lugar(n, 'desenhista')).semFicha).toContain('o papel desenhista não entra nele');
  });

  it('o veredito de outro desenho, o segundo sobre o mesmo desenho reprovado e a prancha antes do contorno são recusados', async () => {
    const n = peca('velho', { 'referencias/papeis.json': { imagens: { lateral: { papel: 'principal' } } } });
    contorno(n, 'lateral');
    const codigo = /"desenho": "([0-9a-f]{12})"/.exec((await lugar(n, 'critico')).ficha.texto)[1];
    const julgar = (valor, desenho) => registrarRodada(`${base(n, 'lateral')}.regioes.rodadas`, { campo: 'regioes', julgado: {}, por: 'veredito simulado, 2026-12-22', estado: julgadoDoContorno(base(n, 'lateral')) },
      { nota: valor, defeitos: valor < 9 ? [{ parte: 'base', tipo: 'espessura', sentido: 'maior' }] : [], desenho });
    julgar(7, codigo);
    expect(() => julgar(9, codigo)).toThrow('o desenho é o mesmo da rodada 1, que teve nota 7');
    contorno(n, 'lateral', 12);
    expect(() => julgar(9, codigo)).toThrow(`o veredito é do desenho "${codigo}"`);
    expect(() => exigirContornosFechados([base(n, 'lateral')])).toThrow('o contorno de lateral não está fechado (nota 7 na rodada 1)');
    julgar(9, codigoDoDesenho(julgadoDoContorno(base(n, 'lateral')).impressao));
    expect(() => exigirContornosFechados([base(n, 'lateral')])).not.toThrow();
  });

  it('a parte do PLANO sem região no contorno e a região de nome estranho aparecem no estado de quem conduz', async () => {
    const n = peca('sem-regiao', { 'referencias/papeis.json': { imagens: { lateral: { papel: 'principal' } } } });
    contorno(n, 'lateral', 10, { regioes: { baze: { contornoMm: [[0, 0], [1, 0], [1, 1]] }, cabo: { foraDoModelo: true, contornoMm: [[0, 0], [1, 0], [1, 1]] } } });
    const { texto } = (await lugar(n)).ficha;
    expect(texto).toContain('partes do `PLANO` sem região no contorno: `base`');
    expect(texto).toContain('regiões que não são parte do `PLANO` nem `foraDoModelo`: `baze`');
  });
});

it('a legenda da prancha que mudou de palavras não reabre a prancha já julgada', () => {
  const alvo = join(RAIZ, 'legenda');
  const svg = (metodo) => writeFileSync(`${alvo}.prancha.svg`, comAsFontes(`<svg><text>Milímetros. 3 partes pelo ${metodo}. Parte escondida</text></svg>`, alvo, {}, 0));
  svg('watershed com sementes');
  const julgada = julgadoDaPrancha(alvo);
  svg('contorno da imagem');
  expect(julgadoDaPrancha(alvo)).toEqual(julgada);
  svg('contorno a olho');
  expect(julgadoDaPrancha(alvo).impressao).not.toEqual(julgada.impressao);
});

describe('a etapa escolher-forma', () => {
  const FORMA = { id: 'a', op: 'cubo', args: { larg: 1, alt: 1, prof: 1 }, centro: [0, 0, 0] };
  const ABERTO = { emAberto: true, plano: 'a ponta: reta ou chanfrada', opcoes: [{ titulo: 'reta', nota: 'quina viva', formas: [FORMA] }, { titulo: 'chanfrada', nota: 'quina cortada', formas: [FORMA] }] };
  const escolher = (n, opcao, por = 'Fulana, 2026-12-22: a segunda') => rodarEscolha([n, `--opcao=${opcao}`, `--por=${por}`], { raiz: RAIZ, agora: '2026-12-22T12:00:00.000Z' });

  it('a escolha em aberto não segura o aceite, segura a modelagem, e gravada aparece nas decisões', async () => {
    const semImagem = { 'receita.js': `export default { PLANO: ${JSON.stringify({ ...PLANO, referencias: ['referencias/alvo.md'] })}, TOPO: { origem: 'centro da base no chão' }, contatos: [], PASSOS: [] };\n` };
    const n = peca('escolha', { ...semImagem, 'referencias/ponta.esboco.json': { ...ABERTO, opcoes: [] } }, false);
    const antes = await lugar(n);
    expect(antes.regra).toBe(3);
    expect(antes.ficha.texto).toContain('- escolha de forma em aberto, `ponta.esboco.json`: a ponta: reta ou chanfrada; opções: nenhuma ainda');
    peca('escolha', semImagem);
    expect(await escolher(n, 'reta')).toMatchObject({ codigo: 2, texto: expect.stringContaining('tem 0 opção(ões)') });
    gravar(n, { 'referencias/ponta.esboco.json': ABERTO });
    const l = await lugar(n);
    expect(l).toMatchObject({ lugar: 'escolher-forma', regra: 5 });
    expect(l.ficha.texto).toContain(`npm run esboco:nucleo -- procedural/pecas/${n}/referencias/ponta.esboco.json --so-montar`);
    expect(l.ficha.texto).not.toContain('{{');
    expect(await escolher(n, 'curva')).toMatchObject({ codigo: 2, texto: expect.stringContaining('esperado um dos títulos de ponta.esboco.json: "reta", "chanfrada"') });
    expect((await escolher(n, 'chanfrada', 'sem data')).codigo).toBe(2);
    expect(await escolher(n, 'chanfrada')).toMatchObject({ codigo: 0, texto: expect.stringContaining('lugar: modelar-parte (regra 7)') });
    expect(JSON.parse(readFileSync(`${base(n, 'ponta')}.esboco.json`, 'utf8')).escolha).toEqual({ opcao: 'chanfrada', por: 'Fulana, 2026-12-22: a segunda' });
    expect((await lugar(n, 'modelador')).ficha.texto).toContain('- escolha de forma, `ponta.esboco.json`: chanfrada (quina cortada); Fulana, 2026-12-22: a segunda');
    expect(await escolher(n, 'reta')).toMatchObject({ codigo: 2, texto: expect.stringContaining('não tem esboço com "emAberto": true e sem "escolha"') });
  });

  it('a escolha escrita à mão que não é uma opção, ou sem quem escolheu, não passa da regra 5', async () => {
    for (const [nome, escolha] of [['mao-a', { opcao: 'curva', por: 'Fulana, 2026-12-22: a curva' }], ['mao-b', { opcao: 'reta' }], ['mao-c', 'tanto faz']]) {
      const l = await lugar(peca(nome, { 'referencias/papeis.json': { imagens: { lateral: { papel: 'apoio', motivo: 'só o caráter', mede: [] } } }, 'referencias/ponta.esboco.json': { ...ABERTO, escolha } }));
      expect(l).toMatchObject({ lugar: 'escolher-forma', regra: 5 });
      expect(l.ficha.texto).toContain('que não vale');
      expect(l.ficha.texto).toContain('- nenhuma imagem é `principal`: nenhuma vira prancha');
      expect(l.ficha.texto).toContain('| altura | 100 | prova |');
    }
    await expect(lugar(peca('mao-d', { 'referencias/ponta.esboco.json': { ...ABERTO, emAberto: 'true' } }))).rejects.toThrow('"emAberto" recebeu "true"');
  });

  it('o leitor do esboço aceita os dois campos e recusa a escolha que não é uma das opções', () => {
    const motivos = (json) => lerEsboco(json).recusas.map((r) => r.motivo).join('\n');
    expect(motivos(ABERTO)).toBe('');
    expect(motivos({ ...ABERTO, escolha: { opcao: 'reta', por: 'x' } })).toBe('');
    expect(motivos({ ...ABERTO, escolha: { opcao: 'curva', por: 'x' } })).toContain('"escolha" recebeu');
    expect(motivos({ ...ABERTO, emAberto: 'sim' })).toContain('"emAberto" recebeu "sim"');
  });
});
