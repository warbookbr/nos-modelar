/* pesos-e-clipe.test.mjs — malha com ESQUELETO e pesos: a recusa de vértice sem peso, o peso que acompanha `extruda`,
   `espelha` e `unir`, a recusa de trilha em osso e as matrizes e a deformação de um clipe `modelar.clipe@1`.
---
defeito: a malha com ossos perde peso ao espelhar, unir, arranjar, subtrair ou extrudar, ou um clipe fora do formato é aceito
escopo: [procedural/nucleo/]
camada: rapido
teto: 12
origem: 2026-12-26, plano de corpo com ossos e movimento
prova: cada operação com a forma certa e a errada, e uma tabela de clipes ruins com um bom
--- */
import { describe, expect, it } from 'vitest';
import { nucleo, neutroCanonico } from './nucleo.js';
import { comAuxiliares, deformarNoInstante, giroDoAuxiliar, montarAnimar, poseDoClipe, validarClipe } from './animacao.js';

const ESQ = {
  id: 'dois',
  ossos: [{ nome: 'a', pai: null, pivo: [0, 0, 0] }, { nome: 'b.E', pai: 'a', pivo: [0, 1, 0], par: 'b.D' }, { nome: 'b.D', pai: 'a', pivo: [0, 1, 0] }],
};
const roda = (passos, esq = ESQ) => nucleo(passos, {}, {}, {}, esq);
const cubo = ['cubo', { id: 0, lado: 1 }];
const todos = [0, 1, 2, 3, 4, 5, 6, 7];
const pesar = (osso, vs, peso = 1) => ['pesar', { osso, vs, peso }];
const usados = (n) => new Set([...n.F.values()].flatMap((f) => f.vs));
const fracao = (n, v, osso) => { const m = n.pesos.get(v); return (m.get(osso) ?? 0) / [...m.values()].reduce((s, w) => s + w, 0); };

describe('vértice sem peso em malha com ossos', () => {
  it('recusa com o número de vértices e um id; a malha toda pesada passa', () => {
    expect(() => roda([cubo, pesar('a', [0, 1, 2, 3, 4, 5])])).toThrow(/2 de 8 vértices.*vértice 6/);
    expect(() => roda([cubo, pesar('a', todos.slice(0, 7)), pesar('a', [7], 0)])).toThrow(/1 de 8 vértices.*vértice 7/);
    expect(roda([cubo, pesar('a', todos)]).pesos.size).toBe(8);
  });

  it('não confere peça sem esqueleto, nem esqueleto sem nenhum pesar', () => {
    const sem = nucleo([cubo]);
    expect(JSON.stringify(neutroCanonico(roda([cubo])))).toBe(JSON.stringify(neutroCanonico(sem)));
  });

  it('o passo que cria vértice e não leva peso é pego no fim', () => {
    expect(() => roda([cubo, pesar('a', todos), ['cubo', { id: 1000, origemId: 31, lado: 1 }]])).toThrow(/8 de 16 vértices/);
  });
});

