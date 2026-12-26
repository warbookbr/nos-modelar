/* chamar-familia.test.js — `definirFamilia` e `chamar` sobre a família de prova: o que o `derivar` recebe e o que ele
   pode devolver. As recusas dos parâmetros e o caminho até a malha estão em `procedural/familias/familias.test.js`. */
import { describe, expect, it, vi } from 'vitest';
import { COMPOSICOES, ID_BARRA, ID_TUBO } from '../../tools/fixtures/familia-chamavel/composicoes.js';
import { TUBO_DE_PROVA } from '../../tools/fixtures/familia-chamavel/familia.js';
import { derivar } from '../../tools/fixtures/familia-chamavel/derivar.js';
import { ErroChamadaDeFamilia, chamar, conferirParametros, coresDoEstilo, definirFamilia } from './chamar-familia.js';
import { ErroFamilia } from './familia.js';

const contrato = () => structuredClone(TUBO_DE_PROVA.contrato);
const com = (derivarAlternativo) => definirFamilia({ contrato: contrato(), composicoes: COMPOSICOES, derivar: derivarAlternativo });
const recusa = (familia, id = 'corpo', parametros = {}) => {
  try { chamar(familia, id, parametros); } catch (erro) { expect(erro).toBeInstanceOf(ErroChamadaDeFamilia); return erro.message; }
  throw new Error('a chamada devia ser recusada');
};

describe('definirFamilia', () => {
  it('devolve o contrato lido, as composições e o derivar, congelados', () => {
    expect(TUBO_DE_PROVA.contrato.id).toBe('tubo-de-prova');
    expect(TUBO_DE_PROVA.composicoes.map(({ id }) => id)).toEqual([ID_BARRA, ID_TUBO]);
    expect(Object.isFrozen(TUBO_DE_PROVA)).toBe(true);
    expect(TUBO_DE_PROVA.derivar).toBe(derivar);
  });

  it('recusa contrato inválido, composição ausente ou repetida e derivar que não é função', () => {
    const quebrado = contrato(); quebrado.nivel = 'peca';
    expect(() => definirFamilia({ contrato: quebrado, composicoes: COMPOSICOES, derivar })).toThrow(/família 'tubo-de-prova': nivel recebeu "peca"/);
    expect(() => definirFamilia({ contrato: contrato(), composicoes: [], derivar })).toThrow(/composicoes recebeu \[\]; aceito: lista com ao menos uma composição/);
    expect(() => definirFamilia({ contrato: contrato(), composicoes: [COMPOSICOES[0], COMPOSICOES[0]], derivar })).toThrow(/composicoes recebeu "prova\.barra-macica"; aceito: composição citada uma vez só/);
    expect(() => definirFamilia({ contrato: contrato(), composicoes: COMPOSICOES, derivar: 'x' })).toThrow(/derivar recebeu "x"; aceito: função pura/);
  });
});

