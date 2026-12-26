/* cadeira-escritorio.receita.js — a jp-cadeira-escritorio do jogo, pela família `cadeira-giratoria`. */
import { receitaDaCadeira } from './cadeira-giratoria-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaCadeira({ perfil: 'cadeira-escritorio' }, { '': 'metal-escuro', assento: 'tecido-azul', encosto: 'tecido-azul', roda: 'preto' });
