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
function xDaPeleEm(pele, y, z) {
  const hit = pele.raios.primeiro([3, y / 1000, z / 1000], [-1, 0, 0]);
  return hit ? hit.ponto[0] * 1000 : null;
}

/* os pontos [x, y, z] da calha na coluna: a borda de fora do vão do para-brisa (a reta do contorno da tabela, posta na pele) nas alturas de `T.calhaTeto.coluna`, recuada `recuoMm` para trás, na pele da lateral */
export function pontosDaCalhaNaColuna(T, pele) {
  const { yDe, yAte, pontos: n, recuoMm } = T.calhaTeto.coluna;
  const vista = T.vidros.paraBrisaVista;
  const base = baseDaVista(vista);
  const vDe = (p) => p[1] * base.v[1] + p[2] * base.v[2];
  const [, baixo, cima] = T.vidros.paraBrisa;
  const vBaixo = vDe(baixo);
  const vCima = vDe(cima);
  const naBorda = (v) => pontoNaVista(pele, base, baixo[0] + (cima[0] - baixo[0]) * ((v - vBaixo) / (vCima - vBaixo)), v);
  const vDaAltura = (y) => {
    let lo = vBaixo;
    let hi = vCima;
    for (let it = 0; it < 40; it += 1) {
      const mid = (lo + hi) / 2;
      if (naBorda(mid)[1] < y) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  };
  const saida = [];
  for (let i = 0; i < n; i += 1) {
    const y = yDe + ((yAte - yDe) * i) / (n - 1);
    const borda = naBorda(vDaAltura(y));
    const z = borda[2] - recuoMm;
    const x = xDaPeleEm(pele, borda[1], z);
    if (x === null) throw new Error(`a calha da coluna não acha a pele em y ${borda[1].toFixed(0)} z ${z.toFixed(0)}`);
    saida.push([x, borda[1], z]);
  }
  return saida;
}
