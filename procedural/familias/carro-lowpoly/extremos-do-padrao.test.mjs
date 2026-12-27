/* O carro com as escolhas do padrão nas sondas da aprovação (o ponto médio, a varredura, os cinco perfis e a escala deles), com os
   para-choques e os faróis inteiros; `sondas.test.mjs` faz as mesmas com as opções de antes. O retorno do para-choque da frente começava
   a 20 mm da ponta do ombro do arco: no carro de frente curta ele passava do nariz, e o farol saía do avesso ou o sólido era recusado.
 * ---
 * defeito: extremo de faixa que com para-choque, faróis e lanternas não se constrói e não é recusado por restrição, para-choque ou farol
 *   cortado ou aberto, ponta de para-choque a menos de 0,145 do raio do pneu do arco, atrás ou na frente, e carro que já tinha o flanco do farol e mudou de geometria
 * escopo: [procedural/familias/carro-lowpoly/contornos.js, procedural/familias/carro-lowpoly/detalhes.js, procedural/familias/carro-lowpoly/familia.json]
 * camada: lento
 * teto: 60
 * origem: o padrão do gerador de carro, em que a aprovação reprovou nove sondas, 2026-12-22
 * prova: procedural/familias/carro-lowpoly/extremos-do-padrao.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { medicoesDaAprovacao, medirPonto } from '../../../tools/modelar/aprovacao-da-familia.mjs';
import { ErroChamadaDeFamilia } from '../../../src/autoria/chamar-familia.js';
import { TIRA_ANTES_DO_ARCO } from './contornos.js';
import { CARRO_LOWPOLY, CONTRATO_LIDO, carroLowpoly, parametrosDoCarro } from './index.js';

const caixa = (peca, e) => { const xs = peca.vertices.map((v) => v[e]); return [Math.min(...xs), Math.max(...xs)]; };
/* a tira de lataria entre a ponta de cada para-choque e o arco da roda, em fração do raio do pneu, medida na malha no comprimento: do ponto
   mais largo do arco na carroceria à borda de dentro do para-choque no flanco; `sobra` é o quanto a ponta passa da volta da luz, em mm */
function tiras(s) {
  const { A } = s.esqueleto;
  const flanco = ([x]) => Math.abs(x) > 0.9 * A.meiaLargura;
  return Object.fromEntries([['traseiro', -1, A.zT, s.lanternas], ['dianteiro', 1, A.zD, s.farois]].map(([nome, sg, zRoda, luzes]) => {
    const peca = Object.entries(s.paraChoques).find(([k]) => k.toLowerCase().endsWith(nome))[1];
    const ponta = Math.min(...peca.vertices.filter(flanco).map((v) => sg * v[2]));
    const arco = Math.max(...s.carroceria.vertices.filter((v) => flanco(v) && Math.abs(Math.hypot(v[2] - zRoda, v[1] - A.R) - A.raioDoArco) < 1).map((v) => sg * v[2]));
    return [nome, { tira: (ponta - arco) / A.R, sobra: Math.min(...Object.values(luzes).flatMap((q) => q.vertices).map((v) => sg * v[2])) - ponta }];
  }));
}
const semTira = (s) => Object.entries(tiras(s)).filter(([, { tira }]) => tira < TIRA_ANTES_DO_ARCO - 1e-4).map(([nome]) => nome);

/* até que largura vai o farol: a do fim da dobra ou, no canto arredondado, a da curva na altura em que ele acaba nela */
function larguraDaDobra({ x, z, contorno }) {
  const k = contorno ? contorno.findIndex((q, i) => i > 0 && q[1] <= z) : -1;
  if (k < 0) return x;
  const [[xa, za], [xb, zb]] = [contorno[k - 1], contorno[k]];
  return xa + ((xb - xa) * (z - za)) / (zb - za);
}

