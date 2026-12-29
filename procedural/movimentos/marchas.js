/* marchas.js — andar arrastado (1,0 m/s), andar rápido (2,5 m/s), correr atrás (3,8 m/s), perseguir (5,5 m/s) e o andar de quatro apoios.
 *
 * O caráter pedido é de corpo morto e pesado: um lado diferente do outro, tronco caído, cabeça e braços que chegam depois. No ciclo, o
 * pé esquerdo toca na fase 0. O esquerdo está no meio do apoio perto de 0,33 no andar, e o direito, perto de 0,83. */

/* Onda: o valor médio e quanto ele sobe, com a fase em que chega ao alto e quantas vezes sobe por ciclo. */
export const o = (desvio, amplitude, atraso, vezes = 1) => ({ desvio, amplitude, atraso, vezes });
export const o2 = (desvio, ...ondas) => ({ desvio, ondas: ondas.map(([amplitude, atraso, vezes = 1]) => ({ amplitude, atraso, vezes })) });
export const marcha = (id, velocidade, cadencia, resto) => ({ formato: 'modelar.movimento@1', id, tipo: 'marcha', repete: true, velocidade, cadencia, ...resto });

export const ARRASTADO = [
  marcha('arrastado-a', 1.0, 106, {
    apoios: {
      'pe.E': { fase: 0, fracaoDeApoio: 0.7, alturaDoPe: 0.05, toque: -12, saida: 34, assenta: 0.18, descola: 0.5, abre: 8, frente: -0.03 },
      'pe.D': { fase: 0.54, fracaoDeApoio: 0.58, alturaDoPe: 0, arrasta: true, toque: 4, saida: 26, assenta: 0.12, descola: 0.55, ar: 10, abre: -30, circula: 0.05, frente: -0.065, lado: -0.02 },
    },
    corpo: {
      posicao: { x: o(0.012, 0.035, 0.36), y: o2(-0.052, [0.012, 0.36], [0.012, 0.34, 2]), z: o(0, 0.012, 0.1) },
      giro: { flexao: o(7, 2, 0.05), lado: o(-2, 4, 0.8), torcao: o(-4, 6, 0.5) },
    },
    giros: {
      lombar: { flexao: o(9, 2, 0.1), lado: o(2, 5, 0.33), torcao: o(0, 3, 0.05) },
      torax: { flexao: o(15, 3, 0.14), lado: o(3, 6, 0.38), torcao: o(4, 7, 0.1) },
      pescoco: { flexao: o(14, 4, 0.24), lado: o(-7, 5, 0.52), torcao: o(5, 4, 0.2) },
      cabeca: { flexao: o(8, 5, 0.32), lado: o(-9, 5, 0.6), torcao: o(3, 4, 0.3) },
      'ombro.E': { avanco: o(10, 4, 0.55), elevacao: o(-4, 2, 0.4) },
      'ombro.D': { avanco: o(16, 3, 0.1), elevacao: o(-10, 2, 0.9) },
      'braco.E': { flexao: o(28, 13, 0.6), abertura: o(-37, 4, 0.45), torcao: 10 },
      'braco.D': { flexao: o(36, 5, 0.18), abertura: o(-36, 3, 0), torcao: 10 },
      'antebraco.E': { flexao: o(20, 9, 0.68) },
      'antebraco.D': { flexao: o(38, 5, 0.28) },
      'mao.E': { flexao: o(-6, 12, 0.8) },
      'mao.D': { flexao: o(-28, 8, 0.4) },
    },
  }),
  marcha('arrastado-b', 1.0, 98, {
    apoios: {
      'pe.E': { fase: 0, fracaoDeApoio: 0.67, alturaDoPe: 0.045, toque: -4, saida: 30, assenta: 0.1, descola: 0.55, abre: 16, lado: 0.05, circula: 0.05, frente: -0.065 },
      'pe.D': { fase: 0.47, fracaoDeApoio: 0.68, alturaDoPe: 0.03, toque: 3, saida: 28, assenta: 0.1, descola: 0.55, abre: -20, lado: -0.045, circula: 0.05, frente: -0.105 },
    },
    corpo: {
      posicao: { x: o(0, 0.07, 0.35), y: o2(-0.078, [0.008, 0.33], [0.016, 0.35, 2]), z: o(-0.01, 0.015, 0.05, 2) },
      giro: { flexao: o(4, 2, 0.1, 2), lado: o(0, 6, 0.3), torcao: o(0, 7, 0.5) },
    },
    giros: {
      lombar: { flexao: o(6, 3, 0.12, 2), lado: o(0, 5, 0.42), torcao: o(0, 3, 0.05) },
      torax: { flexao: o(12, 3, 0.16, 2), lado: o(-2, 8, 0.47), torcao: o(0, 7, 0.1) },
      pescoco: { flexao: o(12, 5, 0.22, 2), lado: o(4, 9, 0.6), torcao: o(-4, 4, 0.2) },
      cabeca: { flexao: o(6, 5, 0.27, 2), lado: o(6, 9, 0.68), torcao: o(-3, 5, 0.3) },
      'ombro.E': { avanco: o(6, 3, 0.6), elevacao: o(-6, 2, 0.4) },
      'ombro.D': { avanco: o(8, 3, 0.1), elevacao: o(-8, 2, 0.9) },
      'braco.E': { flexao: o(20, 16, 0.62), abertura: o(-30, 9, 0.55), torcao: 0 },
      'braco.D': { flexao: o(22, 14, 0.14), abertura: o(-32, 9, 0.05), torcao: 5 },
      'antebraco.E': { flexao: o(18, 11, 0.72) },
      'antebraco.D': { flexao: o(20, 10, 0.24) },
      'mao.E': { flexao: o(-4, 14, 0.84) },
      'mao.D': { flexao: o(-6, 14, 0.36) },
    },
  }),
  marcha('arrastado-c', 1.0, 122, {
    apoios: {
      'pe.E': { fase: 0, fracaoDeApoio: 0.66, alturaDoPe: 0, arrasta: true, toque: 5, saida: 24, assenta: 0.15, descola: 0.55, ar: 6, abre: 4, frente: 0.0 },
      'pe.D': { fase: 0.5, fracaoDeApoio: 0.62, alturaDoPe: 0.02, toque: 0, saida: 26, assenta: 0.1, descola: 0.52, abre: -15, frente: -0.01 },
    },
    corpo: {
      posicao: { x: o(0, 0.022, 0.35), y: o2(-0.085, [0.006, 0.85], [0.009, 0.33, 2]), z: o(-0.05, 0.008, 0.1, 2) },
      giro: { flexao: o(20, 2, 0.1, 2), lado: o(1, 3, 0.85), torcao: o(0, 7, 0.5) },
    },
    giros: {
      lombar: { flexao: o(19, 2, 0.14, 2), lado: o(0, 3, 0.36), torcao: o(0, 3, 0.05) },
      torax: { flexao: o(20, 3, 0.18, 2), lado: o(2, 4, 0.42), torcao: o(0, 6, 0.1) },
      pescoco: { flexao: o(2, 4, 0.24, 2), lado: o(5, 4, 0.55), torcao: o(-6, 3, 0.2) },
      cabeca: { flexao: o(-14, 5, 0.3, 2), lado: o(10, 4, 0.62), torcao: o(-5, 4, 0.3) },
      'ombro.E': { avanco: o(18, 3, 0.6), elevacao: -8 },
      'ombro.D': { avanco: o(18, 3, 0.1), elevacao: -8 },
      'braco.E': { flexao: o(58, 11, 0.62), abertura: o(-38, 3, 0.5), torcao: 10 },
      'braco.D': { flexao: o(64, 9, 0.16), abertura: o(-38, 3, 0), torcao: 10 },
      'antebraco.E': { flexao: o(12, 8, 0.74) },
      'antebraco.D': { flexao: o(16, 8, 0.28) },
      'mao.E': { flexao: o(0, 14, 0.88) },
      'mao.D': { flexao: o(-4, 14, 0.4) },
    },
  }),
];

