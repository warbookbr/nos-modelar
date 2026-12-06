/* carro-quadrado/lataria/receita/coluna.js — a calha preta na coluna do para-brisa: corre dentro da coluna, paralela à borda de fora do vão do para-brisa, a uma distância constante dela vista de lado. */
import { nucleo } from '../../../../../nucleo/nucleo.js';
import { prepararRaios } from '../../../../../nucleo/selecao-geometrica.js';
import { baseDaVista } from './chapa.js';

/* a pele da chapa (só o primeiro passo, a subdivisão) e o lançador de raios sobre ela, uma vez por tabela: o estado custa uns 2 s e a calha e o teto o pedem */
const MEMORIA_DA_PELE = new Map();
export function peleDaChapa(T, passoChapa, pontos) {
  const chave = JSON.stringify(T);
  if (!MEMORIA_DA_PELE.has(chave)) {
    if (MEMORIA_DA_PELE.size >= 2) MEMORIA_DA_PELE.delete(MEMORIA_DA_PELE.keys().next().value);
    const st = nucleo([passoChapa], {}, pontos, {}, null, []);
    if (st.orfaos.length) throw new Error(`a pele da chapa não saiu: ${st.orfaos[0].motivo}`);
    MEMORIA_DA_PELE.set(chave, { st, raios: prepararRaios(st.V, st.F, [...st.F.keys()]) });
  }
  return MEMORIA_DA_PELE.get(chave);
}

/* o ponto da pele (em mm) que o raio de olhar para a posição (u, v) da vista acha primeiro, de fora */
function pontoNaVista(pele, base, u, v) {
  const LONGE = 3;
  const origem = [0, 1, 2].map((i) => (u * base.u[i] + v * base.v[i]) / 1000 + LONGE * base.d[i]);
  const hit = pele.raios.primeiro(origem, base.d.map((c) => -c));
  return hit ? hit.ponto.map((c) => c * 1000) : null;
}

/* o x da pele, em mm, no raio que olha a altura y e a profundidade z de fora (de +x para -x) */
export function xDaPeleEm(pele, y, z) {
  const hit = pele.raios.primeiro([3, y / 1000, z / 1000], [-1, 0, 0]);
  return hit ? hit.ponto[0] * 1000 : null;
}

/* os pontos [x, y, z, r] com y ou z nulo, completados na pele: y nulo pelo raio que desce de cima em (x, z), z nulo pelo raio que vem de trás em (x, y) */
export function naPeleDeTras(pele, pontos) {
  return pontos.map(([x, y, z, r]) => {
    if (y === null) {
      const hit = pele.raios.primeiro([x / 1000, 3, z / 1000], [0, -1, 0]);
      if (!hit) throw new Error(`a pele não aparece de cima em x ${x} z ${z}`);
      return [x, +(hit.ponto[1] * 1000).toFixed(1), z, r];
    }
    if (z === null) {
      const hit = pele.raios.primeiro([x / 1000, y / 1000, -3], [0, 0, 1]);
      if (!hit) throw new Error(`a pele não aparece de trás em x ${x} y ${y}`);
      return [x, y, +(hit.ponto[2] * 1000).toFixed(1), r];
    }
    return [x, y, z, r];
  });
}

/* a borda de fora do vão do para-brisa (a reta do contorno da tabela, posta na pele) na altura y: o ponto [x, y, z] da pele, em mm */
function bordaDoParaBrisa(T, pele) {
  const vista = T.vidros.paraBrisaVista;
  const base = baseDaVista(vista);
  const vDe = (p) => p[1] * base.v[1] + p[2] * base.v[2];
  const [, baixo, cima] = T.vidros.paraBrisa;
  const vBaixo = vDe(baixo);
  const vCima = vDe(cima);
  const naBorda = (v) => pontoNaVista(pele, base, baixo[0] + (cima[0] - baixo[0]) * ((v - vBaixo) / (vCima - vBaixo)), v);
  return (y) => {
    let lo = vBaixo;
    let hi = vCima;
    for (let it = 0; it < 40; it += 1) {
      const mid = (lo + hi) / 2;
      if (naBorda(mid)[1] < y) lo = mid; else hi = mid;
    }
    return naBorda((lo + hi) / 2);
  };
}

