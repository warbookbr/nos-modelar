/* carro-quadrado/lataria/receita/capo.js — capô como peça separada real (gaiola quad com vincos longitudinais, dobra frontal de lombada e rasgos de respiro cortados na malha). */
import { gaiolaPorRede } from '../../../../../nucleo/gaiola-por-rede.js';
import { m, subidaDaFrente, formaDoNariz } from './chapa.js';
import { curvaCentripeta } from '../../../../../nucleo/gaiola-interpolada.js';

const NIVEIS_CAPO = ['borda', 'canal', 'vinco', 'eixo'];

/* altura da superfície do capô alinhada com a chapa nos para-lamas, com ressalto central suave entre os 2 vincos longitudinais */
export function derivarCapo(T) {
  /* estações longitudinais: 0 = lábio frontal (dobra de lombada), 1 = topo frontal, 2..5 = corpo do capô até a base do para-brisa.
     borda externa a 4 mm para dentro da parede do vão (x = 698 em z = 2040 a 744 em z = 848) em cada estação, e na altura da chapa medida junto à parede (2026-11-28): acima dela o capô fazia degrau de até 15 mm perto do para-brisa. */
  const est0 = [
    { z: 1908, borda: [699.1, 736],   canal: [580, 738], vinco: [530, 740], eixo: 742, flecha: 10 }, // lábio inferior frontal alinhado com a testa dos para-lamas
    { z: 1900, borda: [699.4, 770], canal: [615, 776.7], vinco: [534, 783.5], eixo: 786, flecha: 9 }, // dobra frontal de lombada (sai com o nariz redondo, `T.narizDoCapo`)
    { z: 1820, borda: [702.5, 782], canal: [620, 789.7], vinco: [542, 797.5], eixo: 800, flecha: 6 }, // início do plano do capô
    { z: 1550, borda: [712.9, 826.5], canal: [649, 836.2], vinco: [585, 846], eixo: 849 },
    { z: 1235, borda: [725.1, 865.5], canal: [675, 876.3], vinco: [625, 887], eixo: 890 },
    { z: 1000, borda: [734.1, 896.4], canal: [690, 906.6], vinco: [645, 916.9], eixo: 919.5 },
    { z: 852,  borda: [740, 917.2],   canal: [702, 921.6], vinco: [665, 923.8], eixo: 932.3 }, // borda traseira junto ao para-brisa
  ];
  /* a frente erguida (`T.frenteErguida`): cada estação sobe o mesmo que a chapa na mesma z */
  /* `T.frenteErguida.pe.bordaDoCapoMm`: junto do pé a parede da chapa sobe menos que a subida (a quina do pé anda para trás pela coluna), e a borda do capô desce esse tanto em cada estação, para ficar sobre a da chapa como antes */
  const erguidas = est0.map((s) => { const d = subidaDaFrente(T, s.z); const db = T.frenteErguida?.pe?.bordaDoCapoMm?.[String(s.z)] ?? 0; return { z: s.z, borda: [s.borda[0], s.borda[1] + d + db], canal: [s.canal[0], s.canal[1] + d], vinco: [s.vinco[0], s.vinco[1] + d], eixo: s.eixo + d, flecha: s.flecha }; });
  /* a ponta redonda (`T.narizDoCapo`): a dobra de lombada (a estação de z 1.900) sai, e entre o lábio e a estação `comprimentoMm` atrás dele entram as dos `angulos` de um quarto de elipse,
     que sai na vertical do lábio e chega na horizontal à estação de trás; o x de cada nível vai linear em z entre as duas, e a flecha também */
  const nz = T.narizDoCapo;
  const est = (() => {
    if (!nz) return erguidas;
    const sobe = nz.labioSobeMm ?? 0;
    const e0 = erguidas[0];
    const labio = { ...e0, borda: [e0.borda[0], e0.borda[1] + sobe], canal: [e0.canal[0], e0.canal[1] + sobe], vinco: [e0.vinco[0], e0.vinco[1] + sobe], eixo: e0.eixo + sobe };
    /* a estação de cima do nariz, `comprimentoMm` atrás do lábio: a da tabela nesse z ou, entre duas, a interpolação linear delas; as estações entre o lábio e ela saem */
    const zT = labio.z - nz.comprimentoMm;
    const iTopo = erguidas.findIndex((s) => Math.abs(zT - s.z) < 0.5);
    const iAtras = erguidas.findIndex((s) => s.z < zT);
    const topo = iTopo >= 0 ? erguidas[iTopo] : (() => {
      const [a, b] = [erguidas[iAtras - 1], erguidas[iAtras]];
      const t = (a.z - zT) / (a.z - b.z);
      const mix = (k) => [a[k][0] + (b[k][0] - a[k][0]) * t, a[k][1] + (b[k][1] - a[k][1]) * t];
      return { z: zT, borda: mix('borda'), canal: mix('canal'), vinco: mix('vinco'), eixo: a.eixo + (b.eixo - a.eixo) * t, flecha: (a.flecha ?? 0) + ((b.flecha ?? 0) - (a.flecha ?? 0)) * t };
    })();
    const arco = nz.angulos.map((g) => {
      const a = (g * Math.PI) / 180;
      const z = topo.z + nz.comprimentoMm * Math.cos(a);
      const t = (labio.z - z) / (labio.z - topo.z);
      const sen = formaDoNariz(T, Math.cos(a));
      const nivel = (k) => [labio[k][0] + (topo[k][0] - labio[k][0]) * t, labio[k][1] + (topo[k][1] - labio[k][1]) * sen];
      return { z, borda: nivel('borda'), canal: nivel('canal'), vinco: nivel('vinco'), eixo: labio.eixo + (topo.eixo - labio.eixo) * sen, flecha: labio.flecha + (topo.flecha - labio.flecha) * t };
    });
    return [labio, ...arco, topo, ...erguidas.filter((s) => s.z < zT - 0.5)];
  })();

  const nos = {};
  const nome = (i, j) => `cp${i}_${NIVEIS_CAPO[j]}`;
  const fixo = (p) => p.map((c) => +c.toFixed(3));

  est.forEach((s, i) => {
    /* flecha frontal convexa no centro (+10 mm no lábio, +9 mm na dobra: o nariz do capô não passa à frente do farol e da grade, que ficam em z 1.916 a 1.922) igual ao contorno frontal da chapa */
    const flecha = s.flecha ?? 0;
    nos[nome(i, 0)] = fixo([s.borda[0], s.borda[1], s.z]);
    nos[nome(i, 1)] = fixo([s.canal[0], s.canal[1], s.z + flecha * 0.35]);
    nos[nome(i, 2)] = fixo([s.vinco[0], s.vinco[1], s.z + flecha * 0.65]);
    nos[nome(i, 3)] = fixo([0, s.eixo, s.z + flecha]);
  });

  const curvas = [];
  est.forEach((_, i) => {
    curvas.push({ nome: `CS${i}`, pontos: [0, 1, 2, 3].map((j) => nome(i, j)), ...(i === 0 || i === est.length - 1 ? { peso: 0.05 } : {}) });
  });
  NIVEIS_CAPO.forEach((_, j) => {
    const pts = est.map((_, i) => nome(i, j));
    /* vinco longitudinal no nível 2 ('vinco'): sai do canto do para-brisa (x 665) e vai para o farol (x 534), com o ombro de fora a 12 graus entre z 1000 e 1235 e 5,7 na frente; o centro do capô fica quase plano (a seção passa por quatro pontos, e o vinco abaixo do centro evita a lombada que um vinco no mesmo nível do centro fazia em x 400 a 500). Em z 852 a borda de trás segue a chapa atrás da parede do vão (degrau de 1 a 2 mm), e não o plano do capô: com 7 a 18 mm de degrau a parede escura formava uma cunha que se fechava no canto com o para-lama */
    const vinco = j === 2 ? 1 : undefined;
    curvas.push({ nome: `CL${j}`, pontos: pts, ...(vinco ? { vinco } : {}) });
  });

  const retalhos = [];
  const lado = (curva, de, ate) => ({ curva, de, ate });
  for (let i = 0; i < est.length - 1; i += 1) {
    for (let j = 0; j < NIVEIS_CAPO.length - 1; j += 1) {
      retalhos.push({
        nome: `cr${i}_${NIVEIS_CAPO[j]}`,
        borda: [
          lado(`CL${j}`, nome(i, j), nome(i + 1, j)),
          lado(`CS${i + 1}`, nome(i + 1, j), nome(i + 1, j + 1)),
          lado(`CL${j + 1}`, nome(i + 1, j + 1), nome(i, j + 1)),
          lado(`CS${i}`, nome(i, j + 1), nome(i, j)),
        ],
      });
    }
  }

  const rede = gaiolaPorRede({
    passo: 140,
    anguloMax: 18,
    fora: [0, 1, 0],
    simetria: 'x',
    nos,
    curvas,
    retalhos,
    interior: false,
    liso: false,
  });
  return { rede, borda: est.map((s) => [s.borda[0], s.borda[1], s.z]) };
}

