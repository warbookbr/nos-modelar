/* Testes do motor de prancha: filete, âncora proporcional e métrica. O que se
   prova aqui é o que o plano 2026-08-19-motor-de-prancha-medida pediu — que o
   desenho pare de abaular sozinho e que o defeito seja pego por número. */
import { describe, expect, it } from 'vitest';
import * as G from './prancha-geometria.mjs';
import { colisoesDoDesenho, criarAncoras, examinarDesenho, imprimirRelatorio, prancha } from './prancha.mjs';

const RAMPA = [[0, 0], [1000, 600, 300], [3000, 400]];

describe('filete', () => {
  it('mantém reta a rampa com um único filete, onde a spline abaulava', () => {
    const comFilete = G.filete(RAMPA);
    const comSpline = G.suave([[0, 0], [1000, 600], [3000, 400]]);
    expect(G.retidao(comFilete)).toBeGreaterThan(0.85);
    expect(G.retidao(comSpline)).toBeLessThan(0.5);
    expect(G.inversoes(comFilete)).toBe(0);
    /* O discriminador real: giro concentrado num raio curto contra giro
       espalhado pela linha inteira. */
    expect(G.concentracaoDoGiro(comFilete)).toBeLessThan(0.15);
    expect(G.concentracaoDoGiro(comSpline)).toBeGreaterThan(0.35);
  });

  it('honra o raio pedido no vértice', () => {
    expect(G.raioMinimo(G.filete(RAMPA))).toBeCloseTo(300, 0);
  });

  it('trata raio zero como canto vivo', () => {
    const vivo = G.filete([[0, 0], [1000, 600], [3000, 400]]);
    expect(vivo).toHaveLength(3);
  });

  it('limita o filete a metade do menor segmento vizinho', () => {
    const apertado = G.filete([[0, 0], [100, 0, 5000], [100, 100]]);
    expect(G.raioMinimo(apertado)).toBeLessThan(5000);
    expect(Number.isFinite(G.raioMinimo(apertado))).toBe(true);
  });

  it('fecha o anel quando pedido', () => {
    const q = G.filete([[0, 0], [100, 0, 20], [100, 100, 20], [0, 100, 20]], { fechado: true });
    expect(q[0]).toEqual(q[q.length - 1]);
  });
});

describe('âncoras proporcionais', () => {
  it('resolve fração de entre-eixos, altura e meia largura', () => {
    const a = criarAncoras({ entreEixos: 2650, altura: 1190, meiaLargura: 1000 });
    expect(a.fz(0)).toBe(-1325);
    expect(a.fz(1)).toBe(1325);
    expect(a.fz(0.5)).toBe(0);
    expect(a.fy(0.5)).toBe(595);
    expect(a.fx(0.5)).toBe(500);
  });

  it('reposiciona o ponto ancorado quando o entre-eixos muda', () => {
    const curto = criarAncoras({ entreEixos: 2400, altura: 1190, meiaLargura: 1000 });
    const longo = criarAncoras({ entreEixos: 2900, altura: 1190, meiaLargura: 1000 });
    expect(longo.fz(0.75)).toBeGreaterThan(curto.fz(0.75));
  });
});

const base = (camadas) => ({
  titulo: 't',
  subtitulo: 's',
  escala: 0.1,
  tela: { largura: 400, altura: 300 },
  limites: { zMin: -100, zMax: 100, yMax: 100, xMax: 100 },
  vistas: { lateral: { x: 10, y: 10 } },
  autoria: {
    versao: 'mecanifica.prancha-autoria@1', estado: 'pronta', modo: 'parcial', confianca: 'alta',
    intencao: 'fixture geométrica de validação',
    procedencias: [{ id: 'fixture', tipo: 'medidas-declaradas', evidencia: 'coordenadas declaradas no teste' }],
    incertezas: [],
  },
  camadas,
});

