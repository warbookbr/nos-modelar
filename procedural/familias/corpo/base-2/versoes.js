/* versoes.js — a versão da base 2 e o que cada uma das três formas é: alta (forma detalhada), intermediária e leve. `pesar` é o passo de peso aplicado aos dados; a
 * intermediária e a leve não têm, porque os pesos delas saíram de um ajuste contra a alta nas posturas e estão nos dados. */
import { pesarJuntas } from './pesos/juntas.js';

export const BASE_2 = Object.freeze({ id: 'base-2', versao: '2.0.0' });

/* os tetos são os medidos nesta versão, com folga pequena; `ossosPorPonto` é o limite que a forma usa */
export const VERSOES_DA_BASE_2 = Object.freeze({
  alto: { triangulos: 33000, ossosPorPonto: 4, pesar: pesarJuntas },
  medio: { triangulos: 8000, ossosPorPonto: 4, pesar: null },
  leve: { triangulos: 3500, ossosPorPonto: 2, pesar: null },
});