/* a parede do vão do capô na chapa, em x, numa reta de x 701,5 em z 1.950 a 744 em z 848 (o capô + 4 mm de fenda) */
const VAO_CAPO = { xF: 701.5, zF: 1950, xT: 744, zT: 848 };
const xDoVaoDoCapo = (z) => VAO_CAPO.xT + ((VAO_CAPO.xF - VAO_CAPO.xT) * (z - VAO_CAPO.zT)) / (VAO_CAPO.zF - VAO_CAPO.zT);

/* a vedação da fresta lateral do capô (`T.vedacaoCapo`): uma tira escura que corre sob a borda do capô, da ponta do lábio ao pé do para-brisa, e fecha por baixo a fenda de 4 mm entre o capô e a chapa, que de cima mostrava o chão e de frente o interior oco do carro.
   A seção, a cada `passoMm` ao longo da borda (a curva da borda do capô pelas estações dele), fica no plano perpendicular a ela, com a profundidade medida pela normal da borda no plano yz: uma alma dentro da fenda, `folgaMm` longe das duas paredes, de `almaTopoMm` a `fundoMm` abaixo da pele do capô, uma aba sob a borda do capô, `abaMm` para dentro, de `abaTopoMm` a `abaFundoMm` (a face de dentro do capô fica 6 mm abaixo da pele), e outra sob a borda da chapa, `abaMm` para fora, de `abaDeForaTopoMm` a `fundoMm`; nada dela encosta na chapa nem no capô */