describe('métrica', () => {
  it('acusa contorno aberto', () => {
    const { relatorio } = prancha(base([
      { vista: 'lateral', contorno: true, tipo: 'poli', pts: [[-100, 0], [100, 0]] },
      { vista: 'lateral', contorno: true, tipo: 'poli', pts: [[-100, 80], [100, 80]] },
    ]));
    expect(relatorio.porVista.lateral.contornoFechado).toBe(false);
    expect(relatorio.alertas.join(' ')).toMatch(/não fecha/);
  });

  it('aceita contorno que fecha nas pontas', () => {
    const { relatorio } = prancha(base([
      { vista: 'lateral', contorno: true, tipo: 'poli', fechado: true, pts: [[-100, 0], [100, 0], [100, 80], [-100, 80]] },
    ]));
    expect(relatorio.porVista.lateral.contornoFechado).toBe(true);
    expect(relatorio.alertas).toHaveLength(0);
  });

  it('reprova silhueta fechada que cruza a si mesma', () => {
    const { relatorio } = prancha(base([
      { vista: 'lateral', contorno: true, tipo: 'poli', fechado: true, pts: [[-100, 0], [100, 80], [-100, 80], [100, 0]] },
    ]));
    expect(relatorio.porVista.lateral.contornoFechado).toBe(true);
    expect(relatorio.porVista.lateral.autoIntersecoes).toBeGreaterThan(0);
    expect(relatorio.alertas.join(' ')).toMatch(/auto-intersecta/);
  });

  it('desenha a linha escondida tracejada e continua a conferir que ela fica dentro do contorno', () => {
    const caixa = { vista: 'lateral', contorno: true, tipo: 'poli', fechado: true, pts: [[-100, 0], [100, 0], [100, 80], [-100, 80]] };
    const dentro = prancha(base([caixa, { vista: 'lateral', classe: 'oculta', tipo: 'poli', pts: [[-50, 40], [50, 40]] }]));
    expect(dentro.svg).toMatch(/\.oculta\{[^}]*stroke-dasharray/);
    expect(dentro.svg).toMatch(/<path class="oculta"/);
    expect(dentro.relatorio.alertas).toHaveLength(0);
    const fora = prancha(base([caixa, { vista: 'lateral', classe: 'oculta', tipo: 'poli', pts: [[-140, 40], [140, 40]] }]));
    expect(fora.relatorio.alertas.join(' ')).toMatch(/fora do contorno/);
  });

  it('desenha o plano de corte e a letra dele numa cor que não é a das cotas', () => {
    const caixa = { vista: 'lateral', contorno: true, tipo: 'poli', fechado: true, pts: [[-100, 0], [100, 0], [100, 80], [-100, 80]] };
    const { svg, relatorio } = prancha({
      ...base([caixa, { vista: 'lateral', classe: 'corte', tipo: 'poli', pts: [[0, 10], [0, 70]] }]),
      anotacoes: [{ vista: 'lateral', em: [10, 60], texto: 'A', classe: 'cortet' }],
    });
    const cor = (cls) => svg.match(new RegExp(`\\.${cls}\\{[^}]*(?:stroke|fill):(#[0-9a-f]{6})`))[1];
    expect(svg).toMatch(/<path class="corte"/);
    expect(svg).toMatch(/<text [^>]*class="cortet">A</);
    expect(cor('corte')).not.toBe(cor('cota'));
    expect(cor('cortet')).toBe(cor('corte'));
    expect(relatorio.alertas).toHaveLength(0);
  });

  it('começa a linha de extensão na feição dada em `pe`, e não na ponta da medida no ar', () => {
    const caixa = { vista: 'lateral', contorno: true, tipo: 'poli', fechado: true, pts: [[-100, 0], [100, 0], [100, 80], [-100, 80]] };
    const cota = { vista: 'lateral', de: [-100, 80], ate: [100, 80], desloca: [0, -20], extensao: true, texto: '200' };
    const sem = prancha({ ...base([caixa]), cotas: [cota] });
    const com = prancha({ ...base([caixa]), cotas: [{ ...cota, pe: [null, [100, 20]] }] });
    const ext = (r) => r.desenho.linhas.filter((l) => l.tipo === 'extensao');
    expect(ext(com)[0].pts).toEqual(ext(sem)[0].pts);
    expect(ext(com)[1].pts[0][1]).toBeGreaterThan(ext(sem)[1].pts[0][1]);
    expect(ext(com)[1].pts[0][0]).toBeCloseTo(ext(sem)[1].pts[0][0], 6);
    expect(ext(com)[1].pts[1]).toEqual(ext(sem)[1].pts[1]);
  });

  it('mede a distância entre linhas de divisão e acusa as grudadas, sem contar onde elas se cruzam', () => {
    const caixa = { vista: 'lateral', contorno: true, tipo: 'poli', fechado: true, pts: [[-100, 0], [100, 0], [100, 80], [-100, 80]] };
    const linha = (nome, pts) => ({ vista: 'lateral', classe: 'painel', nome, tipo: 'poli', pts });
    const divisoes = [{ vista: 'lateral', minimo: 15, camadas: ['a', 'b', 'c'] }];
    /* a e b paralelas a 10; c cruza as duas em pé */
    const grudadas = prancha({ ...base([caixa, linha('a', [[-90, 40], [90, 40]]), linha('b', [[-90, 50], [90, 50]]), linha('c', [[0, 5], [0, 75]])]), divisoes });
    const par = (r, a, b) => r.relatorio.divisoes[0].pares.find((p) => p.a === a && p.b === b);
    expect(par(grudadas, 'a', 'b').distancia).toBeCloseTo(10, 6);
    expect(grudadas.relatorio.alertas.join(' ')).toMatch(/divisões \(lateral\): a e b ficam a 10 mm, menos que 15/);
    expect(grudadas.relatorio.alertas.join(' ')).not.toMatch(/a e c|b e c/);
    const afastadas = prancha({ ...base([caixa, linha('a', [[-90, 20], [90, 20]]), linha('b', [[-90, 60], [90, 60]]), linha('c', [[0, 5], [0, 75]])]), divisoes });
    expect(par(afastadas, 'a', 'b').distancia).toBeCloseTo(40, 6);
    expect(afastadas.relatorio.alertas).toHaveLength(0);
  });

  it('acusa detalhe que escapou do contorno', () => {
    const { relatorio } = prancha(base([
      { vista: 'lateral', contorno: true, tipo: 'poli', fechado: true, pts: [[-100, 0], [100, 0], [100, 80], [-100, 80]] },
      { vista: 'lateral', classe: 'painel', tipo: 'poli', pts: [[-140, 40], [140, 40]] },
    ]));
    expect(relatorio.porVista.lateral.pontosForaDoContorno).toBeGreaterThan(0);
    expect(relatorio.alertas.join(' ')).toMatch(/fora do contorno/);
  });

  it('não deixa silenciar fora do contorno sem motivo explícito', () => {
    const { relatorio } = prancha(base([
      { vista: 'lateral', contorno: true, tipo: 'poli', fechado: true, pts: [[-100, 0], [100, 0], [100, 80], [-100, 80]] },
      { vista: 'lateral', classe: 'roda', foraDoContorno: true, tipo: 'circulo', centro: [0, 0], raio: 60 },
    ]));
    expect(relatorio.alertas.join(' ')).toMatch(/exige motivoForaDoContorno/);
  });

  it('reprova cúpula onde a especificação declarou rampa', () => {
    const { relatorio } = prancha(base([{
      vista: 'lateral', nome: 'teto', tipo: 'suave',
      pts: [[-100, 40], [0, 90], [100, 60]],
      esperado: { concentracaoMax: 0.3 },
    }]));
    expect(relatorio.alertas.join(' ')).toMatch(/abaulou/);
  });

  it('aprova a mesma linha traçada com filete', () => {
    const { relatorio } = prancha(base([{
      vista: 'lateral', nome: 'teto', pts: [[-100, 40], [0, 90, 30], [100, 60]],
      esperado: { concentracaoMax: 0.3, inversoesMax: 0 },
    }]));
    expect(relatorio.alertas).toHaveLength(0);
    expect(relatorio.porCamada.teto.inversoes).toBe(0);
  });

  /* O trecho reto de `poli` só tem as duas pontas; medido contra os vértices, o
     landmark no meio da soleira do furgão realista saía 1.164 mm "fora" dela. */
  it('mede o landmark contra o trecho, e não só contra os vértices', () => {
    const espec = base([
      { vista: 'lateral', contorno: true, nome: 'caixa', tipo: 'poli', fechado: true, pts: [[-100, 0], [100, 0], [100, 80], [-100, 80]] },
    ]);
    espec.landmarks = [
      { id: 'meioDaBase', vista: 'lateral', em: [0, 0], sobre: 'caixa' },
      { id: 'foraDaBase', vista: 'lateral', em: [0, 10], sobre: 'caixa' },
    ];
    const { relatorio } = prancha(espec);
    expect(relatorio.porLandmark.meioDaBase.desvio).toBe(0);
    expect(relatorio.porLandmark.foraDaBase.desvio).toBe(10);
    expect(relatorio.alertas.join(' ')).toMatch(/landmark foraDaBase: 10 mm fora de "caixa"/);
    expect(relatorio.alertas.join(' ')).not.toMatch(/meioDaBase/);
  });

  it('avisa a chamada de um ponto que cruza linha de outra camada e mostra o `rotulo` no lugar do id', () => {
    const espec = base([
      { vista: 'lateral', contorno: true, nome: 'caixa', tipo: 'poli', fechado: true, pts: [[-100, 0], [100, 0], [100, 80], [-100, 80]] },
      { vista: 'lateral', classe: 'painel', nome: 'corte', tipo: 'poli', pts: [[-50, 10], [-50, 70]] },
    ]);
    espec.escala = 1;
    espec.tela = { largura: 400, altura: 300 };
    const ponto = { id: 'meioDaBase', vista: 'lateral', em: [0, 0], sobre: 'caixa' };
    const cruza = (e) => examinarDesenho(prancha(e).desenho).avisos.filter((a) => a.tipo === 'chamada cruza linha');
    espec.landmarks = [{ ...ponto, rotuloEm: [-90, 40], rotuloAncora: 'end' }];
    expect(cruza(espec)).toEqual([expect.objectContaining({ a: 'chamada de meioDaBase', b: 'corte' })]);
    espec.landmarks = [{ ...ponto, rotuloEm: [10, 40], rotulo: 'meio' }];
    const { svg, desenho } = prancha(espec);
    expect(cruza(espec)).toEqual([]);
    expect(svg).toMatch(/>meio<\/text>/);
    expect(desenho.textos.find((t) => t.dono === 'meioDaBase' && t.tipo === 'nome').texto).toBe('meio');
  });

  /* Com `numero` o texto sai do meio da linha; na vista de cima do furgão
     realista a linha vertical da bitola atravessava o próprio "bitola 1.700". */
  it('acusa a linha da cota que passa pelo próprio número', () => {
    const espec = base([
      { vista: 'lateral', contorno: true, tipo: 'poli', fechado: true, pts: [[-100, 0], [100, 0], [100, 80], [-100, 80]] },
    ]);
    espec.escala = 1;
    espec.tela = { largura: 400, altura: 300 };
    const vertical = { vista: 'lateral', de: [0, 10], ate: [0, 70], texto: 'bitola 1.700' };
    espec.cotas = [{ ...vertical, numero: [4, -10] }];
    const propria = (c) => c.tipo === 'linha sobre número' && c.b === 'cota de cota 0';
    expect(colisoesDoDesenho(prancha(espec).desenho).some(propria)).toBe(true);
    espec.cotas = [{ ...vertical, numero: [60, 0] }];
    expect(colisoesDoDesenho(prancha(espec).desenho).some(propria)).toBe(false);
  });
});

