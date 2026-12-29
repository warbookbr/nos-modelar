/* virar.js — 45 graus para a esquerda em dois passos, quase parado em cada instante: o tronco olha primeiro, a bacia passa o peso para um pé, o outro sobe, gira e pousa, e depois ao
   contrário. A dobra de cada joelho segue o rumo do pé dele. O clipe termina virado, e o jogo lê o giro no nome do evento. */
import { bracos, contatosDe, linha, movimentoDeLinhas, postoParado } from './linha-do-tempo.js';

export const GIRO = 45;
/* quanto a bacia vai para o lado do pé de apoio, em parte do meio afastamento dos quadris, e quanto baixa e o pé sobe, em parte da perna */
const PARA_O_APOIO = 0.92, BAIXA = 25 / 610, SOBE = 45 / 610;

const gira = (g, [x, y, z]) => { const a = (g * Math.PI) / 180; return [x * Math.cos(a) + z * Math.sin(a), y, z * Math.cos(a) - x * Math.sin(a)]; };

/** `ajuste` troca `apoio` (parte do meio afastamento), para o defeito do peso. */
export function virar(ficha, ajuste = {}) {
  const b = postoParado(ficha), perna = (ficha.coxa + ficha.canela) / 1000, lado = ficha.distanciaEntreQuadris / 2000, { apoio } = { apoio: PARA_O_APOIO, ...ajuste };
  const baixo = b.y - BAIXA * perna, alto = SOBE * perna;
  /* onde fica o meio do pé de apoio: o direito antes de girar, o esquerdo já girado */
  const sobreD = [-apoio * lado, baixo, 0], sobreE = gira(GIRO, [apoio * lado, baixo, 0]);
  const movimento = movimentoDeLinhas('virar', {
    duracao: 3.0,
    linhas: {
      tronco: linha([[0, 0], [0.05, 0], [0.3, 20], [1.0, 20], [1.25, 14], [1.9, 14], [2.45, 0]]),
      corpo: linha([[0, [0, b.y, 0]], [0.12, [0, b.y, 0]], [0.62, sobreD], [1.2, sobreD], [1.8, sobreE], [2.4, sobreE], [2.85, [0, b.y, 0]]]),
      rumo: linha([[0, 0], [0.76, 0], [1.08, 24], [1.3, 24], [1.75, 30], [1.95, 30], [2.25, GIRO]]),
      anguloE: linha([[0, 0], [0.76, 0], [1.08, GIRO]]),
      alturaE: linha([[0, 0], [0.66, 0], [0.8, alto], [1.02, alto], [1.18, 0]]),
      anguloD: linha([[0, 0], [1.94, 0], [2.26, GIRO]]),
      alturaD: linha([[0, 0], [1.84, 0], [1.98, alto], [2.2, alto], [2.36, 0]]),
      /* o braço chega atrasado: fica para trás do lado de fora e volta depois do tronco */
      balanco: linha([[0, 0], [0.45, 0], [1.1, 5], [1.95, 5], [2.7, 0]]),
      /* os braços abrem antes do primeiro passo, para a mão não bater no joelho que passa */
      abrir: linha([[0, b.abrir], [0.2, b.abrir], [0.6, 15], [2.4, 15], [2.85, b.abrir]]),
    },
    fixos: [0.66, 1.18, 1.84, 2.36],
    pose: (v, t) => {
      const no = (L, s) => (L === 'E' ? t >= 0.66 && t < 1.18 : t >= 1.84 && t < 2.36);
      const perna1 = (L, s) => {
        const g = v[`angulo${L}`], p = gira(g, [s * b.pes.E[0], b.pes[L][1] + v[`altura${L}`], 0]);
        return [`perna.${L}`, { alvo: p, orientacao: [0, g, 0], dobra: gira(g, [0, 0, 1]) }];
      };
      const braco = (s) => [b.inclinar + s * v.balanco, v.abrir, b.dobrar];
      return {
        contatos: contatosDe(['E', 'D'].filter((L) => !no(L))),
        corpo: { posicao: v.corpo, giro: { torcao: v.rumo } },
        cadeias: Object.fromEntries([perna1('E', 1), perna1('D', -1)]),
        giros: bracos(braco(1), braco(-1), v.tronco),
      };
    },
    eventos: [{ nome: `girou:${GIRO}`, tempo: 3.0 }],
  });
  return { movimento, objetos: [] };
}
