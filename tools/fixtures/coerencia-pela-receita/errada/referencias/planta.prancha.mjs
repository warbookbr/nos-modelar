/* planta.prancha.mjs — a folha planta da peça de prova errada: recebe as escolhas da TABELA e ignora a cauda, o defeito plantado */
import { folha } from '../../folha.mjs';
export const ESPEC = folha('planta');
/* o defeito plantado: a folha recebe as escolhas e ignora a cauda */
export const especDaFolha = () => folha('planta');
