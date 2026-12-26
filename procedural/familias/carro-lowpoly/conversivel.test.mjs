/* O conversível (`perfilDaTraseira: 'conversivel'`) nos três perfis que a pessoa aprovou por desenho, o de quatro lugares, o roadster e o
   compacto: a malha fechada e cada posição por fora contra o desenho, e a cabine aberta conferida corpo a corpo pela Manifold, com o que se
   apoia, o que se atravessa, o volante, a moldura do para-brisa e os bancos dentro do vão, em vários tamanhos e nos extremos de faixa.
 * ---
 * defeito: conversível acima de 2.700 triângulos; parte do interior, barra ou capota no ar ou atravessando a lataria, o vidro ou outra parte; volante do lado do passageiro, sem os
 *   vãos entre os raios, ou perto do encosto ou do assento; coluna do para-brisa que afina ou alarga; banco para fora do vão; assento na altura
 *   errada; parte da cabine sem face na receita ou com o raio na parte vizinha; posição fora do desenho, malha aberta, face fina ou canto
 *   oblíquo; extremo de faixa que quebra o conversível sem recusa, e conta de restrição que se afasta da geometria
 * escopo: [procedural/familias/carro-lowpoly/cabine-aberta.js, procedural/familias/carro-lowpoly/interior.js, procedural/familias/carro-lowpoly/medir-cabine.js, procedural/familias/carro-lowpoly/contornos.js, procedural/familias/carro-lowpoly/solido.js, procedural/familias/carro-lowpoly/familia.json]
 * camada: lento
 * teto: 60
 * origem: fatia 2 do plano do conversível no gerador de carro, a forma conversivel, 2026-12-25
 * prova: procedural/familias/carro-lowpoly/conversivel.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { ErroChamadaDeFamilia } from '../../../src/autoria/chamar-familia.js';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { avaliarRestricao, escolhasDaFamilia } from '../../../src/autoria/familia.js';
import { MATERIAIS, gerarPassos } from '../../pecas/carro-lowpoly-base/receita.js';
import { criarRegistroDeFamilias } from '../index.js';
import { esqueletoDaFamilia } from './contornos.js';
import { CONTRATO_LIDO, carroLowpoly, parametrosDoCarro } from './index.js';
import { PARTES_DA_CABINE } from './interior.js';
import { alturaDoAssento, atravessados, colunaDoParaBrisa, corposDe, foraDoVao, medirVolante, mover, posicoesDaCabine, soltos, triangulosDaCabine } from './medir-cabine.js';
import { finas, obliquas, semAcerto } from './medir-picape.js';
import { solidoDoCarro } from './solido.js';

const TETO_DO_CONVERSIVEL = 2700;
const escolhas = escolhasDaFamilia(CONTRATO_LIDO);
/* A tabela de TENTATIVAS.md (docs/modelar/banco-de-provas/conversivel-lowpoly-2026-12-25), em mm atrás da ponta da lataria; as alturas, do chão.
   Os encostos ficam fora: a pessoa aprovou a forma por fora, e o interior sai das medidas de gente. */
