/* O carro detalhado (`detalhe: 'detalhado'`, detalhado.js) nos 19 perfis: a lataria fechada e sem face fina, a peça
   encostada onde diz, nada enterrado, os dois lados iguais e as linhas do capô e da tampa alinhadas às vizinhas. A conferência
   (`conferencia-do-detalhado.js`) acusa um defeito plantado de cada tipo, e o carro sem o detalhe não ganha peça nenhuma.
 * ---
 * defeito: escapamento sem ligação com o fundo, entrada de ar sem quadro, borda do vidro à vista, peça do carro detalhado solta no ar, enterrada, diferente do outro lado ou com a cava em cima de outra, linha do capô ou da tampa
 *   fora do alinhamento, lataria aberta ou com face fina, carro fechado acima de 4.000 triângulos ou conversível acima de 4.500, dois carros que não cabem na mesma receita, ou detalhe aceito num estilo ou numa opção que ainda não o tem
 * escopo: [procedural/familias/carro-lowpoly/detalhado.js, procedural/familias/carro-lowpoly/detalhado-linhas.js, procedural/familias/carro-lowpoly/detalhado-luzes.js, procedural/familias/carro-lowpoly/detalhado-pecas.js, procedural/familias/carro-lowpoly/detalhado-solidos.js, procedural/familias/carro-lowpoly/roda-com-raios.js, procedural/familias/carro-lowpoly/conferencia-do-detalhado.js, procedural/familias/carro-lowpoly/solido.js, procedural/familias/carro-lowpoly/extensao.js, procedural/familias/carro-lowpoly/composicoes.js, procedural/familias/carro-lowpoly/derivar.js, procedural/familias/carro-lowpoly/index.js, procedural/familias/carro-lowpoly/familia.json]
 * camada: lento
 * teto: 60
 * origem: no desenho do sedã detalhado, 4 faces finas na lataria, e na primeira van do gerador a linha do capô andava 8 mm da borda e a imagem não o mostrava; nos outros 15 perfis, a maçaneta do hatch encostava na linha da porta e o escapamento do compacto entrava na lataria, 2026-12-27
 * prova: procedural/familias/carro-lowpoly/detalhado.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { conferirCarroDetalhado, corposDoCarro } from './conferencia-do-detalhado.js';
import { espelhado, tubo } from './detalhado-solidos.js';
import { MATERIAL_DO_DETALHADO, PARTES_DO_DETALHADO } from './detalhado.js';
import { CARRO_LOWPOLY, CONTRATO_LIDO, arosDasRodas, carroLowpoly, fundosEscuros, parametrosDoCarro } from './index.js';
import { facesFinas, porDelaunay, repartirAresta } from './solido.js';
import { chamar } from '../../../src/autoria/chamar-familia.js';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { expandirChamadasDeComposicao } from '../../nucleo/entrada.js';
import { criarRegistroDeFamilias } from '../index.js';
import { medirPonto } from '../../../tools/modelar/aprovacao-da-familia.mjs';

const PERFIS = Object.keys(CONTRATO_LIDO.perfis);
const MEDIDAS = ['comprimento', 'largura', 'altura'];
/* os tetos que a pessoa aceitou em 2026-12-27 */
const teto = (perfil) => (CONTRATO_LIDO.perfis[perfil].parametros.perfilDaTraseira === 'conversivel' ? 4500 : 4000);
const carros = Object.fromEntries(PERFIS.map((perfil) => [perfil, carroLowpoly({ perfil, detalhe: 'detalhado' })]));
const tipos = (s) => [...new Set(conferirCarroDetalhado(s).defeitos.map(({ tipo }) => tipo))].sort();

/* o carro com os vértices de uma peça movidos por `mover` */
const comPeca = (s, parte, nome, mover) => ({ ...s, [parte]: { ...s[parte], [nome]: { ...s[parte][nome], vertices: s[parte][nome].vertices.map(mover) } } });
/* o carro com os vértices das faces da lataria de nome `serve` movidos por `mover` */
function comLinha(s, serve, mover) {
  const c = s.carroceria;
  const dela = new Set(c.triangulos.flatMap((t, i) => (c.faces[c.faceDoTriangulo[i]].nomes.some((n) => serve.test(n)) ? t : [])));
  return { ...s, carroceria: { ...c, vertices: c.vertices.map((v, k) => (dela.has(k) ? mover(v) : v)) } };
}

