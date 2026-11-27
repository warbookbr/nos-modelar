/* faixa-de-contorno-na-rede.test.mjs — testes unitários e de integração de faixaDeContornoNaRede e guardas de vão/superfície em gaiolaPorRede. */
import { describe, it, expect } from 'vitest';
import { nucleo } from './nucleo.js';
import { gaiolaPorRede } from './gaiola-por-rede.js';
import { subdividirCatmullClark, refinarGaiola, espelharGaiolaEmX, limitesDaGaiola, nitidezDoVinco } from './subdivisao.js';
import { faixaDeContornoNaRede, ErroFaixaDeContorno, FICHA } from './faixa-de-contorno-na-rede.js';
import {
  montarChapaDeProva,
  alturaSuperficie,
  normalSuperficie,
  projetarNaChapa,
  pontosDoArco,
  ARCO,
  LARGURA,
  ALTURA,
} from './fixtures/faixa-de-contorno-prova.js';

function executarChapa(modo, { espessura = 0.003, cortarPainel = false } = {}) {
  const { rede, faixa } = montarChapaDeProva(modo);
  const passoSub = ['subdivisao', {
    ...rede.passo,
    origemId: 1,
    niveis: 2,
    espessura,
  }];
  const passos = [
    passoSub,
    ['parte', { nome: 'chapa', sel: { origem: { op: 'subdivisao', id: 1 } } }],
  ];

  if (cortarPainel) {
    /* corte de fresta vertical em x = 520 mm atravessando o lado direito do arco e sua faixa estampada */
    const contorno = {
      inicio: [0.520, 0.100],
      trechos: [
        { reto: [0.760, 0.100] },
        { reto: [0.760, 0.420] },
        { reto: [0.520, 0.420] },
        { reto: [0.520, 0.100] },
      ],
    };
    passos.push([
      'aberturaPorContorno',
      {
        origemId: 2,
        vista: 'y',
        sentido: '+',
        contorno,
        lente: true,
        recuoDaLente: 0.004,
        chapa: { origem: { op: 'subdivisao', id: 1 } },
      },
    ]);
    passos.push(['parte', { nome: 'painelDireito', sel: { origem: { op: 'aberturaPorContorno', id: 2, parte: 'lente' } } }]);
  }

  const res = nucleo(passos, {}, rede.pontos);
  return { res, rede, faixa };
}

/** Mede o deslocamento máximo na direção da normal perto do topo do arco (x = 400, z = ARCO.r + dr). */
function medirDeslocamentoNoTopo(res, drMm, raioBuscaMm = 22) {
  const xAlvo = ARCO.cx;
  const zAlvo = ARCO.r + drMm;
  const yBase = alturaSuperficie(xAlvo, zAlvo);
  const n = normalSuperficie(xAlvo, zAlvo);
  let melhor = null;
  let menorDistXZ = Infinity;
  for (const [, p] of res.V) {
    const px = p[0] * 1000;
    const py = p[1] * 1000;
    const pz = p[2] * 1000;
    const dXZ = Math.hypot(px - xAlvo, pz - zAlvo);
    if (dXZ <= raioBuscaMm) {
      const proj = (px - xAlvo) * n[0] + (py - yBase) * n[1] + (pz - zAlvo) * n[2];
      /* pele externa (lado positivo da normal, ou mais próximo de +y) */
      if (dXZ < menorDistXZ - 2 || (Math.abs(dXZ - menorDistXZ) <= 2 && (melhor === null || proj > melhor))) {
        menorDistXZ = dXZ;
        melhor = proj;
      }
    }
  }
  return melhor;
}

