/* A ficha `@2`: as quatro salvas migradas voltam iguais ao gerador, nas quatro versões da malha, nas cores e na imagem; o que não é coerente, o menor
 * desprotegido, a aprovação de outra pessoa e o valor que o gerador não faz são recusados com a camada, o campo e o motivo.
 * ---
 * defeito: ficha migrada que muda a pessoa, medida em outra unidade aceita, menor de idade sem roupa ou ferido, aprovação transferida ou apagada em silêncio
 * escopo: [tools/humanoide/, procedural/humanoide/, tools/fixtures/humanoide/fichas/, procedural/familias/corpo/, tools/corpo/]
 * camada: lento
 * teto: 90
 * origem: plano do contrato da pessoa, fatia 3, gate 1, e a revisão adversária dela, 2026-12-26
 * prova: tools/humanoide/ficha.test.mjs, casos "recusa" e "acusa"
 * --- */
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { MAOS } from '../../procedural/familias/corpo/corpo-de-base.js';
import { resolver } from '../../procedural/familias/corpo/ficha.js';
import { sha256DoEsqueleto } from '../../procedural/humanoide/esqueleto.js';
import { CAMADAS_DA_FICHA, LEITORES, MEDIDAS_DO_PORTE, REGIOES_DA_FICHA, sha256DaForma, validarFicha } from '../../procedural/humanoide/ficha.js';
import { lerSalva, nomesSalvos } from '../corpo/fichas.mjs';
import { comLargura } from './corpo-de-hoje.mjs';
import { PASTA_DAS_FICHAS, atual, lerNova, medidasDo, migrarFicha, paraOGerador, serializar } from './ficha-de-hoje.mjs';
import { conferirArquivo, conferirNova, guardarNova, migrarSalvas, principal, textoMigrado } from './ficha.mjs';
import { formaQueMudou } from '../corpo/fichas.mjs';
import { sha256Hex } from '../../procedural/nucleo/sha256.js';
import { defeitoDosAceites, lerAceite } from '../../procedural/nucleo/aceite.js';

const nomes = nomesSalvos();
/* os casos da aprovação partem desta, aprovada só na prova: a aprovação da ficha salva muda com a resposta da pessoa */
const aprovado = (f) => { const n = f.niveis['low-poly']; const { perto, longe, rigido, 'rigido-longe': rl } = n.sha256.malha;
  n.forma = 'aprovada'; n.aprovacao = { aceites: [{ data: '2026-12-26', de: { longe, perto: `sha256:${'1'.repeat(64)}`, rigido, 'rigido-longe': rl }, para: { longe, perto, rigido, 'rigido-longe': rl }, texto: 'pode aplicar' }], forma: sha256DaForma(n.sha256), id: 'zumbi-b', origem: 'ficha de prova' }; return f; };
const zumbi = () => aprovado(structuredClone(lerNova('zumbi-b')));
const pessoa = () => structuredClone(lerNova('pessoa-1'));
const nivel = (f) => f.niveis['low-poly'];
const recusaDe = (f) => { try { paraOGerador(f); return null; } catch (e) { return e; } };
const SHA = `sha256:${'0'.repeat(64)}`;
const pastas = [];
const pastaNova = () => { pastas.push(mkdtempSync(join(tmpdir(), 'fichas-'))); return pastas.at(-1); };
afterAll(() => pastas.forEach((p) => rmSync(p, { recursive: true, force: true })));
const semMovimentos = { movimentos: false };

/* uma criança de 1,10 m, escrita à mão: nenhum gerador a faz, o formato a descreve */
function crianca() {
  const f = pessoa(); f.id = 'crianca'; f.idade = { anos: 7, origem: 'escolhida-por-nos' }; f.estilo = 'natural'; f.migracao = null;
  f.niveis = { 'low-poly': { forma: 'sem-aprovacao', sha256: null, aprovacao: null } };
  Object.assign(f.camadas.porte, { alturaNominal: 1100, altura: 1100, medidas: { alturaDaBacia: 550, tronco: 323, pescoco: 40, cabeca: 187, larguraDosOmbros: 242, distanciaEntreQuadris: 99, braco: 187, antebraco: 154, mao: 99, coxa: 264, canela: 242, tornozelo: 44, pe: 165 } });
  for (const x of Object.values(f.camadas.compleicao.regioes)) x.mm = Math.round(x.mm * 0.65);
  f.camadas.pintura = { versao: 1, cores: f.camadas.pintura.cores };
  return f;
}

