/* mocho-com-rodizios.receita.js — variante que o jogo não tem, só com parâmetros. */
import { receitaDaCadeira } from './cadeira-giratoria-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaCadeira({ perfil: 'mocho-com-rodizios' }, { '': 'mod-grafite', pistao: 'mod-aco', alavanca: 'mod-aco', assento: 'tecido-vermelho', anel: 'mod-aco', raio: 'mod-aco' });
