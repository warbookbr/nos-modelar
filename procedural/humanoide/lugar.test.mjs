/* O lugar numa superfície de resposta conhecida: o cilindro de raio dado responde o raio em qualquer direção; a peça com espessura responde por fora, o raio
 * que só alcança outra parte é recusado com o motivo, e o vão até o vizinho é a distância entre eles.
 * ---
 * defeito: ponto fora da pele, direção ou altura trocada, parte errada respondida, motivo de recusa trocado, lado sem espelho ou com salto, vão maior que o real
 * escopo: [procedural/humanoide/, modulos/movimento/]
 * camada: rapido
 * teto: 10
 * origem: plano do contrato da pessoa, fatia 1, e revisão adversária de 2026-12-26
 * prova: procedural/humanoide/lugar.test.mjs, caso "acusa o raio errado"
 * --- */
import { describe, expect, it } from 'vitest';
import { ESQUELETO, lugar, superficie } from './cilindro.prova.mjs';
import { direcoesDoTrecho, membroDoOsso } from './esqueleto.js';
import { perguntarLugar } from './lugar.js';
import { menorVao } from './vao.js';

/* o maior erro da resposta contra o cilindro de raio `r`: a distância ao eixo, a altura e a direção */
function erro(s, r) {
  let pior = 0;
  for (const volta of [-137, -90, -33, 0, 1, 45, 90, 152, 180]) for (const em of [0, 0.21, 0.5, 0.93]) {
    const { ponto: [x, y, z] } = perguntarLugar(s, ESQUELETO, lugar(volta, em));
    const g = volta * Math.PI / 180;
    pior = Math.max(pior, Math.abs(Math.hypot(x, z) - r), Math.abs(y - 1000 * em), Math.hypot(x + r * -Math.sin(g), z - r * Math.cos(g)));
  }
  return pior;
}
const razao = (s, q, esq = ESQUELETO) => { try { perguntarLugar(s, esq, q); return 'respondeu'; } catch (e) { return e.razao; } };
/* a superfície sem as faces que têm o meio dentro da janela, com a beira nova como um buraco */
function furar(s, tipo, lugares, fora) {
  const sai = s.faces.filter((f) => fora([0, 1, 2].map((e) => (s.vertices[f[0]][e] + s.vertices[f[1]][e] + s.vertices[f[2]][e]) / 3)));
  const arestas = new Set(sai.flatMap((f) => f.map((v, k) => `${v}>${f[(k + 1) % 3]}`)));
  const prox = new Map([...arestas].map((a) => a.split('>').map(Number)).filter(([a, b]) => !arestas.has(`${b}>${a}`)).map(([a, b]) => [b, a]));
  const volta = [prox.keys().next().value]; while (prox.get(volta.at(-1)) !== volta[0]) volta.push(prox.get(volta.at(-1)));
  s.faces = s.faces.filter((f) => !sai.includes(f)); s.zonas = s.faces.map(() => 'pele'); s.buracos.push({ nome: 'furo', tipo, lugares, vertices: volta });
  return s;
}
const naFrente = ([x, y, z]) => z > 0 && Math.abs(x) < 45 && y > 300 && y < 700;

