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

/* os pontos [x, y, z] da calha na coluna: a borda de fora do vão do para-brisa (a reta do contorno da tabela, posta na pele) nas alturas de `T.calhaTeto.coluna`, recuada `recuoMm` para trás, na pele da lateral */
export function pontosDaCalhaNaColuna(T, pele) {
  const { yDe, yAte, pontos: n, recuoMm } = T.calhaTeto.coluna;
  const naAltura = bordaDoParaBrisa(T, pele);
  const saida = [];
  for (let i = 0; i < n; i += 1) {
    const y = yDe + ((yAte - yDe) * i) / (n - 1);
    const borda = naAltura(y);
    const z = borda[2] - recuoMm;
    const x = xDaPeleEm(pele, borda[1], z);
    if (x === null) throw new Error(`a calha da coluna não acha a pele em y ${borda[1].toFixed(0)} z ${z.toFixed(0)}`);
    saida.push([x, borda[1], z]);
  }
  return saida;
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
  const porta = [ap.inicio, [...pePorta, ap.raioPe], [...cantoPorta, ap.raioCanto], ...ap.tras];
  return { vidro, porta, linhaVidro, linhaPorta, borda };
}
