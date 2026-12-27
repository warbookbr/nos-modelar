/* perfis.js — os corpos da família pelo nome, cada um montado da ficha salva em `personagens/`. */
import { montar } from './ficha.js';
import pessoa1 from './personagens/pessoa-1.json' with { type: 'json' };
import zumbiB from './personagens/zumbi-b.json' with { type: 'json' };

const neutro = montar(pessoa1), zumbi = montar(zumbiB);
/** O rosto de cada corpo, entre os de `rostos.js`. */
export const ROSTO_DO_CORPO = Object.freeze({ neutro: 'pessoa-1', zumbi: 'zumbi-b' });
export const PERFIS = { neutro: neutro.perfil, zumbi: zumbi.perfil };
export const CORES_DO_CORPO = Object.freeze({ neutro: neutro.cores, zumbi: zumbi.cores });
