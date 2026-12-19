/* lacos-pelas-vistas.test.mjs — os laços tirados de três vistas: a ponta acompanha a planta em toda altura, a gaiola por laços os aceita e
   as entradas que não dão laço são recusadas com a medida. O sólido pelas vistas, num gabinete de máquina: fechado, de faces nomeadas,
   com a sombra em cada vista igual à entrada, e a mutação plantada reprovada pelo nome do trecho; o canto cortado pelo plano de três
   pontos nomeados, com a face nova no plano e com o nome do corte; e a sombra sem o anel de largura quase nula de uma fenda de
   0,008 mm, com a fenda de 2 mm como controle. */
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { gaiolaPorLacos } from './gaiola-por-lacos.js';
import { lacosPelasVistas, solidoPelasVistas } from './lacos-pelas-vistas.js';
import { distanciaALinha, fidelidadeDasVistas } from '../../tools/modelar/prancha/prancha-contra-contornos.mjs';
import { nucleo } from './nucleo.js';

/* um capô: a ponta do fim tem um bico (640 a 300 de altura) e recua no alto; a planta arredonda o fim em 200 mm */
const LADO = [[0, 0], [600, 0], [640, 300], [560, 500], [0, 500]];
const PERFIL = [[0, 480], [380, 500], [500, 420]];
const PLANTA = [[-500, 0], [500, 0], [500, 440], [300, 600], [0, 640], [-300, 600], [-500, 440]];
const ESTACOES = [0, 150, 300, 400, 480, 500];
const vistas = (mais = {}) => ({ lado: LADO, perfil: PERFIL, planta: PLANTA, estacoes: ESTACOES, ...mais });
const doCentro = (trecho) => trecho.reduce((m, p) => (Math.abs(p[0]) < Math.abs(m[0]) ? p : m));
const emLateral = (trecho, l) => trecho.reduce((m, p) => (Math.abs(p[0] - l) < Math.abs(m[0] - l) ? p : m));

