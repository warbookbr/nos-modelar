/* Testes de `rascunho-jogo/carro-lowpoly/carro-lowpoly.mjs`: a validação dos parâmetros (mensagens claras, com defeito plantado em cada regra) e os carros do jogo
 * (n1, n2, n3) dentro do orçamento de triângulos, com as medidas declaradas e a mesma saída para os mesmos parâmetros. */
import { describe, it, expect } from 'vitest';
import { gerarCarro, gerarCarroDaPredefinicao, validarCarro, carregarPredefinicoes, resolverCarro, parametrosDaPredefinicao, meiaLarguraDaPlanta, arcoDaRoda, ErroDeCarro } from '../../../rascunho-jogo/carro-lowpoly/carro-lowpoly.mjs';
import { triangulosDaReceita } from '../../../tools/modelar/triangulos-da-receita.mjs';
import n1, { AJUSTES as aj1 } from './receita.js';
import n2, { AJUSTES as aj2 } from '../jogo-carro-n2/receita.js';
import n3, { AJUSTES as aj3 } from '../jogo-carro-n3/receita.js';
import { AJUSTES as ajv1 } from '../jogo-carro-vizinho-1/receita.js';
import { AJUSTES as ajv2 } from '../jogo-carro-vizinho-2/receita.js';

const caixa = (tris) => {
  const v = (k) => tris.flatMap((t) => t.p.map((q) => q[k]));
  const ext = (k) => [Math.min(...v(k)), Math.max(...v(k))];
  return { x: ext(0), y: ext(1), z: ext(2) };
};
const fundoDaCarroceria = (C, z) => {
  const lado = C.perfil.lado;
  const zc = Math.min(C.zF, Math.max(C.zT, z));
  let menor = Infinity;
  for (let i = 0; i < lado.length; i += 1) {
    const [za, ya] = lado[i];
    const [zb, yb] = lado[(i + 1) % lado.length];
    if (za === zb || zc < Math.min(za, zb) || zc > Math.max(za, zb)) continue;
    menor = Math.min(menor, ya + ((yb - ya) * (zc - za)) / (zb - za));
  }
  return menor;
};
const erros = (p) => validarCarro(p).join(' | ');