export const TROTE = [
  marcha('trote-a', 2.5, 150, {
    apoios: {
      'pe.E': { fase: 0, fracaoDeApoio: 0.44, alturaDoPe: 0.13, toque: -8, saida: 45, assenta: 0.18, descola: 0.4, ar: 14, pico: 0.4, abre: 6, frente: -0.09 },
      'pe.D': { fase: 0.53, fracaoDeApoio: 0.38, alturaDoPe: 0.06, toque: 6, saida: 44, assenta: 0.18, descola: 0.45, ar: 16, pico: 0.42, abre: -20, circula: 0.06, frente: -0.1 },
    },
    corpo: {
      posicao: { x: o(0.015, 0.025, 0.24), y: o2(-0.075, [0.014, 0.42], [0.024, 0.47, 2]), z: o(0, 0.01, 0.1) },
      giro: { flexao: o(12, 2, 0.1), lado: o(-2, 5, 0.7), torcao: o(-4, 9, 0.5) },
    },
    giros: {
      lombar: { flexao: o(10, 3, 0.2, 2), lado: o(2, 5, 0.26), torcao: o(0, 5, 0.03) },
      torax: { flexao: o(14, 3, 0.26, 2), lado: o(3, 6, 0.32), torcao: o(4, 10, 0.06) },
      pescoco: { flexao: o(6, 5, 0.33, 2), lado: o(-6, 6, 0.46), torcao: o(2, 5, 0.6) },
      cabeca: { flexao: o(-4, 6, 0.39, 2), lado: o(-9, 6, 0.55), torcao: o(0, 4, 0.7) },
      'ombro.E': { avanco: o(8, 8, 0.55), elevacao: -4 },
      'ombro.D': { avanco: o(16, 4, 0.08), elevacao: -8 },
      'braco.E': { flexao: o(28, 30, 0.58), abertura: o(-30, 6, 0.4), torcao: 0 },
      'braco.D': { flexao: o(44, 10, 0.12), abertura: o(-38, 4, 0.9), torcao: 20 },
      'antebraco.E': { flexao: o(34, 16, 0.68) },
      'antebraco.D': { flexao: o(58, 9, 0.22) },
      'mao.E': { flexao: o(-6, 18, 0.8) },
      'mao.D': { flexao: o(-30, 12, 0.34) },
    },
  }),
  marcha('trote-b', 2.5, 156, {
    apoios: {
      'pe.E': { fase: 0, fracaoDeApoio: 0.4, alturaDoPe: 0.14, toque: 4, saida: 52, assenta: 0.2, descola: 0.45, ar: 14, pico: 0.38, abre: 5, frente: -0.07 },
      'pe.D': { fase: 0.49, fracaoDeApoio: 0.41, alturaDoPe: 0.12, toque: 3, saida: 50, assenta: 0.2, descola: 0.45, ar: 14, pico: 0.38, abre: -10, frente: -0.105 },
    },
    corpo: {
      posicao: { x: o(0, 0.016, 0.22), y: o2(-0.08, [0.005, 0.6], [0.027, 0.45, 2]), z: o(-0.02, 0.006, 0.1, 2) },
      giro: { flexao: o(20, 2, 0.1, 2), lado: o(0, 4, 0.7), torcao: o(0, 10, 0.5) },
    },
    giros: {
      lombar: { flexao: o(15, 3, 0.2, 2), lado: o(0, 4, 0.28), torcao: o(0, 5, 0.03) },
      torax: { flexao: o(18, 3, 0.25, 2), lado: o(0, 5, 0.34), torcao: o(0, 11, 0.06) },
      pescoco: { flexao: o(-6, 6, 0.32, 2), lado: o(5, 5, 0.46), torcao: o(0, 5, 0.6) },
      cabeca: { flexao: o(-18, 7, 0.38, 2), lado: o(7, 5, 0.56), torcao: o(-4, 4, 0.7) },
      'ombro.E': { avanco: o(4, 8, 0.6), elevacao: -8 },
      'ombro.D': { avanco: o(4, 8, 0.12), elevacao: -8 },
      'braco.E': { flexao: o(40, 26, 0.64), abertura: o(-26, 8, 0.45), torcao: 0 },
      'braco.D': { flexao: o(36, 28, 0.16), abertura: o(-24, 8, 0.95), torcao: 0 },
      'antebraco.E': { flexao: o(20, 15, 0.76) },
      'antebraco.D': { flexao: o(22, 16, 0.28) },
      'mao.E': { flexao: o(-4, 24, 0.88) },
      'mao.D': { flexao: o(-4, 24, 0.4) },
    },
  }),
  marcha('trote-c', 2.5, 142, {
    apoios: {
      'pe.E': { fase: 0, fracaoDeApoio: 0.43, alturaDoPe: 0.09, toque: -4, saida: 44, assenta: 0.12, descola: 0.4, ar: 10, pico: 0.4, abre: 6, lado: 0.02, circula: 0.05, frente: -0.115 },
      'pe.D': { fase: 0.48, fracaoDeApoio: 0.42, alturaDoPe: 0.16, toque: -6, saida: 46, assenta: 0.14, descola: 0.45, ar: 10, pico: 0.45, abre: -16, lado: -0.02, circula: 0.04, frente: -0.07 },
    },
    corpo: {
      posicao: { x: o(0, 0.045, 0.24), y: o2(-0.105, [0.016, 0.92], [0.026, 0.46, 2]), z: o(-0.01, 0.014, 0.05) },
      giro: { flexao: o(10, 4, 0.12), lado: o(0, 7, 0.24), torcao: o(0, 12, 0.5) },
    },
    giros: {
      lombar: { flexao: o(12, 4, 0.18), lado: o(0, 6, 0.32), torcao: o(0, 4, 0.03) },
      torax: { flexao: o(20, 5, 0.24), lado: o(0, 8, 0.4), torcao: o(0, 12, 0.08) },
      pescoco: { flexao: o(2, 8, 0.34), lado: o(-4, 9, 0.54), torcao: o(5, 6, 0.6) },
      cabeca: { flexao: o(-10, 8, 0.42), lado: o(-6, 9, 0.62), torcao: o(5, 5, 0.7) },
      'ombro.E': { avanco: o(14, 6, 0.6), elevacao: 2 },
      'ombro.D': { avanco: o(4, 6, 0.1), elevacao: -10 },
      'braco.E': { flexao: o(74, 18, 0.62), abertura: o(-30, 6, 0.4), torcao: 0 },
      'braco.D': { flexao: o(14, 24, 0.14), abertura: o(-24, 9, 0.9), torcao: 0 },
      'antebraco.E': { flexao: o(34, 14, 0.74) },
      'antebraco.D': { flexao: o(18, 13, 0.26) },
      'mao.E': { flexao: o(-20, 18, 0.86) },
      'mao.D': { flexao: o(0, 20, 0.38) },
    },
  }),
];

