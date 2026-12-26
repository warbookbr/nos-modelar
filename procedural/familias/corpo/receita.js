/* receita.js — a receita pronta de um corpo da família: os passos, o esqueleto e as cores. É a entrada de `executarReceita` e de `exportarGltf`. */
import { expandirChamadasDeComposicao } from '../../nucleo/composicoes.js';
import { chamar, criarRegistroDeFamilias } from '../index.js';
import { ESQUELETO_DO_CORPO } from './corpo.js';
import { CORES_DO_CORPO } from './perfis.js';
/* apresenta o gerador `personagem`, a pintura, a quem declara a imagem de um corpo */
import './pintor.js';

/** O material único do corpo com imagem: as zonas ficam na origem, e a cor de todas sai da mesma imagem. */
export const MATERIAL_DA_IMAGEM = 'corpo';
/**
 * `{ PASSOS, ESQUELETO, MATERIAIS }` do corpo pedido, com os parâmetros da família (`{ perfil: 'zumbi', transicao: 0.8 }`). Com `imagem`, a declaração de uma imagem de cor
 * (`{ gerador: 'xadrez' }`), as faces levam o lugar delas na imagem e o corpo passa a um material só.
 */
export function receitaDoCorpo({ imagem = null, ...resto } = {}) {
  const parametros = imagem ? { ...resto, imagem: 'com' } : resto;
  const familias = criarRegistroDeFamilias(); const chamada = chamar(familias.obter('corpo'), 'corpo', parametros);
  const { passos } = expandirChamadasDeComposicao(familias.registroComposicoes, [chamada]); const usa = passos.filter(([op]) => op === 'material').map(([, a]) => a.usa);
  if (imagem) return { PASSOS: passos.map(([op, a]) => (op === 'material' ? [op, { ...a, usa: MATERIAL_DA_IMAGEM }] : [op, a])), ESQUELETO: ESQUELETO_DO_CORPO, MATERIAIS: { [MATERIAL_DA_IMAGEM]: { imagem, aspereza: 0.9, metalicidade: 0 } } };
  return { PASSOS: passos, ESQUELETO: ESQUELETO_DO_CORPO, MATERIAIS: Object.fromEntries(usa.map((z) => [z, { cor: CORES_DO_CORPO[chamada.argumentos.corpo][z], aspereza: 0.9, metalicidade: 0 }])) };
}
