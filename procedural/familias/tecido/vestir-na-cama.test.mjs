/* O pano sobre a cama, as duas quedas mais demoradas, conferido por fora.
 * ---
 * defeito: pano que entra no móvel ou cruza com ele mesmo sem recusa, malha aberta, resultado que muda ao repetir, teto de triângulos
 *   ultrapassado, ou ajuste feito sem ser dito
 * escopo: [procedural/familias/tecido/queda.js, procedural/familias/tecido/vestir.js]
 * camada: rapido
 * teto: 12
 * origem: fatia 2 do plano de tecido, 2026-12-24
 * prova: procedural/familias/tecido/vestir-na-cama.test.mjs
 * --- */
import { conferirForma } from './conferir-forma.mjs';

conferirForma('lencol-na-dobra');
conferirForma('cobertor-do-leito', '45629cd903c013ea88f8ef72a65e9d8216ccada33d7bf8730b57a37e8506a739');