/* [o que se estraga, como, o que a recusa tem de dizer] */
const DEFEITOS = [
  ['formato', (f) => { f.formato = 'modelar.humanoide@3'; }, "campo 'formato'"],
  ['id', (f) => { f.id = 'A B'; }, "campo 'id'"],
  ['id reservado do Windows', (f) => { f.id = 'con'; }, "campo 'id'"],
  ['id longo', (f) => { f.id = 'a'.repeat(65); }, "campo 'id'"],
  ['titulo', (f) => { f.titulo = ''; }, "campo 'titulo'"],
  ['semente', (f) => { f.semente = -1; }, "campo 'semente'"],
  ['idade que falta', (f) => { delete f.idade; }, "campo 'idade'"],
  ['idade sem origem', (f) => { delete f.idade.origem; }, "campo 'idade.origem'"],
  ['estilo', (f) => { f.estilo = 'realista'; }, "campo 'estilo'"],
  ['nível de outro nome', (f) => { f.niveis.simples = nivel(f); }, "campo 'niveis.simples'"],
  ['sem nível', (f) => { f.niveis = {}; }, "campo 'niveis'"],
  ['forma', (f) => { nivel(f).forma = 'linda'; }, "campo 'niveis.low-poly.forma'"],
  ['campo de fora', (f) => { f.porte = '1.80'; }, "campo 'porte'"],
  ['camada que falta', (f) => { delete f.camadas.cabelo; }, "campo 'camadas.cabelo'"],
  ['versão de malha com outro nome', (f) => { nivel(f).sha256.malha.ultra = SHA; }, "campo 'niveis.low-poly.sha256.malha.ultra'"],
  ['malha', (f) => { nivel(f).sha256.malha.perto = 'x'; }, "campo 'niveis.low-poly.sha256.malha.perto'"],
  ['cores', (f) => { delete nivel(f).sha256.cores; }, "campo 'niveis.low-poly.sha256.cores'"],
  ['forma julgada sem sha256', (f) => { nivel(f).sha256 = null; }, 'sem os sha256 não há forma julgada'],
  ['forma julgada sem registro', (f) => { nivel(f).aprovacao = null; }, "campo 'niveis.low-poly.aprovacao'"],
  ['aprovação passada a outra pessoa', (f) => { f.id = 'outra'; f.titulo = 'Outra'; }, 'a aprovação é de outra ficha'],
  ['aprovação de outra forma', (f) => { nivel(f).sha256.cores = SHA; }, 'a aprovação é de outra forma'],
  ['-0', (f) => { f.camadas.estado.soma.rabo = -0; }, 'não é um valor que se grava'],
  ['Map', (f) => { f.camadas.pintura.cores = new Map(); }, 'não é um valor que se grava'],
  ['nome de protótipo', (f) => { f.camadas.cabeca = JSON.parse('{"versao":1,"__proto__":{"a":1}}'); }, 'o nome é reservado'],
  ['NaN numa camada do gerador', (f) => { f.camadas.estado.vezes.regioes.peito = Number.NaN; }, "campo 'camadas.estado.vezes.regioes.peito'"],
  ...CAMADAS_DA_FICHA.map((c) => [`versão futura de ${c}`, (f) => { f.camadas[c].versao = 9; }, `camada '${c}', campo 'versao' = 9: a versão é futura`]),
  ['porte em centímetro', (f) => { const p = f.camadas.porte; p.altura /= 10; for (const m of MEDIDAS_DO_PORTE) p.medidas[m] /= 10; }, "campo 'altura'"],
  ['porte em metro', (f) => { f.camadas.porte.altura /= 1000; }, "campo 'altura'"],
  ['uma medida em centímetro', (f) => { f.camadas.porte.medidas.braco /= 10; }, "campo 'medidas.braco'"],
  ['coxa e canela maiores que a bacia', (f) => { f.camadas.porte.medidas.coxa = 500; f.camadas.porte.medidas.canela = 450; }, 'passam da altura da bacia'],
  ['soma fora da tolerância', (f) => { f.camadas.porte.medidas.tronco -= 90; }, 'e devia dar'],
  ['razão impossível', (f) => { f.camadas.porte.medidas.braco = 380; f.camadas.porte.medidas.antebraco = 190; }, 'num corpo fica'],
  ['nominal longe do medido', (f) => { f.camadas.porte.alturaNominal = 1600; }, "campo 'alturaNominal'"],
  ['sha256 do esqueleto', (f) => { f.camadas.porte.esqueletoSha256 = 'x'; }, "campo 'esqueletoSha256'"],
  ['regioes vazia', (f) => { f.camadas.compleicao.regioes = {}; }, "campo 'regioes.bacia'"],
  ['região inventada', (f) => { f.camadas.compleicao.regioes.cranio = { superficie: 'pele', mm: 76 }; }, "campo 'regioes.cranio'"],
  ['região sem superfície', (f) => { delete f.camadas.compleicao.regioes.pe.superficie; }, "campo 'regioes.pe.superficie'"],
  ['largura inteira no lugar da meia', (f) => { f.camadas.compleicao.regioes.canela.mm *= 2; }, "campo 'regioes.canela.mm'"],
  ['largura em centímetro', (f) => { f.camadas.compleicao.regioes.peito.mm /= 10; }, "campo 'regioes.peito.mm'"],
  ['condição do estado', (f) => { f.camadas.estado.condicao = 'fantasma'; }, "campo 'condicao'"],
  ['roupa pintada de pele', (f) => { f.camadas.roupa.pecas[0].zona = 'pele'; }, 'pele não é roupa'],
  ['roupa de fora sem sha256', (f) => { f.camadas.roupa.pecas.push({ ref: 'mochila-01' }); }, "campo 'pecas[3].sha256'"],
  ['roupa repetida', (f) => { f.camadas.roupa.pecas.push(f.camadas.roupa.pecas[0]); }, 'duas peças'],
];
/* o que o formato descreve e o gerador de hoje não faz */
const DO_GERADOR = [
  ['pele', (f) => { f.camadas.compleicao.regioes.peito.superficie = 'pele'; }, "campo 'regioes.peito.superficie'"],
  ['região fora da faixa', (f) => { f.camadas.compleicao.regioes.peito.mm = 250; }, "campo 'regioes.peito.mm'"],
  ['estilo', (f) => { f.estilo = 'heroico'; }, "campo 'estilo'"],
  ['altura', (f) => { f.camadas.porte.altura += 1; }, "camada 'porte', campo 'altura'"],
  ['esqueleto', (f) => { f.camadas.porte.esqueletoSha256 = SHA; }, "campo 'esqueletoSha256'"],
  ...MEDIDAS_DO_PORTE.map((m) => [`medida ${m}`, (f) => { f.camadas.porte.medidas[m] += 1; }, `campo 'medidas.${m}'`]),
  ['cobertura mentida', (f) => { f.camadas.roupa.pecas[2].cobre = ['tronco']; }, "campo 'pecas[2].cobre'"],
  ['condição que não é a do conteúdo', (f) => { f.camadas.estado.condicao = 'vivo'; }, "campo 'condicao'"],
  ['cabeca', (f) => { f.camadas.cabeca.nariz.largura = 900; }, "camada 'cabeca', campo 'nariz.largura'"],
  ['trecho da roupa', (f) => { f.camadas.roupa.pecas[0].trechos[0].de = 'rabo'; }, "cita o ponto 'rabo'"],
];

