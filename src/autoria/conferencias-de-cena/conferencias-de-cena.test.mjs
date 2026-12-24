/* As cinco conferências de cena: a cena certa passa nas cinco, e cada defeito plantado é acusado só pela conferência dele, com a peça e a medida.
 * ---
 * defeito: peça que cobre outra na tela, pisos no mesmo plano, peça na faixa livre, apoio que não acontece e peça dentro de outra, aprovados sem aviso
 * escopo: [src/autoria/conferencias-de-cena/]
 * camada: rapido
 * teto: 6
 * origem: cinco defeitos que a pessoa viu na imagem de uma cena montada e nenhuma medida de peça acusava, plano do encaixe com giro e das conferências de cena, 2026-12-24
 * prova: src/autoria/conferencias-de-cena/conferencias-de-cena.test.mjs, caso "o defeito plantado é acusado só pela conferência dele, com peça e medida"
 * --- */
import { describe, expect, it } from 'vitest';
import { direcaoDaVista } from '../../../modulos/exportador-gltf/src/conferencia.js';
import { caixaDoGltf } from './caixa-do-gltf.js';
import { conferirCena } from './conferir-cena.js';
import { areaComum, eixosDaCamera, estaNaFrente, invasaoNaPegada, invasaoNoVolume, naTela, porCaixa, sobraNaPegada } from './geometria.js';

const bloco = (id, [x, y, z], [l, h, p], extra = {}) => ({ id, caixa: { min: [-l / 2, 0, -p / 2], max: [l / 2, h, p / 2] }, posicao: [x, y, z], ...extra });
const certa = () => ({
  formato: 'mecanifica.cena-declarada', versao: 1,
  camera: { elevacao: 45, azimute: 45 },
  pecas: [
    bloco('base-a', [0, 0, 0], [4, 0.05, 4], { grupos: ['base'], topoDoPiso: 0.05 }),
    bloco('base-b', [2.5, 0, 0], [2, 0.08, 4], { grupos: ['base'], topoDoPiso: 0.08 }),
    bloco('bloco-a', [-1, 0.05, -1], [1, 0.5, 1], { grupos: ['bloco'] }),
    bloco('bloco-b', [1, 0.05, -1], [1, 0.5, 1], { grupos: ['bloco'], giro: 45 }),
    bloco('topo', [-1, 0.55, -1], [0.4, 0.3, 0.4], { giro: 30 }),
  ],
  tela: [{ nome: 'topo livre', cobre: ['bloco'], alvos: ['topo'], fracaoMaxima: 0.25 }],
  faixas: [{ nome: 'corredor', centro: [0, 1], tamanho: [4, 0.8], impede: ['bloco', 'topo'] }],
  apoios: [{ peca: 'topo', sobre: 'bloco-a' }, { peca: 'base-a', altura: 0 }],
  cruzamentos: [{ nome: 'blocos separados', entre: ['bloco', 'topo'] }],
});
const mudar = (id, campos) => { const c = certa(); Object.assign(c.pecas.find((p) => p.id === id), campos); return c; };

