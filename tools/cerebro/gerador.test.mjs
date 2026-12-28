/* A peça que sai de um gerador: a ficha curta com o contrato da família, e o aceite da pessoa que muda de lugar só para ela. As peças de prova
   nascem numa pasta temporária, com o passo que lança erro se alguém o executar.
 * ---
 * defeito: peça feita do zero que gera sem o aceite do alinhamento, peça de gerador que fecha sem a pessoa aceitar a forma, ficha curta que cresce ou que não traz o que a família aceita
 * escopo: [tools/cerebro/gerador.mjs, tools/cerebro/lugar.mjs, docs/modelar/cerebro/etapas/alinhar-gerador.md, docs/modelar/cerebro/etapas/alinhar.md, docs/modelar/cerebro/etapas/criticar-gerador.md, docs/modelar/cerebro/etapas/decidir-gerador.md, procedural/familias/]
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
import { impressaoDasFontes, linhaDaAcao } from '../modelar/rodada-de-modelagem.mjs';
import { rodar as rodarAlinhamento } from './alinhamento.mjs';
import { contratoDaFamilia, linhasDoGerador } from './gerador.mjs';
import { linhaDoLugar, lugarDaPeca, rodar } from './lugar.mjs';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const RAIZ = mkdtempSync(join(tmpdir(), 'gerador-'));
afterAll(() => rmSync(RAIZ, { recursive: true, force: true }));
const pastaDe = (nome) => join(RAIZ, 'procedural/pecas', nome);
const gravar = (nome, arquivo, conteudo) => { const alvo = join(pastaDe(nome), arquivo); mkdirSync(dirname(alvo), { recursive: true }); writeFileSync(alvo, typeof conteudo === 'string' ? conteudo : JSON.stringify(conteudo)); };
/* a receita chama a família de verdade, como a do exemplo da ficha; `aMao` acrescenta uma parte que ela não dá */
const IMPORTA = `import { chamar, criarRegistroDeFamilias } from '${join(REPO, 'procedural/familias/index.js')}';
import { expandirChamadasDeComposicao } from '${join(REPO, 'procedural/nucleo/composicoes.js')}';\n`;
const veredito = (nota, ...partes) => ({ formato: 'mecanifica.veredito-de-forma', versao: 1, alvo: 'referencias/alvo.md', nota, observacao: 'prova',
  defeitos: partes.map((parte) => ({ parte, tipo: 'angulo', onde: 'na face de cima', sentido: 'maior', evidencia: 'pende para a direita' })) });
const FECHADA = { passou: true, veredito: veredito(9) };
const COM_DEFEITO = { passou: true, veredito: veredito(5, 'esferas') };
const PARTES = ['anelExterno', 'anelInterno', 'esferas'];
const DO_ZERO = { familia: null, tecnicas: ['primitivas'] };