/* a reta da borda de fora do vão do para-brisa vista de lado (de +x), ajustada por mínimos quadrados nas alturas de `T.coluna.faixa` (yDe a yAte): z = z0 + dz * y */
export function bordaDoParaBrisaDeLado(T, pele) {
  const { yDe, yAte } = T.coluna.faixa;
  const naAltura = bordaDoParaBrisa(T, pele);
  const pts = [];
  for (let i = 0; i <= 8; i += 1) { const p = naAltura(yDe + ((yAte - yDe) * i) / 8); pts.push([p[1], p[2]]); }
  const my = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const mz = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  const dz = pts.reduce((s, p) => s + (p[0] - my) * (p[1] - mz), 0) / pts.reduce((s, p) => s + (p[0] - my) ** 2, 0);
  return { z0: mz - dz * my, dz };
}

/* o encontro, vista de lado, da reta z = z0 + dz * y com a reta que passa por a e b ([z, y]) */
function encontro({ z0, dz }, a, b) {
  /* ponto da reta ab: a + t (b - a); z0 + dz * y = z */
  const t = (z0 + dz * a[1] - a[0]) / ((b[0] - a[0]) - dz * (b[1] - a[1]));
  return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
}

/* os contornos do vidro da porta e do vão da porta (vista x, [z, y, raio]) com a frente paralela à borda do para-brisa vista de lado, às distâncias de `T.coluna.faixa` (medidas na perpendicular, de lado), de modo que a faixa de lataria da coluna tem a mesma largura de baixo a cima */
export function contornosDaPorta(T, pele) {
  const borda = bordaDoParaBrisaDeLado(T, pele);
  const recuada = (mm) => ({ z0: borda.z0 - mm * Math.hypot(1, borda.dz), dz: borda.dz });
  const f = T.coluna.faixa;
  const vp = T.vidros.porta;
  const linhaVidro = recuada(f.vidroMm);
  const peVidro = [linhaVidro.z0 + linhaVidro.dz * vp.frente.yPe, vp.frente.yPe];
  const cantoVidro = encontro(linhaVidro, ...vp.topo);
  const vidro = [[...peVidro, vp.frente.raioPe], [...cantoVidro, vp.frente.raioCanto], ...vp.tras];
  const ap = T.aberturas.porta;
  const linhaPorta = recuada(f.portaMm);
  const pePorta = encontro(linhaPorta, ...ap.frente);
  const cantoPorta = encontro(linhaPorta, ...ap.topo);
  /* o pé curvado: o canto fica na reta da frente, `pe.alturaMm` acima da base, e a base recua `pe.recuoMm` dele */
  const [[za, ya], [zb, yb]] = ap.frente;
  const yCanto = ap.inicio[1] + ap.pe.alturaMm;
  const zCanto = za + ((zb - za) * (yCanto - ya)) / (yb - ya);
  const inicio = [zCanto - ap.pe.recuoMm, ap.inicio[1], ap.inicio[2]];
  const porta = [inicio, [zCanto, yCanto, ap.pe.raio], [...pePorta, ap.raioPe], [...cantoPorta, ap.raioCanto], ...ap.tras];
  return { vidro, porta, linhaVidro, linhaPorta, borda };
}

/* o canto de cima da frente de um contorno vista de lado ([z, y]): a frente é a reta `linha` (z = z0 + dz * y), o topo é a reta por a e b (de frente para trás), e o canto é um arco de raio r tangente às duas; devolve o centro, os dois pontos de tangência e o vértice */
export function cantoDeCima(linha, a, b, r) {
  const v = encontro(linha, a, b);
  const n = Math.hypot(linha.dz, 1);
  const uF = [-linha.dz / n, -1 / n]; // da frente, para baixo
  const lt = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const uT = [(b[0] - a[0]) / lt, (b[1] - a[1]) / lt]; // do topo, para trás
  const teta = Math.acos(uF[0] * uT[0] + uF[1] * uT[1]);
  const t = r / Math.tan(teta / 2);
  const bis = [uF[0] + uT[0], uF[1] + uT[1]];
  const lb = Math.hypot(...bis);
  const d = r / Math.sin(teta / 2);
  return { vertice: v, centro: [v[0] + (bis[0] / lb) * d, v[1] + (bis[1] / lb) * d], naFrente: [v[0] + uF[0] * t, v[1] + uF[1] * t], noTopo: [v[0] + uT[0] * t, v[1] + uT[1] * t], uF, uT, r };
}

