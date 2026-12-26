/* receita.js — a receita pronta de um corpo da família: os passos, o esqueleto e as cores. É a entrada de `executarReceita` e de `exportarGltf`. */
import { expandirChamadasDeComposicao } from '../../nucleo/composicoes.js';
import { chamar, criarRegistroDeFamilias } from '../index.js';
import { ESQUELETO_DO_CORPO } from './corpo.js';

const CORES = {
  neutro: { pele: '#C99A7C', cabelo: '#4A3A30', camisa: '#6F8FA8', calca: '#4B5566', sapato: '#3A3431' },
  zumbi: { pele: '#8E9A7C', orbita: '#3B3A33', cabelo: '#3D382F', camisa: '#7B6A58', calca: '#474A4F', sapato: '#38322D', ferida: '#6E3530' },
};

/** `{ PASSOS, ESQUELETO, MATERIAIS }` do corpo pedido, com os parâmetros da família (`{ perfil: 'zumbi', transicao: 0.8 }`). */
export function receitaDoCorpo(parametros = {}) {
  const familias = criarRegistroDeFamilias(); const chamada = chamar(familias.obter('corpo'), 'corpo', parametros);
  const { passos } = expandirChamadasDeComposicao(familias.registroComposicoes, [chamada]); const usa = passos.filter(([op]) => op === 'material').map(([, a]) => a.usa);
  return { PASSOS: passos, ESQUELETO: ESQUELETO_DO_CORPO, MATERIAIS: Object.fromEntries(usa.map((z) => [z, { cor: CORES[chamada.argumentos.corpo][z], aspereza: 0.9, metalicidade: 0 }])) };
}