describe('as cinco conferências', () => {
  it('a cena certa passa, e as cinco mediram alguma coisa', () => {
    const r = conferirCena(certa());
    expect(r.achados).toEqual([]);
    expect(r.aprovada).toBe(true);
    expect(r.conferidas).toEqual({ 'sobreposicao-na-tela': 1, 'mesmo-plano': 2, 'faixa-livre': 1, apoio: 2, 'peca-dentro-de-outra': 1 });
  });

  it.each([
    /* o bloco vai para a frente do topo na diagonal da câmera, sem encostar nele no espaço */
    ['sobreposicao-na-tela', () => mudar('bloco-b', { posicao: [0.1, 0.05, 0.1], giro: 0, caixa: { min: [-0.4, 0, -0.4], max: [0.4, 1.6, 0.4] } }), ['bloco-b', 'topo'], 0.05, /cobre 'topo' na tela da câmera em \d+\.\d % da caixa de 'topo', e o limite de topo livre é 25\.0 %/, ['faixas']],
    ['mesmo-plano', () => mudar('base-b', { topoDoPiso: 0.052 }), ['base-a', 'base-b'], 0.002, /2\.000 m² em comum e os topos a 0\.002 m .*mínimo é 0\.005 m/],
    ['faixa-livre', () => mudar('bloco-b', { posicao: [1, 0.05, 0.1] }), ['bloco-b'], Math.SQRT1_2 - 0.5, /'bloco-b' entra 0\.207 m na faixa livre 'corredor'/],
    ['apoio', () => mudar('topo', { posicao: [-1, 0.57, -1] }), ['topo', 'bloco-a'], 0.02, /'topo' não apoia sobre 'bloco-a'.*0\.020 m acima/],
    ['apoio', () => mudar('topo', { posicao: [-0.6, 0.55, -1], giro: 0 }), ['topo', 'bloco-a'], 0.1, /passa 0\.100 m para fora/],
    ['peca-dentro-de-outra', () => mudar('bloco-b', { posicao: [0.15, 0.05, -1] }), ['bloco-a', 'bloco-b'], 0.5 + Math.SQRT1_2 - 1.15, /'bloco-a' entra 0\.057 m em 'bloco-b' \(blocos separados\)/],
  ])('o defeito plantado é acusado só pela conferência dele, com peça e medida: %s', (regra, cena, pecas, medida, mensagem, tirar = []) => {
    const c = cena(); for (const campo of tirar) delete c[campo];
    const r = conferirCena(c);
    expect(r.aprovada).toBe(false);
    expect(r.achados.map((a) => a.regra)).toEqual([regra]);
    const [a] = r.achados;
    expect(a.pecas).toEqual(pecas);
    expect(a.mensagem).toMatch(mensagem);
    if (regra === 'sobreposicao-na-tela') expect(a.medida).toBeGreaterThan(a.limite); else expect(a.medida).toBeCloseTo(medida, 9);
  });

  it('a mesma cena dá o mesmo resultado, e a declaração não muda', () => {
    const c = mudar('topo', { posicao: [-1, 0.6, -1] }); const antes = JSON.stringify(c);
    expect(JSON.stringify(conferirCena(c))).toBe(JSON.stringify(conferirCena(c)));
    expect(JSON.stringify(c)).toBe(antes);
  });
});

