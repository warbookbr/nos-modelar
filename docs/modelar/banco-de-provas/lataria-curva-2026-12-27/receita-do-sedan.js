/* receita-do-sedan.js — a prova do gerador: o sedã realista feito só com a tabela da família, sem ajuste à mão. `farol` troca o desenho das luzes.
   `npm run descrever -- docs/modelar/banco-de-provas/lataria-curva-2026-12-27/receita-do-sedan.js`. */
import { montagemDoCarro } from '../../../../procedural/familias/carro-lowpoly/index.js';
import { MATERIAIS, gerarPassos } from '../../../../procedural/pecas/carro-lowpoly-base/receita.js';

export const TABELA = { detalhe: 'realista' };
export default {
  meta: { nome: 'sedan-realista', desc: 'sedã de lataria curva, pela família carro-lowpoly' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: {}, ALIASES: [],
  get contatos() { return montagemDoCarro(this.PARAMS).contatos; },
  get ilhas() { return montagemDoCarro(this.PARAMS).ilhas; },
  get formas() { return montagemDoCarro(this.PARAMS).formas; },
  get PASSOS() { return gerarPassos(this.PARAMS); },
};
