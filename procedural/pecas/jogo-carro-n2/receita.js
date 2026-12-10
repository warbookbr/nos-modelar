/* jogo-carro-n2 — o mesmo carro pequeno, arrumado: hatch de duas volumes em azul-escuro sóbrio, pintura inteira, para-choques retos, pneus bons e cubo cinza. Um pouco mais baixo e comprido que o n1.
 * Carroceria e cabine são uma superfície por subdivisão de uma gaiola de estações; ver rascunho-jogo/carro-comum.mjs. Referencial: y para cima, chão em y = 0, centro em x = 0 e z = 0, frente em +z. */
import { gerarPassos as gerar } from '../../../rascunho-jogo/carro-comum.mjs';

const S = (z, bw, w, rw, yb, yl, yw, yt) => ({ z, bw, w, rw, yb, yl, yw, yt });
export const TABELA = {
  estacoes: [
    S(1830, 450, 500, 440, 340, 430, 690, 760),
    S(1780, 600, 730, 650, 285, 380, 770, 860),
    S(800, 620, 750, 660, 275, 375, 800, 900),
    S(380, 620, 750, 630, 275, 375, 830, 1400),
    S(-1100, 620, 750, 630, 275, 375, 830, 1400),
    S(-1700, 620, 750, 670, 275, 375, 810, 980),
    S(-1790, 600, 710, 600, 300, 390, 780, 900),
    S(-1830, 480, 590, 520, 330, 420, 760, 860),
  ],
  vidro_z: [-1800, 780], vidro_y: 920, teto_angulo: 22,
  cor_corpo: 'azul-escuro', cor_vidro: 'agua', cor_pneu: 'carvao', cor_cubo: 'cinza-cubo', cor_pc: 'carvao',
  roda_raio: 300, roda_largura: 190, roda_chanfro: 22, roda_lados: 12, roda_x: 740, cubo_raio: 115, cubo_lados: 10, eixo_frente: 1110, eixo_tras: 1090,
  pc_raio: 42, pc_frente: [[-630, 350, 1700], [-470, 350, 1840], [470, 350, 1840], [630, 350, 1700]],
  pc_tras: [[-630, 350, -1700], [-470, 350, -1840], [470, 350, -1840], [630, 350, -1700]],
  luzes: [
    { nome: 'farolE', em: [-500, 660, 1810], raio: 75, altura: 60, cor: 'amarelo' },
    { nome: 'farolD', em: [500, 660, 1810], raio: 75, altura: 60, cor: 'amarelo' },
    { nome: 'lanternaE', em: [-520, 660, -1830], raio: 55, altura: 50, cor: 'vermelho' },
    { nome: 'lanternaD', em: [520, 660, -1830], raio: 55, altura: 50, cor: 'vermelho' },
  ],
};

export function gerarPassos(T) { return gerar(T); }

export const MATERIAIS = {
  'azul-escuro': { tipo: 'liso', cor: '#2E4C80' }, agua: { tipo: 'liso', cor: '#5A9DB8' }, carvao: { tipo: 'liso', cor: '#2C2B2D' },
  'cinza-cubo': { tipo: 'liso', cor: '#B8BCC2' }, amarelo: { tipo: 'liso', cor: '#DDB04E' }, vermelho: { tipo: 'liso', cor: '#BE544F' },
};

const receita = {
  meta: { nome: 'jogo-carro-n2', desc: 'carro pequeno arrumado de duas volumes, azul-escuro, para-choques retos e pneus bons' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: { origem: 'centro da pegada no chão; y para cima', frenteDaPeca: '+z' },
  get PASSOS() { return gerarPassos(this.PARAMS); },
};
export default receita;
