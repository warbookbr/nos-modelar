/* jogo-casa-jogador-fachada-n1 — a fachada (parte alta das paredes da frente e da direita), nível 1 (precário: tijolo aparente sem reboco, com fiadas de junta fina), rascunho fora dos gates. Parte do gerador de `jogo-casa-jogador-fachada` (pegada, origem e âncoras iguais nos três níveis) e soma as chapas finas do nível
 * (rascunho-jogo/casa-niveis.js). O nível 2 é a peça de antes. */
import base, { gerarPassos } from '../jogo-casa-jogador-fachada/receita.js';
import { extrasFachada, tijoloAparente, MATERIAIS_EXTRA } from '../../../rascunho-jogo/casa-niveis.js';

export { TABELA } from '../jogo-casa-jogador-fachada/receita.js';
export const MATERIAIS = { ...base.MATERIAIS, ...MATERIAIS_EXTRA };
const receita = { ...base, meta: { nome: 'jogo-casa-jogador-fachada-n1', desc: 'a fachada (parte alta das paredes da frente e da direita), nível 1: precário: tijolo aparente sem reboco, com fiadas de junta fina' }, MATERIAIS };
Object.defineProperty(receita, 'PASSOS', { get() { const b = gerarPassos({ ...base.PARAMS, paineis: 2 }); return [...tijoloAparente(b, { frente: 'telha-escura', direita: 'telha-escura' }), ...extrasFachada(1)]; }, enumerable: true });
export default receita;
