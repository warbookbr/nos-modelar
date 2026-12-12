/* jogo-caminho-n3 — caminho de pedra do jogador, nível 3 (rascunho fora dos gates): piso contínuo de pedra clara, com friso de pedra no eixo e meio-fio nas duas bordas.
 * Traçado, origem e frente iguais aos do n1 e do n2 (ver rascunho-jogo/caminho-base.js). */
import { TRACADO, amostras, emS, pontoGirado, orientar, faixa, receitaDeCaminho, MATERIAIS_CAMINHO } from '../../../rascunho-jogo/caminho-base.js';

export const TABELA = { ponta: 312, piso_meia: 500, piso_esp: 100, friso_meia: 110, friso_esp: 112, borda_larg: 130, borda_esp: 150, borda_sobra: 10, amostras: 14, junta_passo: 480, junta_larg: 20, junta_esp: 114 };

export function gerar(T, A) {
  const pts = amostras(TRACADO);
  const total = pts[pts.length - 1].s;
  const s0 = T.ponta; const s1 = total - T.ponta;
  A.prisma('piso', faixa(pts, s0, s1, -T.piso_meia, T.piso_meia, T.amostras), T.piso_esp, 'pedra-clara');
  A.prisma('friso', faixa(pts, s0, s1, -T.friso_meia, T.friso_meia, T.amostras), T.friso_esp, 'pedra');
  /* juntas de pedra atravessando o piso de ponta a ponta, de passo regular, 14 mm acima dele */
  const nj = Math.floor((s1 - s0) / T.junta_passo);
  for (let k = 0; k < nj; k += 1) {
    const c = emS(pts, s0 + (k + 0.5) * ((s1 - s0) / nj)); const a = T.junta_larg / 2; const v = T.piso_meia;
    A.prisma('juntas', orientar([[-a, -v], [a, -v], [a, v], [-a, v]].map(([u, w]) => pontoGirado(c.x, c.z, c.ang, u, w))), T.junta_esp, 'pedra');
  }
  for (const lado of [-1, 1]) {
    const a = lado * (T.piso_meia - T.borda_sobra); const b = lado * (T.piso_meia + T.borda_larg);
    A.prisma('bordas', faixa(pts, s0, s1, Math.min(a, b), Math.max(a, b), T.amostras), T.borda_esp, 'pedra');
  }
}

export default receitaDeCaminho({
  nome: 'jogo-caminho-n3', desc: 'caminho de piso contínuo de pedra com friso central e meio-fio, da porta ao portão de pedestre', TABELA, gerar, materiais: MATERIAIS_CAMINHO,
  objeto: 'caminho contínuo de piso de pedra clara com friso central e meio-fio nas duas bordas, em curva suave da porta ao portão de pedestre',
  partes: [
    { nome: 'piso', forma: 'faixa contínua de pedra-clara de 1000 mm de largura e 100 mm de espessura que acompanha o traçado', tecnica: 'extrusao' },
    { nome: 'friso', forma: 'faixa de pedra de 220 mm no eixo, 12 mm acima do piso', tecnica: 'extrusao' },
    { nome: 'juntas', forma: 'quatorze juntas de pedra de 20 mm de largura atravessando o piso, 14 mm acima dele, a cada cerca de 480 mm', tecnica: 'extrusao' },
    { nome: 'bordas', forma: 'dois meios-fios de pedra de 130 mm de largura e 150 mm de altura, um em cada lado do piso', tecnica: 'extrusao' },
  ],
});
