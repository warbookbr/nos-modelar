/* jogo-terreno-baldio-b — variante b da placa de terra do terreno baldio (rascunho fora dos gates): mesma pegada, material e peças da variante a, com as pedrinhas e o tufo em outros lugares. */
import { receitaDeBaldio } from '../jogo-terreno-baldio-a/receita.js';

export const TABELA = {
  lado: 2000, esp: 40,
  pedras: [[560, -420, 80, 55], [-540, -640, 100, 65]],
  pedra_lados: 5,
  tufo: [-460, 480], tufo_raio: 120, tufo_altura: 100, tufo_lados: 5,
};

export default receitaDeBaldio('jogo-terreno-baldio-b', 'placa lisa de terra de 2 por 2 m, variante b, para o terreno baldio ao lado do lote', TABELA);