describe('chamar', () => {
  it('devolve a chamada de composição com os argumentos em metro', () => {
    expect(chamar(TUBO_DE_PROVA, 'corpo', { comprimento: 200, diametro: 50, parede: 4, lados: 16 })).toEqual({
      id: 'corpo', composicao: ID_TUBO,
      argumentos: { origem: 1, raio: 0.025, comprimento: 0.2, parte: 'corpo', material: 'aco', lados: 16, raioInterno: 0.021 },
    });
  });

  it('entrega ao derivar os parâmetros completos e congelados, uma vez por chamada', () => {
    const espiao = vi.fn((p) => derivar(p));
    chamar(com(espiao), 'corpo', { diametro: 80 });
    expect(espiao).toHaveBeenCalledTimes(1);
    expect(espiao.mock.calls[0][0]).toEqual({ comprimento: 120, diametro: 80, parede: 3, lados: 24 });
    expect(Object.isFrozen(espiao.mock.calls[0][0])).toBe(true);
    expect(() => chamar(com((p) => { p.diametro = 1; return derivar(p); }), 'corpo')).toThrow(TypeError);
  });

  it('não devolve referência aos dados do derivar e não muda os parâmetros recebidos', () => {
    const parametros = Object.freeze({ diametro: 80 });
    const a = chamar(TUBO_DE_PROVA, 'corpo', parametros);
    a.argumentos.raio = 99;
    expect(chamar(TUBO_DE_PROVA, 'corpo', parametros).argumentos.raio).toBe(0.04);
  });

  it('recusa o id da chamada e os parâmetros que não são objeto', () => {
    expect(recusa(TUBO_DE_PROVA, 'Corpo')).toBe('família \'tubo-de-prova\': id recebeu "Corpo"; aceito: id da chamada em minúsculas, dígitos e hífen, começando por letra.');
    expect(recusa(TUBO_DE_PROVA, 'corpo', [1])).toMatch(/parametros recebeu \[1\]; aceito: objeto \{ nome do parâmetro: valor \}/);
    expect(recusa(TUBO_DE_PROVA, 'corpo', null)).toMatch(/parametros recebeu null/);
  });

  it('recusa quem não é uma família carregada', () => {
    expect(() => chamar({ contrato: TUBO_DE_PROVA.contrato }, 'corpo')).toThrow(ErroFamilia);
    expect(() => chamar(null, 'corpo')).toThrow(/familia recebeu null; aceito: família carregada por definirFamilia/);
  });

  it('recusa o derivar que devolve composição, argumento ou forma que a família não declara', () => {
    expect(recusa(com(() => 7))).toMatch(/derivar recebeu 7; aceito: objeto \{ composicao, argumentos \}/);
    expect(recusa(com(() => ({ composicao: 'prova.outra', argumentos: {} })))).toMatch(/derivar\.composicao recebeu "prova\.outra"; aceito: uma composição da família: prova\.barra-macica, prova\.tubo-de-parede/);
    expect(recusa(com(() => ({ composicao: ID_BARRA })))).toMatch(/derivar\.argumentos recebeu nada \(campo ausente\)/);
    expect(recusa(com((p) => { const d = derivar({ ...p, parede: 0 }); return { ...d, argumentos: { ...d.argumentos, folga: 1 } }; }))).toMatch(/derivar\.argumentos\.folga recebeu 1; aceito: argumento de 'prova\.barra-macica': origem, raio/);
    expect(recusa(com((p) => { const d = derivar(p); delete d.argumentos.raio; return d; }))).toMatch(/derivar\.argumentos\.raio recebeu nada \(campo ausente\); aceito: o argumento 'raio' de 'prova\.tubo-de-parede', obrigatório/);
  });

  it('deixa passar o argumento que a composição preenche com o padrão', () => {
    const chamada = chamar(com((p) => { const d = derivar(p); delete d.argumentos.lados; return d; }), 'corpo');
    expect(chamada.argumentos).not.toHaveProperty('lados');
  });
});

describe('chamar com perfil', () => {
  const comPerfis = () => {
    const c = contrato();
    c.perfis = {
      barra: { descricao: 'barra maciça curta', parametros: { diametro: 30, comprimento: 90, parede: 0 } },
      cano: { descricao: 'cano de parede fina', parametros: { diametro: 60, comprimento: 300, parede: 2, lados: 32 } },
    };
    return definirFamilia({ contrato: c, composicoes: COMPOSICOES, derivar });
  };

  it('parte dos valores do perfil, completa com o padrão e deixa o chamador sobrescrever só o que quiser', () => {
    const familia = comPerfis();
    const doPerfil = chamar(familia, 'corpo', { perfil: 'cano' });
    expect(doPerfil).toEqual(chamar(familia, 'corpo', { diametro: 60, comprimento: 300, parede: 2, lados: 32 }));
    const ajustado = chamar(familia, 'corpo', { perfil: 'cano', comprimento: 400 });
    expect(ajustado).toEqual(chamar(familia, 'corpo', { diametro: 60, comprimento: 400, parede: 2, lados: 32 }));
    expect(chamar(familia, 'corpo', { perfil: 'barra' }).composicao).toBe(ID_BARRA);
    expect(chamar(familia, 'corpo', { perfil: 'barra', parede: 3 }).composicao).toBe(ID_TUBO);
  });

  it('recusa o perfil que a família não tem, e o perfil em família que não declara nenhum', () => {
    expect(recusa(comPerfis(), 'corpo', { perfil: 'roda' })).toMatch(/parametros\.perfil recebeu "roda"; aceito: um perfil da família: barra, cano/);
    expect(recusa(comPerfis(), 'corpo', { perfil: 7 })).toMatch(/parametros\.perfil recebeu 7/);
    expect(recusa(TUBO_DE_PROVA, 'corpo', { perfil: 'cano' })).toMatch(/parametros\.perfil recebeu "cano"; aceito: nada: a família não declara perfis/);
  });

  it('a chamada com perfil confere as restrições sobre os valores completos', () => {
    expect(recusa(comPerfis(), 'corpo', { perfil: 'cano', diametro: 400 })).toMatch(/parametros\.diametro recebeu 400/);
    expect(recusa(comPerfis(), 'corpo', { perfil: 'cano', comprimento: 40 })).toMatch(/restricao 'mais-comprido-que-largo'/);
  });
});