const PERFIS = {
  conversivel: { medida: [1740, 1370, 4508], partes: 6, desenho: { rodaDaFrente: 790, rodaDeTras: 3390, peDoParaBrisa: 1290, altoDoParaBrisa: 1790, fimDaPorta: 2520, fimDoVao: 3330, comecoDaCapota: 3230, fimDaCapota: 3640, yCintura: 920, ySoleira: 220, yNariz: 800, yAlto: 1370 } },
  roadster: { medida: [1660, 1230, 3935], partes: 6, desenho: { rodaDaFrente: 750, rodaDeTras: 3080, peDoParaBrisa: 1290, altoDoParaBrisa: 1720, fimDaPorta: 2330, fimDoVao: 2560, barra: 2400, yCintura: 850, ySoleira: 200, yNariz: 720, yAlto: 1230 } },
  'conversivel-compacto': { medida: [1650, 1400, 3981], partes: 7, desenho: { rodaDaFrente: 730, rodaDeTras: 3150, peDoParaBrisa: 1090, altoDoParaBrisa: 1560, fimDaPorta: 2230, fimDoVao: 3080, comecoDaCapota: 2990, fimDaCapota: 3380, barra: 2230, yCintura: 930, ySoleira: 220, yNariz: 810, yAlto: 1400 } },
};
const recusa = (pedido) => { try { parametrosDoCarro(pedido); } catch (e) { return e; } return null; };
const pecasDe = (s) => [s.carroceria, ...['vidros', 'rodas', 'paraChoques', 'farois', 'grade', 'lanternas', 'frestas', ...PARTES_DA_CABINE].flatMap((k) => Object.values(s[k] ?? {}))];
const foraDoDesenho = (s, desenho) => { const p = posicoesDaCabine(s); return Object.keys(desenho).filter((nome) => !(Math.abs(p[nome] - desenho[nome]) <= 12)); };
/* o que está errado na cabine, por nome; vazio na que serve. O volante a 300 mm ou mais do encosto e a 90 do assento, e o assento a 260 do piso */
function defeitosDaCabine(corpos, bancos, M) {
  const v = medirVolante(corpos);
  const [embaixo, emCima] = colunaDoParaBrisa(corpos, M);
  return [
    ...atravessados(corpos).map(({ par }) => `atravessa ${par}`),
    ...soltos(corpos).map((nome) => `solto ${nome}`),
    ...foraDoVao(bancos, M).map((nome) => `fora do vão ${nome}`),
    ...(v.x > 0 ? [] : ['volante do lado do passageiro']),
    ...(v.vaos === 3 && v.diametro >= 360 && v.diametro <= 380 ? [] : ['aro do volante']),
    ...(v.folgaAoEncosto >= 300 ? [] : ['volante perto do encosto']),
    ...(v.folgaAoAssento >= 90 ? [] : ['volante perto do assento']),
    ...(Math.abs(embaixo - 82.5) < 1 && Math.abs(emCima - 77.5) < 1 ? [] : ['coluna do para-brisa']),
    ...(Math.abs(alturaDoAssento(corpos.bancoEsq, M) - 260) < 1 ? [] : ['altura do assento']),
  ];
}
const daCabine = (s) => defeitosDaCabine(corposDe(s), s.bancos, s.esqueleto.cabineAberta);