describe('os limites de cada regra', () => {
  const cruzar = (regra, pecas) => conferirCena({ formato: 'mecanifica.cena-declarada', versao: 1, pecas, cruzamentos: [regra] }).achados;
  const [a, b] = [bloco('a', [0, 0, 0], [1, 1, 1]), bloco('b', [1, 0, 0], [1, 1, 1])];

  it('encostar não é cruzar, e a peça em cima de outra só cruza na pegada', () => {
    expect(cruzar({}, [a, b])).toEqual([]);
    const emCima = [a, bloco('b', [0, 1, 0], [1, 1, 1])];
    expect(cruzar({}, emCima)).toEqual([]);
    expect(cruzar({ vista: 'pegada' }, emCima)).toHaveLength(1);
  });

  it('o giro conta: o canto vazio da caixa alinhada não acusa, e o canto que entra acusa', () => {
    const losango = (x, z) => [a, bloco('b', [x, 0, z], [1, 1, 1], { giro: 45 })];
    expect(cruzar({}, losango(1, 1))).toEqual([]); /* as caixas alinhadas se cruzam 0,207 m nos dois eixos */
    expect(cruzar({}, losango(1.1, 0))).toHaveLength(1);
    expect(cruzar({}, [a, bloco('b', [1.1, 0, 0], [1, 1, 1])])).toEqual([]);
  });

  it("'conter' só acusa a peça inteira dentro, e o par esperado com motivo não é acusado", () => {
    const pequena = bloco('p', [0.3, 0.1, 0], [0.2, 0.2, 0.2]); const naBeira = bloco('p', [0.45, 0.1, 0], [0.2, 0.2, 0.2]);
    const regra = { entre: ['p'], com: ['a'], acusa: 'conter' };
    expect(cruzar(regra, [a, pequena])[0].medida).toBeCloseTo(0.1, 12);
    expect(cruzar(regra, [a, naBeira])).toEqual([]);
    expect(cruzar({}, [a, naBeira])).toHaveLength(1);
    expect(cruzar({ esperados: [{ par: ['p', 'a'], motivo: 'o pino entra no furo da peça maior' }] }, [a, naBeira])).toEqual([]);
    expect(cruzar({ entre: ['a', 'p'], com: ['a', 'p'] }, [a, naBeira])).toHaveLength(1);
  });

  it('a faixa com altura deixa passar por cima, a sem altura não, e a faixa também gira', () => {
    const naFaixa = (faixa, p) => conferirCena({ formato: 'mecanifica.cena-declarada', versao: 1, pecas: [p], faixas: [{ nome: 'f', centro: [0, 0], tamanho: [4, 0.8], ...faixa }] }).achados.length;
    const alta = bloco('p', [0, 2.2, 0], [1, 0.3, 1]);
    expect(naFaixa({}, alta)).toBe(1);
    expect(naFaixa({ altura: [0, 2.1] }, alta)).toBe(0);
    const longe = bloco('p', [1.2, 0, 1.2], [0.2, 1, 0.2]);
    expect(naFaixa({}, longe)).toBe(0);
    expect(naFaixa({ giro: 45 }, longe)).toBe(0);
    expect(naFaixa({ giro: -45 }, longe)).toBe(1);
  });

  it('na tela, só a peça mais perto da câmera cobre, e qualquerOrdem acusa as duas ordens', () => {
    const cobre = (regra) => conferirCena({ formato: 'mecanifica.cena-declarada', versao: 1, camera: { elevacao: 30, azimute: 0 }, pecas: [bloco('tras', [0, 0, 0], [1, 1, 1]), bloco('frente', [0, 0, 1.2], [1, 1, 1])], tela: [regra] }).achados.length;
    expect(cobre({ cobre: ['frente'], alvos: ['tras'] })).toBe(1);
    expect(cobre({ cobre: ['tras'], alvos: ['frente'] })).toBe(0);
    expect(cobre({ cobre: ['tras'], alvos: ['frente'], qualquerOrdem: true })).toBe(1);
    expect(cobre({ cobre: ['frente'], alvos: ['tras'], fracaoMaxima: 0.9 })).toBe(0);
    const pequenaAtras = (fracaoDe) => conferirCena({ formato: 'mecanifica.cena-declarada', versao: 1, camera: { elevacao: 0, azimute: 0 }, pecas: [bloco('p', [0, 0, 0], [0.2, 0.2, 0.2]), bloco('g', [0, 0, 2], [2, 2, 1])], tela: [{ cobre: ['g'], alvos: ['p'], fracaoMaxima: 0.25, fracaoDe }] }).achados.map((a) => a.medida);
    expect(pequenaAtras('alvo')).toEqual([1]);
    expect(pequenaAtras('cobre')).toEqual([]); /* some inteira, e é 1 % da caixa da que cobre */
  });
});

