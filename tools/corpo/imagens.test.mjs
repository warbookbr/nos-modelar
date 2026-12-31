/* imagens.test.mjs — a folha de imagens padrão do corpo: no corpo reprovado em 2026-12-29 o degrau do braço entra nos piores instantes sem ninguém o indicar, e no de
 * antes do conserto não; a figura tem na tela o tamanho que a distância dá; o pedido leva as perguntas do `familia.json` e do guia; e a pasta do crítico sai igual duas
 * vezes, sem nome, e é recusada quando um nome é plantado nela.
 * ---
 * defeito: folha que deixa o pior instante de fora, ou pasta do crítico que diz o nome do movimento ou da versão
 * escopo: [tools/corpo/, procedural/familias/corpo/]
 * camada: lento
 * teto: 400
 * origem: a revisão de 2026-12-29, em que o degrau no braço só apareceu a quem escolheu o instante; fatia 10 do plano de corpo por nível, ferramenta 3
 * prova: tools/corpo/imagens.test.mjs, casos "o degrau do braço entra sem ninguém indicar o instante" e "recusa a pasta em que se plantou um nome"
 * --- */
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import contrato from '../../procedural/familias/corpo/familia.json' with { type: 'json' };
import { acabaNoChao } from '../../procedural/familias/corpo/conferencia.js';
import { desenhar } from '../../procedural/familias/corpo/desenho.js';
import { folhasDoCorpo, pioresInstantesDaMedida } from '../../procedural/familias/corpo/folha.js';
import { prepararEsqueleto } from '../../procedural/familias/corpo/medidas.js';
import { clipesDoCorpo } from './biblioteca.mjs';
import { gravarVersao, lerVersao, medirMalhas } from './comparacao.mjs';
import { conferirPastaDoCritico, gravarFolha, nomesProibidos, pedidoDoCritico, recusarPasta, versoesDaFolha } from './imagens.mjs';

const BANCO = 'docs/modelar/banco-de-provas/corpo-por-nivel-2026-12-26/corpo-reprovado';
const pasta = mkdtempSync(join(tmpdir(), 'folha-do-corpo-'));
afterAll(() => rmSync(pasta, { recursive: true, force: true }));

describe('os piores instantes', () => {
  it('o degrau do braço entra sem ninguém indicar o instante, e antes do conserto do ombro não há degrau', async () => {
    const degrau = async (arquivo) => {
      const { esqueleto, versoes } = versoesDaFolha(`${BANCO}/${arquivo}#forte`), prep = prepararEsqueleto(esqueleto);
      const quedas = new Set(clipesDoCorpo().map((r) => r.clipe).filter((c) => acabaNoChao(prep, c)).map((c) => c.id));
      const tabelas = await medirMalhas(esqueleto, { [versoes[0].nome]: versoes[0].perto });
      return pioresInstantesDaMedida(tabelas, { quedas }).filter((x) => x.medida === 'dobra' && /^braco\./.test(x.osso) && x.valor > 0.3);
    };
    const achado = await degrau('malhas.json.gz'); expect(achado.length).toBeGreaterThan(0); expect(achado[0].onde).toBeGreaterThan(0.4); expect(achado[0].onde).toBeLessThan(0.55);
    expect(await degrau('antes-do-conserto.json.gz')).toEqual([]);
  }, 400000);

  it('o pior de cada medida entra, mesmo atrás de uma medida de número grande', () => {
    const lugares = Object.fromEntries(Array.from({ length: 20 }, (_, i) => [`osso o${i}`, { cruzadas: [100 + i, i, null] }]));
    const l = pioresInstantesDaMedida({ v: { m: { ...lugares, 'osso z': { dobra: [0.2, 0, 0.5] } } } });
    expect(l.filter((x) => x.medida === 'dobra')).toHaveLength(1); expect(l.filter((x) => x.medida === 'cruzadas')).toHaveLength(2);
  });
});

describe('as folhas', () => {
  it('a figura tem a 4, 15 e 25 m a altura que a tela de 1080 linhas e 60 graus dá', () => {
    const { esqueleto, versoes } = versoesDaFolha('pessoa-1'), prep = prepararEsqueleto(esqueleto);
    const f = folhasDoCorpo({ versoes, esqueleto, prep, instantes: [], clipes: [] }).find((x) => x.id === 'distancias');
    const altura = Math.max(...versoes[0].perto.vertices.map((p) => p[1]));
    [4, 15, 25].forEach((m, i) => {
      const img = { largura: f.w, altura: f.h, rgba: new Uint8Array(f.w * f.h * 4) }; desenhar(img, 0, 0, f.w, f.h, { ...f.linhas[i][2], silhueta: true });
      const cheias = []; for (let y = 2; y < f.h; y += 1) for (let x = 2; x < f.w; x += 1) if (img.rgba[(y * f.w + x) * 4] < 150) { cheias.push(y); break; }
      const esperado = (altura * 540) / (m * 1000 * Math.tan(Math.PI / 6)); expect(Math.abs(cheias.at(-1) - cheias[0] + 1 - esperado), `${m} m`).toBeLessThan(esperado * 0.05 + 2);
    });
  });

  it('o pedido leva as perguntas da família e do guia', () => {
    const t = pedidoDoCritico(['corpo', 'cabeca', 'pontas', 'tela', 'posicoes', 'movimento'].map((grupo, i) => ({ grupo, arquivo: `0${i + 1}.png` })));
    for (const p of Object.values(contrato.perguntas).flat()) expect(t).toContain(p);
    for (const p of [/O que é isto, e que idade/, /Em que quadro e lugar o corpo muda de forma/, /O que mais parece estranho/i]) expect(t).toMatch(p);
    expect(t).not.toMatch(/Quantos personagens diferentes/);
  });
});

