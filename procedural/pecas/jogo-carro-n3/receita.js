/* jogo-carro-n3 — o carro novo, ainda popular: hatch branco mais baixo e alongado (3800 por 1700 por 1320 mm), pára-brisa e vidro de trás bem inclinados, rodas maiores com cubo cinza e para-choques da cor do carro.
 * Carroceria e cabine são uma superfície por subdivisão de uma gaiola de estações; ver rascunho-jogo/carro-comum.mjs. Referencial: y para cima, chão em y = 0, centro em x = 0 e z = 0, frente em +z. */
import { gerarPassos as gerar } from '../../../rascunho-jogo/carro-comum.mjs';

const S = (z, bw, w, rw, yb, yl, yw, yt) => ({ z, bw, w, rw, yb, yl, yw, yt });
export const TABELA = {
  estacoes: [
    S(1840, 450, 520, 450, 330, 420, 660, 710),
    S(1790, 640, 780, 700, 280, 370, 730, 800),
    S(1000, 650, 800, 700, 270, 370, 760, 840),
    S(100, 650, 800, 650, 270, 370, 780, 1310),
    S(-800, 650, 800, 650, 270, 370, 780, 1310),
    S(-1700, 650, 800, 710, 270, 370, 770, 940),
    S(-1800, 620, 740, 650, 300, 390, 740, 860),
    S(-1840, 480, 600, 520, 330, 420, 720, 820),
  ],
  vidro_z: [-1830, 1000], vidro_y: 840, teto_angulo: 9,
  cor_corpo: 'eletro-novo', cor_vidro: 'azul-escuro', cor_pneu: 'carvao', cor_cubo: 'cinza-cubo', cor_pc: 'eletro-novo-sombra',
  roda_raio: 315, roda_largura: 190, roda_chanfro: 24, roda_lados: 12, roda_x: 750, cubo_raio: 125, cubo_lados: 10, eixo_frente: 1150, eixo_tras: 1120,
  pc_raio: 45, pc_frente: [[-660, 340, 1720], [-500, 340, 1830], [500, 340, 1830], [660, 340, 1720]],
  pc_tras: [[-660, 340, -1720], [-500, 340, -1830], [500, 340, -1830], [660, 340, -1720]],
  luzes: [
    { nome: 'farolE', em: [-560, 620, 1820], raio: 65, altura: 60, cor: 'amarelo' },
    { nome: 'farolD', em: [560, 620, 1820], raio: 65, altura: 60, cor: 'amarelo' },
    { nome: 'lanternaE', em: [-580, 640, -1830], raio: 50, altura: 50, cor: 'vermelho' },
    { nome: 'lanternaD', em: [580, 640, -1830], raio: 50, altura: 50, cor: 'vermelho' },
  ],
};

export function gerarPassos(T) { return gerar(T); }

export const MATERIAIS = {
  'eletro-novo': { tipo: 'liso', cor: '#EEF1F3' }, 'azul-escuro': { tipo: 'liso', cor: '#2E4C80' }, carvao: { tipo: 'liso', cor: '#2C2B2D' }, 'cinza-cubo': { tipo: 'liso', cor: '#B8BCC2' },
  'eletro-novo-sombra': { tipo: 'liso', cor: '#BEC7CF' }, amarelo: { tipo: 'liso', cor: '#DDB04E' }, vermelho: { tipo: 'liso', cor: '#BE544F' },
};

const receita = {
  meta: { nome: 'jogo-carro-n3', desc: 'carro pequeno novo de duas volumes, branco, baixo e alongado, rodas maiores' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: { origem: 'centro da pegada no chão; y para cima', frenteDaPeca: '+z' },
  get PASSOS() { return gerarPassos(this.PARAMS); },
};
export default receita;
