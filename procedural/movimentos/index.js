/* index.js — a biblioteca de movimentos em palitos: cada grupo é um movimento que a pessoa julga, com as variantes dele.
 *
 * `velocidadeAlvo` é a da ficha do jogo. `titulo` e `diz` vão à página, e por isso são frases de quem não anima. */
import { HUMANOIDE, QUATRO_APOIOS, VOLUMES } from './esqueletos.js';
import { ARRASTADO, CORRER, PERSEGUIR, QUATRO, TROTE } from './marchas.js';
import { GOLPE, PARADO, QUEDA } from './poses.js';

export { VOLUMES };
export { EXCECOES } from './excecoes.js';
export const ESQUELETOS = [HUMANOIDE, QUATRO_APOIOS];
const variantes = (l, ...diz) => l.map((movimento, i) => ({ letra: 'ABC'[i], diz: diz[i], movimento }));

export const GRUPOS = [
  { id: 'parado', titulo: 'Parado', esqueleto: HUMANOIDE.id, velocidadeAlvo: null, variantes: variantes([PARADO], 'Balança devagar, com a cabeça caída') },
  {
    id: 'arrastado', titulo: 'Andar arrastado', esqueleto: HUMANOIDE.id, velocidadeAlvo: 1,
    variantes: variantes(ARRASTADO, 'Puxa a perna direita pelo chão', 'Pesado, cambaleia de um lado para o outro', 'Curvado, passos curtos, braços pendurados na frente'),
  },
  {
    id: 'trote', titulo: 'Andar rápido', esqueleto: HUMANOIDE.id, velocidadeAlvo: 2.5,
    variantes: variantes(TROTE, 'Manca apressado, com um braço encolhido', 'Inclinado para a frente, braços soltos', 'Aos trancos, joga o corpo de lado'),
  },
  {
    id: 'correr', titulo: 'Correr atrás', esqueleto: HUMANOIDE.id, velocidadeAlvo: 3.8,
    variantes: variantes(CORRER, 'Braços esticados para agarrar', 'Tronco baixo, braços largados para trás', 'Torto, um braço na frente e a perna direita aberta'),
  },
  {
    id: 'perseguir', titulo: 'Perseguir correndo', esqueleto: HUMANOIDE.id, velocidadeAlvo: 5.5,
    variantes: variantes(PERSEGUIR, 'Braços esticados para agarrar', 'Tronco baixo, braços largados para trás', 'Torto, um braço na frente e a perna direita aberta'),
  },
  {
    id: 'golpe', titulo: 'Golpe', esqueleto: HUMANOIDE.id, velocidadeAlvo: null,
    variantes: variantes(GOLPE, 'Braço direito de cima para baixo', 'Braço esquerdo de lado, girando o corpo', 'Bote com os dois braços e a cabeça'),
  },
  {
    id: 'queda', titulo: 'Queda para a frente', esqueleto: HUMANOIDE.id, velocidadeAlvo: null,
    variantes: variantes(QUEDA, 'Os joelhos cedem e depois o tronco tomba', 'Cai duro, de uma vez', 'Uma perna falha e ele cai torcido, de ombro'),
  },
  { id: 'quatro-apoios', titulo: 'Andar de quatro apoios', esqueleto: QUATRO_APOIOS.id, velocidadeAlvo: 1, variantes: variantes(QUATRO, 'O mesmo método, em outro corpo') },
];
export const MOVIMENTOS = GRUPOS.flatMap((g) => g.variantes.map((v) => v.movimento));
/* As marchas entre as quais o jogo passa, na ordem da velocidade. */
export const VIZINHAS = [['arrastado', 'trote'], ['trote', 'correr'], ['trote', 'perseguir']];
