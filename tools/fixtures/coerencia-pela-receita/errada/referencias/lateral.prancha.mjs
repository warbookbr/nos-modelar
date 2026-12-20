/* lateral.prancha.mjs — a folha lateral da peça de prova errada: desenha a cauda que a TABELA escolhe */
import { folha } from '../../folha.mjs';
export const ESPEC = folha('lateral');
export const especDaFolha = ({ cauda = 'curta' } = {}) => folha('lateral', cauda);