describe('lacosPelasVistas', () => {
  it('a ponta do fim acompanha a planta: o recuo de cada lateral é o mesmo em toda altura', () => {
    const { lacos } = lacosPelasVistas(vistas({ perfil: [[0, 480], [500, 480]] }));
    const fimDoLado = [600, 620, 640, 600, 568, 560];
    lacos.forEach((laco, r) => {
      expect(laco.em).toBe(ESTACOES[r]);
      expect(doCentro(laco.trechos.fim)[1]).toBeCloseTo(fimDoLado[r], 1);
      /* a planta fica 37,3 mm aquém da ponta em l = 280 (40 * 280/300) e 184 mm em l = 480 (640 menos 440 + 160 * 20/200) */
      expect(doCentro(laco.trechos.fim)[1] - emLateral(laco.trechos.fim, 280)[1]).toBeCloseTo(37.33, 1);
      expect(doCentro(laco.trechos.fim)[1] - emLateral(laco.trechos.fim, 480)[1]).toBeCloseTo(184, 1);
      /* o início da planta é reto, e o laço começa em c = 0 em toda a largura */
      for (const p of laco.trechos.inicio) expect(p[1]).toBeCloseTo(0, 3);
    });
  });

  it("com cantos 'fixos' o canto da planta fica no lugar em toda altura e só o meio da ponta acompanha a silhueta", () => {
    const { lacos } = lacosPelasVistas(vistas({ perfil: [[0, 500], [500, 500]], cantos: 'fixos' }));
    const fimDoLado = [600, 620, 640, 600, 568, 560];
    lacos.forEach((laco, r) => {
      expect(doCentro(laco.trechos.fim)[1]).toBeCloseTo(fimDoLado[r], 1);
      /* o canto da planta está a 200 mm do extremo dela (640): fica em 440 em toda altura */
      expect(laco.trechos.fim[0][1]).toBeCloseTo(440, 0);
    });
    /* a silhueta 250 mm aquém do extremo, mais que os 200 do canto: a ponta fica reta */
    const reto = lacosPelasVistas(vistas({ lado: [[0, 0], [640, 0], [640, 250], [390, 250], [390, 500], [0, 500]], perfil: [[0, 500], [500, 500]],
      cantos: 'fixos', estacoes: [0, 200, 300, 500] })).lacos[3].trechos.fim;
    for (const p of reto) expect(p[1]).toBeCloseTo(390, 3);
    /* extremos troca a referência: o corpo que fica 100 mm aquém de um maior usa o extremo dele, e o recuo cai à metade */
    const menor = lacosPelasVistas(vistas({ lado: [[300, 0], [540, 0], [540, 500], [300, 500]], perfil: [[0, 500], [500, 500]], cantos: 'fixos',
      extremos: { fim: 640 }, estacoes: [0, 500] })).lacos[0].trechos.fim;
    expect(doCentro(menor)[1]).toBeCloseTo(540, 1);
    expect(menor[0][1]).toBeCloseTo(540 - 200 * 0.5, 0);
    expect(() => lacosPelasVistas(vistas({ cantos: 'soltos' }))).toThrow("cantos é 'acompanham' ou 'fixos'");
  });

  it('a meia largura de cada laço é a do perfil na altura dele', () => {
    const { lacos, meiaPlanta } = lacosPelasVistas(vistas());
    expect(meiaPlanta).toBe(500);
    const meias = lacos.map((laco) => Math.max(...laco.trechos.fim.map((p) => p[0])));
    [480, 487.9, 495.8, 486.7, 433.3, 420].forEach((w, r) => expect(meias[r]).toBeCloseTo(w, 1));
  });

  it('os laços fecham e entram em gaiolaPorLacos sem aviso, e a subdivisão sai fechada', () => {
    const { meiaPlanta, avisos, ...lacos } = lacosPelasVistas(vistas());
    expect(avisos).toEqual([]);
    for (const laco of lacos.lacos) {
      const nomes = ['inicio', 'direita', 'fim', 'esquerda'];
      nomes.forEach((n, i) => {
        const trecho = laco.trechos[n];
        const seguinte = laco.trechos[nomes[(i + 1) % 4]];
        expect(trecho[trecho.length - 1]).toEqual(seguinte[0]);
      });
    }
    const g = gaiolaPorLacos({ nome: 'capo', eixo: 'y', ...lacos });
    expect(g.avisos).toEqual([]);
    const neutro = nucleo([['subdivisao', { origemId: 1, ...g.passo, niveis: 1 }]], g.pontos, {}, {}, null, []);
    const arestas = new Map();
    for (const f of neutro.F.values()) for (let k = 0; k < f.vs.length; k += 1) {
      const a = f.vs[k]; const b = f.vs[(k + 1) % f.vs.length];
      const chave = a < b ? `${a}-${b}` : `${b}-${a}`;
      arestas.set(chave, (arestas.get(chave) ?? 0) + 1);
    }
    expect([...arestas.values()].every((n) => n === 2)).toBe(true);
  });

  it('no laço curto os recuos encolhem por igual e a altura vai aos avisos', () => {
    /* uma aba de 60 mm de comprimento sob um corpo de 600: os recuos da planta (200 mm no canto) não cabem nela */
    const lado = [[540, 0], [600, 0], [600, 200], [0, 200], [0, 150], [540, 150]];
    const r = lacosPelasVistas({ lado, perfil: [[0, 480], [200, 480]], planta: PLANTA.map(([l, c]) => [l, c - 40]), estacoes: [0, 100, 160, 200] });
    expect(r.avisos).toHaveLength(2);
    expect(r.avisos[0]).toContain('na altura 0 mm o intervalo (60 mm) é curto');
    const aba = r.lacos[0].trechos;
    expect(aba.direita[1][1] - aba.direita[0][1]).toBeCloseTo(2, 3);
    expect(Math.min(...aba.fim.map((p) => p[1]))).toBeGreaterThan(540);
  });

  it("com curto: 'fim' a aba de 60 mm acompanha a planta curva e mede 60 em toda a lateral, sem aviso; 'inicio' é o espelho", () => {
    const lado = [[540, 0], [600, 0], [600, 200], [0, 200], [0, 150], [540, 150]];
    const planta = PLANTA.map(([l, c]) => [l, c - 40]);
    const r = lacosPelasVistas({ lado, perfil: [[0, 480], [200, 480]], planta, estacoes: [0, 100, 160, 200], curto: 'fim' });
    expect(r.avisos).toEqual([]);
    for (const laco of r.lacos.slice(0, 2)) {
      const { inicio, fim } = laco.trechos;
      const fimNaOrdem = [...fim].reverse();
      inicio.forEach(([l, c], i) => { expect(fimNaOrdem[i][0]).toBe(l); expect(fimNaOrdem[i][1] - c).toBeCloseTo(60, 9); });
      /* o fim é o da planta: 600 no centro e 400 no canto (o recuo de 184 mm em l = 480) */
      expect(doCentro(fim)[1]).toBeCloseTo(600, 6);
      expect(emLateral(fim, 480)[1]).toBeCloseTo(600 - 184, 1);
      expect(laco.trechos.direita[1][1] - laco.trechos.direita[0][1]).toBeCloseTo(60, 9);
    }
    /* as alturas que não são curtas saem como no padrão */
    const padrao = lacosPelasVistas({ lado, perfil: [[0, 480], [200, 480]], planta, estacoes: [0, 100, 160, 200] });
    expect(r.lacos.slice(2)).toEqual(padrao.lacos.slice(2));
    /* o espelho: a aba no início, sob um corpo que vai até 600, com a planta arredondada no início */
    const espelho = (pts) => pts.map(([l, c]) => [l, 600 - c]);
    const ladoI = lado.map(([c, a]) => [600 - c, a]);
    const ri = lacosPelasVistas({ lado: ladoI, perfil: [[0, 480], [200, 480]], planta: espelho(planta), estacoes: [0, 100, 160, 200], curto: 'inicio' });
    expect(ri.avisos).toEqual([]);
    ri.lacos.forEach((laco, n) => {
      const fimNaOrdem = [...r.lacos[n].trechos.fim].reverse();
      laco.trechos.inicio.forEach(([l, c], i) => { expect(l).toBeCloseTo(fimNaOrdem[i][0], 9); expect(c).toBeCloseTo(600 - fimNaOrdem[i][1], 9); });
    });
    expect(() => lacosPelasVistas({ lado, perfil: [[0, 480], [200, 480]], planta, estacoes: [0, 200], curto: 'corta' })).toThrow("curto é 'encolhe', 'fim' ou 'inicio'");
  });

  it("o padrão de curto é 'encolhe' e dá a saída de antes do campo, byte a byte", () => {
    /* o sha256 do JSON da saída, tirado do código anterior ao campo curto: a aba do fim e uma aba no início, ambas curtas */
    const resumo = (r) => createHash('sha256').update(JSON.stringify(r)).digest('hex').slice(0, 16);
    const aba = { lado: [[540, 0], [600, 0], [600, 200], [0, 200], [0, 150], [540, 150]], perfil: [[0, 480], [200, 480]], planta: PLANTA.map(([l, c]) => [l, c - 40]), estacoes: [0, 100, 160, 200] };
    const base = { lado: [[0, 0], [60, 0], [60, 200], [600, 200], [600, 250], [0, 250]], perfil: [[0, 480], [250, 480]], planta: PLANTA, estacoes: [0, 100, 190, 250] };
    expect(resumo(lacosPelasVistas(aba))).toBe('09b6edc3d7cdd0f4');
    expect(resumo(lacosPelasVistas({ ...aba, curto: 'encolhe' }))).toBe('09b6edc3d7cdd0f4');
    expect(resumo(lacosPelasVistas(base))).toBe('c11264eb0b6480a6');
  });

  it('com centro 0 a saída é idêntica à de antes, byte a byte, e o corpo deslocado dá os mesmos laços somados do centro', () => {
    /* o sha256 do JSON da saída, tirado do código anterior ao campo centro, com os mesmos casos (o terceiro tem aviso de perfil) */
    const ANTES = ['a7ab0986ece6d1cf', 'c1d41ad8e14c6bb5', '4dada21f8d90cbc6'];
    const resumo = (r) => createHash('sha256').update(JSON.stringify(r)).digest('hex').slice(0, 16);
    [{}, { cantos: 'fixos', perfil: [[0, 500], [500, 500]] }, { perfil: [[0, 600], [500, 600]] }].forEach((mais, i) => {
      expect(resumo(lacosPelasVistas(vistas(mais)))).toBe(ANTES[i]);
      expect(resumo(lacosPelasVistas(vistas({ ...mais, centro: 0 })))).toBe(ANTES[i]);
      const deslocado = lacosPelasVistas(vistas({ ...mais, centro: 400, planta: PLANTA.map(([l, c]) => [l + 400, c]) }));
      const base = lacosPelasVistas(vistas(mais));
      expect(deslocado.avisos).toEqual(base.avisos);
      expect(deslocado.meiaPlanta).toBe(base.meiaPlanta);
      expect(deslocado.trechos).toEqual(base.trechos);
      deslocado.lacos.forEach((laco, r) => {
        for (const n of ['inicio', 'direita', 'fim', 'esquerda']) {
          const esperado = base.lacos[r].trechos[n];
          laco.trechos[n].forEach(([l, c], i) => { expect(l).toBeCloseTo(esperado[i][0] + 400, 9); expect(c).toBeCloseTo(esperado[i][1], 9); });
        }
      });
    });
    expect(() => lacosPelasVistas(vistas({ centro: 'meio' }))).toThrow('centro precisa ser um número');
  });

  it('a planta que não é simétrica em torno do centro declarado vai aos avisos com a medida', () => {
    /* a planta deslocada 20 mm sem declarar o centro: vai 520 mm para um lado e 480 para o outro */
    const r = lacosPelasVistas(vistas({ planta: PLANTA.map(([l, c]) => [l + 20, c]) }));
    expect(r.avisos).toEqual(['a planta não é simétrica em torno do centro 0 mm: vai 520 mm para um lado e 480 mm para o outro (o meio dela está em 20 mm); o laço vai do centro para os dois lados com a meia largura do perfil, e do lado mais curto a ponta fica a da borda da planta']);
    expect(r.meiaPlanta).toBe(520);
    /* o centro declarado a 30 mm do meio da planta */
    const torto = lacosPelasVistas(vistas({ centro: 430, planta: PLANTA.map(([l, c]) => [l + 400, c]) }));
    expect(torto.avisos[0]).toContain('em torno do centro 430 mm: vai 470 mm para um lado e 530 mm para o outro (o meio dela está em 400 mm)');
    /* a planta simétrica não avisa, com o centro em qualquer lugar */
    expect(lacosPelasVistas(vistas({ centro: -250, planta: PLANTA.map(([l, c]) => [l - 250, c]) })).avisos).toEqual([]);
  });

  it('recusa com a medida o que não dá laço', () => {
    expect(() => lacosPelasVistas(vistas({ estacoes: [0, 600] }))).toThrow('a estação 600 mm está fora da silhueta de lado, que vai de 0 a 500 mm');
    expect(() => lacosPelasVistas(vistas({ estacoes: [0, 300, 200] }))).toThrow('estacoes fora de ordem: 200 vem depois de 300');
    expect(() => lacosPelasVistas(vistas({ perfil: [[0, 480], [0, 500]] }))).toThrow('perfil fora de ordem');
    expect(() => lacosPelasVistas(vistas({ planta: [[0, 0], [1, 1]] }))).toThrow('planta precisa ser um polígono');
    /* um U deitado: a altura 250 corta a silhueta em dois intervalos */
    const u = [[0, 0], [600, 0], [600, 500], [400, 500], [400, 200], [200, 200], [200, 500], [0, 500]];
    expect(() => lacosPelasVistas(vistas({ lado: u, estacoes: [0, 250, 500] }))).toThrow('corta a silhueta de lado em mais de um intervalo');
    /* a silhueta que acaba em ponta: o laço do topo não tem comprimento */
    expect(() => lacosPelasVistas(vistas({ lado: [[0, 0], [600, 0], [300, 500]] }))).toThrow('menos que a espessuraMinima');
  });
});

