/* Testes de medidas-nomeadas: a conta das medidas, a calibração por âncoras com resíduo, a escala por eixo, a faixa de perspectiva e o aviso do
 * espelho, tudo com dados sintéticos, sem foto e sem bancada. Vista "direita": u = -z (a frente fica à esquerda), v = y, profundidade = x. */
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { comoCLI, lerConfiguracao, medirSemImagem } from './comparar-lado.mjs';
import { ErroDeMedida, ajustarEscala, avisosDaConfiguracao, calcularMedidas, palavraDaDiferenca, projetarNaVista, relatoDeMedidas, valorDaMedida } from './medidas-nomeadas.mjs';

const perto = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;

/* o carro sintético: três âncoras em mm (x lateral, y altura, z comprimento) e a foto ortográfica delas a 0,5 px/mm, y do px para baixo */
const ANCORAS_MM = [
  { nome: 'roda da frente', modelo: [700, 300, 1200] },
  { nome: 'roda de trás', modelo: [700, 300, -1200] },
  { nome: 'topo', modelo: [0, 1300, -1200] },
];
const ESCALA = 0.5;
const paraPx = ([, y, z]) => [800 - z * ESCALA, 900 - y * ESCALA];
const comAncoras = (extra = {}) => ({
  vista: 'direita', espelhar: null,
  regua: { referencia: [paraPx(ANCORAS_MM[0].modelo), paraPx(ANCORAS_MM[1].modelo)], modelo: [ANCORAS_MM[0].modelo, ANCORAS_MM[1].modelo] },
  ancoras: ANCORAS_MM.map((a) => ({ nome: a.nome, modelo: a.modelo, referencia: paraPx(a.modelo) })),
  ...extra,
});
const medida = (nome, tipo, pontosMm, extra = {}) => ({ item: 1, nome, tipo, referencia: pontosMm.map(paraPx), modelo: pontosMm, ...extra });

describe('a conta de cada tipo de medida', () => {
  it('distância e desnível em mm, com a ordem dos pontos', () => {
    expect(valorDaMedida('distancia', null, [0, 0], [3, 4])).toBe(5);
    expect(valorDaMedida('desnivel', null, [0, 10], [5, 40])).toBe(30);
    expect(valorDaMedida('desnivel', null, [0, 40], [5, 10])).toBe(-30);
  });

  it('ângulo desde a horizontal: positivo se a reta sobe para a direita, e a ordem dos pontos não conta', () => {
    expect(perto(valorDaMedida('angulo', 'horizontal', [0, 0], [100, 100]), 45)).toBe(true);
    expect(perto(valorDaMedida('angulo', 'horizontal', [100, 100], [0, 0]), 45)).toBe(true);
    expect(perto(valorDaMedida('angulo', 'horizontal', [0, 100], [100, 0]), -45)).toBe(true);
  });

  it('ângulo desde a vertical: positivo se o alto pende para a direita, e uma vertical dá zero', () => {
    expect(valorDaMedida('angulo', 'vertical', [0, 0], [0, 80])).toBe(0);
    expect(perto(valorDaMedida('angulo', 'vertical', [0, 0], [10, 10]), 45)).toBe(true);
    expect(perto(valorDaMedida('angulo', 'vertical', [10, 0], [0, 10]), -45)).toBe(true);
    expect(perto(valorDaMedida('angulo', 'vertical', [0, 10], [10, 0]), -45)).toBe(true);
  });

  it('a palavra do crítico: maior, menor, alta, baixa, mais em pé, mais deitada', () => {
    expect(palavraDaDiferenca('distancia', null, 100, 150)).toBe('maior');
    expect(palavraDaDiferenca('distancia', null, 100, 60)).toBe('menor');
    expect(palavraDaDiferenca('desnivel', null, 100, 130)).toBe('alta');
    expect(palavraDaDiferenca('desnivel', null, 100, 70)).toBe('baixa');
    expect(palavraDaDiferenca('distancia', null, 100, 100.4)).toBe('igual');
    /* desde a vertical, menos ângulo é mais em pé; desde a horizontal, é o contrário */
    expect(palavraDaDiferenca('angulo', 'vertical', -48, -15)).toBe('mais em pé');
    expect(palavraDaDiferenca('angulo', 'vertical', 10, 40)).toBe('mais deitada');
    expect(palavraDaDiferenca('angulo', 'horizontal', 10, 40)).toBe('mais em pé');
    expect(palavraDaDiferenca('angulo', 'horizontal', 40, 10)).toBe('mais deitada');
    expect(palavraDaDiferenca('angulo', 'vertical', 20, -10)).toBe('mais em pé e inclinada para o outro lado');
  });
});

