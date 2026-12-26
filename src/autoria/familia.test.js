/* familia.test.js — o contrato `mecanifica.familia@1`: a fixture válida passa, cada defeito é recusado com o campo, o
   valor e o que é aceito, e a leitura normalizada é determinística. */
import { readFileSync } from 'node:fs';
import Ajv2020 from 'ajv/dist/2020.js';
import { describe, expect, it } from 'vitest';
import {
  ErroFamilia, FERRAMENTAS_DE_FAMILIA, FORMATO_FAMILIA, LIMITE_DA_TOLERANCIA_DA_PORTA_NA_FAMILIA_MM,
  LIMITE_DA_TOLERANCIA_DO_ENVELOPE_NA_FAMILIA_MM, PAPEIS_POR_TIPO_DE_PORTA, SCHEMA_FAMILIA, TIPOS_DE_PORTA, TIPOS_DE_PORTA_COM_VOLUME,
  TETO_DE_PERGUNTAS_POR_COMPONENTE, TIPOS_DE_PARAMETRO, VERSAO_CONFERENCIA_ESBOCO, aplicarEstilo, avaliarRestricao, contratoDoEstilo, escolhasDaFamilia, lerFamilia,
} from './familia.js';
import { TETO_POR_COMPONENTE } from './perguntas-do-critico.js';
import { FORMAS_DE_PORTA_DO_ANDAIME } from './forma-global.js';
import {
  LIMITE_DA_TOLERANCIA_DA_PORTA_MM, LIMITE_DA_TOLERANCIA_DO_ENVELOPE_MM, normalizarRefinamentoGlobal,
} from './refinamento-global.js';
import { resolverPortasDeMontagem } from './interfaces-montagem.js';

/* Os parâmetros de cada componente do esboço antigo, como `componentes/*.json` os declarava quando o módulo saiu (2026-11-05): o
   vínculo `esboco` da família ainda nomeia um deles, e `lerFamilia` o confere contra esta lista quando ela é dada. */
const COMPONENTES_DO_ESBOCO = Object.freeze({
  roda: ['diametro', 'aro', 'largura', 'espessuraDisco', 'diametroCubo', 'salienciaCubo', 'raios', 'raioCubo', 'larguraRaio', 'espessuraAro', 'larguraAro', 'flanges', 'diametroFlange', 'espessuraFlange', 'ombro'],
  garfo: ['diametro', 'diametroPerna', 'alturaPerna', 'diametroCoroa', 'alturaCoroa'],
  quadro: ['comprimento', 'largura', 'altura', 'larguraColuna', 'alturaColuna', 'profundidadeColuna'],
  mancal: ['larguraBase', 'alturaBase', 'profundidadeBase', 'raioBase', 'distanciaDosFuros', 'diametroDosFuros', 'diametroAlojamento', 'diametroFuro', 'espessuraAlojamento', 'diametroEixo', 'comprimentoEixo'],
  parafuso: ['diametro', 'diametroCabeca', 'alturaCabeca', 'sextavada'],
  mola: ['raio', 'fio', 'passo', 'aneis', 'espiras', 'espessuraSapata'],
  engrenagem: ['dentes', 'modulo', 'espessura', 'diametroCubo', 'salienciaCubo'],
  rolamento: ['diametro', 'furo', 'largura', 'esferas', 'terco'],
  perfil: ['largura', 'altura', 'espessura', 'comprimento', 'u', 'tubo', 'fenda'],
  dobradica: ['altura', 'diametroPino', 'larguraAba', 'espessura', 'angulo', 'fechamento'],
});

const ler = (caminho) => JSON.parse(readFileSync(new URL(caminho, import.meta.url), 'utf8'));
const fixture = () => ler('../../tools/fixtures/familia-de-prova/familia.json');
const variar = (mudar) => { const f = fixture(); mudar(f); return f; };

function recusa(familia, opcoes) {
  try { lerFamilia(familia, opcoes); } catch (erro) { expect(erro).toBeInstanceOf(ErroFamilia); return erro; }
  throw new Error('a família devia ser recusada');
}

const comPerfis = () => variar((f) => {
  f.perfis = { carro: { descricao: 'roda de carro de passeio', parametros: { diametro: 650, aro: 440, largura: 200 } } };
});

describe('familia — perfis, razão e mapa com produto', () => {
  it('lê o perfil canônico, em ordem de parâmetro, e a leitura da leitura devolve o mesmo texto', () => {
    const f = comPerfis();
    f.perfis.carro.parametros = { largura: 200, diametro: 650, aro: 440 };
    f.perfis.bicicleta = { descricao: 'roda de bicicleta', parametros: { diametro: 700 } };
    const lida = lerFamilia(f);
    expect(Object.keys(lida.perfis)).toEqual(['bicicleta', 'carro']);
    expect(Object.keys(lida.perfis.carro.parametros)).toEqual(['aro', 'diametro', 'largura']);
    expect(JSON.stringify(lerFamilia(lida))).toBe(JSON.stringify(lida));
    expect(lerFamilia(fixture()).perfis).toBeUndefined();
  });

  it('recusa o perfil de parâmetro desconhecido, fora da faixa, não inteiro, sem descrição ou que viola uma restrição', () => {
    const com = (mudar) => recusa(variar((f) => { f.perfis = comPerfis().perfis; mudar(f.perfis.carro); }));
    expect(com((p) => { p.parametros.cor = 1; }).message).toMatch(/perfis\.carro\.parametros\.cor recebeu 1; aceito: parâmetro da família/);
    expect(com((p) => { p.parametros.diametro = 5000; }).message).toMatch(/perfis\.carro\.parametros\.diametro recebeu 5000; aceito: número em mm dentro da faixa \[300, 900\]/);
    expect(com((p) => { p.parametros.raios = 2.5; }).message).toMatch(/perfis\.carro\.parametros\.raios recebeu 2.5; aceito: número inteiro/);
    expect(com((p) => { p.descricao = ''; }).message).toMatch(/perfis\.carro\.descricao/);
    expect(com((p) => { p.parametros = {}; }).message).toMatch(/perfis\.carro\.parametros/);
    expect(com((p) => { p.parametros = { diametro: 450, aro: 440 }; }).message).toMatch(/restrição 'parede-do-pneu'/);
    expect(recusa(variar((f) => { f.perfis = {}; })).message).toMatch(/perfis recebeu \{\}/);
    expect(recusa(variar((f) => { f.perfis = { 'Carro': { descricao: 'x', parametros: { aro: 300 } } }; })).message).toMatch(/perfis\.Carro/);
  });

  it("'perfil' é o nome reservado da chamada e não serve de parâmetro", () => {
    expect(recusa(variar((f) => { f.parametros.perfil = { ...f.parametros.aro }; })).message).toMatch(/parametros\.perfil.*nem 'perfil'/);
  });

  it('a unidade razao é uma proporção em número (tipo numero), e a contagem continua inteira', () => {
    const f = variar((g) => { g.parametros.aro = { tipo: 'numero', unidade: 'razao', padrao: 0.6, minimo: 0.3, maximo: 0.9, medio: 0.6 }; g.restricoes = []; g.esboco = undefined; delete g.esboco; });
    expect(lerFamilia(f).parametros.aro.unidade).toBe('razao');
    expect(recusa(variar((g) => { g.parametros.aro = { tipo: 'inteiro', unidade: 'razao', padrao: 1, minimo: 0, maximo: 3, medio: 1 }; })).message).toMatch(/aro\.tipo recebeu "inteiro"; aceito: 'numero'/);
  });

  it('o mapa do esboço aceita o produto de dois parâmetros e recusa o resto', () => {
    const lida = lerFamilia(variar((f) => { f.esboco.mapa.aro = 'aro*diametro'; }));
    expect(lida.esboco.mapa.aro).toBe('aro * diametro');
    expect(recusa(variar((f) => { f.esboco.mapa.aro = 'aro * ghost'; })).message).toMatch(/esboco\.mapa\.aro recebeu "aro \* ghost"/);
    expect(recusa(variar((f) => { f.esboco.mapa.aro = 'aro + diametro'; })).message).toMatch(/esboco\.mapa\.aro/);
  });

  it('o schema aceita o perfil e a razão, e recusa o perfil sem descrição', () => {
    const ajv = new Ajv2020({ strict: false });
    const validar = ajv.compile(SCHEMA_FAMILIA);
    expect(validar(comPerfis()), JSON.stringify(validar.errors)).toBe(true);
    const sem = comPerfis();
    delete sem.perfis.carro.descricao;
    expect(validar(sem)).toBe(false);
  });
});

