/* cobertor-do-leito.receita.js — a prova da família `tecido` numa receita: o cobertor aprovado e a dobra do lençol sobre o leito de encosto
   erguido, sem o leito. É o que o banco de provas exporta em `.glb` e mede contra o colchão. Tudo em milímetro; fundo em z = 0. */
import { chamar, criarRegistroDeFamilias } from '../../../procedural/familias/index.js';
import { expandirChamadasDeComposicao } from '../../../procedural/nucleo/composicoes.js';

const familias = criarRegistroDeFamilias();
export const TABELA = { cobertor: { perfil: 'cobertor-do-leito' }, lencol: { perfil: 'lencol-na-dobra' } };
export const MATERIAIS = { 'mod-verde': { cor: '#5FB3A1', aspereza: 0.9, metalicidade: 0 }, 'mod-branco': { cor: '#F4F5F3', aspereza: 0.9, metalicidade: 0 } };

export function derivar(T = TABELA) {
  return Object.entries(T).map(([nome, parametros]) => chamar(familias.obter('tecido'), nome, parametros));
}
export function gerarPassos(T = TABELA) {
  return derivar(T).flatMap((chamada) => {
    const { passos } = expandirChamadasDeComposicao(familias.registroComposicoes, [chamada]);
    return [...passos.map(([op, a]) => (op === 'parte' ? [op, { ...a, nome: chamada.id }] : a.sel?.grupo === 'pano' ? [op, { ...a, sel: { grupo: chamada.id } }] : [op, a])),
      ['material', { sel: { grupo: chamada.id }, usa: chamada.id === 'cobertor' ? 'mod-verde' : 'mod-branco' }]];
  });
}
export const PASSOS = gerarPassos();