/* o que falta em cada farol e no para-choque da frente, contra o traçado deles no esqueleto: na largura, na altura e na dobra do canto */
function faltas(s) {
  const { luzes, paraChoques } = s.esqueleto;
  const farol = luzes.frente.pecas.find((q) => q.nome === 'farol');
  const achados = [];
  const conferir = (nome, medida, esperada) => { if (medida.some((v, k) => Math.abs(v - esperada[k]) > 0.1)) achados.push(`${nome}: ${medida.map((v) => v.toFixed(1))}, e não ${esperada.map((v) => v.toFixed(1))}`); };
  for (const [nome, sx] of [['farolEsq', 1], ['farolDir', -1]]) {
    /* no carro detalhado, quem vai até o fim da dobra é a moldura, com a lente recuada dentro dela */
    const peca = s.molduras?.[`molduraF${nome.slice(1)}`] ?? s.farois[nome];
    if (!peca?.fechado) { achados.push(`${nome} aberto ou ausente`); continue; }
    conferir(`${nome} largura`, caixa(peca, 0), [sx * farol.x[0], sx * larguraDaDobra(farol.dobra)].sort((a, b) => a - b));
    conferir(`${nome} altura`, caixa(peca, 1), farol.y);
    conferir(`${nome} dobra`, caixa(peca, 2), [farol.dobra.z, luzes.frente.zFace]);
  }
  for (const [nome, pc] of Object.entries(paraChoques)) {
    const peca = Object.entries(s.paraChoques).find(([k]) => k.toLowerCase().endsWith(nome))?.[1];
    if (!peca?.fechado) { achados.push(`para-choque ${nome} aberto ou ausente`); continue; }
    conferir(`para-choque ${nome} comprimento`, caixa(peca, 2), [pc.zDe, pc.zAte].sort((a, b) => a - b));
    conferir(`para-choque ${nome} altura`, caixa(peca, 1), [pc.yDe, pc.yAte]);
  }
  for (const nome of semTira(s)) achados.push(`para-choque ${nome} perto demais do arco`);
  if (luzes.frente.zFace - farol.dobra.z < 10) achados.push('o farol não tem dobra no canto');
  return achados;
}

