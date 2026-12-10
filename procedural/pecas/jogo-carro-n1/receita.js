/* jogo-carro-n1 — perua quadrada de duas portas, versão simples e velha do carro-quadrado (cerca de 3.800 mm de lataria, 1.670 de largura, 1.390 de altura, entre-eixos 2.360, pneu de 580): caixa alta, colunas retas, frente chata, traseira quase vertical, para-choques pretos e rack de teto simples.
 * As seções (9 estações do carro-quadrado, mais as de apoio das colunas e as das pontas) são as da TABELA de procedural/pecas/carro-quadrado/partes/lataria/receita.js, 7 níveis cada: soleira, baixo, meio, vinco lateral, cintura, quina do teto e eixo, em mm [meia largura x, altura y].
 * A lataria é uma chapa só, por `gaiolaPorEstacoes` com `simetria: 'x'` e subdivisão de nível 1 (rascunho-jogo/carro-comum.mjs), com os vincos do carro-quadrado (lateral 1, cintura 0,28, quina 0,14).
 * Velho: pintura bege desbotada, um para-lama de outra cor (peça separada) e o para-choque dianteiro caído do lado direito. Referencial: y para cima, chão em y = 0, frente em +z. */
import { gerarPassos as gerar, topoDaGaiola } from '../../../rascunho-jogo/carro-comum.mjs';

const E = (nome, z, s, extra = {}) => ({ nome, z, s, ...extra });
export const TABELA = {
  /* de trás para a frente; `popa` e `nariz` levam o deslocamento em z de cada coluna (fundo, soleira, baixo, meio, vinco, cintura, quina, centro) e o fator em x: a face de trás inclinada e a frente chata e abaulada do carro-quadrado */
  estacoes: [
    E('popa', -1855, [[770.4, 330], [789, 430], [799, 625], [799, 836.5], [748, 931], [708, 975], 985], { k: 0.93, w: [9.5, 9.5, 0.8, -16, -36, -42, -42, -42] }),
    E('t1700', -1700, [[789.2, 330], [806, 428], [821, 628], [822, 834.5], [764, 942], [664, 1137], 1150]),
    E('t1620', -1620, [[797.9, 330], [815, 426], [830, 630], [826, 833.5], [772, 944], [634, 1210], 1225]),
    E('t1480', -1480, [[787.8, 257.2], [817.8, 425.7], [832.8, 630.6], [822, 832], [773, 944.3], [618, 1368], 1385]),
    E('t440', -440, [[795, 255], [825, 425], [840, 632], [813, 811], [775, 945], [612, 1382], 1398]),
    E('t345', -345, [[795, 255], [825, 425], [840, 632], [814, 809], [775, 945], [612, 1382], 1398]),
    E('f310', 310, [[795, 255], [825, 425], [840, 630], [816, 794], [775, 945], [612, 1362], 1380]),
    E('f832', 832, [[795, 255], [825, 425], [840, 625], [816, 782], [776, 909], [728, 924], 934]),
    E('f1720', 1720, [[778.3, 300], [803, 425], [818, 613], [812, 750], [767, 798], [702, 807], 812]),
    E('f1820', 1820, [[762.6, 300], [795, 425], [810, 610], [806, 736], [768, 774], [696, 782], 786]),
    E('nariz', 1822, [[762.6, 300], [795, 425], [810, 610], [806, 736], [768, 774], [696, 782], 786], { k: 0.86, w: [37, 37, 85, 105, 105, 85, 55, 55] }),
  ],
  vincos: { lateral: 1, cintura: 0.28, quina: 0.14 },
  /* vidros: caixa (mm) e direções de normal; as colunas A (832 a 310), B (-440 a -345) e C (-1480 a -1620) ficam na cor da carroceria */
  vidros: [
    { min: [-900, 890, -340], max: [900, 1420, 305], dirs: [[1, 0, 0], [-1, 0, 0]], ate: 65 },
    { min: [-900, 890, -1475], max: [900, 1420, -445], dirs: [[1, 0, 0], [-1, 0, 0]], ate: 65 },
    { min: [-900, 800, 200], max: [900, 1500, 900], dirs: [[0, 0.76, 0.65]], ate: 28 },
    { min: [-900, 900, -1900], max: [900, 1420, -1610], dirs: [[0, 0.7, -0.72]], ate: 28 },
  ],
  paraChoques: [
    { min: [-900, 200, 1650], max: [900, 569, 1960] },
    { min: [-900, 200, -1920], max: [900, 599, -1700] },
  ],
  cor_corpo: 'bege', cor_vidro: 'carvao', cor_pc: 'carvao', cor_pneu: 'carvao', cor_cubo: 'terra',
  roda_raio: 290, roda_largura: 205, roda_chanfro: 24, roda_lados: 10, roda_x: 700, cubo_raio: 105, cubo_lados: 10, eixo_frente: 1235, eixo_tras: 1125,
  arco_folga: 40, arco_fundo: 260,
  luzes: [
    { nome: 'farolE', em: [-520, 690, 1925], larg: 250, alt: 130, prof: 40, cor: 'amarelo' },
    { nome: 'farolD', em: [520, 690, 1925], larg: 250, alt: 130, prof: 40, cor: 'amarelo' },
    { nome: 'lanternaE', em: [-700, 700, -1885], larg: 90, alt: 300, prof: 40, cor: 'vermelho' },
    { nome: 'lanternaD', em: [700, 700, -1885], larg: 90, alt: 300, prof: 40, cor: 'vermelho' },
  ],
  rack: { x: 380, y: 1405, raio: 18, z0: -1250, z1: 250, travessas: [-1150, -500, 100], cor: 'carvao' },
  tubos: [{ nome: 'paraChoqueCaido', pontos: [[250, 345, 1940], [600, 320, 1940], [800, 190, 1890]], raio: 42, cor: 'carvao' }],
  paralama: { x: [825, 880], y: [600, 880], z: [830, 1640], cor: 'azul-escuro' },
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
