/* partes.js — a que assunto cada ponto pertence (tronco, membros, cabeça, mão, pé), pelo osso que mais pesa nele. Serve para trocar a forma de uma parte só. */
const PARTE = { quadril: 'tronco', lombar: 'tronco', torax: 'tronco', ombro: 'tronco', pescoco: 'cabeca', cabeca: 'cabeca', mao: 'mao', pe: 'pe' };
export const PARTES = Object.freeze(['tronco', 'membros', 'cabeca', 'mao', 'pe']);

/** O nome da parte de cada ponto de `malha`, na ordem dos pontos. */
export const partesDosPontos = (malha) => malha.pesos.map((w) => {
  const [osso] = [...w].reduce((a, b) => (b[1] > a[1] ? b : a)); return PARTE[osso.replace(/\.[ED]$/, '')] ?? 'membros';
});
