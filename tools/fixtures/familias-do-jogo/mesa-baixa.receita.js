/* mesa-baixa.receita.js — a jp-mesa-baixa do jogo, pela família `mesa`. */
import { receitaDaMesa } from './mesa-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaMesa({ perfil: 'mesa-baixa' }, { '': 'madeira-escura', tampo: 'madeira-clara', prateleira: 'madeira' }, { nomes: { peEsqTras: 'pernaEsqTras', peEsqFrente: 'pernaEsqFrente', peDirTras: 'pernaDirTras', peDirFrente: 'pernaDirFrente' }, tons: { 'madeira-clara': '#C99A66' } });
