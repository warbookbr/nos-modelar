/* jogo-casa-jogador-n1 — a casa do jogador, nível 1 (precário: tijolo aparente sem reboco, mureta escura de umidade e rachaduras por dentro), rascunho fora dos gates. Parte do gerador de `jogo-casa-jogador` (pegada, origem e âncoras iguais nos três níveis) e soma as chapas finas do nível
 * (rascunho-jogo/casa-niveis.js). O nível 2 é a peça de antes. */
import base from '../jogo-casa-jogador/receita.js';
import { extrasCasa, tijoloAparente, MATERIAIS_EXTRA } from '../../../rascunho-jogo/casa-niveis.js';

export { TABELA } from '../jogo-casa-jogador/receita.js';
export const MATERIAIS = { ...base.MATERIAIS, ...MATERIAIS_EXTRA };
const receita = { ...base, meta: { nome: 'jogo-casa-jogador-n1', desc: 'a casa do jogador, nível 1: precário: tijolo aparente sem reboco, mureta escura de umidade e rachaduras por dentro' }, MATERIAIS };
Object.defineProperty(receita, 'PASSOS', { get() { const b = base.PASSOS; return [...tijoloAparente(b, { fundo: 'telha-escura', esq: 'telha-escura', muretaDireitaA: 'terra', muretaDireitaB: 'terra', muretaFrenteA: 'terra', muretaFrenteB: 'terra' }), ...extrasCasa(1)]; }, enumerable: true });
export default receita;
