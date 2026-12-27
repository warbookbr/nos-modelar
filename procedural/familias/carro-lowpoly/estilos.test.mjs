/* Os estilos do carro low poly (`estilos`, familia.json): cada estilo em cada perfil sai fechado, sem face fina, com as rodas dentro da
   lataria e no teto de triângulos do plano; em volta de cada um, a até 7% das medidas, o que não é recusado sai fechado; e as faixas e as
   restrições do estilo valem só com ele.
 * ---
 * defeito: estilo que, num perfil, abre a lataria, deixa face fina, põe a roda para fora ou passa do teto de triângulos, ou cuja faixa ou
 *   restrição mais larga passa a valer no carro sem estilo
 * escopo: [procedural/familias/carro-lowpoly/familia.json, procedural/familias/carro-lowpoly/index.js, procedural/familias/carro-lowpoly/derivar.js, procedural/familias/carro-lowpoly/extensao.js, procedural/familias/carro-lowpoly/solido.js, procedural/familias/carro-lowpoly/contornos.js, procedural/familias/carro-lowpoly/cabine-aberta.js, procedural/familias/carro-lowpoly/interior.js, src/autoria/familia.js, src/autoria/chamar-familia.js]
 * camada: lento
 * teto: 60
 * origem: em 2026-12-26 os desenhos aprovados do brinquedo saíam com até 8 faces finas e passavam da faixa e de três restrições, e nada media o estilo nos outros 16 perfis
 * prova: procedural/familias/carro-lowpoly/estilos.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { chamar } from '../../../src/autoria/chamar-familia.js';
import { contratoDoEstilo } from '../../../src/autoria/familia.js';
import { emEscala } from './cabine-aberta.js';
import { esqueletoDaFamilia } from './contornos.js';
import { CARRO_LOWPOLY, CONTRATO_LIDO, bolsoesDaCarroceria, materiaisDoEstilo, parametrosDoCarro } from './index.js';
import { interiorDaCabine } from './interior.js';
import { finas } from './medir-picape.js';
import { solidoDoCarro } from './solido.js';

const PERFIS = Object.keys(CONTRATO_LIDO.perfis);
const ESTILOS = Object.keys(CONTRATO_LIDO.estilos);
const MEDIDAS = ['comprimento', 'largura', 'altura'];
const corpos = (s) => [s.carroceria, ...Object.values(s.rodas), ...Object.values(s.vidros)];

/* o que o plano pede de cada carro com estilo; devolve os defeitos */
function defeitos(p, teto, s = solidoDoCarro(p)) {
  const { A } = esqueletoDaFamilia(p);
  const meia = Math.max(...Object.values(s.rodas).flatMap((r) => r.vertices.map((v) => Math.abs(v[0]))));
  return [
    ...(corpos(s).every((c) => c.fechado) ? [] : ['aberto']),
    ...(finas(s) ? [`${finas(s)} finas`] : []),
    ...(meia < A.meiaLargura ? [] : ['roda para fora']),
    ...(s.numeroDeTriangulos <= teto ? [] : [`${s.numeroDeTriangulos} triângulos`]),
  ];
}
const tetoDe = (estilo, p) => {
  const aberto = p.perfilDaTraseira === 'conversivel';
  if (estilo === 'detalhado') return aberto ? 4500 : 4000;
  if (estilo === 'minimo') return aberto ? 1800 : 900;
  return aberto ? 2700 : 2000;
};

/* os pedidos sorteados em volta do carro com estilo, cada medida a até 7% da dele */
function vizinhos(perfil, estilo, quantos) {
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const base = parametrosDoCarro({ perfil, estilo });
  return Array.from({ length: quantos }, () => ({ perfil, estilo, ...Object.fromEntries(MEDIDAS.map((k) => [k, Math.round((base[k] * (0.93 + 0.14 * rnd())) / 10) * 10])) }));
}