describe('projeção de eixo', () => {
  it('a vista direita põe a frente à esquerda, descarta x e dá a profundidade rumo à câmera', () => {
    expect(projetarNaVista([700, 300, 1200], 'direita')).toEqual({ u: -1200, v: 300, d: 700 });
    expect(projetarNaVista([700, 300, 1200], 'esquerda')).toEqual({ u: 1200, v: 300, d: -700 });
    expect(projetarNaVista([700, 300, 1200], 'direita', { espelhar: 'modelo' }).u).toBe(1200);
  });
});

describe('calibração por âncoras', () => {
  const pares = (erroNoTopo = 0) => ANCORAS_MM.map((a, i) => ({ nome: a.nome, px: paraPx(a.modelo), mm: [-a.modelo[2] + (i === 2 ? erroNoTopo : 0), a.modelo[1]] }));

  it('três âncoras coerentes dão a escala exata e resíduo nulo', () => {
    const c = ajustarEscala(pares());
    expect(perto(c.sx, 2, 1e-9)).toBe(true);
    expect(c.resumo.maximoMm).toBeLessThan(1e-6);
    expect(c.avisos).toEqual([]);
    expect(c.paraMm(...paraPx([0, 123, 456]))[0]).toBeCloseTo(-456, 6);
    expect(c.paraMm(...paraPx([0, 123, 456]))[1]).toBeCloseTo(123, 6);
  });

  it('uma âncora fora do lugar aparece no resíduo dela e do vão', () => {
    const c = ajustarEscala(pares(60));
    expect(c.resumo.maximoMm).toBeGreaterThan(20);
    expect(c.resumo.fracaoMaxima).toBeGreaterThan(0.01);
    expect(c.residuos.find((r) => r.nome === 'topo').mm).toBeGreaterThan(20);
    expect(c.avisos.join(' ')).toMatch(/resíduo máximo/);
  });

  it('a régua de dois pontos avisa que não prende a escala na direção perpendicular', () => {
    const c = ajustarEscala(pares().slice(0, 2));
    expect(perto(c.sx, 2, 1e-9)).toBe(true);
    expect(c.avisos.join(' ')).toMatch(/perpendicular/);
  });

  it('a escala por eixo recupera as duas escalas de uma imagem esticada, que a uniforme não conserva', () => {
    const esticada = ANCORAS_MM.map((a) => ({ nome: a.nome, px: [800 - a.modelo[2] * 0.5, 900 - a.modelo[1] * 0.25], mm: [-a.modelo[2], a.modelo[1]] }));
    const porEixo = ajustarEscala(esticada, { porEixo: true });
    expect(perto(porEixo.sx, 2, 1e-9)).toBe(true);
    expect(perto(porEixo.sy, 4, 1e-9)).toBe(true);
    expect(porEixo.resumo.maximoMm).toBeLessThan(1e-6);
    const uniforme = ajustarEscala(esticada);
    expect(uniforme.resumo.maximoMm).toBeGreaterThan(50);
  });

  it('a escala por eixo recusa âncoras todas na mesma linha, dizendo o conserto', () => {
    const mesmaLinha = [{ nome: 'a', px: [0, 5], mm: [0, 0] }, { nome: 'b', px: [100, 5], mm: [200, 0] }];
    expect(() => ajustarEscala(mesmaLinha, { porEixo: true })).toThrow(/escalaPorEixo.*Acrescente uma âncora/);
  });
});