describe('os extremos das faixas com o padrão', () => {
  it('cada sonda da aprovação se constrói com para-choques e faróis inteiros, ou é recusada por restrição', () => {
    const vistas = new Set();
    const achados = [];
    let construidas = 0;
    for (const { parametros, rotulo } of medicoesDaAprovacao(CONTRATO_LIDO)) {
      const chave = JSON.stringify(Object.entries(parametros).sort());
      if (vistas.has(chave) || parametros.farois === 'nenhum' || parametros.paraChoque === 'na-lataria') continue;
      vistas.add(chave);
      let s;
      try { s = carroLowpoly(parametros); } catch (e) { expect(e, rotulo).toBeInstanceOf(ErroChamadaDeFamilia); continue; }
      construidas += 1;
      if (!s.carroceria.fechado) achados.push(`${rotulo}: carroceria aberta`);
      for (const falta of faltas(s)) achados.push(`${rotulo}: ${falta}`);
    }
    expect(achados).toEqual([]);
    expect(construidas).toBeGreaterThan(200);
    /* defeito plantado: o farol só com a parede do canto, de 10 mm, que o farol do avesso deixava, e o para-choque pela metade */
    const s = carroLowpoly();
    const parede = { ...s.farois.farolEsq, vertices: s.farois.farolEsq.vertices.map(([x, y, z]) => [Math.max(x, s.esqueleto.A.meiaLargura - 10), y, z]) };
    expect(faltas({ ...s, farois: { ...s.farois, farolEsq: parede } })).toHaveLength(1);
    const meio = (peca) => ({ ...peca, vertices: peca.vertices.map(([x, y, z]) => [x, y, z / 2]) });
    expect(faltas({ ...s, paraChoques: Object.fromEntries(Object.entries(s.paraChoques).map(([n, p]) => [n, meio(p)])) }).filter((falta) => falta.includes('comprimento'))).toHaveLength(2);
  });

  it('a ponta do para-choque guarda a tira de lataria até o arco nos perfis e no hatch de 3.600 mm, sem ficar menor que a volta da luz', () => {
    const prova = { perfil: 'hatch', comprimento: 3600, largura: 1620, altura: 1450 };
    for (const pedido of [...Object.keys(CONTRATO_LIDO.perfis).map((perfil) => ({ perfil })), prova]) {
      const s = carroLowpoly(pedido);
      expect(semTira(s), JSON.stringify(pedido)).toEqual([]);
      for (const { sobra } of Object.values(tiras(s))) expect(sobra, JSON.stringify(pedido)).toBeGreaterThan(0);
    }
    /* defeito plantado: a ponta de trás como era, a 20 mm do arco */
    const s = carroLowpoly(prova);
    const { A, paraChoques } = s.esqueleto;
    const comoEra = (peca) => ({ ...peca, vertices: peca.vertices.map(([x, y, z]) => [x, y, Math.abs(z - paraChoques.traseiro.zDe) < 0.1 ? A.zT - A.raioDoArco - 20 : z]) });
    expect(semTira({ ...s, paraChoques: Object.fromEntries(Object.entries(s.paraChoques).map(([n, q]) => [n, comoEra(q)])) })).toEqual(['traseiro']);
  });

  it('a receita das chamadas que reprovavam sai sem órfão e com toda face numa parte', () => {
    for (const pedido of [{ altura: 2100, baseDoParaBrisa: 0.2 }, { balancoDianteiro: 0.12 }, { comprimento: 2720, baseDoParaBrisa: 0.18 }, { perfil: 'alto', alturaDoOmbro: 1 }, { perfil: 'alto', balancoDianteiro: 0.12 }, { perfil: 'compacto', alturaDoOmbro: 1 }]) {
      expect(medirPonto(CARRO_LOWPOLY, parametrosDoCarro(pedido), 'extremo', { montagem: 'nenhuma' }), JSON.stringify(pedido)).toMatchObject({ estado: 'ok', problemas: [] });
    }
  });

  it('o carro que já tinha 60 mm de flanco do retorno ao nariz fica com a geometria de antes da correção', () => {
    /* o hash de cada um gravado antes da correção, com o flanco de 63,8, 77,0, 90,3 e 101,0 mm, e regravado em 2026-12-23, quando o canto
       reto junto às luzes encurtou o chanfro da planta: mudaram só vértices do canto, a até 82 mm da ponta e 25 mm do flanco; e em 2026-12-24, sobre o
       código de 4392ee635, com o aro `liso`, porque a roda do padrão mudou. O último foi regravado em 2026-12-26: tinha 4 faces finas, e o
       acerto delas move a lataria no máximo 1,77 mm, na parede do recorte do vidro traseiro */
    for (const [pedido, hash] of [
      [{ afunilamentoDaEstufa: 166.428, altura: 1152.746, afunilamentoDaTraseira: 0.085, picoDoTeto: 13.851, balancoDianteiro: 0.1201, diametroPneu: 0.46, folgaDoArco: 0.175 }, '33088fc63ada4139b014d7ca5c53761d89537017a7dd73b67ef4744bb41e0996'],
      [{ molduraDaJanela: 31.16, alturaDaCauda: 0.976, alturaDaCintura: 0.553, balancoDianteiro: 0.1344, diametroPneu: 0.45, folgaDoArco: 0.177 }, '3089abf18a93de7438cf8bd2716bf70fb4bba7f93b7fe5176ad830970b607a1a'],
      [{ perfil: 'baixo', diametroPneu: 0.497, folgaDoArco: 0.22, faceCentralDoTeto: 0.762, salienciaDoOmbro: 44.61, alturaDaCauda: 0.946, fimDaEstufa: -0.168, balancoDianteiro: 0.1214 }, 'b5c6d41726c59838ae700f83cbe87b4e1e16b9a01fe75b6aab63ebaf9ef10821'],
      [{ altura: 1450, balancoDianteiro: 0.131, comprimento: 4811.215, comprimentoDoTeto: 0.32, diametroPneu: 0.49, entreEixos: 0.66, largura: 2042.016, baseDoParaBrisa: 0.18, folgaDoArco: 0.098 }, '11240581fe1302e49bfbd81e79ead0ba28358e478999f19d2001137f155f972c'],
    ]) expect(medirPonto(CARRO_LOWPOLY, parametrosDoCarro({ ...pedido, aro: 'liso' }), 'antes', { montagem: 'nenhuma' }).hash, JSON.stringify(pedido)).toBe(`sha256:${hash}`);
  });

  it('onde os 60 mm do nariz e a tira antes do arco não cabem juntos, a do arco vence, e sem lugar para o farol a chamada é recusada', () => {
    const s = carroLowpoly({ comprimento: 2720, baseDoParaBrisa: 0.18 });
    const { A, paraChoques, luzes } = s.esqueleto;
    expect(paraChoques.dianteiro.zDe).toBeCloseTo(A.zD + A.raioDoArco + TIRA_ANTES_DO_ARCO * A.R, 6);
    expect(luzes.frente.zFace - paraChoques.dianteiro.zDe).toBeLessThan(60);
    const semLugar = { altura: 2100, baseDoParaBrisa: 0.25, comprimentoDoTeto: 0.25, diametroPneu: 0.47, folgaDoArco: 0.25 };
    let erro;
    try { carroLowpoly(semLugar); } catch (e) { erro = e; }
    expect(erro).toBeInstanceOf(ErroChamadaDeFamilia);
    expect(erro.restricao).toBe('farol-cabe-na-frente');
    /* sem os faróis, o mesmo carro se constrói, com a tira antes do arco; com o pneu maior, nem a ponta do para-choque cabe */
    expect(medirPonto(CARRO_LOWPOLY, parametrosDoCarro({ ...semLugar, farois: 'nenhum' }), 'sem faróis', { montagem: 'nenhuma' })).toMatchObject({ estado: 'ok', problemas: [] });
    expect(() => parametrosDoCarro({ ...semLugar, diametroPneu: 0.49, farois: 'nenhum' })).toThrow(/para-choque-dobra-o-canto/);
  });
});