describe('o lugar', () => {
  it('responde o ponto da pele a menos de meio milímetro num cilindro, com o osso e os pesos', () => {
    expect(erro(superficie(), 100)).toBeLessThan(0.5);
    expect(perguntarLugar(superficie(), ESQUELETO, lugar(30))).toMatchObject({ osso: 'a', pesos: [['a', expect.closeTo(1, 6)]] });
  });
  it('acusa o raio errado em 3 mm', () => {
    expect(erro(superficie({ raio: 103 }), 100)).toBeGreaterThan(1);
  });
  it('na peça com espessura responde o lado de fora, e na aberta a face de fora', () => {
    expect(erro(superficie({ raio: 103, avesso: 100 }), 103)).toBeLessThan(0.5);
    expect(erro(superficie({ aberto: true, tipo: 'peca' }), 100)).toBeLessThan(0.5);
  });
  it('não sai pelo vizinho: a peça responde a própria parede, e sem ela recusa por ser outra parte', () => {
    const s = superficie({ vizinho: 250 });
    expect(perguntarLugar(s, ESQUELETO, lugar(90)).ponto[0]).toBeCloseTo(100, 0);
    const aberta = furar(superficie({ vizinho: 250 }), 'rasgo', [], ([x, y, z]) => x > 0 && x < 110 && Math.abs(z) < 45 && y > 300 && y < 700);
    expect(razao(aberta, lugar(90))).toBe('outra-parte');
  });
  it('recusa no corpo o eixo que está fora da pele, em vez de responder a face de entrada', () => {
    const s = superficie(); s.vertices = s.vertices.map(([x, y, z]) => [x + 300, y, z]);
    expect(razao(s, lugar(90))).toBe('eixo-fora');
  });
  it('diz por que não respondeu: rasgo, coberta, fora da peça, mal escrito, não publicado e outro esqueleto', () => {
    expect(razao(furar(superficie(), 'rasgo', [], naFrente), lugar(0))).toBe('rasgo');
    expect(razao(furar(superficie(), 'coberta', [], naFrente), lugar(0))).toBe('coberta');
    expect(razao(furar(superficie(), 'coberta', ['bolso'], naFrente), 'bolso')).toBe('coberta');
    expect(razao(superficie(), lugar(0, 2.5))).toBe('fora-da-peca');
    expect(razao(superficie(), lugar(200))).toBe('mal-escrito');
    expect(razao(superficie(), lugar(-180))).toBe('mal-escrito');
    expect(razao(superficie(), 'punho.E')).toBe('nao-publicado');
    const outro = structuredClone(ESQUELETO); outro.ossos[1].pivo = [0, 1.2, 0];
    expect(razao(superficie(), lugar(0), outro)).toBe('outro-esqueleto');
  });
  it('em cima da beira responde a beira, e longe dela recusa, em qualquer raio', () => {
    for (const raio of [60, 100, 160]) {
      const s = superficie({ raio, aberto: true, tipo: 'peca' });
      expect(perguntarLugar(s, ESQUELETO, lugar(33, 1.105)).ponto[1]).toBeCloseTo(1100, 3);
      expect(razao(s, lugar(33, 1.12))).toBe('fora-da-peca');
    }
  });
  it('tem o lado espelhado entre .E e .D e contínuo com o braço em qualquer ângulo', () => {
    let antes = null;
    for (let g = 0; g <= 360; g += 1) {
      const c = Math.cos(g * Math.PI / 180), se = Math.sin(g * Math.PI / 180);
      const de = (x) => direcoesDoTrecho(`braco.${x > 0 ? 'E' : 'D'}`, { de: [0, 0, 0], ate: [x * se * 100, -c * 100, 0], frente: [0, 0, 1] });
      const E = de(1), D = de(-1);
      [0, 1, 2].forEach((e) => expect(D.lado[e]).toBeCloseTo(e ? E.lado[e] : -E.lado[e], 9));
      if (antes) expect(Math.hypot(...E.lado.map((x, e) => x - antes[e]))).toBeLessThan(0.02);
      antes = E.lado;
      if (g === 0) expect(E.lado[0]).toBeCloseTo(1, 9);
      if (g === 90) expect(E.lado[1]).toBeCloseTo(1, 9);
    }
  });
  it('junta no membro a cadeia do mesmo lado, e no meio os ossos do meio', () => {
    const e = { ossos: [{ nome: 'a', pai: null }, { nome: 'b', pai: 'a' }, { nome: 'c.E', pai: 'b' }, { nome: 'd.E', pai: 'c.E' }, { nome: 'c.D', pai: 'b' }] };
    expect([...membroDoOsso(e, 'd.E')]).toEqual(['c.E', 'd.E']);
    expect([...membroDoOsso(e, 'b')]).toEqual(['a', 'b']);
  });
});

describe('o vão', () => {
  it('mede até o cilindro vizinho e diz onde', () => {
    const v = menorVao(superficie({ vizinho: 250 }), ESQUELETO);
    expect(v.mm).toBeCloseTo(50, 0); expect(Math.abs(v.ponto[2])).toBeLessThan(1); expect(menorVao(superficie(), ESQUELETO)).toBeNull();
  });
  it('mede até o meio da face, onde nenhum vértice está', () => {
    const v = menorVao(superficie({ vizinho: 250, ladosDoVizinho: 6 }), ESQUELETO);
    expect(v.mm).toBeCloseTo(150 - 100 * Math.cos(Math.PI / 6), 0);
  });
});
