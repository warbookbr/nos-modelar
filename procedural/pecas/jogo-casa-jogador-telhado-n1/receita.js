/* jogo-casa-jogador-telhado-n1 — o telhado, nível 1 (precário: reboco descascado com tijolo à mostra, umidade perto do chão e rachaduras), rascunho fora dos gates. Parte do gerador de `jogo-casa-jogador-telhado` (pegada, origem e âncoras iguais nos três níveis) e soma as chapas finas do nível
 * (rascunho-jogo/casa-niveis.js). O nível 2 é a peça de antes. */
import base from '../jogo-casa-jogador-telhado/receita.js';
import { extrasTelhado, MATERIAIS_EXTRA } from '../../../rascunho-jogo/casa-niveis.js';

export { TABELA } from '../jogo-casa-jogador-telhado/receita.js';
export const MATERIAIS = { ...base.MATERIAIS, ...MATERIAIS_EXTRA };
const receita = { ...base, meta: { nome: 'jogo-casa-jogador-telhado-n1', desc: 'o telhado, nível 1: precário: reboco descascado com tijolo à mostra, umidade perto do chão e rachaduras' }, MATERIAIS };
Object.defineProperty(receita, 'PASSOS', { get() { const b = base.PASSOS; return [...b, ...extrasTelhado(1)]; }, enumerable: true });
export default receita;
