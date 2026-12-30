/* vizinhos-do-realista.mjs — o carro número `n` em volta de um perfil do realista: as oito medidas livres sorteadas a até 7%, com o sorteio do comando `vizinhos` do
   banco de provas, para o número daqui ser o de lá. O pedido que o contrato recusa é sorteado de novo. */
import { parametrosDoCarro } from './index.js';

const VARIAM = ['comprimento', 'largura', 'altura', 'entreEixos', 'comprimentoDoTeto', 'inclinacaoDoParaBrisa', 'alturaDaCintura', 'diametroPneu'];
const sorteio = (n) => { let x = (n * 2654435761) >>> 0; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 2 ** 32; }; };
/** Os parâmetros do vizinho `n` do `perfil`. */
export function vizinho(perfil, n) {
  const [base, dado] = [parametrosDoCarro({ perfil }), sorteio(n + 1)];
  for (let i = 0; i < 200; i += 1) {
    const m = Object.fromEntries(VARIAM.map((nome) => [nome, Number((base[nome] * (0.93 + 0.14 * dado())).toPrecision(5))]));
    try { return parametrosDoCarro({ perfil, detalhe: 'realista', construcao: 'interior', farol: 'regua', ...m }); } catch { /* o contrato recusou: outro sorteio */ }
  }
  throw new Error(`nenhum vizinho ${n} de ${perfil} aceito`);
}
