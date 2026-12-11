/* jogo-casa-jogador-n3 — a casa do jogador, nível 3 (caprichado: pintura nova, frisos e rodapé alto), rascunho fora dos gates. Parte do gerador de `jogo-casa-jogador` (pegada, origem e âncoras iguais nos três níveis) e soma as chapas finas do nível
 * (rascunho-jogo/casa-niveis.js). O nível 2 é a peça de antes. */
import base from '../jogo-casa-jogador/receita.js';
import { extrasCasa, MATERIAIS_EXTRA, pintura } from '../../../rascunho-jogo/casa-niveis.js';

export { TABELA } from '../jogo-casa-jogador/receita.js';
export const MATERIAIS = { ...base.MATERIAIS, ...MATERIAIS_EXTRA };
const receita = { ...base, meta: { nome: 'jogo-casa-jogador-n3', desc: 'a casa do jogador, nível 3: caprichado: pintura nova, frisos e rodapé alto' }, MATERIAIS };
Object.defineProperty(receita, 'PASSOS', { get() { const b = base.PASSOS; return [...pintura(b, "creme", "branco-quente"), ...extrasCasa(3)]; }, enumerable: true });
export default receita;
