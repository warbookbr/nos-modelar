/* vivos.js — parado, andar e correr de um adulto vivo e saudável de 1,80 m, pelo mesmo cálculo de apoios e poses das marchas do zumbi.
 *
 * O caráter é o oposto do de `marchas.js`: os dois lados iguais, meio ciclo um do outro, tronco em pé, olhar à frente. No ciclo o pé
 * esquerdo toca na fase 0; no andar o meio do apoio dele é perto de 0,30, e na corrida, perto de 0,18.
 *
 * Os números e as fontes estão em `docs/modelar/banco-de-provas/movimento-vivo-2026-12-29/README.md`, com o que é suposição. Nada veio de
 * captura de movimento nem de clipe pronto. */
import { marcha, o, o2 } from './marchas.js';

/* Os dois lados: o direito é o esquerdo meio ciclo depois. */
const meioDepois = (w) => (typeof w === 'number' ? w : { ...w, atraso: (w.atraso + 0.5 / w.vezes) % 1 });
function osDoisBracos(lado) {
  return Object.fromEntries(Object.entries(lado).flatMap(([osso, eixos]) => [
    [`${osso}.E`, eixos],
    [`${osso}.D`, Object.fromEntries(Object.entries(eixos).map(([e, w]) => [e, meioDepois(w)]))],
  ]));
}
/* `lado` positivo afasta o pé do meio, e `abre` positivo vira a ponta para fora. */
const osDoisPes = (pe) => Object.fromEntries([['E', 1, 0], ['D', -1, 0.5]].map(([L, s, fase]) => [`pe.${L}`, { ...pe, fase, lado: s * pe.lado, abre: s * pe.abre }]));

export const ANDAR_VIVO = marcha('andar-vivo', 1.4, 112, {
  apoios: osDoisPes({ fracaoDeApoio: 0.61, alturaDoPe: 0.012, toque: -23, saida: 59, assenta: 0.2, descola: 0.61, ar: 6, pico: 0.32, abre: 6, lado: -0.035, frente: -0.085, chegaExata: true }),
  corpo: {
    posicao: { x: o(0, 0.028, 0.3), y: o2(-0.038, [0.023, 0.27, 2], [-0.003, 0.17, 4]), z: 0 },
    giro: { flexao: o(2, 1.5, 0.1, 2), lado: o(0, 5.5, 0.65), torcao: o(0, 7, 0.5) },
  },
  giros: {
    lombar: { flexao: o(1, 1, 0.12, 2), lado: o(0, 3.5, 0.17), torcao: o(0, 5, 0.02) },
    torax: { flexao: o(2, 2, 0.16, 2), lado: o(0, 2, 0.19), torcao: o(0, 8, 0.03) },
    pescoco: { flexao: o(1, 1.5, 0.22, 2), lado: 0, torcao: o(0, 3, 0.53) },
    cabeca: { flexao: o(-3, 2, 0.32, 2), lado: 0, torcao: o(0, 3, 0.55) },
    ...osDoisBracos({
      ombro: { avanco: o(0, 5, 0.55), elevacao: -2 },
      braco: { flexao: o(-5, 24, 0.53), abertura: -28, torcao: 14 },
      antebraco: { flexao: o(28, 18, 0.58) },
      mao: { flexao: o(-6, 10, 0.68) },
    }),
  },
});