describe('a migração das quatro salvas', () => {
  it('há quatro salvas, e a migração gravada é a que se faz agora', () => {
    expect(nomes).toEqual(['pessoa-1', 'pessoa-2', 'zumbi-a', 'zumbi-b']);
    for (const n of nomes) expect(lerNova(n)).toEqual(JSON.parse(textoMigrado(n)));
  });
  it.each(nomes)('%s volta ao gerador com todos os valores da @1 e é adulta por escolha nossa', (n) => {
    const antiga = resolver(lerSalva(n)); const volta = paraOGerador(lerNova(n));
    expect(resolver(volta)).toEqual(antiga); expect(lerNova(n).idade.origem).toBe('escolhida-por-nos'); expect(lerNova(n).idade.anos).toBeGreaterThanOrEqual(18);
  });
  it('dão a mesma malha, pesos, cores e imagem nas quatro versões, passam nos movimentos, e nenhuma está aprovada desde que a mão ganhou dedos', () => {
    for (const n of nomes) expect(conferirArquivo(n), n).toEqual([]);
    expect(nomes.filter((n) => nivel(lerNova(n)).forma === 'aprovada')).toEqual([]);
  });
  it('grava larguras da roupa pintada e a altura medida no crânio, com o sha256 do esqueleto', () => {
    const f = lerNova('pessoa-1');
    expect(new Set(Object.values(f.camadas.compleicao.regioes).map((x) => x.superficie))).toEqual(new Set(['roupa-pintada']));
    expect([f.camadas.porte.alturaNominal, f.camadas.porte.altura, f.camadas.porte.medidas.cabeca]).toEqual([1800, 1797.9, 197.9]);
    expect(f.camadas.porte.esqueletoSha256).toMatch(/^sha256:5bddee64/);
    expect(sha256DoEsqueleto).toBeTypeOf('function');
  });
  it('mede cada proporção no par de ossos certo, num esqueleto escrito à mão', () => {
    const osso = (nome, x, y) => ({ nome, pivo: [x, y, 0] });
    const ossos = [osso('quadril', 0, 0.9), osso('pescoco', 0, 1.4), osso('cabeca', 0, 1.5), osso('braco.E', 0.2, 1.4), osso('braco.D', -0.2, 1.4), osso('antebraco.E', 0.5, 1.4), osso('mao.E', 0.75, 1.4),
      osso('coxa.E', 0.1, 0.9), osso('coxa.D', -0.1, 0.9), osso('canela.E', 0.1, 0.5), osso('pe.E', 0.1, 0.05)];
    const apoios = { 'mao.E': { pontos: { ponta: [0.9, 1.4, 0] } }, 'pe.E': { pontos: { calcanhar: [0.1, 0, -0.05], ponta: [0.1, 0, 0.2] } } };
    expect(medidasDo({ ossos, apoios })).toEqual({ alturaDaBacia: 900, tronco: 500, pescoco: 100, larguraDosOmbros: 400, distanciaEntreQuadris: 200, braco: 300, antebraco: 250, mao: 150, coxa: 400, canela: 450, tornozelo: 50, pe: 250 });
  });
  it('leva cada fator à sua região, com dezessete fatores diferentes', () => {
    const fatores = { bacia: 0.9, barriga: 0.91, peito: 0.92, pescoco: 0.93, cranio: 1, ombro: 0.94, braco: 0.95, cotovelo: 0.96, antebraco: 0.97, mao: 0.98, polegar: 0.99, 'coxa-alta': 1.01, coxa: 1.02, joelho: 1.03, panturrilha: 1.04, canela: 1.05, tornozelo: 1.06, pe: 1.07 };
    const { malha: _, cores: __, imagem: ___, ...r } = resolver(lerSalva('pessoa-1')); const antiga = { ...r, id: 'so-de-teste', forma: 'sem-aprovacao' };
    antiga.camadas.compleicao = { regioes: fatores };
    const nova = migrarFicha(antiga, { anos: 30 });
    expect(Object.fromEntries(Object.entries(nova.camadas.compleicao.regioes).map(([k, x]) => [k, x.mm]))).toEqual({
      bacia: 145.8, barriga: 133.77, peito: 147.2, pescoco: 68.82, ombro: 50.76, braco: 41.8, cotovelo: 36.48, antebraco: 39.77, mao: 20.58, polegar: 14.85, 'coxa-alta': 76.76, coxa: 71.4, joelho: 58.71, panturrilha: 58.24, canela: 54.6, tornozelo: 40.28, pe: 53.5,
    });
    expect(paraOGerador(nova).camadas.compleicao.regioes).toEqual(fatores);
  });
  it('recusa o fator que o milímetro não devolve, o crânio diferente do base e a ficha sem idade', () => {
    const antiga = lerSalva('pessoa-1');
    const com = (r) => ({ ...antiga, camadas: { ...antiga.camadas, compleicao: { regioes: { ...resolver(antiga).camadas.compleicao.regioes, ...r } } } });
    /* 147 × 1,00005 tem cinco casas: o milímetro de quatro não devolve o fator */
    expect(() => migrarFicha(com({ barriga: 1.00005 }))).toThrow(/regioes.barriga[\s\S]*não volta a este fator/);
    expect(() => migrarFicha(com({ cranio: 1.05 }))).toThrow(/regioes.cranio/);
    expect(() => migrarFicha({ ...antiga, id: 'nova' })).toThrow(/não diz a idade/);
    expect(() => atual(antiga)).toThrow(/não diz a idade/);
  });
  it('acusa a imagem errada e a @1 de mesmo id que diverge', () => {
    const f = pessoa(); nivel(f).sha256.imagem = SHA;
    expect(conferirNova(f, { pasta: pastaNova(), ...semMovimentos }).join('\n')).toContain('niveis.low-poly.imagem');
    const pasta = pastaNova(); const outra = lerSalva('pessoa-1'); outra.camadas.cabeca = { versao: 1, nariz: { largura: 30 } };
    for (const k of ['malha', 'cores', 'imagem']) delete outra[k];
    writeFileSync(join(pasta, 'pessoa-1.json'), serializar(outra));
    const salva = lerSalva('pessoa-1'); writeFileSync(join(pasta, 'pessoa-1.json'), serializar({ ...salva, camadas: outra.camadas, malha: { ...salva.malha, perto: SHA } }));
    expect(conferirNova(pessoa(), { pasta, ...semMovimentos }).join('\n')).toContain("campo 'perto': difere da ficha salva em @1");
  });
});

