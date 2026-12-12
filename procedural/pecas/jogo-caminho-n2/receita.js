/* jogo-caminho-n2 — caminho de pedra do jogador, nível 2 (rascunho fora dos gates): lajotas retangulares de cantos cortados em tamanhos alternados (uma lajota inteira de 1000 mm e, depois,
 * um par de lajotas menores lado a lado), com junta de grama entre elas. Traçado, origem e frente iguais aos do n1 e do n3 (ver rascunho-jogo/caminho-base.js). */
import { TRACADO, amostras, emS, lajeRetangular, faixa, receitaDeCaminho, MATERIAIS_CAMINHO } from '../../../rascunho-jogo/caminho-base.js';

export const TABELA = { grande_comp: 640, pequena_comp: 400, larg: 1000, junta: 60, corte: 40, esp: 110, voltas: 6, ponta: 312, leito_esp: 25, leito_recuo: 40 };

/* lajotas: cada uma com centro, giro, comprimento e largura; a junta entre as fileiras é a sobra dividida por igual */
export function lajotas(T) {
  const pts = amostras(TRACADO);
  const total = pts[pts.length - 1].s;
  const fileiras = []; for (let k = 0; k < 2 * T.voltas - 1; k += 1) fileiras.push(k % 2 === 0 ? T.grande_comp : T.pequena_comp);
  const util = total - 2 * T.ponta; const entre = (util - fileiras.reduce((a, b) => a + b, 0)) / (fileiras.length - 1);
  const lajes = []; let s = T.ponta;
  fileiras.forEach((comp, k) => {
    const c = emS(pts, s + comp / 2); s += comp + entre;
    if (k % 2 === 0) lajes.push({ ...c, comp, larg: T.larg, clara: true });
    else { const l = (T.larg - T.junta) / 2; for (const v of [-1, 1]) lajes.push({ ...c, comp, larg: l, v: v * (l + T.junta) / 2, clara: false }); }
  });
  return { lajes, pts, total, entre };
}

export function gerar(T, A) {
  const { lajes, pts, total } = lajotas(T);
  A.prisma('leito', faixa(pts, T.ponta + T.leito_recuo, total - T.ponta - T.leito_recuo, -T.larg / 2 + T.leito_recuo, T.larg / 2 - T.leito_recuo, 10), T.leito_esp, 'grama');
  for (const l of lajes) {
    const v = l.v || 0; const cx = l.x + v * Math.cos(l.ang); const cz = l.z - v * Math.sin(l.ang);
    A.prisma('lajotas', lajeRetangular(cx, cz, l.ang, l.comp, l.larg, T.corte), T.esp, l.clara ? 'pedra-clara' : 'pedra');
  }
}

export default receitaDeCaminho({
  nome: 'jogo-caminho-n2', desc: 'caminho de lajotas retangulares de tamanhos alternados com junta de grama, da porta ao portão de pedestre', TABELA, gerar, materiais: MATERIAIS_CAMINHO,
  objeto: 'caminho de lajotas retangulares arrumadas, de tamanhos alternados, com junta de grama, em curva suave da porta ao portão de pedestre',
  partes: [
    { nome: 'lajotas', forma: 'seis lajotas inteiras de 640 por 1000 mm em pedra-clara, alternando com cinco pares de lajotas de 400 por 470 mm em pedra, todas de 110 mm e cantos cortados', tecnica: 'extrusao' },
    { nome: 'leito', forma: 'leito de grama de 25 mm sob as lajotas, que aparece nas juntas', tecnica: 'extrusao' },
  ],
});