describe('a geometria', () => {
  const caixa = { min: [-1, 0, -0.5], max: [1, 1, 0.5] };

  it('o giro positivo leva +z a +x, e a área comum bate com a conta à mão em ângulo quebrado', () => {
    const p = porCaixa({ min: [0, 0, 1], max: [0, 0, 1] }, [0, 0, 0], 37.25).pegada[0];
    expect(p[0]).toBeCloseTo(Math.sin((37.25 * Math.PI) / 180), 12);
    expect(p[1]).toBeCloseTo(Math.cos((37.25 * Math.PI) / 180), 12);
    const q = porCaixa({ min: [-0.5, 0, -0.5], max: [0.5, 1, 0.5] }, [0, 0, 0]); const g = porCaixa({ min: [-0.5, 0, -0.5], max: [0.5, 1, 0.5] }, [0, 0, 0], 45);
    expect(areaComum(q, g)).toBeCloseTo(2 * (Math.SQRT2 - 1), 12); /* o octógono regular de altura 1 */
    expect(areaComum(porCaixa(caixa, [0, 0, 0], 37.25), porCaixa(caixa, [0, 0, 0], 37.25))).toBeCloseTo(2, 12);
  });

  it('as medidas não mudam quando a cena inteira gira junto', () => {
    const medir = (g) => {
      const [s, c] = [Math.sin((g * Math.PI) / 180), Math.cos((g * Math.PI) / 180)];
      const a = porCaixa(caixa, [0, 0, 0], g); const b = porCaixa(caixa, [1.2 * c + 0.4 * s, 0, -1.2 * s + 0.4 * c], g + 20);
      return [areaComum(a, b), invasaoNaPegada(a, b), sobraNaPegada(a, b)];
    };
    const base = medir(0);
    for (const g of [13.7, 90, 211.3]) medir(g).forEach((v, i) => expect(v).toBeCloseTo(base[i], 10));
  });

  it('a câmera segue a convenção da vista oblíqua do exportador, com os três eixos perpendiculares', () => {
    for (const vista of [{ elevacao: 45, azimute: 45 }, { elevacao: 20, azimute: 200 }, { elevacao: 90, azimute: 0 }]) {
      const { para, direita, cima } = eixosDaCamera(vista);
      direcaoDaVista(vista).forEach((v, i) => expect(para[i]).toBeCloseTo(v, 12));
      const p = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      for (const [u, v] of [[para, direita], [para, cima], [direita, cima]]) expect(p(u, v)).toBeCloseTo(0, 12);
    }
    expect(naTela(porCaixa(caixa, [0, 0, 0]), eixosDaCamera({ elevacao: 0, azimute: 0 }))).toMatchObject({ u: [-1, 1], v: [0, 1] });
  });

  it('a peça da frente é a que a linha de visão encontra primeiro, em pares sorteados de caixas separadas', () => {
    let s = 20261224; const sorte = (a, b) => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return a + ((b - a) * s) / 2 ** 32; };
    /* a distância em que o raio entra na caixa, conta feita à parte da ferramenta */
    const entrada = (q, o, d) => {
      let [t0, t1] = [-Infinity, Infinity]; const [r, c] = [Math.sin((q.giro * Math.PI) / 180), Math.cos((q.giro * Math.PI) / 180)];
      const local = ([x, y, z]) => [x * c - z * r, y, x * r + z * c];
      const [ol, dl] = [local(o.map((v, i) => v - q.posicao[i])), local(d)];
      for (let i = 0; i < 3; i += 1) { const [m, n] = [(q.min[i] - ol[i]) / dl[i], (q.max[i] - ol[i]) / dl[i]]; t0 = Math.max(t0, Math.min(m, n)); t1 = Math.min(t1, Math.max(m, n)); }
      return t0 < t1 ? t0 : null;
    };
    const nova = () => { const [l, h, p] = [sorte(0.1, 4), sorte(0.05, 3), sorte(0.1, 4)]; return { min: [-l / 2, 0, -p / 2], max: [l / 2, h, p / 2], posicao: [sorte(-3, 3), sorte(0, 2), sorte(-3, 3)], giro: sorte(0, 360) }; };
    let conferidos = 0;
    for (let k = 0; k < 900; k += 1) {
      const [a, b] = [nova(), nova()]; const [A, B] = [a, b].map((q) => porCaixa(q, q.posicao, q.giro));
      const camera = eixosDaCamera({ elevacao: sorte(10, 80), azimute: sorte(0, 360) });
      const frente = estaNaFrente(A, B, camera, 1e-6); const tras = estaNaFrente(B, A, camera, 1e-6);
      expect(frente && tras).toBe(false);
      if (invasaoNoVolume(A, B) > 0) continue;
      for (let i = 0; i < 60; i += 1) {
        const o = a.posicao.map((v, e) => v + camera.direita[e] * sorte(-3, 3) + camera.cima[e] * sorte(-3, 3));
        const [ta, tb] = [entrada(a, o, camera.para), entrada(b, o, camera.para)];
        if (ta === null || tb === null) continue;
        conferidos += 1;
        expect([frente, tras]).toEqual([ta < tb, tb < ta]);
      }
    }
    expect(conferidos).toBeGreaterThan(300);
  });

  it('a caixa do glTF segue a matriz e o giro dos nós, e a posição que não se lê é recusada', () => {
    const bin = new Uint8Array(new Float32Array([0, 0, 0, 2, 0, 0, 0, 1, 3]).buffer);
    const json = {
      scenes: [{ nodes: [0] }], nodes: [{ translation: [10, 0, 0], children: [1] }, { mesh: 0, rotation: [0, Math.SQRT1_2, 0, Math.SQRT1_2], scale: [2, 1, 1] }],
      meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }], accessors: [{ bufferView: 0, componentType: 5126, type: 'VEC3', count: 3 }], bufferViews: [{ buffer: 0, byteLength: 36 }], buffers: [{ byteLength: 36 }],
    };
    const { min, max } = caixaDoGltf({ json, bin });
    [10, 0, -4].forEach((v, i) => expect(min[i]).toBeCloseTo(v, 6)); /* x 4 vai a z -4 e z 3 vai a x 3 */
    [13, 1, 0].forEach((v, i) => expect(max[i]).toBeCloseTo(v, 6));
    expect(() => caixaDoGltf({ json: { ...json, accessors: [{ ...json.accessors[0], componentType: 5122 }] }, bin }, 'x.glb')).toThrow(/x\.glb: a posição.*Conserto/);
    expect(() => caixaDoGltf({ json: { ...json, scenes: [{ nodes: [] }] }, bin }, 'x.glb')).toThrow(/nenhuma malha/);
  });
});