describe('curvatura medida por janela de arco', () => {
  it('não confunde densidade de amostragem com forma', () => {
    /* Um círculo tem giro perfeitamente espalhado. A medida por vértice dizia o
       contrário porque o giro fica preso nos vértices originais da polilinha. */
    expect(G.concentracaoDoGiro(G.circulo([0, 0], 500))).toBeGreaterThan(0.8);
    expect(G.concentracaoDoGiro(G.circulo([0, 0], 500, { lados: 360 }))).toBeGreaterThan(0.8);
    expect(G.retidao(G.circulo([0, 0], 500))).toBeLessThan(0.1);
  });

  it('dá reta perfeita para uma reta e detecta o S', () => {
    expect(G.retidao(G.poli([[0, 0], [1000, 0]]))).toBe(1);
    expect(G.inversoes(G.suave([[0, 0], [500, 300], [1000, 0], [1500, -300]]))).toBeGreaterThan(0);
  });
});

/* Duas vistas do mesmo corpo: lateral em (z, y) e frontal em (x, y). */
const duasVistas = (camadas, extra = {}) => ({
  titulo: 't',
  subtitulo: 's',
  escala: 0.1,
  tela: { largura: 600, altura: 400 },
  limites: { zMin: -100, zMax: 100, yMax: 100, xMax: 100 },
  vistas: { lateral: { x: 10, y: 10 }, frontal: { x: 300, y: 10 } },
  autoria: {
    versao: 'mecanifica.prancha-autoria@1', estado: 'pronta', modo: 'parcial', confianca: 'alta',
    intencao: 'fixture de coerência entre vistas',
    procedencias: [{ id: 'fixture', tipo: 'medidas-declaradas', evidencia: 'coordenadas declaradas no teste' }],
    incertezas: [],
  },
  camadas,
  ...extra,
});

