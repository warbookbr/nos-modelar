/* jogo-arvore-n2 — árvore de nível 2: a árvore do jogo (jogo-arvore), sem alteração, com o nome do nível. Mesma origem e frente dos níveis 1 e 3. */
import base, { TABELA, gerarPassos, MATERIAIS } from '../jogo-arvore/receita.js';

export { TABELA, gerarPassos, MATERIAIS };
const receita = { ...base, meta: { nome: 'jogo-arvore-n2', desc: 'árvore de copa arredondada em três volumes de folha, a árvore do nível 2' }, TOPO: { ...base.TOPO, 'ancora-tronco': [0, 0, 0, 0] } };
Object.defineProperty(receita, 'PASSOS', { get() { return gerarPassos(this.PARAMS); }, enumerable: true });
export default receita;