/* um gabinete de máquina: a tampa inclinada sobe da frente para trás e acaba num patamar; a seção de frente tem os cantos de
   cima chanfrados, e a planta, os quatro cantos chanfrados. Nenhum conceito de objeto: vista, trecho e milímetro. */
const GABINETE = Object.freeze({
  lado: { trechos: { base: [[0, 0], [800, 0]], traseira: [[800, 0], [800, 700]], topo: [[800, 700], [650, 700]], tampa: [[650, 700], [0, 550]], frente: [[0, 550], [0, 0]] } },
  frente: { trechos: { base: [[-250, 0], [250, 0]], ladoDir: [[250, 0], [250, 660]], chanfroDir: [[250, 660], [210, 700]], topo: [[210, 700], [-210, 700]], chanfroEsq: [[-210, 700], [-250, 660]], ladoEsq: [[-250, 660], [-250, 0]] } },
  planta: { trechos: { frente: [[-190, 0], [190, 0]], chanfroFD: [[190, 0], [250, 60]], ladoDir: [[250, 60], [250, 740]], chanfroTD: [[250, 740], [190, 800]], traseira: [[190, 800], [-190, 800]], chanfroTE: [[-190, 800], [-250, 740]], ladoEsq: [[-250, 740], [-250, 60]], chanfroFE: [[-250, 60], [-190, 0]] } },
});
const gabinete = () => structuredClone(GABINETE);
/* os eixos do desenho de cada vista em [x, y, z] */
const EIXOS = { lado: [2, 1], frente: [0, 1], planta: [0, 2] };
const impressao = (s) => createHash('sha256').update(JSON.stringify([s.vertices, s.triangulos, s.faces])).digest('hex');

