/* O carro detalhado (`detalhe: 'detalhado'`, detalhado.js) em sedã, picape, van e conversível: a lataria fechada e sem face fina, a peça
   encostada onde diz, nada enterrado, os dois lados iguais e as linhas do capô e da tampa alinhadas às vizinhas. A conferência
   (`conferencia-do-detalhado.js`) acusa um defeito plantado de cada tipo, e o carro sem o detalhe não ganha peça nenhuma.
 * ---
 * defeito: peça do carro detalhado solta no ar, enterrada, diferente do outro lado ou com a cava em cima de outra, linha do capô ou da tampa
 *   fora do alinhamento, lataria aberta ou com face fina, sedã acima de 4.000 triângulos, ou detalhe aceito num estilo ou numa opção que ainda não o tem
 * escopo: [procedural/familias/carro-lowpoly/detalhado.js, procedural/familias/carro-lowpoly/detalhado-linhas.js, procedural/familias/carro-lowpoly/detalhado-luzes.js, procedural/familias/carro-lowpoly/detalhado-pecas.js, procedural/familias/carro-lowpoly/detalhado-solidos.js, procedural/familias/carro-lowpoly/roda-com-raios.js, procedural/familias/carro-lowpoly/conferencia-do-detalhado.js, procedural/familias/carro-lowpoly/solido.js, procedural/familias/carro-lowpoly/extensao.js, procedural/familias/carro-lowpoly/composicoes.js, procedural/familias/carro-lowpoly/derivar.js, procedural/familias/carro-lowpoly/index.js, procedural/familias/carro-lowpoly/familia.json]
 * camada: lento
 * teto: 40
 * origem: no desenho do sedã detalhado, 4 faces finas na lataria, e na primeira van do gerador a linha do capô andava 8 mm da borda e a imagem não o mostrava, 2026-12-27
 * prova: procedural/familias/carro-lowpoly/detalhado.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { conferirCarroDetalhado, corposDoCarro } from './conferencia-do-detalhado.js';
import { MATERIAL_DO_DETALHADO, PARTES_DO_DETALHADO } from './detalhado.js';
import { CARRO_LOWPOLY, CONTRATO_LIDO, arosDasRodas, carroLowpoly, fundosEscuros, parametrosDoCarro } from './index.js';
import { facesFinas } from './solido.js';
import { medirPonto } from '../../../tools/modelar/aprovacao-da-familia.mjs';

const QUATRO = ['base', 'picape', 'van', 'conversivel'];
const MEDIDAS = ['comprimento', 'largura', 'altura'];
/* os quatro aceitos; o teto do sedã é o do plano, e os outros três ainda não têm */
const TETO_DO_SEDAN = 4000;
const carros = Object.fromEntries(QUATRO.map((perfil) => [perfil, carroLowpoly({ perfil, detalhe: 'detalhado' })]));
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
  it.each(QUATRO)('%s: fechado, sem face fina na lataria e sem defeito da conferência', (perfil) => {
    const s = carros[perfil];
    expect(Object.entries(corposDoCarro(s)).filter(([, c]) => c.fechado === false).map(([nome]) => nome)).toEqual([]);
    expect(facesFinas(s.carroceria)).toBe(0);
    const { defeitos, apoios } = conferirCarroDetalhado(s);
    expect(defeitos).toEqual([]);
    expect(apoios.length).toBeGreaterThanOrEqual(34);
  });

  it('o sedã fica no teto de triângulos, com as mesmas medidas do simples', () => {
    expect(carros.base.numeroDeTriangulos).toBeLessThanOrEqual(TETO_DO_SEDAN);
    for (const perfil of QUATRO) {
      const tamanho = (s) => [0, 1, 2].map((e) => Math.max(...s.carroceria.vertices.map((v) => v[e])) - Math.min(...s.carroceria.vertices.map((v) => v[e])));
      const simples = tamanho(carroLowpoly({ perfil }));
      tamanho(carros[perfil]).forEach((v, e) => expect(Math.abs(v - simples[e])).toBeLessThan(0.7));
    }
  });

  it('a regra de cada perfil: a picape não ganha outra linha de tampa, e o carro de duas portas tem uma maçaneta por lado', () => {
    const da = Object.fromEntries(QUATRO.map((p) => [p, carros[p].detalhado.linhas.tampa?.de ?? null]));
    expect(da).toEqual({ base: 'portaMalas', picape: null, van: 'vidro', conversivel: 'alto' });
    expect(QUATRO.map((p) => Object.keys(carros[p].macanetas).length)).toEqual([4, 2, 4, 2]);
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

  it('em volta de cada um, a até 7% das medidas, sai fechado, sem defeito, e poucos com face fina', () => {
    let s = 7;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const achados = [];
    let finos = 0;
    let feitos = 0;
    for (const perfil of QUATRO) for (let i = 0; i < 4; i += 1) {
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
    expect(feitos).toBeGreaterThanOrEqual(12);
    expect(finos).toBeLessThanOrEqual(1);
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

  it('o carro sem o detalhe não ganha peça, e o detalhe é recusado, com o motivo, no estilo e na opção que não o têm', () => {
    const simples = carroLowpoly({ perfil: 'base' });
    expect([...PARTES_DO_DETALHADO, 'detalhado'].filter((parte) => parte in simples)).toEqual([]);
    for (const estilo of Object.keys(CONTRATO_LIDO.estilos).filter((e) => e !== 'atual')) expect(() => parametrosDoCarro({ perfil: 'base', estilo, detalhe: 'detalhado' })).toThrow(/ainda não tem o carro detalhado/);
    expect(() => parametrosDoCarro({ perfil: 'base', aro: 'liso', detalhe: 'detalhado' })).toThrow(/o carro detalhado só tem desenho com aro em 'calota'/);
  });
});