/* a borda de cima do contorno de `cantoDeCima` em z, deslocada `dentroMm` para dentro (para baixo e para trás), vista de lado: na reta da frente, no arco (de raio r menos o deslocamento, com o mesmo centro) ou na reta de cima */
export function yDaBordaDeCima(canto, z, dentroMm = 0) {
  const { centro, naFrente, noTopo, uF, uT, r } = canto;
  /* a normal para dentro de cada reta: a da frente aponta para trás (z menor), a do topo para baixo */
  const nF = [-uF[1], uF[0]][0] < 0 ? [-uF[1], uF[0]] : [uF[1], -uF[0]];
  const nT = [uT[1], -uT[0]][1] < 0 ? [uT[1], -uT[0]] : [-uT[1], uT[0]];
  if (z >= naFrente[0] + nF[0] * dentroMm) {
    const p = [naFrente[0] + nF[0] * dentroMm, naFrente[1] + nF[1] * dentroMm];
    return p[1] + ((z - p[0]) / uF[0]) * uF[1];
  }
  if (z <= noTopo[0] + nT[0] * dentroMm) {
    const p = [noTopo[0] + nT[0] * dentroMm, noTopo[1] + nT[1] * dentroMm];
    return p[1] + ((z - p[0]) / uT[0]) * uT[1];
  }
  const rr = r - dentroMm;
  return centro[1] + Math.sqrt(Math.max(0, rr * rr - (z - centro[0]) ** 2));
}

/* a calha preta, de lado, corre paralela ao vão da porta: a frente dele (`linhaPorta`) e o canto dele com o topo (arco de `T.aberturas.porta.raioCanto`) deslocados `afastamentoMm` para fora, da altura `yDe` (a do retrovisor) até z `zAte`, um ponto a cada `passoMm`, postos na pele de lado; dali para trás seguem os pontos da tabela (`T.calhaTeto.pontos`) que ficam atrás de `zAte` */
export function pontosDaCalha(T, pele, porta) {
  const c = T.calhaTeto.coluna;
  const ap = T.aberturas.porta;
  const canto = cantoDeCima(porta.linhaPorta, ...ap.topo, ap.raioCanto);
  const { centro, naFrente, noTopo, uF, uT } = canto;
  const D = c.afastamentoMm;
  /* as normais para fora: da frente, para a frente (z maior); do topo, para cima */
  const nF = uF[1] < 0 ? [-uF[1], uF[0]] : [uF[1], -uF[0]];
  const fF = nF[0] > 0 ? nF : [-nF[0], -nF[1]];
  const nT = [-uT[1], uT[0]];
  const fT = nT[1] > 0 ? nT : [-nT[0], -nT[1]];
  const trecho = [];
  /* a reta da frente, de yDe à tangência */
  const pF = [naFrente[0] + fF[0] * D, naFrente[1] + fF[1] * D];
  const sDe = (c.yDe - pF[1]) / uF[1];
  for (let s = sDe; s > 0; s -= c.passoMm) trecho.push([pF[0] + uF[0] * s, pF[1] + uF[1] * s]);
  /* o arco */
  const R = canto.r + D;
  const a0 = Math.atan2(pF[1] - centro[1], pF[0] - centro[0]);
  const pT = [noTopo[0] + fT[0] * D, noTopo[1] + fT[1] * D];
  const a1 = Math.atan2(pT[1] - centro[1], pT[0] - centro[0]);
  const nArco = Math.max(2, Math.ceil((R * Math.abs(a1 - a0)) / c.passoMm));
  for (let k = 0; k <= nArco; k += 1) { const a = a0 + ((a1 - a0) * k) / nArco; trecho.push([centro[0] + R * Math.cos(a), centro[1] + R * Math.sin(a)]); }
  /* a reta de cima, até zAte */
  for (let s = c.passoMm; pT[0] + uT[0] * s >= c.zAte; s += c.passoMm) trecho.push([pT[0] + uT[0] * s, pT[1] + uT[1] * s]);
  const saida = trecho.map(([z, y]) => {
    const x = xDaPeleEm(pele, y, z);
    if (x === null) throw new Error(`a calha não acha a pele em y ${y.toFixed(0)} z ${z.toFixed(0)}`);
    return [x, y, z];
  });
  return [...saida, ...T.calhaTeto.pontos.filter((p) => p[2] < c.zAte)];
}

