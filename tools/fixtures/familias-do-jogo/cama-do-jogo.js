/* cama-do-jogo.js — as camas do jogo feitas pela família `cama`: cada receita ao lado chama `receitaDaCama` com o perfil e as cores, com o
   nome dos materiais do jogo. Cabeceira em z = 0, pés em +z, chão em y = 0; a cama de cela corre em x, com a parede em z = 0. */
import { CAMA } from '../../../procedural/familias/cama/index.js';
import { chamar, criarRegistroDeFamilias } from '../../../procedural/familias/index.js';
import { expandirChamadasDeComposicao } from '../../../procedural/nucleo/composicoes.js';

const familias = criarRegistroDeFamilias({ familias: [CAMA] });
const CORES = {
  branco: '#F2EFE6', madeira: '#9A6A42', 'madeira-escura': '#6B4630', 'tecido-azul': '#5B7FA6', 'tecido-verde': '#7C9A6A', 'tecido-creme': '#E8DCC0', cela: '#7E878C',
  'mod-branco': '#F4F5F3', 'mod-cinza': '#B4BCC2', 'mod-grafite': '#3C434B', 'mod-madeira': '#D9B98C', 'mod-verde': '#5FB3A1', 'mod-azul': '#3F7FB5', 'mod-aco': '#CDD5D9', 'mod-estofado': '#77858F',
};

/** `{ PASSOS, MATERIAIS }` da cama de `parametros`. `cores` liga o começo do nome da parte ao material; vale o começo mais comprido, e '' é o resto. */
export function receitaDaCama(parametros, cores) {
  const { passos } = expandirChamadasDeComposicao(familias.registroComposicoes, [chamar(familias.obter('cama'), 'cama', parametros)]);
  const corDe = (nome) => cores[Object.keys(cores).filter((c) => nome.startsWith(c)).sort((a, b) => b.length - a.length)[0]];
  const partes = passos.filter(([op]) => op === 'parte').map(([, a]) => a.nome);
  return {
    PASSOS: [...passos, ...partes.map((nome) => ['material', { sel: { grupo: nome }, usa: corDe(nome) }])],
    MATERIAIS: Object.fromEntries([...new Set(partes.map(corDe))].map((m) => [m, { cor: CORES[m], aspereza: m === 'mod-aco' ? 0.4 : 0.9, metalicidade: 0 }])),
  };
}
