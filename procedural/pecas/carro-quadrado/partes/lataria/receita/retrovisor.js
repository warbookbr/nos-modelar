/* carro-quadrado/lataria/receita/retrovisor.js — retrovisores externos realistas (base triangular, pedestal curto encorpado, concha aerodinâmica oca varrida e espelho embutido). */
import { m } from './chapa.js';
import { quebraVento, prismaDeLacos } from './coluna.js';

/* contorno superelíptico suave (n = 3.4) no plano (u ∈ [-1, 1], v ∈ [-1, 1]) para cantos automotivos arredondados */
function superelipse(ang, n = 3.4) {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  const p = 2 / n;
  return [Math.sign(c) * Math.pow(Math.abs(c), p), Math.sign(s) * Math.pow(Math.abs(s), p)];
}

/* gera o retrovisor direito (+x) e espelha em x para retrovisorEsquerdo (-x). O conjunto fica `dz` mm atrás da posição de desenho (pedestal em z 705), o bastante para o pé do pedestal (o anel de dentro, na pele) ficar `T.retrovisor.folgaDoVaoMm` atrás da frente do vão da porta, que sobe pela coluna paralela ao para-brisa (`porta.linhaPorta`, vista de lado) */
export function passosRetrovisores(T, porta, proxId, pele) {
  const passos = [];
  const emitirPar = (passoFn, mat) => {
    const idD = proxId();
    const oD = { op: 'subdivisao', id: idD };
    passos.push(passoFn(idD));
    const idE = proxId();
    passos.push(['espelha', { eixo: 'x', origemId: idE, derivaDe: oD, sel: { origem: oD } }]);
    passos.push(['parte', { nome: 'retrovisorDireito', material: mat, sel: { origem: oD } }]);
    passos.push(['parte', { nome: 'retrovisorEsquerdo', material: mat, sel: { origem: { op: 'espelha', id: idE, de: oD } } }]);
  };
  const R = T.retrovisor;
  const lp = porta.linhaPorta;
  const kPerp = Math.hypot(1, lp.dz);
  const zDoVao = (y) => lp.z0 + lp.dz * y - R.folgaDoVaoMm * kPerp;

  /* estações do pedestal [x, yCentro, zCentro, ry, rz] em mm, na posição de desenho; a primeira é o pé, dentro da pele */
  const dy = R.subirMm ?? 0;
  const estPedestal = [
    [736, 982 + dy, 705, 20, 22],
    [760, 988 + dy, 707, 20, 22],
    [784, 994 + dy, 709, 21, 23],
    [806, 998 + dy, 711, 22, 24],
  ];
  const NP = 16;
  const anel = ([, yc, zc, ry, rz], d = 0) => Array.from({ length: NP }, (_, i) => { const [cu, cv] = superelipse((2 * Math.PI * i) / NP, 2.8); return [zc + d + rz * cu, yc + ry * cv]; });
  /* com `atrasDoCantoMm`, o conjunto fica dentro do triângulo do quebra-vento, como na foto de lado: o nariz da concha (z 754 na posição de desenho) fica essa distância atrás do canto de baixo da frente do vidro, e o poste logo atrás da boca; sem ele, o pé do pedestal fica `folgaDoVaoMm` atrás da frente do vão */
  const dz = R.atrasDoCantoMm !== undefined
    ? quebraVento(T, porta, pele).zCanto - R.atrasDoCantoMm - 754
    : Math.min(...anel(estPedestal[0]).map(([z, y]) => zDoVao(y) - z));

  /* 1. A base: uma placa preta fosca que preenche o canto de baixo da frente do triângulo do quebra-vento por dentro da moldura dele: a borda dela é a borda de dentro da moldura (`laco` de `quebraVento`, recuada `molduraMm`), a de baixo, o canto de baixo da frente no arco do vão (r 18 do vidro menos os 12,5 mm do recuo, com o mesmo centro) e a reta da frente, até `base.atrasDoNarizMm` atrás do nariz da concha, onde desce reta; sobre o vidro, de `base.assentoMm` a `base.foraMm` por fora da pele em cada ponto (a moldura fica 1 mm mais alta, em volta dela); o pedestal entra nela. A pessoa viu em 2026-11-30, de perto e em arame, a ponta da frente da placa vazar para fora do arco da borracha do vidro: a placa tinha a ponta viva no encontro das retas, uns 33 mm fora do arco, e ficava num plano que só dependia de y, 13 mm fora do vidro */
  emitirPar((id) => {
    const tv = quebraVento(T, porta, pele);
    const zTras = tv.zCanto - R.atrasDoCantoMm - R.base.atrasDoNarizMm;
    const laco = tv.laco(T.quebraVento.molduraMm, zTras, { baixo: 6, canto: 8, volta: 10, tras: 6 });
    const { vertices, faces } = prismaDeLacos(laco, null, (y, z) => tv.xVidro(y, z) + R.base.foraMm, (y, z) => tv.xVidro(y, z) + R.base.assentoMm, 1, m);
    return ['subdivisao', { origemId: id, niveis: 0, vertices, faces }];
  }, 'plasticoFosco');

  /* 2. Pedestal articulado curto e encorpado (4 anéis elípticos suaves de x = 736 até x = 806, do lado de fora da base até dentro da caixa) */
  emitirPar((id) => {
    const N = NP;
    const est = estPedestal.map(([x, yc, zc, ry, rz]) => [x, yc, zc + dz, ry, rz]);
    const verts = [];
    for (const [x, yc, zc, ry, rz] of est) {
      for (let i = 0; i < N; i += 1) {
        const a = (2 * Math.PI * i) / N;
        const [cu, cv] = superelipse(a, 2.8);
        verts.push([m(x), m(yc + ry * cv), m(zc + rz * cu)]);
      }
    }
    const iStart = verts.length; verts.push([m(est[0][0]), m(est[0][1]), m(est[0][2])]);
    const iEnd = verts.length; verts.push([m(est[est.length - 1][0]), m(est[est.length - 1][1]), m(est[est.length - 1][2])]);
    const faces = [];
    for (let s = 0; s < est.length - 1; s += 1) {
      for (let i = 0; i < N; i += 1) {
        const j = (i + 1) % N;
        faces.push([s * N + i, s * N + j, (s + 1) * N + j, (s + 1) * N + i]);
      }
    }
    for (let i = 0; i < N; i += 1) {
      const j = (i + 1) % N;
      faces.push([j, i, iStart]);
      faces.push([(est.length - 1) * N + i, (est.length - 1) * N + j, iEnd]);
    }
    return ['subdivisao', { origemId: id, niveis: 1, vertices: verts, faces, liso: 45 }];
  }, 'plasticoFosco');

  /* 3. Carcaça aerodinâmica OCA varrida para trás (~15°), com borda de 6 mm e cavidade real de 14 mm */
  const xMin = 796; const xMax = 938;
  const xMid = (xMin + xMax) / 2; const rxBase = (xMax - xMin) / 2; // 71 mm -> 142 mm largura
  const zBoca = (u) => 680 + dz - 28 * ((u + 1) / 2); // na posição de desenho, boca em 680..652 e nariz em 754..702
  const yCentro = (u) => 1004 + dy + 1 * ((u + 1) / 2); // base da concha em y = 958 alinhada à base triangular (y = 956)
  const ryLocal = (u) => 46 - 4 * ((u + 1) / 2); // altura 92 mm interno -> 84 mm na ponta externa
  const profLocal = (u) => 74 - 24 * ((u + 1) / 2); // gota aerodinâmica: 74 mm interno -> 50 mm na ponta externa

  emitirPar((id) => {
    const N = 24;
    /* 6 anéis do sólido fechado da concha oca:
       0 = nariz frontal, 1 = ombro frontal, 2 = corpo, 3 = boca traseira externa,
       4 = borda interna da boca (parede 6 mm), 5 = fundo da cavidade (14 mm para dentro) */
    const aneis = [
      { escU: 0.42, escV: 0.42, fProf: 1.00, dzFix: 0 },
      { escU: 0.86, escV: 0.86, fProf: 0.82, dzFix: 0 },
      { escU: 1.00, escV: 1.00, fProf: 0.42, dzFix: 0 },
      { escU: 1.00, escV: 1.00, fProf: 0.00, dzFix: 0 },
      { escU: 0.90, escV: 0.87, fProf: 0.00, dzFix: 2 },
      { escU: 0.87, escV: 0.84, fProf: 0.00, dzFix: 14 },
    ];
    const verts = [];
    for (const an of aneis) {
      for (let i = 0; i < N; i += 1) {
        const a = (2 * Math.PI * i) / N;
        const [cu, cv] = superelipse(a, 3.4);
        const u = cu * an.escU;
        const x = xMid + rxBase * u;
        const y = yCentro(u) + ryLocal(u) * cv * an.escV;
        const z = zBoca(u) + profLocal(u) * an.fProf + an.dzFix;
        verts.push([m(x), m(y), m(z)]);
      }
    }
    const iFrente = verts.length;
    verts.push([m(xMid), m(yCentro(0)), m(zBoca(0) + profLocal(0) + 4)]);
    const iFundo = verts.length;
    verts.push([m(xMid), m(yCentro(0)), m(zBoca(0) + 14)]);

    const faces = [];
    /* fecha o nariz frontal (+z) */
    for (let i = 0; i < N; i += 1) {
      const j = (i + 1) % N;
      faces.push([i, j, iFrente]);
    }
    /* faixas entre anéis 0->1->2->3->4->5 */
    for (let k = 0; k < aneis.length - 1; k += 1) {
      for (let i = 0; i < N; i += 1) {
        const j = (i + 1) % N;
        faces.push([k * N + j, k * N + i, (k + 1) * N + i, (k + 1) * N + j]);
      }
    }
    /* fecha o fundo interno da cavidade (olhando para -z) */
    const bF = (aneis.length - 1) * N;
    for (let i = 0; i < N; i += 1) {
      const j = (i + 1) % N;
      faces.push([bF + j, bF + i, iFundo]);
    }
    return ['subdivisao', { origemId: id, niveis: 1, vertices: verts, faces, liso: 45 }];
  }, 'plasticoFosco');

  /* 4. Placa do espelho refletivo embutida 9 mm dentro da cavidade com folga real de 3 mm em toda a volta */
  emitirPar((id) => {
    const N = 24;
    const verts = [];
    /* camada 0 = face refletiva (-z, em dz = +9 mm dentro da boca); camada 1 = costas do vidro (dz = +12 mm) */
    for (const dz of [9, 12]) {
      for (let i = 0; i < N; i += 1) {
        const a = (2 * Math.PI * i) / N;
        const [cu, cv] = superelipse(a, 3.4);
        const u = cu * 0.84;
        const x = xMid + rxBase * u;
        const y = yCentro(u) + ryLocal(u) * cv * 0.80;
        const z = zBoca(u) + dz;
        verts.push([m(x), m(y), m(z)]);
      }
    }
    const iEsp = verts.length; verts.push([m(xMid), m(yCentro(0)), m(zBoca(0) + 9)]);
    const iTras = verts.length; verts.push([m(xMid), m(yCentro(0)), m(zBoca(0) + 12)]);
    const faces = [];
    for (let i = 0; i < N; i += 1) {
      const j = (i + 1) % N;
      faces.push([j, i, iEsp]); // face refletiva olhando para -z
      faces.push([i, j, N + j, N + i]); // borda fina de 3 mm
      faces.push([N + i, N + j, iTras]); // costas olhando para +z
    }
    return ['subdivisao', { origemId: id, niveis: 0, vertices: verts, faces }];
  }, 'espelhoRetrovisor');

  return passos;
}