/* o triângulo do quebra-vento, vista de lado ([z, y]), `T.quebraVento.dentroDoVaoMm` para dentro do contorno do vidro da porta (debaixo da borracha): o canto de baixo da frente, a borda de baixo em y `yBase`, o poste com a face de trás em `zPoste0` e a da frente em `zPoste1`, `atrasDoCantoMm` atrás do canto (pelo centro), e a borda da frente (`zFrenteEm(y, mais)`, recuada `mais` mm na perpendicular) que sobe até a borda de cima (`yCima`). `xVidro(y, z)` é a face de fora do vidro, que é a pele da porta (o vidro é a lente do vão recortado nela): a pele vira para dentro na frente da porta, uns 17 mm mais que no meio dela, e o plano que só dependia de y (772 em y 956 a 626 em y 1312, tirado do meio da porta) deixava a moldura 10 mm fora do vidro no canto de baixo e o vidro 2 mm por cima dela no topo do poste. `laco(mais, zTras, n)` é a borda do vidro com os dois cantos dele (o de baixo da frente, de r `vidros.porta.frente.raioPe`, e o de cima, de r `raioCanto`), recuada `dentroDoVaoMm + mais`, de z `zTras` na borda de baixo até z `zTras` na volta por cima, com `n` pontos por trecho */
export function quebraVento(T, porta, pele) {
  const qv = T.quebraVento;
  const d = qv.dentroDoVaoMm;
  const lv = porta.linhaVidro;
  const vp = T.vidros.porta;
  const k = Math.hypot(1, lv.dz);
  const canto = cantoDeCima(lv, ...vp.topo, vp.frente.raioCanto);
  const yBase = vp.frente.yPe + d;
  const zFrenteEm = (y, mais = 0) => lv.z0 - (d + mais) * k + lv.dz * y;
  const yNaFrente = (z, mais = 0) => (z - (lv.z0 - (d + mais) * k)) / lv.dz;
  const zCanto = zFrenteEm(yBase);
  const zPoste1 = zCanto - qv.atrasDoCantoMm + qv.largura / 2;
  const zPoste0 = zPoste1 - qv.largura;
  /* o canto de baixo da frente do vidro: o arco de r `raioPe` tangente à borda de baixo (y `yPe`) e à reta da frente, como o que `contornoComFilete` faz no vão */
  const rPe = vp.frente.raioPe;
  const vPe = [lv.z0 + lv.dz * vp.frente.yPe, vp.frente.yPe];
  const uF = [lv.dz / k, 1 / k]; // a frente, para cima
  const fora = [1 / k, -lv.dz / k]; // a normal da frente, para fora (para a frente e para cima)
  const teta = Math.acos(-uF[0]);
  const bis = [(-1 + uF[0]) / Math.hypot(-1 + uF[0], uF[1]), uF[1] / Math.hypot(-1 + uF[0], uF[1])];
  const cPe = [vPe[0] + (bis[0] * rPe) / Math.sin(teta / 2), vPe[1] + (bis[1] * rPe) / Math.sin(teta / 2)];
  const cT = canto.centro;
  const memoria = new Map();
  const xVidro = (y, z) => {
    const chave = `${y.toFixed(3)},${z.toFixed(3)}`;
    if (!memoria.has(chave)) {
      const x = xDaPeleEm(pele, y, z);
      if (x === null) throw new Error(`o quebra-vento não acha a pele da porta em y ${y.toFixed(0)} z ${z.toFixed(0)}`);
      memoria.set(chave, x);
    }
    return memoria.get(chave);
  };
  /* a volta por cima, da tangência do canto de baixo em diante, como função do comprimento s: a reta da frente, o arco de cima e a reta de cima; z só diminui nela */
  const volta = (dd) => {
    const r = canto.r - dd;
    const pF0 = [cPe[0] + (rPe - dd) * fora[0], cPe[1] + (rPe - dd) * fora[1]];
    const pF1 = [cT[0] + r * fora[0], cT[1] + r * fora[1]];
    const lF = Math.hypot(pF1[0] - pF0[0], pF1[1] - pF0[1]);
    const a0 = Math.atan2(fora[1], fora[0]);
    const nT = [canto.uT[1], -canto.uT[0]][1] > 0 ? [canto.uT[1], -canto.uT[0]] : [-canto.uT[1], canto.uT[0]];
    const a1 = Math.atan2(nT[1], nT[0]);
    const lA = r * (a1 - a0);
    const pT = [cT[0] + r * nT[0], cT[1] + r * nT[1]];
    return (s) => {
      if (s <= lF) return [pF0[0] + uF[0] * s, pF0[1] + uF[1] * s];
      if (s <= lF + lA) { const a = a0 + (s - lF) / r; return [cT[0] + r * Math.cos(a), cT[1] + r * Math.sin(a)]; }
      return [pT[0] + canto.uT[0] * (s - lF - lA), pT[1] + canto.uT[1] * (s - lF - lA)];
    };
  };
  const laco = (mais, zTras, n) => {
    const dd = d + mais;
    const yB = vp.frente.yPe + dd;
    const pts = [];
    /* a borda de baixo, de zTras até a tangência do canto de baixo */
    for (let i = 0; i < n.baixo; i += 1) pts.push([zTras + ((cPe[0] - zTras) * i) / n.baixo, yB]);
    /* o canto de baixo da frente, de r `raioPe` menos o recuo, com o centro do arco do vão */
    const rr = rPe - dd;
    const b0 = -Math.PI / 2;
    const b1 = Math.atan2(fora[1], fora[0]);
    for (let i = 0; i < n.canto; i += 1) { const a = b0 + ((b1 - b0) * i) / n.canto; pts.push([cPe[0] + rr * Math.cos(a), cPe[1] + rr * Math.sin(a)]); }
    /* a volta por cima, até z zTras */
    const f = volta(dd);
    let lo = 0;
    let hi = 5000;
    for (let it = 0; it < 60; it += 1) { const mid = (lo + hi) / 2; if (f(mid)[0] > zTras) lo = mid; else hi = mid; }
    for (let i = 0; i <= n.volta; i += 1) pts.push(f((lo * i) / n.volta));
    /* a borda de trás (o poste ou a borda de trás da placa), de cima para baixo */
    const yTopo = pts[pts.length - 1][1];
    for (let i = 1; i < n.tras; i += 1) pts.push([zTras, yTopo + ((yB - yTopo) * i) / n.tras]);
    return pts;
  };
  return { yBase, zCanto, zPoste0, zPoste1, zFrenteEm, yNaFrente, yCima: (z, mais = 0) => yDaBordaDeCima(canto, z, d + mais), xVidro, laco, centroDoCantoDeBaixo: cPe };
}

