/* desligar.js — o corpo se recolhe em ordem: os cotovelos quase esticam, os joelhos cedem devagar até o agachado, o tronco cai à frente por último com os braços a prumo, um tranco curto e nada mais se move. */
import { AGACHADO } from './agachar.js';
import { bracos, contatosDe, escalaDaPerna, linha, movimentoDeLinhas, pesPlantados, postoParado } from './linha-do-tempo.js';

/* o cotovelo desligado não chega ao batente (reserva de curso) e os braços abrem pouco */
const COTOVELO = -7, ABRIR = 5;

export function desligar(ficha) {
  const b = postoParado(ficha), e = escalaDaPerna(ficha), y = -AGACHADO.abaixo * e, z = -AGACHADO.atras * e, f = AGACHADO.frente;
  const movimento = movimentoDeLinhas('desligar', {
    duracao: 5,
    linhas: {
      inclinar: linha([[0, b.inclinar], [0.5, 0]]),
      dobrar: linha([[0, b.dobrar], [0.2, b.dobrar], [0.75, COTOVELO]]),
      abrir: linha([[0, b.abrir], [0.35, b.abrir], [0.8, ABRIR]]),
      /* primeiro os joelhos, com o tronco quase a prumo; depois o tronco cai à frente, e os braços ficam a prumo com ele */
      corpo: linha([[0, [b.y, 0]], [0.75, [b.y, 0]], [0.9, [b.y + 0.0035 * e, 0]], [2.7, [y, z]]]),
      tronco: linha([[0, 0], [2.95, 0], [3.9, f - 3], [4.2, f - 3], [4.34, f]]),
    },
    pose: ({ inclinar, dobrar, abrir, corpo: [cy, cz], tronco }) => {
      const braco = [inclinar - tronco, abrir, dobrar];
      return { contatos: contatosDe(['E', 'D']), corpo: { posicao: [0, cy, cz], giro: { flexao: tronco } }, cadeias: pesPlantados(b), giros: bracos(braco, braco) };
    },
    eventos: [{ nome: 'desligado', tempo: 4.34 }],
  });
  return { movimento, objetos: [] };
}