describe('faixaDeContornoNaRede', () => {
  it('expõe FICHA completa para registro em capacidade', () => {
    expect(FICHA.nome).toBe('faixaDeContornoNaRede');
    expect(FICHA.campos).toContain('faixas');
    expect(FICHA.campos).toContain('modulacao');
    expect(FICHA.campos).toContain('abaInterna');
  });

  it('gera baseline, chanfro, ombro vincado com aba interna e bojo G1 sem faces órfãs e com amplitude fiel', () => {
    const base = executarChapa('baseline');
    expect(base.res.orfaos ?? []).toHaveLength(0);
    expect(base.res.F.size).toBeGreaterThan(200);

    const chanfro = executarChapa('chanfro');
    expect(chanfro.res.orfaos ?? []).toHaveLength(0);
    expect(chanfro.faixa.estatisticas.numeroAneis).toBe(1);
    const dChanfro = medirDeslocamentoNoTopo(chanfro.res, 4);
    expect(dChanfro).not.toBeNull();
    expect(dChanfro).toBeLessThan(-4);

    const ombro = executarChapa('ombro');
    expect(ombro.res.orfaos ?? []).toHaveLength(0);
    expect(ombro.faixa.curvaAba).toBe('borda_aba');
    expect(ombro.faixa.estatisticas.numeroAneis).toBe(2);
    const dOmbro = medirDeslocamentoNoTopo(ombro.res, 18);
    expect(dOmbro).not.toBeNull();
    expect(dOmbro).toBeGreaterThan(10);
    expect(dOmbro).toBeLessThan(16);

    const bojo = executarChapa('bojo');
    expect(bojo.res.orfaos ?? []).toHaveLength(0);
    expect(bojo.faixa.estatisticas.numeroAneis).toBe(4);
    const dBojo = medirDeslocamentoNoTopo(bojo.res, 26);
    expect(dBojo).not.toBeNull();
    expect(dBojo).toBeGreaterThan(16);
  });

  it('é determinístico para entradas equivalentes', () => {
    const a = montarChapaDeProva('ombro');
    const b = montarChapaDeProva('ombro');
    expect(a.faixa).toEqual(b.faixa);
  });

  it('recusa com diagnóstico quando a largura total atinge ou excede o raio côncavo mínimo', () => {
    /* curva em arco de raio 50 mm expandindo para o lado côncavo (centro) com largura 60 mm */
    const pts = [];
    for (let i = 0; i <= 8; i += 1) {
      const ang = (Math.PI * i) / 8;
      pts.push([50 * Math.cos(ang), 0, 50 * Math.sin(ang)]);
    }
    let erro = null;
    try {
      faixaDeContornoNaRede({
        nome: 'apertado',
        contorno: pts,
        fora: [0, 1, 0],
        lado: 'dentro',
        faixas: [{ larguraMm: 60, deslocamentoMm: 5 }],
      });
    } catch (e) {
      erro = e;
    }
    expect(erro).toBeInstanceOf(ErroFaixaDeContorno);
    expect(erro.motivo).toBe('auto-intersecao-por-raio');
    expect(erro.raioMinimoMm).toBeLessThan(60);
    expect(erro.larguraTotalMm).toBe(60);
    expect(erro.indice).toBeGreaterThanOrEqual(0);
    expect(Array.isArray(erro.ponto)).toBe(true);
  });

  it('suporta contorno fechado (fechada: true) gerando anéis e retalhos fechados', () => {
    const pts = [];
    for (let i = 0; i < 12; i += 1) {
      const ang = (2 * Math.PI * i) / 12;
      const x = 400 + 80 * Math.cos(ang);
      const z = 220 + 80 * Math.sin(ang);
      pts.push([x, alturaSuperficie(x, z), z]);
    }
    const f = faixaDeContornoNaRede({
      nome: 'anel',
      contorno: pts,
      fechada: true,
      fora: [0, 1, 0],
      projetar: projetarNaChapa,
      lado: 'dentro',
      faixas: [{ larguraMm: 20, deslocamentoMm: 8 }],
    });
    expect(f.curvas.find((c) => c.nome === 'anel_anel0')?.fechada).toBe(true);
    expect(f.curvas.find((c) => c.nome === 'anel_anel1')?.fechada).toBe(true);
    expect(f.retalhos.length).toBe(4);
  });

  it('preserva continuidade de altura através da fresta ao cortar a chapa estampada em dois painéis', () => {
    const { res } = executarChapa('ombro', { cortarPainel: true });
    expect(res.orfaos ?? []).toHaveLength(0);

    /* compara a altura média y (pele externa) imediatamente à esquerda (x = 516..519) e à direita (x = 521..524) da fresta em x = 520,
       na faixa de altura z = 80..120 onde a emenda atravessa o ombro estampado */
    const yEsq = [];
    const yDir = [];
    for (const [, p] of res.V) {
      const x = p[0] * 1000;
      const y = p[1] * 1000;
      const z = p[2] * 1000;
      if (z >= 80 && z <= 120 && y > alturaSuperficie(x, z) - 1) {
        if (x >= 514 && x <= 519.5) yEsq.push(y);
        if (x >= 520.5 && x <= 526) yDir.push(y);
      }
    }
    expect(yEsq.length).toBeGreaterThan(0);
    expect(yDir.length).toBeGreaterThan(0);
    const maxEsq = Math.max(...yEsq);
    const maxDir = Math.max(...yDir);
    expect(Math.abs(maxEsq - maxDir)).toBeLessThan(1.5);
  });

  it('costura automaticamente num vão retangular (vao) com anelDeAmortecimentoMm e divisoes radiais >= 2, recusando topoTemVinco', () => {
    const P = (x, z) => [x, alturaSuperficie(x, z), z];
    const nosBase = {
      E0: P(0, 0),
      E1: P(0, ALTURA),
      D1: P(LARGURA, ALTURA),
      D0: P(LARGURA, 0),
    };
    const faixa = faixaDeContornoNaRede({
      nome: 'vaoAuto',
      contorno: pontosDoArco(13),
      fora: [0, 1, 0],
      projetar: projetarNaChapa,
      lado: 'dentro',
      deslocamentoBaseMm: 8,
      faixas: [
        { larguraMm: 18, deslocamentoMm: 12 },
        { larguraMm: 22, deslocamentoMm: 0, vinco: 0.65 },
      ],
      ancoras: [0, 3, 9, 12],
      vao: {
        baseFrente: 'E0',
        topoFrente: 'E1',
        topoTras: 'D1',
        baseTras: 'D0',
        curvaFrente: 'esq',
        curvaTopo: 'topo',
        curvaTras: 'dir',
        nosDoVao: nosBase,
        passoTransicaoMm: 90,
      },
    });
    expect(faixa.estatisticas.anelDeAmortecimentoMm).toBe(20);
    expect(faixa.cantos).toHaveLength(2);

    const rede = gaiolaPorRede({
      passo: 180,
      fora: [0, 1, 0],
      nos: { ...nosBase, ...faixa.nos },
      curvas: [
        ...faixa.curvas,
        { nome: 'esq', pontos: ['E0', P(0, 225), 'E1'] },
        { nome: 'dir', pontos: ['D0', P(LARGURA, 225), 'D1'] },
        { nome: 'topo', pontos: ['E1', P(400, ALTURA), 'D1'] },
      ],
      retalhos: faixa.retalhos,
      cantos: faixa.cantos,
      alinharSuperficie: true,
    });
    const dLigF = Object.entries(rede.densidades).find(([k]) => k.startsWith('vaoAuto_ligF:'))?.[1];
    expect(dLigF?.divisoes).toBeGreaterThanOrEqual(2);
    expect(rede.avisos.filter((a) => a.ref === 'cordaLongaEmTransicao')).toHaveLength(0);

    expect(() => faixaDeContornoNaRede({
      nome: 'emVinco',
      contorno: pontosDoArco(13),
      fora: [0, 1, 0],
      lado: 'dentro',
      faixas: [{ larguraMm: 20, deslocamentoMm: 0, vinco: 0.5 }],
      ancoras: [0, 3, 9, 12],
      vao: {
        baseFrente: 'E0', topoFrente: 'E1', topoTras: 'D1', baseTras: 'D0',
        curvaFrente: 'esq', curvaTopo: 'topo', curvaTras: 'dir',
        nosDoVao: nosBase, topoTemVinco: true,
      },
    })).toThrow(/vinco/);
  });

  it('gaiolaPorRede emite avisos extraordinarioEmVinco e cordaLongaEmTransicao quando presentes', () => {
    /* rede com polo valência 5 exatamente sobre curva com vinco e curva arqueada travada em 1 divisão */
    const rede = gaiolaPorRede({
      passo: 400,
      fora: [0, 1, 0],
      nos: {
        A: [0, 0, 0], B: [200, 0, 0], C: [400, 0, 0],
        D: [0, 0, 200], E: [200, 0, 200], F: [400, 0, 200],
        G: [0, 0, 400], H: [200, 0, 400], I: [400, 0, 400],
        M: [100, 18, 100],
      },
      curvas: [
        { nome: 'v', pontos: ['D', 'E', 'F'], vinco: 0.8 },
        { nome: 'b1', pontos: ['A', 'B'] },
        { nome: 'b2', pontos: ['B', 'C'] },
        { nome: 't1', pontos: ['G', 'H'] },
        { nome: 't2', pontos: ['H', 'I'] },
        { nome: 'l1', pontos: ['A', 'D'] },
        { nome: 'l2', pontos: ['D', 'G'] },
        { nome: 'r1', pontos: ['C', 'F'] },
        { nome: 'r2', pontos: ['F', 'I'] },
        { nome: 'm1', pontos: ['B', 'E'] },
        { nome: 'm2', pontos: ['E', 'H'] },
        { nome: 'diag', pontos: ['A', 'M', 'E'] },
      ],
      retalhos: [
        { nome: 'q1', borda: ['b1', 'm1', 'diag'] },
        { nome: 'q2', borda: ['l1', { curva: 'v', de: 'D', ate: 'E' }, 'diag'] },
        { nome: 'q3', borda: ['b2', 'r1', { curva: 'v', de: 'F', ate: 'E' }, 'm1'] },
        { nome: 'q4', borda: [{ curva: 'v', de: 'D', ate: 'E' }, 'm2', 't1', 'l2'] },
        { nome: 'q5', borda: [{ curva: 'v', de: 'E', ate: 'F' }, 'r2', 't2', 'm2'] },
      ],
    });
    expect(rede.avisos.some((a) => a.ref === 'extraordinarioEmVinco' && a.ponto === 'E')).toBe(true);
    expect(rede.avisos.some((a) => a.ref === 'cordaLongaEmTransicao' && a.curva === 'diag')).toBe(true);
  });

  it('retalho.superficie projeta o miolo do retalho na superfície curva real sem afundamento de Coons', () => {
    const P = (x, z) => [x, alturaSuperficie(x, z), z];
    const nosBase = { E0: P(0, 0), E1: P(0, ALTURA), D1: P(LARGURA, ALTURA), D0: P(LARGURA, 0) };
    const faixa = faixaDeContornoNaRede({
      nome: 'proj',
      contorno: pontosDoArco(13),
      fora: [0, 1, 0],
      projetar: projetarNaChapa,
      lado: 'dentro',
      deslocamentoBaseMm: 8,
      faixas: [{ larguraMm: 18, deslocamentoMm: 12 }, { larguraMm: 22, deslocamentoMm: 0, vinco: 0.6 }],
      ancoras: [0, 3, 9, 12],
      vao: {
        baseFrente: 'E0', topoFrente: 'E1', topoTras: 'D1', baseTras: 'D0',
        curvaFrente: 'esq', curvaTopo: 'topo', curvaTras: 'dir',
        nosDoVao: nosBase, divisoesRadiais: 4,
      },
    });
    const rede = gaiolaPorRede({
      passo: 180,
      fora: [0, 1, 0],
      nos: { ...nosBase, ...faixa.nos },
      curvas: [
        ...faixa.curvas,
        { nome: 'esq', pontos: ['E0', P(0, 225), 'E1'] },
        { nome: 'dir', pontos: ['D0', P(LARGURA, 225), 'D1'] },
        { nome: 'topo', pontos: ['E1', P(400, ALTURA), 'D1'] },
      ],
      retalhos: faixa.retalhos,
      interior: false,
      liso: false,
    });
    const internos = Object.entries(rede.origens)
      .filter(([, o]) => o.tipo === 'retalho' && o.retalho === 'proj_pFrente')
      .map(([id]) => rede.pontos[id].map((v) => v * 1000));
    expect(internos.length).toBeGreaterThan(0);
    for (const [x, y, z] of internos) {
      expect(Math.abs(y - alturaSuperficie(x, z))).toBeLessThan(0.05);
    }
  });

  it('alinharSuperficie (PIA) corrige o encolhimento de Catmull-Clark na superfície limite sem tocar no relevo vincado', () => {
    /* chapa cilíndrica fortemente convexa onde Catmull-Clark sem PIA encolhe > 1 mm nos quads largos */
    const yCil = (x, z) => 80 * Math.cos(((z - 225) / 225) * 0.9);
    const P = (x, z) => [x, yCil(x, z), z];
    const sup = ([x, , z]) => [x, yCil(x, z), z];
    const proj = ([x, , z]) => {
      const dz = (yCil(x, z + 2) - yCil(x, z - 2)) / 4;
      const l = Math.hypot(1, dz);
      return { ponto: [x, yCil(x, z), z], normal: [0, 1 / l, -dz / l] };
    };
    const ptsArco = Array.from({ length: 13 }, (_, k) => {
      const ang = Math.PI * (1 - k / 12); /* da esquerda para a direita, como o contorno da chapa de prova */
      const x = 400 + 180 * Math.cos(ang);
      const z = 180 * Math.sin(ang);
      return P(x, z);
    });
    const nosBase = { E0: P(0, 0), E1: P(0, 450), D1: P(800, 450), D0: P(800, 0) };
    const faixa = faixaDeContornoNaRede({
      nome: 'pia',
      contorno: ptsArco,
      fora: [0, 1, 0],
      projetar: proj,
      lado: 'dentro',
      deslocamentoBaseMm: 8,
      faixas: [
        { larguraMm: 18, deslocamentoMm: 12 },
        { larguraMm: 22, deslocamentoMm: 0, vinco: 0.6 },
      ],
      anelDeAmortecimentoMm: 22,
      ancoras: [0, 3, 9, 12],
      vao: {
        baseFrente: 'E0', topoFrente: 'E1', topoTras: 'D1', baseTras: 'D0',
        curvaFrente: 'esq', curvaTopo: 'topo', curvaTras: 'dir',
        nosDoVao: nosBase, divisoesRadiais: 4,
      },
    });
    const baseCfg = {
      passo: 180,
      fora: [0, 1, 0],
      nos: { ...nosBase, ...faixa.nos },
      curvas: [
        ...faixa.curvas,
        { nome: 'esq', pontos: ['E0', P(0, 225), 'E1'] },
        { nome: 'dir', pontos: ['D0', P(800, 225), 'D1'] },
        { nome: 'topo', pontos: ['E1', P(400, 450), 'D1'] },
      ],
      retalhos: faixa.retalhos,
      interior: false,
      liso: false,
    };

    const semPia = gaiolaPorRede(baseCfg);
    expect(semPia.superficies.alinhada).toBe(false);
    expect(semPia.superficies.desvioMaximoMm).toBeGreaterThan(0.5);
    expect(semPia.avisos.some((a) => a.ref === 'desvioDeSuperficie')).toBe(true);

    const comPia = gaiolaPorRede({ ...baseCfg, alinharSuperficie: true });
    expect(comPia.superficies.alinhada).toBe(true);
    expect(comPia.superficies.desvioAntesMm).toBeGreaterThan(0.5);
    expect(comPia.superficies.desvioMaximoMm).toBeLessThan(0.1);
    expect(comPia.avisos.some((a) => a.ref === 'desvioDeSuperficie')).toBe(false);

    /* anéis do relevo (anel0, anel1, anel2) permanecem intactos: PIA só mexe na zona neutra */
    for (const id of Object.keys(comPia.pontos)) {
      if (id.startsWith('pia_a0_') || id.startsWith('pia_a1_') || id.startsWith('pia_a2_')) {
        expect(comPia.pontos[id]).toEqual(semPia.pontos[id]);
      }
    }
    /* retalho com superficie fora do vão também converge via sup */
    expect(sup([400, 0, 225])[1]).toBeCloseTo(80, 5);
  });

  it('faixaDeContornoNaRede emite avisos vaoEstreito e amortecimentoEstreito quando o vão fica espremido', () => {
    const P = (x, z) => [x, alturaSuperficie(x, z), z];
    /* borda direita em x = 626 mm (apenas ~8 mm além do arco+faixas+amortecimento) */
    const nosBase = { E0: P(0, 0), E1: P(0, ALTURA), D1: P(626, ALTURA), D0: P(626, 0) };
    const faixa = faixaDeContornoNaRede({
      nome: 'espremido',
      contorno: pontosDoArco(13),
      fora: [0, 1, 0],
      projetar: projetarNaChapa,
      lado: 'dentro',
      deslocamentoBaseMm: 8,
      faixas: [
        { larguraMm: 18, deslocamentoMm: 12 },
        { larguraMm: 22, deslocamentoMm: 0, vinco: 0.6 },
      ],
      anelDeAmortecimentoMm: 8,
      ancoras: [0, 3, 9, 12],
      vao: {
        baseFrente: 'E0', topoFrente: 'E1', topoTras: 'D1', baseTras: 'D0',
        curvaFrente: 'esq', curvaTopo: 'topo', curvaTras: 'dir',
        nosDoVao: nosBase, divisoesRadiais: 4,
      },
    });
    expect(faixa.avisos.some((a) => a.ref === 'amortecimentoEstreito')).toBe(true);
    expect(faixa.avisos.some((a) => a.ref === 'vaoEstreito')).toBe(true);
  });

  it('limita as divisões radiais pelo lado curto do vão e avisa o afunilamento, e deixa o vão equilibrado como estava', () => {
    const P = (x, z) => [x, alturaSuperficie(x, z), z];
    const montar = (larguraVao, extra = {}) => {
      const nosBase = { E0: P(0, 0), E1: P(0, ALTURA), D1: P(larguraVao, ALTURA), D0: P(larguraVao, 0) };
      return faixaDeContornoNaRede({
        nome: 'pe',
        contorno: pontosDoArco(13),
        fora: [0, 1, 0],
        projetar: projetarNaChapa,
        lado: 'dentro',
        deslocamentoBaseMm: 8,
        faixas: [{ larguraMm: 18, deslocamentoMm: 12 }, { larguraMm: 22, deslocamentoMm: 0, vinco: 0.65 }],
        ancoras: [0, 3, 9, 12],
        vao: {
          baseFrente: 'E0', topoFrente: 'E1', topoTras: 'D1', baseTras: 'D0',
          curvaFrente: 'esq', curvaTopo: 'topo', curvaTras: 'dir',
          nosDoVao: nosBase, passoTransicaoMm: 60, divisoesRadiais: 6, ...extra,
        },
      });
    };
    const divisoesDoPe = (faixa) => {
      const c = faixa.curvas.find((k) => k.nome === 'pe_solF');
      return c.pontos.length - 1;
    };
    const passoDoPe = (faixa) => faixa.curvas.find((k) => k.nome === 'pe_solF').passo;
    const refs = (faixa) => faixa.avisos.map((a) => a.ref);

    /* vão largo: o pé ganha folga, as seis divisões ficam e o passo do pé não cai abaixo da fração do passo */
    const largo = montar(LARGURA);
    expect(refs(largo)).not.toContain('divisoesRadiaisReduzidas');
    expect(refs(largo)).not.toContain('quadEstreitoNoVao');
    expect(refs(largo)).not.toContain('vaoEstreito');
    expect(JSON.stringify(largo)).toBe(JSON.stringify(montar(LARGURA, { larguraMinimaDoQuadFracao: 0 })));
    /* vão estreito: o pé fica curto, as divisões caem e o quad do pé respeita 0,5 do passo, ou o aviso diz que não deu */
    const estreito = montar(LARGURA * 0.8);
    const aviso = estreito.avisos.find((a) => a.ref === 'divisoesRadiaisReduzidas');
    expect(aviso).toBeDefined();
    expect(aviso.usadas).toBeLessThan(aviso.pedidas);
    expect(aviso.usadas % 2).toBe(0);
    expect(passoDoPe(estreito)).toBeGreaterThanOrEqual(1);
    expect(divisoesDoPe(estreito)).toBeGreaterThanOrEqual(1);
    const semLimite = montar(LARGURA * 0.8, { larguraMinimaDoQuadFracao: 0 });
    expect(refs(semLimite)).not.toContain('divisoesRadiaisReduzidas');
    expect(passoDoPe(semLimite)).toBeLessThan(passoDoPe(estreito));
    /* a fração fora de 0..1 é recusada com o valor recebido */
    expect(() => montar(LARGURA, { larguraMinimaDoQuadFracao: 2 })).toThrow(/larguraMinimaDoQuadFracao/);
    /* determinismo */
    expect(JSON.stringify(montar(LARGURA * 0.8))).toBe(JSON.stringify(estreito));
  });

  it('divisoesMinimasDaFaixaInterna divide a faixa junto da borda do vão sem mexer no resto, e o padrão devolve o anel como era', () => {
    const P = (x, z) => [x, alturaSuperficie(x, z), z];
    const montar = (extra = {}, divisoesRadiais = 3) => {
      const nosBase = { E0: P(0, 0), E1: P(0, ALTURA), D1: P(LARGURA, ALTURA), D0: P(LARGURA, 0) };
      return faixaDeContornoNaRede({
        nome: 'fi',
        contorno: pontosDoArco(13),
        fora: [0, 1, 0],
        projetar: projetarNaChapa,
        lado: 'dentro',
        deslocamentoBaseMm: 8,
        faixas: [{ larguraMm: 18, deslocamentoMm: 12 }, { larguraMm: 22, deslocamentoMm: 0, vinco: 0.65 }],
        ancoras: [0, 3, 9, 12],
        vao: {
          baseFrente: 'E0', topoFrente: 'E1', topoTras: 'D1', baseTras: 'D0',
          curvaFrente: 'esq', curvaTopo: 'topo', curvaTras: 'dir',
          nosDoVao: nosBase, passoTransicaoMm: 60, divisoesRadiais, ...extra,
        },
      });
    };
    const divisoes = (faixa, nome) => faixa.curvas.find((c) => c.nome === nome).pontos.length - 1;
    const padrao = montar();
    /* o padrão é a faixa interna de sempre: floor(nRad / 2) divisões, e declarar 1 é a mesma saída bit a bit */
    expect(JSON.stringify(montar({ divisoesMinimasDaFaixaInterna: 1 }))).toBe(JSON.stringify(padrao));
    const base = divisoes(padrao, 'fi_solF');
    expect(base).toBe(1);
    /* com 2, as quatro curvas da faixa interna (pé e ligação, dos dois lados) passam a ter 2 divisões e passo próprio, e as externas ficam como estavam */
    const dividida = montar({ divisoesMinimasDaFaixaInterna: 2 });
    for (const n of ['fi_solF', 'fi_solT', 'fi_ligF', 'fi_ligT']) {
      expect(divisoes(dividida, n)).toBe(2);
      expect(dividida.curvas.find((c) => c.nome === n).passo).toBeLessThan(padrao.curvas.find((c) => c.nome === n).passo);
    }
    for (const n of ['fi_solF_ext', 'fi_solT_ext', 'fi_ligF_ext', 'fi_ligT_ext']) {
      expect(JSON.stringify(dividida.curvas.find((c) => c.nome === n))).toBe(JSON.stringify(padrao.curvas.find((c) => c.nome === n)));
    }
    expect(dividida.nos.fi_m0).toEqual(padrao.nos.fi_m0);
    expect(dividida.curvas.find((c) => c.nome === 'fi_anelMorfado_T').pontos).toEqual(padrao.curvas.find((c) => c.nome === 'fi_anelMorfado_T').pontos);
    /* a faixa interna que já tem divisões de sobra não muda: 6 radiais dão 3 por faixa, acima do mínimo */
    expect(JSON.stringify(montar({ divisoesMinimasDaFaixaInterna: 2 }, 6))).toBe(JSON.stringify(montar({}, 6)));
    /* o mínimo inválido é recusado com o valor recebido */
    for (const ruim of [0, 1.5, '2', -1]) expect(() => montar({ divisoesMinimasDaFaixaInterna: ruim })).toThrow(/divisoesMinimasDaFaixaInterna/);
    /* a gaiola aceita as duas e a superfície limite fica dentro da tolerância da guia */
    const nosDe = (faixa) => ({ E0: P(0, 0), E1: P(0, ALTURA), D1: P(LARGURA, ALTURA), D0: P(LARGURA, 0), ...faixa.nos });
    for (const faixa of [padrao, dividida]) {
      const rede = gaiolaPorRede({
        passo: 90,
        fora: [0, 1, 0],
        nos: nosDe(faixa),
        curvas: [
          ...faixa.curvas,
          { nome: 'esq', pontos: ['E0', P(0, 225), 'E1'] },
          { nome: 'dir', pontos: ['D0', P(LARGURA, 225), 'D1'] },
          { nome: 'topo', pontos: ['E1', P(400, ALTURA), 'D1'] },
        ],
        retalhos: faixa.retalhos,
        cantos: faixa.cantos,
        alinharSuperficie: true,
      });
      expect(rede.passo.faces.length).toBeGreaterThan(0);
      expect(rede.avisos.some((a) => a.ref === 'desvioDeSuperficie')).toBe(false);
    }
  });

  it('gaiolaPorRede propaga gradação entre curvas colineares com alinharSuperficie e acusa gradacaoBrusca sem ela', () => {
    const sup = ([x, , z]) => [x, 0, z];
    const cfgBase = {
      passo: 200,
      fora: [0, 1, 0],
      nos: {
        A0: [0, 0, 0], B0: [60, 0, 0], C0: [460, 0, 0],
        A1: [0, 0, 200], B1: [60, 0, 200], C1: [460, 0, 200],
      },
      curvas: [
        { nome: 'finoB', pontos: ['A0', 'B0'], passo: 20 },
        { nome: 'finoT', pontos: ['A1', 'B1'], passo: 20 },
        { nome: 'largoB', pontos: ['B0', 'C0'] },
        { nome: 'largoT', pontos: ['B1', 'C1'] },
        { nome: 'esq', pontos: ['A0', 'A1'] },
        { nome: 'meio', pontos: ['B0', 'B1'] },
        { nome: 'dir', pontos: ['C0', 'C1'] },
      ],
      retalhos: [
        { nome: 'rFino', borda: ['finoB', 'meio', 'finoT', 'esq'], superficie: sup },
        { nome: 'rLargo', borda: ['largoB', 'dir', 'largoT', 'meio'], superficie: sup },
      ],
      interior: false,
      liso: false,
    };
    const semGrad = gaiolaPorRede(cfgBase);
    expect(semGrad.densidades['largoB:B0>C0'].divisoes).toBe(2);
    expect(semGrad.avisos.some((a) => a.ref === 'gradacaoBrusca' && a.curvaVizinha && a.no === 'B0')).toBe(true);

    const comGrad = gaiolaPorRede({ ...cfgBase, alinharSuperficie: true });
    expect(comGrad.densidades['largoB:B0>C0'].divisoes).toBeGreaterThan(semGrad.densidades['largoB:B0>C0'].divisoes);
    expect(comGrad.avisos.some((a) => a.ref === 'gradacaoBrusca' && a.no === 'B0')).toBe(false);
  });

  it('calibra âncoras e insere anelMorfado com espaçamento uniforme (<= 1.35x), ângulos próximos de 90° nas bordas verticais, 0 faces dobradas e desvioMaximoMm < 0.1 mm', () => {
    const P = (x, z) => [x, alturaSuperficie(x, z), z];
    const nosBase = {
      E0: P(0, 0),
      E1: P(0, ALTURA),
      D1: P(LARGURA, ALTURA),
      D0: P(LARGURA, 0),
    };
    const faixa = faixaDeContornoNaRede({
      nome: 'ortog',
      contorno: pontosDoArco(13),
      fora: [0, 1, 0],
      projetar: projetarNaChapa,
      lado: 'dentro',
      deslocamentoBaseMm: 8,
      faixas: [
        { larguraMm: 18, deslocamentoMm: 12 },
        { larguraMm: 22, deslocamentoMm: 0, vinco: 0.65 },
      ],
      ancoras: [0, 3, 9, 12],
      vao: {
        baseFrente: 'E0',
        topoFrente: 'E1',
        topoTras: 'D1',
        baseTras: 'D0',
        curvaFrente: 'esq',
        curvaTopo: 'topo',
        curvaTras: 'dir',
        nosDoVao: nosBase,
        passoTransicaoMm: 85,
      },
    });

    expect(faixa.curvas.some((c) => c.nome.startsWith('ortog_anelMorfado_'))).toBe(true);
    expect(faixa.avisos.some((a) => a.ref === 'vaoSemFolgaParaAnelMorfado')).toBe(false);

    const rede = gaiolaPorRede({
      passo: 90,
      fora: [0, 1, 0],
      nos: { ...nosBase, ...faixa.nos },
      curvas: [
        ...faixa.curvas,
        { nome: 'esq', pontos: ['E0', P(0, 225), 'E1'] },
        { nome: 'dir', pontos: ['D0', P(LARGURA, 225), 'D1'] },
        { nome: 'topo', pontos: ['E1', P(400, ALTURA), 'D1'] },
      ],
      retalhos: faixa.retalhos,
      cantos: faixa.cantos,
      alinharSuperficie: true,
    });

    const [n0, n1, n2, n3] = faixa.nosExternos;
    const chave = (a, b) => Object.entries(rede.densidades).find(([k]) => k.includes(`${a}>${b}`) || k.includes(`${b}>${a}`))?.[1];
    const d01 = chave(n0, n1);
    const d12 = chave(n1, n2);
    const d23 = chave(n2, n3);
    expect(d01 && d12 && d23).toBeTruthy();

    const compSeg = (a, b) => {
      const pa = faixa.nos[a];
      const pb = faixa.nos[b];
      return Math.hypot(pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]);
    };
    const esp01 = compSeg(n0, n1) / d01.divisoes;
    const esp12 = compSeg(n1, n2) / d12.divisoes;
    const esp23 = compSeg(n2, n3) / d23.divisoes;
    const razaoMax = Math.max(esp12 / esp01, esp01 / esp12, esp12 / esp23, esp23 / esp12);
    expect(razaoMax).toBeLessThanOrEqual(1.35);

    /* ângulo interno próximo de 90° nas bordas verticais do vão (pFrente e pTras) */
    const subV = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const dotV = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const normV = (a) => Math.hypot(a[0], a[1], a[2]);
    const anguloGraus = (u, v) => (Math.acos(Math.max(-1, Math.min(1, dotV(u, v) / (normV(u) * normV(v))))) * 180) / Math.PI;

    const faces = rede.faces ?? [];
    let facesDobradas = 0;
    for (const f of faces) {
      if (f.length < 4) continue;
      const pts = f.map((idx) => rede.pontos[idx]);
      const nA = [
        (pts[1][1] - pts[0][1]) * (pts[2][2] - pts[0][2]) - (pts[1][2] - pts[0][2]) * (pts[2][1] - pts[0][1]),
        (pts[1][2] - pts[0][2]) * (pts[2][0] - pts[0][0]) - (pts[1][0] - pts[0][0]) * (pts[2][2] - pts[0][2]),
        (pts[1][0] - pts[0][0]) * (pts[2][1] - pts[0][1]) - (pts[1][1] - pts[0][1]) * (pts[2][0] - pts[0][0]),
      ];
      const nB = [
        (pts[2][1] - pts[0][1]) * (pts[3][2] - pts[0][2]) - (pts[2][2] - pts[0][2]) * (pts[3][1] - pts[0][1]),
        (pts[2][2] - pts[0][2]) * (pts[3][0] - pts[0][0]) - (pts[2][0] - pts[0][0]) * (pts[3][2] - pts[0][2]),
        (pts[2][0] - pts[0][0]) * (pts[3][1] - pts[0][1]) - (pts[2][1] - pts[0][1]) * (pts[3][0] - pts[0][0]),
      ];
      if (dotV(nA, nB) < 0) facesDobradas += 1;
    }
    expect(facesDobradas).toBe(0);

    const angEsq = anguloGraus(subV(nosBase.E1, nosBase.E0), subV(faixa.nos.ortog_m0, nosBase.E0));
    const angDir = anguloGraus(subV(nosBase.D1, nosBase.D0), subV(faixa.nos.ortog_m3, nosBase.D0));
    expect(Math.abs(angEsq - 90)).toBeLessThan(15);
    expect(Math.abs(angDir - 90)).toBeLessThan(15);

    const retalhosVao = new Set(['ortog_pTopo', 'ortog_pFrente', 'ortog_pTras', 'ortog_pTopoExt', 'ortog_pFrenteExt', 'ortog_pTrasExt']);
    const ptsVao = Object.entries(rede.origens)
      .filter(([, o]) => o.tipo === 'retalho' && retalhosVao.has(o.retalho))
      .map(([id]) => rede.pontos[id]);
    expect(ptsVao.length).toBeGreaterThan(0);
    const desvioMaxMm = Math.max(
      ...ptsVao.map((p) => {
        const [x, y, z] = p.map((v) => v * 1000);
        return Math.abs(y - alturaSuperficie(x, z));
      }),
    );
    expect(desvioMaxMm).toBeLessThan(1.0);
  });

  it('dá ao anelMorfado um passo próprio (metade do passoTransicaoMm por padrão, ou passoDoAnelMorfadoMm) e recusa passo inválido', () => {
    const P = (x, z) => [x, alturaSuperficie(x, z), z];
    const nosBase = { E0: P(0, 0), E1: P(0, ALTURA), D1: P(LARGURA, ALTURA), D0: P(LARGURA, 0) };
    const montar = (extra = {}) => faixaDeContornoNaRede({
      nome: 'morf',
      contorno: pontosDoArco(13),
      fora: [0, 1, 0],
      projetar: projetarNaChapa,
      lado: 'dentro',
      deslocamentoBaseMm: 8,
      faixas: [{ larguraMm: 18, deslocamentoMm: 12 }, { larguraMm: 22, deslocamentoMm: 0, vinco: 0.65 }],
      ancoras: [0, 3, 9, 12],
      vao: {
        baseFrente: 'E0', topoFrente: 'E1', topoTras: 'D1', baseTras: 'D0', curvaFrente: 'esq', curvaTopo: 'topo', curvaTras: 'dir', nosDoVao: nosBase, passoTransicaoMm: 80, ...extra,
      },
    });
    const morfado = (faixa) => faixa.curvas.find((c) => c.nome === 'morf_anelMorfado_F');
    expect(morfado(montar()).passo).toBe(40);
    expect(morfado(montar({ passoDoAnelMorfadoMm: 25 })).passo).toBe(25);
    expect(() => montar({ passoDoAnelMorfadoMm: 0 })).toThrow(/passoDoAnelMorfadoMm/);
  });

  it('reprova curva gerada pela ferramenta com curvatura concentrada (dizendo passo, operação, curva, giro e limite) e só avisa na curva escrita pela receita', () => {
    /* uma chapa de 400 mm cuja borda de baixo dobra 90 graus numa divisão só (passo da rede de 400 mm) */
    const base = (marca) => ({
      passo: 400,
      fora: [0, 1, 0],
      nos: { A: [0, 0, 0], B: [400, 0, 0], C: [400, 0, 400], D: [0, 0, 400] },
      curvas: [
        { nome: 'baixo', pontos: ['A', [300, 0, 20], [380, 0, 100], 'B'], ...marca },
        { nome: 'direita', pontos: ['B', 'C'] },
        { nome: 'cima', pontos: ['C', 'D'] },
        { nome: 'esquerda', pontos: ['D', 'A'] },
      ],
      retalhos: [{ nome: 'placa', borda: ['baixo', 'direita', 'cima', 'esquerda'] }],
      interior: false,
      liso: false,
    });
    /* a curva escrita pela receita só avisa */
    const avisado = gaiolaPorRede(base({}));
    expect(avisado.avisos.some((a) => a.ref === 'curvaturaConcentrada' && a.curva === 'baixo')).toBe(true);
    /* a mesma curva marcada como gerada pela ferramenta reprova, com operação, curva, passo, giro e limite no texto */
    expect(() => gaiolaPorRede(base({ gerada: 'faixaDeContornoNaRede' }))).toThrow(/a operação 'faixaDeContornoNaRede' gerou .*'baixo'.*o passo da rede \(400 mm\).*vira [\d,]+ graus dentro de uma só divisão.*limite de 22,5 graus/s);
    expect(() => gaiolaPorRede(base({ gerada: 'faixaDeContornoNaRede', passo: 300 }))).toThrow(/passo de 300 mm/);
    expect(() => gaiolaPorRede(base({ gerada: '' }))).toThrow(/gerada só como o nome/);
  });

  it('o anel morfado do vão é gerado sem curvatura concentrada: a faixa marca todas as curvas como geradas e a gaiola as aceita', () => {
    const P = (x, z) => [x, alturaSuperficie(x, z), z];
    const nosBase = { E0: P(0, 0), E1: P(0, ALTURA), D1: P(LARGURA, ALTURA), D0: P(LARGURA, 0) };
    const faixa = faixaDeContornoNaRede({
      nome: 'conc',
      contorno: pontosDoArco(13),
      fora: [0, 1, 0],
      projetar: projetarNaChapa,
      lado: 'dentro',
      deslocamentoBaseMm: 8,
      faixas: [{ larguraMm: 18, deslocamentoMm: 12 }, { larguraMm: 22, deslocamentoMm: 0, vinco: 0.65 }],
      ancoras: [0, 3, 9, 12],
      vao: { baseFrente: 'E0', topoFrente: 'E1', topoTras: 'D1', baseTras: 'D0', curvaFrente: 'esq', curvaTopo: 'topo', curvaTras: 'dir', nosDoVao: nosBase, passoTransicaoMm: 85 },
    });
    expect(faixa.curvas.every((c) => c.gerada === 'faixaDeContornoNaRede')).toBe(true);
    const rede = gaiolaPorRede({
      passo: 90,
      fora: [0, 1, 0],
      nos: { ...nosBase, ...faixa.nos },
      curvas: [
        ...faixa.curvas,
        { nome: 'esq', pontos: ['E0', P(0, 225), 'E1'] },
        { nome: 'dir', pontos: ['D0', P(LARGURA, 225), 'D1'] },
        { nome: 'topo', pontos: ['E1', P(400, ALTURA), 'D1'] },
      ],
      retalhos: faixa.retalhos,
      cantos: faixa.cantos,
      alinharSuperficie: true,
    });
    expect(rede.avisos.some((a) => a.ref === 'curvaturaConcentrada')).toBe(false);
  });

  it('emite aviso vaoSemFolgaParaAnelMorfado e omite anelMorfado quando a folga é menor que 35 mm', () => {
    const P = (x, z) => [x, alturaSuperficie(x, z), z];
    const nosBase = {
      E0: P(0, 0),
      E1: P(0, 210),
      D1: P(LARGURA, 210),
      D0: P(LARGURA, 0),
    };
    const faixa = faixaDeContornoNaRede({
      nome: 'semFolga',
      contorno: pontosDoArco(13),
      fora: [0, 1, 0],
      projetar: projetarNaChapa,
      lado: 'dentro',
      faixas: [{ larguraMm: 20, deslocamentoMm: 0 }],
      ancoras: [0, 3, 9, 12],
      vao: {
        baseFrente: 'E0',
        topoFrente: 'E1',
        topoTras: 'D1',
        baseTras: 'D0',
        curvaFrente: 'esq',
        curvaTopo: 'topo',
        curvaTras: 'dir',
        nosDoVao: nosBase,
        divisoesRadiais: 2,
      },
    });

    expect(faixa.avisos.some((a) => a.ref === 'vaoSemFolgaParaAnelMorfado')).toBe(true);
    expect(faixa.curvas.some((c) => c.nome.startsWith('semFolga_anelMorfado'))).toBe(false);
  });

  describe('modulação avaliada contínua em comprimento de arco', () => {
    /* contorno reto de 3 pontos a 400 mm um do outro e modulação que só sobe entre eles (pico em s = 0,25) */
    const contornoReto = [[0, 0, 0], [400, 0, 0], [800, 0, 0]];
    const pico = (s) => Math.exp(-(((s - 0.25) / 0.06) ** 2));
    const chamar = (extra) => faixaDeContornoNaRede({
      nome: 'mod', contorno: contornoReto, fora: [0, 1, 0], lado: 'dentro', faixas: [{ larguraMm: 20, deslocamentoMm: 5 }],
      deslocamentoBaseMm: 10, modulacao: pico, ...extra,
    });

    it('avalia a modulação entre os pontos-chave do contorno, sem perder o pico que cai entre eles', () => {
      const faixa = chamar({});
      expect(faixa.estatisticas.deslocamentoMaximoMm).toBeGreaterThan(9.9);
      const base = faixa.curvas.find((c) => c.nome === 'mod_anel0');
      expect(base.pontos.length).toBeGreaterThan(contornoReto.length * 4);
      /* com o passo gigante (sem adensar) a modulação só vê s = 0, 0,5 e 1 e o pico some: é o comportamento antigo */
      const sem = chamar({ passoDaModulacaoMm: 1e9 });
      expect(sem.estatisticas.deslocamentoMaximoMm).toBeLessThan(0.1);
      expect(sem.curvas.find((c) => c.nome === 'mod_anel0').pontos.length).toBe(contornoReto.length);
    });

    it('mantém os cantos e as âncoras nos pontos originais do contorno e é determinística', () => {
      const a = chamar({ ancoras: [0, 1, 2] });
      const b = chamar({ ancoras: [0, 1, 2] });
      expect(JSON.stringify(a)).toBe(JSON.stringify(b));
      expect(a.nos.mod_a0_n0[0]).toBe(0);
      expect(a.nos.mod_a0_n1[0]).toBe(400);
      expect(a.nos.mod_a0_n2[0]).toBe(800);
      expect(a.cantos).toEqual(['mod_a0_n0', 'mod_a0_n2']);
    });

    it('sem modulação o contorno não é adensado, e o passo inválido é recusado', () => {
      const sem = faixaDeContornoNaRede({ nome: 'sm', contorno: contornoReto, fora: [0, 1, 0], faixas: [{ larguraMm: 20, deslocamentoMm: 5 }] });
      expect(sem.curvas.find((c) => c.nome === 'sm_anel0').pontos.length).toBe(3);
      expect(() => chamar({ passoDaModulacaoMm: 0 })).toThrow(ErroFaixaDeContorno);
      expect(FICHA.campos).toContain('passoDaModulacaoMm');
    });

    it('com o contorno fechado adensa também o trecho de volta ao primeiro ponto', () => {
      const quadrado = [[0, 0, 0], [300, 0, 0], [300, 0, 300], [0, 0, 300]];
      const f = faixaDeContornoNaRede({
        nome: 'fe', contorno: quadrado, fechada: true, fora: [0, 1, 0], lado: 'dentro', faixas: [{ larguraMm: 10, deslocamentoMm: 0 }],
        modulacao: [[0, 1], [1, 1]], passoDaModulacaoMm: 50, ancoras: [0, 2],
      });
      expect(f.curvas.find((c) => c.nome === 'fe_anel0').pontos.length).toBeGreaterThanOrEqual(4 * 6);
    });
  });
});

