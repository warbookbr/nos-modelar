/* cadeira-do-jogo.js — as cadeiras de madeira do jogo, e as variantes, feitas pela família `cadeira`: cada receita ao lado chama `receitaDaCadeira`
   com o perfil e as cores, com o nome dos materiais do jogo. As partes têm os nomes da família. Frente em +z, chão em y = 0. */
import { chamar, criarRegistroDeFamilias } from '../../../procedural/familias/index.js';
import { expandirChamadasDeComposicao } from '../../../procedural/nucleo/composicoes.js';
import { CADEIRA } from '../../../procedural/familias/cadeira/index.js';

const familias = criarRegistroDeFamilias({ familias: [CADEIRA] });
const CORES = { madeira: '#9A6A42', 'madeira-clara': '#C9A06C', 'madeira-escura': '#6B4630', 'tecido-azul': '#5B7FA6', 'tecido-verde': '#7C9A6A', 'tecido-creme': '#E8DCC0' };

/** `{ PASSOS, MATERIAIS }` da cadeira de `parametros`. `cores` liga o começo do nome da parte ao material; vale o começo mais comprido, e '' é o resto. */
export function receitaDaCadeira(parametros, cores) {
  const { passos } = expandirChamadasDeComposicao(familias.registroComposicoes, [chamar(familias.obter('cadeira'), 'corpo', parametros)]);
  const corDe = (nome) => cores[Object.keys(cores).filter((c) => nome.startsWith(c)).sort((a, b) => b.length - a.length)[0]];
  const partes = passos.filter(([op]) => op === 'parte').map(([, a]) => a.nome);
  return {
    PASSOS: [...passos, ...partes.map((nome) => ['material', { sel: { grupo: nome }, usa: corDe(nome) }])],
    MATERIAIS: Object.fromEntries([...new Set(partes.map(corDe))].map((m) => [m, { cor: CORES[m], aspereza: 0.9, metalicidade: 0 }])),
  };
}