describe('osso auxiliar', () => {
  const aux = (muda = {}, osso = {}) => ({ ...ESQ, ossos: [...ESQ.ossos, { nome: 'meio', pai: 'a', pivo: [0, 1, 0], auxiliar: { de: 'b.E', eixo: [0, 1, 0], giro: 0.5, torcao: 0.25, ...muda }, ...osso }] });
  const giro = (eixo, graus) => { const m = graus * Math.PI / 360; return [...eixo.map((c) => c * Math.sin(m)), Math.cos(m)]; };
  const clipe = (q, extra = []) => ({ formato: 'modelar.clipe@1', id: 'c', esqueleto: 'dois', duracao: 1, repete: false, velocidade: [0, 0, 0], fase: {}, contatos: [], eventos: [], comanda: null, saiDe: null, voltaA: null, deslocamento: [],
    canais: [{ osso: 'b.E', caminho: 'rotacao', interpolacao: 'linear', tempos: [0, 1], valores: [[0, 0, 0, 1], q.map((x) => Math.round(x * 1e6) / 1e6)] }, ...extra] });

  it('leva a fração da dobra e a da torção, separadas', () => {
    const perto = (a, b) => a.forEach((x, k) => expect(x).toBeCloseTo(b[k], 6));
    perto(giroDoAuxiliar(aux().ossos[3].auxiliar, giro([1, 0, 0], 80)), giro([1, 0, 0], 40)); perto(giroDoAuxiliar(aux().ossos[3].auxiliar, giro([0, 1, 0], 80)), giro([0, 1, 0], 20));
    const c = comAuxiliares(clipe(giro([0, 1, 0], 80)), aux()); expect(c.canais).toHaveLength(2); expect(c.canais[1].osso).toBe('meio'); perto(c.canais[1].valores.at(-1), giro([0, 1, 0], 20));
    const semAux = clipe(giro([1, 0, 0], 80)); expect(comAuxiliares(semAux, ESQ)).toBe(semAux);
  });
  it('recusa o auxiliar mal declarado, o canal nele e o salto', () => {
    expect(() => roda([cubo, pesar('meio', todos)], aux())).not.toThrow();
    for (const [e, diz] of [[aux({ de: 'x' }), /'de' precisa ser um osso comum/], [aux({ eixo: [0, 2, 0] }), /comprimento 1/], [aux({ giro: 2 }), /'giro' precisa/], [aux({ cor: 1 }), /'cor'/], [aux({}, { pivo: [0, 2, 0] }), /o pai e o pivô de 'b.E'/]]) expect(() => roda([cubo, pesar('meio', todos)], e)).toThrow(diz);
    const canal = { osso: 'meio', caminho: 'rotacao', interpolacao: 'linear', tempos: [0, 1], valores: [[0, 0, 0, 1], [0, 0, 0, 1]] }; expect(() => poseDoClipe(aux(), clipe(giro([1, 0, 0], 80), [canal]), 0.5)).toThrow(/"meio" é auxiliar/);
  });
});