describe('o carro detalhado', () => {
  it.each(PERFIS)('%s: fechado, no teto de triângulos, sem face fina em peça nenhuma e sem defeito da conferência', (perfil) => {
    const s = carros[perfil];
    expect(Object.entries(corposDoCarro(s)).filter(([, c]) => c.fechado === false).map(([nome]) => nome)).toEqual([]);
    expect(Object.entries(corposDoCarro(s)).filter(([, c]) => facesFinas(c)).map(([nome]) => nome)).toEqual([]);
    expect(s.numeroDeTriangulos).toBeLessThanOrEqual(teto(perfil));
    const { defeitos, apoios } = conferirCarroDetalhado(s);
    expect(defeitos).toEqual([]);
    expect(apoios.length).toBeGreaterThanOrEqual(34);
  });

  it('tem as mesmas medidas do simples', () => {
    expect(PERFIS).toHaveLength(19);
    for (const perfil of PERFIS) {
      const tamanho = (s) => [0, 1, 2].map((e) => Math.max(...s.carroceria.vertices.map((v) => v[e])) - Math.min(...s.carroceria.vertices.map((v) => v[e])));
      const simples = tamanho(carroLowpoly({ perfil }));
      tamanho(carros[perfil]).forEach((v, e) => expect(Math.abs(v - simples[e])).toBeLessThan(0.7));
    }
  });

  it('a regra de cada perfil: a picape não ganha outra linha de tampa, e o carro de duas portas tem uma maçaneta por lado', () => {
    const tampas = Object.groupBy(PERFIS, (p) => carros[p].detalhado.linhas.tampa?.de ?? 'daCacamba');
    expect(Object.fromEntries(Object.entries(tampas).map(([de, nomes]) => [de, [...nomes].sort()]))).toEqual({
      portaMalas: ['alto', 'baixo', 'base', 'compacto', 'grande'],
      daCacamba: ['picape', 'picape-dupla', 'picape-estendida'],
      vidro: ['hatch', 'minivan', 'perua', 'suv', 'suv-curto', 'suv-longo', 'van', 'van-furgao'],
      alto: ['conversivel', 'conversivel-compacto', 'roadster'],
    });
    const duasPortas = PERFIS.filter((p) => Object.keys(carros[p].macanetas).length === 2).sort();
    expect(duasPortas).toEqual(['conversivel', 'conversivel-compacto', 'perua', 'picape', 'picape-estendida', 'roadster', 'suv-curto']);
    expect(PERFIS.filter((p) => !duasPortas.includes(p)).every((p) => Object.keys(carros[p].macanetas).length === 4)).toBe(true);
  });

  it('a conferência acusa um defeito plantado de cada tipo', () => {
    const { base, van } = carros;
    const anda = (dx, dy, dz) => ([x, y, z]) => [x + dx, y + dy, z + dz];
    expect(tipos(comPeca(comPeca(base, 'retrovisores', 'retrovisorEsq', anda(3, 4, 0)), 'espelhos', 'espelhoEsq', anda(3, 4, 0)))).toEqual(['solta', 'torta']);
    expect(tipos(comPeca(base, 'placas', 'placaDeTras', anda(0, 0, -2)))).toEqual(['solta']);
    expect(tipos(comPeca(base, 'placas', 'placaDeTras', anda(0, 0, 5)))).toEqual(['enterrada']);
    expect(tipos(comPeca(base, 'macanetas', 'macanetaTraseiraDir', ([x, y, z]) => [x, y + 0.2 * (z < -900 ? 10 : 0), z]))).toEqual(['torta']);
    /* a linha do capô a 6 mm do lugar no pé do para-brisa, dos dois lados, e a da tampa 3 mm para fora no pé dela */
    expect(tipos(comLinha(base, /recorte:linhaDoCapo\./, ([x, y, z]) => (z < 1000 ? [x - 6 * Math.sign(x), y, z] : [x, y, z])))).toContain('fora de linha');
    expect(tipos(comLinha(base, /recorte:linhaDaTampaQueDesce/, ([x, y, z]) => (y < 700 ? [x + 3 * Math.sign(x), y, z] : [x, y, z])))).toContain('fora de linha');
    expect(tipos(comLinha(van, /recorte:linhaDaTampaDeTras/, ([x, y, z]) => (y < 1000 && Math.abs(x) > 800 ? [x + 3 * Math.sign(x), y, z] : [x, y, z])))).toContain('fora de linha');
    /* a cava da maçaneta com um pedaço em cima da linha da porta */
    const c = base.carroceria;
    const faces = c.faces.map((f) => (f.nomes.some((n) => /^recorte:cavaDaMacanetaDianteira.*\.inicio$/.test(n)) ? { ...f, nomes: ['recorte:sulcoDaPorta'] } : f));
    expect(faces.filter((f, i) => f !== c.faces[i]).length).toBeGreaterThan(0);
    expect(tipos({ ...base, carroceria: { ...c, faces } })).toEqual(['cruzada']);
  });

  it('a conferência acusa o escapamento sem ligação com o fundo, a entrada de ar sem quadro e a borda do vidro à vista', () => {
    const { base, suv } = carros;
    const anda = (dx, dy, dz) => ([x, y, z]) => [x + dx, y + dy, z + dz];
    /* o escapamento de antes: dois tubos retos, encostados de lado no fundo, com a ponta da frente tampada */
    const [zPe, yFundo] = base.esqueleto.linhaTraseira.at(-1);
    const reto = tubo('tubo', [500, yFundo - 30], 30, [zPe - 40, zPe + 110]);
    const deAntes = { ...base, escapamento: { escapamentoEsq: reto, escapamentoDir: espelhado(reto) } };
    expect(conferirCarroDetalhado(deAntes).defeitos.map(({ tipo, peca }) => `${tipo}: ${peca}`)).toEqual(['ponta à vista: escapamentoEsq', 'ponta à vista: escapamentoDir']);
    /* o que sobe e para a 1 mm do fundo */
    expect(tipos(['Esq', 'Dir'].reduce((s, lado) => comPeca(s, 'escapamento', `escapamento${lado}`, anda(0, -1, 0)), base))).toEqual(['solta']);
    /* a entrada de ar de antes, sem a moldura */
    const { molduraDaEntradaDeAr, ...molduras } = base.molduras;
    expect(molduraDaEntradaDeAr.fechado).toBe(true);
    const semQuadro = { ...base, molduras, detalhado: { ...base.detalhado, apoios: base.detalhado.apoios.filter(({ peca }) => peca !== 'molduraDaEntradaDeAr') } };
    expect(tipos(semQuadro)).toEqual(['sem quadro']);
    /* o vidro de trás 1 mm acima do lugar, ao longo da rampa, com a borda de baixo descoberta */
    const { baseTampa: [z0, y0], topoT: [z1, y1] } = suv.esqueleto;
    const L = Math.hypot(z1 - z0, y1 - y0);
    expect(tipos(comPeca(suv, 'vidros', 'vidroTraseiro', anda(0, (y1 - y0) / L, (z1 - z0) / L)))).toContain('borda à vista');
    /* a linha da tampa com uma parede no fim dela: a de cima do recorte do vidro, que olha para o pé, com o nome da linha. A linha de
       antes, com a parede, dava de 160 a 174 mm² nos oito perfis em que ela vem do vidro */
    const c = suv.carroceria;
    const faces = c.faces.map((f) => (f.nomes.some((n) => /recorteVidroTraseiroTopo/.test(n)) ? { ...f, nomes: ['recorte:linhaDaTampaDeTras.fim'] } : f));
    expect(tipos({ ...suv, carroceria: { ...c, faces } })).toContain('ponta da linha à vista');
    /* a medida do SUV, em que a linha da tampa abria a borda do vidro em 177 mm² */
    expect(Math.max(...conferirCarroDetalhado(suv).aVista.map(({ area }) => area))).toBeLessThan(60);
  });

  /* os que já saíram com face fina, com a maçaneta na linha da porta ou com o escapamento na lataria */
  it.each([['alto', 4280, 1960, 1800], ['compacto', 3160, 1670, 1410], ['conversivel', 4710, 1680, 1350], ['hatch', 3910, 1560, 1450], ['hatch', 3920, 1590, 1420], ['perua', 4800, 1870, 1470], ['suv-longo', 4580, 1990, 1730], ['van', 5060, 1950, 1880]])('%s de %i por %i por %i: sem face fina na lataria e sem defeito', (perfil, comprimento, largura, altura) => {
    const s = carroLowpoly({ perfil, comprimento, largura, altura, detalhe: 'detalhado' });
    expect([s.carroceria.fechado, facesFinas(s.carroceria), conferirCarroDetalhado(s).defeitos]).toEqual([true, 0, []]);
  });

  it('em volta de cada um, a até 7% das medidas, sai fechado, sem defeito, e poucos com face fina', () => {
    let s = 7;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const achados = [];
    let finos = 0;
    let feitos = 0;
    for (const perfil of PERFIS) {
      const base = parametrosDoCarro({ perfil });
      const medidas = Object.fromEntries(MEDIDAS.map((m) => [m, Math.round((base[m] * (0.93 + 0.14 * rnd())) / 10) * 10]));
      let p;
      try { p = parametrosDoCarro({ perfil, ...medidas }); } catch { continue; }
      const carro = carroLowpoly({ ...p, detalhe: 'detalhado' });
      feitos += 1;
      if (facesFinas(carro.carroceria)) finos += 1;
      const { defeitos } = conferirCarroDetalhado(carro);
      if (!carro.carroceria.fechado || defeitos.length) achados.push([perfil, medidas, defeitos]);
    }
    expect(achados).toEqual([]);
    expect(feitos).toBeGreaterThanOrEqual(15);
    expect(finos).toBeLessThanOrEqual(1);
  });

  it('a faixa comprida com um encaixe estreito perde a face fina com um vértice na aresta, e a face mal repartida, com outra diagonal', () => {
    /* uma chapa de 2.000 por 25 mm e 10 de grossura, com um encaixe de 8 mm no lado de baixo */
    const contorno = [[0, 0], [496, 0], [496, 10], [504, 10], [504, 0], [2000, 0], [2000, 25], [0, 25]];
    const n = contorno.length;
    const vertices = [0, 10].flatMap((z) => contorno.map(([x, y]) => [x, y, z]));
    const frente = [[0, 1, 2], [0, 2, 7], [2, 3, 7], [3, 6, 7], [3, 4, 5], [3, 5, 6]];
    const triangulos = [...frente.map((t) => t.map((k) => k + n)), ...frente.map(([a, b, c]) => [a, c, b])];
    const faces = triangulos.map((_, k) => (k < frente.length ? 0 : 1));
    contorno.forEach((_, k) => { const m = (k + 1) % n; triangulos.push([k, m, m + n], [k, m + n, k + n]); faces.push(2 + k, 2 + k); });
    expect(facesFinas({ vertices, triangulos })).toBeGreaterThan(0);
    const r = repartirAresta(vertices, triangulos, faces);
    expect(facesFinas(r)).toBeLessThan(facesFinas({ vertices, triangulos }));
    expect(r.vertices).toHaveLength(vertices.length + 1);
    const arestas = r.triangulos.flatMap((t) => t.map((v, k) => `${v},${t[(k + 1) % 3]}`));
    expect(new Set(arestas).size).toBe(arestas.length);
    expect(arestas.every((a) => arestas.includes(a.split(',').reverse().join(',')))).toBe(true);
    /* uma tira de 1.500 por 15 com um encaixe perto do fim, em leque do canto de longe: trocar uma diagonal de cada vez não resolve todas */
    const tira = [[0, 0, 0], [1450, 0, 0], [1458, 0, 0], [1500, 0, 0], [1466, 15, 0], [0, 15, 0]];
    const leque = [[0, 1, 5], [1, 2, 5], [2, 3, 5], [3, 4, 5]];
    expect(facesFinas({ vertices: tira, triangulos: leque })).toBe(2);
    expect(facesFinas({ vertices: tira, triangulos: porDelaunay(tira, leque, leque.map(() => 0)) })).toBe(0);
    expect(porDelaunay(tira, leque, leque.map((_, k) => k))).toBe(null);
  });

  it('a composição cita cada parte pelo grupo dela, e a receita acha as faces do aro e do fundo', () => {
    for (const perfil of ['base', 'conversivel']) {
      const parametros = { perfil, detalhe: 'detalhado' };
      expect(Object.keys(MATERIAL_DO_DETALHADO)).toEqual([...PARTES_DO_DETALHADO]);
      expect([...arosDasRodas(parametros), ...fundosEscuros(parametros)].map(({ nome }) => nome)).toEqual(['aros', 'fundosEscuros']);
      const { estado, problemas } = medirPonto(CARRO_LOWPOLY, parametrosDoCarro(parametros), perfil);
      expect([estado, problemas]).toEqual(['ok', []]);
    }
    expect(fundosEscuros({ perfil: 'base' })).toEqual([]);
  });

  it('dois carros detalhados cabem na mesma receita, cada parte com as faces dos dois, e os iguais com outra origem na segunda chamada', () => {
    const registro = criarRegistroDeFamilias();
    const receita = (chamadas) => {
      const { passos } = expandirChamadasDeComposicao(registro.registroComposicoes, chamadas);
      const materiais = chamadas.flatMap(({ argumentos }) => [...arosDasRodas(argumentos), ...fundosEscuros(argumentos)]).map(({ nome, sel }) => ['material', { usa: nome, sel }]);
      const { neutro } = executarReceita({ PASSOS: [...passos, ...materiais], MATERIAIS: { aros: { tipo: 'liso', cor: '#808183' }, fundosEscuros: { tipo: 'liso', cor: '#141416' } } }, registro);
      const faces = [...neutro.F.values()];
      return { orfaos: neutro.orfaos.length, faces: faces.length, semParte: faces.filter((f) => !f.parte).length, aros: faces.filter((f) => f.material === 'aros').length };
    };
    const chamada = (id, perfil) => chamar(CARRO_LOWPOLY, id, { perfil, detalhe: 'detalhado' });
    const n = (...perfis) => perfis.reduce((soma, p) => soma + carros[p].numeroDeTriangulos, 0);
    const um = receita([chamada('um', 'base')]);
    expect(receita([chamada('um', 'base'), chamada('dois', 'picape')])).toEqual({ orfaos: 0, faces: n('base', 'picape'), semParte: 0, aros: 2 * um.aros });
    const [a, b] = [chamada('um', 'base'), chamada('dois', 'base')];
    /* defeito plantado: as duas com a mesma origem, como todo carro detalhado tinha */
    expect(receita([a, b]).orfaos).toBeGreaterThan(0);
    b.argumentos.origemId += 1;
    expect(receita([a, b])).toEqual({ orfaos: 0, faces: n('base', 'base'), semParte: 0, aros: 2 * um.aros });
  });

  it('o estilo detalhado é o mesmo carro do detalhe, e recusa o detalhe no simples', () => {
    const { impressao } = carros.van;
    expect(carroLowpoly({ perfil: 'van', estilo: 'detalhado' }).impressao).toBe(impressao);
    expect(chamar(CARRO_LOWPOLY, 'carro', { perfil: 'van', estilo: 'detalhado' }).argumentos).toMatchObject({ estilo: 'detalhado', detalhe: 'detalhado' });
    expect(() => parametrosDoCarro({ perfil: 'van', estilo: 'detalhado', detalhe: 'simples' })).toThrow(/tire o estilo ou o detalhe/);
  });

  it('o carro sem o detalhe não ganha peça, e o detalhe é recusado, com o motivo, no estilo e na opção que não o têm', () => {
    const simples = carroLowpoly({ perfil: 'base' });
    expect([...PARTES_DO_DETALHADO, 'detalhado'].filter((parte) => parte in simples)).toEqual([]);
    for (const estilo of ['brinquedo', 'minimo']) {
      const pedido = { perfil: 'base', estilo, detalhe: 'detalhado' };
      expect(() => parametrosDoCarro(pedido)).toThrow(new RegExp(`^família 'carro-lowpoly': .*parametros\\.detalhe recebeu "detalhado"; aceito: o estilo '${estilo}' ainda não tem o carro detalhado`));
      expect(() => chamar(CARRO_LOWPOLY, 'carro', pedido)).toThrow(/ainda não tem o carro detalhado/);
    }
    expect(() => parametrosDoCarro({ perfil: 'base', aro: 'liso', detalhe: 'detalhado' })).toThrow(/o carro detalhado só tem desenho com aro em 'calota'/);
  });
});
