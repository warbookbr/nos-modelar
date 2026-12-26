/* balcao-do-jogo.js — os balcões do jogo feitos pela família `balcao`: cada receita ao lado chama `receitaDoBalcao` com o perfil e as cores, com o nome dos
   materiais do jogo. O vidro é o material `vidro` do jogo, que lá é declarado liso e opaco. Lado de quem atende em z = 0, frente em +z, chão em y = 0. */
import { BALCAO } from '../../../procedural/familias/balcao/index.js';
import { chamar, criarRegistroDeFamilias } from '../../../procedural/familias/index.js';
import { expandirChamadasDeComposicao } from '../../../procedural/nucleo/composicoes.js';

const familias = criarRegistroDeFamilias({ familias: [BALCAO] });
const CORES = {
  madeira: '#9A6A42', 'madeira-escura': '#6B4630', 'madeira-clara': '#C9A06C', branco: '#F2EFE6', vidro: '#8FB6C4', 'rosa-claro': '#F8DDE1', 'rotulo-rosa': '#E8A9AE',
  'metal-escuro': '#4A4440', 'metal-claro': '#D9DAD5', 'mod-branco': '#F4F5F3', 'mod-cinza': '#B4BCC2', 'mod-grafite': '#3C434B', 'mod-madeira': '#D9B98C', 'tela-branco': '#F4FAFF',
};

/** `{ PASSOS, MATERIAIS }` do balcão de `parametros`. `cores` liga o começo do nome da parte ao material; vale o começo mais comprido, e '' é o resto. */
export function receitaDoBalcao(parametros, cores) {
  const { passos } = expandirChamadasDeComposicao(familias.registroComposicoes, [chamar(BALCAO, 'balcao', parametros)]);
  const corDe = (nome) => cores[Object.keys(cores).filter((c) => nome.startsWith(c)).sort((a, b) => b.length - a.length)[0]];
  const partes = passos.filter(([op]) => op === 'parte').map(([, a]) => a.nome);
  return {
    PASSOS: [...passos, ...partes.map((nome) => ['material', { sel: { grupo: nome }, usa: corDe(nome) }])],
    MATERIAIS: Object.fromEntries([...new Set(partes.map(corDe))].map((m) => [m, { cor: CORES[m], aspereza: /^metal/.test(m) ? 0.4 : 0.9, metalicidade: 0 }])),
  };
}