describe('solidoPelasVistas', () => {
  it('o gabinete sai fechado, de volume positivo, com cada face nomeada e no desenho do trecho que a nomeia', () => {
    const s = solidoPelasVistas(gabinete());
    expect(s.fechado).toBe(true);
    expect(s.arestasAbertas).toBe(0);
    expect(s.numeroDeTriangulos).toBe(40);
    expect(s.faces).toHaveLength(13);
    expect(s.semFace).toEqual([]);
    /* o volume pelos triângulos, com sinal, confere com o da interseção */
    let volume = 0;
    for (const [a, b, c] of s.triangulos.map((t) => t.map((k) => s.vertices[k]))) {
      volume += (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6;
    }
    expect(s.volume).toBeGreaterThan(0);
    expect(Math.abs(volume - s.volume) / s.volume).toBeLessThan(1e-6);
    /* toda face tem nome, e todo canto dela está, no desenho de cada vista que a nomeia, sobre o trecho de mesmo nome */
    for (const f of s.faces) {
      expect(f.nomes.length).toBeGreaterThan(0);
      const cantos = [...new Set(f.triangulos.flatMap((t) => s.triangulos[t]))].map((k) => s.vertices[k]);
      for (const nome of f.nomes) {
        const [vista, trecho] = nome.split('.');
        const linha = GABINETE[vista].trechos[trecho];
        for (const p of cantos) expect(distanciaALinha([p[EIXOS[vista][0]], p[EIXOS[vista][1]]], linha)).toBeLessThan(0.02);
      }
    }
    /* as faces de encontro: o chão é da base de lado e da base de frente, e a parede de cada lado, do lado da frente e do da planta */
    const nomes = s.faces.map((f) => f.nomes.join(' + '));
    expect(nomes).toEqual(expect.arrayContaining(['lado.base + frente.base', 'lado.topo + frente.topo', 'lado.frente + planta.frente',
      'lado.traseira + planta.traseira', 'frente.ladoDir + planta.ladoDir', 'frente.ladoEsq + planta.ladoEsq', 'lado.tampa', 'planta.chanfroFD']));
    expect(s.faceDoTriangulo).toHaveLength(s.numeroDeTriangulos);
    s.faceDoTriangulo.forEach((f, t) => expect(s.faces[f].triangulos).toContain(t));
  });

  it('a sombra do gabinete em cada vista fica a menos de 1 mm da entrada, trecho a trecho', () => {
    const s = solidoPelasVistas(gabinete());
    const r = fidelidadeDasVistas(GABINETE, s.projecoes);
    expect(r.falhas).toEqual([]);
    expect(r.ok).toBe(true);
    for (const v of r.vistas) {
      expect(v.trechos.map((t) => t.nome)).toEqual(Object.keys(GABINETE[v.vista].trechos));
      for (const t of v.trechos) expect(t.desvio).toBeLessThan(1);
      expect(v.silhueta).toEqual({ sobreposicao: 1, aneis: 1 });
    }
  });

  it('é determinístico: duas chamadas dão a mesma impressão', () => {
    expect(impressao(solidoPelasVistas(gabinete()))).toBe(impressao(solidoPelasVistas(gabinete())));
  });

  it('as mutações plantadas reprovam pelo nome do trecho', () => {
    /* a planta 20 mm mais curta atrás: a sombra de lado perde a traseira, e a frente do lado fica intacta */
    const curta = gabinete();
    curta.planta.trechos.chanfroTD[1][1] = 780;
    curta.planta.trechos.traseira = [[190, 780], [-190, 780]];
    curta.planta.trechos.chanfroTE[0][1] = 780;
    const r = fidelidadeDasVistas(gabinete(), solidoPelasVistas(curta).projecoes);
    const lado = Object.fromEntries(r.vistas.find((v) => v.vista === 'lado').trechos.map((t) => [t.nome, t]));
    expect(r.ok).toBe(false);
    expect(lado.traseira).toMatchObject({ desvio: 20, ok: false });
    expect(lado.frente).toMatchObject({ desvio: 0, ok: true });
    expect(r.falhas.some((f) => f.startsWith('lado.traseira: desvio de 20 mm'))).toBe(true);
    /* a sombra com um canto novo no meio da tampa, 3 mm acima (2,9 mm na normal da tampa inclinada): só a tampa reprova. A
       sombra simplificada não tem canto no meio da tampa, e o canto entra entre as duas pontas dela */
    const s = solidoPelasVistas(gabinete());
    const torta = structuredClone(s.projecoes);
    const anel = torta.lado[0];
    const i = anel.findIndex(([c, a]) => Math.abs(c - 650) < 1e-6 && Math.abs(a - 700) < 1e-6);
    const j = anel.findIndex(([c, a]) => Math.abs(c) < 1e-6 && Math.abs(a - 550) < 1e-6);
    expect(Math.abs(i - j) % (anel.length - 2)).toBe(1);
    anel.splice(Math.max(i, j) === anel.length - 1 && Math.min(i, j) === 0 ? anel.length : Math.max(i, j), 0, [450, 550 + 150 * (450 / 650) + 3]);
    const t = fidelidadeDasVistas(GABINETE, torta);
    expect(t.falhas).toHaveLength(1);
    expect(t.falhas[0]).toMatch(/^lado\.tampa: desvio de 2\.9\d mm/);
  });

  it('recusa com a medida as vistas que não fecham ou não se encontram', () => {
    const aberta = gabinete();
    aberta.lado.trechos.tampa = [[650, 700], [0, 540]];
    expect(() => solidoPelasVistas(aberta)).toThrow('lado: o trecho tampa acaba a 10 mm do começo de frente');
    const longe = gabinete();
    longe.planta.trechos = Object.fromEntries(Object.entries(longe.planta.trechos).map(([k, pts]) => [k, pts.map(([l, c]) => [l, c + 5000])]));
    expect(() => solidoPelasVistas(longe)).toThrow('as três vistas não têm volume em comum');
    expect(() => solidoPelasVistas({ lado: GABINETE.lado, frente: GABINETE.frente })).toThrow('planta: esperado { trechos');
  });
});

/* o canto de trás, à direita e no alto do gabinete, cortado pelo plano dos três pontos em que as arestas dele chegam; a ordem
   é anti-horária vista de fora do canto */
const CORTE = Object.freeze({ nome: 'cantoTD', pontos: [['naTraseira', [190, 560, 800]], ['noLado', [250, 700, 640]], ['noTopo', [100, 700, 800]]] });
const doPlano = ({ pontos }) => {
  const [p, q, r] = pontos.map(([, ponto]) => ponto);
  const u = q.map((c, k) => c - p[k]);
  const w = r.map((c, k) => c - p[k]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const t = Math.hypot(...n);
  return (x) => (n[0] * (x[0] - p[0]) + n[1] * (x[1] - p[1]) + n[2] * (x[2] - p[2])) / t;
};

describe('solidoPelasVistas com cortes por plano', () => {
  it('o canto cortado cai no plano: a face nova fica nele, leva o nome do corte, e nenhum vértice fica do lado de fora', () => {
    const inteiro = solidoPelasVistas(gabinete());
    const s = solidoPelasVistas({ ...gabinete(), cortes: [structuredClone(CORTE)] });
    const fora = doPlano(CORTE);
    /* o controle: sem o corte, o canto passa 35 mm do plano para fora */
    expect(Math.max(...inteiro.vertices.map(fora))).toBeGreaterThan(30);
    expect(s.fechado).toBe(true);
    expect(s.arestasAbertas).toBe(0);
    expect(s.semFace).toEqual([]);
    expect(s.volume).toBeLessThan(inteiro.volume);
    /* todo vértice do sólido, e não só os três pontos, fica do lado de dentro do plano */
    for (const v of s.vertices) expect(fora(v)).toBeLessThan(0.02);
    const cortadas = s.faces.filter((f) => f.nomes.includes('corte.cantoTD'));
    expect(cortadas).toHaveLength(1);
    expect(cortadas[0].nomes).toEqual(['corte.cantoTD']);
    expect(cortadas[0].area).toBeGreaterThan(1000);
    const cantos = [...new Set(cortadas[0].triangulos.flatMap((t) => s.triangulos[t]))].map((k) => s.vertices[k]);
    expect(cantos.length).toBeGreaterThanOrEqual(3);
    for (const p of cantos) expect(Math.abs(fora(p))).toBeLessThan(0.02);
    /* as outras faces continuam com o nome do trecho de vista */
    expect(s.faces.filter((f) => f !== cortadas[0]).every((f) => f.nomes.every((n) => /^(lado|frente|planta)\./.test(n)))).toBe(true);
    expect(s.areaPorTrecho['corte.cantoTD']).toBe(cortadas[0].area);
  });

  it('é determinístico com o corte, e o corte que não alcança o sólido vai a semFace', () => {
    const com = () => solidoPelasVistas({ ...gabinete(), cortes: [structuredClone(CORTE)] });
    expect(impressao(com())).toBe(impressao(com()));
    const longe = { nome: 'longe', pontos: [['a', [0, 5000, 0]], ['b', [0, 5000, 100]], ['c', [100, 5000, 0]]] };
    const s = solidoPelasVistas({ ...gabinete(), cortes: [longe] });
    expect(s.semFace).toEqual(['corte.longe']);
    const inteiro = solidoPelasVistas(gabinete());
    expect(s.volume).toBeCloseTo(inteiro.volume, 0);
    expect(s.faces.map((f) => f.nomes)).toEqual(inteiro.faces.map((f) => f.nomes));
  });

  it('recusa com a medida o corte de pontos numa reta, o nome repetido e o plano que tira o sólido inteiro', () => {
    const reta = { nome: 'torto', pontos: [['a', [0, 0, 0]], ['b', [100, 100, 100]], ['c', [200, 200, 200.0001]]] };
    expect(() => solidoPelasVistas({ ...gabinete(), cortes: [reta] })).toThrow(/^solidoPelasVistas: corte torto: os pontos a, b, c estão numa reta \(o triângulo deles tem altura de 0 mm, até 0,001\)/);
    expect(() => solidoPelasVistas({ ...gabinete(), cortes: [{ nome: 'dois', pontos: [['a', [0, 0, 0]], ['b', [1, 0, 0]]] }] })).toThrow('corte dois: esperados três pontos nomeados');
    expect(() => solidoPelasVistas({ ...gabinete(), cortes: [CORTE, CORTE] })).toThrow('o nome cantoTD já foi usado');
    const tudo = { nome: 'tudo', pontos: [['a', [0, 5000, 0]], ['b', [100, 5000, 0]], ['c', [0, 5000, 100]]] };
    expect(() => solidoPelasVistas({ ...gabinete(), cortes: [tudo] })).toThrow('corte tudo: o plano de a, b, c tira o sólido inteiro');
  });

  it('recusa o nome com ponto, o ponto repetido e os pontos fora da lista de pares', () => {
    const [p, q, r] = CORTE.pontos;
    expect(() => solidoPelasVistas({ ...gabinete(), cortes: [{ ...CORTE, nome: 'canto.td' }] })).toThrow(/cortes\[0\]: esperado um nome de texto sem ponto/);
    expect(() => solidoPelasVistas({ ...gabinete(), cortes: [{ ...CORTE, pontos: [['na.traseira', p[1]], q, r] }] })).toThrow('corte cantoTD: o ponto "na.traseira" precisa de nome de texto sem ponto');
    expect(() => solidoPelasVistas({ ...gabinete(), cortes: [{ ...CORTE, pontos: [p, ['naTraseira', q[1]], r] }] })).toThrow('o nome de ponto naTraseira aparece duas vezes');
    expect(() => solidoPelasVistas({ ...gabinete(), cortes: [{ ...CORTE, pontos: Object.fromEntries(CORTE.pontos) }] })).toThrow('corte cantoTD: esperados três pontos nomeados, na ordem do sentido');
  });

  it('o corte que deixa sem face um trecho que tinha face é recusado dizendo o corte e o trecho; o de um corte anterior também', () => {
    /* o controle: no sentido certo nada perde face */
    expect(solidoPelasVistas({ ...gabinete(), cortes: [structuredClone(CORTE)] }).semFace).toEqual([]);
    const [p, q, r] = CORTE.pontos;
    expect(() => solidoPelasVistas({ ...gabinete(), cortes: [{ ...CORTE, pontos: [p, r, q] }] }))
      .toThrow(/^solidoPelasVistas: corte cantoTD: o plano de naTraseira, noTopo, noLado deixa sem face o trecho [a-z]+\.[A-Za-z]+ \([\d,]+ mm² antes do corte\).* confira o sentido dos pontos/);
    /* o segundo corte, paralelo ao primeiro e mais para dentro, leva a face inteira do primeiro */
    const dentro = { nome: 'maisDentro', pontos: CORTE.pontos.map(([nome, [x, y, z]]) => [nome, [x - 40, y - 40, z - 40]]) };
    expect(() => solidoPelasVistas({ ...gabinete(), cortes: [structuredClone(CORTE), dentro] })).toThrow(/corte maisDentro: .*deixa sem face o trecho corte\.cantoTD/);
  });
});

/* um bloco com uma fenda transversal: a frente estreita a lateral a 10 mm numa faixa de altura, e a planta a começa em 20 mm numa
   faixa do comprimento; onde as duas faixas se cruzam o sólido não tem lateral, e a sombra de lado ganha um furo da altura da faixa */
const fenda = (largura) => ({
  lado: { trechos: { base: [[0, 0], [100, 0]], fundo: [[100, 0], [100, 100]], topo: [[100, 100], [0, 100]], frente: [[0, 100], [0, 0]] } },
  frente: { trechos: { base: [[0, 0], [30, 0]], lado: [[30, 0], [30, 50]], fendaBaixo: [[30, 50], [10, 50]], fendaFundo: [[10, 50], [10, 50 + largura]],
    fendaCima: [[10, 50 + largura], [30, 50 + largura]], ladoAlto: [[30, 50 + largura], [30, 100]], topo: [[30, 100], [0, 100]], outro: [[0, 100], [0, 0]] } },
  planta: { trechos: { frente: [[0, 0], [30, 0]], lado: [[30, 0], [30, 100]], fundo: [[30, 100], [0, 100]], outroAlto: [[0, 100], [0, 60]],
    recuoAlto: [[0, 60], [20, 60]], recuo: [[20, 60], [20, 40]], recuoBaixo: [[20, 40], [0, 40]], outro: [[0, 40], [0, 0]] } },
});

describe('solidoPelasVistas: a sombra simplificada', () => {
  it('a fenda de 0,008 mm, duas faces na mesma reta da vista de lado, não deixa anel na sombra; a de 2 mm deixa o furo', () => {
    const fina = solidoPelasVistas(fenda(0.008));
    expect(fina.fechado).toBe(true);
    /* a fenda está no sólido: há vértices nas duas alturas dela */
    const alturas = new Set(fina.vertices.map((v) => v[1]));
    expect(alturas.has(50) && alturas.has(50.008)).toBe(true);
    expect(fina.projecoes.lado).toEqual([[[100, 100], [0, 100], [0, 0], [100, 0]]]);
    /* o controle: com 2 mm o furo é forma, e fica como segundo anel, de 20 por 2 mm */
    const larga = solidoPelasVistas(fenda(2));
    expect(larga.projecoes.lado).toHaveLength(2);
    const furo = larga.projecoes.lado.find((anel) => anel.length === 4 && anel.every(([c]) => c >= 40 && c <= 60));
    expect(furo.map(([, a]) => a).sort((a, b) => a - b)).toEqual([50, 50, 52, 52]);
    for (const v of ['frente', 'planta']) expect(fina.projecoes[v]).toHaveLength(1);
  });
});

/* Revisão adversarial dos cortes (2026-12-19). Os três casos abaixo descrevem o comportamento que se espera e FALHAM no código de
   8a063e1b1: o corte com os pontos ao contrário é aceito e devolve o canto no lugar da caixa, e a ordem das chaves, que carrega o
   sentido, muda quando o nome dos pontos é número. */
describe('solidoPelasVistas: o corte com o sentido trocado (revisão adversarial)', () => {
  const caixa = (cortes) => solidoPelasVistas({
    lado: { trechos: { base: [[0, 0], [800, 0]], fundo: [[800, 0], [800, 700]], tampa: [[800, 700], [0, 700]], frente: [[0, 700], [0, 0]] } },
    frente: { trechos: { base: [[-250, 0], [250, 0]], dir: [[250, 0], [250, 700]], tampa: [[250, 700], [-250, 700]], esq: [[-250, 700], [-250, 0]] } },
    planta: { trechos: { frente: [[-250, 0], [250, 0]], dir: [[250, 0], [250, 800]], fundo: [[250, 800], [-250, 800]], esq: [[-250, 800], [-250, 0]] } },
    cortes,
  });
  /* o canto de cima, do lado direito e do fundo, a 100 mm de cada aresta: a normal de (naTampa, noLado, noFundo) aponta para fora */
  const [naTampa, noLado, noFundo] = [[150, 700, 800], [250, 600, 800], [250, 700, 700]];

  it('o controle: no sentido certo o corte tira só o canto, e as seis faces da caixa seguem com face', () => {
    const s = caixa([{ nome: 'canto', pontos: [['naTampa', naTampa], ['noLado', noLado], ['noFundo', noFundo]] }]);
    expect(s.volume / 1e6).toBeCloseTo(280 - 1 / 6, 3);
    expect(s.semFace).toEqual([]);
  });

  it('os pontos ao contrário, que deixam 0,06% do sólido e seis trechos sem face, são recusados dizendo o sentido', () => {
    expect(() => caixa([{ nome: 'canto', pontos: [['naTampa', naTampa], ['noFundo', noFundo], ['noLado', noLado]] }])).toThrow(/sentido/);
  });

  it('o sentido não depende de o nome do ponto ser número: as chaves 10, 9 e 8 valem na ordem escrita', () => {
    const s = caixa([{ nome: 'canto', pontos: [['10', naTampa], ['9', noLado], ['8', noFundo]] }]);
    expect(s.volume / 1e6).toBeCloseTo(280 - 1 / 6, 3);
  });
});
