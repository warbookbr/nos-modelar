/* A linha de cada porta do carro realista cai inteira na chapa, nos tamanhos vizinhos de cada perfil. Só o contorno e o campo, sem malha.
 * ---
 * defeito: linha da porta que sai da lataria num tamanho que o contrato aceita: o carro com portas quebra ao ser feito, e o inteiro perde um pedaço da linha sem aviso
 * escopo: [procedural/familias/carro-lowpoly/realista-contornos.js, procedural/familias/carro-lowpoly/realista-campo.js]
 * camada: rapido
 * teto: 24
 * origem: em 2026-12-30 o vizinho 7 do sedã alto quebrou, com um toco em pé de 61 mm tomado pela borda da janela
 * prova: procedural/familias/carro-lowpoly/realista-linhas.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { esqueletoDaFamilia } from './contornos.js';
import { parametrosDoCarro } from './index.js';
import { campoDoCarro, noCaminho } from './realista-campo.js';
import { contornosDoLado } from './realista-contornos.js';

const VARIAM = ['comprimento', 'largura', 'altura', 'entreEixos', 'comprimentoDoTeto', 'inclinacaoDoParaBrisa', 'alturaDaCintura', 'diametroPneu'];
/* o mesmo sorteio do comando `vizinhos`, para o número daqui ser o de lá */
const sorteio = (n) => { let x = (n * 2654435761) >>> 0; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 2 ** 32; }; };
function vizinho(perfil, n) {
  const [base, dado] = [parametrosDoCarro({ perfil }), sorteio(n + 1)];
  for (let i = 0; i < 200; i += 1) {
    const m = Object.fromEntries(VARIAM.map((nome) => [nome, Number((base[nome] * (0.93 + 0.14 * dado())).toPrecision(5))]));
    try { return parametrosDoCarro({ perfil, detalhe: 'realista', construcao: 'interior', farol: 'regua', ...m }); } catch { /* o contrato recusou: outro sorteio */ }
  }
  throw new Error(`nenhum vizinho ${n} de ${perfil} aceito`);
}
/** Os pontos da linha das portas que não caem na chapa, em `[porta, z, y]`. */
export function foraDaChapa(parametros) {
  const E = esqueletoDaFamilia(parametros);
  const C = campoDoCarro(E);
  return Object.entries(contornosDoLado(E, 1).portas).flatMap(([nome, linha]) => linha
    .filter(([z, y]) => !noCaminho(C.carro, [E.A.meiaLargura + 80, y, z], [0, y, z])).map(([z, y]) => [nome, Math.round(z), Math.round(y)]));
}

describe('a linha das portas do carro realista', () => {
  it.each(['base', 'compacto', 'alto', 'baixo', 'grande', 'hatch', 'suv', 'suv-curto', 'suv-longo'])('cai na chapa nos vizinhos de %s', (perfil) => {
    const fora = [];
    for (let n = 0; n < 20; n += 1) { const f = foraDaChapa(vizinho(perfil, n)); if (f.length) fora.push([n, f.length, ...f[0]]); }
    expect(fora).toEqual([]);
  });
});