const caixaEm = (vista, a0, a1, b0, b1) => ({
  vista, contorno: true, tipo: 'poli', fechado: true,
  pts: [[a0, a1], [b0, a1], [b0, b1], [a0, b1]],
});

describe('coerência entre vistas', () => {
  it('acusa vistas que discordam sobre onde o corpo termina', () => {
    const { relatorio } = prancha(duasVistas([
      caixaEm('lateral', -100, 20, 100, 80),
      caixaEm('frontal', -60, 0, 60, 80),
    ]));
    expect(relatorio.alertas.join(' ')).toMatch(/coerência y/);
    expect(relatorio.coerencia.porEixo.y.vistas.lateral.min).toBe(20);
    expect(relatorio.coerencia.porEixo.y.vistas.frontal.min).toBe(0);
  });

  it('aceita vistas que concordam', () => {
    const { relatorio } = prancha(duasVistas([
      caixaEm('lateral', -100, 0, 100, 80),
      caixaEm('frontal', -60, 0, 60, 80),
    ]));
    expect(relatorio.alertas).toHaveLength(0);
  });

  it('exige que a seção caiba dentro da projeção, sem exigir que a iguale', () => {
    const dentro = prancha(duasVistas([
      caixaEm('lateral', -100, 0, 100, 80),
      caixaEm('frontal', -60, 20, 60, 60),
    ], { vistas: { lateral: { x: 10, y: 10 }, frontal: { x: 300, y: 10, leitura: 'secao' } } }));
    expect(dentro.relatorio.alertas).toHaveLength(0);

    const estourando = prancha(duasVistas([
      caixaEm('lateral', -100, 0, 100, 80),
      caixaEm('frontal', -60, 20, 60, 140),
    ], { vistas: { lateral: { x: 10, y: 10 }, frontal: { x: 300, y: 10, leitura: 'secao' } } }));
    expect(estourando.relatorio.alertas.join(' ')).toMatch(/seção frontal passa de/);
  });

  it('acusa eixo em que nenhuma vista é projeção — o silenciamento por declaração', () => {
    const { relatorio } = prancha(duasVistas([
      caixaEm('lateral', -100, 0, 100, 80),
      caixaEm('frontal', -60, 0, 60, 80),
    ], {
      vistas: {
        lateral: { x: 10, y: 10, leitura: 'secao' },
        frontal: { x: 300, y: 10, leitura: 'secao' },
      },
    }));
    expect(relatorio.alertas.join(' ')).toMatch(/nenhuma vista declarada como projeção/);
  });

  it('confere o envelope declarado contra o que foi traçado', () => {
    const { relatorio } = prancha(duasVistas([
      caixaEm('lateral', -100, 0, 100, 80),
      caixaEm('frontal', -60, 0, 60, 80),
    ], { envelope: { comprimento: 200, altura: 80, largura: 120 } }));
    expect(relatorio.coerencia.envelope.comprimento.desvio).toBe(0);
    expect(relatorio.coerencia.envelope.altura.medido).toBe(80);
    expect(relatorio.alertas).toHaveLength(0);
  });

  it('acusa envelope que o traçado não cumpre', () => {
    const { relatorio } = prancha(duasVistas([
      caixaEm('lateral', -100, 0, 100, 80),
      caixaEm('frontal', -60, 0, 60, 80),
    ], { envelope: { comprimento: 500 } }));
    expect(relatorio.alertas.join(' ')).toMatch(/envelope: comprimento traçado 200 contra 500/);
  });

  it('acusa contorno fora de esquadro com o plano de simetria', () => {
    const { relatorio } = prancha(duasVistas([
      caixaEm('lateral', -100, 0, 100, 80),
      caixaEm('frontal', -20, 0, 90, 80),
    ]));
    expect(relatorio.alertas.join(' ')).toMatch(/simetria: frontal/);
    expect(relatorio.coerencia.simetria.frontal).toBe(70);
  });
});

