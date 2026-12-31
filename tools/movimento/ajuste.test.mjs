/* ajuste.test.mjs — o ajuste de um clipe afasta o braço para o lado certo e encurta o fim sem mexer no começo e sem tranco.
 * ---
 * defeito: braço que vai para dentro do corpo, começo do clipe alterado ao encurtar o fim, velocidade que salta na emenda, campo desconhecido aceito
 * escopo: [tools/movimento/, modulos/movimento/]
 * camada: rapido
 * teto: 12
 * origem: plano dos humanoides com variações, fatia 5, 2026-12-26
 * prova: tools/movimento/ajuste.test.mjs, caso "a mesma medida acusa o tranco de um corte em linha reta"
 * --- */
import { describe, expect, it } from 'vitest';
import { ajustarClipe, ajustarMovimento, lerClipe, prepararEsqueleto } from '../../modulos/movimento/src/index.js';
import { escolher, resolver } from './biblioteca.mjs';

const [golpe] = resolver(escolher(['golpe-a']), { ajustes: { adotados: {}, candidatos: {} } });
const prep = prepararEsqueleto(golpe.esqueleto);
const mao = (clipe, t, m = 'mao.D') => lerClipe(prep, clipe).corpo(t).posicoes[prep.indice.get(m)];
const rapidez = (clipe, t, h = 0.004) => Math.hypot(...mao(clipe, t + h).map((x, i) => x - mao(clipe, t)[i])) / h;
/* quanto a velocidade da mão muda ao atravessar o instante, em vezes: 1 é sem tranco */
const salto = (clipe, t) => rapidez(clipe, t + 0.002) / rapidez(clipe, t - 0.006);
const VOLTA = { volta: { de: 0.64, duracao: 1.2 } };

describe('encurtar o fim', () => {
  const curto = ajustarClipe(golpe.clipe, VOLTA, golpe.esqueleto);
  it('dura o pedido e é o mesmo clipe até o instante dado, com os eventos da batida no lugar', () => {
    expect(curto.duracao).toBe(1.2);
    for (let t = 0; t <= 0.64; t += 0.01) expect(mao(curto, t)).toEqual(mao(golpe.clipe, t));
    expect(curto.eventos).toEqual(golpe.clipe.eventos);
    mao(curto, 1.2).forEach((x, i) => expect(x).toBeCloseTo(mao(golpe.clipe, golpe.clipe.duracao)[i], 6));
  });
  it('a mesma medida acusa o tranco de um corte em linha reta', () => {
    const k = (golpe.clipe.duracao - 0.64) / (1.2 - 0.64), reta = { ...golpe.clipe, duracao: 1.2, canais: golpe.clipe.canais.map((c) => ({ ...c, tempos: c.tempos.map((t) => (t <= 0.64 ? t : Math.round((0.64 + (t - 0.64) / k) * 1e6) / 1e6)) })) };
    const antes = salto(golpe.clipe, 0.64);
    expect(salto(reta, 0.64) / antes).toBeGreaterThan(1.3);
    expect(salto(curto, 0.64) / antes).toBeLessThan(1.1);
  });
});

describe('trocar o giro numa pose-chave', () => {
  const [queda] = escolher(['queda-a']).map((v) => v.movimento), trocado = ajustarMovimento(queda, { 0.88: { 'braco.D': { torcao: 18 } } }, golpe.esqueleto);
  it('muda o eixo citado, mantém os outros da pose e não altera o movimento de origem', () => {
    const em = (m) => m.poses.find((p) => p.tempo === 0.88).giros['braco.D'];
    expect([em(trocado), em(queda)]).toEqual([{ flexao: 70, torcao: 18 }, { flexao: 70 }]);
    expect(ajustarMovimento(queda, undefined, golpe.esqueleto)).toBe(queda);
  });
  it('recusa o tempo sem pose, o osso e o eixo que não existem e a marcha', () => {
    const tenta = (p, m = queda) => () => ajustarMovimento(m, p, golpe.esqueleto);
    expect(tenta({ 0.9: {} })).toThrow('não tem pose em 0.9');
    expect(tenta({ 0.88: { asa: { flexao: 1 } } })).toThrow('"asa"');
    expect(tenta({ 0.88: { 'braco.D': { sobe: 1 } } })).toThrow('.sobe');
    expect(tenta({}, escolher(['correr-a'])[0].movimento)).toThrow('movimento de poses');
  });
});

describe('afastar o braço', () => {
  it('o positivo leva cada mão para o lado dela, e o cotovelo não muda', () => {
    const c = ajustarClipe(golpe.clipe, { bracos: { 'braco.D': { abre: 10 }, 'braco.E': { abre: 10 } } }, golpe.esqueleto);
    expect(mao(c, 0)[0]).toBeLessThan(mao(golpe.clipe, 0)[0] - 0.05);
    expect(mao(c, 0, 'mao.E')[0]).toBeGreaterThan(mao(golpe.clipe, 0, 'mao.E')[0] + 0.05);
    const canal = (x) => x.canais.find((k) => k.osso === 'antebraco.D' && k.caminho === 'rotacao');
    expect(canal(c)).toEqual(canal(golpe.clipe));
  });
  it('por chaves no tempo, o começo e o fim ficam como estavam', () => {
    const c = ajustarClipe(golpe.clipe, { bracos: { 'braco.D': { abre: [[0, 0], [0.5, 10], [1.25, 10], [1.55, 0]] } } }, golpe.esqueleto);
    for (const t of [0, 1.55]) mao(c, t).forEach((x, i) => expect(x).toBeCloseTo(mao(golpe.clipe, t)[i], 5));
    expect(Math.abs(mao(c, 0.8)[0] - mao(golpe.clipe, 0.8)[0])).toBeGreaterThan(0.015);
  });
  it('recusa o campo, o osso e o eixo que não existem, e a volta que não encurta', () => {
    const tenta = (a) => () => ajustarClipe(golpe.clipe, a, golpe.esqueleto);
    expect(tenta({ braco: {} })).toThrow('campo "braco"');
    expect(tenta({ bracos: { torax: { abre: 1 } } })).toThrow('"torax"');
    expect(tenta({ bracos: { 'braco.D': { sobe: 1 } } })).toThrow('"sobe"');
    expect(tenta({ bracos: { 'braco.D': { abre: [[1, 0], [0, 1]] } } })).toThrow('tempos subindo');
    expect(tenta({ volta: { de: 0.64, duracao: 2 } })).toThrow('volta pede');
    expect(ajustarClipe(golpe.clipe, undefined, golpe.esqueleto)).toBe(golpe.clipe);
  });
});
