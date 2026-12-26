/* guarda-roupa-pequeno.receita.js — o jp-guarda-roupa-pequeno do jogo, pela família `armario`. */
import { receitaDoArmario } from './armario-do-jogo.js';

/* o jogo conta as 2 folhas a partir de 1 */
const nomear = (nome) => nome.replace(/^(porta|painelBaixo|painelAlto|puxadorPorta)(\d)$/, (_, tipo, n) => `${{ porta: 'folha', puxadorPorta: 'puxador' }[tipo] ?? tipo}${Number(n) + 1}`)
  .replace('lateral', 'lado').replace('tampo', 'topo');

export const { PASSOS, MATERIAIS } = receitaDoArmario({ perfil: 'guarda-roupa-pequeno' }, { '': 'madeira-escura', folha: 'madeira', painel: 'madeira-clara', puxador: 'metal-escuro' }, { nomear });
