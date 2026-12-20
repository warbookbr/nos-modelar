/* planta.prancha.mjs — a folha planta da peça de prova certa: desenha a cauda que a TABELA escolhe */
import { folha } from '../../folha.mjs';
export const ESPEC = folha('planta');
export const especDaFolha = ({ cauda = 'curta' } = {}) => folha('planta', cauda);