function peca(nome, { familia = 'rolamento', tecnicas = ['familia'], tecnicasDasEsferas = tecnicas, aMao = null, pedido = 'um rolamento de 47 mm', semRodada = null, rodadas = [], decisoes = [], escala = 47, mudou = false } = {}) {
  gravar(nome, 'receita.js', `${IMPORTA}export const derivar = (t) => chamar(criarRegistroDeFamilias().obter('rolamento'), 'r', t);
export default {
  PARAMS: { perfil: 'rolamento-6204' },
  PLANO: {
    objeto: 'peça de prova do caminho de gerador', referencias: ['referencias/alvo.md'], escala: { medida: 'diâmetro', milimetros: ${escala} },
    ${familia ? `familiaProcedural: '${familia}',` : ''}
    partes: ${JSON.stringify([...PARTES, ...(aMao ? ['tampa'] : [])].map((p) => { const t = p === 'esferas' ? tecnicasDasEsferas : tecnicas; return { nome: p, forma: `forma de prova da parte ${p}`, tecnica: 'a que a família usa', ...(t ? { tecnicas: t } : {}) }; }))},
    criteriosDeReprovacao: ['o rolamento não tem o diâmetro pedido'],
  },
  get PASSOS() { return [...expandirChamadasDeComposicao(criarRegistroDeFamilias().registroComposicoes, [derivar(this.PARAMS)]).passos, ...${JSON.stringify(aMao ?? [])}]; },
};\n`);
  const anterior = impressaoDasFontes(join(pastaDe(nome), 'receita.js')).sha256;
  /* a última rodada é da receita de hoje, ou não, quando ela `mudou` */
  if (mudou) writeFileSync(join(pastaDe(nome), 'receita.js'), `${readFileSync(join(pastaDe(nome), 'receita.js'), 'utf8')}// corrigida\n`);
  if (pedido !== null) gravar(nome, 'referencias/alvo.md', pedido);
  const sha256 = impressaoDasFontes(join(pastaDe(nome), 'receita.js')).sha256;
  rodadas.forEach((r, i) => gravar(nome, `rodadas/rodada-0${i + 1}.json`, { formato: 'mecanifica.rodada-de-modelagem', versao: 1, peca: nome, numero: i + 1, registradaEm: '2026-12-24T10:00:00.000Z', medidas: { passou: r.passou, relatorio: 'prova' }, partes: [...PARTES, ...(aMao ? ['tampa'] : [])].map((p) => ({ nome: p, confere: true, observacao: '' })),
    receita: { sha256: anterior, fontes: anterior, diferenca: { primeira: true, removidas: 0, acrescentadas: 0, linhas: [] } }, ...(r.veredito ? { veredito: r.veredito } : {}) }));
  if (decisoes.length) gravar(nome, 'rodadas/decisoes-da-pessoa.json', { formato: 'mecanifica.decisoes-da-pessoa', versao: 2, peca: nome, decisoes: decisoes.map(([rodada, efeito]) => ({ rodada, decisao: 'Prova, 2026-12-24: palavras da pessoa', gravadaEm: '2026-12-24T11:00:00.000Z', efeito })) });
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
    const TAMPA = [['cubo', { origemId: 1001, lado: 0.01 }], ['parte', { nome: 'tampa', sel: { origem: { op: 'cubo', id: 1001 } } }]];
    const paradas = {
      'do-zero': DO_ZERO,
      'familia-que-nao-existe': { familia: 'suv' },
      'com-parte-a-mao': { tecnicasDasEsferas: ['primitivas'] },
      /* a parte feita à mão que o PLANO diz ser da família */
      'a-mao-dita-familia': { aMao: TAMPA },
      'de-outra-familia': { familia: 'mola' },
    };
    for (const [nome, mudanca] of Object.entries(paradas)) {
      expect(await onde(peca(nome, mudanca)), nome).toEqual(['alinhar', 2]);
      gravar(nome, 'ALINHAMENTO.md', '# P\n\n## Medidas\n\n| M | mm |\n| --- | --- |\n| a | 80 |\n\n## Partes\n\nPeça única.\n\n## Aceite\n');
      expect(await onde(nome), nome).toEqual(['alinhar', 3]);
      expect(await onde(peca(nome, { ...mudanca, rodadas: [FECHADA] })), nome).toEqual(['situacao-irregular', 1]);
    }
    rmSync(join(pastaDe('a-mao-dita-familia'), 'rodadas'), { recursive: true });
    expect((await lugarDe('a-mao-dita-familia')).ficha.texto).toContain('a receita tem passos que a chamada dele em `derivar` não dá (cubo)');
  });

  it('o pedido escrito, as técnicas e o PLANO completo continuam obrigatórios, com a ficha curta', async () => {
    const casos = [['sem-pedido', { pedido: null }, 'referencias/alvo.md'], ['pedido-vazio', { pedido: ' \n' }, 'referencias/alvo.md'], ['sem-tecnicas', { tecnicasDasEsferas: null }, '`tecnicas` de `esferas`'], ['sem-escala', { escala: 0 }, 'o PLANO completo']];
    for (const [nome, mudanca, falta] of casos) {
      const l = await lugarDe(peca(nome, mudanca));
      expect([l.lugar, l.regra], nome).toEqual(['alinhar', 2]);
      expect(l.falta, nome).toContain(falta);
      expect(l.ficha.arquivo, nome).toMatch(/alinhar-gerador\.md$/);
      expect(l.ficha.texto, nome).not.toContain('{{');
    }
  });

  it('a peça de gerador com tudo pronto não fecha sem o aceite da forma', async () => {
    expect(await onde(peca('pronta', { rodadas: [FECHADA] }))).toEqual(['decidir', 9]);
    expect(await onde(peca('pausada', { rodadas: [FECHADA], decisoes: [[1, 'pausa']] }))).toEqual(['decidir', 9]);
    expect(await onde(peca('aceita', { rodadas: [FECHADA], decisoes: [[1, 'aceita']] }))).toEqual(['fechada', 13]);
    /* dispensar a rodada não é aceitar a forma */
    const l = await lugarDe(peca('sem-rodada', { semRodada: {} }));
    expect([l.lugar, l.regra]).toEqual(['decidir', 9]);
    expect(l.falta).toContain('o aceite da pessoa à forma, vendo a imagem');
    expect(l.ficha.texto).toContain('caso: a receita ficou sem rodada, e falta a pessoa aceitar a forma');
    expect(await onde(peca('sem-rodada-aceita', { semRodada: { decisao: { decisao: 'Prova, 2026-12-24: vi e aceito', efeito: 'aceita', gravadaEm: '2026-12-24T12:00:00.000Z' } } }))).toEqual(['fechada', 13]);
  });

  it('a rodada julgada da peça de gerador vai à pessoa com a nota e os defeitos; a feita do zero e a de medida reprovada voltam a corrigir', async () => {
    const l = await lugarDe(peca('julgada', { rodadas: [COM_DEFEITO] }));
    expect([l.lugar, l.regra]).toEqual(['decidir', 9]);
    expect(l.falta).toContain('nota 5 e 1 defeito(s)');
    expect(l.ficha.texto).toContain('defeito em `esferas`: `angulo` maior em na face de cima');
    expect(l.ficha.texto).not.toContain('de antes da correção');
    const zero = peca('zero-julgada', { ...DO_ZERO, rodadas: [COM_DEFEITO] });
    gravar(zero, 'ALINHAMENTO.md', '# P\n\n## Aceite\n\n- alinhamento: aceito pela pessoa em 2026-12-24, "pode seguir"\n');
    expect(await onde(zero)).toEqual(['modelar-parte', 10]);
    expect(await onde(peca('reprovada', { rodadas: [{ passou: false }] }))).toEqual(['modelar-parte', 10]);
    expect(await onde(peca('julgada-e-reprovada', { rodadas: [COM_DEFEITO, { passou: false }] }))).toEqual(['modelar-parte', 10]);
    expect(await onde(peca('sem-critico', { rodadas: [{ passou: true }] }))).toEqual(['criticar', 8]);
  });

  it('a correção depois do crítico pede medida aprovada e não outro crítico, e a resposta diz de que rodada é a imagem julgada', async () => {
    const mudou = await lugarDe(peca('corrigida', { rodadas: [COM_DEFEITO], mudou: true }));
    expect([mudou.lugar, mudou.regra]).toEqual(['criticar', 8]);
    expect(mudou.falta).toContain('sem crítico novo');
    expect(mudou.ficha.texto).toContain('registre só com `--modelador`');
    const medida = await lugarDe(peca('corrigida-e-medida', { rodadas: [COM_DEFEITO, { passou: true }] }));
    expect([medida.lugar, medida.regra]).toEqual(['decidir', 9]);
    expect(medida.falta).toContain('a imagem julgada é a da rodada 1');
    expect(medida.ficha.texto).toContain('defeito em `esferas`');
    expect(await onde(peca('corrigida-e-aceita', { rodadas: [COM_DEFEITO, { passou: true }], decisoes: [[2, 'aceita']] }))).toEqual(['fechada', 13]);
    /* o aceite da rodada anterior não vale para a corrigida */
    expect(await onde(peca('aceite-velho', { rodadas: [COM_DEFEITO, { passou: true }], decisoes: [[1, 'aceita']] }))).toEqual(['decidir', 9]);
  });

  it('o pedido de mudança da pessoa segue a regra de sempre: corrigir e passar de novo pelo crítico', async () => {
    expect(await onde(peca('pedido', { rodadas: [COM_DEFEITO], decisoes: [[1, 'muda']] }))).toEqual(['modelar-parte', 10]);
    const l = await lugarDe(peca('pedido-corrigido', { rodadas: [COM_DEFEITO], decisoes: [[1, 'muda']], mudou: true }));
    expect(l.falta).not.toContain('sem crítico novo');
    expect(await onde(peca('pedido-medido', { rodadas: [COM_DEFEITO, { passou: true }], decisoes: [[1, 'muda']] }))).toEqual(['criticar', 8]);
    expect(await onde(peca('pedido-julgado', { rodadas: [COM_DEFEITO, COM_DEFEITO], decisoes: [[1, 'muda']] }))).toEqual(['decidir', 9]);
  });

  it('npm run alinhamento não grava aceite antes da imagem na peça de gerador', async () => {
    const r = await rodarAlinhamento([peca('aceite-cedo'), '--aceite', 'Fulana, 2026-12-24: pode'], { raiz: RAIZ, agora: '2026-12-24T12:00:00.000Z' });
    expect(r).toMatchObject({ codigo: 2, texto: expect.stringContaining('o aceite dela é o da forma') });
  });
});

