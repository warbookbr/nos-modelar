/* receita.js — a receita pronta de um corpo da família: os passos, o esqueleto e as cores. É a entrada de `executarReceita` e de `exportarGltf`. */
import { expandirChamadasDeComposicao } from '../../nucleo/composicoes.js';
import { chamar, criarRegistroDeFamilias } from '../index.js';
import { ESQUELETO_DO_CORPO } from './corpo.js';
import { CORES_DO_CORPO } from './perfis.js';

/** `{ PASSOS, ESQUELETO, MATERIAIS }` do corpo pedido, com os parâmetros da família (`{ perfil: 'zumbi', transicao: 0.8 }`). */
export function receitaDoCorpo(parametros = {}) {
  const familias = criarRegistroDeFamilias(); const chamada = chamar(familias.obter('corpo'), 'corpo', parametros);
  const { passos } = expandirChamadasDeComposicao(familias.registroComposicoes, [chamada]); const usa = passos.filter(([op]) => op === 'material').map(([, a]) => a.usa);
  return { PASSOS: passos, ESQUELETO: ESQUELETO_DO_CORPO, MATERIAIS: Object.fromEntries(usa.map((z) => [z, { cor: CORES_DO_CORPO[chamada.argumentos.corpo][z], aspereza: 0.9, metalicidade: 0 }])) };
}