/* A perseguição do zumbi comum, entre o trote e a corrida: passo curto, pouco voo e o tronco mais alto que o de PERSEGUIR. */
export const CORRER = [
  marcha('correr-a', 3.8, 172, {
    apoios: {
      'pe.E': { fase: 0, fracaoDeApoio: 0.31, alturaDoPe: 0.224, toque: 6, saida: 43, assenta: 0.25, descola: 0.35, ar: 18, pico: 0.38, abre: 4, frente: -0.03 },
      'pe.D': { fase: 0.52, fracaoDeApoio: 0.3, alturaDoPe: 0.158, toque: 8, saida: 43, assenta: 0.25, descola: 0.35, ar: 18, pico: 0.4, abre: -16, circula: 0.05, frente: -0.035 },
    },
    corpo: {
      posicao: { x: o(0.005, 0.014, 0.14), y: o2(-0.072, [0.01, 0.32], [0.022, 0.385, 2]), z: o(0, 0.008, 0.1) },
      giro: { flexao: o(15, 3, 0.05, 2), lado: o(-1, 5, 0.62), torcao: o(-2, 11.05, 0.5) },
    },
    giros: {
      lombar: { flexao: o(8, 3, 0.14, 2), lado: o(0, 4, 0.18), torcao: o(0, 5.95, 0.03) },
      torax: { flexao: o(11, 4, 0.2, 2), lado: o(2, 5, 0.25), torcao: o(2, 11.05, 0.05) },
      pescoco: { flexao: o(-6.8, 6, 0.28, 2), lado: o(-5, 6, 0.4), torcao: o(0, 7, 0.56) },
      cabeca: { flexao: o(-10.8, 6, 0.35, 2), lado: o(-8, 6, 0.5), torcao: o(0, 5, 0.6) },
      'ombro.E': { avanco: o(20, 5.1, 0.55), elevacao: 8 },
      'ombro.D': { avanco: o(16, 5.1, 0.08), elevacao: 6 },
      'braco.E': { flexao: o(116, 11.05, 0.58), abertura: o(-27, 4.25, 0.4), torcao: 0 },
      'braco.D': { flexao: o(100, 12.75, 0.12), abertura: o(-28, 4.25, 0.9), torcao: 0 },
      'antebraco.E': { flexao: o(20, 7.65, 0.7) },
      'antebraco.D': { flexao: o(34, 9.35, 0.24) },
      'mao.E': { flexao: o(-24, 20, 0.82) },
      'mao.D': { flexao: o(-30, 20, 0.36) },
    },
  }),
  marcha('correr-b', 3.8, 178, {
    apoios: {
      'pe.E': { fase: 0, fracaoDeApoio: 0.31, alturaDoPe: 0.204, toque: 10, saida: 43, assenta: 0.25, descola: 0.35, ar: 18, pico: 0.36, abre: 4, frente: -0.03 },
      'pe.D': { fase: 0.5, fracaoDeApoio: 0.31, alturaDoPe: 0.218, toque: 10, saida: 43, assenta: 0.25, descola: 0.35, ar: 18, pico: 0.36, abre: -8, frente: -0.035 },
    },
    corpo: {
      posicao: { x: o(0, 0.012, 0.14), y: o2(-0.086, [0.003, 0.4], [0.02, 0.385, 2]), z: o(-0.04, 0.006, 0.1, 2) },
      giro: { flexao: o(23, 3, 0.05, 2), lado: o(0, 5, 0.62), torcao: o(0, 11.9, 0.5) },
    },
    giros: {
      lombar: { flexao: o(13, 3, 0.14, 2), lado: o(0, 4, 0.18), torcao: o(0, 5.95, 0.03) },
      torax: { flexao: o(13, 4, 0.2, 2), lado: o(0, 5, 0.25), torcao: o(0, 11.9, 0.05) },
      pescoco: { flexao: o(-19.6, 6, 0.28, 2), lado: o(4, 5, 0.4), torcao: o(0, 7, 0.56) },
      cabeca: { flexao: o(-21.6, 6, 0.35, 2), lado: o(6, 5, 0.5), torcao: o(0, 5, 0.6) },
      'ombro.E': { avanco: o(-8, 5.2, 0.6), elevacao: 2 },
      'ombro.D': { avanco: o(-8, 5.2, 0.12), elevacao: 2 },
      'braco.E': { flexao: o(24, 15.6, 0.64), abertura: o(-20, 5.85, 0.4), torcao: 0 },
      'braco.D': { flexao: o(18, 15.6, 0.18), abertura: o(-16, 5.85, 0.9), torcao: 0 },
      'antebraco.E': { flexao: o(26, 11.7, 0.8) },
      'antebraco.D': { flexao: o(24, 11.7, 0.32) },
      'mao.E': { flexao: o(0, 30, 0.92) },
      'mao.D': { flexao: o(0, 30, 0.44) },
    },
  }),
  marcha('correr-c', 3.8, 168, {
    apoios: {
      'pe.E': { fase: 0, fracaoDeApoio: 0.31, alturaDoPe: 0.238, toque: 0, saida: 43, assenta: 0.2, descola: 0.35, ar: 16, pico: 0.38, abre: 6, lado: 0.01 },
      'pe.D': { fase: 0.49, fracaoDeApoio: 0.29, alturaDoPe: 0.132, toque: 5, saida: 29, assenta: 0.2, descola: 0.32, ar: 16, pico: 0.42, abre: -16, circula: 0.08, lado: -0.01, frente: -0.045 },
    },
    corpo: {
      posicao: { x: o(0.01, 0.03, 0.16), y: o2(-0.086, [0.012, 0.35], [0.02, 0.37, 2]), z: o(0, 0.014, 0.05) },
      giro: { flexao: o(13, 3, 0.05), lado: o(-3, 5, 0.16), torcao: o(-6, 10.2, 0.5) },
    },
    giros: {
      lombar: { flexao: o(10, 4, 0.12), lado: o(-2, 6, 0.22), torcao: o(0, 5.1, 0.03) },
      torax: { flexao: o(15, 5, 0.18), lado: o(-3, 8, 0.3), torcao: o(8, 11.9, 0.06) },
      pescoco: { flexao: o(-3.6, 8, 0.28), lado: o(12, 9, 0.42), torcao: o(-4, 7, 0.56) },
      cabeca: { flexao: o(-13.6, 8, 0.36), lado: o(12, 8, 0.52), torcao: o(-4, 6, 0.64) },
      'ombro.E': { avanco: o(6, 6.4, 0.6), elevacao: -4 },
      'ombro.D': { avanco: o(24, 4, 0.1), elevacao: 12 },
      'braco.E': { flexao: o(18, 27.2, 0.6), abertura: o(-14, 9.6, 0.4), torcao: 0 },
      'braco.D': { flexao: o(114, 9.6, 0.14), abertura: o(-38, 4.8, 0.9), torcao: 0 },
      'antebraco.E': { flexao: o(36, 16, 0.74) },
      'antebraco.D': { flexao: o(18, 8, 0.26) },
      'mao.E': { flexao: o(-4, 26, 0.88) },
      'mao.D': { flexao: o(-26, 20, 0.4) },
    },
  }),
];

