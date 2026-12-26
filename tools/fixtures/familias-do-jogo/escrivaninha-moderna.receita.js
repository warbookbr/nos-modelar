/* escrivaninha-moderna.receita.js — a jp-escrivaninha-moderna do jogo, sem o computador e os papéis, pela família `mesa`. */
import { receitaDaMesa } from './mesa-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaMesa({ perfil: 'escrivaninha-moderna' }, { '': 'mod-aco', tampo: 'mod-branco', gaveteiro: 'mod-cinza', gaveta: 'mod-branco', sapata: 'mod-grafite' }, { nomes: { peEsqTras: 'pe0', peEsqFrente: 'pe1', gaveta1: 'gaveta0', gaveta2: 'gaveta1', gaveta3: 'gaveta2', puxador1: 'puxador0', puxador2: 'puxador1', puxador3: 'puxador2' } });
