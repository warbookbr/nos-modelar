/* Duas pernas e uma bacia, sem nenhum corpo do produto: o bastante para a marcha, as poses e as medidas. */
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const lado = (l, x) => {
  const eixos = { flexao: X, abertura: Z, torcao: Y };
  return [
    { nome: `coxa.${l}`, pai: 'bacia', pivo: [x, 0.9, 0], par: `coxa.${l === 'E' ? 'D' : 'E'}`, eixos, limites: { flexao: [-120, 40], abertura: [-45, 45], torcao: [-45, 45] } },
    { nome: `canela.${l}`, pai: `coxa.${l}`, pivo: [x, 0.5, 0.01], eixos },
    { nome: `pe.${l}`, pai: `canela.${l}`, pivo: [x, 0.08, 0], eixos },
  ];
};
export const CORPO = {
  formato: 'modelar.esqueleto@1', id: 'prova',
  ossos: [{ nome: 'bacia', pai: null, pivo: [0, 0.9, 0], eixos: { flexao: X, lado: Z, torcao: Y } }, ...lado('E', 0.1), ...lado('D', -0.1), { nome: 'tronco', pai: 'bacia', pivo: [0, 1, 0], eixos: { flexao: X } }],
  cadeias: Object.fromEntries(['E', 'D'].map((l) => [`perna.${l}`, { ossos: [`coxa.${l}`, `canela.${l}`, `pe.${l}`], dobra: Z }])),
  apoios: Object.fromEntries([['E', 0.1], ['D', -0.1]].map(([l, x]) => [`pe.${l}`, { cadeia: `perna.${l}`, pontos: { calcanhar: [x, 0, -0.05], ponta: [x, 0, 0.14] } }])),
};
const pe = (fase) => ({ fase, fracaoDeApoio: 0.6, alturaDoPe: 0.08, toque: -10, saida: 40, descola: 0.5, frente: -0.05 });
export const ANDAR = {
  formato: 'modelar.movimento@1', id: 'andar', tipo: 'marcha', repete: true, velocidade: 1, cadencia: 110,
  apoios: { 'pe.E': pe(0), 'pe.D': pe(0.5) }, corpo: { posicao: { y: { desvio: -0.06, amplitude: 0.01, vezes: 2 } } }, giros: { tronco: { flexao: { desvio: 5, amplitude: 2 } } },
};
const presos = ['pe.E', 'pe.D'].flatMap((apoio) => ['calcanhar', 'ponta'].map((ponto) => ({ apoio, ponto, superficie: 'chao' })));
export const AGACHAR = {
  formato: 'modelar.movimento@1', id: 'agachar', tipo: 'poses', repete: true,
  poses: [{ tempo: 0, corpo: { posicao: [0, -0.05, 0] }, cadeias: { 'perna.E': { alvo: [0.1, 0.08, 0], orientacao: [0, 0, 0] }, 'perna.D': { alvo: [-0.1, 0.08, 0], orientacao: [0, 0, 0] } }, contatos: presos }, { tempo: 0.5, corpo: { posicao: [0, -0.2, 0] }, giros: { tronco: { flexao: 30 } }, contatos: presos }, { tempo: 1 }],
};