export const PERSEGUIR = [
  marcha('perseguir-a', 5.5, 192, {
    apoios: {
      'pe.E': { fase: 0, fracaoDeApoio: 0.25, alturaDoPe: 0.34, toque: 6, saida: 43, assenta: 0.25, descola: 0.35, ar: 18, pico: 0.38, abre: 4, frente: -0.03 },
      'pe.D': { fase: 0.52, fracaoDeApoio: 0.24, alturaDoPe: 0.24, toque: 8, saida: 43, assenta: 0.25, descola: 0.35, ar: 18, pico: 0.4, abre: -16, circula: 0.05, frente: -0.035 },
    },
    corpo: {
      posicao: { x: o(0.005, 0.014, 0.14), y: o2(-0.085, [0.012, 0.32], [0.026, 0.385, 2]), z: o(0, 0.008, 0.1) },
      giro: { flexao: o(20, 3, 0.05, 2), lado: o(-1, 5, 0.62), torcao: o(-2, 13, 0.5) },
    },
    giros: {
      lombar: { flexao: o(10, 3, 0.14, 2), lado: o(0, 4, 0.18), torcao: o(0, 7, 0.03) },
      torax: { flexao: o(12, 4, 0.2, 2), lado: o(2, 5, 0.25), torcao: o(2, 13, 0.05) },
      pescoco: { flexao: o(-10, 6, 0.28, 2), lado: o(-5, 6, 0.4), torcao: o(0, 7, 0.56) },
      cabeca: { flexao: o(-14, 6, 0.35, 2), lado: o(-8, 6, 0.5), torcao: o(0, 5, 0.6) },
      'ombro.E': { avanco: o(20, 6, 0.55), elevacao: 8 },
      'ombro.D': { avanco: o(16, 6, 0.08), elevacao: 6 },
      'braco.E': { flexao: o(122, 13, 0.58), abertura: o(-27, 5, 0.4), torcao: 0 },
      'braco.D': { flexao: o(106, 15, 0.12), abertura: o(-28, 5, 0.9), torcao: 0 },
      'antebraco.E': { flexao: o(20, 9, 0.7) },
      'antebraco.D': { flexao: o(34, 11, 0.24) },
      'mao.E': { flexao: o(-24, 20, 0.82) },
      'mao.D': { flexao: o(-30, 20, 0.36) },
    },
  }),
  marcha('perseguir-b', 5.5, 198, {
    apoios: {
      'pe.E': { fase: 0, fracaoDeApoio: 0.25, alturaDoPe: 0.3, toque: 10, saida: 43, assenta: 0.25, descola: 0.35, ar: 18, pico: 0.36, abre: 4, frente: -0.03 },
      'pe.D': { fase: 0.5, fracaoDeApoio: 0.25, alturaDoPe: 0.32, toque: 10, saida: 43, assenta: 0.25, descola: 0.35, ar: 18, pico: 0.36, abre: -8, frente: -0.035 },
    },
    corpo: {
      posicao: { x: o(0, 0.012, 0.14), y: o2(-0.1, [0.004, 0.4], [0.024, 0.385, 2]), z: o(-0.04, 0.006, 0.1, 2) },
      giro: { flexao: o(30, 3, 0.05, 2), lado: o(0, 5, 0.62), torcao: o(0, 14, 0.5) },
    },
    giros: {
      lombar: { flexao: o(16, 3, 0.14, 2), lado: o(0, 4, 0.18), torcao: o(0, 7, 0.03) },
      torax: { flexao: o(14, 4, 0.2, 2), lado: o(0, 5, 0.25), torcao: o(0, 14, 0.05) },
      pescoco: { flexao: o(-24, 6, 0.28, 2), lado: o(4, 5, 0.4), torcao: o(0, 7, 0.56) },
      cabeca: { flexao: o(-26, 6, 0.35, 2), lado: o(6, 5, 0.5), torcao: o(0, 5, 0.6) },
      'ombro.E': { avanco: o(-8, 8, 0.6), elevacao: 2 },
      'ombro.D': { avanco: o(-8, 8, 0.12), elevacao: 2 },
      'braco.E': { flexao: o(24, 24, 0.64), abertura: o(-20, 9, 0.4), torcao: 0 },
      'braco.D': { flexao: o(18, 24, 0.18), abertura: o(-16, 9, 0.9), torcao: 0 },
      'antebraco.E': { flexao: o(26, 18, 0.8) },
      'antebraco.D': { flexao: o(24, 18, 0.32) },
      'mao.E': { flexao: o(0, 30, 0.92) },
      'mao.D': { flexao: o(0, 30, 0.44) },
    },
  }),
  marcha('perseguir-c', 5.5, 186, {
    apoios: {
      'pe.E': { fase: 0, fracaoDeApoio: 0.25, alturaDoPe: 0.36, toque: 0, saida: 43, assenta: 0.2, descola: 0.35, ar: 16, pico: 0.38, abre: 6, lado: 0.01 },
      'pe.D': { fase: 0.49, fracaoDeApoio: 0.23, alturaDoPe: 0.2, toque: 5, saida: 29, assenta: 0.2, descola: 0.32, ar: 16, pico: 0.42, abre: -16, circula: 0.08, lado: -0.01, frente: -0.045 },
    },
    corpo: {
      posicao: { x: o(0.01, 0.03, 0.16), y: o2(-0.1, [0.014, 0.35], [0.024, 0.37, 2]), z: o(0, 0.014, 0.05) },
      giro: { flexao: o(16, 3, 0.05), lado: o(-3, 5, 0.16), torcao: o(-6, 12, 0.5) },
    },
    giros: {
      lombar: { flexao: o(12, 4, 0.12), lado: o(-2, 6, 0.22), torcao: o(0, 6, 0.03) },
      torax: { flexao: o(16, 5, 0.18), lado: o(-3, 8, 0.3), torcao: o(8, 14, 0.06) },
      pescoco: { flexao: o(-6, 8, 0.28), lado: o(12, 9, 0.42), torcao: o(-4, 7, 0.56) },
      cabeca: { flexao: o(-16, 8, 0.36), lado: o(12, 8, 0.52), torcao: o(-4, 6, 0.64) },
      'ombro.E': { avanco: o(6, 8, 0.6), elevacao: -4 },
      'ombro.D': { avanco: o(24, 5, 0.1), elevacao: 12 },
      'braco.E': { flexao: o(22, 34, 0.6), abertura: o(-14, 12, 0.4), torcao: 0 },
      'braco.D': { flexao: o(118, 12, 0.14), abertura: o(-38, 6, 0.9), torcao: 0 },
      'antebraco.E': { flexao: o(36, 20, 0.74) },
      'antebraco.D': { flexao: o(18, 10, 0.26) },
      'mao.E': { flexao: o(-4, 26, 0.88) },
      'mao.D': { flexao: o(-26, 20, 0.4) },
    },
  }),
];