describe('o peso acompanha o vértice', () => {
  it('extruda: o vértice novo herda o do vértice de onde saiu', () => {
    const n = roda([cubo, pesar('a', [0, 1, 4, 5]), pesar('b.E', [2, 3, 6, 7]), ['extruda', { face: 1, dist: 0.5 }]]);
    expect(n.orfaos).toHaveLength(0);
    const novos = [...n.V.keys()].filter((v) => v >= 3000).sort((x, y) => x - y);
    expect(novos).toHaveLength(4);
    for (const v of novos) {
      const origem = [...n.F.values()].find((f) => f.id >= 3000 && f.vs[3] === v).vs[0];
      expect([...n.pesos.get(v)]).toEqual([...n.pesos.get(origem)]);
    }
    expect(new Set(novos.map((v) => [...n.pesos.get(v).keys()][0]))).toEqual(new Set(['a', 'b.E']));
  });

  const meio = [cubo, ['transladar', { d: [1, 0, 0] }]];
  const pesados = () => { const n = nucleo(meio); return [...n.V.keys()].map((v) => pesar(n.V.get(v)[1] > 0 ? 'b.E' : 'a', [v])); };

  it('espelha em x troca o osso pelo par, nas duas direções, e mantém o que não tem par', () => {
    const n = roda([...meio, ...pesados(), ['espelha', { eixo: 'x' }]]);
    expect(n.pesos.size).toBe(16);
    for (const [v, p] of n.V) expect([...n.pesos.get(v).keys()]).toEqual([p[1] > 0 ? (p[0] < 0 ? 'b.D' : 'b.E') : 'a']);
    /* o par declarado só em b.E vale também de b.D para b.E */
    const volta = roda([...meio, ...pesados().map(([op, a]) => [op, { ...a, osso: a.osso === 'b.E' ? 'b.D' : a.osso }]), ['espelha', { eixo: 'x' }]]);
    for (const [v, p] of volta.V) if (p[1] > 0) expect([...volta.pesos.get(v).keys()]).toEqual([p[0] < 0 ? 'b.E' : 'b.D']);
  });

  it('espelha em outro eixo mantém o osso, e sem par também', () => {
    const emZ = roda([...meio, ['transladar', { d: [0, 0, 2] }], ...pesados(), ['espelha', { eixo: 'z' }]]);
    for (const [v, p] of emZ.V) expect([...emZ.pesos.get(v).keys()]).toEqual([p[1] > 0 ? 'b.E' : 'a']);
    const semPar = roda([...meio, ...pesados(), ['espelha', { eixo: 'x' }]], { ossos: ESQ.ossos.map(({ par, ...o }) => o) });
    for (const [v, p] of semPar.V) expect([...semPar.pesos.get(v).keys()]).toEqual([p[1] > 0 ? 'b.E' : 'a']);
  });

  it('recusa par que não existe ou contraditório', () => {
    expect(() => roda([cubo], { ossos: [{ nome: 'a', par: 'z' }] })).toThrow(/par 'z'/);
    expect(() => roda([cubo], { ossos: [{ nome: 'a', par: 'b' }, { nome: 'b', par: 'c' }, { nome: 'c' }] })).toThrow(/dois pares/);
  });

  const dois = [['cubo', { id: 0, origemId: 30, lado: 1 }], ['cubo', { id: 1000, origemId: 31, lado: 1 }], ['transladar', { d: [0.5, 0.3, 0.2], sel: { origem: { op: 'cubo', id: 31 } } }]];
  const unir = ['unir', { origemId: 9, solidos: [{ origem: { op: 'cubo', id: 30 } }, { origem: { op: 'cubo', id: 31 } }] }];
  /* um campo linear no espaço: a interpolação certa o reproduz no vértice novo; copiar o vizinho mais perto, não */
  const campo = (p) => 0.5 + 0.2 * p[0] + 0.15 * p[1] + 0.1 * p[2];
  const emCampo = (ids) => ids.flatMap((v) => { const f = campo(nucleo(dois).V.get(v)); return [pesar('b.E', [v], f), pesar('a', [v], 1 - f)]; });

  it('unir: o vértice novo da linha de corte recebe a interpolação dos pesos da face', () => {
    const n = roda([...dois, ...emCampo([...nucleo(dois).V.keys()]), unir]);
    expect(n.orfaos).toHaveLength(0);
    const novos = [...usados(n)].filter((v) => !nucleo(dois).V.has(v));
    expect(novos.length).toBeGreaterThan(3);
    for (const v of usados(n)) expect(fracao(n, v, 'b.E')).toBeCloseTo(campo(n.V.get(v)), 9);
  });

  it('unir com um sólido sem peso é recusado', () => {
    expect(() => roda([...dois, ...emCampo(todos), unir])).toThrow(/sem peso/);
  });
});

const quarto = [0, 0, Math.SQRT1_2, Math.SQRT1_2].map((v) => Math.round(v * 1e6) / 1e6);
const clipe = (extra = {}) => ({
  formato: 'modelar.clipe@1', id: 'c', esqueleto: 'dois', duracao: 2, repete: false,
  canais: [
    { osso: 'b.E', caminho: 'rotacao', interpolacao: 'linear', tempos: [0, 2], valores: [[0, 0, 0, 1], quarto] },
    { osso: 'a', caminho: 'translacao', interpolacao: 'degrau', tempos: [0, 2], valores: [[0, 0, 0], [3, 0, 0]] },
  ],
  velocidade: [0, 0, 0], fase: null, contatos: [], eventos: [], comanda: null, saiDe: null, voltaA: null, deslocamento: [],
  ...extra,
});
const perto = (a, b) => a.forEach((v, k) => expect(v).toBeCloseTo(b[k], 5));
const esq = () => roda([cubo]).esqueleto;