describe('a pasta do crítico', () => {
  const opcoes = () => ({ critico: true, clipes: clipesDoCorpo().map((r) => r.clipe).filter((c) => /^(correr|golpe)-a$/.test(c.id)), so: ['repouso', 'piores'] });
  const arquivos = (d) => readdirSync(d).map((n) => [n, readFileSync(join(d, n)).toString('base64')]);

  it('o nome que é palavra comum do pedido não recusa a pasta, e a pasta recusada não fica no disco', async () => {
    const origem = lerVersao('zumbi-b'), arquivo = gravarVersao({ ...origem, malhas: { 'a-perto': origem.malhas.perto, 'b-perto': origem.malhas.perto } }, join(pasta, 'corpo', 'corpo.json'));
    const r = await gravarFolha(arquivo, { pasta: join(pasta, 'comum'), ...opcoes() }), proibidos = nomesProibidos(arquivo, versoesDaFolha(arquivo).versoes);
    expect(proibidos).toEqual(expect.arrayContaining(['corpo', 'corpo.json', 'a', 'b'])); expect(conferirPastaDoCritico(r.destino, proibidos)).toEqual([]);
    const errada = join(pasta, 'errada'); mkdirSync(errada); writeFileSync(join(errada, 'pedido.md'), `${readFileSync(join(r.destino, 'pedido.md'), 'utf8')}\nA versão b é a nova.\n`);
    expect(() => recusarPasta(errada, proibidos)).toThrow(/pedido\.md: tem o nome 'b'/); expect(existsSync(errada)).toBe(false);
  }, 400000);

  it('sai igual duas vezes, sem nome, e recusa a pasta em que se plantou um nome', async () => {
    const a = await gravarFolha('zumbi-b', { pasta: join(pasta, 'a'), ...opcoes() }), b = await gravarFolha('zumbi-b', { pasta: join(pasta, 'b'), ...opcoes() });
    expect(arquivos(a.destino)).toEqual(arquivos(b.destino)); expect(a.destino).toMatch(/critico-[0-9a-f]{8}$/);
    expect(a.instantes.length).toBeGreaterThan(0); expect(a.instantes.filter((x) => x.movimento.startsWith('pose:'))).toEqual([]);
    const proibidos = nomesProibidos('zumbi-b', versoesDaFolha('zumbi-b').versoes); expect(conferirPastaDoCritico(a.destino, proibidos)).toEqual([]);
    expect(JSON.parse(readFileSync(a.indice, 'utf8')).sha256).toMatch(/^[0-9a-f]{64}$/);
    const planta = (faz, diz) => {
      const d = join(pasta, `planta-${String(diz).replace(/\W/g, '')}`); rmSync(d, { recursive: true, force: true }); const g = mkdtempSync(`${d}-`);
      for (const n of readdirSync(a.destino)) copyFileSync(join(a.destino, n), join(g, n)); faz(g); expect(conferirPastaDoCritico(g, proibidos).join('\n'), String(diz)).toMatch(diz);
    };
    planta((g) => copyFileSync(join(g, '01.png'), join(g, 'golpe-a.png')), /golpe-a\.png: tem o nome 'golpe-a'/);
    planta((g) => writeFileSync(join(g, 'pedido.md'), `${readFileSync(join(g, 'pedido.md'), 'utf8')}\nEste é o zumbi-b.\n`), /pedido\.md: tem o nome 'zumbi-b'/);
    for (const colado of ['zumbib', 'golpeA', 'zumbis']) planta((g) => writeFileSync(join(g, 'pedido.md'), `${readFileSync(join(g, 'pedido.md'), 'utf8')}\nVeja o ${colado}.\n`), /pedido\.md: tem o nome '(zumbi|golpe)/);
    planta((g) => { const p = readFileSync(join(g, '01.png')), texto = Buffer.from('\0\0\0\u0004tEXtnome\0\0\0\0', 'latin1'); writeFileSync(join(g, '01.png'), Buffer.concat([p.subarray(0, -12), texto, p.subarray(-12)])); }, /bloco tEXt/);
    planta((g) => copyFileSync(a.indice, join(g, 'indice.json')), /indice\.json: não é figura/);
  }, 400000);
});