export function passosVedacaoDoCapo(T, capoDerivado, proxId) {
  const v = T.vedacaoCapo;
  const curva = curvaCentripeta(capoDerivado.borda, 'bordaDoCapo');
  const n = Math.max(2, Math.ceil(curva.comprimento / v.passoMm));
  const amostras = Array.from({ length: n + 1 }, (_, k) => curva.naFracao(k / n));
  const verts = [];
  const faces = [];
  const prisma = (secao) => {
    /* secao(p, ny, nz) -> 4 vértices [x, y, z] da seção no ponto p, no sentido da volta; um prisma fechado por duas tampas */
    const base = verts.length;
    amostras.forEach((p, k) => {
      const a = amostras[Math.max(0, k - 1)];
      const b = amostras[Math.min(n, k + 1)];
      const ty = b[1] - a[1];
      const tz = b[2] - a[2];
      const l = Math.hypot(ty, tz) || 1;
      verts.push(...secao(p, tz / l, -ty / l));
    });
    for (let k = 0; k < n; k += 1) {
      for (let j = 0; j < 4; j += 1) {
        const a = base + k * 4 + j;
        const b = base + k * 4 + ((j + 1) % 4);
        faces.push([a, b, b + 4, a + 4]);
      }
    }
    faces.push([base + 3, base + 2, base + 1, base + 0]);
    faces.push([base + n * 4, base + n * 4 + 1, base + n * 4 + 2, base + n * 4 + 3]);
  };
  const ponto = (p, x, d, ny, nz) => [m(x), m(p[1] + ny * d), m(p[2] + nz * d)];
  /* a alma, dentro da fenda */
  prisma((p, ny, nz) => {
    const x0 = p[0] + v.folgaMm;
    const x1 = xDoVaoDoCapo(p[2]) - v.folgaMm;
    return [ponto(p, x0, v.almaTopoMm, ny, nz), ponto(p, x1, v.almaTopoMm, ny, nz), ponto(p, x1, v.fundoMm, ny, nz), ponto(p, x0, v.fundoMm, ny, nz)];
  });
  /* a aba, sob a borda do capô */
  prisma((p, ny, nz) => {
    const x0 = p[0] - v.abaMm;
    const x1 = p[0] + v.folgaMm;
    return [ponto(p, x0, v.abaTopoMm, ny, nz), ponto(p, x1, v.abaTopoMm, ny, nz), ponto(p, x1, v.abaFundoMm, ny, nz), ponto(p, x0, v.abaFundoMm, ny, nz)];
  });
  /* a aba de fora, sob a borda da chapa, mais funda que a face de dentro dela (8 mm abaixo da pele da chapa, que fica até 3 mm abaixo da do capô junto da fenda): fecha a frincha entre a alma e a parede da chapa */
  prisma((p, ny, nz) => {
    const x0 = xDoVaoDoCapo(p[2]) - v.folgaMm;
    const x1 = xDoVaoDoCapo(p[2]) + v.abaMm;
    return [ponto(p, x0, v.abaDeForaTopoMm, ny, nz), ponto(p, x1, v.abaDeForaTopoMm, ny, nz), ponto(p, x1, v.fundoMm, ny, nz), ponto(p, x0, v.fundoMm, ny, nz)];
  });
  const id = proxId();
  const o = { op: 'subdivisao', id };
  const idE = proxId();
  return [
    ['subdivisao', { origemId: id, niveis: 0, vertices: verts, faces }],
    ['espelha', { eixo: 'x', origemId: idE, derivaDe: o, sel: { origem: o } }],
    ['parte', { nome: 'capo', material: 'plasticoPreto', sel: { origem: o } }],
    ['parte', { nome: 'capo', material: 'plasticoPreto', sel: { origem: { op: 'espelha', id: idE, de: o } } }],
  ];
}

