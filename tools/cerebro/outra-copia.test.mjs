/* O que só se prova noutra cópia do repositório: a ficha sai igual, byte a byte, em qualquer pasta e em qualquer processo; e cada comando que
   grava, chamado com a peça noutro lugar, recusa ou avisa como `docs/modelar/cerebro/o-que-grava.md` diz. As peças de prova nascem na cópia.
 * ---
 * defeito: ficha que muda com a máquina, com o caminho absoluto ou com a data; comando de ficha que grava fora do lugar sem dizer nada; comando novo numa ficha sem linha na tabela do que grava
 * escopo: [tools/cerebro/, docs/modelar/cerebro/, tools/modelar/rodada-de-modelagem.mjs, tools/modelar/etapas-da-montagem.mjs, tools/modelar/absorver-ajuste.mjs, tools/modelar/contorno-da-imagem.mjs, tools/modelar/prancha/prancha-dos-contornos.mjs, tools/modelar/vistas-para-critica.mjs]
 * camada: lento
 * teto: 150
 * origem: plano cérebro por etapa e técnica, fatia 5, 2026-12-22
 * prova: tools/cerebro/outra-copia.test.mjs, caso "todo comando e toda opção citados numa ficha estão numa das duas tabelas"
 * --- */
import { execFile, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { impressaoDasFontes } from '../modelar/rodada-de-modelagem.mjs';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const COPIA = realpathSync(mkdtempSync(join(tmpdir(), 'outra-copia-')));
afterAll(() => rmSync(COPIA, { recursive: true, force: true }));

/* a de base, com loft; a de revolução; e o objeto de várias peças */
const DO_ACERVO = ['carro-lowpoly-base', 'garrafa-de-vidro', 'braco-robotico'];
/* o relógio do processo 400 dias à frente: a data gravada nos fatos fica igual, e a tirada do dia em que se roda aparece como diferença */
const ADIANTADO = `data:text/javascript,${encodeURIComponent(`const D = Date, salto = 400 * 864e5;
globalThis.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + salto); } static now() { return D.now() + salto; } };`)}`;
const rodarEm = (raiz, script, args = [], antes = []) => {
  const r = spawnSync(process.execPath, [...antes, join(raiz, script), ...args], { cwd: raiz, encoding: 'utf8', timeout: 90_000 });
  return { codigo: r.status, texto: `${r.stdout}${r.stderr}` };
};
/* a mesma chamada sem esperar uma pela outra: as três de cada peça só leem, e em fila passaram de 60 s no CI (2026-12-26) */
const rodarJunto = (raiz, script, args, antes = []) => new Promise((pronto) => {
  execFile(process.execPath, [...antes, join(raiz, script), ...args], { cwd: raiz, encoding: 'utf8', timeout: 90_000, maxBuffer: 1 << 26 }, (erro, saida, erros) => pronto({ codigo: erro ? erro.code ?? null : 0, texto: `${saida}${erros}` }));
});

beforeAll(() => {
  for (const pasta of ['tools', 'src', 'modulos', 'docs/modelar/cerebro', 'docs/modelar/planos', 'docs/modelar/decisoes', 'package.json']) {
    cpSync(join(REPO, pasta), join(COPIA, pasta), { recursive: true, filter: (de) => !/\/(bancadas\/out|node_modules)(\/|$)/.test(de.slice(REPO.length)) });
  }
  cpSync(join(REPO, 'procedural'), join(COPIA, 'procedural'), { recursive: true, filter: (de) => !/^\/procedural\/pecas\/./.test(de.slice(REPO.length)) });
  for (const peca of DO_ACERVO) cpSync(join(REPO, 'procedural/pecas', peca), join(COPIA, 'procedural/pecas', peca), { recursive: true });
  symlinkSync(realpathSync(join(REPO, 'node_modules')), join(COPIA, 'node_modules'), 'junction');
}, 60_000);

