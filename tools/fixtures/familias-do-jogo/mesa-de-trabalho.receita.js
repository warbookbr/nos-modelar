/* mesa-de-trabalho.receita.js — a jp-mesa-trabalho do jogo, sem a massa, o rolo, a bacia e as latas, pela família `mesa`. */
import { receitaDaMesa } from './mesa-do-jogo.js';

export const { PASSOS, MATERIAIS } = receitaDaMesa({ perfil: 'mesa-de-trabalho' }, { '': 'metal-escuro', tampo: 'madeira-clara', chapa: 'cinza' }, { nomes: { peEsqTras: 'pe0', peDirTras: 'pe1', peEsqFrente: 'pe2', peDirFrente: 'pe3', travessaEsq: 'travaE', travessaDir: 'travaD', prateleira: 'chapa' } });