/* um prisma fechado entre duas camadas em x (`xFora(y, z)` e `xDentro(y, z)`, que seguem a pele) de um anel de laços [z, y]: com `furo`, a moldura entre o laço de fora e o de dentro; sem ele, a placa cheia do laço, com cada tampa em leque a partir do centro do laço (a pele é curva, e uma tampa de um polígono só sairia torta); as faces saem com a normal para fora do volume (conferida pelo volume com sinal) e espelhadas em x para o lado esquerdo */
export function prismaDeLacos(fora, furo, xFora, xDentro, sinal, m) {
  const camadas = (laco) => [...laco.map(([z, y]) => [xFora(y, z), y, z]), ...laco.map(([z, y]) => [xDentro(y, z), y, z])];
  const n = fora.length;
  const vs = [...camadas(fora), ...(furo ? camadas(furo) : [])];
  const Of = (i) => i % n; const Od = (i) => n + (i % n); const If = (i) => 2 * n + (i % n); const Id = (i) => 3 * n + (i % n);
  let faces = [];
  for (let i = 0; i < n; i += 1) {
    faces.push([Of(i), Od(i), Od(i + 1), Of(i + 1)]);
    if (furo) {
      faces.push([Of(i), Of(i + 1), If(i + 1), If(i)]);
      faces.push([Od(i), Id(i), Id(i + 1), Od(i + 1)]);
      faces.push([If(i), If(i + 1), Id(i + 1), Id(i)]);
    }
  }
  if (!furo) {
    const zc = fora.reduce((a, p) => a + p[0], 0) / n;
    const yc = fora.reduce((a, p) => a + p[1], 0) / n;
    const cF = vs.push([xFora(yc, zc), yc, zc]) - 1;
    const cD = vs.push([xDentro(yc, zc), yc, zc]) - 1;
    for (let i = 0; i < n; i += 1) { faces.push([Of(i), Of(i + 1), cF]); faces.push([Od(i + 1), Od(i), cD]); }
  }
  const pts = vs.map(([x, y, z]) => [sinal * x, y, z]);
  let vol = 0;
  for (const f of faces) for (let i = 1; i + 1 < f.length; i += 1) { const [a, b, c] = [pts[f[0]], pts[f[i]], pts[f[i + 1]]]; vol += a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]); }
  if (vol < 0) faces = faces.map((f) => [...f].reverse());
  return { vertices: pts.map((p) => p.map(m)), faces };
}