describe('a declaração errada é recusada com o campo e o esperado', () => {
  const recusa = (mexer) => { const c = certa(); mexer(c); return () => conferirCena(c); };
  it.each([
    ['formato de outra coisa', (c) => { c.formato = 'x'; }, /formato e versao.*mecanifica\.cena-declarada/],
    ['campo desconhecido', (c) => { c.pecas[0].rotacao = 90; }, /pecas\[0\]\.rotacao: recebido 90.*giro/],
    ['giro em três eixos', (c) => { c.pecas[0].giro = [0, 90, 0]; }, /'base-a'\.giro: recebido \[0,90,0\].*giro em y em graus/],
    ['nome que não existe', (c) => { c.faixas[0].impede = ['blocos']; }, /faixas\[0\]\.impede: recebido "blocos".*grupos: base, bloco/],
    ['apoio de peça que não existe', (c) => { c.apoios[0].sobre = 'z'; }, /apoios\[0\]\.sobre: recebido "z"/],
    ['id repetido', (c) => { c.pecas[1].id = 'base-a'; }, /sem repetir/],
    ['grupo com nome de peça', (c) => { c.pecas[1].grupos = ['topo']; }, /diferente do id/],
    ['caixa virada', (c) => { c.pecas[0].caixa.min[0] = 9; }, /min menor que max/],
    ['tela sem câmera', (c) => { delete c.camera; }, /camera: recebido nada/],
    ['esperado sem motivo', (c) => { c.cruzamentos[0].esperados = [{ par: ['topo', 'bloco-a'], motivo: 'ok' }]; }, /motivo: recebido "ok".*15 caracteres/],
    ['peça por arquivo sem leitura de arquivo', (c) => { delete c.pecas[0].caixa; c.pecas[0].glb = 'a.glb'; }, /conferir-cena\.mjs/],
    ['cena sem regra', (c) => { c.pecas.forEach((p) => { delete p.topoDoPiso; }); for (const k of ['tela', 'faixas', 'apoios', 'cruzamentos']) delete c[k]; }, /nada seria medido/],
  ])('%s', (_, mexer, mensagem) => { expect(recusa(mexer)).toThrow(mensagem); });
});
