/* acoes.js — os cinco movimentos de poses do robô, na ordem do plano; cada um é `{ movimento, objetos, palmas?, medicao? }`. */
import { agachar } from './agachar.js';
import { desligar } from './desligar.js';
import { medir } from './medir.js';
import { pegar } from './pegar.js';
import { virar } from './virar.js';

export const ACOES = Object.freeze({ virar, agachar, pegar, medir, desligar });
export const acoesDoRobo = (ficha) => Object.values(ACOES).map((f) => f(ficha));