/* gera uma malha fechada composta por um único bloco de prismas verticais para cortar rasgos reais de respiro na chapa do capô */
function passosRasgosRespiro(proxId, origemCapo) {
  const passos = [];
  /* 12 rasgos finos por lado (24 ao todo) em x = ±96..±430, z = 868..904 (totalmente dentro do capô) */
  const verts = [];
  const faces = [];
  const addCaixa = (x0, x1, y0, y1, z0, z1) => {
    const b = verts.length;
    verts.push(
      [m(x0), m(y0), m(z0)], [m(x1), m(y0), m(z0)], [m(x1), m(y0), m(z1)], [m(x0), m(y0), m(z1)],
      [m(x0), m(y1), m(z0)], [m(x1), m(y1), m(z0)], [m(x1), m(y1), m(z1)], [m(x0), m(y1), m(z1)],
    );
    faces.push(
      [b + 0, b + 1, b + 2, b + 3],
      [b + 7, b + 6, b + 5, b + 4],
      [b + 0, b + 4, b + 5, b + 1],
      [b + 1, b + 5, b + 6, b + 2],
      [b + 2, b + 6, b + 7, b + 3],
      [b + 3, b + 7, b + 4, b + 0],
    );
  };
  for (const sinal of [-1, 1]) {
    for (let k = 0; k < 12; k += 1) {
      const xa = (98 + k * 28) * sinal;
      const xb = (98 + k * 28 + 13) * sinal;
      addCaixa(Math.min(xa, xb), Math.max(xa, xb), 895, 965, 868, 904);
    }
  }
  const idFerr = proxId();
  passos.push(['subdivisao', { origemId: idFerr, niveis: 0, vertices: verts, faces }]);
  const idSub = proxId();
  passos.push(['subtrair', {
    origemId: idSub,
    solidos: [{ origem: origemCapo }, { origem: { op: 'subdivisao', id: idFerr } }],
  }]);
  return { passos, origem: { op: 'subtrair', id: idSub } };
}