describe('os estilos do carro low poly', () => {
  it.each(ESTILOS)('%s: os 19 perfis fechados, sem face fina, com as rodas dentro e no teto de triângulos', (estilo) => {
    expect(PERFIS).toHaveLength(19);
    const achados = PERFIS.map((perfil) => { const p = parametrosDoCarro({ perfil, estilo }); return [perfil, defeitos(p, tetoDe(estilo, p))]; }).filter(([, d]) => d.length);
    expect(achados).toEqual([]);
  });

  /* os vizinhos do detalhado são medidos em detalhado.test.mjs */
  it('em volta de cada perfil, o pedido que cabe sai fechado, e poucos saem com face fina', () => {
    let feitos = 0;
    let comFina = 0;
    for (const estilo of ESTILOS.filter((e) => e !== 'detalhado')) for (const perfil of PERFIS) for (const pedido of vizinhos(perfil, estilo, 3)) {
      let p;
      try { p = parametrosDoCarro(pedido); } catch (erro) { expect(erro.message, `${perfil} ${estilo}`).toContain(`no estilo '${estilo}'`); continue; }
      const s = solidoDoCarro(p);
      feitos += 1;
      if (finas(s)) comFina += 1;
      expect(corpos(s).every((c) => c.fechado), JSON.stringify(pedido)).toBe(true);
    }
    expect(feitos).toBeGreaterThan(95);
    expect(comFina).toBeLessThanOrEqual(5);
  });

  it('defeito plantado: o brinquedo do desenho, de quina viva, tem face fina, a roda larga sai da lataria e o teto apertado acusa', () => {
    const p = parametrosDoCarro({ perfil: 'base', estilo: 'brinquedo' });
    expect(defeitos({ ...p, comprimento: 2700, largura: 1620, altura: 1620, diametroPneu: 0.52, entreEixos: 0.545, balancoDianteiro: 0.225, alturaDaCintura: 0.6, raioDosCantos: 0 }, 2000).join()).toMatch(/finas/);
    const s = solidoDoCarro(p);
    const roda = s.rodas.dianteiraEsq;
    expect(defeitos(p, 2000, { ...s, rodas: { ...s.rodas, dianteiraEsq: { ...roda, vertices: roda.vertices.map(([x, y, z]) => [x + 40, y, z]) } } })).toEqual(['roda para fora']);
    expect(defeitos(p, 1000)).toEqual([`${s.numeroDeTriangulos} triângulos`]);
    expect(defeitos(p, 2000, { ...s, carroceria: { ...s.carroceria, fechado: false } })).toEqual(['aberto']);
  });

  it('as faixas e as restrições do estilo não valem no carro sem estilo', () => {
    expect(contratoDoEstilo(CONTRATO_LIDO, 'atual')).toBe(CONTRATO_LIDO);
    expect(() => parametrosDoCarro({ perfil: 'base', comprimento: 2700 })).toThrow(/^família 'carro-lowpoly': parametros\.comprimento .*\[2720, 5600\]/);
    expect(parametrosDoCarro({ perfil: 'base', estilo: 'brinquedo', comprimento: 2700 }).comprimento).toBe(2700);
    /* o mesmo carro, valor por valor, que o estilo aceita é recusado sem ele */
    const { estilos, ...suv } = parametrosDoCarro({ perfil: 'suv', estilo: 'brinquedo' });
    expect(() => parametrosDoCarro(suv)).toThrow(/'suv-quatro-porta-de-tras-estreita'/);
    /* com a linha da porta desenhada, a restrição inteira volta a valer no estilo */
    expect(() => parametrosDoCarro({ perfil: 'suv', estilo: 'brinquedo', fresta: 'vinco' })).toThrow(/no estilo 'brinquedo': restricao 'suv-(porta-contra-arco-da-frente|quatro-porta-de-tras-estreita-com-fresta)'/);
  });

  it('a chamada leva o estilo à operação e aos seletores, e sem ele os argumentos são os de antes', () => {
    const com = chamar(CARRO_LOWPOLY, 'carro', { perfil: 'compacto', estilo: 'brinquedo' });
    expect(com.argumentos.estilo).toBe('brinquedo');
    expect(bolsoesDaCarroceria(com.argumentos).length).toBeGreaterThan(0);
    expect(() => bolsoesDaCarroceria({ ...com.argumentos, estilo: undefined })).toThrow(/comprimento/);
    expect(Object.hasOwn(chamar(CARRO_LOWPOLY, 'carro', { perfil: 'compacto' }).argumentos, 'estilo')).toBe(false);
  });

  it('as cores saem como materiais da receita, com a lataria livre', () => {
    expect(materiaisDoEstilo('brinquedo', { lataria: '#2f9e63' })).toMatchObject({ lataria: { tipo: 'liso', cor: '#2f9e63' }, vidro: { tipo: 'liso', cor: '#2b5f78' } });
    expect(materiaisDoEstilo('atual')).toEqual({});
    expect(() => materiaisDoEstilo('minimo', { bancos: '#000000' })).toThrow(/no estilo 'minimo': cores\.bancos/);
  });

  it('a escala da cabine encolhe os bancos na mesma proporção, e os mantém dentro do vão', () => {
    const p = parametrosDoCarro({ perfil: 'conversivel', estilo: 'brinquedo' });
    const M = esqueletoDaFamilia(p).cabineAberta;
    expect(M.escala).toBe(p.escalaDaCabine);
    const altura = (m) => { const ys = Object.values(interiorDaCabine(m).bancos).flat().flatMap((s) => s.vertices.map((v) => v[1])); return Math.max(...ys) - Math.min(...ys); };
    expect(altura(M)).toBeCloseTo(altura(emEscala(M, 1 / M.escala)) * M.escala, 6);
    const pontos = Object.values(interiorDaCabine(M)).flatMap((parte) => Object.values(parte).flat().flatMap((s) => s.vertices));
    expect(Math.max(...pontos.map((v) => Math.abs(v[0])))).toBeLessThanOrEqual(M.x + 1e-6);
  });
});