describe('determinismo', () => {
  it('produz o mesmo SVG em execuções repetidas', () => {
    const spec = base([{ vista: 'lateral', pts: [[-100, 0], [0, 60, 25], [100, 20]] }]);
    expect(prancha(spec).svg).toBe(prancha(spec).svg);
  });

  it('recusa coordenada não finita em vez de gerar SVG inválido', () => {
    expect(() => prancha(base([{ vista: 'lateral', tipo: 'poli', pts: [[0, 0], [NaN, 20]] }]))).toThrow(/pontos finitos/);
  });

  it('recusa camada que aponta para vista não declarada com diagnóstico', () => {
    expect(() => prancha(base([{ vista: 'frontal', tipo: 'poli', pts: [[0, 0], [10, 20]] }]))).toThrow(/vista "frontal" não declarada/);
  });
});

describe('autoria confiável', () => {
  it('recusa prancha sem fonte, confiança e incerteza declaradas', () => {
    const spec = base([{ vista: 'lateral', tipo: 'poli', pts: [[0, 0], [10, 10]] }]);
    delete spec.autoria;
    expect(() => prancha(spec)).toThrow(/autoria ausente/);
  });

  it('recusa quatro-vistas quando alguma vista não existe', () => {
    const spec = base([]);
    spec.autoria.modo = 'quatro-vistas';
    expect(() => prancha(spec)).toThrow(/exige vista frontal/);
  });

  it('recusa quatro-vistas que só declara uma vista sem desenhá-la', () => {
    const spec = base([{ vista: 'lateral', tipo: 'poli', pts: [[0, 0], [10, 10]] }]);
    spec.autoria.modo = 'quatro-vistas';
    spec.vistas = {
      lateral: { x: 10, y: 10 }, frontal: { x: 150, y: 10 },
      traseira: { x: 10, y: 150 }, planta: { x: 150, y: 150 },
    };
    expect(() => prancha(spec)).toThrow(/camada na vista frontal/);
  });

  it('mantém referência insuficiente visível e bloqueada', () => {
    const spec = base([{ vista: 'lateral', tipo: 'poli', pts: [[0, 0], [10, 10]] }]);
    spec.autoria = {
      versao: 'mecanifica.prancha-autoria@1', estado: 'bloqueada', modo: 'parcial', confianca: 'baixa',
      intencao: 'referência sem escala suficiente para fixar uma carroceria',
      procedencias: [{ id: 'foto', tipo: 'referencia-raster-derivada', evidencia: 'imagem em perspectiva sem escala' }],
      incertezas: [{ id: 'escala', sobre: 'dimensões', fonte: 'foto', efeito: 'bloqueia', motivo: 'não há medida independente' }],
    };
    const { relatorio } = prancha(spec);
    expect(relatorio.autoria.bloqueada).toBe(true);
    expect(relatorio.alertas.join(' ')).toMatch(/não pode orientar modelagem precisa/);
    expect(imprimirRelatorio(relatorio)).toMatch(/BLOQUEADA para modelagem precisa/);
  });
});