describe('a ficha @2 recusa', () => {
  it.each(DEFEITOS)('%s', (_, plantar, diz) => {
    const f = zumbi(); plantar(f); expect(() => validarFicha(f)).toThrow(diz);
  });
  it.each(DO_GERADOR)('no gerador de hoje, %s', (_, plantar, diz) => {
    const f = zumbi(); plantar(f); expect(recusaDe(f)?.message).toContain(diz);
  });
  it('a largura que o gerador não faz e a roupa de fora, de uma vez', () => {
    const f = zumbi(); f.camadas.compleicao.regioes.peito.mm = 250; f.camadas.roupa.pecas.push({ ref: 'colete-01', sha256: SHA });
    expect(recusaDe(f).recusas.map((r) => `${r.camada}.${r.campo}`)).toEqual(['compleicao.regioes.peito.mm', 'roupa.pecas[3]']);
  });
  it('passa a largura em milímetro ao fator exato, sem arredondar a medida', () => {
    const f = zumbi(); f.camadas.compleicao.regioes.peito.mm = 165;
    expect(160 * paraOGerador({ ...f, niveis: { 'low-poly': { forma: 'sem-aprovacao', sha256: null, aprovacao: null } } }).camadas.compleicao.regioes.peito).toBeCloseTo(165, 9);
  });
});

