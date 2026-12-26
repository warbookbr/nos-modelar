/* porta-e-vao-do-jogo.js — as folhas e os marcos do jogo feitos pela família `porta-e-vao`: cada receita ao lado chama `receitaDaPorta` com o perfil e
   os materiais, com o nome que o jogo usa. A transparência de `vidro` e `vidro-cortina` é do jogo, que a dá pelo nome do material. */
import { chamar, criarRegistroDeFamilias } from '../../../procedural/familias/index.js';
import { PORTA_E_VAO } from '../../../procedural/familias/porta-e-vao/index.js';
import { expandirChamadasDeComposicao } from '../../../procedural/nucleo/composicoes.js';

const familias = criarRegistroDeFamilias({ familias: [PORTA_E_VAO] });
const CORES = {
  'lux-nogueira': '#7A5238', 'lux-preto': '#262A2F', 'lux-dourado': '#C9A35B', 'madeira-clara': '#C99A66', madeira: '#9A6A42', 'madeira-escura': '#6B4630', papel: '#F4EFE0', cortina: '#EFE6D2',
  'metal-escuro': '#4A4440', 'metal-claro': '#D9DAD5', vidro: '#8FB6C4', 'vidro-cortina': '#AFCBD1', 'tecido-verde': '#7C9A6A', 'mod-branco': '#F4F5F3', 'mod-aco': '#CDD5D9', 'mod-verde': '#5FB3A1', cinza: '#8E908C',
};

/** `{ PASSOS, MATERIAIS }` da porta de `parametros`. `materiais` liga o começo do nome da parte ao material; vale o começo mais comprido, e '' é o
    resto. `cores` troca a cor de um material, porque o jogo tem dois cinzas. */
export function receitaDaPorta(parametros, materiais, cores = {}) {
  const { passos } = expandirChamadasDeComposicao(familias.registroComposicoes, [chamar(familias.obter('porta-e-vao'), 'porta', parametros)]);
  const usaDe = (nome) => materiais[Object.keys(materiais).filter((c) => nome.startsWith(c)).sort((a, b) => b.length - a.length)[0]];
  const partes = passos.filter(([op]) => op === 'parte').map(([, a]) => a.nome);
  return {
    PASSOS: [...passos, ...partes.map((nome) => ['material', { sel: { grupo: nome }, usa: usaDe(nome) }])],
    MATERIAIS: Object.fromEntries([...new Set(partes.map(usaDe))].map((m) => [m, { cor: cores[m] ?? CORES[m], aspereza: /^(mod-aco|metal|lux-dourado)/.test(m) ? 0.4 : 0.9, metalicidade: 0 }])),
  };
}