describe('chamar com escolha', () => {
  /* A escolha `ponta` (forma pronta da ponta do tubo) e uma restrição que só vale com a ponta chanfrada. O `derivar` usa a
     escolha como a família usaria: a ponta chanfrada pede o tubo de parede, nunca a barra. */
  const comEscolha = (espiao = derivar) => {
    const c = contrato();
    c.parametros.ponta = { tipo: 'escolha', opcoes: ['reta', 'chanfrada', 'arredondada'], padrao: 'reta' };
    c.restricoes.push({ id: 'chanfro-pede-parede', quando: { ponta: ['chanfrada'] }, expressao: 'parede >= 2', motivo: 'o chanfro come a parede; abaixo de 2 mm a ponta some' });
    c.perfis = { chanfrado: { descricao: 'tubo de ponta chanfrada', parametros: { ponta: 'chanfrada', parede: 4 } } };
    return definirFamilia({ contrato: c, composicoes: COMPOSICOES, derivar: espiao });
  };

  it('entrega ao derivar o nome da opção, do chamador, do perfil ou do padrão', () => {
    const espiao = vi.fn(derivar);
    const familia = comEscolha(espiao);
    chamar(familia, 'corpo');
    chamar(familia, 'corpo', { perfil: 'chanfrado' });
    chamar(familia, 'corpo', { perfil: 'chanfrado', ponta: 'arredondada' });
    expect(espiao.mock.calls.map(([p]) => [p.ponta, p.parede])).toEqual([['reta', 3], ['chanfrada', 4], ['arredondada', 4]]);
  });

  it('recusa a opção fora da lista e o número no lugar da opção, com as opções e um exemplo', () => {
    expect(recusa(comEscolha(), 'corpo', { ponta: 'quadrada' })).toMatch(/parametros\.ponta recebeu "quadrada"; aceito: uma das opções da escolha 'ponta': reta, chanfrada, arredondada; por exemplo \{ ponta: "arredondada" \}/);
    expect(recusa(comEscolha(), 'corpo', { ponta: 1 })).toMatch(/parametros\.ponta recebeu 1; aceito: uma das opções/);
  });

  it('a restrição com quando só recusa na opção que ela cita, e a recusa mostra a escolha', () => {
    const familia = comEscolha();
    expect(chamar(familia, 'corpo', { ponta: 'reta', parede: 1 }).composicao).toBe(ID_TUBO);
    const erro = (() => { try { chamar(familia, 'corpo', { ponta: 'chanfrada', parede: 1 }); } catch (e) { return e; } return null; })();
    expect(erro).toBeInstanceOf(ErroChamadaDeFamilia);
    expect(erro.restricao).toBe('chanfro-pede-parede');
    expect(erro.message).toMatch(/restricao 'chanfro-pede-parede' recebeu \{"parede":1,"ponta":"chanfrada"\}; aceito: restrição condicionada, que vale com ponta=chanfrada: parede >= 2 \(o lado esquerdo vale 1 e o direito 2\): o chanfro come a parede/);
  });

  it('é determinística: a mesma escolha dá a mesma chamada', () => {
    const familia = comEscolha();
    expect(JSON.stringify(chamar(familia, 'corpo', { ponta: 'chanfrada', parede: 4 }))).toBe(JSON.stringify(chamar(familia, 'corpo', { parede: 4, ponta: 'chanfrada' })));
  });
});