for (const [perfil, { medida, partes, desenho }] of Object.entries(PERFIS)) describe(`o ${perfil} da família carro-lowpoly`, () => {
  const carro = (parametros = {}) => carroLowpoly({ perfil, ...parametros });

  it('fecha com cada peça, na medida, sem canto oblíquo nem face fina, e cada posição por fora fica a até 12 mm do desenho', () => {
    const s = carro();
    expect(PARTES_DA_CABINE.filter((parte) => s[parte])).toHaveLength(partes);
    expect(Object.keys(s.vidros)).toEqual(['paraBrisa']);
    expect(pecasDe(s).every((c) => c.fechado)).toBe(true);
    const todos = pecasDe(s).flatMap((c) => c.vertices);
    expect([0, 1, 2].map((e) => Math.round(Math.max(...todos.map((v) => v[e])) - Math.min(...todos.map((v) => v[e]))))).toEqual(medida);
    expect([obliquas(s), finas(s)]).toEqual([0, 0]);
    expect(finas(carro({ fresta: 'linha' }))).toBe(0);
    expect(foraDoDesenho(s, desenho), JSON.stringify(posicoesDaCabine(s))).toEqual([]);
    /* o carro por fora, sem o interior, a barra e a capota, cabe nos 2.000 dos irmãos; o total, em 2.700: "sim, aceito os três conversíveis e o
       limite de 2.700" (por: brigsd, 2026-12-26) */
    const { carro: porFora, cabine } = triangulosDaCabine(s);
    expect(porFora).toBeLessThanOrEqual(2000);
    expect(porFora + cabine).toBe(s.numeroDeTriangulos);
    expect(s.numeroDeTriangulos).toBeLessThanOrEqual(TETO_DO_CONVERSIVEL);
    expect(carro({ ladosDoPneu: 24 }).numeroDeTriangulos).toBeGreaterThan(TETO_DO_CONVERSIVEL);
    /* defeitos plantados: o canto cortado, o carro de base sem o acerto e o para-brisa levado para trás */
    expect(obliquas(carro({ cantos: 'chanfro-ate-o-ombro' }))).toBeGreaterThan(0);
    expect(finas(semAcerto())).toBeGreaterThan(0);
    expect(foraDoDesenho(carro({ baseDoParaBrisa: s.esqueleto.p.baseDoParaBrisa + 0.01 }), desenho)).toContain('peDoParaBrisa');
  });

  it('na cabine nada fica no ar nem se atravessa, o volante e os bancos ficam no lugar e a coluna é paralela, em qualquer tamanho', () => {
    const c = CONTRATO_LIDO.perfis[perfil].parametros;
    let construidos = 0;
    for (const pedido of [{}, { fresta: 'linha' }, { comprimento: c.comprimento * 1.06 }, { comprimento: c.comprimento * 0.98 }, { altura: c.altura * 1.05 }, { largura: 1600 }, { largura: 1950 }, { diametroPneu: c.diametroPneu * 1.04 }, { inclinacaoDoParaBrisa: 40 }, { alturaDaSoleira: 0.75 }]) {
      if (recusa({ perfil, ...pedido })) continue;
      construidos += 1;
      expect(daCabine(carro(pedido)), JSON.stringify(pedido)).toEqual([]);
    }
    expect(construidos).toBeGreaterThan(6);
  });

  it('cada conferência da cabine acusa o defeito plantado dela', () => {
    const s = carro();
    const corpos = corposDe(s);
    const M = s.esqueleto.cabineAberta;
    const com = (muda, bancos = s.bancos) => defeitosDaCabine({ ...corpos, ...muda }, bancos, M);
    /* levado para o motorista, o volante sai do painel */
    expect(com({ volante: mover(corpos.volante, [0, 0, -200]) })).toEqual(expect.arrayContaining(['solto volante', 'volante perto do encosto']));
    expect(com({ volante: mover(corpos.volante, [0, -110, 0]) })).toContain('volante perto do assento');
    expect(com({ volante: mover(corpos.volante, [-2 * corpos.volante.vertices[0][0], 0, 0]) })).toContain('volante do lado do passageiro');
    expect(com({ volante: { ...corpos.painel } })).toEqual(expect.arrayContaining(['aro do volante', 'atravessa painel+volante']));
    expect(com({ marcha: mover(corpos.marcha, [0, 30, 0]) })).toContain('solto marcha');
    expect(com({ marcha: mover(corpos.marcha, [0, -40, 0]) })).toContain('atravessa marcha+painel');
    expect(com({ freioDeMao: mover(corpos.freioDeMao, [0, 40, 0]) })).toContain('solto freioDeMao');
    expect(com({ mostradorEsq: mover(corpos.mostradorEsq, [0, 0, -30]) })).toContain('solto mostradorEsq');
    expect(com({ forroEsq: mover(corpos.forroEsq, [-20, 0, 0]) })).toContain('solto forroEsq');
    const alto = mover(corpos.bancoEsq, [0, 25, 0]);
    expect(com({ bancoEsq: alto })).toEqual(expect.arrayContaining(['solto bancoEsq', 'altura do assento']));
    const deLado = mover(corpos.bancoEsq, [200, 0, 0]);
    expect(com({ bancoEsq: deLado }, { ...s.bancos, bancoEsq: deLado })).toEqual(expect.arrayContaining(['fora do vão bancoEsq', 'atravessa bancoEsq+carroceria']));
    /* a capota encosta também nos lados do vão, e só sai do apoio acima da borda dele */
    for (const [nome, acima] of [['barra', 40], ['capota', 300]].filter(([n]) => corpos[n])) {
      expect(com({ [nome]: mover(corpos[nome], [0, acima, 0]) }), nome).toContain(`solto ${nome}`);
      expect(com({ [nome]: mover(corpos[nome], [0, -120, 0]) }), nome).toContain(`atravessa ${nome}+carroceria`);
    }
    expect(com({ paraBrisa: mover(corpos.paraBrisa, [0, 60, 0]) })).toContain('solto paraBrisa');
    /* a face de trás da coluna que não acompanha a da frente: o alto dela 40 mm mais grosso */
    const torta = { ...corpos.carroceria, vertices: corpos.carroceria.vertices.map(([x, y, z]) => [x, y, y > M.alto - 1 && z < M.zPB - (M.alto - M.yPB) * M.tanPB - 60 ? z - 40 : z]) };
    expect(com({ carroceria: torta })).toContain('coluna do para-brisa');
  });

  it('na receita, cada face tem parte, cada raio acha o corpo da parte dele e o piso não leva a cor da lataria', () => {
    const { neutro } = executarReceita({ PASSOS: gerarPassos({ perfil }), MATERIAIS }, criarRegistroDeFamilias());
    expect(neutro.orfaos ?? []).toEqual([]);
    const faces = [...neutro.F.values()];
    const s = carro();
    const daParte = (parte) => faces.filter((f) => f.parte === parte);
    for (const parte of PARTES_DA_CABINE) expect(daParte(parte), parte).toHaveLength(Object.values(s[parte] ?? {}).reduce((n, c) => n + c.numeroDeTriangulos, 0));
    expect(faces.every((f) => f.parte)).toBe(true);
    const M = s.esqueleto.cabineAberta;
    const noPiso = daParte('carroceria').filter((f) => f.vs.every((v) => { const [x, y, z] = neutro.V.get(v).map((q) => q * 1000); return Math.abs(y - M.piso) < 0.5 && Math.abs(x) <= M.x + 1 && z <= M.zFrente + 1; }));
    expect(noPiso.length).toBeGreaterThan(0);
    const daLataria = daParte('carroceria').find((f) => f.vs.every((v) => neutro.V.get(v)[2] * 1000 > M.zPB + 100 && neutro.V.get(v)[1] * 1000 > M.borda - 200)).material;
    for (const f of noPiso) expect(f.material).not.toBe(daLataria);
  });

  it('cada extremo de faixa a partir do perfil fecha, com a cabine inteira, ou é recusado por restrição', () => {
    let construidos = 0;
    for (const [nome, p] of Object.entries(CONTRATO_LIDO.parametros)) for (const valor of p.tipo === 'escolha' ? p.opcoes : [p.minimo, p.maximo]) {
      if (nome === 'perfilDaTraseira') continue;
      const rotulo = `${nome}=${valor}`;
      const erro = recusa({ perfil, [nome]: valor });
      if (erro) { expect(erro, rotulo).toBeInstanceOf(ErroChamadaDeFamilia); expect(erro.restricao, rotulo).toBeTruthy(); continue; }
      const s = carro({ [nome]: valor });
      construidos += 1;
      expect(pecasDe(s).every((c) => c.fechado), rotulo).toBe(true);
      expect(daCabine(s), rotulo).toEqual([]);
    }
    expect(construidos).toBeGreaterThan(60);
  });
});