describe('clipe: matrizes dos ossos e deformação', () => {
  it('repouso, meio do caminho e fim: giro em torno do pivô, translação somada e degrau', () => {
    const n = roda([cubo, ['transladar', { d: [0, 1, 0] }], pesar('b.E', todos)]);
    const topo = [...n.V].find(([, p]) => p[0] > 0 && p[1] > 1.5 && p[2] > 0)[0];
    perto(deformarNoInstante(n, clipe(), 0).V.get(topo), [0.5, 2, 0.5]);
    /* 45 graus em t=1 (esférica), e o degrau ainda no primeiro valor */
    const s = Math.SQRT1_2;
    perto(deformarNoInstante(n, clipe(), 1).V.get(topo), [0.5 * s - 1 * s, 1 + 0.5 * s + 1 * s, 0.5]);
    const fim = deformarNoInstante(n, clipe(), 2);
    perto(fim.V.get(topo), [3 - 1, 1.5, 0.5]);
    perto(fim.ossos.get('b.E'), [3, 1, 0]);
  });

  it('peso dividido dá a média das duas matrizes', () => {
    const n = roda([cubo, pesar('a', todos), pesar('b.E', todos)]);
    const d = deformarNoInstante(n, clipe({ canais: [{ osso: 'b.E', caminho: 'translacao', interpolacao: 'linear', tempos: [0, 2], valores: [[0, 0, 0], [0, 4, 0]] }] }), 2);
    for (const [v, p] of d.V) perto(p, [n.V.get(v)[0], n.V.get(v)[1] + 2, n.V.get(v)[2]]);
  });

  it('o que repete dá a volta, o que não repete fica na ponta', () => {
    const volta = clipe({ repete: true, canais: [{ osso: 'a', caminho: 'translacao', interpolacao: 'linear', tempos: [0, 1, 2], valores: [[0, 0, 0], [1, 0, 0], [0, 0, 0]] }] });
    perto(poseDoClipe(esq(), volta, 2.5).posicoes.get('a'), [0.5, 0, 0]);
    perto(poseDoClipe(esq(), clipe(), 9).posicoes.get('a'), [3, 0, 0]);
  });

  const ESQ_DO_CLIPE = { ...ESQ, cadeias: { perna: { ossos: ['b.E'] } }, apoios: { pe: { cadeia: 'perna', pontos: { calcanhar: [0, 0, 0] } } } };
  const bom = () => clipe({
    velocidade: [0, 0, 1], fase: { pe: 0.5 }, contatos: [{ apoio: 'pe', ponto: 'calcanhar', de: 0, ate: 1, arrasta: false }],
    eventos: [{ nome: 'passo', tempo: 2 }], comanda: ['perna', 'a'], saiDe: 'parado', voltaA: 'parado', deslocamento: [[0, [0, 0, 0]], [2, [0, 0, 1]]],
  });
  const com = (mudar) => { const c = bom(); mudar(c); return c; };
  const giro = (c) => c.canais[0];

  it('aceita o clipe com todos os campos preenchidos, contra o esqueleto que o núcleo resolve', () => {
    const e = roda([cubo], ESQ_DO_CLIPE).esqueleto;
    const c = bom();
    expect(validarClipe(c, e)).toBe(c);
  });

  it.each([
    ['campo desconhecido', (c) => { c.ritmo = 1; }, /desconhecido "ritmo"/],
    ['campo que falta', (c) => { delete c.eventos; }, /falta o campo "eventos"/],
    ['campo que falta no canal', (c) => { delete giro(c).interpolacao; }, /falta o campo "interpolacao"/],
    ['outro esqueleto', (c) => { c.esqueleto = 'outro'; }, /"outro"/],
    ['duração zero', (c) => { c.duracao = 0; }, /duracao .* veio 0/],
    ['repete que não é lógico', (c) => { c.repete = 1; }, /repete .* veio 1/],
    ['velocidade texto', (c) => { c.velocidade = 'rapido'; }, /velocidade .*rapido/],
    ['fase de apoio inexistente', (c) => { c.fase = { fantasma: 0 }; }, /"fantasma"/],
    ['fase fora de 0 a 1', (c) => { c.fase = { pe: 7 }; }, /fase\["pe"\] .* veio 7/],
    ['osso inexistente', (c) => { giro(c).osso = 'x'; }, /"x"/],
    ['interpolação desconhecida', (c) => { giro(c).interpolacao = 'suave'; }, /interpolacao "suave"/],
    ['tempo que desce', (c) => { giro(c).tempos = [2, 0]; }, /os tempos sobem/],
    ['tempos iguais em precisão simples', (c) => { c.duracao = 101; giro(c).tempos = [100, 100.000001]; }, /precisão simples; tempos\[1\] 100\.000001/],
    ['rotação sem norma 1', (c) => { giro(c).valores[1] = [0, 0, 1, 1]; }, /norma 1/],
    ['sinal trocado', (c) => { giro(c).valores[1] = giro(c).valores[1].map((x) => 0 - x); }, /sinal trocado/],
    ['emenda aberta', (c) => { c.repete = true; }, /último valor/],
    ['sem canal nenhum', (c) => { c.canais = []; }, /chave em 0/],
    ['nenhum canal de 0 a duracao', (c) => { c.duracao = 3; }, /chave em 0 e outra em duracao \(3\)/],
    ['contato em apoio inexistente', (c) => { c.contatos[0].apoio = 'mao'; }, /"mao"/],
    ['contato em ponto inexistente', (c) => { c.contatos[0].ponto = 'dedo'; }, /"dedo"/],
    ['contato fora do clipe', (c) => { c.contatos[0].ate = 9; }, /ate .* veio 9/],
    ['contato que termina antes de começar', (c) => { c.contatos[0].ate = 0; }, /não vem depois/],
    ['contato sem arrasta', (c) => { delete c.contatos[0].arrasta; }, /"arrasta"/],
    ['evento fora do clipe', (c) => { c.eventos[0].tempo = 99; }, /eventos\[0\]\.tempo .* veio 99/],
    ['comanda inexistente', (c) => { c.comanda = ['nada']; }, /"nada"/],
    ['comanda de tipo errado', (c) => { c.comanda = 'perna'; }, /comanda .* lista/],
    ['saiDe número', (c) => { c.saiDe = 3; }, /saiDe .* veio 3/],
    ['voltaA vazio', (c) => { c.voltaA = ''; }, /voltaA/],
    ['deslocamento texto', (c) => { c.deslocamento = 'x'; }, /deslocamento .* lista/],
    ['deslocamento fora de ordem', (c) => { c.deslocamento[1][0] = 0; }, /fora de ordem/],
    ['deslocamento sem vetor', (c) => { c.deslocamento[1][1] = [0, 0]; }, /deslocamento\[1\]\[1\]/],
  ])('recusa %s, com o campo e o valor', (_, mudar, mensagem) => {
    expect(() => validarClipe(com(mudar), ESQ_DO_CLIPE)).toThrow(mensagem);
  });
});

