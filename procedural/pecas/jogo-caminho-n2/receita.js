/* jogo-caminho-n2 — caminho de pedra do jogador, nível 2 (rascunho fora dos gates): lajotas retangulares arrumadas, de cantos cortados, em fila regular com fresta
 * constante, alternando pedra-clara e pedra. Traçado, origem e frente iguais aos do n1 e do n3 (ver rascunho-jogo/caminho-base.js). */
import { TRACADO, amostras, emS, lajeRetangular, receitaDeCaminho, MATERIAIS_CAMINHO } from '../../../rascunho-jogo/caminho-base.js';

export const TABELA = { laje_comp: 560, laje_larg: 980, fresta: 120, esp: 110, corte: 60 };

export function lajotas(T) {
  const pts = amostras(TRACADO);
  const total = pts[pts.length - 1].s;
  const n = Math.floor((total + T.fresta) / (T.laje_comp + T.fresta));
  const sobra = total - (n * T.laje_comp + (n - 1) * T.fresta);
  return Array.from({ length: n }, (_, k) => ({ ...emS(pts, sobra / 2 + T.laje_comp / 2 + k * (T.laje_comp + T.fresta)), k }));
}

export function gerar(T, A) {
  for (const c of lajotas(T)) A.prisma('lajotas', lajeRetangular(c.x, c.z, c.ang, T.laje_comp, T.laje_larg, T.corte), T.esp, c.k % 2 ? 'pedra' : 'pedra-clara');
}

export default receitaDeCaminho({
  nome: 'jogo-caminho-n2', desc: 'caminho de lajotas arrumadas em curva suave da porta ao portão de pedestre', TABELA, gerar, materiais: MATERIAIS_CAMINHO,
  objeto: 'caminho de lajotas retangulares arrumadas, em curva suave da porta ao portão de pedestre',
  partes: [{ nome: 'lajotas', forma: 'lajotas de 560 por 980 mm e 110 mm, de cantos cortados, alternando pedra-clara e pedra', tecnica: 'extrusao' }],
});