/* recorta na chapa o vão frontal (grade/faróis) e o vão real do capô (topo + lábio frontal até y = 732),
   deixando fenda física exata de 4 mm em volta da peça separada `capo`; `recortesExtras` são outros sólidos tirados da chapa no mesmo passo (a abertura do pisca na lateral) */
export function passoVaoCapoNaChapa(T, proxId, origemChapa, recortesExtras = { passos: [], solidos: [] }) {
  const faces = [
    [0, 1, 2, 3], [7, 6, 5, 4],
    [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0],
  ];
  /* 1) vão frontal completo (grade + faróis + alojamento envolvente das setas nos cantos: x = ±778, y = a altura do farol, z = 1856..1950) */
  const idFerrF = proxId();
  const idSubF = proxId();
  /* `frentePecas.frestaDeBaixo.mm`: a borda de baixo do vão desce esse tanto abaixo do farol e do pisca, a fresta escura da foto de frente */
  const { y0: yFarol0, y1: yF1 } = T.frentePecas.farol;
  const yF0 = yFarol0 - (T.frentePecas.frestaDeBaixo?.mm ?? 0);
  const vF = [
    [m(-778), m(yF0), m(1856)], [m(778), m(yF0), m(1856)], [m(778), m(yF0), m(1950)], [m(-778), m(yF0), m(1950)],
    [m(-778), m(yF1), m(1856)], [m(778), m(yF1), m(1856)], [m(778), m(yF1), m(1950)], [m(-778), m(yF1), m(1950)],
  ];
  /* 2) vão real do capô (topo + lábio frontal até 2 mm abaixo do topo do farol, fenda física de 4 mm em volta de `capo`) */
  const yC0 = yF1 - 2;
  const idFerrC = proxId();
  const idSubC = proxId();
  const xF = xDoVaoDoCapo(1950); // a reta de x 744 em z 848 a 698 em z 2040, a mesma de antes: capô + 4 mm de fenda
  const xT = xDoVaoDoCapo(848); // alinhado com x = 740 do capô + 4 mm de fenda
  const vC = [
    [m(-xT), m(yC0), m(848)], [m(xT), m(yC0), m(848)], [m(xF), m(yC0), m(1950)], [m(-xF), m(yC0), m(1950)],
    [m(-xT), m(990), m(848)], [m(xT), m(990), m(848)], [m(xF), m(990), m(1950)], [m(-xF), m(990), m(1950)],
  ];
  return {
    passos: [
      ['subdivisao', { origemId: idFerrF, niveis: 0, vertices: vF, faces }],
      ...recortesExtras.passos,
      ['subtrair', { origemId: idSubF, solidos: [{ origem: origemChapa }, { origem: { op: 'subdivisao', id: idFerrF } }, ...recortesExtras.solidos] }],
      ['subdivisao', { origemId: idFerrC, niveis: 0, vertices: vC, faces }],
      ['subtrair', { origemId: idSubC, solidos: [{ origem: { op: 'subtrair', id: idSubF } }, { origem: { op: 'subdivisao', id: idFerrC } }] }],
    ],
    origem: { op: 'subtrair', id: idSubC },
  };
}

export function passosCapo(capoDerivado, proxId) {
  const passos = [];
  const { medidas: _, cantos: cantosRede, ...passoRede } = capoDerivado.rede.passo;
  /* remove pontos interiores do eixo x=0 dos cantos para o centro do capô ficar 100% liso sem losango */
  const cantosCapo = (cantosRede ?? []).filter((c) => !c.endsWith('_eixo'));

  const idSub = proxId();
  const oBase = { op: 'subdivisao', id: idSub };
  passos.push(['subdivisao', {
    origemId: idSub,
    ...passoRede,
    cantos: cantosCapo,
    borda: 'cantos',
    niveis: 2,
    espessura: m(6),
    costuraExata: true,
  }]);

  /* abre os 24 rasgos reais de respiro diretamente na malha do capô */
  const rasgos = passosRasgosRespiro(proxId, oBase);
  passos.push(...rasgos.passos);
  passos.push(['parte', { nome: 'capo', material: 'lataria', sel: { origem: rasgos.origem } }]);

  return passos;
}
