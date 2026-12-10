/* jogo-carro-n1 — perua quadrada de duas portas, versão simples e velha do carro-quadrado (4.050 mm de comprimento, 1.620 de largura, 1.390 de altura, entre-eixos 2.360, pneu de 580):
 * caixa alta, colunas retas, frente chata, traseira quase vertical, rack de teto, bege desbotado, um para-lama de outra cor e o para-choque dianteiro caído.
 * A forma NÃO é escrita aqui: sai das pranchas do carro-quadrado (lateral, superior e frontal) pelo gerador `rascunho-jogo/lataria-pela-prancha.mjs`, que lê delas a silhueta, as seções,
 * os vidros, os arcos, as rodas e o para-choque e ajusta o número de estações ao orçamento de triângulos. O que a receita declara é o que a prancha não diz: cores, luzes, rack, pintura,
 * o para-choque caído e o `eps` que coube no orçamento (a busca está em `gerarLataria`; o valor fica aqui para a receita ser determinística e rápida).
 * A peça só volta para revisão com `node rascunho-jogo/conferir-lateral.mjs procedural/pecas/jogo-carro-n1/receita.js procedural/pecas/carro-quadrado/referencias/lateral.prancha.mjs` passando.
 * Referencial: y para cima, chão em y = 0, frente em +z. */
import { gerarLataria } from '../../../rascunho-jogo/lataria-pela-prancha.mjs';
import { ESPEC as lateral } from '../carro-quadrado/referencias/lateral.prancha.mjs';
import { ESPEC as superior } from '../carro-quadrado/referencias/superior.prancha.mjs';
import { ESPEC as frontal } from '../carro-quadrado/referencias/frontal.prancha.mjs';
import { ESPEC as traseira } from '../carro-quadrado/referencias/traseira.prancha.mjs';

export const MATERIAIS = {
  bege: { tipo: 'liso', cor: '#D3C2A3' }, carvao: { tipo: 'liso', cor: '#2C2B2D' }, terra: { tipo: 'liso', cor: '#76583F' }, 'azul-escuro': { tipo: 'liso', cor: '#2E4C80' },
  amarelo: { tipo: 'liso', cor: '#DDB04E' }, vermelho: { tipo: 'liso', cor: '#BE544F' },
};

export const CONFIG = {
  materiais: MATERIAIS,
  orcamento: { triangulos: 4500 },
  eps: [100],
  refinos: 8,
  refino: 8,
  refinoDist: 70,
  vaoMax: 1200,
  voltas: 4,
  cores: { corpo: 'bege', vidro: 'carvao', forro: 'carvao', pneu: 'carvao', cubo: 'terra', paraChoque: 'carvao' },
  rodaLados: 16,
  arcoErro: 3,
  erroVidro: 1.5,
  vidroLateral: 'placa',
  encolheVidroZ: 0.93,
  sobraVidro: 8,
  gradeVidro: 200,
  amostragemVidro: 100,
  /* o para-choque dianteiro caído: a faixa gira 4 graus em torno do eixo z */
  paraChoques: { dianteiro: { altura: 140, giro: -4 }, traseiro: { altura: 140 } },
  luzes: [
    { nome: 'farolE', lado: 'frente', x: -480, y: 640, larg: 250, alt: 130, prof: 40, cor: 'amarelo' },
    { nome: 'farolD', lado: 'frente', x: 480, y: 640, larg: 250, alt: 130, prof: 40, cor: 'amarelo' },
    { nome: 'lanternaE', lado: 'tras', x: -560, y: 640, larg: 90, alt: 200, prof: 40, cor: 'vermelho' },
    { nome: 'lanternaD', lado: 'tras', x: 560, y: 640, larg: 90, alt: 200, prof: 40, cor: 'vermelho' },
  ],
  rack: { x: 380, y: 1405, raio: 18, z0: -1250, z1: 250, travessas: [-1150, -500, 100], cor: 'carvao' },
  /* o para-lama dianteiro direito trocado, em azul-escuro: as faces da chapa dessa região que olham para +x */
  pinturas: [{ min: [600, 255, 800], max: [900, 960, 2040], cor: 'azul-escuro' }],
};

let gerado;
const lataria = () => (gerado ??= gerarLataria({ lateral, superior, frontal, traseira }, CONFIG));

const receita = {
  meta: { nome: 'jogo-carro-n1', desc: 'perua quadrada velha de duas portas, bege desbotado, para-lama azul trocado e para-choque torto, gerada pelas pranchas do carro-quadrado' },
  PARAMS: { eps: CONFIG.eps[0], orcamentoTriangulos: CONFIG.orcamento.triangulos, ...CONFIG.cores },
  MATERIAIS,
  get TOPO() { return { origem: 'centro da pegada no chão; y para cima', frenteDaPeca: '+z', ...lataria().TOPO }; },
  get PASSOS() { return lataria().PASSOS; },
  get CONFERENCIA() { return lataria().conferencia; },
};
export default receita;
