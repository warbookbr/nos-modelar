/* jogo-carro-n2 — hatch popular arrumado de duas portas, azul-escuro sóbrio, pintura inteira, para-choques pretos retos e pneus bons.
 * Mesma pegada do n1 (perua quadrada: 4050 por 1670 mm, entre-eixos 2360, pneu de 580) e a mesma construção de lataria: chapa contínua por subdivisão de uma gaiola de estações (rascunho-jogo/carro-comum.mjs), vincos na cintura, nas bordas e nas colunas, vidros e para-choques como grupos de faces e arcos de roda recortados. Referencial: y para cima, chão em y = 0, frente em +z. */
import { gerarPassos as gerar, topoDaGaiola } from '../../../rascunho-jogo/carro-comum.mjs';

/* nome, z, w (meia largura na cintura), bw (fundo), yb (fundo), yl (topo do para-choque), yw (cintura), top (teto ou capô), rx (meia largura da borda de cima), crown, gf (fração do vidro), w4 */
const S = (nome, z, w, bw, yb, yl, yw, top, rx, crown = 0, gf = 0.5, w4) => ({ nome, z, w, bw, yb, yl, yw, top, rx, crown, gf, w4 });
export const TABELA = {
  estacoes: [
    S('tCap', -2025, 640, 520, 330, 430, 600, 760, 560, 0, 0.5, 600),
    S('t1', -1960, 760, 650, 300, 450, 820, 940, 700, 0, 0.5, 760),
    S('r', -1420, 805, 690, 290, 450, 930, 1360, 600, 0, 0.06, 805),
    S('b2', -430, 810, 690, 255, 450, 930, 1370, 610, 0, 0.06),
    S('b1', -330, 810, 690, 255, 450, 930, 1370, 610, 0, 0.06),
    S('f', 260, 805, 690, 255, 450, 930, 1350, 500, 0, 0.06),
    S('ws', 880, 800, 690, 255, 450, 820, 920, 690, 15, 0.5),
    S('h', 1420, 790, 680, 255, 450, 790, 840, 700, 25, 0.5),
    S('hb', 1700, 760, 650, 285, 440, 760, 790, 695, 20, 0.5),
    S('n1', 1985, 690, 600, 335, 500, 690, 740, 650, 10, 0.5),
    S('nCap', 2025, 620, 540, 380, 500, 640, 680, 580, 0, 0.5)
  ],
  janelas: { baseParabrisa: 'ws', tetoFrente: 'f', A: 'f', B1: 'b1', B2: 'b2', C1: 'r', tetoTras: 'r', fundoTraseiro: 't1', pcFrenteDe: 'hb', pcTrasAte: 'r' },
  vinco_nitidez: 0.6,
  cor_corpo: 'azul-escuro', cor_vidro: 'carvao', cor_pc: 'carvao', cor_pneu: 'carvao', cor_cubo: 'cinza-cubo',
  luzes: [
    { nome: 'farolE', em: [-520, 620, 2020], larg: 220, alt: 100, prof: 50, cor: 'amarelo' },
    { nome: 'farolD', em: [520, 620, 2020], larg: 220, alt: 100, prof: 50, cor: 'amarelo' },
    { nome: 'lanternaE', em: [-690, 650, -2030], larg: 80, alt: 260, prof: 40, cor: 'vermelho' },
    { nome: 'lanternaD', em: [690, 650, -2030], larg: 80, alt: 260, prof: 40, cor: 'vermelho' },
  ],
  roda_raio: 290, roda_largura: 190, roda_chanfro: 22, roda_lados: 12, roda_x: 712, cubo_raio: 105, cubo_lados: 10, eixo_frente: 1235, eixo_tras: 1125,
  arco_folga: 55, arco_fundo: 260,
};

export function gerarPassos(T) { return gerar(T); }

export const MATERIAIS = {
  'azul-escuro': { tipo: 'liso', cor: '#2E4C80' }, carvao: { tipo: 'liso', cor: '#2C2B2D' }, 'cinza-cubo': { tipo: 'liso', cor: '#B8BCC2' },
  amarelo: { tipo: 'liso', cor: '#DDB04E' }, vermelho: { tipo: 'liso', cor: '#BE544F' },
};

const receita = {
  meta: { nome: 'jogo-carro-n2', desc: 'hatch popular arrumado, azul-escuro, lataria contínua com vincos, vidros por colunas e arcos de roda' },
  PARAMS: TABELA,
  MATERIAIS,
  get TOPO() { return { origem: 'centro da pegada no chão; y para cima', frenteDaPeca: '+z', ...topoDaGaiola(this.PARAMS) }; },
  get PASSOS() { return gerarPassos(this.PARAMS); },
};
export default receita;
