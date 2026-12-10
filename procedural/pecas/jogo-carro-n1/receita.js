/* jogo-carro-n1 — perua quadrada de duas portas, versão simples e velha do carro-quadrado (4050 por 1670 por 1390 mm, entre-eixos 2360, pneu de 580): caixa alta, colunas retas, frente chata com faróis retangulares, traseira quase vertical, para-choques pretos e rack de teto simples.
 * Contorno das estações tirado das pranchas de procedural/pecas/carro-quadrado/referencias (lateral, frontal, superior e traseira). Pintura bege desbotada, um para-lama de outra cor (peça separada) e o para-choque dianteiro torto, caído do lado direito.
 * A lataria é uma chapa contínua por subdivisão de uma gaiola de estações (rascunho-jogo/carro-comum.mjs), com vincos na cintura, nas bordas e nas colunas, vidros e para-choques como grupos de faces e arcos de roda recortados. Referencial: y para cima, chão em y = 0, frente em +z. */
import { gerarPassos as gerar, topoDaGaiola } from '../../../rascunho-jogo/carro-comum.mjs';

/* nome, z, w (meia largura na cintura), bw (fundo), yb (fundo), yl (topo do para-choque), yw (cintura), top (teto ou capô), rx (meia largura da borda de cima), crown, gf (fração do vidro), w4 */
const S = (nome, z, w, bw, yb, yl, yw, top, rx, crown = 0, gf = 0.5, w4) => ({ nome, z, w, bw, yb, yl, yw, top, rx, crown, gf, w4 });
export const TABELA = {
  estacoes: [
    S('tCap', -2025, 640, 520, 330, 430, 560, 735, 560, 0, 0.5, 600),
    S('t1', -1960, 735, 640, 315, 450, 800, 955, 690, 0, 0.5, 735),
    S('r', -1510, 805, 690, 300, 450, 940, 1384, 570, 0, 0.05, 805),
    S('b2', -430, 810, 690, 255, 450, 940, 1390, 580, 0, 0.05),
    S('b1', -345, 810, 690, 255, 450, 940, 1390, 580, 0, 0.05),
    S('f', 310, 805, 690, 255, 450, 940, 1378, 480, 0, 0.05),
    S('ws', 845, 800, 690, 255, 450, 820, 935, 680, 15, 0.5),
    S('h', 1420, 790, 680, 255, 450, 800, 855, 700, 20, 0.5),
    S('hb', 1700, 755, 650, 285, 440, 780, 805, 690, 15, 0.5),
    S('n1', 1990, 665, 580, 340, 520, 700, 765, 640, 5, 0.5),
    S('nCap', 2025, 600, 520, 395, 515, 650, 690, 560, 0, 0.5),
  ],
  janelas: { baseParabrisa: 'ws', tetoFrente: 'f', A: 'f', B1: 'b1', B2: 'b2', C1: 'r', tetoTras: 'r', fundoTraseiro: 't1', pcFrenteDe: 'hb', pcTrasAte: 'r' },
  vinco_nitidez: 0.6,
  /* para-choque dianteiro torto: o lado direito cai e sai para a frente */
  ajustes: [
    { estacao: 'n1', coluna: 'c4D', d: [0, -80, 15] }, { estacao: 'n1', coluna: 'c5D', d: [0, -80, 15] },
    { estacao: 'nCap', coluna: 'c4D', d: [0, -90, 20] }, { estacao: 'nCap', coluna: 'c5D', d: [0, -90, 20] },
    { estacao: 'hb', coluna: 'c4D', d: [0, -50, 0] }, { estacao: 'hb', coluna: 'c5D', d: [0, -50, 0] },
  ],
  cor_corpo: 'bege', cor_vidro: 'carvao', cor_pc: 'carvao', cor_pneu: 'carvao', cor_cubo: 'terra',
  roda_raio: 290, roda_largura: 190, roda_chanfro: 22, roda_lados: 12, roda_x: 712, cubo_raio: 105, cubo_lados: 10, eixo_frente: 1235, eixo_tras: 1125,
  arco_folga: 55, arco_fundo: 260,
  luzes: [
    { nome: 'farolE', em: [-520, 640, 2020], larg: 240, alt: 110, prof: 50, cor: 'amarelo' },
    { nome: 'farolD', em: [520, 640, 2020], larg: 240, alt: 110, prof: 50, cor: 'amarelo' },
    { nome: 'lanternaE', em: [-690, 640, -2030], larg: 90, alt: 300, prof: 40, cor: 'vermelho' },
    { nome: 'lanternaD', em: [690, 640, -2030], larg: 90, alt: 300, prof: 40, cor: 'vermelho' },
  ],
  rack: { x: 380, y: 1400, raio: 18, z0: -1250, z1: 250, travessas: [-1150, -500, 100], cor: 'carvao' },
  paralama: { x: [775, 835], y: [600, 900], z: [830, 1640], cor: 'azul-escuro' },
};

export function gerarPassos(T) { return gerar(T); }

export const MATERIAIS = {
  bege: { tipo: 'liso', cor: '#D3C2A3' }, carvao: { tipo: 'liso', cor: '#2C2B2D' }, terra: { tipo: 'liso', cor: '#76583F' }, 'azul-escuro': { tipo: 'liso', cor: '#2E4C80' },
  amarelo: { tipo: 'liso', cor: '#DDB04E' }, vermelho: { tipo: 'liso', cor: '#BE544F' },
};

const receita = {
  meta: { nome: 'jogo-carro-n1', desc: 'perua quadrada velha de duas portas, bege desbotado, para-lama azul trocado e para-choque torto' },
  PARAMS: TABELA,
  MATERIAIS,
  get TOPO() { return { origem: 'centro da pegada no chão; y para cima', frenteDaPeca: '+z', ...topoDaGaiola(this.PARAMS) }; },
  get PASSOS() { return gerarPassos(this.PARAMS); },
};
export default receita;