describe('as medidas contra uma referência sintética', () => {
  const base = [[0, 700, 600], [0, 900, 100]];

  it('um modelo igual à referência dá diferença nula e a palavra "igual"', () => {
    const r = calcularMedidas(lerConfiguracao(comAncoras({ medidas: [medida('d', 'distancia', base), medida('h', 'desnivel', base), medida('a', 'angulo', base, { desde: 'vertical' })] })));
    for (const m of r.medidas) {
      expect(Math.abs(m.diferenca)).toBeLessThan(1e-6);
      expect(m.palavra).toBe('igual');
    }
    expect(r.medidas[0].referencia).toBeCloseTo(Math.hypot(500, 200), 6);
    expect(r.medidas[1].referencia).toBeCloseTo(200, 6);
    expect(r.medidas[2].unidade).toBe('graus');
  });

  it('um modelo com a distância 30% menor sai "menor", com a diferença com sinal e a fração', () => {
    const encurtada = [[0, 700, 600], [0, 900, 100 + 350]];
    const cfg = comAncoras({ medidas: [{ item: 2, nome: 'coluna', tipo: 'distancia', referencia: base.map(paraPx), modelo: encurtada }] });
    const [m] = calcularMedidas(lerConfiguracao(cfg)).medidas;
    expect(m.referencia).toBeCloseTo(Math.hypot(500, 200), 6);
    expect(m.modelo).toBeCloseTo(Math.hypot(150, 200), 6);
    expect(m.diferenca).toBeLessThan(0);
    expect(m.palavra).toBe('menor');
    expect(m.relativa).toBeCloseTo(m.diferenca / m.referencia, 9);
    expect(m.item).toBe(2);
  });

  it('o relato tem uma linha por medida com valores, diferença com sinal e palavra', () => {
    const cfg = comAncoras({ medidas: [medida('altura', 'desnivel', [[0, 700, 600], [0, 900, 600]])] });
    const texto = relatoDeMedidas(calcularMedidas(lerConfiguracao(cfg)));
    expect(texto).toMatch(/\[1\] altura \(desnivel\): referência 200\.0 mm; modelo 200\.0 mm; diferença 0\.0 mm \(0%\); igual/);
    expect(texto).toMatch(/aviso: .*sem "distanciaDaCamera"/);
  });

  it('recusa quando o resíduo das âncoras passa de 5% do vão', () => {
    const torta = comAncoras();
    torta.ancoras[2] = { ...torta.ancoras[2], referencia: [torta.ancoras[2].referencia[0], torta.ancoras[2].referencia[1] + 400] };
    torta.medidas = [medida('d', 'distancia', base)];
    expect(() => calcularMedidas(lerConfiguracao(torta))).toThrow(/discordam da escala/);
  });

  it('a escala por eixo mede uma referência esticada que a uniforme falsearia', () => {
    const esticadoPx = ([, y, z]) => [800 - z * 0.5, 900 - y * 0.25];
    const cfg = {
      vista: 'direita', espelhar: null, escalaPorEixo: true,
      ancoras: ANCORAS_MM.map((a) => ({ nome: a.nome, modelo: a.modelo, referencia: esticadoPx(a.modelo) })),
      medidas: [{ item: 1, nome: 'altura', tipo: 'desnivel', referencia: [[0, 700, 600], [0, 900, 600]].map(esticadoPx), modelo: [[0, 700, 600], [0, 900, 600]] }],
    };
    const [m] = calcularMedidas(lerConfiguracao(cfg)).medidas;
    expect(m.referencia).toBeCloseTo(200, 6);
    expect(m.palavra).toBe('igual');
  });
});

