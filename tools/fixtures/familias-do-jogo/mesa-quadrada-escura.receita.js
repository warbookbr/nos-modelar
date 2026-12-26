/* mesa-quadrada-escura.receita.js — a mesa-quadrada-escura do jogo, pela família `mesa`. */
import { receitaDaMesa } from './mesa-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaMesa({ perfil: 'mesa-quadrada-escura' }, { '': 'madeiraEscura', tampo: 'madeira' }, { nomes: { peEsqTras: 'peTrasEsq', peEsqFrente: 'peFrenteEsq', peDirTras: 'peTrasDir', peDirFrente: 'peFrenteDir' }, tons: { madeiraEscura: '#4C443E', madeira: '#58524E' } });
