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

/* gera o retrovisor direito (+x) e espelha em x para retrovisorEsquerdo (-x). A base preenche o canto de baixo da frente do triângulo do quebra-vento, e o pé do pedestal fica centrado nela: o pé fica no centróide da base (vista de lado), e o pedestal sobe `concha.sobeMm` até o centro da concha, onde ele entra nela, que fica no mesmo z, acima do pé; a concha é desenhada em torno do centro de desenho (z 714, y 1004) e anda `dz` e `dy` até esse ponto */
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
  const tv = quebraVento(T, porta, pele);
  /* a borda da base: a de dentro da moldura do quebra-vento, até `base.atrasDoCantoMm` atrás do canto de baixo da frente do vidro */
  const lacoDaBase = tv.laco(T.quebraVento.molduraMm, tv.zCanto - R.base.atrasDoCantoMm, { baixo: 6, canto: 8, volta: 10, tras: 6 });
  /* o centróide da base, vista de lado ([z, y]), pela área */
  let area = 0; let cz = 0; let cy = 0;
  lacoDaBase.forEach(([z0, y0], i) => { const [z1, y1] = lacoDaBase[(i + 1) % lacoDaBase.length]; const c = z0 * y1 - z1 * y0; area += c; cz += (z0 + z1) * c; cy += (y0 + y1) * c; });
  cz /= 3 * area; cy /= 3 * area;

  /* a concha na posição de desenho: x de 796 a 938, a boca varrida para trás 28 mm de dentro para fora, o nariz `profLocal` à frente dela */
  const xMin = 796; const xMax = 938;
  const xMid = (xMin + xMax) / 2; const rxBase = (xMax - xMin) / 2; // 71 mm -> 142 mm largura
  const xEntrada = 806; // onde o pedestal entra na concha
  const uEntrada = (xEntrada - xMid) / rxBase;
  const zBoca0 = (u) => 680 - 28 * ((u + 1) / 2);
  const yCentro0 = (u) => 1004 + 1 * ((u + 1) / 2);
  const ryLocal = (u) => 46 - 4 * ((u + 1) / 2); // altura 92 mm interno -> 84 mm na ponta externa
  const profLocal = (u) => 74 - 24 * ((u + 1) / 2); // gota aerodinâmica: 74 mm interno -> 50 mm na ponta externa
  /* o centro da concha onde o pedestal entra: no z do centróide da base e `concha.sobeMm` acima dele. A pessoa decidiu em 2026-11-30 que o pé continua no centro da base e só a concha sobe uns 20 mm, para ficar na altura da foto em vez de pendurada abaixo da janela */
  const ySobe = cy + R.concha.sobeMm;
  const dz = cz - (zBoca0(uEntrada) + profLocal(uEntrada) / 2);
  const dy = ySobe - yCentro0(uEntrada);
  const zBoca = (u) => zBoca0(u) + dz;
  const yCentro = (u) => yCentro0(u) + dy;

  /* estações do pedestal [x, yCentro, zCentro, ry, rz] em mm: do pé no centróide da base (`base.pedestalEntraMm` dentro da face de fora dela) até dentro da concha, subindo `concha.sobeMm` em linha reta, no z do centróide */
  const xNaBase = (y, z) => tv.xVidro(y, z) + R.base.foraMm - R.base.pedestalEntraMm;
  const xPe = xNaBase(cy, cz);
  const yEm = (x) => cy + (R.concha.sobeMm * (x - xPe)) / (xEntrada - xPe);
  /* o segundo anel fica em x 760 ou 20 mm fora do pé, o que for mais fora: com o pé do para-brisa subido (`T.frenteErguida.pe`), a cintura da porta sobe junto e a pele sob a base sai uns 4 mm, e o pé passou de x 738 a 742 */
  const x2 = Math.max(760, xPe + 20);
  const estPedestal = [
    [xPe, cy, cz, 20, 22],
    [x2, yEm(x2), cz, 20, 22],
    [784, yEm(784), cz, 21, 23],
    [xEntrada, ySobe, cz, 22, 24],
  ];
  if (!(x2 + 10 < estPedestal[2][0])) throw new Error(`o pé do pedestal (x ${xPe.toFixed(0)}) chegou perto demais da terceira estação dele`);
  const NP = 16;

  /* 1. A base: uma placa preta fosca que preenche o canto de baixo da frente do triângulo do quebra-vento por dentro da moldura dele: a borda dela é a borda de dentro da moldura (`laco` de `quebraVento`, recuada `molduraMm`), a de baixo, o canto de baixo da frente no arco do vão (r 18 do vidro menos os 12,5 mm do recuo, com o mesmo centro) e a reta da frente, até `base.atrasDoCantoMm` atrás do canto de baixo da frente do vidro, onde desce reta; sobre o vidro, de `base.assentoMm` a `base.foraMm` por fora da pele em cada ponto (a moldura fica 1 mm mais alta, em volta dela); o pedestal entra nela. A pessoa viu em 2026-11-30, de perto e em arame, a ponta da frente da placa vazar para fora do arco da borracha do vidro: a placa tinha a ponta viva no encontro das retas, uns 33 mm fora do arco, e ficava num plano que só dependia de y, 13 mm fora do vidro */
  emitirPar((id) => {
    const { vertices, faces } = prismaDeLacos(lacoDaBase, null, (y, z) => tv.xVidro(y, z) + R.base.foraMm, (y, z) => tv.xVidro(y, z) + R.base.assentoMm, 1, m);
    return ['subdivisao', { origemId: id, niveis: 0, vertices, faces }];
  }, 'plasticoFosco');

  /* 2. Pedestal articulado curto e encorpado (4 anéis elípticos suaves, do pé na base até dentro da caixa) */
  emitirPar((id) => {
    const N = NP;
    const est = estPedestal;
    const verts = [];
    est.forEach(([x, yc, zc, ry, rz], k) => {
      for (let i = 0; i < N; i += 1) {
        const a = (2 * Math.PI * i) / N;
        const [cu, cv] = superelipse(a, 2.8);
        const y = yc + ry * cv;
        const z = zc + rz * cu;
        /* o anel do pé segue a pele (ela tomba uns 20 graus para dentro): num x só, a parte de baixo dele entrava 4 mm no vidro */
        verts.push([m(k === 0 ? xNaBase(y, z) : x), m(y), m(z)]);
      }
    });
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