/* A restrição que declara `ajustar`: a recusa diz, além dos dois lados da conta, o valor que serve de cada parâmetro listado, o mais
   perto do que veio, com os outros como vieram. O valor dito serve, e o passo seguinte da grade na direção do que veio não serve. */
describe('chamar com o valor que serve', () => {
  const comAjuste = (ajustar) => {
    const c = contrato();
    c.restricoes.push({ id: 'parede-pelo-comprimento', expressao: 'parede * 20 <= comprimento', motivo: 'a parede passa de um vigésimo do comprimento', ajustar });
    return definirFamilia({ contrato: c, composicoes: COMPOSICOES, derivar });
  };

  it('diz o valor que serve de cada parâmetro listado, e ele serve onde o vizinho de fora não serve', () => {
    const familia = comAjuste(['parede', 'comprimento']);
    let erro;
    try { chamar(familia, 'corpo', { parede: 10, comprimento: 120 }); } catch (e) { erro = e; }
    expect(erro).toBeInstanceOf(ErroChamadaDeFamilia);
    expect(erro.servem).toEqual({ parede: 6, comprimento: 200 });
    expect(erro.message).toMatch(/\(o lado esquerdo vale 200 e o direito 120; o valor que serve, mais perto do que veio, de cada parâmetro sozinho com os outros como vieram: parede 6 \(veio 10\), comprimento 200 \(veio 120\)\): a parede passa/);
    expect(() => chamar(familia, 'corpo', { parede: 6, comprimento: 120 })).not.toThrow();
    expect(() => chamar(familia, 'corpo', { parede: 6.1, comprimento: 120 })).toThrow(ErroChamadaDeFamilia);
    expect(() => chamar(familia, 'corpo', { parede: 10, comprimento: 200 })).not.toThrow();
    expect(() => chamar(familia, 'corpo', { parede: 10, comprimento: 199 })).toThrow(ErroChamadaDeFamilia);
  });

  it('diz que nenhum valor da faixa serve quando o parâmetro sozinho não resolve, e a restrição sem ajustar recusa como antes', () => {
    const familia = comAjuste(['comprimento']);
    let erro;
    try { chamar(familia, 'corpo', { parede: 30, comprimento: 500, diametro: 100 }); } catch (e) { erro = e; }
    expect(erro.servem).toEqual({ comprimento: null });
    expect(erro.message).toMatch(/comprimento nenhum achado em 202 amostras da faixa \[20, 500\] \(veio 500\)/);
    const sem = recusa(TUBO_DE_PROVA, 'corpo', { parede: 25, diametro: 50 });
    expect(sem).not.toMatch(/o valor que serve/);
    expect(definirFamilia({ contrato: contrato(), composicoes: COMPOSICOES, derivar }).contrato.restricoes.some((r) => r.ajustar)).toBe(false);
  });

  it('o valor que serve só à restrição recusada e cai em outra não é dito: a recusa diz que nenhum serve a todas, e onde ele cai', () => {
    const c = contrato();
    c.restricoes.push({ id: 'parede-pelo-comprimento', expressao: 'parede * 20 <= comprimento', motivo: 'a parede passa de um vigésimo do comprimento', ajustar: ['comprimento'] });
    c.restricoes.push({ id: 'comprimento-curto', expressao: 'comprimento <= 300', motivo: 'o corpo cabe na caixa de 300 mm' });
    const familia = definirFamilia({ contrato: c, composicoes: COMPOSICOES, derivar });
    let erro;
    try { chamar(familia, 'corpo', { parede: 20, comprimento: 120, diametro: 100 }); } catch (e) { erro = e; }
    expect(erro.restricao).toBe('parede-pelo-comprimento');
    expect(erro.servem).toEqual({ comprimento: null });
    expect(erro.message).toMatch(/comprimento nenhum que sirva a todas as restrições achado em \d+ amostras da faixa \[20, 500\] \(veio 120\): o mais perto que serve a esta, 400, cai em 'comprimento-curto'/);
    /* o controle: sem a caixa, o valor que serve é dito e aceito */
    const livre = comAjuste(['comprimento']);
    try { chamar(livre, 'corpo', { parede: 20, comprimento: 120, diametro: 100 }); } catch (e) { erro = e; }
    expect(erro.servem).toEqual({ comprimento: 400 });
  });

  it('a leitura recusa ajustar com parâmetro que a conta não cita, vazio ou repetido', () => {
    expect(() => comAjuste(['lados'])).toThrow(/ajustar\[0\] recebeu "lados"; aceito: parâmetro numérico que a expressão cita: comprimento, parede/);
    expect(() => comAjuste([])).toThrow(/ajustar recebeu \[\]; aceito: lista não vazia/);
    expect(() => comAjuste(['parede', 'parede'])).toThrow(/ajustar\[1\] recebeu "parede"; aceito: parâmetro que ainda não foi listado/);
  });
});

