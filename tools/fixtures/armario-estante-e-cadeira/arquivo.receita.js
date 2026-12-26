/* arquivo.receita.js — o jp-arquivo do jogo, pela família `armario`. */
import { receitaDoArmario } from './armario-do-jogo.js';

/* a família numera as gavetas de baixo para cima; o jogo as nomeia pela coluna e pela linha */
const nomear = (nome) => nome.replace(/^(puxadorGaveta|gaveta)(\d+)$/, (_, tipo, n) => { const [c, r] = [n % 2, Math.floor(n / 2)]; return `${tipo === 'gaveta' ? 'gaveta' : 'puxador'}${`${c}${r}`}`; });

export const { PASSOS, MATERIAIS } = receitaDoArmario({ perfil: 'arquivo' }, { '': 'metal-claro', rodape: 'metal-escuro', gaveta: 'cinza', puxador: 'metal-escuro' }, { nomear });
