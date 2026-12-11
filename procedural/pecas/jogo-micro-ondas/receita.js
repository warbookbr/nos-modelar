/* jogo-micro-ondas — micro-ondas para o jogo, uma peça só, igual nos três níveis da casa (rascunho fora dos gates, estilo v2 da casa n3).
 * Corpo branco-gelo de cantos pouco arredondados (20 mm de projeto, 24 mm finais), porta com vidro escuro opaco (carvao), painel de comando à direita com visor e quatro botões, puxador vertical e base recuada.
 * Pegada final de 504 por 348 mm e altura de 300 mm; origem no centro da base, chão (a base) em y = 0, frente em +z. A âncora ancora-micro-ondas da casa o assenta no tampo da bancada da cozinha. */
import { caixa as c, paraReceita } from '../../../rascunho-jogo/vizinha-base.js';
import { ESCALA_MOVEIS, MATERIAIS_MOVEIS, escalarItens } from '../../../rascunho-jogo/moveis-base.js';

const R = 20; /* raio das quinas do corpo, em mm de projeto */
const VERT = [[1, 0, 1], [1, 0, -1], [-1, 0, 1], [-1, 0, -1]];
const TOPO = [[0, 1, 1], [0, 1, -1], [1, 1, 0], [-1, 1, 0]];

/* em mm de projeto (a escala 1,2 as leva ao tamanho final): corpo 420 por 242 por 290, frente do corpo em z = 145 */
export function microondasItens() {
  const o = [];
  o.push(c('base', 'carvao', [-190, 190], [0, 8], [-120, 120], { forma: 'base recuada escura' }));
  o.push(c('corpo', 'eletro-novo', [-210, 210], [8, 250], [-145, 145], { forma: 'caixa do micro-ondas de quinas pouco arredondadas', arr: [...VERT, ...TOPO], r: R }));
  o.push(c('moldura', 'eletro-novo-sombra', [-196, 66], [28, 230], [145, 149], { forma: 'moldura da porta' }));
  o.push(c('vidro', 'carvao', [-178, 48], [46, 212], [149, 153], { forma: 'vidro escuro da porta, opaco' }));
  o.push(c('puxador', 'pedra', [54, 62], [60, 200], [149, 160], { forma: 'puxador vertical da porta' }));
  o.push(c('painel', 'eletro-novo-sombra', [80, 198], [28, 230], [145, 149], { forma: 'painel de comando' }));
  o.push(c('visor', 'carvao', [92, 186], [184, 216], [149, 152], { forma: 'visor escuro' }));
  for (let k = 0; k < 4; k++) o.push(c('botao', 'pedra', [96, 182], [44 + 30 * k, 62 + 30 * k], [149, 155], { forma: 'botão do painel' }));
  return o;
}

const k = ESCALA_MOVEIS;
const mm = (v) => Math.round(v * k);
const receita = paraReceita({
  nome: 'jogo-micro-ondas',
  desc: 'micro-ondas simples de porta com vidro escuro e painel de botões, uma peça só para os três níveis da casa',
  TABELA: { raio: Math.round(R * k * 100) / 100, escala: k },
  itens: escalarItens(microondasItens(), k),
  materiais: MATERIAIS_MOVEIS,
  objeto: `micro-ondas de ${mm(420)} por ${mm(290)} mm de pegada e ${mm(250)} mm de altura`,
  escala: { medida: 'largura', milimetros: mm(420) },
  criterios: ['pegada diferente de 504 por 348 mm', 'vidro da porta transparente', 'cor fora da paleta v2', 'quina viva à vista'],
});
receita.TOPO = { origem: 'centro da base, no chão da peça; y para cima', frenteDaPeca: '+z' };
export default receita;