/* A escolha: parâmetro de forma pronta, com opções nomeadas. A fixture ganha `ombro` e uma restrição que só vale com ombro
   saliente; o caso certo e cada defeito plantado saem dela. */
const OMBRO = Object.freeze({ tipo: 'escolha', opcoes: ['nenhum', 'labio', 'bolha', 'caixa'], padrao: 'nenhum' });
const LARGURA_COM_OMBRO = Object.freeze({ id: 'largura-com-ombro', quando: { ombro: ['bolha', 'caixa'] }, expressao: 'largura >= 100', motivo: 'o ombro saliente pede ao menos 100 mm de pneu embaixo' });
const comEscolha = (mudar = () => {}) => variar((f) => {
  f.parametros.ombro = structuredClone(OMBRO);
  f.restricoes.push(structuredClone(LARGURA_COM_OMBRO));
  mudar(f);
});

describe('familia — o tipo escolha', () => {
  it('lê a escolha só com tipo, opções na ordem declarada e padrão, e a leitura da leitura devolve o mesmo texto', () => {
    const lida = lerFamilia(comEscolha());
    expect(TIPOS_DE_PARAMETRO).toEqual(['numero', 'inteiro', 'escolha']);
    expect(lida.parametros.ombro).toEqual({ tipo: 'escolha', opcoes: ['nenhum', 'labio', 'bolha', 'caixa'], padrao: 'nenhum' });
    expect(Object.isFrozen(lida.parametros.ombro.opcoes)).toBe(true);
    expect(lida.restricoes.find((r) => r.id === 'largura-com-ombro')).toEqual({ ...LARGURA_COM_OMBRO, quando: { ombro: ['bolha', 'caixa'] } });
    expect(JSON.stringify(lerFamilia(lida))).toBe(JSON.stringify(lida));
    /* a condição sai na ordem das opções da escolha, qualquer que seja a ordem em que foi escrita */
    const invertida = lerFamilia(comEscolha((f) => { f.restricoes.at(-1).quando.ombro = ['caixa', 'bolha']; }));
    expect(JSON.stringify(invertida)).toBe(JSON.stringify(lida));
  });

  it('a família sem escolha lê os mesmos bytes de antes: a restrição sem quando não ganha campo', () => {
    const lida = lerFamilia(fixture());
    expect(lida.restricoes.every((r) => Object.keys(r).join() === 'id,expressao,motivo')).toBe(true);
  });

  it('a restrição com quando só vale nas opções listadas, e a expressão conta só os números', () => {
    const escolhas = { ombro: OMBRO.opcoes };
    const valores = { largura: 80, ombro: 'nenhum' };
    expect(avaliarRestricao(LARGURA_COM_OMBRO, valores, { escolhas })).toEqual({ id: 'largura-com-ombro', satisfeita: true, dispensada: true, motivo: LARGURA_COM_OMBRO.motivo });
    expect(avaliarRestricao(LARGURA_COM_OMBRO, { ...valores, ombro: 'labio' }, { escolhas })).toMatchObject({ satisfeita: true, dispensada: true });
    expect(avaliarRestricao(LARGURA_COM_OMBRO, { ...valores, ombro: 'caixa' }, { escolhas })).toMatchObject({ satisfeita: false, esquerda: 80, direita: 100, condicao: { ombro: 'caixa' } });
    expect(avaliarRestricao(LARGURA_COM_OMBRO, { largura: 120, ombro: 'caixa' }, { escolhas })).toMatchObject({ satisfeita: true, esquerda: 120 });
  });

  it('avaliarRestricao recusa a opção que não existe, o valor ausente e a chamada sem as opções, em vez de dispensar em silêncio', () => {
    const escolhas = { ombro: OMBRO.opcoes };
    const falha = (fazer) => { try { fazer(); } catch (erro) { expect(erro).toBeInstanceOf(ErroFamilia); return erro; } throw new Error('devia recusar'); };
    const inexistente = falha(() => avaliarRestricao(LARGURA_COM_OMBRO, { largura: 120, ombro: 'teto' }, { escolhas }));
    expect(inexistente.campo).toBe('valores.ombro');
    expect(inexistente.message).toMatch(/valores\.ombro recebeu "teto"; aceito: o nome de uma opção da escolha 'ombro' \(nenhum, labio, bolha, caixa\), que a restrição 'largura-com-ombro' cita no 'quando'; por exemplo \{ ombro: "nenhum" \}/);
    expect(falha(() => avaliarRestricao(LARGURA_COM_OMBRO, { largura: 120 }, { escolhas })).message).toMatch(/valores\.ombro recebeu nada \(campo ausente\)/);
    expect(falha(() => avaliarRestricao(LARGURA_COM_OMBRO, { largura: 120, ombro: 'caixa' })).message).toMatch(/escolhas recebeu nada \(campo ausente\); aceito: as opções de cada escolha .*escolhasDaFamilia\(contrato\)/);
    /* a expressão é compilada e os números conferidos antes da dispensa */
    expect(falha(() => avaliarRestricao({ ...LARGURA_COM_OMBRO, expressao: 'largura >>= 1' }, { largura: 120, ombro: 'nenhum' }, { escolhas })).campo).toBe("restricao 'largura-com-ombro'.expressao");
    expect(falha(() => avaliarRestricao(LARGURA_COM_OMBRO, { ombro: 'nenhum' }, { escolhas })).message).toMatch(/valor finito para o parâmetro 'largura'/);
    expect(escolhasDaFamilia(lerFamilia(comEscolha()))).toEqual({ ombro: ['nenhum', 'labio', 'bolha', 'caixa'] });
  });

  it('duas escolhas no mesmo quando: vale só com as duas nas opções listadas, e a leitura as põe em ordem alfabética', () => {
    const TRASEIRA = { tipo: 'escolha', opcoes: ['tres-volumes', 'fastback', 'perua'], padrao: 'tres-volumes' };
    const dupla = { id: 'perua-com-ombro', quando: { traseira: ['perua'], ombro: ['caixa'] }, expressao: 'largura >= 150', motivo: 'perua com ombro em caixa pede pneu largo' };
    const familia = comEscolha((f) => { f.parametros.traseira = TRASEIRA; f.restricoes.push(dupla); f.perfis = { perua: { descricao: 'perua de ombro em caixa', parametros: { ombro: 'caixa', traseira: 'perua', largura: 160 } } }; });
    const lida = lerFamilia(familia);
    const restricao = lida.restricoes.find((r) => r.id === 'perua-com-ombro');
    expect(Object.keys(restricao.quando)).toEqual(['ombro', 'traseira']);
    expect(JSON.stringify(Object.keys(restricao))).toBe('["id","quando","expressao","motivo"]');
    const escolhas = escolhasDaFamilia(lida);
    /* só uma das duas nas opções: dispensada; as duas: conferida */
    expect(avaliarRestricao(restricao, { largura: 100, ombro: 'caixa', traseira: 'fastback' }, { escolhas })).toMatchObject({ dispensada: true });
    expect(avaliarRestricao(restricao, { largura: 100, ombro: 'labio', traseira: 'perua' }, { escolhas })).toMatchObject({ dispensada: true });
    expect(avaliarRestricao(restricao, { largura: 100, ombro: 'caixa', traseira: 'perua' }, { escolhas })).toMatchObject({ satisfeita: false, condicao: { ombro: 'caixa', traseira: 'perua' } });
    /* o perfil que ativa só uma das duas não é recusado por ela */
    expect(() => lerFamilia(comEscolha((f) => { f.parametros.traseira = TRASEIRA; f.restricoes.push(dupla); f.perfis = { perua: { descricao: 'x', parametros: { ombro: 'labio', traseira: 'perua', largura: 160 } }, caixa: { descricao: 'x', parametros: { ombro: 'caixa', traseira: 'fastback', largura: 140 } } }; }))).not.toThrow();
    const recusado = recusa(comEscolha((f) => { f.parametros.traseira = TRASEIRA; f.restricoes.push(dupla); f.perfis = { perua: { descricao: 'x', parametros: { ombro: 'caixa', traseira: 'perua', largura: 140 } } }; }));
    expect(recusado.message).toMatch(/a restrição condicionada 'perua-com-ombro', que vale com ombro=caixa e traseira=perua \(largura >= 150; o lado esquerdo vale 140/);
  });

  it('a restrição condicionada que nenhuma combinação do padrão ou do médio satisfaz é recusada na leitura, salvo se um perfil a exercitar', () => {
    for (const expressao of ['largura >= 100000', '1 >= 2']) {
      const erro = recusa(comEscolha((f) => { f.restricoes.at(-1).expressao = expressao; }));
      expect(erro.campo).toBe("restricoes['largura-com-ombro'].expressao");
      expect(erro.message).toMatch(/restrição condicionada que alguma chamada satisfaça: com os parâmetros numéricos no padrão ou no ponto médio e ombro em bolha ou caixa, nenhuma combinação a satisfaz \(com o padrão e ombro=bolha, o lado esquerdo vale/);
      expect(erro.message).toMatch(/nenhum perfil a exercita\. Declare um perfil que a ative e a satisfaça, por exemplo "perfis": \{ "bolha": \{ "descricao": "\.\.\.", "parametros": \{ "ombro": "bolha"/);
    }
    /* a que só o médio satisfaz passa: o padrão de largura é 125 e o médio 200 */
    expect(() => lerFamilia(comEscolha((f) => { f.restricoes.at(-1).expressao = 'largura >= 150'; }))).not.toThrow();
    /* a que nem o padrão nem o médio satisfazem passa quando um perfil a exercita com sucesso */
    const comPerfil = comEscolha((f) => { f.restricoes.at(-1).expressao = 'largura >= 300'; f.parametros.aro.maximo = 600; f.perfis = { larga: { descricao: 'roda larga sob ombro em caixa', parametros: { ombro: 'caixa', largura: 320, aro: 500, diametro: 700 } } }; });
    expect(lerFamilia(comPerfil).perfis.larga.parametros.ombro).toBe('caixa');
    /* o perfil que não ativa a condição não a exercita */
    expect(recusa(comEscolha((f) => { f.restricoes.at(-1).expressao = 'largura >= 300'; f.perfis = { labio: { descricao: 'x', parametros: { ombro: 'labio', largura: 320, aro: 500, diametro: 700 } } }; })).message).toMatch(/nenhum perfil a exercita/);
  });

  it('o perfil escolhe pela opção, e a restrição condicionada vale sobre o perfil completo', () => {
    const certo = lerFamilia(comEscolha((f) => {
      f.perfis = {
        caixa: { descricao: 'roda sob o ombro em caixa', parametros: { ombro: 'caixa', largura: 120 } },
        labio: { descricao: 'roda estreita sob o lábio', parametros: { ombro: 'labio', largura: 80 } },
      };
    }));
    expect(certo.perfis.caixa.parametros).toEqual({ largura: 120, ombro: 'caixa' });
    expect(certo.perfis.labio.parametros).toEqual({ largura: 80, ombro: 'labio' });
    const plantado = recusa(comEscolha((f) => { f.perfis = { caixa: { descricao: 'x', parametros: { ombro: 'caixa', largura: 80 } } }; }));
    expect(plantado.campo).toBe('perfis.caixa.parametros');
    expect(plantado.message).toMatch(/restrição condicionada 'largura-com-ombro', que vale com ombro=caixa \(largura >= 100; o lado esquerdo vale 80 e o direito 100\)/);
    const fora = recusa(comEscolha((f) => { f.perfis = { teto: { descricao: 'x', parametros: { ombro: 'teto' } } }; }));
    expect(fora.campo).toBe('perfis.teto.parametros.ombro');
    expect(fora.message).toMatch(/recebeu "teto"; aceito: uma das opções da escolha 'ombro': nenhum, labio, bolha, caixa; por exemplo "nenhum"/);
  });

  it('recusa opção fora da lista, lista vazia ou repetida, e nome de opção que não é identificador', () => {
    const casos = [
      [(o) => { o.padrao = 'teto'; }, 'parametros.ombro.padrao', /recebeu "teto"; aceito: uma das opções da escolha: nenhum, labio, bolha, caixa; por exemplo "nenhum"/],
      [(o) => { o.opcoes = []; }, 'parametros.ombro.opcoes', /recebeu \[\]; aceito: lista com ao menos uma opção nomeada, só as que têm forma construída, por exemplo \["nenhum", "labio", "bolha", "caixa"\]/],
      [(o) => { delete o.opcoes; }, 'parametros.ombro.opcoes', /recebeu nada \(campo ausente\); aceito: o campo 'opcoes', obrigatório/],
      [(o) => { o.opcoes = ['nenhum', 'caixa', 'caixa']; }, 'parametros.ombro.opcoes[2]', /recebeu "caixa"; aceito: opção que ainda não foi listada; .*"caixa" já está em \["nenhum","caixa","caixa"\]/],
      [(o) => { o.opcoes = ['nenhum', 'Caixa']; }, 'parametros.ombro.opcoes[1]', /recebeu "Caixa"; aceito: nome de opção em minúsculas com hífen.*por exemplo "labio" ou "tres-volumes"/],
      [(o) => { o.opcoes = ['nenhum', 2]; }, 'parametros.ombro.opcoes[1]', /recebeu 2; aceito: nome de opção/],
      /* a lista esparsa: o buraco é lido como ausente, não pulado */
      [(o) => { o.opcoes = new Array(2); o.padrao = undefined; }, 'parametros.ombro.opcoes[0]', /recebeu nada \(campo ausente\); aceito: nome de opção/],
      [(o) => { o.opcoes = ['nenhum', , 'caixa']; }, 'parametros.ombro.opcoes[1]', /recebeu nada \(campo ausente\); aceito: nome de opção/], // eslint-disable-line no-sparse-arrays
    ];
    for (const [mudar, campo, mensagem] of casos) {
      const erro = recusa(comEscolha((f) => mudar(f.parametros.ombro)));
      expect(erro.campo, campo).toBe(campo);
      expect(erro.message).toMatch(mensagem);
    }
  });

  it('recusa faixa, unidade e ponto médio numa escolha, e opções num número, com um exemplo do que serve', () => {
    for (const [chave, valor, porque] of [
      ['minimo', 0, /a escolha não tem faixa; minimo e maximo só valem para numero e inteiro/],
      ['maximo', 3, /a escolha não tem faixa; minimo e maximo só valem para numero e inteiro/],
      ['medio', 'labio', /a escolha não tem ponto médio; o ponto médio dela é o padrão/],
      ['unidade', 'contagem', /a escolha não tem unidade/],
    ]) {
      const erro = recusa(comEscolha((f) => { f.parametros.ombro[chave] = valor; }));
      expect(erro.campo).toBe(`parametros.ombro.${chave}`);
      expect(erro.message).toMatch(new RegExp(`recebeu ${JSON.stringify(valor).replace(/"/g, '"')}; aceito: nada: `));
      expect(erro.message).toMatch(porque);
      expect(erro.message).toMatch(/por exemplo \{ "tipo": "escolha", "opcoes": \["nenhum", "labio", "bolha", "caixa"\], "padrao": "nenhum" \}/);
    }
    const noNumero = recusa(variar((f) => { f.parametros.aro.opcoes = ['a', 'b']; }));
    expect(noNumero.campo).toBe('parametros.aro.opcoes');
    expect(noNumero.message).toMatch(/aceito: nada: só o tipo 'escolha' declara opções, e este parâmetro é 'numero'/);
  });

  it("a escolha não entra na conta da restrição nem no mapa do esboço: entra pelo 'quando'", () => {
    const naConta = recusa(comEscolha((f) => { f.restricoes.at(-1).expressao = 'ombro >= 1'; }));
    expect(naConta.message).toMatch(/aceito: só parâmetros numéricos na conta .*; 'ombro' é uma escolha \(nenhum, labio, bolha, caixa\) e entra pela condição 'quando', por exemplo \{ "quando": \{ "ombro": \["caixa"\] \}/);
    const noMapa = recusa(comEscolha((f) => { f.esboco.mapa.aro = 'ombro'; }));
    expect(noMapa.campo).toBe('esboco.mapa.aro');
    expect(noMapa.message).toMatch(/um parâmetro da família, .*a escolha \(ombro\) não vira medida do componente/);
  });

  it('recusa o quando vazio, de parâmetro que não é escolha, com opção fora, repetida ou com todas as opções', () => {
    const casos = [
      [(q) => q, {}, 'restricoes[2].quando', /recebeu \{\}; aceito: objeto \{ escolha da família: \[opções\] \} com ao menos uma escolha, por exemplo \{ "quando": \{ "ombro": \["caixa"\] \}/],
      [(q) => { q.largura = ['caixa']; }, null, 'restricoes[2].quando.largura', /aceito: uma escolha da família: ombro/],
      [(q) => { q.ombro = []; }, null, 'restricoes[2].quando.ombro', /recebeu \[\]; aceito: lista com ao menos uma das opções de 'ombro' \(nenhum, labio, bolha, caixa\), por exemplo \["caixa"\]/],
      [(q) => { q.ombro = ['caixa', 'teto']; }, null, 'restricoes[2].quando.ombro[1]', /recebeu "teto"; aceito: uma das opções da escolha 'ombro': nenhum, labio, bolha, caixa/],
      [(q) => { q.ombro = ['caixa', 'caixa']; }, null, 'restricoes[2].quando.ombro[1]', /recebeu "caixa"; aceito: opção citada uma vez só/],
      [(q) => { q.ombro = ['caixa', , 'bolha']; }, null, 'restricoes[2].quando.ombro[1]', /recebeu nada \(campo ausente\); aceito: uma das opções/], // eslint-disable-line no-sparse-arrays
      [(q) => { q.ombro = ['caixa', 'bolha', 'labio', 'nenhum']; }, null, 'restricoes[2].quando.ombro', /aceito: lista que deixa ao menos uma opção de 'ombro' de fora; com todas \(nenhum, labio, bolha, caixa\) a condição vale sempre/],
    ];
    for (const [mudar, substituto, campo, mensagem] of casos) {
      const erro = recusa(comEscolha((f) => { const r = f.restricoes.at(-1); if (substituto) r.quando = substituto; else mudar(r.quando); }));
      expect(erro.campo, campo).toBe(campo);
      expect(erro.message).toMatch(mensagem);
    }
    const semEscolha = recusa(variar((f) => { f.restricoes[0].quando = { aro: ['x'] }; }));
    expect(semEscolha.message).toMatch(/aceito: uma escolha da família: a família não declara escolha; declare o parâmetro como \{ "tipo": "escolha"/);
  });

  it('o padrão e o ponto médio usam a opção padrão: a restrição que vale nela é conferida na leitura', () => {
    const plantado = recusa(comEscolha((f) => { f.parametros.ombro.padrao = 'caixa'; f.parametros.largura.padrao = 80; }));
    expect(plantado.campo).toBe("restricoes['largura-com-ombro'].expressao");
    expect(plantado.message).toMatch(/satisfeita por o padrão dos parâmetros .*ombro=caixa/);
    expect(lerFamilia(comEscolha((f) => { f.parametros.ombro.padrao = 'labio'; f.parametros.largura.padrao = 80; })).parametros.ombro.padrao).toBe('labio');
  });

  it('o schema aceita a escolha, o quando e o perfil por opção, e recusa a escolha com faixa, vazia ou repetida', () => {
    const validar = new Ajv2020({ strict: false }).compile(SCHEMA_FAMILIA);
    const certa = comEscolha((f) => { f.perfis = { caixa: { descricao: 'x', parametros: { ombro: 'caixa', largura: 120 } } }; });
    expect(validar(certa), JSON.stringify(validar.errors)).toBe(true);
    expect(validar(lerFamilia(certa)), JSON.stringify(validar.errors)).toBe(true);
    for (const mudar of [
      (f) => { f.parametros.ombro.minimo = 0; },
      (f) => { f.parametros.ombro.opcoes = []; },
      (f) => { f.parametros.ombro.opcoes = ['nenhum', 'nenhum']; },
      (f) => { f.restricoes.at(-1).quando = {}; },
      (f) => { f.perfis = { caixa: { descricao: 'x', parametros: { ombro: 'Caixa' } } }; },
    ]) {
      const f = comEscolha(mudar);
      expect(validar(f), JSON.stringify(f.parametros.ombro)).toBe(false);
      expect(() => lerFamilia(f)).toThrow(ErroFamilia);
    }
  });

  it('aceita a escolha de uma opção só, a do eixo cuja primeira forma existe, e recusa o quando que não deixa opção de fora', () => {
    const umaSo = variar((f) => { f.parametros.ombro = { tipo: 'escolha', opcoes: ['nenhum'], padrao: 'nenhum' }; });
    expect(lerFamilia(umaSo).parametros.ombro).toEqual({ tipo: 'escolha', opcoes: ['nenhum'], padrao: 'nenhum' });
    expect(new Ajv2020({ strict: false }).compile(SCHEMA_FAMILIA)(umaSo)).toBe(true);
    const condicionada = variar((f) => {
      f.parametros.ombro = { tipo: 'escolha', opcoes: ['nenhum'], padrao: 'nenhum' };
      f.restricoes.push({ id: 'largura-sem-ombro', quando: { ombro: ['nenhum'] }, expressao: 'largura >= 1', motivo: 'x' });
    });
    expect(() => lerFamilia(condicionada)).toThrow(ErroFamilia);
  });
});

/* A aprovação por perfis: a família troca os cantos pelos perfis, e cada perfil diz o motivo. */
describe('familia — a aprovação por perfis', () => {
  const porPerfis = (mudar = () => {}) => variar((f) => {
    f.perfis = { carro: { descricao: 'roda de carro de passeio', motivo: 'o tamanho mais chamado', parametros: { diametro: 650, aro: 440, largura: 200 } } };
    f.aprovacao = 'por-perfis';
    mudar(f);
  });

  it('lê a aprovação por perfis com o motivo de cada perfil, e a leitura sem o campo não muda', () => {
    const lida = lerFamilia(porPerfis());
    expect(lida.aprovacao).toBe('por-perfis');
    expect(lida.perfis.carro.motivo).toBe('o tamanho mais chamado');
    expect(Object.keys(lida).at(-1)).toBe('aprovacao');
    expect(JSON.stringify(lerFamilia(lida))).toBe(JSON.stringify(lida));
    /* sem o campo, nem a chave aparece: a leitura das famílias que não o declaram é a mesma de antes */
    expect(Object.hasOwn(lerFamilia(comPerfis()), 'aprovacao')).toBe(false);
    expect(Object.hasOwn(lerFamilia(comPerfis()).perfis.carro, 'motivo')).toBe(false);
    const validar = new Ajv2020({ strict: false }).compile(SCHEMA_FAMILIA);
    expect(validar(porPerfis()), JSON.stringify(validar.errors)).toBe(true);
    expect(validar(porPerfis((f) => { f.aprovacao = 'por-cantos'; }))).toBe(false);
  });

  it('recusa a aprovação por perfis sem perfis, o perfil sem motivo e o modo desconhecido, dizendo o que é aceito', () => {
    expect(recusa(porPerfis((f) => { delete f.perfis; })).message).toMatch(/aprovacao recebeu "por-perfis"; aceito: "por-perfis" só com perfis declarados/);
    const semMotivo = recusa(porPerfis((f) => { delete f.perfis.carro.motivo; }));
    expect(semMotivo.campo).toBe('perfis.carro.motivo');
    expect(semMotivo.message).toMatch(/obrigatório com "aprovacao": "por-perfis"/);
    expect(recusa(porPerfis((f) => { f.aprovacao = 'cantos'; })).message).toMatch(/aprovacao recebeu "cantos"; aceito: um de por-perfis/);
    expect(recusa(porPerfis((f) => { f.perfis.carro.motivo = '  '; })).campo).toBe('perfis.carro.motivo');
  });
});

/* Os estilos: cada um lido no vocabulário da família e conferido em cada perfil, com as faixas e as restrições dele. */
describe('familia — os estilos', () => {
  const comEstilo = (mudar = () => {}) => comEscolha((f) => {
    f.perfis = { carro: { descricao: 'roda de carro', parametros: { diametro: 650, aro: 440, largura: 200 } }, moto: { descricao: 'roda de moto', parametros: { diametro: 600, aro: 440, largura: 100, ombro: 'labio' } } };
    f.estilos = { gordo: { descricao: 'larga e lisa', fatores: { largura: 1.1 }, ajustes: [{ quando: { ombro: ['labio'] }, fatores: { largura: 1.5 } }, { quando: { perfil: ['carro'] }, parametros: { ombro: 'bolha' } }], cores: { pneu: '#202020' } } };
    mudar(f.estilos.gordo, f);
  });

  it('lê o estilo, o contrato dele traz os perfis com o estilo aplicado, e a família sem o campo lê como antes', () => {
    const lida = lerFamilia(comEstilo());
    expect(JSON.stringify(lerFamilia(lida))).toBe(JSON.stringify(lida));
    const doEstilo = contratoDoEstilo(lida, 'gordo');
    expect(doEstilo.perfis.carro.parametros).toMatchObject({ largura: 220, ombro: 'bolha' });
    expect(doEstilo.perfis.moto.parametros).toMatchObject({ largura: 150, ombro: 'labio' });
    expect(contratoDoEstilo(lida, 'atual')).toBe(lida);
    expect(contratoDoEstilo(lida, 'gordo')).toBe(doEstilo);
    expect(Object.hasOwn(lerFamilia(comEscolha()), 'estilos')).toBe(false);
    const validar = new Ajv2020({ strict: false }).compile(SCHEMA_FAMILIA);
    expect(validar(comEstilo()), JSON.stringify(validar.errors)).toBe(true);
    expect(validar(lida), JSON.stringify(validar.errors)).toBe(true);
    expect(validar(comEstilo((e) => { e.cor = 'x'; }))).toBe(false);
  });

  it('o ajuste olha a escolha pedida, e não só a do perfil', () => {
    const lida = lerFamilia(comEstilo());
    expect(aplicarEstilo(lida, 'gordo', { diametro: 650, aro: 440, largura: 200, ombro: 'nenhum' }, { pedidos: { ombro: 'labio' } })).toMatchObject({ largura: 300, ombro: 'labio' });
  });

  it('cada defeito do estilo é recusado com o campo', () => {
    const casos = [
      [(e, f) => { f.estilos = {}; }, 'estilos', /omita o campo/],
      [(e, f) => { f.estilos = { atual: e }; }, 'estilos.atual', /nome reservado/],
      [(e, f) => { f.estilos.vazio = { descricao: 'nada' }; }, 'estilos.vazio', /estilo que muda algo/],
      [(e) => { e.fatores.altura = 2; }, 'estilos.gordo.fatores.altura', /um parâmetro da família entre/],
      [(e) => { e.fatores.ombro = 2; }, 'estilos.gordo.fatores.ombro', /um parâmetro da família entre/],
      [(e) => { e.fatores.largura = 0; }, 'estilos.gordo.fatores.largura', /fator maior que zero/],
      [(e) => { e.parametros = { largura: 100 }; }, 'estilos.gordo.fatores.largura', /um só/],
      [(e) => { e.parametros = { ombro: 'teto' }; }, 'estilos.gordo.parametros.ombro', /uma das opções/],
      [(e) => { e.ajustes[0].quando = { ombro: ['teto'] }; }, 'estilos.gordo.ajustes[0].quando.ombro[0]', /uma das opções/],
      [(e) => { e.ajustes[1].quando = { perfil: ['onibus'] }; }, 'estilos.gordo.ajustes[1].quando.perfil[0]', /um perfil da família/],
      [(e) => { delete e.ajustes[0].fatores; }, 'estilos.gordo.ajustes[0]', /'fatores', 'parametros' ou os dois/],
      [(e) => { e.faixas = { largura: { minimo: 9, maximo: 3 } }; }, 'estilos.gordo.faixas.largura.minimo', /menor que o máximo/],
      [(e) => { e.cores.pneu = 'preto'; }, 'estilos.gordo.cores.pneu', /#rrggbb/],
      [(e) => { e.restricoes = [{ id: 'x', expressao: 'altura > 1', motivo: 'x' }]; }, 'estilos.gordo.restricoes[0].expressao', /só parâmetros da família/],
      [(e, f) => { f.parametros.estilo = f.parametros.largura; }, 'parametros.estilo', /os nomes reservados da chamada/],
    ];
    for (const [mudar, campo, mensagem] of casos) {
      const erro = recusa(comEstilo(mudar));
      expect(erro.campo, campo).toBe(campo);
      expect(erro.message).toMatch(mensagem);
    }
  });

  it('o estilo que não cabe num perfil é recusado na leitura, com a faixa ou a restrição dele', () => {
    const { maximo } = lerFamilia(comEstilo()).parametros.largura;
    expect(recusa(comEstilo((e) => { e.fatores.largura = 4; })).message).toMatch(new RegExp(`estilos\\.gordo recebeu .*'largura' na faixa \\[\\d+, ${maximo}\\].*estilos\\.gordo\\.faixas`));
    expect(recusa(comEstilo((e) => { e.restricoes = [{ id: 'largura-do-gordo', expressao: 'largura >= 190', motivo: 'o gordo é largo' }]; })).message).toMatch(/estilos\.gordo .*(sem perfil|no perfil 'moto').*'largura-do-gordo'.*o gordo é largo/);
  });
});

describe('familia — a fixture válida', () => {
  it('passa e devolve a leitura normalizada, congelada', () => {
    const lida = lerFamilia(fixture());
    expect(lida.formato).toBe(FORMATO_FAMILIA);
    expect(lida.id).toBe('roda-de-prova');
    expect(Object.keys(lida.parametros)).toEqual(['aro', 'diametro', 'inclinacaoDoFlange', 'largura', 'raios']);
    expect(lida.parametros.raios).toEqual({ tipo: 'inteiro', unidade: 'contagem', padrao: 0, minimo: 0, maximo: 36, medio: 18 });
    expect(lida.portas.map(({ id }) => id)).toEqual(['assento-do-pneu', 'furacao-do-flange', 'furo-do-cubo']);
    expect(lida.ferramentas).toEqual(['repete', 'rodaPneu']);
    expect(Object.isFrozen(lida)).toBe(true);
    expect(Object.isFrozen(lida.parametros.aro)).toBe(true);
  });

  it('lê igual qualquer que seja a ordem de entrada, e duas leituras dão o mesmo texto', () => {
    const embaralhada = fixture();
    embaralhada.parametros = Object.fromEntries(Object.entries(embaralhada.parametros).reverse());
    embaralhada.restricoes.reverse();
    embaralhada.portas.reverse();
    embaralhada.ferramentas.reverse();
    embaralhada.perguntas = Object.fromEntries(Object.entries(embaralhada.perguntas).reverse());
    embaralhada.esboco.mapa = Object.fromEntries(Object.entries(embaralhada.esboco.mapa).reverse());
    const a = JSON.stringify(lerFamilia(fixture()));
    expect(JSON.stringify(lerFamilia(embaralhada))).toBe(a);
    expect(JSON.stringify(lerFamilia(fixture()))).toBe(a);
  });

  it('não muda a entrada, e uma leitura da leitura devolve a mesma coisa', () => {
    const entrada = fixture();
    const copia = JSON.stringify(entrada);
    const lida = lerFamilia(entrada);
    expect(JSON.stringify(entrada)).toBe(copia);
    expect(JSON.stringify(lerFamilia(lida))).toBe(JSON.stringify(lida));
  });

  it('aceita família de objeto sem vínculo com o esboço e sem restrição nem porta', () => {
    const f = variar((x) => { x.nivel = 'objeto'; x.restricoes = []; x.portas = []; delete x.esboco; });
    const lida = lerFamilia(f);
    expect(lida.nivel).toBe('objeto');
    expect(Object.hasOwn(lida, 'esboco')).toBe(false);
  });

  it('confere o vínculo com os componentes reais do esboço quando eles são dados', () => {
    const componentes = COMPONENTES_DO_ESBOCO;
    expect(lerFamilia(fixture(), { componentes }).esboco.componente).toBe('roda');
  });
});

describe('familia — cada defeito é recusado com campo, valor e o que é aceito', () => {
  it('faixa invertida', () => {
    const erro = recusa(variar((f) => { f.parametros.aro.minimo = 700; }));
    expect(erro.campo).toBe('parametros.aro.minimo');
    expect(erro.valor).toBe(700);
    expect(erro.message).toMatch(/aro\.minimo recebeu 700; aceito: número menor que o máximo \(600\); a faixa \[700, 600\] está invertida/);
  });

  it('padrão fora da faixa e ponto médio fora da faixa', () => {
    const padrao = recusa(variar((f) => { f.parametros.diametro.padrao = 1000; }));
    expect(padrao.campo).toBe('parametros.diametro.padrao');
    expect(padrao.message).toMatch(/recebeu 1000; aceito: número dentro da faixa \[300, 900\]/);
    const medio = recusa(variar((f) => { f.parametros.diametro.medio = 100; }));
    expect(medio.campo).toBe('parametros.diametro.medio');
    expect(medio.message).toMatch(/recebeu 100; aceito: número dentro da faixa \[300, 900\]/);
  });

  it('contagem não inteira, no padrão, no mínimo e no ponto médio', () => {
    for (const chave of ['padrao', 'minimo', 'maximo', 'medio']) {
      const erro = recusa(variar((f) => { f.parametros.raios[chave] = 2.5; }));
      expect(erro.campo).toBe(`parametros.raios.${chave}`);
      expect(erro.message).toMatch(/recebeu 2\.5; aceito: número inteiro, porque o parâmetro é uma contagem/);
    }
  });

  it('contagem e tipo que não casam', () => {
    expect(recusa(variar((f) => { f.parametros.raios.tipo = 'numero'; })).message).toMatch(/raios\.tipo recebeu "numero"; aceito: 'inteiro', porque a unidade é contagem/);
    expect(recusa(variar((f) => { f.parametros.aro.tipo = 'inteiro'; })).message).toMatch(/aro\.tipo recebeu "inteiro"; aceito: 'numero', porque a unidade é mm/);
  });

  it('unidade e tipo desconhecidos, número não finito', () => {
    expect(recusa(variar((f) => { f.parametros.aro.unidade = 'polegadas'; })).message).toMatch(/aro\.unidade recebeu "polegadas"; aceito: um de mm, graus, contagem, razao/);
    expect(recusa(variar((f) => { f.parametros.aro.tipo = 'texto'; })).message).toMatch(/aro\.tipo recebeu "texto"; aceito: um de numero, inteiro, escolha/);
    expect(recusa(variar((f) => { f.parametros.aro.maximo = '600'; })).message).toMatch(/aro\.maximo recebeu "600"; aceito: número finito/);
  });

  it('restrição que cita parâmetro inexistente', () => {
    const erro = recusa(variar((f) => { f.restricoes[0].expressao = 'aro + 40 <= diametroExterno'; }));
    expect(erro.campo).toBe('restricoes[0].expressao');
    expect(erro.valor).toBe('aro + 40 <= diametroExterno');
    expect(erro.message).toMatch(/'diametroExterno' não existe \(parâmetros: aro, diametro, inclinacaoDoFlange, largura, raios\)/);
  });

  it('restrição que o próprio padrão viola, e a que o ponto médio viola', () => {
    const padrao = recusa(variar((f) => { f.restricoes[0].expressao = 'aro + 300 <= diametro'; }));
    expect(padrao.campo).toBe("restricoes['parede-do-pneu'].expressao");
    expect(padrao.message).toMatch(/satisfeita por o padrão dos parâmetros .*aro=420.*diametro=610.*esquerdo vale 720 e o direito 610/);
    const medio = recusa(variar((f) => { f.restricoes[0].expressao = 'aro + 300 <= diametro'; f.parametros.diametro.padrao = 900; }));
    expect(medio.message).toMatch(/satisfeita por o ponto médio dos parâmetros/);
  });

  it('restrição sem motivo, com id repetido, sem comparador ou com função e símbolo desconhecidos', () => {
    expect(recusa(variar((f) => { f.restricoes[0].motivo = ' '; })).campo).toBe('restricoes[0].motivo');
    expect(recusa(variar((f) => { f.restricoes[1].id = f.restricoes[0].id; })).message).toMatch(/restricoes\[1\]\.id recebeu "parede-do-pneu"; aceito: id que ainda não foi usado/);
    expect(recusa(variar((f) => { f.restricoes[0].expressao = 'aro + 40'; })).message).toMatch(/falta o comparador \(<, <=, >, >=\)/);
    expect(recusa(variar((f) => { f.restricoes[0].expressao = 'aro == diametro'; })).message).toMatch(/símbolo '=' na posição 4/);
    expect(recusa(variar((f) => { f.restricoes[0].expressao = 'raiz(aro) < diametro'; })).message).toMatch(/função 'raiz' não existe; funções aceitas: abs, atan2/);
    expect(recusa(variar((f) => { f.restricoes[0].expressao = 'aro < diametro < largura'; })).message).toMatch(/um só comparador/);
    expect(recusa(variar((f) => { f.restricoes[0].expressao = 'max(aro) < diametro'; })).message).toMatch(/'max' pede 2 argumento\(s\) e recebeu 1/);
  });

  it('porta sem tipo, de tipo desconhecido, sem papel ou com papel de outro tipo', () => {
    const semTipo = recusa(variar((f) => { delete f.portas[0].tipo; }));
    expect(semTipo.campo).toBe('portas[0].tipo');
    expect(semTipo.valor).toBeUndefined();
    expect(semTipo.message).toMatch(/portas\[0\]\.tipo recebeu nada \(campo ausente\); aceito: o tipo da porta, um de anel, cilindro, padraoFuros, plano, trilho/);
    expect(recusa(variar((f) => { f.portas[0].tipo = 'parafuso'; })).message).toMatch(/portas\[0\]\.tipo recebeu "parafuso"; aceito: um de anel, cilindro, padraoFuros, plano, trilho, os tipos de porta do núcleo/);
    expect(recusa(variar((f) => { delete f.portas[0].papel; })).message).toMatch(/portas\[0\]\.papel recebeu nada.*um de recebe, ocupa/);
    expect(recusa(variar((f) => { f.portas[0].papel = 'guia'; })).message).toMatch(/portas\[0\]\.papel recebeu "guia"; aceito: um de recebe, ocupa, os papéis da porta anel/);
    expect(recusa(variar((f) => { f.portas[1].id = f.portas[0].id; })).message).toMatch(/portas\[1\]\.id recebeu "assento-do-pneu"/);
  });

  it('ferramenta desconhecida ou repetida', () => {
    const erro = recusa(variar((f) => { f.ferramentas.push('soldagem'); }));
    expect(erro.campo).toBe('ferramentas[2]');
    expect(erro.message).toMatch(/ferramentas\[2\] recebeu "soldagem"; aceito: uma ferramenta conhecida: aerofolio, arquitetura/);
    expect(recusa(variar((f) => { f.ferramentas.push('repete'); })).message).toMatch(/aceito: ferramenta citada uma vez só/);
    expect(recusa(variar((f) => { f.ferramentas = []; })).campo).toBe('ferramentas');
  });

  it('campo desconhecido na família, no parâmetro, na restrição, na porta e no vínculo', () => {
    const topo = recusa(variar((f) => { f.cor = 'azul'; }));
    expect(topo.campo).toBe('família.cor');
    expect(topo.message).toMatch(/família\.cor recebeu "azul"; aceito: campo conhecido \(formato, id, versao/);
    expect(recusa(variar((f) => { f.parametros.aro.passo = 1; })).campo).toBe('parametros.aro.passo');
    expect(recusa(variar((f) => { f.restricoes[0].severidade = 'alta'; })).campo).toBe('restricoes[0].severidade');
    expect(recusa(variar((f) => { f.portas[0].parte = 'aro'; })).campo).toBe('portas[0].parte');
    expect(recusa(variar((f) => { f.esboco.escala = 2; })).campo).toBe('esboco.escala');
  });

  it('campo obrigatório ausente, formato, id, versão e nível', () => {
    expect(recusa(variar((f) => { delete f.perguntas; })).message).toMatch(/família\.perguntas recebeu nada \(campo ausente\); aceito: o campo 'perguntas', obrigatório/);
    expect(recusa(variar((f) => { f.formato = 'mecanifica.familia@2'; })).message).toMatch(/formato recebeu "mecanifica.familia@2"; aceito: 'mecanifica.familia@1'/);
    expect(recusa(variar((f) => { f.id = 'Roda_de_Prova'; })).campo).toBe('id');
    expect(recusa(variar((f) => { f.versao = '1.0'; })).message).toMatch(/versao recebeu "1\.0"; aceito: versão semântica x\.y\.z/);
    expect(recusa(variar((f) => { f.nivel = 'conjunto'; })).message).toMatch(/nivel recebeu "conjunto"; aceito: um de componente, objeto/);
    expect(recusa('roda')).toBeInstanceOf(ErroFamilia);
  });

  it('nome de parâmetro inválido ou igual a função da expressão, e família sem parâmetro', () => {
    expect(recusa(variar((f) => { f.parametros.max = f.parametros.aro; })).campo).toBe('parametros.max');
    expect(recusa(variar((f) => { f.parametros.Aro2 = f.parametros.aro; })).campo).toBe('parametros.Aro2');
    expect(recusa(variar((f) => { f.parametros = {}; })).campo).toBe('parametros');
  });

  it('perguntas do crítico vazias, repetidas ou de componente sem nome', () => {
    expect(recusa(variar((f) => { f.perguntas = {}; })).campo).toBe('perguntas');
    expect(recusa(variar((f) => { f.perguntas.pneu = []; })).campo).toBe('perguntas.pneu');
    expect(recusa(variar((f) => { f.perguntas.pneu[1] = f.perguntas.pneu[0]; })).campo).toBe('perguntas.pneu[1]');
    expect(recusa(variar((f) => { f.perguntas['1pneu'] = ['x?']; })).campo).toBe('perguntas.1pneu');
  });

  it('o teto de perguntas por componente recusa o excesso, e é o mesmo do módulo das perguntas', () => {
    expect(TETO_DE_PERGUNTAS_POR_COMPONENTE).toBe(TETO_POR_COMPONENTE);
    const erro = recusa(variar((f) => { f.perguntas.pneu = Array.from({ length: TETO_DE_PERGUNTAS_POR_COMPONENTE + 1 }, (_, i) => `Onde fica a parte ${i}?`); }));
    expect(erro.campo).toBe('perguntas.pneu');
    expect(erro.message).toMatch(new RegExp(`no máximo ${TETO_DE_PERGUNTAS_POR_COMPONENTE} perguntas por componente`));
    const noTeto = variar((f) => { f.perguntas.pneu = Array.from({ length: TETO_DE_PERGUNTAS_POR_COMPONENTE }, (_, i) => `Onde fica a parte ${i}?`); });
    expect(() => lerFamilia(noTeto)).not.toThrow();
  });

  it('vínculo com o esboço: parâmetro da família inexistente, componente e parâmetro de componente desconhecidos', () => {
    expect(recusa(variar((f) => { f.esboco.mapa.diametro = 'diametroExterno'; })).message).toMatch(/esboco\.mapa\.diametro recebeu "diametroExterno"; aceito: um parâmetro da família, ou o produto de dois \('a \* b'\), entre: aro, diametro/);
    expect(recusa(variar((f) => { f.esboco.mapa = {}; })).campo).toBe('esboco.mapa');
    const componentes = COMPONENTES_DO_ESBOCO;
    expect(recusa(variar((f) => { f.esboco.componente = 'pneu'; }), { componentes }).message).toMatch(/esboco\.componente recebeu "pneu"; aceito: um componente do esboço: dobradica, engrenagem/);
    expect(recusa(variar((f) => { f.esboco.mapa.altura = 'largura'; }), { componentes }).message).toMatch(/esboco\.mapa\.altura recebeu "altura"; aceito: um parâmetro do componente 'roda': aro, diametro/);
  });
});

describe('familia — a declaração dos pares que o esboço confere (esboco.conferencia)', () => {
  const comEsboco = () => ler('../../tools/fixtures/familia-com-esboco/familia.json');
  const variarCom = (mudar) => { const f = comEsboco(); mudar(f); return f; };

  it('é opcional: a família com esboço e sem conferência continua válida e sem o campo', () => {
    expect(Object.hasOwn(lerFamilia(fixture()).esboco, 'conferencia')).toBe(false);
    expect(Object.hasOwn(lerFamilia(variarCom((f) => { delete f.esboco.conferencia; })).esboco, 'conferencia')).toBe(false);
  });

  it('lê a conferência canônica e versionada, em ordem de parte e de porta, sem depender da ordem escrita', () => {
    const lida = lerFamilia(comEsboco()).esboco.conferencia;
    expect(lida).toEqual({
      versao: VERSAO_CONFERENCIA_ESBOCO,
      partes: { cuboD: 'cuboD', cuboE: 'cuboE', disco: 'disco', pneu: 'pneu' },
      portas: [{ porta: 'assento-do-pneu', volume: 'pneu', lado: '+x' }, { porta: 'cubo-externo', volume: 'cuboD', lado: '+x' }],
      tolerancia: { envelope: 1, porta: 0.5 },
    });
    expect(Object.keys(lida.partes)).toEqual(['cuboD', 'cuboE', 'disco', 'pneu']);
    const embaralhada = variarCom((f) => {
      f.esboco.conferencia.portas.reverse();
      f.esboco.conferencia.partes = Object.fromEntries(Object.entries(f.esboco.conferencia.partes).reverse());
      delete f.esboco.conferencia.versao;
    });
    expect(JSON.stringify(lerFamilia(embaralhada))).toBe(JSON.stringify(lerFamilia(comEsboco())));
    expect(JSON.stringify(lerFamilia(lerFamilia(comEsboco())))).toBe(JSON.stringify(lerFamilia(comEsboco())));
  });

  it('a conferência sem porta é válida, e a lista de portas não pode vir vazia', () => {
    expect(Object.hasOwn(lerFamilia(variarCom((f) => { delete f.esboco.conferencia.portas; })).esboco.conferencia, 'portas')).toBe(false);
    expect(recusa(variarCom((f) => { f.esboco.conferencia.portas = []; })).campo).toBe('esboco.conferencia.portas');
  });

  it('recusa cada defeito dizendo o campo, o valor e o que é aceito', () => {
    expect(recusa(variarCom((f) => { f.esboco.conferencia.versao = 2; })).message).toMatch(/esboco\.conferencia\.versao recebeu 2; aceito: 1/);
    expect(recusa(variarCom((f) => { f.esboco.conferencia.cor = 1; })).campo).toBe('esboco.conferencia.cor');
    expect(recusa(variarCom((f) => { delete f.esboco.conferencia.tolerancia; })).message).toMatch(/esboco\.conferencia\.tolerancia recebeu nada/);
    expect(recusa(variarCom((f) => { f.esboco.conferencia.partes = {}; })).campo).toBe('esboco.conferencia.partes');
    expect(recusa(variarCom((f) => { f.esboco.conferencia.partes['meu pneu'] = 'pneu'; })).campo).toBe('esboco.conferencia.partes.meu pneu');
    expect(recusa(variarCom((f) => { f.esboco.conferencia.partes.pneu = ''; })).campo).toBe('esboco.conferencia.partes.pneu');
    expect(recusa(variarCom((f) => { f.esboco.conferencia.portas[0].porta = 'tampa'; })).message).toMatch(/portas\[0\]\.porta recebeu "tampa"; aceito: uma porta da família: assento-do-pneu, cubo-externo/);
    expect(recusa(variarCom((f) => { f.esboco.conferencia.portas[1].porta = 'assento-do-pneu'; })).message).toMatch(/portas\[1\]\.porta recebeu "assento-do-pneu"; aceito: porta ligada a um só volume/);
    expect(recusa(variarCom((f) => { f.esboco.conferencia.portas[0].lado = 'cima'; })).message).toMatch(/portas\[0\]\.lado recebeu "cima"; aceito: um de \+x, -x/);
    expect(recusa(variarCom((f) => { f.esboco.conferencia.portas[0].volume = 'a b'; })).campo).toBe('esboco.conferencia.portas[0].volume');
    expect(recusa(variarCom((f) => { delete f.esboco.conferencia.portas[0].lado; })).campo).toBe('esboco.conferencia.portas[0].lado');
    expect(recusa(variarCom((f) => { f.esboco.conferencia.tolerancia.envelope = -1; })).message).toMatch(/tolerancia\.envelope recebeu -1; aceito: número de 0 a 50 mm/);
    expect(recusa(variarCom((f) => { f.esboco.conferencia.tolerancia.porta = 6; })).message).toMatch(/tolerancia\.porta recebeu 6; aceito: número de 0 a 5 mm/);
    expect(recusa(variarCom((f) => { f.esboco.conferencia.tolerancia.folga = 1; })).campo).toBe('esboco.conferencia.tolerancia.folga');
  });

  it('só liga a volume a porta de um tipo cuja interface o volume dá, e a família sem porta não liga nenhuma', () => {
    expect([...TIPOS_DE_PORTA_COM_VOLUME]).toEqual(['anel', 'cilindro']);
    const erro = recusa(variarCom((f) => { f.portas.push({ id: 'face-do-disco', tipo: 'plano', papel: 'apoia' }); f.esboco.conferencia.portas[0].porta = 'face-do-disco'; }));
    expect(erro.message).toMatch(/portas\[0\]\.porta recebeu "face-do-disco"; aceito: porta de tipo anel, cilindro, os que o volume do esboço dá; 'face-do-disco' é plano/);
    expect(recusa(variarCom((f) => { f.portas = []; })).message).toMatch(/aceito: uma porta da família: a família não declara porta/);
  });

  it('os tetos de tolerância são os do REFINA, e o REFINA aceita a conferência como ela sai da leitura', () => {
    expect(LIMITE_DA_TOLERANCIA_DO_ENVELOPE_NA_FAMILIA_MM).toBe(LIMITE_DA_TOLERANCIA_DO_ENVELOPE_MM);
    expect(LIMITE_DA_TOLERANCIA_DA_PORTA_NA_FAMILIA_MM).toBe(LIMITE_DA_TOLERANCIA_DA_PORTA_MM);
    const { partes, tolerancia } = lerFamilia(comEsboco()).esboco.conferencia;
    const volumes = Object.fromEntries(Object.entries(partes).map(([parte, volume]) => [parte, volume.replace(/([A-Z])/g, '-$1').toLowerCase()]));
    expect(normalizarRefinamentoGlobal({ andaime: 'a.json', partes: volumes, tolerancia }).partes).toHaveLength(4);
    expect(() => normalizarRefinamentoGlobal({ andaime: 'a.json', partes: volumes, tolerancia: { envelope: LIMITE_DA_TOLERANCIA_DO_ENVELOPE_NA_FAMILIA_MM + 1, porta: 0 } })).toThrow();
  });

  it('o schema JSON aceita a conferência e recusa a estrutura errada que o validador também recusa', () => {
    const validar = new Ajv2020({ strict: false, allErrors: true }).compile(SCHEMA_FAMILIA);
    expect(validar(comEsboco()), JSON.stringify(validar.errors)).toBe(true);
    expect(validar(lerFamilia(comEsboco())), JSON.stringify(validar.errors)).toBe(true);
    const casos = [
      (f) => { f.esboco.conferencia.versao = 2; },
      (f) => { delete f.esboco.conferencia.tolerancia; },
      (f) => { f.esboco.conferencia.partes = {}; },
      (f) => { f.esboco.conferencia.portas[0].lado = 'cima'; },
      (f) => { f.esboco.conferencia.tolerancia.envelope = 51; },
      (f) => { f.esboco.conferencia.cor = 1; },
    ];
    for (const mudar of casos) {
      const f = variarCom(mudar);
      expect(validar(f), JSON.stringify(f.esboco.conferencia)).toBe(false);
      expect(() => lerFamilia(f)).toThrow(ErroFamilia);
    }
  });
});

describe('familia — avaliação da restrição', () => {
  const r = (expressao) => ({ id: 'teste', expressao, motivo: 'm' });
  it('calcula soma, produto, parênteses, menos unário e funções fechadas', () => {
    expect(avaliarRestricao(r('a + b * 2 <= 10'), { a: 4, b: 3 })).toMatchObject({ satisfeita: true, esquerda: 10, direita: 10 });
    expect(avaliarRestricao(r('(a + b) * 2 < 10'), { a: 4, b: 3 }).satisfeita).toBe(false);
    expect(avaliarRestricao(r('-a + 10 > b'), { a: 4, b: 3 }).satisfeita).toBe(true);
    expect(avaliarRestricao(r('max(a, b) - min(a, b) >= abs(a - b)'), { a: 4, b: 3 }).satisfeita).toBe(true);
    expect(avaliarRestricao(r('sin(a) < 0.5001'), { a: 30 }).satisfeita).toBe(true);
    expect(avaliarRestricao(r('sqrt(a * a + b * b) >= 5'), { a: 3, b: 4 }).satisfeita).toBe(true);
  });

  it('trata divisão por zero e raiz de negativo como não satisfeita e indefinida', () => {
    expect(avaliarRestricao(r('a / b < 1'), { a: 1, b: 0 })).toMatchObject({ satisfeita: false, indefinida: true });
    expect(avaliarRestricao(r('sqrt(a) < 1'), { a: -1 })).toMatchObject({ satisfeita: false, indefinida: true });
  });

  it('pede o valor de cada parâmetro citado', () => {
    expect(() => avaliarRestricao(r('a < b'), { a: 1 })).toThrow(/valor finito para o parâmetro 'b'/);
  });
});

describe('familia — vocabulário conferido contra o núcleo e os documentos', () => {
  it('os tipos de porta são as formas do andaime, e o núcleo aceita cada par tipo e papel e recusa o papel de outro tipo', () => {
    expect([...TIPOS_DE_PORTA].sort()).toEqual([...FORMAS_DE_PORTA_DO_ANDAIME].sort());
    const base = { centro: [0, 0, 0], eixo: [0, 0, 1], inicio: 0, fim: 10 };
    const geometria = {
      anel: { ...base, raioInterno: 5, raioExterno: 10 },
      cilindro: { ...base, raio: 5 },
      plano: { ponto: [0, 0, 0], normal: [0, 0, 1], extensao: [10, 10] },
      padraoFuros: { plano: { ponto: [0, 0, 0], normal: [0, 0, 1] }, diametro: 5, centros: [[0, 0, 0]] },
      trilho: { ...base, perfil: { largura: 5, altura: 5 }, curso: 10 },
    };
    const interfaceDe = (forma, papel) => ({ forma, papel, ...geometria[forma] });
    const resolver = (forma, papel) => resolverPortasDeMontagem([{ id: 'p', neutro: { portas: new Map([['x', { interface: interfaceDe(forma, papel) }]]) } }]);
    const todosOsPapeis = new Set(Object.values(PAPEIS_POR_TIPO_DE_PORTA).flat());
    for (const [forma, papeis] of Object.entries(PAPEIS_POR_TIPO_DE_PORTA)) {
      for (const papel of papeis) expect(() => resolver(forma, papel), `${forma}/${papel}`).not.toThrow();
      for (const papel of [...todosOsPapeis].filter((p) => !papeis.includes(p))) expect(() => resolver(forma, papel), `${forma}/${papel}`).toThrow();
    }
  });

  it('as ferramentas são exatamente as de ferramentas-por-objeto.json', () => {
    const doc = ler('../../docs/modelar/ferramentas-por-objeto.json');
    expect([...FERRAMENTAS_DE_FAMILIA]).toEqual(Object.keys(doc.ferramentas).sort());
  });
});

describe('familia — schema JSON', () => {
  const ajv = new Ajv2020({ strict: false, allErrors: true });
  const validar = ajv.compile(SCHEMA_FAMILIA);

  it('aceita a fixture e a leitura normalizada dela', () => {
    expect(validar(fixture()), JSON.stringify(validar.errors)).toBe(true);
    expect(validar(lerFamilia(fixture())), JSON.stringify(validar.errors)).toBe(true);
  });

  it('recusa a estrutura errada que o validador também recusa', () => {
    const casos = [
      (f) => { f.cor = 'azul'; },
      (f) => { f.parametros.raios.minimo = 2.5; },
      (f) => { f.parametros.raios.tipo = 'numero'; },
      (f) => { f.parametros.aro.unidade = 'polegadas'; },
      (f) => { delete f.portas[0].tipo; },
      (f) => { f.portas[0].tipo = 'parafuso'; },
      (f) => { f.portas[0].papel = 'guia'; },
      (f) => { f.ferramentas.push('soldagem'); },
      (f) => { f.ferramentas = []; },
      (f) => { f.restricoes[0].motivo = ''; },
      (f) => { f.perguntas = {}; },
      (f) => { f.nivel = 'conjunto'; },
    ];
    for (const mudar of casos) {
      const f = variar(mudar);
      expect(validar(f), JSON.stringify(f)).toBe(false);
      expect(() => lerFamilia(f)).toThrow(ErroFamilia);
    }
  });
});
