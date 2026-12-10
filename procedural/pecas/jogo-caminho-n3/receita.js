/* jogo-caminho-n3 — caminho de pedra do jogador, nível 3 (rascunho fora dos gates): as lajotas do n2 e, nas duas bordas, balizas baixas de LED, com poste de carvão e topo amarelo.
 * Traçado, origem e frente iguais aos do n1 e do n2 (ver rascunho-jogo/caminho-base.js). */
import { TRACADO, amostras, emS, pontoGirado, lajeRetangular, receitaDeCaminho, MATERIAIS_CAMINHO } from '../../../rascunho-jogo/caminho-base.js';
import { TABELA as LAJE, lajotas } from '../jogo-caminho-n2/receita.js';

export const TABELA = { ...LAJE, baliza_afasta: 640, baliza_passo: 1500, poste_raio: 36, poste_altura: 380, poste_lados: 4, topo_raio: 70, topo_altura: 90 };

export function gerar(T, A) {
  for (const c of lajotas(T)) A.prisma('lajotas', lajeRetangular(c.x, c.z, c.ang, T.laje_comp, T.laje_larg, T.corte), T.esp, c.k % 2 ? 'pedra' : 'pedra-clara');
  const pts = amostras(TRACADO);
  const total = pts[pts.length - 1].s;
  const n = Math.floor(total / T.baliza_passo);
  const ini = (total - (n - 1) * T.baliza_passo) / 2;
  for (let k = 0; k < n; k += 1) {
    const c = emS(pts, ini + k * T.baliza_passo);
    for (const lado of [-1, 1]) {
      const [x, z] = pontoGirado(c.x, c.z, c.ang, 0, lado * T.baliza_afasta);
      A.rev('postes', [[0, 0], [T.poste_raio, 0], [T.poste_raio, T.poste_altura], [0, T.poste_altura]], T.poste_lados, [x, 0, z], 'carvao');
      A.rev('luzes', [[0, 0], [T.topo_raio, 0], [T.topo_raio * 0.8, T.topo_altura * 0.7], [0, T.topo_altura]], T.poste_lados, [x, T.poste_altura, z], 'amarelo');
    }
  }
}

export default receitaDeCaminho({
  nome: 'jogo-caminho-n3', desc: 'caminho de lajotas arrumadas com balizas de LED nas bordas, da porta ao portão de pedestre', TABELA, gerar, materiais: MATERIAIS_CAMINHO,
  objeto: 'caminho de lajotas arrumadas com balizas baixas de LED de topo amarelo nas duas bordas, em curva suave da porta ao portão de pedestre',
  partes: [
    { nome: 'lajotas', forma: 'lajotas de 560 por 980 mm e 110 mm, iguais às do n2', tecnica: 'extrusao' },
    { nome: 'postes', forma: 'postes baixos de quatro lados em carvão, de 380 mm, a 640 mm do eixo', tecnica: 'lathe' },
    { nome: 'luzes', forma: 'topo claro amarelo de 140 mm de largura e 90 mm, sobre cada poste', tecnica: 'lathe' },
  ],
});
