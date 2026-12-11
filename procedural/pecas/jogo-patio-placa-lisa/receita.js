/* jogo-patio-placa-lisa — a placa de grama de 2 por 2 m sem o tufo (rascunho fora dos gates): vai nas bordas das construções, onde o tufo da placa comum passaria do piso da casa, da ala ou da garagem.
 * Mesma laje e mesma mancha da jogo-patio-placa (a mancha fica abaixo dos pisos). Origem no centro da base, no chão; frente +z. */
import base from '../jogo-patio-placa/receita.js';

export { TABELA } from '../jogo-patio-placa/receita.js';
export const MATERIAIS = base.MATERIAIS;
const sem = (p) => !JSON.stringify(p).includes('"lathe"') && !(p[0] === 'parte' && p[1].nome === 'tufo');
const receita = {
  ...base,
  meta: { nome: 'jogo-patio-placa-lisa', desc: 'placa modular de grama de 2 por 2 m, só com a mancha, sem o tufo, para as bordas das construções' },
  PLANO: { ...base.PLANO, objeto: 'placa modular de grama de 2 por 2 m e 50 mm, só com uma mancha de grama-clara', partes: base.PLANO.partes.filter((p) => p.nome !== 'tufo') },
  contatos: base.contatos.filter((c) => !c.par.includes('tufo')),
};
Object.defineProperty(receita, 'PASSOS', { get() { return base.PASSOS.filter(sem); }, enumerable: true });
export default receita;