describe('o peso na solda do espelho, no arranja, no pesar e no subtrair', () => {
  const metade = ['transladar', { d: [0.5, 0, 0] }];
  const dosLados = (n, x) => [...usados(n)].filter((v) => n.V.get(v)[0] === x);

  it('espelha: o vértice soldado no plano fica com a média dos dois lados', () => {
    const semFace = ['apagaFace', { sel: { origem: { op: 'cubo', id: 1 }, onde: { extremo: { eixo: 'x', lado: 'min' } } } }];
    const n = roda([['cubo', { origemId: 1, lado: 1 }], metade, pesar('b.E', [0, 1, 2, 3, 4, 5, 6, 7]), semFace, ['espelha', { eixo: 'x' }]]);
    expect(dosLados(n, 0).length).toBe(4);
    for (const v of dosLados(n, 0)) expect([fracao(n, v, 'b.E'), fracao(n, v, 'b.D')]).toEqual([0.5, 0.5]);
    for (const v of dosLados(n, 1)) expect(fracao(n, v, 'b.E')).toBe(1);
    for (const v of dosLados(n, -1)) expect(fracao(n, v, 'b.D')).toBe(1);
    expect(n.avisos).toEqual([]);
  });

  it('espelha em x de osso sem par avisa e não recusa; com par ou em outro eixo, sem aviso', () => {
    const faz = (osso, eixo) => roda([cubo, ['transladar', { d: [1, 0, 1] }], pesar(osso, todos), ['espelha', { eixo }]]);
    expect(faz('a', 'x').avisos.map((v) => [v.op, v.ref])).toEqual([['espelha', 'a']]);
    expect(faz('a', 'x').orfaos).toEqual([]);
    expect(faz('b.E', 'x').avisos).toEqual([]);
    expect(faz('a', 'z').avisos).toEqual([]);
  });

  it('arranja leva o peso do vértice de origem', () => {
    const n = roda([['cubo', { origemId: 1, lado: 1 }], pesar('b.E', todos), ['arranja', { modo: 'linear', total: 3, d: [2, 0, 0], origemId: 9, derivaDe: { op: 'cubo', id: 1 }, sel: { origem: { op: 'cubo', id: 1 } } }]]);
    expect(n.orfaos).toEqual([]);
    expect(usados(n).size).toBe(24);
    for (const v of usados(n)) expect(fracao(n, v, 'b.E')).toBe(1);
  });

  it('a recusa diz o passo que criou os vértices', () => {
    expect(() => roda([cubo, pesar('a', todos), ['cubo', { id: 2000, origemId: 31, lado: 1 }]])).toThrow(/criados no passo 2 \(cubo\)/);
  });

  it('pesar acumula; com substitui apaga o que havia; substitui que não é lógico não entra', () => {
    const troca = (substitui) => roda([cubo, pesar('a', todos), ['pesar', { osso: 'b.E', vs: todos, peso: 1, ...(substitui === undefined ? {} : { substitui }) }]]);
    expect(fracao(troca(), 0, 'a')).toBe(0.5);
    expect(fracao(troca(false), 0, 'a')).toBe(0.5);
    expect([...troca(true).pesos.get(0)]).toEqual([['b.E', 1]]);
    const errado = troca('sim');
    expect(errado.orfaos.map((o) => o.motivo).join()).toMatch(/substitui/);
    expect(errado.pesos.get(0).has('b.E')).toBe(false);
  });

  const par = [['cubo', { origemId: 1, lado: 1 }], ['cubo', { origemId: 2, lado: 0.6, em: [0.5, 0.3, 0.2] }]];
  const sel = (id) => ({ origem: { op: 'cubo', id } });
  const tirar = ['subtrair', { origemId: 9, solidos: [sel(1), sel(2)] }];

  it('subtrair com ferramenta sem peso: a parede do vão herda da borda', () => {
    for (const passos of [[...par, ['pesar', { osso: 'b.E', sel: sel(1), peso: 1 }], tirar], [par[0], pesar('b.E', todos), par[1], tirar]]) {
      const n = roda(passos);
      expect(n.orfaos).toEqual([]);
      expect(usados(n).size).toBe(16);
      for (const v of usados(n)) expect(fracao(n, v, 'b.E')).toBeCloseTo(1, 12);
    }
  });

  it('subtrair de peça sem peso continua recusado, e unir com sólido sem peso também', () => {
    expect(() => roda([...par, ['pesar', { osso: 'b.E', sel: sel(2), peso: 1 }], tirar])).toThrow(/sem peso/);
    expect(() => roda([...par, ['pesar', { osso: 'b.E', sel: sel(1), peso: 1 }], ['unir', { origemId: 9, solidos: [sel(1), sel(2)] }]])).toThrow(/sem peso/);
  });
});

describe('ANIMACOES move só parte rígida', () => {
  const anim = (trilha) => montarAnimar({ x: { trilhas: [{ canal: 'rotZ', chaves: [[0, 0]], ...trilha }] } }, [null], {}, esq());

  it('recusa a trilha que aponta um osso, por `parte` ou por `osso`, e indica o clipe', () => {
    expect(() => anim({ parte: 'b.E' })).toThrow(/osso 'b\.E'.*modelar\.clipe@1/);
    expect(() => anim({ osso: 'a' })).toThrow(/osso 'a'/);
    expect(anim({ parte: 'tampa' })).toBeTypeOf('function');
  });
});
