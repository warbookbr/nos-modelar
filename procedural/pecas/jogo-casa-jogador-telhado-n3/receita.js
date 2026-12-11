/* jogo-casa-jogador-telhado-n3 — o telhado, nível 3 (caprichado: pintura nova, frisos e rodapé alto), rascunho fora dos gates. Parte do gerador de `jogo-casa-jogador-telhado` (pegada, origem e âncoras iguais nos três níveis) e soma as chapas finas do nível
 * (rascunho-jogo/casa-niveis.js). O nível 2 é a peça de antes. */
import base from '../jogo-casa-jogador-telhado/receita.js';
import { extrasTelhado, MATERIAIS_EXTRA } from '../../../rascunho-jogo/casa-niveis.js';

export { TABELA } from '../jogo-casa-jogador-telhado/receita.js';
export const MATERIAIS = { ...base.MATERIAIS, ...MATERIAIS_EXTRA };
const receita = { ...base, meta: { nome: 'jogo-casa-jogador-telhado-n3', desc: 'o telhado, nível 3: caprichado: pintura nova, frisos e rodapé alto' }, MATERIAIS };
Object.defineProperty(receita, 'PASSOS', { get() { const b = base.PASSOS; return [...b, ...extrasTelhado(3)]; }, enumerable: true });
export default receita;
