/* gavetas-cofre.receita.js — o jp-gavetas-cofre do jogo, pela família `armario`. */
import { receitaDoArmario } from './armario-do-jogo.js';

/* a família numera as gavetas de baixo para cima; o jogo as nomeia pela coluna e pela linha */
const nomear = (nome) => nome.replace(/^(puxadorGaveta|gaveta)(\d+)$/, (_, tipo, n) => { const [c, r] = [n % 4, Math.floor(n / 4)]; return `${tipo === 'gaveta' ? 'gaveta' : 'chave'}${`${c}${r}`}`; });

export const { PASSOS, MATERIAIS } = receitaDoArmario({ perfil: 'gavetas-cofre' }, { '': 'cinza', gaveta: 'metal-claro', chave: 'amarelo' }, { nomear });
