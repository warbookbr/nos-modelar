/* jogo-caminho-n1 — caminho de pedra do jogador, nível 1 (rascunho fora dos gates): pedras irregulares e desencontradas, com falhas e tufos de grama entre elas.
 * Traçado, origem e frente iguais aos do n2 e do n3 (ver rascunho-jogo/caminho-base.js). */
import { TRACADO, amostras, emS, prng, lajeIrregular, receitaDeCaminho, MATERIAIS_CAMINHO } from '../../../rascunho-jogo/caminho-base.js';

export const TABELA = {
  semente: 5, passo_medio: 620, pedra_comp: 560, pedra_larg: 1130, larg_min: 0.8, deriva: 70, esp_min: 90, esp_max: 130, lados: 7,
  falhas: [3, 8], /* índices de pedras que faltam, para a grama aparecer */
  tufos: 9, tufo_raio: 70, tufo_altura: 150, tufo_lados: 5,
};

export function gerar(T, A) {
  const rnd = prng(T.semente);
  const pts = amostras(TRACADO);
  const total = pts[pts.length - 1].s;
  const n = Math.round(total / T.passo_medio);
  const pedras = [];
  for (let k = 0; k < n; k += 1) {
    const s = (total * (k + 0.5)) / n + (rnd() - 0.5) * 120;
    const c = emS(pts, s);
    const falta = T.falhas.includes(k);
    const lado = (rnd() - 0.5) * T.deriva;
    const larg = T.pedra_larg * (T.larg_min + (1 - T.larg_min) * rnd()); const comp = T.pedra_comp * (0.65 + 0.35 * rnd());
    const x = c.x + lado * Math.cos(c.ang); const z = c.z - lado * Math.sin(c.ang);
    pedras.push({ x, z, ang: c.ang + (rnd() - 0.5) * 0.5, larg, comp, esp: T.esp_min + (T.esp_max - T.esp_min) * rnd(), falta });
  }
  pedras.forEach((p, k) => {
    if (p.falta) return;
    const poli = lajeIrregular(rnd, p.x, p.z, p.ang, p.larg / 2, p.comp / 2, T.lados);
    A.prisma('pedras', poli, p.esp, k % 2 ? 'pedra' : 'pedra-clara');
  });
  /* grama: nas falhas e nas emendas entre pedras, ao lado do traçado */
  const tufosEm = [];
  pedras.forEach((p, k) => { if (p.falta) tufosEm.push([p.x, p.z]); });
  for (let k = 0; tufosEm.length < T.tufos; k += 1) {
    const s = (total * (k + 1)) / (T.tufos - T.falhas.length + 1);
    const c = emS(pts, s); const lado = (k % 2 ? 1 : -1) * (290 + 90 * rnd());
    tufosEm.push([c.x + lado * Math.cos(c.ang), c.z - lado * Math.sin(c.ang)]);
  }
  tufosEm.forEach(([x, z], k) => A.rev('grama', [[0, 0], [T.tufo_raio, 0], [T.tufo_raio * 0.4, T.tufo_altura * 0.7], [0, T.tufo_altura]], T.tufo_lados, [x, 0, z], k % 2 ? 'grama' : 'grama-clara'));
}

export default receitaDeCaminho({
  nome: 'jogo-caminho-n1', desc: 'caminho de pedra gasto: pedras irregulares com falhas e grama entre elas, da porta ao portão de pedestre', TABELA, gerar, materiais: MATERIAIS_CAMINHO,
  objeto: 'caminho de pedras irregulares e desencontradas, com falhas e tufos de grama, em curva suave da porta ao portão de pedestre',
  partes: [
    { nome: 'pedras', forma: 'pedras irregulares de sete lados, de 90 a 130 mm de espessura e cerca de 1000 mm de largura (a faixa de 1000 mm das lajotas do n2), alternando pedra-clara e pedra', tecnica: 'extrusao' },
    { nome: 'grama', forma: 'tufos baixos de grama nas falhas e nas emendas', tecnica: 'lathe' },
  ],
});
