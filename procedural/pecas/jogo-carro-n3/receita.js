/* jogo-carro-n3 — hatch moderno branco de duas portas, um pouco mais baixo (1330 mm), para-brisa e vidro traseiro mais inclinados, faróis e lanternas largos e marcantes.
 * Mesma pegada do n1 (perua quadrada: 4050 por 1670 mm, entre-eixos 2360, pneu de 580) e a mesma construção de lataria: chapa contínua por subdivisão de uma gaiola de estações (rascunho-jogo/carro-comum.mjs), vincos na cintura, nas bordas e nas colunas, vidros e para-choques como grupos de faces e arcos de roda recortados. Referencial: y para cima, chão em y = 0, frente em +z. */
import { gerarPassos as gerar, topoDaGaiola } from '../../../rascunho-jogo/carro-comum.mjs';

/* nome, z, w (meia largura na cintura), bw (fundo), yb (fundo), yl (topo do para-choque), yw (cintura), top (teto ou capô), rx (meia largura da borda de cima), crown, gf (fração do vidro), w4 */
const S = (nome, z, w, bw, yb, yl, yw, top, rx, crown = 0, gf = 0.5, w4) => ({ nome, z, w, bw, yb, yl, yw, top, rx, crown, gf, w4 });
export const TABELA = {
  estacoes: [
    S('tCap', -2025, 650, 530, 330, 430, 590, 740, 570, 0, 0.5, 610),
    S('t1', -1960, 770, 650, 300, 450, 800, 930, 710, 0, 0.5, 770),
    S('r', -1380, 805, 690, 290, 450, 920, 1330, 590, 0, 0.06, 805),
    S('b2', -450, 810, 690, 255, 450, 920, 1335, 600, 0, 0.06),
    S('b1', -350, 810, 690, 255, 450, 920, 1335, 600, 0, 0.06),
    S('f', 180, 805, 690, 255, 450, 920, 1320, 500, 0, 0.06),
    S('ws', 1010, 800, 690, 255, 450, 810, 900, 690, 12, 0.5),
    S('h', 1460, 790, 680, 255, 450, 780, 820, 700, 22, 0.5),
    S('hb', 1710, 760, 650, 285, 440, 750, 770, 695, 18, 0.5),
    S('n1', 1990, 690, 600, 330, 490, 665, 705, 650, 8, 0.5),
    S('nCap', 2025, 620, 540, 370, 490, 620, 650, 580, 0, 0.5)
  ],
  janelas: { baseParabrisa: 'ws', tetoFrente: 'f', A: 'f', B1: 'b1', B2: 'b2', C1: 'r', tetoTras: 'r', fundoTraseiro: 't1', pcFrenteDe: 'hb', pcTrasAte: 'r' },
  vinco_nitidez: 0.6,
  cor_corpo: 'eletro-novo', cor_vidro: 'carvao', cor_pc: 'carvao', cor_pneu: 'carvao', cor_cubo: 'cinza-cubo',
  luzes: [
    { nome: 'carcacaFarolE', em: [-500, 600, 2018], larg: 330, alt: 120, prof: 56, cor: 'carvao' },
    { nome: 'carcacaFarolD', em: [500, 600, 2018], larg: 330, alt: 120, prof: 56, cor: 'carvao' },
    { nome: 'farolE', em: [-520, 600, 2026], larg: 260, alt: 55, prof: 50, cor: 'branco-vivo' },
    { nome: 'farolD', em: [520, 600, 2026], larg: 260, alt: 55, prof: 50, cor: 'branco-vivo' },
    { nome: 'lanternaE', em: [-560, 660, -2030], larg: 330, alt: 80, prof: 40, cor: 'vermelho' },
    { nome: 'lanternaD', em: [560, 660, -2030], larg: 330, alt: 80, prof: 40, cor: 'vermelho' },
  ],
  roda_raio: 290, roda_largura: 190, roda_chanfro: 22, roda_lados: 12, roda_x: 712, cubo_raio: 105, cubo_lados: 10, eixo_frente: 1235, eixo_tras: 1125,
  arco_folga: 55, arco_fundo: 260,
};

export function gerarPassos(T) { return gerar(T); }

export const MATERIAIS = {
  'eletro-novo': { tipo: 'liso', cor: '#EEF1F3' }, carvao: { tipo: 'liso', cor: '#2C2B2D' }, 'cinza-cubo': { tipo: 'liso', cor: '#B8BCC2' },
  'branco-vivo': { tipo: 'liso', cor: '#FAFAFA' }, vermelho: { tipo: 'liso', cor: '#BE544F' },
};

const receita = {
  meta: { nome: 'jogo-carro-n3', desc: 'hatch moderno branco, mais baixo, vidros por colunas, faróis e lanternas marcantes' },
  PARAMS: TABELA,
  MATERIAIS,
  get TOPO() { return { origem: 'centro da pegada no chão; y para cima', frenteDaPeca: '+z', ...topoDaGaiola(this.PARAMS) }; },
  get PASSOS() { return gerarPassos(this.PARAMS); },
};
export default receita;
