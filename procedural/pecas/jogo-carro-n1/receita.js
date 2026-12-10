/* jogo-carro-n1 — carro pequeno velho (hatch de dois volumes, sem marca): quadrado e alto, pintura bege desbotada, um para-lama de outra cor, para-choque dianteiro torto e pneus gastos com cubo enferrujado.
 * Carroceria e cabine são uma superfície por subdivisão de uma gaiola de estações; ver rascunho-jogo/carro-comum.mjs. Referencial: y para cima, chão em y = 0, centro em x = 0 e z = 0, frente em +z. */
import { gerarPassos as gerar, m } from '../../../rascunho-jogo/carro-comum.mjs';

const S = (z, bw, w, rw, yb, yl, yw, yt) => ({ z, bw, w, rw, yb, yl, yw, yt });
export const TABELA = {
  estacoes: [
    S(1750, 460, 500, 440, 340, 440, 700, 780),
    S(1690, 600, 720, 650, 290, 390, 800, 890),
    S(700, 620, 740, 660, 280, 380, 830, 930),
    S(520, 620, 740, 620, 280, 380, 870, 1470),
    S(-1600, 620, 740, 640, 280, 380, 870, 1470),
    S(-1710, 620, 740, 690, 280, 380, 850, 1000),
    S(-1750, 500, 600, 520, 330, 420, 800, 900),
  ],
  vidro_z: [-1720, 720], vidro_y: 960, teto_angulo: 22,
  cor_corpo: 'bege', cor_vidro: 'agua', cor_paralama: 'azul-escuro', cor_pneu: 'carvao', cor_cubo: 'terra', cor_pc: 'pedra',
  paralama: { min: [500, 380, 700], max: [900, 800, 1700] },
  roda_raio: 300, roda_largura: 190, roda_chanfro: 22, roda_lados: 12, roda_x: 735, cubo_raio: 110, cubo_lados: 10, eixo_frente: 1080, eixo_tras: 1040,
  pc_raio: 42, pc_frente: [[-640, 360, 1560], [-480, 360, 1735], [450, 330, 1735], [640, 250, 1600]],
  pc_tras: [[-640, 360, -1560], [-480, 360, -1735], [480, 360, -1735], [640, 360, -1560]],
  luzes: [
    { nome: 'farolE', em: [-500, 640, 1715], raio: 80, altura: 60, cor: 'amarelo' },
    { nome: 'farolD', em: [500, 640, 1715], raio: 80, altura: 60, cor: 'amarelo' },
    { nome: 'lanternaE', em: [-540, 640, -1740], raio: 55, altura: 50, cor: 'vermelho' },
    { nome: 'lanternaD', em: [540, 640, -1740], raio: 55, altura: 50, cor: 'vermelho' },
  ],
};

export function gerarPassos(T) { return gerar(T); }

export const MATERIAIS = {
  bege: { tipo: 'liso', cor: '#D3C2A3' }, agua: { tipo: 'liso', cor: '#5A9DB8' }, 'azul-escuro': { tipo: 'liso', cor: '#2E4C80' }, carvao: { tipo: 'liso', cor: '#2C2B2D' },
  terra: { tipo: 'liso', cor: '#76583F' }, pedra: { tipo: 'liso', cor: '#9A948A' }, amarelo: { tipo: 'liso', cor: '#DDB04E' }, vermelho: { tipo: 'liso', cor: '#BE544F' },
};

const receita = {
  meta: { nome: 'jogo-carro-n1', desc: 'carro pequeno velho de duas volumes, bege desbotado, para-lama azul trocado, para-choque torto' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: { origem: 'centro da pegada no chão; y para cima', frenteDaPeca: '+z' },
  get PASSOS() { return gerarPassos(this.PARAMS); },
};
export default receita;