describe('as fichas de criticar e decidir', () => {
  const ACEITO = '# P\n\n## Aceite\n\n- alinhamento: aceito pela pessoa em 2026-12-24, "pode seguir"\n';
  const fichaDe = async (nome, opcoes) => (await lugarDaPeca(nome, { raiz: RAIZ, ...opcoes })).ficha;

  it('a peça de gerador recebe as próprias, sem a regra de julgar de novo, e a feita do zero continua com as gerais', async () => {
    const julgada = { rodadas: [COM_DEFEITO] };
    const casos = [['f-criticar', {}, 'criticar'], ['f-corrigida', { ...julgada, mudou: true }, 'criticar'], ['f-decidir', julgada, 'decidir']];
    for (const [nome, estado, etapa] of casos) {
      const ficha = await fichaDe(peca(nome, estado));
      expect(ficha.arquivo, nome).toMatch(new RegExp(`/${etapa}-gerador\\.md$`));
      expect(ficha.texto, nome).not.toMatch(/\{\{|linha de base|a rodada seguinte é julgada|modelador para a parte/);
      const zero = peca(`${nome}-zero`, { ...DO_ZERO, ...estado, ...(etapa === 'decidir' ? { rodadas: [FECHADA] } : {}) });
      gravar(zero, 'ALINHAMENTO.md', ACEITO);
      expect((await fichaDe(zero)).arquivo, zero).toMatch(new RegExp(`/${etapa}\\.md$`));
    }
    /* a ficha pedida de uma parte é a de modelar, e não a de criticar */
    expect((await fichaDe('f-criticar', { parte: 'esferas' })).arquivo).toMatch(/modelar-parte-conduzir\.md$/);
  });

  it('a de decidir só manda corrigir antes o que contraria o pedido, e nenhuma diz em que rodada o laço para', async () => {
    const decidir = await fichaDe('f-decidir');
    expect(decidir.texto).toContain('só o número da `TABELA` que contraria o pedido da pessoa');
    expect(decidir.texto).toContain('tratá-lo no gerador');
    const criticar = await fichaDe('f-corrigida');
    expect(criticar.texto).toContain('de novo só na versão que a pessoa pedir');
    expect(criticar.texto).toContain('registre-a antes de mexer na receita');
    for (const { texto } of [decidir, criticar]) expect(texto).not.toContain('o laço para na');
    expect((await fichaDe('f-criticar-zero')).texto).toContain('o laço para na');
  });

  it('depois do muda a peça de gerador se corrige pelos números, sem modelador, e a feita do zero continua a despachá-lo', async () => {
    const muda = { rodadas: [COM_DEFEITO], decisoes: [[1, 'muda']] };
    const { texto } = await fichaDe(peca('f-muda', muda));
    expect(texto).toContain('peça de gerador: não despache modelador');
    expect(texto).not.toContain('> Você é o modelador');
    const zero = peca('f-muda-zero', { ...DO_ZERO, ...muda });
    gravar(zero, 'ALINHAMENTO.md', ACEITO);
    expect((await fichaDe(zero)).texto).toContain('> Você é o modelador');
    expect((await fichaDe(zero)).texto).not.toContain('peça de gerador: não');
  });

  it('o registro não manda corrigir a peça que o lugar já manda à pessoa', async () => {
    const acao = { acao: 'modelar', motivo: '1 defeito em aberto' };
    const dita = async (nome) => linhaDaAcao(acao, { peca: nome, lugar: `\n${linhaDoLugar(await lugarDe(nome))}` });
    expect(await dita('f-decidir')).toMatch(/^próxima ação: decidir — /);
    expect(await dita('f-muda-zero')).toBe('próxima ação: modelar — 1 defeito em aberto');
    expect(linhaDaAcao(acao, { peca: 'objeto/peca', lugar: '\nlugar: decidir (regra 9)' })).toContain('modelar');
  });

  it('a mensagem ao crítico é a mesma nas duas fichas de criticar', () => {
    const mensagem = (arquivo) => /^> .*$/m.exec(readFileSync(join(REPO, 'docs/modelar/cerebro/etapas', arquivo), 'utf8'))[0];
    expect(mensagem('criticar-gerador.md')).toBe(mensagem('criticar.md'));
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
      /* o corpo com ossos não tem parâmetro em mm: a ficha diz isso em vez de deixar a linha vazia */
      const temMedida = Object.values(contrato.parametros).some((p) => p.unidade === 'mm');
      expect(texto, contrato.id).toMatch(temMedida ? /medidas principais, em mm: \w+ de [\d.]+ a [\d.]+/ : /medidas principais, em mm: nenhuma; a forma vem/);
    }
    const { texto } = await pedir('--nova', '--familia=carro-lowpoly');
    const { comprimento } = FAMILIAS.find((f) => f.contrato.id === 'carro-lowpoly').contrato.parametros;
    expect(texto).toContain(`comprimento de ${comprimento.minimo} a ${comprimento.maximo}; largura de`);
    expect(texto).toContain('perfilDaTraseira (tres-volumes, hatch, perua, picape, suv, van, conversivel)');
    expect(texto).toContain('em `estilo`: brinquedo (comprimento de 2200 a 5600, altura de 1100 a 2300); detalhado; minimo');
  });

  it('a escolha que só vale com uma opção de outra sai para quem pede essa opção, e para os outros fica o comando que a lista', async () => {
    const carro = await contratoDaFamilia('carro-lowpoly');
    const escolhasEm = (pedido) => linhasDoGerador(carro, pedido).join('\n');
    const [calada, pedida] = [escolhasEm('um sedã simples, de um realismo qualquer'), escolhasEm('quero um sedã Realista, com portas')];
    for (const nome of ['construcao (inteiro', 'farol (projetores', 'aberturaDianteiraEsq']) { expect(calada).not.toContain(nome); expect(pedida).toContain(nome); }
    expect(calada).toContain('há mais com detalhe `realista`, perfilDaTraseira `picape` ou `conversivel`: `npm run familia -- ver carro-lowpoly`');
    expect(escolhasEm('um conversível')).toMatch(/lugares \(quatro.*\n.*há mais com detalhe `realista`, perfilDaTraseira `picape`:/);
    expect(pedida).not.toContain('detalhe `realista`');
    expect(calada).toContain('detalhe (simples, detalhado, realista)');
    /* na peça que existe, o pedido dela e a receita dizem qual é */
    for (const [nome, pedido, tem] of [['carro-realista', 'um sedã realista', true], ['carro-simples', 'um sedã', false]]) {
      peca(nome, { familia: 'carro-lowpoly', pedido, tecnicasDasEsferas: null });
      const receita = readFileSync(join(pastaDe(nome), 'receita.js'), 'utf8').replace("obter('rolamento')", "obter('carro-lowpoly')").replace("perfil: 'rolamento-6204'", "perfil: 'base'");
      gravar(nome, 'receita.js', receita);
      const { arquivo, texto } = (await lugarDe(nome)).ficha;
      expect(arquivo).toMatch(/alinhar-gerador\.md$/);
      expect([texto.includes('farol (projetores'), texto.includes('com detalhe `realista`')], nome).toEqual([tem, !tem]);
    }
    for (const [escolha, opcoes] of Object.entries(carro.soCom)) for (const [opcao, nomes] of Object.entries(opcoes)) { expect(carro.parametros[escolha].opcoes).toContain(opcao); for (const n of nomes) expect(carro.parametros[n]?.tipo).toBe('escolha'); }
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

  it('as duas fichas mandam parar quando falta a forma ao gerador, a geral antes de "Como fazer", e a recusa da família diz o mesmo', async () => {
    const geral = (await pedir('--nova')).texto;
    const curta = (await pedir('--nova', '--familia=carro-lowpoly')).texto;
    const recusa = (await pedir('--nova', '--familia=suv')).texto;
    for (const t of [geral, curta, recusa]) expect(t).toMatch(/diga à pessoa o que falta e recomende um plano que a acrescente.*npm run lugar -- --trabalho=plano/);
    for (const t of [geral, curta]) {
      expect(t).toMatch(/devolva só o pedido, o que falta e a recomendação/);
      expect(t).toContain('`npm run mapa`');
      expect(t).not.toContain('tira a peça deste caminho');
    }
    const antes = geral.slice(0, geral.indexOf('## Como fazer'));
    expect(antes).toContain('--familia=<id>');
    expect(antes).toContain('--trabalho=plano');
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