export const CORRER_VIVO = marcha('correr-vivo', 3.0, 164, {
  apoios: osDoisPes({ fracaoDeApoio: 0.35, alturaDoPe: 0.2, toque: -6, saida: 45, assenta: 0.16, descola: 0.4, ar: 14, pico: 0.38, abre: 5, lado: -0.04, frente: -0.155, chegaExata: true }),
  corpo: {
    posicao: { x: o(0, 0.012, 0.18), y: o2(-0.052, [0.035, 0.43, 2]), z: 0 },
    giro: { flexao: o(8, 2.5, 0.12, 2), lado: o(0, 4.5, 0.68), torcao: o(0, 8, 0.5) },
  },
  giros: {
    lombar: { flexao: o(3, 2, 0.16, 2), lado: o(0, 3, 0.18), torcao: o(0, 7, 0.02) },
    torax: { flexao: o(4, 3, 0.2, 2), lado: o(0, 2, 0.2), torcao: o(0, 15, 0.03) },
    pescoco: { flexao: o(-4, 2, 0.28, 2), lado: 0, torcao: o(0, 5, 0.53) },
    cabeca: { flexao: o(-7, 3, 0.36, 2), lado: 0, torcao: o(0, 5, 0.55) },
    ...osDoisBracos({
      ombro: { avanco: o(2, 10, 0.44), elevacao: -2 },
      braco: { flexao: o(-16, 36, 0.42), abertura: -29, torcao: 8 },
      antebraco: { flexao: o(90, 12, 0.44) },
      mao: { flexao: o(-6, 9, 0.56) },
    }),
  },
});

/* Parado: 8 s com duas respirações. O peso descansa numa perna, passa devagar para a outra e volta, e o joelho sem peso cede porque a
 * bacia cai daquele lado. O pé direito fica um pouco à frente e mais aberto, e a cabeça olha para um lado e depois para o outro. */
const DOIS_PES = ['pe.E', 'pe.D'].flatMap((apoio) => ['ponta', 'calcanhar'].map((ponto) => ({ apoio, ponto, superficie: 'chao' })));
const PES = { 'perna.E': { alvo: [0.115, 0.08, -0.015], orientacao: [0, 9, 0] }, 'perna.D': { alvo: [-0.125, 0.08, 0.04], orientacao: [0, -18, 0] } };
/* `peso` vai de 1 (no pé esquerdo) a -1 (no direito), `ar` de 0 (vazio) a 1 (cheio) e `olhar`, em graus, é positivo para a esquerda.
 * `altura` é quanto a bacia fica abaixo do repouso: em cada pose, o bastante para a perna do peso ficar quase estendida. */
function parado(tempo, peso, ar, olhar, altura) {
  return {
    tempo, contatos: DOIS_PES, interpolacao: 'cubica',
    corpo: { posicao: [0.062 * peso, -altura, 0.024], giro: { flexao: 1, lado: -5.5 * peso, torcao: 4 * peso } },
    giros: {
      lombar: { flexao: 1 - 2 * ar, lado: 4.5 * peso, torcao: -2 * peso },
      torax: { flexao: 3.5 - 7 * ar, lado: 3 * peso, torcao: -3 * peso + 0.15 * olhar },
      pescoco: { flexao: 1 + 2.5 * ar, lado: -1 * peso, torcao: 0.35 * olhar },
      cabeca: { flexao: -2 + 1.5 * ar + 0.12 * Math.abs(olhar), lado: -2 * peso, torcao: 0.65 * olhar },
      'ombro.E': { avanco: 2 - 4 * ar, elevacao: -4 + 7 * ar + 2 * peso }, 'ombro.D': { avanco: 2 - 4 * ar, elevacao: -4 + 7 * ar - 2 * peso },
      'braco.E': { flexao: 2 - 2 * ar - 4 * peso, abertura: -30 + 1.5 * ar, torcao: 18 }, 'braco.D': { flexao: 2 - 2 * ar + 4 * peso, abertura: -30 + 1.5 * ar, torcao: 18 },
      'antebraco.E': { flexao: 19 + 5 * peso }, 'antebraco.D': { flexao: 19 - 5 * peso },
      'mao.E': { flexao: -6 - 3 * peso }, 'mao.D': { flexao: -6 + 3 * peso },
    },
  };
}

export const PARADO_VIVO = {
  formato: 'modelar.movimento@1', id: 'parado-vivo', tipo: 'poses', repete: true,
  poses: [
    { ...parado(0, 0.7, 0, 0, 0.009), cadeias: PES }, parado(1.5, 1, 1, 4, 0.021), parado(3, 0.9, 0.1, 22, 0.011), parado(4.4, -0.3, 0.7, 10, 0.005),
    parado(5.4, -0.9, 1, -6, 0.011), parado(6.6, -0.8, 0.1, -18, 0.01), { tempo: 8, contatos: DOIS_PES },
  ],
};