/* Revisão adversarial do valor que serve (2026-12-19). Os dois casos FALHAM no código de 161066dc3: a faixa é amostrada em 200
   passos, e o que serve entre duas amostras não é visto. */
describe('o valor que serve entre duas amostras da faixa (revisão adversarial)', () => {
  it('a faixa estreita que serve, de 1 mm numa faixa de 480, é achada, e a recusa não diz que nenhum valor serve', () => {
    const c = contrato();
    c.restricoes.push({ id: 'comprimento-da-bitola', expressao: 'abs(comprimento - 124.4) <= 0.5', motivo: 'o corpo só entra na bitola de 124,4 mm', ajustar: ['comprimento'] });
    c.parametros.comprimento.padrao = 124.4;
    c.parametros.comprimento.medio = 124.4;
    const familia = definirFamilia({ contrato: c, composicoes: COMPOSICOES, derivar });
    expect(() => chamar(familia, 'corpo', { comprimento: 124.9 })).not.toThrow();
    let erro;
    try { chamar(familia, 'corpo', { comprimento: 300 }); } catch (e) { erro = e; }
    expect(erro.restricao).toBe('comprimento-da-bitola');
    expect(erro.servem.comprimento).not.toBeNull();
    expect(erro.servem.comprimento).toBeCloseTo(124.9, 6);
  });

  it('o inteiro de faixa maior que 200 recebe o inteiro mais perto que serve, e não a amostra seguinte', () => {
    const c = contrato();
    c.parametros.lados.maximo = 5000;
    c.restricoes.push({ id: 'lados-de-sobra', expressao: 'lados >= 1003', motivo: 'o corpo pede ao menos 1003 lados', ajustar: ['lados'] });
    c.parametros.lados.padrao = 2000;
    c.parametros.lados.medio = 2000;
    const familia = definirFamilia({ contrato: c, composicoes: COMPOSICOES, derivar });
    let erro;
    try { chamar(familia, 'corpo', { lados: 10 }); } catch (e) { erro = e; }
    expect(erro.restricao).toBe('lados-de-sobra');
    expect(erro.servem).toEqual({ lados: 1003 });
  });
});