/* Folga mínima entre duas camadas e largura constante de uma faixa (prancha-distancias.mjs): o defeito plantado é a
   camada que fura a folga por 1 mm e a faixa em cunha, e cada caso certo passa. */
describe('folgas e faixas declaradas', () => {
  const caixa = { vista: 'lateral', contorno: true, tipo: 'poli', fechado: true, pts: [[-100, 0], [100, 0], [100, 80], [-100, 80]] };
  const camada = (nome, pts, extra = {}) => ({ vista: 'lateral', classe: 'painel', nome, tipo: 'poli', pts, ...extra });
  const tampa = camada('tampa', [[-50, 10], [0, 10], [0, 70], [-50, 70]], { fechado: true });
  const motivo = 'a alça não encosta na tampa';
  const comFolga = (alca, folga = {}) => prancha({ ...base([caixa, tampa, alca]), folgas: [{ entre: ['tampa', 'alca'], folgaMinima: 20, motivo, ...folga }] });

  it('recusa, no exame do desenho, a camada que fura a folga por 1 mm, com a vista, a distância e o ponto', () => {
    /* o bico da alça encosta no meio do lado da tampa, longe dos vértices dela */
    const { relatorio, desenho } = comFolga(camada('alca', [[40, 15], [19, 40], [40, 65]]));
    const [c] = examinarDesenho(desenho).colisoes;
    expect(c).toMatchObject({ tipo: 'folga furada', vista: 'lateral', camadas: ['tampa', 'alca'], distancia: 19, folgaMinima: 20 });
    expect(c.em).toEqual({ tampa: [0, 40], alca: [19, 40] });
    expect(`${c.a} ${c.b}`).toMatch(/tampa e alca na vista lateral a 19 mm em \(0, 40\) de tampa e \(19, 40\) de alca, menos que a folga mínima de 20 mm/);
    expect(relatorio.folgas[0]).toMatchObject({ distancia: 19, ok: false });
    expect(imprimirRelatorio(relatorio)).toMatch(/folga tampa × alca \(lateral\): 19 mm, mínimo 20 — FURADA/);
  });

  it('passa a mesma alça a 20 mm, medida no meio do lado da tampa, fora dos vértices', () => {
    const certa = comFolga(camada('alca', [[40, 15], [20, 40], [40, 65]]));
    expect(examinarDesenho(certa.desenho).colisoes).toHaveLength(0);
    expect(certa.relatorio.folgas[0]).toMatchObject({ distancia: 20, ok: true });
    /* a tolerância cobre só o arredondamento: 0,1 mm não salva a alça a 19 mm */
    expect(comFolga(camada('alca', [[40, 15], [19.95, 40], [40, 65]]), { tolerancia: 0.1 }).relatorio.folgas[0].ok).toBe(true);
    expect(comFolga(camada('alca', [[40, 15], [19, 40], [40, 65]]), { tolerancia: 0.1 }).relatorio.folgas[0].ok).toBe(false);
    /* o ponto mais perto da tampa é o meio do lado dela, (0, 40), que não é vértice de nenhuma das duas camadas */
    expect(certa.relatorio.folgas[0].em).toEqual({ tampa: [0, 40], alca: [20, 40] });
  });

  it('zera a folga da linha que cruza a outra e da que entra inteira numa camada fechada', () => {
    expect(comFolga(camada('alca', [[-20, 40], [30, 40]])).relatorio.folgas[0]).toMatchObject({ distancia: 0, ok: false });
    const dentro = comFolga(camada('alca', [[-30, 30], [-20, 50]]));
    expect(dentro.relatorio.folgas[0]).toMatchObject({ distancia: 0, ok: false });
    expect(examinarDesenho(dentro.desenho).colisoes[0].b).toMatch(/alca dentro de tampa/);
  });

  const aro = camada('aro', [[-50, 20], [50, 20], [50, 70], [-50, 70]], { fechado: true });
  const visor = (pts) => camada('visor', pts, { fechado: true });
  const comFaixa = (camadas, faixa = {}) => prancha({ ...base([caixa, ...camadas]), faixas: [{ faixa: ['visor', 'aro'], largura: 10, tolerancia: 1, motivo: 'o aro tem a mesma largura em volta do visor', ...faixa }] });

  it('passa a faixa de largura constante e recusa a faixa em cunha, dizendo onde e quanto', () => {
    const certa = comFaixa([aro, visor([[-40, 30], [40, 30], [40, 60], [-40, 60]])]);
    expect(certa.relatorio.faixas[0]).toMatchObject({ menor: 10, maior: 10, ok: true });
    expect(certa.relatorio.faixas[0].amostras).toBeGreaterThan(100);
    expect(examinarDesenho(certa.desenho).colisoes).toHaveLength(0);
    /* o lado de cima do visor sobe para a direita: a faixa vai de 12 a 8 mm */
    const cunha = comFaixa([aro, visor([[-40, 30], [40, 30], [40, 62], [-40, 58]])]);
    const [c] = examinarDesenho(cunha.desenho).colisoes;
    expect(c).toMatchObject({ tipo: 'faixa desigual', vista: 'lateral', camadas: ['visor', 'aro'], emMenor: [40, 62] });
    expect(c.menor).toBeCloseTo(8, 6);
    expect(c.b).toMatch(/8 mm em \(40, 62\) \(2 a menos\)/);
    expect(imprimirRelatorio(cunha.relatorio)).toMatch(/faixa visor a aro \(lateral\): 8 a .* — DESIGUAL/);
  });

  it('acusa o estreitamento entre os vértices da linha de dentro, onde nenhum ponto fixado o vê', () => {
    /* os quatro vértices do visor ficam a 10 mm do aro; o aro tem um dente no meio do lado de cima */
    const dente = camada('aro', [[-50, 20], [50, 20], [50, 70], [5, 70], [0, 64], [-5, 70], [-50, 70]], { fechado: true });
    const r = comFaixa([dente, visor([[-40, 30], [40, 30], [40, 60], [-40, 60]])]);
    expect(r.relatorio.faixas[0].ok).toBe(false);
    expect(r.relatorio.faixas[0].menor).toBeCloseTo(4, 6);
    expect(r.relatorio.faixas[0].emMenor).toEqual([0, 60]);
  });

  it('mede só o trecho declarado da linha de dentro, no sentido dos pontos, e aceita a linha de fora em várias camadas', () => {
    /* aro em U, em duas camadas, sem o lado de baixo: o lado de baixo do visor fica de fora */
    const u = [camada('aroEsq', [[0, 20], [-50, 20], [-50, 70], [0, 70]]), camada('aroDir', [[0, 70], [50, 70], [50, 20], [0, 20]])];
    const v = visor([[40, 30], [40, 60], [-40, 60], [-40, 30]]);
    const faixa = { faixa: ['visor', ['aroEsq', 'aroDir']] };
    expect(comFaixa([...u, v], faixa).relatorio.faixas[0].ok).toBe(true); // o lado de baixo também está a 10 do U
    const semFundo = [camada('aroEsq', [[0, 70], [-50, 70], [-50, 20]]), camada('aroDir', [[0, 70], [50, 70], [50, 20]])];
    expect(comFaixa([...semFundo, v], faixa).relatorio.faixas[0].ok).toBe(false);
    const trecho = { de: [40, 30], ate: [-40, 30] };
    const r = comFaixa([...semFundo, v], { ...faixa, trecho });
    expect(r.relatorio.faixas[0]).toMatchObject({ menor: 10, maior: 10, ok: true, faixa: ['visor', 'aroEsq + aroDir'] });
    /* o trecho ao contrário é o lado de baixo, que fica a 10 mm só nas pontas */
    expect(comFaixa([...semFundo, v], { ...faixa, trecho: { de: trecho.ate, ate: trecho.de } }).relatorio.faixas[0].ok).toBe(false);
  });

  it('recusa campo malformado dizendo o que recebeu, o que esperava e um exemplo', () => {
    const alca = camada('alca', [[40, 15], [20, 40], [40, 65]]);
    expect(() => comFolga(alca, { folgaMinima: '20' })).toThrow(/folgas\[0\]\.folgaMinima: recebeu "20"; esperado um número de mm maior que zero; exemplo: \{ entre:/);
    expect(() => comFolga(alca, { entre: ['tampa', 'cabo'] })).toThrow(/nenhuma vista tem as camadas "tampa" e "cabo"/);
    expect(() => comFolga(alca, { vista: 'lateral', entre: ['tampa', 'cabo'] })).toThrow(/a camada "cabo" não existe na vista lateral; as camadas com nome dela são tampa, alca/);
    expect(() => comFolga(alca, { folga: 20 })).toThrow(/recebeu o campo folga, que não existe; esperado só entre, folgaMinima, motivo, vista, tolerancia/);
    expect(() => comFolga(alca, { tolerancia: 20 })).toThrow(/folgas\[0\]\.tolerancia: recebeu 20; esperado um número de mm, zero ou mais e menor que a folgaMinima/);
    expect(() => comFolga(alca, { motivo: '' })).toThrow(/folgas\[0\]\.motivo: recebeu ""/);
    expect(() => prancha({ ...base([caixa, tampa]), folgas: { entre: [] } })).toThrow(/folgas: recebeu .*; esperado uma lista; exemplo: folgas: \[/);
    const v = visor([[-40, 30], [40, 30], [40, 60], [-40, 60]]);
    expect(() => comFaixa([aro, v], { faixa: ['visor'] })).toThrow(/faixas\[0\]\.faixa: recebeu \["visor"\]; esperado \[camada de dentro, camada de fora\]/);
    expect(() => comFaixa([aro, v], { tolerancia: -1 })).toThrow(/faixas\[0\]\.tolerancia: recebeu -1; esperado um número de mm, zero ou mais; exemplo: \{ faixa:/);
    expect(() => comFaixa([aro, v], { trecho: { de: [40, 30], ate: [0, 45] } })).toThrow(/faixas\[0\]\.trecho\.ate: recebeu \[0,45\], a 15 mm da linha visor na vista lateral; esperado um ponto dela/);
  });
});
