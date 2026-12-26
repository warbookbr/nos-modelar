/* rostos.js — o rosto e as cores de cada ficha salva, como `cabeca.js` os consome. O zumbi B e a pessoa 1 são os dos perfis `zumbi` e `neutro`. O zumbi A e a
   pessoa 2 não têm perfil, e a forma deles não foi aprovada. Os dados das escolhas estão em `camadas.js`. */
import { montar } from './ficha.js';
import pessoa1 from './personagens/pessoa-1.json' with { type: 'json' };
import pessoa2 from './personagens/pessoa-2.json' with { type: 'json' };
import zumbiA from './personagens/zumbi-a.json' with { type: 'json' };
import zumbiB from './personagens/zumbi-b.json' with { type: 'json' };

export const ROSTOS = Object.fromEntries([zumbiA, zumbiB, pessoa1, pessoa2].map((f) => { const { perfil, cores } = montar(f); return [f.id, { titulo: f.titulo, cores, rosto: perfil.rosto }]; }));