describe('o formato descreve corpos que o gerador ainda não faz', () => {
  it.each([[1500, 0.8], [1950, 1.3]])('um adulto de %i mm com larguras a %f', (altura, largo) => {
    const f = pessoa(); const k = altura / f.camadas.porte.altura; Object.assign(f.camadas.porte, { altura, alturaNominal: altura });
    for (const m of MEDIDAS_DO_PORTE) f.camadas.porte.medidas[m] = Math.round(f.camadas.porte.medidas[m] * k);
    for (const x of Object.values(f.camadas.compleicao.regioes)) Object.assign(x, { mm: Math.round(x.mm * k * largo), superficie: 'pele' });
    expect(() => validarFicha(f)).not.toThrow();
  });
  it('uma criança viva e vestida, que o gerador de hoje recusa', () => {
    expect(() => validarFicha(crianca())).not.toThrow();
    expect(recusaDe(crianca()).recusas.map((r) => r.campo)).toContain('idade.anos');
  });
  it.each([
    ['sem roupa', (f) => { f.camadas.roupa.pecas = []; }, 'a roupa tem de cobrir tronco, quadril, pernas'],
    ['sem a calça', (f) => { f.camadas.roupa.pecas.splice(1, 1); }, 'a roupa tem de cobrir'],
    ['só com peça de fora', (f) => { f.camadas.roupa.pecas = [{ ref: 'macacao-01', sha256: SHA }]; }, 'a roupa tem de cobrir'],
    ['com ferida', (f) => { f.camadas.estado.novos.feridas.push({ nome: 'corte' }); }, 'o estado não leva ferida'],
    ['com sangue', (f) => { f.camadas.pintura.detalhes = { sangue: 0.5 }; }, 'a pintura leva só as cores'],
    ['com cor de ferida', (f) => { f.camadas.pintura.cores.ferida = '#800000'; }, 'sem ferida'],
    ['zumbi', (f) => { f.camadas.estado.condicao = 'zumbi'; }, 'criança zumbi espera decisão'],
  ])('e recusa menor de 18 %s', (_, plantar, diz) => {
    const f = crianca(); plantar(f); expect(() => validarFicha(f)).toThrow(diz);
  });
  it('o mesmo vale aos 17 anos para o Zumbi B', () => {
    const f = zumbi(); f.idade.anos = 17; expect(() => validarFicha(f)).toThrow(/criança zumbi/);
  });
  it('aceita a camada na versão anterior quando o leitor ganha uma nova', () => {
    const leitores = { ...LEITORES, porte: { ...LEITORES.porte, 2(d, f) { const { postura, ...resto } = d; expect(postura).toBe('ereta'); LEITORES.porte[1]({ ...resto, versao: 1 }, f); } } };
    const f = pessoa(); expect(() => validarFicha(f, { leitores })).not.toThrow();
    Object.assign(f.camadas.porte, { versao: 2, postura: 'ereta' });
    expect(() => validarFicha(f, { leitores })).not.toThrow(); expect(() => validarFicha(f)).toThrow(/a versão é futura/);
  });
  it('a mão escrita na ficha sobe o estado para a versão 2, vai e volta ao gerador, e a versão 1 a recusa', () => {
    const antiga = resolver(lerSalva('pessoa-1')); for (const c of ['malha', 'cores', 'imagem', 'repouso']) delete antiga[c]; expect(migrarFicha(antiga).camadas.estado.versao).toBe(1);
    antiga.camadas.estado.mao = structuredClone(MAOS.garra); const f = migrarFicha(antiga); expect(f.camadas.estado.versao).toBe(2); expect(paraOGerador(f).camadas.estado.mao).toEqual(MAOS.garra);
    f.camadas.estado.versao = 1; expect(() => validarFicha(f)).toThrow(/camada 'estado', campo 'mao' = .*é da versão 2 da camada/);
    for (const [muda, diz] of [[() => null, /campo 'mao' = null/], [() => ({ lixo: 1 }), /campo 'mao\.lixo' = 1: o campo não existe/], [(m) => { delete m.dedos.anelar; return m; }, /campo 'mao\.dedos\.anelar' = undefined: o campo falta/],
      [(m) => { m.dedos.medio.dobra.pop(); return m; }, /campo 'mao\.dedos\.medio\.dobra' = .*lista de 3 números/], [(m) => { m.polegar.dobra = 'muito'; return m; }, /campo 'mao\.polegar\.dobra' = "muito": não é um número/]]) {
      const g = migrarFicha(antiga); g.camadas.estado.mao = muda(structuredClone(MAOS.garra)); expect(() => validarFicha(g), String(diz)).toThrow(diz);
    }
  });
  it('mede cada região num lugar nomeado', () => {
    expect(REGIOES_DA_FICHA).toHaveLength(17); expect(REGIOES_DA_FICHA).not.toContain('cranio');
  });
});

