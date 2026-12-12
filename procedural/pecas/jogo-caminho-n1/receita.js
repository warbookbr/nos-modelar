/* jogo-caminho-n1 — caminho de pedra do jogador, nível 1 (rascunho fora dos gates): pedras soltas de contorno irregular e arredondado, de tamanhos diferentes (duas grandes e as outras menores),
 * levemente giradas, com grama entre elas, numa linha suave da porta ao portão de pedestre. Traçado, origem e frente iguais aos do n2 e do n3 (ver rascunho-jogo/caminho-base.js).
 * Tudo sai da semente da TABELA: a mesma semente dá sempre as mesmas pedras. O leito de grama fixa a caixa do GLB (e com ela as âncoras) onde o n1 sempre esteve. */
import { TRACADO, amostras, emS, prng, pontoGirado, orientar, faixa, pedraSolta, distPoligono, receitaDeCaminho, MATERIAIS_CAMINHO } from '../../../rascunho-jogo/caminho-base.js';

export const TABELA = {
  semente: 4, pedras: 11, grandes: [3, 7], grande_comp: 860, grande_larg: 1100,
  peq_comp: [400, 640], peq_larg: [540, 900], lados: [7, 10], irregular: 0.22, giro: 0.3, desvio: 70,
  esp_min: 90, esp_max: 130, ponta_ini: 150, ponta_fim: 70, folga_min: 120,
  leito_esp: 25, leito_ini: 111.5, leito_fim: 30.5, leito_meia: [473, 433], leito_sombra: 0,
  tufos: 10, tufo_raio: 75, tufo_altura: 150, tufo_lados: 5,
};

/* as pedras em coordenadas do mundo (mm): contorno, espessura e posição ao longo do traçado */
export function pedras(T) {
  const rnd = prng(T.semente);
  const pts = amostras(TRACADO);
  const total = pts[pts.length - 1].s;
  const lista = [];
  for (let k = 0; k < T.pedras; k += 1) {
    const grande = T.grandes.includes(k);
    const comp = grande ? T.grande_comp * (0.96 + 0.08 * rnd()) : T.peq_comp[0] + (T.peq_comp[1] - T.peq_comp[0]) * rnd();
    const larg = grande ? T.grande_larg * (0.96 + 0.06 * rnd()) : T.peq_larg[0] + (T.peq_larg[1] - T.peq_larg[0]) * rnd();
    const n = T.lados[0] + Math.floor(rnd() * (T.lados[1] - T.lados[0] + 1));
    const giro = (rnd() - 0.5) * 2 * T.giro; const lado = (rnd() - 0.5) * 2 * T.desvio;
    const loc = pedraSolta(rnd, comp, larg, n, T.irregular, giro).map(([u, v]) => [u, v + lado]);
    const us = loc.map((p) => p[0]);
    lista.push({ loc, n, u0: Math.min(...us), u1: Math.max(...us), esp: T.esp_min + (T.esp_max - T.esp_min) * rnd(), clara: rnd() < 0.5 });
  }
  /* distribui as pedras ao longo do arco: a folga entre elas é a sobra dividida igualmente */
  const util = total - T.ponta_ini - T.ponta_fim; const soma = lista.reduce((a, p) => a + (p.u1 - p.u0), 0);
  const folga = (util - soma) / (T.pedras - 1);
  if (folga < T.folga_min) throw new Error(`folga ${folga.toFixed(0)} mm abaixo do mínimo: menos pedras ou pedras menores`);
  let cursor = T.ponta_ini;
  lista.forEach((p, k) => {
    p.s = cursor - p.u0; cursor += p.u1 - p.u0 + folga;
    const c = emS(pts, p.s); p.poli = orientar(p.loc.map(([u, v]) => pontoGirado(c.x, c.z, c.ang, u, v))); p.k = k;
    p.fimS = p.s + p.u1; p.iniS = p.s + p.u0;
  });
  return { lista, pts, total, folga };
}

export function gerar(T, A) {
  const { lista, pts, total, folga } = pedras(T);
  /* leito de grama sob as pedras: aparece nas juntas e fixa a caixa do GLB */
  A.prisma('leito', faixa(pts, T.leito_ini, total - T.leito_fim, [-T.leito_meia[0], -T.leito_meia[1]], [T.leito_meia[0], T.leito_meia[1]], 10), T.leito_esp, 'grama');
  lista.forEach((p) => A.prisma('pedras', p.poli, p.esp, p.clara ? 'pedra-clara' : 'pedra'));
  /* tufos: no meio de cada junta, no primeiro ponto livre das pedras vizinhas */
  const rnd = prng(T.semente + 1000); const tufos = [];
  const livre = (x, z) => lista.every((p) => distPoligono(x, z, p.poli) > T.tufo_raio + 14) && tufos.every(([a, b]) => Math.hypot(a - x, b - z) > 2.4 * T.tufo_raio);
  for (let k = 0; k + 1 < lista.length && tufos.length < T.tufos; k += 1) {
    const sj = (lista[k].fimS + lista[k + 1].iniS) / 2; const c = emS(pts, sj);
    const sinal = rnd() < 0.5 ? 1 : -1;
    for (const v of [0, 220 * sinal, -220 * sinal, 360 * sinal, -360 * sinal]) {
      const [x, z] = pontoGirado(c.x, c.z, c.ang, 0, v);
      if (livre(x, z)) { tufos.push([x, z]); break; }
    }
  }
  tufos.forEach(([x, z], k) => A.rev('grama', [[0, 0], [T.tufo_raio, 0], [T.tufo_raio * 0.35, T.tufo_altura * 0.75], [0, T.tufo_altura]], T.tufo_lados, [x, T.leito_esp * 0.5, z], k % 2 ? 'grama' : 'grama-clara'));
}

export default receitaDeCaminho({
  nome: 'jogo-caminho-n1', desc: 'caminho de pedras soltas irregulares com grama entre elas, da porta ao portão de pedestre', TABELA, gerar, materiais: MATERIAIS_CAMINHO,
  objeto: 'caminho de pedras soltas de contorno irregular e arredondado, de tamanhos variados e levemente giradas, com grama entre elas, em curva suave da porta ao portão de pedestre',
  partes: [
    { nome: 'pedras', forma: 'onze pedras soltas de 7 a 10 lados, duas grandes (cerca de 860 por 1100 mm) e as outras menores, de 90 a 130 mm de espessura, levemente giradas, alternando pedra-clara e pedra', tecnica: 'extrusao' },
    { nome: 'leito', forma: 'leito de grama de 25 mm que acompanha o traçado e aparece nas juntas', tecnica: 'extrusao' },
    { nome: 'grama', forma: 'tufos baixos de grama nas juntas entre as pedras', tecnica: 'lathe' },
  ],
});
