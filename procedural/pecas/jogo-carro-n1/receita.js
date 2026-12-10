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
    { min: [-900, 800, 200], max: [900, 1500, 900], dirs: [[0, 0.76, 0.65]], ate: 28 },
    { min: [-900, 900, -1900], max: [900, 1420, -1610], dirs: [[0, 0.7, -0.72]], ate: 28 },
  ],
  /* vidros laterais: placas finas com o contorno azul da prancha lateral do carro-quadrado [z, y], no plano da estufa (da cintura, x 775 em y 945, à quina, x 612 em y 1362) */
  placas: [
    { nome: 'vidroPorta', pele: { x0: 775, y0: 945, x1: 612, y1: 1362 }, fora: 6, espessura: 12, cor: 'carvao', pts: [[610, 955], [235, 1340], [-345, 1348], [-345, 955]] },
    { nome: 'vidroTraseiroLateral', pele: { x0: 775, y0: 945, x1: 612, y1: 1362 }, fora: 6, espessura: 12, cor: 'carvao', pts: [[-430, 955], [-430, 1345], [-1455, 1340], [-1620, 1169], [-1620, 955]] },
  ],
  paraChoques: [
    { min: [-900, 200, 1650], max: [900, 569, 1960] },
    { min: [-900, 200, -1920], max: [900, 599, -1700] },
  ],
  cor_corpo: 'bege', cor_vidro: 'carvao', cor_pc: 'carvao', cor_pneu: 'carvao', cor_cubo: 'terra',
  roda_raio: 290, roda_largura: 205, roda_chanfro: 24, roda_lados: 20, roda_x: 700, cubo_raio: 105, cubo_lados: 8, eixo_frente: 1235, eixo_tras: 1125,
  labio: { raio: 20, fora: 6, cor: 'carvao' },
  arco_raio: 350, arco_lados: 24, arco_fundo: 260,
  luzes: [
    { nome: 'farolE', em: [-520, 690, 1925], larg: 250, alt: 130, prof: 40, cor: 'amarelo' },
    { nome: 'farolD', em: [520, 690, 1925], larg: 250, alt: 130, prof: 40, cor: 'amarelo' },
    { nome: 'lanternaE', em: [-700, 700, -1885], larg: 90, alt: 300, prof: 40, cor: 'vermelho' },
    { nome: 'lanternaD', em: [700, 700, -1885], larg: 90, alt: 300, prof: 40, cor: 'vermelho' },
  ],
  rack: { x: 380, y: 1405, raio: 18, z0: -1250, z1: 250, travessas: [-1150, -500, 100], cor: 'carvao' },
  tubos: [{ nome: 'paraChoqueCaido', pontos: [[-800, 400, 1560], [-740, 400, 1830], [-420, 400, 1925], [420, 400, 1925], [740, 400, 1830], [800, 400, 1560]], raio: 80, cor: 'carvao', arco: 1, giro: { graus: -4, pivo: [0, 400, 0] } }],
  paralama: { zs: [830, 1235, 1640], linhas: [[650, 836], [770, 822], [860, 780]], fora: 14, espessura: 22, cor: 'azul-escuro' },
};

/* lábio de tubo de seção redonda na borda de cada arco: círculo de raio `arco_raio` em torno do eixo da roda, a x da pele naquela altura */
const PELE = [[255, 795], [425, 825], [632, 840], [782, 816], [858, 775]];
const xPele = (y) => { for (let i = 0; i < PELE.length - 1; i += 1) { const [y0, x0] = PELE[i], [y1, x1] = PELE[i + 1]; if (y <= y1) return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0); } return PELE[PELE.length - 1][1]; };
function labiosDosArcos(T) {
  const N = 8, a0 = -0.08, a1 = Math.PI + 0.08;
  const tubos = [];
  for (const sx of [-1, 1]) for (const zc of [T.eixo_frente, -T.eixo_tras]) {
    const pts = Array.from({ length: N + 1 }, (_, k) => { const a = a0 + ((a1 - a0) * k) / N; const y = 290 + T.arco_raio * Math.sin(a); return [sx * (xPele(Math.max(y, 255)) + T.labio.fora), y, zc + T.arco_raio * Math.cos(a)]; });
    tubos.push({ nome: 'labioDoArco', pontos: pts, raio: T.labio.raio, cor: T.labio.cor, arco: 1 });
  }
  return tubos;
}

export function gerarPassos(T) { return gerar({ ...T, tubos: [...T.tubos, ...labiosDosArcos(T)] }); }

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