describe('a faixa de incerteza por perspectiva', () => {
  /* uma câmera a `D` m do plano médio das âncoras e com o eixo no centro delas: o que ela veria do carro sintético, em px a 0,5 px/mm */
  const prof = (p) => p[0];
  const d0 = ANCORAS_MM.reduce((s, a) => s + prof(a.modelo), 0) / ANCORAS_MM.length;
  const uv = (p) => [-p[2], p[1]];
  const cu = ANCORAS_MM.reduce((s, a) => s + uv(a.modelo)[0], 0) / ANCORAS_MM.length;
  const cv = ANCORAS_MM.reduce((s, a) => s + uv(a.modelo)[1], 0) / ANCORAS_MM.length;
  const fotoPerspectiva = (p, metros) => {
    const D = metros * 1000;
    const f = D / (D - (prof(p) - d0));
    const [u, v] = uv(p);
    return [800 + (cu + (u - cu) * f) * ESCALA, 900 - (cv + (v - cv) * f) * ESCALA];
  };
  const alturaDoTeto = [[700, 300, 1200], [0, 1300, 1000]];
  const comFoto = (metros, camera) => ({
    vista: 'direita', espelhar: null, distanciaDaCamera: camera,
    ancoras: ANCORAS_MM.map((a) => ({ nome: a.nome, modelo: a.modelo, referencia: fotoPerspectiva(a.modelo, metros) })),
    medidas: [{ item: 1, nome: 'altura do teto', tipo: 'desnivel', referencia: alturaDoTeto.map((p) => fotoPerspectiva(p, metros)), modelo: alturaDoTeto }],
  });

  it('com a câmera dentro da faixa declarada, o modelo certo cabe na faixa e a medida diz que não dá para distinguir', () => {
    const r = calcularMedidas(lerConfiguracao(comFoto(10, [8, 14])));
    const [m] = r.medidas;
    expect(Math.abs(m.diferenca)).toBeGreaterThan(5);
    const [lo, hi] = m.faixaDaDiferencaPorPerspectiva;
    expect(lo).toBeLessThanOrEqual(0);
    expect(hi).toBeGreaterThanOrEqual(0);
    expect(m.naoDaParaDistinguir).toBe(true);
    expect(relatoDeMedidas(r)).toMatch(/não dá para distinguir da perspectiva/);
  });

  it('com a faixa declarada longe da câmera real, a perspectiva não explica a diferença', () => {
    const r = calcularMedidas(lerConfiguracao(comFoto(10, [60, 90])));
    const [m] = r.medidas;
    expect(m.naoDaParaDistinguir).toBe(false);
    expect(m.faixaDaDiferencaPorPerspectiva[0] * m.faixaDaDiferencaPorPerspectiva[1]).toBeGreaterThan(0);
    expect(relatoDeMedidas(r)).toMatch(/a perspectiva não a explica/);
  });

  it('a profundidade de cada ponto sai em relação ao plano médio das âncoras', () => {
    const [m] = calcularMedidas(lerConfiguracao(comFoto(10, [8, 14]))).medidas;
    expect(m.profundidades[0]).toBeCloseTo(700 - d0, 9);
    expect(m.profundidades[1]).toBeCloseTo(0 - d0, 9);
  });

  it('recusa um ponto do modelo que fica além da câmera declarada', () => {
    const cfg = comFoto(10, [0.2, 0.3]);
    cfg.medidas[0].modelo = [[700, 300, 1200], [0, 1300, 1000]];
    expect(() => calcularMedidas(lerConfiguracao(cfg))).toThrow(/distanciaDaCamera/);
  });
});

describe('o espelho e a vista oposta', () => {
  it('avisa quando há espelho e a vista oposta serve', () => {
    const cfg = lerConfiguracao(comAncoras({ vista: 'esquerda', espelhar: 'modelo', medidas: [] }));
    expect(avisosDaConfiguracao(cfg)[0]).toMatch(/vista "direita", sem espelho/);
  });

  it('não avisa sem espelho, e nem em vista sem oposta que desfaça o espelho (superior)', () => {
    expect(avisosDaConfiguracao(lerConfiguracao(comAncoras({ vista: 'direita' })))).toEqual([]);
    expect(avisosDaConfiguracao(lerConfiguracao(comAncoras({ vista: 'superior', espelhar: 'referencia' })))).toEqual([]);
  });

  it('a vista esquerda espelhada e a direita sem espelho dão a mesma conta, e a medida leva o aviso', () => {
    const med = [medida('d', 'distancia', [[0, 700, 600], [0, 900, 100]])];
    const a = calcularMedidas(lerConfiguracao(comAncoras({ vista: 'direita', medidas: med })));
    const b = calcularMedidas(lerConfiguracao(comAncoras({ vista: 'esquerda', espelhar: 'modelo', medidas: med })));
    expect(b.medidas[0].modelo).toBeCloseTo(a.medidas[0].modelo, 9);
    expect(b.avisos.join(' ')).toMatch(/há espelho/);
    expect(a.avisos.join(' ')).not.toMatch(/há espelho/);
  });
});