describe('a mesma pasta dá a mesma ficha', () => {
  it('byte a byte, em dois processos e noutra cópia do repositório, com o relógio noutro dia e sem caminho absoluto', async () => {
    const relogio = (antes) => Number(spawnSync(process.execPath, [...antes, '-p', 'new Date().getTime() - Date.UTC(2020, 0)'], { encoding: 'utf8' }).stdout);
    expect(relogio(['--import', ADIANTADO]) - relogio([]), 'o relógio adiantado não pegou').toBeGreaterThan(399 * 864e5);
    for (const peca of DO_ACERVO) {
      const [aqui, denovo, la] = await Promise.all([[REPO], [REPO, ['--import', ADIANTADO]], [COPIA]].map(([raiz, antes]) => rodarJunto(raiz, 'tools/cerebro/lugar.mjs', [peca], antes)));
      expect(aqui.codigo, aqui.texto).toBe(0);
      expect(aqui.texto).toContain(peca);
      expect(denovo.texto).toBe(aqui.texto);
      expect(la.texto).toBe(aqui.texto);
      for (const proibido of [REPO, COPIA]) expect(aqui.texto).not.toContain(proibido);
    }
  }, 120_000);
});

/* ---------- a tabela do que grava ---------- */

const TABELA = readFileSync(join(REPO, 'docs/modelar/cerebro/o-que-grava.md'), 'utf8');
const codigos = (celula) => [...celula.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
const linhasDe = (titulo) => TABELA.split(/^(?=## )/m).find((s) => s.startsWith(`## ${titulo}\n`)).split('\n').filter((l) => /^\| `/.test(l)).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
const GRAVAM = linhasDe('Gravam na peça').map(([comandos, opcoes, , fora]) => ({ comandos: codigos(comandos), opcoes: codigos(opcoes), fora }));
const NAO_GRAVAM = linhasDe('Não gravam na peça').map(([comandos, opcoes]) => ({ comandos: codigos(comandos), opcoes: codigos(opcoes) }));
const BASE = /^(npm run [a-z][a-z:-]*|node tools\/\S+\.mjs)/;
/* base do comando => o que a tabela aceita dele: as opções, e se o comando sem opção nenhuma tem linha */
const NA_TABELA = new Map();
for (const { comandos, opcoes } of [...GRAVAM, ...NAO_GRAVAM]) {
  for (const c of comandos) {
    const base = BASE.exec(c)[1];
    const dele = NA_TABELA.get(base) ?? { opcoes: new Set(), nu: false };
    const flag = /--[a-z-]+/.exec(c.slice(base.length))?.[0];
    if (flag) dele.opcoes.add(flag); else dele.nu = true;
    for (const o of opcoes) dele.opcoes.add(o);
    NA_TABELA.set(base, dele);
  }
}
/* os comandos escritos num texto, até o fim do trecho de código; o nome do npm sem os dois traços é citação, e não chamada */
const comandosDe = (texto) => [...texto.matchAll(/(npm run [a-z][a-z:-]*|node tools\/[\w/.-]+\.mjs)([^`\n]*)/g)].map(([, base, resto]) => {
  const flags = [...resto.replace(/"[^"]*"/g, '""').matchAll(/(?<=\s|\[)--[a-z][a-z-]*/g)].map((m) => m[0]);
  return { base: base.replace(/[:-]+$/, ''), flags, citado: !resto.trim() };
});
const foraDaTabela = (texto) => comandosDe(texto).flatMap(({ base, flags, citado }) => {
  const dele = NA_TABELA.get(base);
  if (!dele) return [`${base}: não está em nenhuma das duas tabelas`];
  if (!flags.length && !citado && !dele.nu) return [`${base}, sem opção: não está na tabela`];
  return flags.filter((o) => o !== '--ajuda' && !dele.opcoes.has(o)).map((o) => `${base} ${o}: a opção não está na tabela`);
});
const arquivosDe = (pasta) => readdirSync(join(REPO, pasta), { recursive: true }).map(String);

describe('o que grava', () => {
  it('todo comando e toda opção citados numa ficha estão numa das duas tabelas', () => {
    const textos = [
      ...arquivosDe('docs/modelar/cerebro').filter((n) => n.endsWith('.md') && n !== 'o-que-grava.md').map((n) => `docs/modelar/cerebro/${n}`),
      /* as janelas das fichas trazem comandos que o código monta */
      ...arquivosDe('tools/cerebro').filter((n) => n.endsWith('.mjs') && !n.endsWith('.test.mjs')).map((n) => `tools/cerebro/${n}`),
    ];
    expect(textos.length).toBeGreaterThan(30);
    expect(textos.flatMap((n) => foraDaTabela(readFileSync(join(REPO, n), 'utf8')).map((f) => `${n}: ${f}`))).toEqual([]);
    /* o que a varredura pega: o comando novo e a opção nova */
    expect(foraDaTabela('rode `npm run apagar:peca -- x` e `npm run etapas -- m.json --esquecer base`')).toEqual(['npm run apagar:peca: não está em nenhuma das duas tabelas', 'npm run etapas --esquecer: a opção não está na tabela']);
  });

  it('toda linha do que grava tem cenário, e a peça noutro lugar recebe a recusa ou o aviso que a linha diz', () => {
    const scripts = JSON.parse(readFileSync(join(REPO, 'package.json'), 'utf8')).scripts;
    montarPecasDeProva();
    const defeitos = [];
    for (const { comandos, fora } of GRAVAM) {
      expect(['recusa', 'avisa']).toContain(fora);
      for (const comando of comandos) {
        const args = CENARIOS[comando];
        if (!args) { defeitos.push(`${comando}: sem cenário neste teste`); continue; }
        const base = BASE.exec(comando)[1];
        const script = (base.startsWith('npm run ') ? scripts[base.slice(8)] : base).replace(/^node /, '');
        const { codigo, texto } = rodarEm(COPIA, script, args);
        const dizOLugar = /lugar: [a-z-]+ \(regra \d+\)/.test(texto) && /falta: /.test(texto);
        if (!dizOLugar) defeitos.push(`${comando}: não disse o lugar nem o que falta:\n${texto.slice(0, 600)}`);
        const avisou = texto.includes('AVISO DO LUGAR');
        if (fora === 'recusa' && (codigo === 0 || avisou)) defeitos.push(`${comando}: devia recusar e saiu com ${codigo}:\n${texto.slice(0, 600)}`);
        if (fora === 'avisa' && !avisou) defeitos.push(`${comando}: devia avisar e seguir:\n${texto.slice(0, 600)}`);
      }
    }
    expect(defeitos).toEqual([]);
  }, 150_000);

  it('o aviso não impede a gravação: a decisão da pessoa, o ajuste e o arquivo avulso saem com a peça noutro lugar', () => {
    expect(readFileSync(naCopia('prova-velha/rodadas/decisoes-da-pessoa.json'), 'utf8')).toContain('mais alto');
    expect(readdirSync(naCopia('prova-nova/rodadas/ajustes'))).toHaveLength(1);
    expect(existsSync(join(COPIA, 'avulso.obj'))).toBe(true);
  });

  it('a recusa não grava nada, e a peça de antes do mapa só é avisada', () => {
    expect(readdirSync(join(COPIA, 'procedural/pecas/prova-aceita/rodadas')).filter((n) => /^rodada-\d+\.json$/.test(n))).toEqual(['rodada-01.json']);
    const velha = rodarEm(COPIA, 'tools/modelar/rodada-de-modelagem.mjs', ['prova-velha', '--registrar', '--modelador', join(COPIA, 'nao-ha.md')]);
    expect(velha.texto).toMatch(/AVISO DO LUGAR: .*lugar: situacao-irregular/);
  });

  it('a peça de gerador obedece ao lugar sem o aceite do alinhamento: não é tratada como a de antes do mapa', () => {
    gravar(naCopia('prova-gerador/receita.js'), readFileSync(join(COPIA, 'procedural/familias/exemplo/receita.js'), 'utf8').replace("'../index.js'", "'../../familias/index.js'"));
    gravar(naCopia('prova-gerador/referencias/alvo.md'), 'prova');
    const sha256 = impressaoDasFontes(naCopia('prova-gerador/receita.js')).sha256;
    const rodada1 = JSON.parse(readFileSync(naCopia('prova-aceita/rodadas/rodada-01.json'), 'utf8'));
    gravar(naCopia('prova-gerador/rodadas/rodada-01.json'), { ...rodada1, peca: 'prova-gerador', partes: ['corpo', 'porta', 'painel', 'vidro', 'botao', 'indicador', 'pes', 'grelha', 'puxador'].map((nome) => ({ nome, confere: true, observacao: '' })), receita: { ...rodada1.receita, sha256, fontes: sha256 } });
    const r = rodarEm(COPIA, 'tools/modelar/rodada-de-modelagem.mjs', ['prova-gerador', '--registrar', '--modelador', join(COPIA, 'nao-ha.md')]);
    expect(r.texto).toMatch(/lugar: decidir \(regra 9\)[^]*Nada foi gravado/);
    expect(r.texto).not.toContain('AVISO DO LUGAR');
  });

  it('o ajuste que chega antes do veredito não impede registrar a rodada, e com a receita já julgada impede', () => {
    const registrar = () => rodarEm(COPIA, 'tools/modelar/rodada-de-modelagem.mjs', ['prova-ajustada', '--registrar', '--modelador', join(COPIA, 'nao-ha.md')]).texto;
    expect(registrar()).toMatch(/AVISO DO LUGAR: .*lugar: absorver-ajuste/);
    gravar(naCopia('prova-ajustada/rodadas/rodada-01.json'), readFileSync(naCopia('prova-aceita/rodadas/rodada-01.json'), 'utf8').replace('"prova-aceita"', '"prova-ajustada"'));
    expect(registrar()).toMatch(/lugar: absorver-ajuste[^]*Nada foi gravado/);
  });
});

/* ---------- as peças de prova ---------- */

const naCopia = (...partes) => join(COPIA, 'procedural/pecas', ...partes);
const gravar = (alvo, conteudo) => { mkdirSync(dirname(alvo), { recursive: true }); writeFileSync(alvo, typeof conteudo === 'string' ? conteudo : JSON.stringify(conteudo)); };
const PLANO = { objeto: 'peça de prova da tabela do que grava', referencias: ['alvo.md'], escala: { medida: 'altura', milimetros: 1000 }, partes: [{ nome: 'corpo', forma: 'caixa reta de prova', tecnica: 'cubo', tecnicas: ['primitivas'] }], criteriosDeReprovacao: ['o corpo não é uma caixa'] };
const RECEITA = `export default { PLANO: ${JSON.stringify(PLANO)}, PARAMS: {}, PASSOS: [['cubo', { lado: 1 }], ['parte', { nome: 'corpo', sel: { tudo: true } }]] };\n`;
const alinhamento = (aceito) => `# Prova\n\n## Medidas\n\n| Medida | Milímetros | Fonte |\n| --- | --- | --- |\n| altura | 1000 | prova |\n\n## Partes\n\n1. \`base\`\n2. \`braco\`\n\n## Aceite\n\n${aceito ? '- alinhamento: aceito pela pessoa em 2026-12-22, "pode"' : ''}\n`;
const FALA = 'Prova, 2026-12-22: pode';

function montarPecasDeProva() {
  /* aceita: a rodada fechou, a pessoa aceitou e não há destino, então o lugar é o fim do mapa */
  gravar(naCopia('prova-aceita/receita.js'), RECEITA);
  gravar(naCopia('prova-aceita/ALINHAMENTO.md'), alinhamento(true));
  const sha256 = impressaoDasFontes(naCopia('prova-aceita/receita.js')).sha256;
  gravar(naCopia('prova-aceita/rodadas/rodada-01.json'), { formato: 'mecanifica.rodada-de-modelagem', versao: 1, peca: 'prova-aceita', numero: 1, registradaEm: '2026-12-22T10:00:00.000Z', medidas: { passou: true, relatorio: 'prova' }, partes: [{ nome: 'corpo', confere: true, observacao: '' }],
    receita: { sha256, fontes: sha256, diferenca: { primeira: true, removidas: 0, acrescentadas: 0, linhas: [] } }, notaDePassagem: 'prova', veredito: { formato: 'mecanifica.veredito-de-forma', versao: 1, alvo: 'alvo.md', nota: 9, defeitos: [], observacao: 'prova' } });
  gravar(naCopia('prova-aceita/rodadas/decisoes-da-pessoa.json'), { formato: 'mecanifica.decisoes-da-pessoa', versao: 2, peca: 'prova-aceita', decisoes: [{ rodada: 1, decisao: FALA, gravadaEm: '2026-12-22T11:00:00.000Z', efeito: 'aceita' }] });
  gravar(naCopia('prova-aceita/rodadas/ajustes/ajuste-1.json'), { ...AJUSTE, absorvidoPor: sha256 });
  gravar(join(COPIA, 'ajuste-novo.json'), AJUSTE);
  /* ajustada: a primeira rodada espera o veredito, e a pessoa já mandou um ajuste */
  gravar(naCopia('prova-ajustada/receita.js'), RECEITA);
  gravar(naCopia('prova-ajustada/ALINHAMENTO.md'), alinhamento(true));
  gravar(naCopia('prova-ajustada/rodadas/ajustes/ajuste-1.json'), AJUSTE);
  /* velha: de antes do mapa, com rodada e sem o aceite do alinhamento */
  gravar(naCopia('prova-velha/receita.js'), RECEITA);
  gravar(naCopia('prova-velha/rodadas/rodada-01.json'), readFileSync(naCopia('prova-aceita/rodadas/rodada-01.json'), 'utf8').replace('"prova-aceita"', '"prova-velha"'));
  gravar(naCopia('prova-velha/ALINHAMENTO.md'), alinhamento(false));
  /* nova: sem o aceite do alinhamento e sem rodada nenhuma */
  gravar(naCopia('prova-nova/receita.js'), RECEITA.replace(PLANO.objeto, 'prova'));
  gravar(naCopia('prova-nova/ALINHAMENTO.md'), alinhamento(false));
  /* objeto: as duas peças sem rodada */
  for (const id of ['base', 'braco']) gravar(naCopia('prova-objeto/partes', id, 'receita.js'), RECEITA);
  gravar(naCopia('prova-objeto/ALINHAMENTO.md'), alinhamento(true));
  gravar(naCopia('prova-objeto/montagem.json'), { formato: 'mecanifica.montagem', versao: 5, id: 'prova-objeto', categoria: 'moveis', instancias: ['base', 'braco'].map((id) => ({ id, alvo: { tipo: 'peca', ref: `prova-objeto/${id}` } })), etapas: ['base', 'braco'], relacoes: [], posicoes: [], vinculos: [] });
}
const AJUSTE = { formato: 'mecanifica.ajuste-de-malha', versao: 1, vertices: [] };
const OBJETO = 'procedural/pecas/prova-objeto/montagem.json';
const refs = 'procedural/pecas/prova-nova/referencias/lateral';
const rodada = 'node tools/modelar/rodada-de-modelagem.mjs';
const CENARIOS = {
  'npm run receita:esqueleto': ['prova-aceita', '--escala=altura total:160'],
  'npm run alinhamento --aceite': ['prova-nova', '--aceite', FALA],
  'npm run escolha --opcao': ['prova-aceita', '--opcao=A', `--por=${FALA}`],
  'npm run contorno --registrar': [`--regioes=${refs}.regioes.json`, '--registrar=veredito.json', '--por=Prova'],
  'npm run contorno:prancha --registrar': [`${refs}.contornos.json`, '--registrar=veredito.json', '--por=Prova'],
  'npm run contorno --regioes': [`${refs}.png`, `--regioes=${refs}.regioes.json`],
  'npm run contorno:prancha': [`${refs}.contornos.json`],
  [`${rodada} --registrar`]: ['prova-aceita', '--registrar', '--modelador', 'recado.md'],
  [`${rodada} --conferir`]: ['prova-objeto/base', '--conferir'],
  [`${rodada} --sem-rodada`]: ['prova-aceita', '--sem-rodada', FALA, '--motivo', 'prova'],
  [`${rodada} --limite`]: ['prova-aceita', '--limite=9', '--por', FALA, '--motivo', 'prova'],
  [`${rodada} --decisao-da-pessoa`]: ['prova-velha', '--decisao-da-pessoa', 'Prova, 2026-12-22: quero mais alto', '--rodada', '1', '--efeito', 'muda'],
  'npm run absorver --guardar': ['ajuste-novo.json', '--receita=prova-nova', '--guardar'],
  'npm run absorver --gravar': ['procedural/pecas/prova-aceita/rodadas/ajustes/ajuste-1.json', '--receita=prova-aceita', '--gravar'],
  'npm run etapas --fixar': [OBJETO, '--fixar', 'base', '--por', FALA, '--aceite-humano'],
  'npm run etapas --reabrir': [OBJETO, '--reabrir', 'base', '--por', FALA],
  'npm run etapas --gravar': [OBJETO, '--auditar', '--gravar'],
  'npm run exportar:destino': ['prova-nova'],
  'npm run exportar:step': ['--arquivo=procedural/pecas/prova-nova/receita.js', '--saida=avulso.step'],
  'npm run exportar:obj': ['--arquivo=procedural/pecas/prova-nova/receita.js', '--saida=avulso.obj'],
  'npm run exportar:gltf': ['prova-nova', '--saida=avulso.glb'],
  'npm run exportar:ficha': ['prova-objeto'],
  'npm run vistas:critica': ['prova-nova'],
  'npm run folha:decisao': ['prova-nova'],
};
