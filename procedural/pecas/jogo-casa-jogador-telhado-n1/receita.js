/* jogo-casa-jogador-telhado-n1 — o telhado, nível 1 (precário: telhas faltando na fiada e no beiral, telha levantada e desalinhada, calha torta), rascunho fora dos gates. Parte do gerador de `jogo-casa-jogador-telhado` (pegada, origem e âncoras iguais nos três níveis) e soma as chapas finas do nível
 * (rascunho-jogo/casa-niveis.js). O nível 2 é a peça de antes. */
import base from '../jogo-casa-jogador-telhado/receita.js';
import { entalhar } from '../../../rascunho-jogo/chapas.js';
import { extrasTelhado, MATERIAIS_EXTRA } from '../../../rascunho-jogo/casa-niveis.js';

export { TABELA } from '../jogo-casa-jogador-telhado/receita.js';
export const MATERIAIS = { ...base.MATERIAIS, ...MATERIAIS_EXTRA };
const receita = { ...base, meta: { nome: 'jogo-casa-jogador-telhado-n1', desc: 'o telhado, nível 1: precário: telhas faltando na fiada e no beiral, telha levantada e desalinhada, calha torta' }, MATERIAIS };
Object.defineProperty(receita, 'PASSOS', { get() { const b = base.PASSOS; /* duas telhas da borda de +z faltando (uma e duas), na fiada de baixo: muda a silhueta do beiral */ const caixa = (x0, x1) => ({ x: [x0, x1], y: [40, 600], z: [2741, 3100] }); return [...entalhar(b, 2, [caixa(-1050, -750), caixa(1350, 1950)], 2000), ...extrasTelhado(1)]; }, enumerable: true });
export default receita;
