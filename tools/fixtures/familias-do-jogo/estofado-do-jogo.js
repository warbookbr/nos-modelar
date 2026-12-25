/* estofado-do-jogo.js — as peças de estofado do jogo feitas pela família `estofado`: cada receita ao lado chama `receitaDoEstofado` com o perfil e as
   cores, com o nome dos materiais do jogo. Fundo em z = 0, frente em +z, chão em y = 0. */
import { chamar, criarRegistroDeFamilias } from '../../../procedural/familias/index.js';
import { expandirChamadasDeComposicao } from '../../../procedural/nucleo/composicoes.js';

const familias = criarRegistroDeFamilias();
const CORES = {
  'tecido-azul': '#5B7FA6', 'tecido-creme': '#E8DCC0', 'madeira-escura': '#6B4630', 'lux-couro': '#6A4431', 'lux-couro-claro': '#7D5540', 'lux-linho': '#D8CFC2', 'lux-terracota': '#C8785A',
  'lux-dourado': '#C9A35B', 'mod-aco': '#CDD5D9', 'mod-estofado': '#77858F', 'mod-cinza': '#B4BCC2', 'mod-verde': '#5FB3A1', 'mod-azul': '#3F7FB5', 'metal-escuro': '#4A4440', 'metal-claro': '#D9DAD5',
};

/** `{ PASSOS, MATERIAIS }` do estofado de `parametros`. `cores` liga o começo do nome da parte ao material; vale o começo mais comprido, e '' é o resto. */
export function receitaDoEstofado(parametros, cores) {
  const { passos } = expandirChamadasDeComposicao(familias.registroComposicoes, [chamar(familias.obter('estofado'), 'estofado', parametros)]);
  const corDe = (nome) => cores[Object.keys(cores).filter((c) => nome.startsWith(c)).sort((a, b) => b.length - a.length)[0]];
  const partes = passos.filter(([op]) => op === 'parte').map(([, a]) => a.nome);
  return {
    PASSOS: [...passos, ...partes.map((nome) => ['material', { sel: { grupo: nome }, usa: corDe(nome) }])],
    MATERIAIS: Object.fromEntries([...new Set(partes.map(corDe))].map((m) => [m, { cor: CORES[m], aspereza: /^(mod-aco|metal|lux-dourado)/.test(m) ? 0.4 : 0.9, metalicidade: 0 }])),
  };
}
