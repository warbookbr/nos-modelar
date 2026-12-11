/* jogo-casa-jogador-fachada-n2 — a fachada (parte alta das paredes da frente e da direita), nível 2 (limpo (a casa de antes)), rascunho fora dos gates. Parte do gerador de `jogo-casa-jogador-fachada` (pegada, origem e âncoras iguais nos três níveis) e soma as chapas finas do nível
 * (rascunho-jogo/casa-niveis.js). O nível 2 é a peça de antes. */
import base, { gerarPassos } from '../jogo-casa-jogador-fachada/receita.js';
import { extrasFachada, MATERIAIS_EXTRA } from '../../../rascunho-jogo/casa-niveis.js';

export { TABELA } from '../jogo-casa-jogador-fachada/receita.js';
export const MATERIAIS = { ...base.MATERIAIS, ...MATERIAIS_EXTRA };
const receita = { ...base, meta: { nome: 'jogo-casa-jogador-fachada-n2', desc: 'a fachada (parte alta das paredes da frente e da direita), nível 2: limpo (a casa de antes)' }, MATERIAIS };
Object.defineProperty(receita, 'PASSOS', { get() { const b = gerarPassos({ ...base.PARAMS, paineis: 2 }); return [...b, ...extrasFachada(2)]; }, enumerable: true });
export default receita;