/* Andar em sequência lateral: trás esquerdo, frente esquerdo, trás direito, frente direito, um a cada quarto de ciclo. */
export const QUATRO = [
  marcha('quatro-apoios', 1.0, 140, {
    apoios: {
      'tras.E': { fase: 0, fracaoDeApoio: 0.64, alturaDoPe: 0.07, toque: 0, saida: 30, assenta: 0.1, descola: 0.65, ar: 24, frente: -0.02 },
      'frente.E': { fase: 0.25, fracaoDeApoio: 0.64, alturaDoPe: 0.08, toque: 0, saida: 32, assenta: 0.1, descola: 0.65, ar: 30, frente: -0.02 },
      'tras.D': { fase: 0.5, fracaoDeApoio: 0.64, alturaDoPe: 0.07, toque: 0, saida: 30, assenta: 0.1, descola: 0.65, ar: 24, frente: -0.02 },
      'frente.D': { fase: 0.75, fracaoDeApoio: 0.64, alturaDoPe: 0.08, toque: 0, saida: 32, assenta: 0.1, descola: 0.65, ar: 30, frente: -0.02 },
    },
    corpo: {
      posicao: { x: o(0, 0.012, 0.32), y: o(-0.075, 0.008, 0.32, 2) },
      giro: { flexao: o(0, 1.5, 0.1, 2), lado: o(0, 3, 0.82), torcao: o(0, 5, 0.5) },
    },
    giros: {
      dorso: { flexao: o(0, 1.5, 0.2, 2), lado: o(0, 2, 0.4), torcao: o(0, 5, 0.1) },
      peito: { flexao: o(0, 1.5, 0.3, 2), lado: o(0, 2, 0.6), torcao: o(0, 5, 0.2) },
      pescoco: { flexao: o(8, 5, 0.42, 2), torcao: o(0, 4, 0.7) },
      cabeca: { flexao: o(6, 4, 0.5, 2), torcao: o(0, 3, 0.8) },
      cauda: { flexao: o(4, 5, 0.3, 2), torcao: o(0, 16, 0.75) },
    },
  }),
];
