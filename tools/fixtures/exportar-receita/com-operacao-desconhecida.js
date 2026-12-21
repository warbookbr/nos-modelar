/* com-operacao-desconhecida.js — a receita de cada classe com um passo de `cubo`, operação do núcleo que a tabela do exportador ainda
   não classifica: o exportador grita com o nome dela, antes de executar. */
import receita, { PASSOS } from './cada-classe.js';

export default { ...receita, meta: { ...receita.meta, nome: 'exportar-receita-desconhecida' }, PASSOS: [...PASSOS, ['cubo', { origemId: 1, larg: 1, alt: 1, prof: 1 }]] };