/* Os estilos: o tubo com um perfil e um estilo que o encurta, engrossa a parede e põe oito lados, com a faixa e a restrição dele. */
describe('chamar com estilo', () => {
  const comEstilo = () => {
    const c = contrato();
    c.perfis = { cano: { descricao: 'cano fino', parametros: { diametro: 60, comprimento: 300, parede: 2 } }, vara: { descricao: 'vara', parametros: { diametro: 20, comprimento: 400, parede: 0 } } };
    c.estilos = { gordo: {
      descricao: 'curto e de poucas faces', fatores: { comprimento: 0.5, diametro: 1.2 }, parametros: { lados: 8 },
      ajustes: [{ quando: { perfil: ['vara'] }, fatores: { diametro: 2 } }],
      faixas: { comprimento: { minimo: 10, maximo: 500 } }, cores: { corpo: '#d9421f', tampa: '#e8e2d0' },
    } };
    return c;
  };
  const GORDO = definirFamilia({ contrato: comEstilo(), composicoes: COMPOSICOES, derivar });

  it('o perfil diz o objeto, o estilo se aplica sobre ele, e o que o pedido traz vence os dois', () => {
    const pedir = (p) => conferirParametros(GORDO.contrato, p);
    expect(pedir({ perfil: 'cano', estilo: 'gordo' })).toEqual({ comprimento: 150, diametro: 72, lados: 8, parede: 2 });
    expect(pedir({ perfil: 'vara', estilo: 'gordo' })).toEqual({ comprimento: 200, diametro: 40, lados: 8, parede: 0 });
    expect(pedir({ perfil: 'cano', estilo: 'gordo', comprimento: 320, lados: 12 })).toEqual({ comprimento: 320, diametro: 72, lados: 12, parede: 2 });
    expect(pedir({ estilo: 'gordo' })).toMatchObject({ comprimento: 60, lados: 8 });
  });

  it('sem estilo, ou com atual, a chamada é a mesma da família sem estilos', () => {
    const semEstilos = comEstilo(); delete semEstilos.estilos;
    const antes = definirFamilia({ contrato: semEstilos, composicoes: COMPOSICOES, derivar });
    for (const p of [{}, { perfil: 'cano' }, { perfil: 'vara', lados: 12 }]) {
      const esperada = chamar(antes, 'corpo', p);
      expect(chamar(GORDO, 'corpo', p)).toEqual(esperada);
      expect(chamar(GORDO, 'corpo', { ...p, estilo: 'atual' })).toEqual(esperada);
    }
    expect(chamar(antes, 'corpo', { estilo: 'atual' })).toEqual(chamar(antes, 'corpo'));
  });

  it('o derivar recebe o nome do estilo no segundo argumento', () => {
    const espiao = vi.fn((p) => derivar(p));
    const familia = definirFamilia({ contrato: comEstilo(), composicoes: COMPOSICOES, derivar: espiao });
    chamar(familia, 'corpo', { perfil: 'cano', estilo: 'gordo' });
    chamar(familia, 'corpo', { perfil: 'cano' });
    expect(espiao.mock.calls.map(([, opcoes]) => opcoes)).toEqual([{ estilo: 'gordo' }, { estilo: 'atual' }]);
  });

  it('a recusa diz o estilo, o que não coube e o que serve; a faixa do estilo só vale com ele', () => {
    expect(conferirParametros(GORDO.contrato, { estilo: 'gordo', comprimento: 12, diametro: 11, parede: 0 }).comprimento).toBe(12);
    expect(recusa(GORDO, 'corpo', { comprimento: 12, diametro: 11, parede: 0 })).toMatch(/^família 'tubo-de-prova': parametros\.comprimento recebeu 12; aceito: valor em mm dentro da faixa \[20, 500\]/);
    expect(recusa(GORDO, 'corpo', { estilo: 'gordo', comprimento: 5 })).toMatch(/^família 'tubo-de-prova' no estilo 'gordo': parametros\.comprimento recebeu 5; .*\[10, 500\]/);
    expect(recusa(GORDO, 'corpo', { estilo: 'gordo', perfil: 'cano', comprimento: 30 })).toMatch(/^família 'tubo-de-prova' no estilo 'gordo': restricao '/);
    expect(recusa(GORDO, 'corpo', { estilo: 'chato' })).toMatch(/parametros\.estilo recebeu "chato"; aceito: um estilo da família: atual, gordo/);
    expect(recusa(TUBO_DE_PROVA, 'corpo', { estilo: 'gordo' })).toMatch(/a família não declara estilos/);
    expect(recusa(GORDO, 'corpo', { cor: 1 })).toMatch(/ou 'estilo' \(atual, gordo\)/);
  });

  it('as cores do estilo saem com a troca de quem pede, e a de material que ele não pinta é recusada', () => {
    expect(coresDoEstilo(GORDO.contrato, 'gordo', { corpo: '#00ff00' })).toEqual({ corpo: '#00ff00', tampa: '#e8e2d0' });
    expect(coresDoEstilo(GORDO.contrato, 'atual')).toEqual({});
    expect(() => coresDoEstilo(GORDO.contrato, 'gordo', { roda: '#00ff00' })).toThrow(/no estilo 'gordo': cores\.roda .*um material que o estilo pinta: corpo, tampa/);
    expect(() => coresDoEstilo(GORDO.contrato, 'gordo', { corpo: 'verde' })).toThrow(/cor no formato "#rrggbb"/);
  });
});
