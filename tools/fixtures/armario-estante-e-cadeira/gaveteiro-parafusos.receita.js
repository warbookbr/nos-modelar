/* gaveteiro-parafusos.receita.js — o jp-gaveteiro-parafusos do jogo, pela família `armario`. */
import { receitaDoArmario } from './armario-do-jogo.js';

/* a família numera as gavetas de baixo para cima; o jogo as nomeia pela linha e pela coluna */
const nomear = (nome) => nome.replace(/^(puxadorGaveta|gaveta)(\d+)$/, (_, tipo, n) => { const [c, r] = [n % 7, Math.floor(n / 7)]; return `${tipo === 'gaveta' ? 'gaveta' : 'puxador'}${`${r}x${c}`}`; });

/* as gavetas alternam dois tons de madeira, como no jogo: a cada cinco, uma escura */
const tom = (nome) => {
  const g = /^gaveta(\d)x(\d)$/.exec(nome);
  if (g) return (g[2] * 3 + Number(g[1])) % 5 ? 'madeira-clara' : 'madeira';
  if (nome.startsWith('puxador')) return 'metal-claro';
  return nome === 'tampo' ? 'madeira' : 'madeira-escura';
};

export const { PASSOS, MATERIAIS } = receitaDoArmario({ perfil: 'gaveteiro-parafusos' }, tom, { nomear, tons: { 'madeira-clara': '#C9A06C' } });