describe('guardar, migrar e conferir', () => {
  const copia = (...n) => { const pasta = pastaNova(); for (const x of n) copyFileSync(join(PASTA_DAS_FICHAS, `${x}.json`), join(pasta, `${x}.json`)); if (n.includes('zumbi-b')) writeFileSync(join(pasta, 'zumbi-b.json'), serializar(zumbi())); return pasta; };
  const mexer = (pasta, nome, como) => { const f = JSON.parse(readFileSync(join(pasta, `${nome}.json`), 'utf8')); como(f); writeFileSync(join(pasta, `${nome}.json`), serializar(f)); return f; };
  it('a julgada que muda pede --substituir e volta a sem aprovação', () => {
    const pasta = copia('zumbi-b'); mexer(pasta, 'zumbi-b', (f) => { f.camadas.cabeca.nariz.largura += 2; });
    expect(() => guardarNova('zumbi-b', { pasta, ...semMovimentos })).toThrow(/--substituir/);
    expect(guardarNova('zumbi-b', { pasta, substituir: true, ...semMovimentos }).aviso).toContain('voltou a sem-aprovacao');
    const f = lerNova('zumbi-b', pasta); expect([nivel(f).forma, nivel(f).aprovacao]).toEqual(['sem-aprovacao', null]);
    expect(nivel(f).sha256.malha.perto).not.toBe(nivel(lerNova('zumbi-b')).sha256.malha.perto);
  });
  it('a que não muda conserva a aprovação', () => {
    const pasta = copia('zumbi-b'); expect(guardarNova('zumbi-b', { pasta, ...semMovimentos }).mudou).toEqual([]);
    expect(lerNova('zumbi-b', pasta)).toEqual(zumbi());
  });
  it('com o aceite do movimento a @2 aprovada continua quando só o peso mudou, e cai quando a forma muda', () => {
    const DITO = 'mexe no ombro, pode, 2027-01-05';
    const pasta = copia('zumbi-b'); mexer(pasta, 'zumbi-b', (f) => { nivel(f).sha256.malha.perto = SHA; nivel(f).aprovacao.aceites.at(-1).para.perto = SHA; nivel(f).aprovacao.forma = sha256DaForma(nivel(f).sha256); });
    expect(guardarNova('zumbi-b', { pasta, aceite: DITO, ...semMovimentos }).aviso).toBeNull();
    const f = lerNova('zumbi-b', pasta); expect([nivel(f).forma, nivel(f).aprovacao.aceites.at(-1), nivel(f).aprovacao.forma]).toEqual(['aprovada', { texto: 'mexe no ombro, pode', data: '2027-01-05', de: { ...nivel(f).sha256.malha, perto: SHA }, para: nivel(f).sha256.malha }, sha256DaForma(nivel(f).sha256)]);
    mexer(pasta, 'zumbi-b', (x) => { x.camadas.cabeca.nariz.largura -= 2; });
    expect(() => guardarNova('zumbi-b', { pasta, aceite: DITO, ...semMovimentos })).toThrow(/não cobre/);
    expect(guardarNova('zumbi-b', { pasta, aceite: DITO, substituir: true, ...semMovimentos }).aviso).toContain('o aceite não vale');
    expect([nivel(lerNova('zumbi-b', pasta)).forma, nivel(lerNova('zumbi-b', pasta)).aprovacao]).toEqual(['sem-aprovacao', null]);
  });
  it('migrar pede os nomes, mostra o que muda e só apaga julgada ou editada com --perder', () => {
    expect(() => migrarSalvas([])).toThrow(/diga os nomes/);
    const destino = copia('zumbi-b', 'pessoa-1');
    mexer(destino, 'pessoa-1', (f) => { f.titulo = 'Editada'; });
    expect(() => migrarSalvas(['pessoa-1'], { destino })).toThrow(/--substituir --perder[\s\S]*titulo: "Editada" vira "Pessoa 1"/);
    expect(() => migrarSalvas(['pessoa-1'], { destino, substituir: true })).toThrow(/foi editada/);
    expect(migrarSalvas(['pessoa-1'], { destino, substituir: true, perder: true })[0].muda).toEqual(['titulo: "Editada" vira "Pessoa 1"']);
    mexer(destino, 'zumbi-b', (f) => { nivel(f).aprovacao.origem = 'outra'; });
    expect(() => migrarSalvas(['zumbi-b'], { destino, substituir: true })).toThrow(/tem forma julgada/);
  });
  it('conferir acusa o sha256 que falta, o id que não é o nome do arquivo e o movimento que não passa', () => {
    const f = pessoa(); nivel(f).sha256 = null; f.migracao = null;
    expect(conferirNova(f, semMovimentos).join('\n')).toContain('falta; nada prende a forma');
    const pasta = copia('pessoa-1'); copyFileSync(join(pasta, 'pessoa-1.json'), join(pasta, 'troca.json'));
    expect(conferirArquivo(join(pasta, 'troca.json')).join()).toContain("o arquivo é 'troca'");
    const fina = comLargura(lerNova('pessoa-2'), 0.75, 'fina');
    expect(conferirNova(fina).join('\n')).toMatch(/poses e movimentos: .*punho/);
  });
  it('o selo da forma muda com qualquer malha, com as cores, com a imagem e com o repouso', () => {
    const s = nivel(zumbi()).sha256;
    for (const v of Object.keys(s.malha)) expect(sha256DaForma({ ...s, malha: { ...s.malha, [v]: SHA } })).not.toBe(sha256DaForma(s));
    expect(sha256DaForma({ ...s, cores: SHA })).not.toBe(sha256DaForma(s)); expect(sha256DaForma({ ...s, imagem: SHA })).not.toBe(sha256DaForma(s));
    for (const v of Object.keys(s.repouso)) expect(sha256DaForma({ ...s, repouso: { ...s.repouso, [v]: SHA } })).not.toBe(sha256DaForma(s));
    expect(sha256DaForma({ ...s, repouso: undefined })).not.toBe(sha256DaForma(s));
  });

  /* o zumbi-b com o peso de `perto` de antes: o registro, o selo e o último aceite dizem a mesma malha, que o gerador já não faz */
  const pesoDeAntes = (muda = () => {}) => {
    const pasta = copia('zumbi-b');
    mexer(pasta, 'zumbi-b', (f) => { nivel(f).sha256.malha.perto = SHA; nivel(f).aprovacao.aceites.at(-1).para.perto = SHA; muda(nivel(f)); nivel(f).aprovacao.forma = sha256DaForma(nivel(f).sha256); });
    return pasta;
  };
  const guarda = (pasta, opcoes) => guardarNova('zumbi-b', { pasta, ...semMovimentos, ...opcoes });
  const estado = (pasta) => nivel(lerNova('zumbi-b', pasta));
  it('o que da forma mudou é visto em cada versão do repouso, nas cores e na imagem', () => {
    const s = nivel(zumbi()).sha256;
    expect(formaQueMudou(s, s)).toEqual([]);
    for (const v of Object.keys(s.malha)) expect(formaQueMudou(s, { ...s, repouso: { ...s.repouso, [v]: SHA } })).toEqual([`repouso de ${v}`]);
    for (const c of ['cores', 'imagem']) expect(formaQueMudou(s, { ...s, [c]: SHA })).toEqual([c]);
    /* a ficha de antes do repouso: a malha idêntica o prova; com o peso mudado, não há prova, e a recusa ensina a gravar */
    const antiga = { ...s, repouso: undefined };
    expect(formaQueMudou(antiga, s)).toEqual([]);
    for (const v of Object.keys(s.malha)) expect(formaQueMudou(antiga, { ...s, malha: { ...s.malha, [v]: SHA } }).join()).toMatch(/grave-o com o gerador antigo/);
  });
  it('recusa o aceite com data que não existe, texto que já aceitou outra mudança ou sem mudança nenhuma', () => {
    for (const ruim of ['xx 9999-99-99', 'ok 2026-13-45', 'pode, 2026-02-30', 'pode, 2027-02-29', '2026-12-26', 'pode aplicar', '']) expect(() => lerAceite(ruim), ruim).toThrow(/não diz o que a pessoa disse/);
    expect(lerAceite('pode aplicar, 2028-02-29')).toEqual({ texto: 'pode aplicar', data: '2028-02-29' });
    expect(() => guarda(pesoDeAntes(), { aceite: 'pode aplicar, 2027-01-05' })).toThrow(/já aceitou outra mudança/);
    expect(() => guarda(copia('zumbi-b'), { aceite: 'nada, 2026-12-26' })).toThrow(/nada mudou no movimento/);
    expect(() => guarda(copia('pessoa-1'), { aceite: 'x' })).toThrow();
    expect(() => guardarNova('pessoa-1', { pasta: copia('pessoa-1'), aceite: 'pode, 2027-01-05', ...semMovimentos })).toThrow(/não tem aprovação a manter/);
  });
  it('a lista de aceites é presa à malha gravada, em cadeia', () => {
    const s = nivel(zumbi()).sha256.malha; const [a] = nivel(zumbi()).aprovacao.aceites;
    expect(defeitoDosAceites([a], s)).toBeNull();
    const b = { texto: 'outro', data: '2027-01-05', de: s, para: { ...s, perto: SHA } };
    expect(defeitoDosAceites([a, b], b.para)).toBeNull();
    for (const [lista, malha, diz] of [
      [[a], b.para, /não é o da malha gravada/], [[b, b], b.para, /não é a do aceite anterior/], [[{ ...a, data: '9999-99-99' }], s, /não existe/], [[{ ...a, para: a.de }], a.de, /nada mudou/],
      [['pode aplicar, 2026-12-26'], s, /os campos são/], [[a, { ...b, texto: a.texto }], b.para, /já aceitou outra mudança/], [[], s, /pelo menos um/],
    ]) expect(defeitoDosAceites(lista, malha)).toMatch(diz);
  });
  it('não leva adiante a aprovação cujo selo não é o da forma gravada, nem a que não tem registro', () => {
    for (const estraga of [(f) => { nivel(f).aprovacao.forma = SHA; }, (f) => { nivel(f).sha256.repouso.perto = SHA; }, (f) => { nivel(f).sha256.imagem = SHA; }, (f) => { nivel(f).aprovacao = null; }]) {
      const pasta = copia('zumbi-b'); mexer(pasta, 'zumbi-b', estraga);
      for (const opcoes of [{}, { aceite: 'ok, 2027-01-05' }, { aceite: 'ok, 2027-01-05', substituir: true }]) expect(() => guarda(pasta, opcoes)).toThrow(/o registro não vale/);
      expect(guarda(pasta, { substituir: true }).aviso).toContain('o registro não vale');
      expect([estado(pasta).forma, estado(pasta).aprovacao]).toEqual(['sem-aprovacao', null]);
    }
  });
  it('a imagem nova derruba a aprovação, mesmo com --substituir ou com o aceite', () => {
    const pasta = pesoDeAntes((n) => { n.sha256.imagem = SHA; });
    expect(() => guarda(pasta)).toThrow(/mudaria em .*imagem/);
    expect(() => guarda(pasta, { aceite: 'ok, 2027-01-05' })).toThrow(/mudou imagem, o que o aceite de movimento não cobre/);
    const so = copia('zumbi-b'); mexer(so, 'zumbi-b', (f) => { nivel(f).sha256.imagem = SHA; nivel(f).aprovacao.forma = sha256DaForma(nivel(f).sha256); });
    expect(guarda(so, { substituir: true }).aviso).toContain('mudou em imagem');
    expect([estado(so).forma, estado(so).aprovacao]).toEqual(['sem-aprovacao', null]);
  });
  it('a ficha de antes do repouso, com o selo de então e a malha, as cores e a imagem idênticas, fica aprovada e passa a dizê-lo', () => {
    /* o selo gravado antes do repouso: o sha256 das quatro malhas e das cores */
    const { malha, cores } = nivel(zumbi()).sha256; const deEntao = `sha256:${sha256Hex(JSON.stringify([['perto', 'longe', 'rigido', 'rigido-longe'].map((v) => malha[v]), cores]))}`;
    const pasta = copia('zumbi-b'); mexer(pasta, 'zumbi-b', (f) => { delete nivel(f).sha256.repouso; nivel(f).aprovacao.forma = deEntao; });
    const antigas = pastaNova(); writeFileSync(join(antigas, 'zumbi-b.json'), serializar({ ...lerSalva('zumbi-b'), forma: 'aprovada', aprovacao: { id: 'zumbi-b', origem: 'ficha de prova' } }));
    expect(conferirArquivo(join(pasta, 'zumbi-b.json'), { pasta: antigas, ...semMovimentos })).toEqual([]);
    expect(() => guarda(pasta, { aceite: 'ok, 2027-01-05', substituir: true })).toThrow(/nada mudou no movimento/);
    expect(guarda(pasta).aviso).toBeNull();
    expect(estado(pasta)).toEqual(nivel(zumbi()));
  });
  it('recusa na linha de comando a opção sem valor, vazia ou de outro comando', () => {
    for (const args of [['--aceite'], ['--aceite='], ['--aceite=  '], ['--aceito=ok, 2027-01-05'], ['--perder'], ['--aceite=a, 2027-01-05', '--aceite=b, 2027-01-05']]) expect(() => principal(['guardar', 'zumbi-b', ...args]), args.join(' ')).toThrow(/não serve a 'guardar'/);
  });
});