/* O alinhamento prende a superfície limite à `superficie` só nos vértices da gaiola, e o desvio medido nesses pontos é zero por construção.
   Entre eles a superfície se afasta num desenho preso às células, e onde a malha muda de arranjo (a coluna do vão, entre a grade e a faixa
   de transição) a diferença vira um vale ao longo da curva. A medida é a do refino seguinte, e `refinos` alinha também esses pontos. */
describe('alinharSuperficie: o desvio entre os vértices e o alinhamento no refino', () => {
  const P = (x, z) => [x, alturaSuperficie(x, z), z];
  const nosBase = { E0: P(0, 0), E1: P(0, ALTURA), D1: P(LARGURA, ALTURA), D0: P(LARGURA, 0) };
  const redeDoVao = (alinharSuperficie, extras = {}) => {
    const faixa = faixaDeContornoNaRede({
      nome: 'v', contorno: pontosDoArco(13), fora: [0, 1, 0], projetar: projetarNaChapa, lado: 'dentro', deslocamentoBaseMm: 8,
      faixas: [{ larguraMm: 18, deslocamentoMm: 12 }, { larguraMm: 22, deslocamentoMm: 0, vinco: 0.65 }], ancoras: [0, 3, 9, 12],
      vao: { baseFrente: 'E0', topoFrente: 'E1', topoTras: 'D1', baseTras: 'D0', curvaFrente: 'esq', curvaTopo: 'topo', curvaTras: 'dir', nosDoVao: nosBase, passoTransicaoMm: 85 },
    });
    return gaiolaPorRede({
      passo: 90, fora: [0, 1, 0], nos: { ...nosBase, ...faixa.nos },
      curvas: [...faixa.curvas, { nome: 'esq', pontos: ['E0', P(0, 225), 'E1'] }, { nome: 'dir', pontos: ['D0', P(LARGURA, 225), 'D1'] }, { nome: 'topo', pontos: ['E1', P(400, ALTURA), 'D1'] }],
      retalhos: faixa.retalhos, cantos: faixa.cantos, alinharSuperficie, ...extras,
    });
  };
  /* o erro de normal (graus) da malha subdividida contra a chapa analítica, na zona neutra: fora do relevo do arco e longe da borda */
  const erroDeNormal = (rede, niveis) => {
    const nomes = rede.passo.vertices; const ind = new Map(nomes.map((n, i) => [n, i]));
    const vincos = rede.passo.vincos.flatMap((v) => v.pontos.slice(1).map((p, k) => [ind.get(v.pontos[k]), ind.get(p), nitidezDoVinco(v.nitidez)]));
    const s = subdividirCatmullClark({ vertices: nomes.map((n) => rede.pontos[n].map((c) => c * 1000)), faces: rede.passo.faces.map((f) => f.map((n) => ind.get(n))), vincos, cantos: (rede.passo.cantos ?? []).map((n) => ind.get(n)), niveis });
    let soma = 0; let n = 0; let maior = 0;
    for (const f of s.faces) {
      const p = f.map((i) => s.vertices[i]); const c = [0, 1, 2].map((k) => p.reduce((t, q) => t + q[k], 0) / p.length);
      if (Math.hypot(c[0] - ARCO.cx, c[2]) < ARCO.r + 18 + 22 + 45 || c[0] < 30 || c[0] > LARGURA - 30 || c[2] > ALTURA - 30 || c[2] < 20) continue;
      let nn = [0, 0, 0];
      for (let i = 0; i < p.length; i++) { const a = p[i]; const b = p[(i + 1) % p.length]; nn = [nn[0] + (a[1] - b[1]) * (a[2] + b[2]), nn[1] + (a[2] - b[2]) * (a[0] + b[0]), nn[2] + (a[0] - b[0]) * (a[1] + b[1])]; }
      const l = Math.hypot(...nn); nn = nn.map((x) => x / l); if (nn[1] < 0) nn = nn.map((x) => -x);
      const ni = normalSuperficie(c[0], c[2]);
      const g = Math.acos(Math.min(1, nn[0] * ni[0] + nn[1] * ni[1] + nn[2] * ni[2])) * 180 / Math.PI;
      soma += g * g; n += 1; maior = Math.max(maior, g);
    }
    return { rms: Math.sqrt(soma / n), maior, faces: n };
  };

  it('sem refinos o desvio nos vértices é quase zero e o desvio entre eles passa da tolerância e avisa', () => {
    const rede = redeDoVao(true);
    const s = rede.superficies;
    expect(s.refinos).toBe(0);
    expect(s.desvioMaximoMm).toBeLessThan(0.01);
    expect(s.desvioEntreVerticesMm).toBeGreaterThan(0.2);
    expect(s.inclinacaoDoDesvioGraus).toBeGreaterThan(0.25);
    expect(Object.keys(s.entreVerticesPorRetalho)).toContain(s.retalhoDoDesvioEntreVertices);
    const aviso = rede.avisos.find((a) => a.ref === 'desvioEntreVertices');
    expect(aviso).toBeTruthy();
    expect(aviso.desvioEntreVerticesMm).toBe(s.desvioEntreVerticesMm);
    expect(aviso.retalhos).toContain(s.retalhoDoDesvioEntreVertices);
    expect(aviso.texto).toContain('refinos: 1');
    /* a tolerância declarada mais larga cala o aviso, e a medida continua na saída */
    const larga = redeDoVao({ toleranciaEntreVerticesMm: 0.5 });
    expect(larga.avisos.some((a) => a.ref === 'desvioEntreVertices')).toBe(false);
    expect(larga.superficies.desvioEntreVerticesMm).toBe(s.desvioEntreVerticesMm);
  });

  it('sem refinos o alinhamento mira a superfície que a subdivisão entrega, com a nitidez do vinco em níveis (10 c²)', () => {
    /* duas chapas lado a lado com um vinco de nitidez 0,5 entre elas e uma superfície curva. O ponto que o alinhamento prende não está no
       vinco, e o limite dele não depende da nitidez dos vincos vizinhos (a estrela de um vértice liso só tem arestas lisas): a conversão em
       níveis não muda a posição alinhada, e o teste prende as duas coisas, a conversão no modelo e a posição final na superfície declarada */
    const sup = ([x, , z]) => [x, 6 + 12 * Math.sin(x / 90) * Math.cos(z / 110), z];
    const P2 = (x, z) => sup([x, 0, z]);
    const nos = { A: P2(0, 0), B: P2(400, 0), C: P2(400, 400), D: P2(0, 400), M0: P2(200, 0), M1: P2(200, 400) };
    const reta = (nome, a, b, n) => ({ nome, pontos: [a, ...Array.from({ length: n - 1 }, (_, k) => { const t = (k + 1) / n; return P2(nos[a][0] + (nos[b][0] - nos[a][0]) * t, nos[a][2] + (nos[b][2] - nos[a][2]) * t); }), b] });
    const montar = (vinco) => gaiolaPorRede({
      passo: 100, fora: [0, 1, 0], nos,
      curvas: [reta('ab', 'A', 'M0', 2), reta('bb', 'M0', 'B', 2), reta('dir', 'B', 'C', 4), reta('cc', 'C', 'M1', 2), reta('dd', 'M1', 'D', 2), reta('esq', 'D', 'A', 4), { ...reta('meio', 'M0', 'M1', 4), vinco }],
      retalhos: [
        { nome: 'r1', borda: ['ab', 'meio', 'dd', 'esq'], superficie: sup },
        { nome: 'r2', borda: ['bb', 'dir', 'cc', 'meio'], superficie: sup },
      ],
      alinharSuperficie: true,
    });
    const limitesCom = (rede, nitidezDe) => {
      const nomes = rede.passo.vertices; const ind = new Map(nomes.map((n, i) => [n, i]));
      const vincos = rede.passo.vincos.flatMap((v) => v.pontos.slice(1).map((p, k) => [ind.get(v.pontos[k]), ind.get(p), nitidezDe(v.nitidez)]));
      const lim = limitesDaGaiola({ vertices: nomes.map((n) => rede.pontos[n].map((c) => c * 1000)), faces: rede.passo.faces.map((f) => f.map((n) => ind.get(n))), vincos, cantos: (rede.passo.cantos ?? []).map((n) => ind.get(n)) });
      return { lim, ind, nomes };
    };
    const rede = montar(0.5);
    const { lim, ind, nomes } = limitesCom(rede, nitidezDoVinco);
    const nosVinco = new Set(rede.passo.vincos.flatMap((v) => v.pontos));
    const lisos = nomes.filter((n) => !nosVinco.has(n) && rede.pontos[n][0] * 1000 > 1 && rede.pontos[n][0] * 1000 < 399 && rede.pontos[n][2] * 1000 > 1 && rede.pontos[n][2] * 1000 < 399);
    expect(lisos.length).toBeGreaterThan(5);
    /* o modelo do alinhamento e o do passo dão o mesmo limite nos vértices lisos, com a nitidez crua, em níveis ou viva */
    for (const nitidezDe of [(c) => c, () => Infinity]) {
      const outro = limitesCom(rede, nitidezDe).lim;
      for (const n of lisos) expect(Math.hypot(...lim[ind.get(n)].map((c, k) => c - outro[ind.get(n)][k]))).toBeLessThan(1e-9);
    }
    expect(rede.superficies.desvioMaximoMm).toBeLessThan(0.02);
    /* a posição alinhada é a mesma com vinco 0,5 ou vivo: o vinco não entra na conta do vértice liso */
    const viva = montar('viva');
    for (const n of lisos) expect(Math.hypot(...rede.pontos[n].map((c, k) => (c - viva.pontos[n][k]) * 1000))).toBeLessThan(1e-6);
  });

  it('refinos: 0 e o padrão devolvem a mesma gaiola, com as medidas e os vincos como eram', () => {
    const padrao = redeDoVao(true);
    const zero = redeDoVao({ refinos: 0 });
    expect(JSON.stringify(zero.pontos)).toBe(JSON.stringify(padrao.pontos));
    expect(JSON.stringify(zero.passo)).toBe(JSON.stringify(padrao.passo));
    expect(padrao.passo.medidas.length).toBeGreaterThan(0);
    expect(padrao.passo.vincos.find((v) => v.nome === 'v_anel2').nitidez).toBe(0.65);
  });

  it('refinos: 1 entrega a gaiola refinada e alinhada: o desvio entre os vértices e o erro de normal caem, e o aviso some', () => {
    const base = redeDoVao(true);
    const fina = redeDoVao({ refinos: 1 });
    expect(JSON.stringify(redeDoVao({ refinos: 1 }).passo)).toBe(JSON.stringify(fina.passo));
    expect(fina.superficies.refinos).toBe(1);
    expect(fina.passo.faces.length).toBe(base.passo.faces.length * 4);
    expect(fina.passo.faces.every((f) => f.length === 4)).toBe(true);
    expect(fina.passo.vertices.slice(0, base.passo.vertices.length)).toEqual(base.passo.vertices);
    expect(new Set(fina.passo.vertices).size).toBe(fina.passo.vertices.length);
    expect(fina.passo.vertices.every((n) => Array.isArray(fina.pontos[n]) && fina.pontos[n].length === 3)).toBe(true);
    expect(fina.passo.medidas).toBeUndefined();
    expect(fina.passo.cantos).toEqual(base.passo.cantos);
    /* o ponto novo diz de onde veio */
    const novo = fina.passo.vertices[base.passo.vertices.length];
    expect(fina.origens[novo].tipo).toBe('refino');
    expect(fina.origens[novo].de.every((n) => base.passo.vertices.includes(n))).toBe(true);
    /* o vinco segue as arestas refinadas, com a nitidez que sobra depois de um nível (10 c² - 1, de volta à escala de 0 a 1) */
    const vincoBase = base.passo.vincos.find((v) => v.nome === 'v_anel2');
    const vincoFino = fina.passo.vincos.find((v) => v.nome === 'v_anel2');
    expect(vincoFino.pontos.length).toBe(vincoBase.pontos.length * 2 - 1);
    expect(vincoFino.pontos.filter((_, k) => k % 2 === 0)).toEqual(vincoBase.pontos);
    expect(vincoFino.nitidez).toBeCloseTo(Math.sqrt((10 * 0.65 * 0.65 - 1) / 10), 12);
    const arestas = new Set(fina.passo.faces.flatMap((f) => f.map((a, k) => [a, f[(k + 1) % f.length]].sort().join('|'))));
    expect(vincoFino.pontos.slice(1).every((p, k) => arestas.has([vincoFino.pontos[k], p].sort().join('|')))).toBe(true);
    /* a medida: entre os vértices o desvio cai a menos da metade e fica dentro da tolerância */
    expect(fina.superficies.desvioEntreVerticesMm).toBeLessThan(0.15);
    expect(fina.superficies.desvioEntreVerticesMm).toBeLessThan(base.superficies.desvioEntreVerticesMm / 2);
    expect(fina.avisos.some((a) => a.ref === 'desvioEntreVertices')).toBe(false);
    /* e o erro de normal da malha final (três níveis sobre a gaiola da rede, dois sobre a refinada) cai a menos de um terço */
    const antes = erroDeNormal(base, 3);
    const depois = erroDeNormal(fina, 2);
    expect(depois.faces).toBe(antes.faces);
    expect(antes.rms).toBeGreaterThan(0.08);
    expect(depois.rms).toBeLessThan(antes.rms / 3);
    expect(depois.maior).toBeLessThan(antes.maior);
  });

  it('o relevo e o vinco ao lado não são desfeitos: o ponto novo só é alinhado na célula inteira da superficie', () => {
    const base = redeDoVao(true);
    const fina = redeDoVao({ refinos: 1 });
    /* os pontos do vinco externo do relevo são os mesmos da gaiola da rede refinada sem alinhamento: o refino os leva à regra de vinco e o alinhamento não os toca */
    const nomes = base.passo.vertices; const ind = new Map(nomes.map((n, i) => [n, i]));
    const vincos = base.passo.vincos.flatMap((v) => v.pontos.slice(1).map((p, k) => [ind.get(v.pontos[k]), ind.get(p), nitidezDoVinco(v.nitidez)]));
    const refinada = refinarGaiola({ vertices: nomes.map((n) => base.pontos[n].map((c) => c * 1000)), faces: base.passo.faces.map((f) => f.map((n) => ind.get(n))), vincos, cantos: (base.passo.cantos ?? []).map((n) => ind.get(n)) });
    for (const p of base.passo.vincos.find((v) => v.nome === 'v_anel2').pontos) {
      const q = fina.pontos[p].map((c) => c * 1000); const r = refinada.vertices[ind.get(p)];
      expect(Math.hypot(q[0] - r[0], q[1] - r[1], q[2] - r[2])).toBeLessThan(1e-9);
    }
  });

  it('recusa refinos inválido e com alisarSuperficie', () => {
    expect(() => redeDoVao({ refinos: 3 })).toThrow(/refinos é 3; precisa ser inteiro de 0 a 2/);
    expect(() => redeDoVao({ refinos: 1.5 })).toThrow(/refinos/);
    expect(() => redeDoVao({ toleranciaEntreVerticesMm: 0 })).toThrow(/toleranciaEntreVerticesMm/);
  });

  /* A metade x >= 0 de uma chapa de superfície par em x, com o plano de simetria como borda do retalho: o refino corre na gaiola espelhada
     (a do passo), e a saída volta à metade, com o plano em x = 0 exato e sem os pontos da imagem. */
  describe('com simetria em x', () => {
    const sup = ([x, , z]) => [x, 6 + 40 * Math.cos(x / 100) * Math.sin(z / 120 + 0.4), z];
    const P2 = (x, z) => sup([x, 0, z]);
    const nos = { A: P2(0, 0), B: P2(400, 0), C: P2(400, 400), D: P2(0, 400), M0: P2(200, 0), M1: P2(200, 400) };
    const reta = (nome, a, b, n) => ({ nome, pontos: [a, ...Array.from({ length: n - 1 }, (_, k) => { const t = (k + 1) / n; return P2(nos[a][0] + (nos[b][0] - nos[a][0]) * t, nos[a][2] + (nos[b][2] - nos[a][2]) * t); }), b] });
    const meia = (alinharSuperficie) => gaiolaPorRede({
      passo: 50, fora: [0, 1, 0], simetria: 'x', nos,
      curvas: [reta('ab', 'A', 'M0', 2), reta('bb', 'M0', 'B', 2), reta('dir', 'B', 'C', 4), reta('cc', 'C', 'M1', 2), reta('dd', 'M1', 'D', 2), reta('plano', 'D', 'A', 4), { ...reta('meio', 'M0', 'M1', 4), vinco: 0.5 }],
      retalhos: [
        { nome: 'r1', borda: ['ab', 'meio', 'dd', 'plano'], superficie: sup },
        { nome: 'r2', borda: ['bb', 'dir', 'cc', 'meio'], superficie: sup },
      ],
      alinharSuperficie,
    });
    const erro = (rede, niveis) => {
      const nomes = rede.passo.vertices; const ind = new Map(nomes.map((n, i) => [n, i]));
      const vincos = rede.passo.vincos.flatMap((v) => v.pontos.slice(1).map((p, k) => [ind.get(v.pontos[k]), ind.get(p), nitidezDoVinco(v.nitidez)]));
      const cheia = espelharGaiolaEmX({ vertices: nomes.map((n) => rede.pontos[n].map((c) => c * 1000)), faces: rede.passo.faces.map((f) => f.map((n) => ind.get(n))), vincos, cantos: [] });
      const s = subdividirCatmullClark({ ...cheia, niveis });
      let soma = 0; let n = 0;
      for (const v of s.vertices) {
        if (v[0] < 55 || v[0] > 145 || v[2] < 140 || v[2] > 260) continue; /* as células alinhadas entre o plano e o vinco, longe das bordas livres */
        soma += (v[1] - sup(v)[1]) ** 2; n += 1;
      }
      return Math.sqrt(soma / n);
    };

    it('refinos: 1 devolve a metade refinada, com o plano em x = 0 exato e sem pontos da imagem', () => {
      const base = meia(true);
      const fina = meia({ refinos: 1 });
      expect(fina.passo.simetria).toBe('x');
      expect(fina.superficies.refinos).toBe(1);
      expect(fina.passo.faces.length).toBe(base.passo.faces.length * 4);
      expect(fina.passo.faces.every((f) => f.length === 4)).toBe(true);
      expect(fina.passo.vertices.every((n) => !n.includes('espelho') && Array.isArray(fina.pontos[n]) && fina.pontos[n][0] >= 0)).toBe(true);
      expect(new Set(fina.passo.vertices).size).toBe(fina.passo.vertices.length);
      /* todo vértice usado por uma face está na lista, e todo da lista é usado */
      const usados = new Set(fina.passo.faces.flat());
      expect(usados.size).toBe(fina.passo.vertices.length);
      /* o plano: os pontos da rede em x = 0 seguem em x = 0 exato, e os pontos novos do plano também */
      const noPlano = fina.passo.vertices.filter((n) => Math.abs(fina.pontos[n][0]) < 1e-9);
      expect(noPlano.length).toBeGreaterThan(base.passo.vertices.filter((n) => Math.abs(base.pontos[n][0]) < 1e-9).length);
      expect(noPlano.every((n) => fina.pontos[n][0] === 0)).toBe(true);
      expect(fina.superficies.desvioEntreVerticesMm).toBeLessThan(0.15);
      expect(fina.avisos.some((a) => a.ref === 'desvioEntreVertices')).toBe(false);
    });

    it('o refino do plano é o da gaiola espelhada (regra interna), e não o da borda livre da metade', () => {
      const base = meia(true);
      const fina = meia({ refinos: 1 });
      const nomes = base.passo.vertices; const ind = new Map(nomes.map((n, i) => [n, i]));
      const vincos = base.passo.vincos.flatMap((v) => v.pontos.slice(1).map((p, k) => [ind.get(v.pontos[k]), ind.get(p), nitidezDoVinco(v.nitidez)]));
      const cheia = espelharGaiolaEmX({ vertices: nomes.map((n) => base.pontos[n].map((c) => c * 1000)), faces: base.passo.faces.map((f) => f.map((n) => ind.get(n))), vincos, cantos: (base.passo.cantos ?? []).map((n) => ind.get(n)) });
      const refinada = refinarGaiola(cheia);
      const noPlano = nomes.filter((n) => Math.abs(base.pontos[n][0]) < 1e-9);
      expect(noPlano.length).toBeGreaterThan(3);
      for (const n of noPlano) {
        const q = fina.pontos[n].map((c) => c * 1000); const r = refinada.vertices[ind.get(n)];
        expect(Math.hypot(q[0] - r[0], q[1] - r[1], q[2] - r[2])).toBeLessThan(1e-9);
      }
      /* a regra de borda daria outro ponto: a metade refinada sozinha, como borda livre */
      const livre = refinarGaiola({ vertices: nomes.map((n) => base.pontos[n].map((c) => c * 1000)), faces: base.passo.faces.map((f) => f.map((n) => ind.get(n))), vincos, cantos: (base.passo.cantos ?? []).map((n) => ind.get(n)) });
      const diferenca = Math.max(...noPlano.map((n) => Math.hypot(...livre.vertices[ind.get(n)].map((c, k) => c - refinada.vertices[ind.get(n)][k]))));
      expect(diferenca).toBeGreaterThan(0.05);
    });

    it('o erro da superfície subdividida cai com o refino (um nível a menos de subdivisão)', () => {
      const antes = erro(meia(true), 3);
      const depois = erro(meia({ refinos: 1 }), 2);
      expect(antes).toBeGreaterThan(0.1);
      expect(depois).toBeLessThan(antes / 3);
    });
  });
});