describe('a configuração e o comando, sem foto e sem bancada', () => {
  it('a régua sozinha vira calibração de dois pontos com o aviso, e com âncoras a régua é as duas primeiras', () => {
    const soRegua = lerConfiguracao({ vista: 'direita', regua: comAncoras().regua, medidas: [medida('d', 'distancia', [[0, 700, 600], [0, 900, 100]])] });
    expect(soRegua.ancoras.map((a) => a.nome)).toEqual(['régua 1', 'régua 2']);
    expect(calcularMedidas(soRegua).avisos.join(' ')).toMatch(/perpendicular/);
    const soAncoras = lerConfiguracao({ vista: 'direita', ancoras: comAncoras().ancoras });
    expect(soAncoras.regua.modelo).toEqual([ANCORAS_MM[0].modelo, ANCORAS_MM[1].modelo]);
  });

  it.each([
    [{ ancoras: [comAncoras().ancoras[0]] }, /duas ou mais âncoras/],
    [{ distanciaDaCamera: [25, 8] }, /distanciaDaCamera/],
    [{ distanciaDaCamera: [0, 8] }, /distanciaDaCamera/],
    [{ medidas: [{ item: 1, nome: 'x', tipo: 'area', referencia: [[0, 0], [1, 1]], modelo: [[0, 0, 0], [1, 1, 1]] }] }, /"tipo".*distancia, angulo, desnivel/],
    [{ medidas: [{ item: 1, nome: 'x', tipo: 'angulo', referencia: [[0, 0], [1, 1]], modelo: [[0, 0, 0], [1, 1, 1]] }] }, /"desde".*vertical.*horizontal/],
    [{ medidas: [{ nome: 'x', tipo: 'distancia', referencia: [[0, 0], [1, 1]], modelo: [[0, 0, 0], [1, 1, 1]] }] }, /"item"/],
    [{ medidas: [{ item: 1, nome: 'x', tipo: 'distancia', referencia: [[0, 0], [1, 1]], modelo: [[0, 0], [1, 1]] }] }, /\[x, y, z\]/],
    [{ imagem: { sha256: 'abc' } }, /sha256/],
  ])('recusa a configuração errada %#', (extra, padrao) => {
    expect(() => lerConfiguracao(comAncoras(extra))).toThrow(padrao);
  });

  it('o modo só de medidas imprime o relato e o JSON sem capturar nada, e confere o hash da imagem', async () => {
    const pasta = mkdtempSync(join(tmpdir(), 'medidas-'));
    const caminho = join(pasta, 'config.json');
    const foto = join(pasta, 'foto.bin');
    writeFileSync(foto, 'bytes da referencia');
    const hashCerto = (await import('node:crypto')).createHash('sha256').update('bytes da referencia').digest('hex');
    const cfg = comAncoras({ distanciaDaCamera: [8, 25], imagem: { sha256: hashCerto }, medidas: [medida('altura', 'desnivel', [[0, 700, 600], [0, 900, 600]], { item: 7 })] });
    writeFileSync(caminho, JSON.stringify(cfg));
    const t = Date.now();
    const texto = await comoCLI(['--so-medidas', `--config=${caminho}`, `--foto=${foto}`]);
    expect(Date.now() - t).toBeLessThan(2000);
    expect(texto.codigo).toBe(0);
    expect(texto.stdout).toMatch(/\[7\] altura \(desnivel\): referência 200\.0 mm/);
    const json = JSON.parse((await comoCLI(['--so-medidas', '--json', `--config=${caminho}`])).stdout);
    expect(json.medidas[0]).toMatchObject({ item: 7, tipo: 'desnivel', unidade: 'mm' });
    expect(json.calibracao.ancoras).toBe(3);
    expect(json.calibracao.residuos).toHaveLength(3);
    writeFileSync(foto, 'outra imagem');
    const errada = await comoCLI(['--so-medidas', `--config=${caminho}`, `--foto=${foto}`]);
    expect(errada.codigo).toBe(2);
    expect(errada.stderr).toMatch(/sha256/);
    expect(() => medirSemImagem({ config: comAncoras() })).toThrow(/medidas/);
  });

  it('--json sem --so-medidas e --so-medidas com --saida são recusados', async () => {
    const pasta = mkdtempSync(join(tmpdir(), 'medidas-'));
    const caminho = join(pasta, 'config.json');
    writeFileSync(caminho, JSON.stringify(comAncoras()));
    expect((await comoCLI([`--config=${caminho}`, '--json'])).stderr).toMatch(/--json só vale com --so-medidas/);
    expect((await comoCLI(['--so-medidas', `--config=${caminho}`, `--saida=${join(pasta, 'x.png')}`])).stderr).toMatch(/não grava imagem/);
    expect(ErroDeMedida).toBeTypeOf('function');
  });
});