it('a conta de cada recusa do conversível é a distância do esqueleto, e o valor dito constrói o carro', () => {
  const na = (conta) => (E) => conta(E.cabineAberta, E.A);
  const capota = na((M) => M.zPB - M.zFim - 120 - M.paredeDeTras(M.borda + M.capota.altura));
  const tampa = na((M) => M.tampa.z - M.tampa.zCauda - 150);
  const pernas = na((M) => M.paredeDeTras(M.assento) - 1497 - 120);
  const barra = na((M) => M.zPB - M.barra.z + (45 * (M.cabeca - M.borda + 12)) / (M.alto - 48 - M.borda) - 970 - M.k * (M.cabeca - M.assento) - 10);
  for (const [id, folga, nome, pedido] of [
    ['conversivel-estreito', na((M) => M.x - 670), 'largura', { perfil: 'conversivel', largura: 1350 }],
    ['conversivel-raso', na((M, A) => M.borda - A.ySoleira - 620), 'alturaDaSoleira', { perfil: 'roadster', alturaDaSoleira: 0.87 }],
    ['conversivel-para-brisa-sobre-o-banco', na((M) => 675 - (M.alto - M.yPB) * M.tanPB), 'altura', { perfil: 'conversivel', altura: 1957 }],
    ['conversivel-vao-contra-arco-da-frente', na((M, A) => A.zD - A.raioDoArco - M.zFrente - 35), 'diametroPneu', { perfil: 'conversivel-compacto', diametroPneu: 0.53 }],
    ['conversivel-arco-acima-da-prateleira', na((M, A) => M.borda - A.R - A.raioDoArco - 95), 'alturaDaCintura', { perfil: 'roadster', alturaDaCintura: 0.51 }],
    ['conversivel-quatro-pernas', pernas, 'entreEixos', { perfil: 'conversivel', altura: 1823 }],
    ['conversivel-quatro-com-barra-pernas', pernas, 'comprimento', { perfil: 'conversivel-compacto', diametroPneu: 0.54 }],
    ['conversivel-quatro-capota-contra-o-banco', capota, 'diametroPneu', { perfil: 'conversivel', diametroPneu: 0.39 }],
    ['conversivel-quatro-com-barra-capota-contra-o-banco', capota, 'diametroPneu', { perfil: 'conversivel-compacto', folgaDoArco: 0.12 }],
    ['conversivel-quatro-tampa-curta', tampa, 'balancoDianteiro', { perfil: 'conversivel', entreEixos: 0.65, balancoDianteiro: 0.25, folgaDoArco: 0.12 }],
    ['conversivel-quatro-com-barra-tampa-curta', tampa, 'balancoDianteiro', { perfil: 'conversivel-compacto', entreEixos: 0.65, balancoDianteiro: 0.24 }],
    ['conversivel-dois-barra-contra-o-banco', barra, 'baseDoParaBrisa', { perfil: 'roadster', baseDoParaBrisa: 0.27 }],
    ['conversivel-quatro-com-barra-barra-contra-o-banco', barra, 'baseDoParaBrisa', { perfil: 'conversivel-compacto', baseDoParaBrisa: 0.33 }],
  ]) {
    const rotulo = `${id} ${JSON.stringify(pedido)}`;
    const erro = recusa(pedido);
    expect(erro?.restricao, rotulo).toBe(id);
    expect(erro.message, rotulo).toContain(`${nome} ${erro.servem[nome]} (veio `);
    const { perfil, ...resto } = pedido;
    const pedidos = { ...parametrosDoCarro({ perfil }), ...resto };
    const servido = { ...pedidos, [nome]: erro.servem[nome] };
    const restricao = CONTRATO_LIDO.restricoes.find((x) => x.id === id);
    /* o ponto em que a conta da restrição vira, por bisseção, é o limite no esqueleto */
    let [fora, dentro] = [pedidos[nome], erro.servem[nome]];
    for (let i = 0; i < 40; i += 1) {
      const meio = (fora + dentro) / 2;
      if (avaliarRestricao(restricao, { ...servido, [nome]: meio }, { escolhas }).satisfeita) dentro = meio; else fora = meio;
    }
    expect(Math.abs(folga(esqueletoDaFamilia({ ...servido, [nome]: dentro }))), rotulo).toBeLessThan(0.1);
    expect(solidoDoCarro(servido).carroceria.fechado, rotulo).toBe(true);
  }
});
