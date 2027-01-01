/* realista-dedos.js — as poses dos dedos, em graus por junta, da raiz para a ponta: a mão solta, a que leva o medidor e a que abraça a caixa. São as da carcaça de placas; outra carcaça
   declara as dela em `dedos` do arranjo, com os nomes de `DEDOS`. */
/* quanto cada falange fecha com a mão solta, em graus: os dedos de trás fecham mais e o polegar encosta na mão */
export const SOLTA = { indicador: [10, 18, 14], medio: [14, 22, 16], anelar: [17, 25, 17], minimo: [20, 28, 19], polegar: [8, 14, 14] };

/* a mão que leva o medidor: os dedos deitam sobre o topo dele e o polegar aperta por cima; a palma não o alcança, pelo lugar que o movimento dá a ele */
export const SEGURA = { indicador: [55, 14, 0], medio: [55, 14, 0], anelar: [55, 15, 0], minimo: [40, 10, 0], polegar: [35, -4, 15] };

/* as mãos na caixa: a palma fica no lado, os quatro dedos vão por baixo da borda de baixo e o polegar aperta a face da frente */
export const ABRACA = { indicador: [-5, 56, 83], medio: [10, 88, 80], anelar: [54, 67, 32], minimo: [80, 57, 33], polegar: [0, 6, 87] };
export const DEDOS = Object.freeze({ solta: SOLTA, segura: SEGURA, abraca: ABRACA });