describe('validação dos parâmetros', () => {
  it('aceita os padrões e as quatro predefinições', () => {
    expect(validarCarro({})).toEqual([]);
    for (const nome of Object.keys(carregarPredefinicoes())) expect(() => gerarCarroDaPredefinicao(nome)).not.toThrow();
  });
  it('recusa entreEixos maior que o comprimento', () => {
    expect(erros({ comprimento: 3000, entreEixos: 3200 })).toMatch(/entreEixos \(3200 mm\) maior que o comprimento \(3000 mm\)/);
  });
  it('recusa balanços que não fecham com o comprimento', () => {
    expect(erros({ comprimento: 4000, entreEixos: 2400, balancoDianteiro: 900, balancoTraseiro: 900 })).toMatch(/balanços \(900 \+ 900 mm\) mais entreEixos/);
  });
  it('recusa coluna B à frente da A', () => {
    expect(erros({ colunaB: 1200, parabrisaPe: 1500 })).toMatch(/coluna B \(1200 mm da frente\) à frente da A/);
  });
  it('recusa coluna C à frente da B', () => {
    expect(erros({ colunaC: 2000, colunaB: 2350 })).toMatch(/coluna C \(2000 mm da frente\) à frente da B/);
  });
  it('recusa cor fora da paleta e sugere a parecida', () => {
    expect(erros({ cores: { carroceria: 'vermelo' } })).toMatch(/cor 'vermelo' \(carroceria\) não está na paleta; você quis dizer 'vermelho'/);
  });
  it('recusa parâmetro com nome errado e sugere o certo', () => {
    expect(erros({ entreEixo: 2400 })).toMatch(/parâmetro desconhecido 'entreEixo'; você quis dizer 'entreEixos'/);
  });
  it('recusa capô acima da cintura, vidro traseiro que passa da traseira e arco que chega à cintura', () => {
    expect(erros({ alturaCapo: 1000, alturaCintura: 930 })).toMatch(/alturaCapo \(1000 mm\) acima da alturaCintura/);
    expect(erros({ traseira: 'sedan', tetoFim: 3700, vidroTraseiroInclinacao: 40 })).toMatch(/vidro traseiro passa da traseira/);
    expect(erros({ rodaDiametro: 900, folgaDaRoda: 100 })).toMatch(/arco .* chega à cintura/);
  });
  it('gerarCarro lança ErroDeCarro com todas as mensagens', () => {
    try { gerarCarro({ comprimento: 3000, entreEixos: 3200, cores: { carroceria: 'x' } }); throw new Error('não lançou'); } catch (e) {
      expect(e).toBeInstanceOf(ErroDeCarro);
      expect(e.erros.length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('rodas e para-choques', () => {
  it('recusa arco que passa de roda + 50 mm de folga, ou menos de 30 mm', () => {
    expect(erros({ rodaDiametro: 560, folgaDaRoda: 90 })).toMatch(/a folga tem de ficar entre 30 e 50 mm/);
    expect(erros({ rodaDiametro: 600, raioDoArco: 320 })).toMatch(/a folga tem de ficar entre 30 e 50 mm/);
    expect(erros({ rodaDiametro: 600, folgaDaRoda: 40 })).toBe('');
  });
  it('a roda enche o arco: folga uniforme de 30 a 50 mm e pneu rente à lateral ou até 10 mm para fora', () => {
    for (const nome of ['hatch-compacto', 'hatch-moderno', 'perua-quadrada']) {
      const r = gerarCarroDaPredefinicao(nome);
      const { tris } = triangulosDaReceita(r);
      const L = r.PARAMS.largura / 2;
      const pneu = tris.filter((t) => t.parte === 'pneuFrenteDir').flatMap((t) => t.p);
      const xMax = Math.max(...pneu.map((q) => q[0]));
      expect(xMax - L).toBeGreaterThanOrEqual(-1);
      expect(xMax - L).toBeLessThanOrEqual(10 + 1);
      expect(Math.max(...pneu.map((q) => q[1]))).toBeCloseTo(r.PARAMS.rodaDiametro, 0);
      /* o forro do arco (caixaRodaFrente) fica a 30 a 50 mm do pneu, ao longo de todo o arco */
      const zc = r.PARAMS.balancoDianteiro && (r.PARAMS.comprimento / 2 - r.PARAMS.balancoDianteiro);
      const forro = tris.filter((t) => t.parte === 'caixaRodaFrente').flatMap((t) => t.p).filter((q) => q[1] > r.PARAMS.alturaSoleira + 5);
      const R = r.PARAMS.rodaDiametro / 2;
      const folgas = forro.map((q) => Math.hypot(q[2] - zc, q[1] - R) - R);
      expect(Math.min(...folgas)).toBeGreaterThanOrEqual(29);
      expect(Math.max(...folgas)).toBeLessThanOrEqual(51);
    }
  });
  it('o para-choque é uma faixa de 120 a 150 mm de altura e 40 a 60 mm de saliência por padrão', () => {
    const r = gerarCarroDaPredefinicao('hatch-compacto');
    const { tris } = triangulosDaReceita(r);
    const pc = tris.filter((t) => t.parte === 'paraChoqueFrente').flatMap((t) => t.p);
    const alt = Math.max(...pc.map((q) => q[1])) - Math.min(...pc.map((q) => q[1]));
    expect(alt).toBeGreaterThanOrEqual(120);
    expect(alt).toBeLessThanOrEqual(150);
    expect(Math.max(...pc.map((q) => q[2]))).toBeCloseTo(r.PARAMS.comprimento / 2, 0);
    expect(r.PARAMS.paraChoqueSalienciaFrente).toBeGreaterThanOrEqual(40);
    expect(r.PARAMS.paraChoqueSalienciaFrente).toBeLessThanOrEqual(60);
  });
});

describe('os carros do jogo', () => {
  /* n1 lê a prancha, cujo lábio já traz o para-choque: ele sai 32 mm além dos 4.050 mm */
  const casos = [['n1', n1, 4114], ['n2', n2, 3900], ['n3', n3, 4100]];
  for (const [nome, receita, comprimento] of casos) {
    it(`${nome}: dentro de 4.500 triângulos, com o comprimento declarado e as rodas no chão`, () => {
      const { tris, partes } = triangulosDaReceita(receita);
      expect(tris.length).toBeGreaterThan(500);
      expect(tris.length).toBeLessThanOrEqual(4500);
      const b = caixa(tris);
      expect(b.z[1] - b.z[0]).toBeCloseTo(comprimento, 0);
      expect(b.y[0]).toBeCloseTo(0, 3);
      expect(partes).toEqual(expect.arrayContaining(['carroceria', 'cabine', 'parabrisa', 'pneuFrenteDir', 'pneuTrasEsq']));
    });
  }
  it('n1 leva o para-lama azul e o bagageiro; n3 leva o teto em outra cor que a carroceria', () => {
    expect(n1.partes).toEqual(expect.arrayContaining(['paraLamaFrenteDir', 'trilhoDir', 'travessa1']));
    expect(n1.partes).not.toContain('paraLamaTrasDir');
    expect(JSON.stringify(n3.PASSOS)).toContain('"usa":"carvao"');
    expect(Object.keys(n3.MATERIAIS)).toEqual(expect.arrayContaining(['branco-quente', 'carvao']));
  });
  it('mesmos parâmetros, mesma receita (determinístico)', () => {
    const a = gerarCarroDaPredefinicao('hatch-compacto', { cores: { carroceria: 'azul-escuro' } });
    const b = gerarCarroDaPredefinicao('hatch-compacto', { cores: { carroceria: 'azul-escuro' } });
    expect(JSON.stringify(a.PASSOS)).toBe(JSON.stringify(b.PASSOS));
  });
  it('as silhuetas se distinguem: o n3 é mais baixo, tem capô mais baixo e teto que cai para trás', () => {
    const topo = (rec, f) => Math.max(...triangulosDaReceita(rec).tris.filter((t) => t.parte === 'cabine').flatMap((t) => t.p).filter((q) => f(q[2])).map((q) => q[1]));
    expect(n3.PARAMS.altura).toBeLessThan(n2.PARAMS.altura);
    expect(n3.PARAMS.alturaCapo).toBeLessThan(n2.PARAMS.alturaCapo);
    expect(n3.PARAMS.quedaDoTeto).toBeGreaterThan(0);
    expect(topo(n3, (z) => z > -800)).toBeGreaterThan(topo(n3, (z) => z < -1500) + 100);
    expect(Math.abs(topo(n2, (z) => z > -300) - topo(n2, (z) => z < -1400))).toBeLessThan(1);
  });
  it('um parâmetro muda a forma: carro 100 mm mais alto fica 100 mm mais alto', () => {
    const base = gerarCarroDaPredefinicao('hatch-compacto');
    const alto = gerarCarroDaPredefinicao('hatch-compacto', { altura: 1550 });
    expect(caixa(triangulosDaReceita(alto).tris).y[1] - caixa(triangulosDaReceita(base).tris).y[1]).toBeCloseTo(100, 0);
  });
  it('recusa estilo de roda que não existe, sugerindo o parecido', () => {
    expect(erros({ estiloDaRoda: 'rais' })).toMatch(/rais.*raios/s);
  });
  it('cada estilo de roda traz suas peças: aço com cinco porcas, raios e liga com aro, nenhum sem cubo', () => {
    expect(n1.partes).toEqual(expect.arrayContaining(['aroFrenteDir', 'cuboFrenteDir', 'porca1FrenteDir', 'porca5TrasEsq']));
    expect(n2.partes).toEqual(expect.arrayContaining(['aroRaiosFrenteDir', 'aroTrasEsq']));
    expect(n2.partes.some((x) => x.startsWith('porca'))).toBe(false);
    expect(n3.partes).toEqual(expect.arrayContaining(['aroRaiosFrenteEsq']));
    expect(gerarCarro({ estiloDaRoda: 'nenhum' }).partes.some((x) => /^(aro|cubo|porca)/.test(x))).toBe(false);
  });
  it('a liga tem mais raios que a roda de raios largos', () => {
    const f = (rec) => triangulosDaReceita(rec).tris.filter((t) => t.parte === 'aroRaiosFrenteDir').length;
    expect(f(n3)).toBeGreaterThan(f(n2));
  });
  it('o bagageiro do n1 tem 3 pés por trilho, 3 travessas, perfil de 30 mm, elevação de 60 a 80 mm e ocupa quase toda a largura e o comprimento do teto', () => {
    const p = n1.partes;
    expect(p.filter((x) => /^peBagageiroDir/.test(x))).toHaveLength(3);
    expect(p.filter((x) => /^travessa/.test(x))).toHaveLength(3);
    const tris = triangulosDaReceita(n1).tris;
    const trilho = caixa(tris.filter((t) => t.parte === 'trilhoDir'));
    expect(trilho.y[1] - trilho.y[0]).toBeCloseTo(30, 0);
    expect(trilho.x[1] - trilho.x[0]).toBeCloseTo(30, 0);
    const pe = caixa(tris.filter((t) => t.parte === 'peBagageiroDir1'));
    expect(pe.y[1] - pe.y[0]).toBeGreaterThanOrEqual(60);
    expect(pe.y[1] - pe.y[0]).toBeLessThanOrEqual(80);
    /* o teto: vértices da cabine a menos de 40 mm do ponto mais alto */
    const topo = tris.filter((t) => t.parte === 'cabine').flatMap((t) => t.p);
    const yTeto = Math.max(...topo.map((q) => q[1]));
    const teto = topo.filter((q) => q[1] > yTeto - 40);
    const meia = Math.max(...teto.map((q) => q[0]));
    const folga = meia - trilho.x[1];
    expect(folga).toBeGreaterThanOrEqual(55);
    expect(folga).toBeLessThanOrEqual(85);
    const zs = teto.map((q) => q[2]);
    const longTeto = Math.max(...zs) - Math.min(...zs);
    expect(trilho.z[1] - trilho.z[0]).toBeGreaterThan(0.8 * longTeto);
  });
  it('faróis embutidos: moldura rasa, lente 2 mm adiante e pisca no lado de fora', () => {
    for (const r of [n1, n2]) {
      expect(r.partes).toEqual(expect.arrayContaining(['farolDir', 'lenteDir', 'piscaEsq']));
      const tris = triangulosDaReceita(r).tris;
      const farol = caixa(tris.filter((t) => t.parte === 'farolDir'));
      const lente = caixa(tris.filter((t) => t.parte === 'lenteDir'));
      const pisca = caixa(tris.filter((t) => t.parte === 'piscaDir'));
      expect(farol.z[1] - farol.z[0]).toBeLessThanOrEqual(8);
      expect(lente.z[1] - farol.z[1]).toBeCloseTo(2, 0);
      expect(pisca.x[0]).toBeGreaterThan(farol.x[1]);
    }
  });
  it('o capô do n2 tem duas nervuras, o do n3 um vinco, e o n2 e o n3 têm friso na grade', () => {
    expect(n2.partes).toEqual(expect.arrayContaining(['capoNervura1', 'capoNervura2', 'friso']));
    expect(n3.partes).toEqual(expect.arrayContaining(['capoVinco', 'friso']));
    expect(n1.partes.some((x) => /^capo/.test(x))).toBe(false);
  });
  it('recusa relevo de capô com estilo que não existe e farol acima da borda chanfrada', () => {
    expect(erros({ extras: { capo: { estilo: 'xis' } } })).toMatch(/vinco.*nervuras/);
    expect(erros({ chanfroDoNariz: 15, farolY1: 5000 })).toMatch(/farol/);
  });
  /* maior desvio (mm) do topo do capô em relação à reta do pé do para-brisa até o começo do chanfro: degrau, patamar ou queda no meio aparecem aqui */
  const desvioDoCapo = (r) => {
    const corpo = triangulosDaReceita(r).tris.filter((x) => x.parte === 'carroceria');
    const zNariz = Math.max(...corpo.flatMap((t) => t.p.map((q) => q[2])));
    const zPe = r.PARAMS.comprimento / 2 - r.PARAMS.parabrisaPe;
    const topoPorZ = new Map();
    for (const t of corpo)
      for (const q of t.p) if (q[2] <= zNariz - 25 && q[2] >= zPe - 1 && (q[2] > zNariz - 120 || q[1] > r.PARAMS.alturaNariz + 5)) topoPorZ.set(Math.round(q[2]), Math.max(topoPorZ.get(Math.round(q[2])) ?? -Infinity, q[1]));
    const pts = [...topoPorZ].sort((a, b) => a[0] - b[0]);
    const [a, z] = [pts[0], pts[pts.length - 1]];
    return Math.max(...pts.map(([zz, y]) => Math.abs(y - (a[1] + ((z[1] - a[1]) * (zz - a[0])) / (z[0] - a[0])))));
  };
  it('o capô do n2 e do n3 é uma rampa contínua do pé do para-brisa ao nariz, sem degrau maior que 15 mm e com chanfro de até 20 mm', () => {
    for (const r of [n2, n3]) {
      expect(desvioDoCapo(r)).toBeLessThanOrEqual(15);
      expect(r.PARAMS.chanfroDoNariz).toBeLessThanOrEqual(20);
    }
  });
  it('com capoContinuo: false o degrau antigo volta, e o teste de continuidade o pega', () => {
    expect(desvioDoCapo(gerarCarroDaPredefinicao('hatch-compacto', { capoContinuo: false }))).toBeGreaterThan(15);
  });
  it('recusa chanfro do nariz acima de 20 mm e tomada de ar com capô contínuo', () => {
    expect(erros({ chanfroDoNariz: 40 })).toMatch(/chanfroDoNariz/);
    expect(erros({ extras: { tomadaDeAr: true } })).toMatch(/capoContinuo/);
  });
  it('o farol do n1 tem 200 mm de altura e não passa da borda do nariz', () => {
    const tris = triangulosDaReceita(n1).tris;
    const f = caixa(tris.filter((t) => t.parte === 'farolDir'));
    expect(f.y[1] - f.y[0]).toBeCloseTo(200, 0);
    expect(f.y[1]).toBeLessThanOrEqual(n1.PARAMS.alturaNariz);
  });
  it('os para-choques das quatro pontas não passam 15 mm da planta da carroceria somada à saliência declarada', () => {
    const casos = [['perua-quadrada', aj1], ['hatch-compacto', aj2], ['hatch-moderno', aj3], ['hatch-moderno', ajv1], ['sedan-classico', ajv2], [null, { traseira: 'picape' }]];
    for (const [pre, ajustes] of casos) {
      const receita = pre ? gerarCarroDaPredefinicao(pre, ajustes) : gerarCarro(ajustes);
      const { C } = resolverCarro(pre ? parametrosDaPredefinicao(pre, ajustes) : ajustes);
      const tris = triangulosDaReceita(receita).tris;
      for (const [nome, sal] of [['paraChoqueFrente', C.P.paraChoqueSalienciaFrente], ['paraChoqueTras', C.P.paraChoqueSalienciaTras]]) {
        const v = tris.filter((t) => t.parte === nome).flatMap((t) => t.p);
        expect(v.length).toBeGreaterThan(0);
        for (const q of v) {
          expect(q[2]).toBeLessThanOrEqual(C.zF + sal + 15);
          expect(q[2]).toBeGreaterThanOrEqual(C.zT - sal - 15);
          expect(Math.abs(q[0]) - meiaLarguraDaPlanta(C, q[2])).toBeLessThanOrEqual(15);
          /* a base da faixa não fica mais de 10 mm abaixo do fundo da carroceria no mesmo z (o giro declarado do para-choque dianteiro cai uma ponta e é descontado) */
          const permitido = 10 + (nome === 'paraChoqueFrente' ? Math.abs(Math.sin(((C.P.paraChoqueFrenteGiro ?? 0) * Math.PI) / 180)) * 900 : 0);
          expect(q[1]).toBeGreaterThanOrEqual(fundoDaCarroceria(C, q[2]) - permitido);
        }
      }
    }
  });
  it('o forro da caixa de roda não tem vértice fora do contorno do arco visto de lado e fica recuado da face lateral', () => {
    const dentro = (pt, poli) => {
      let d = false;
      for (let i = 0, j = poli.length - 1; i < poli.length; j = i, i += 1) {
        const [zi, yi] = poli[i];
        const [zj, yj] = poli[j];
        if (yi > pt[1] !== yj > pt[1] && pt[0] < ((zj - zi) * (pt[1] - yi)) / (yj - yi) + zi) d = !d;
      }
      return d;
    };
    const dist = (pt, poli) => Math.min(...poli.map(([za, ya], i) => {
      const [zb, yb] = poli[(i + 1) % poli.length];
      const t = Math.max(0, Math.min(1, ((pt[0] - za) * (zb - za) + (pt[1] - ya) * (yb - ya)) / ((zb - za) ** 2 + (yb - ya) ** 2 || 1)));
      return Math.hypot(pt[0] - (za + t * (zb - za)), pt[1] - (ya + t * (yb - ya)));
    }));
    const casos = [['perua-quadrada', aj1], ['hatch-compacto', aj2], ['hatch-moderno', aj3], ['sedan-classico', ajv2]];
    for (const [pre, ajustes] of casos) {
      const receita = gerarCarroDaPredefinicao(pre, ajustes);
      const { C } = resolverCarro(parametrosDaPredefinicao(pre, ajustes));
      const tris = triangulosDaReceita(receita).tris;
      for (const [ponta, zc, arcoPrancha, soleira] of [['Frente', C.zFrente, C.perfil.arcoD, C.soleira], ['Tras', C.zTras, C.perfil.arcoT, C.soleiraTras]]) {
        const arco = arcoPrancha ?? arcoDaRoda(zc, C.R, C.Rarc, soleira, C.P.arcoLados);
        const v = tris.filter((x) => x.parte === `caixaRoda${ponta}`).flatMap((x) => x.p);
        expect(v.length).toBeGreaterThan(0);
        for (const q of v) {
          expect(dentro([q[2], q[1]], arco) || dist([q[2], q[1]], arco) <= 1).toBe(true);
          expect(Math.abs(q[0])).toBeLessThanOrEqual(C.L - 50);
        }
      }
    }
  });
  it('a dobra lateral do para-choque tem no máximo 150 mm por padrão e recusa valor fora de 80 a 380 mm', () => {
    const tris = triangulosDaReceita(n1).tris.filter((t) => t.parte === 'paraChoqueTras').flatMap((t) => t.p);
    const zs = tris.map((q) => q[2]);
    expect(Math.max(...zs) - Math.min(...zs)).toBeLessThanOrEqual(50 + 150 + 1);
    expect(erros({ paraChoqueDobra: 20 })).toMatch(/paraChoqueDobra/);
  });
  it('o n1 não tem giro no para-choque e nenhum para-choque deixa fresta maior que 5 mm entre a base da faixa e o fundo da carroceria', () => {
    expect(n1.PARAMS.paraChoqueFrenteGiro).toBeFalsy();
    for (const [pre, ajustes] of [['perua-quadrada', aj1], ['hatch-compacto', aj2], ['hatch-moderno', aj3], ['hatch-moderno', ajv1]]) {
      const receita = gerarCarroDaPredefinicao(pre, ajustes);
      const { C } = resolverCarro(parametrosDaPredefinicao(pre, ajustes));
      const tris = triangulosDaReceita(receita).tris;
      for (const nome of ['paraChoqueFrente', 'paraChoqueTras']) {
        const v = tris.filter((x) => x.parte === nome).flatMap((x) => x.p);
        const base = new Map();
        for (const q of v) { const z = Math.round(q[2]); base.set(z, Math.min(base.get(z) ?? Infinity, q[1])); }
        for (const [z, y] of base) {
          expect(y - fundoDaCarroceria(C, z)).toBeLessThanOrEqual(5);
          expect(y - fundoDaCarroceria(C, z)).toBeGreaterThanOrEqual(-10);
        }
      }
    }
  });
});
