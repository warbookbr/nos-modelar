/* contornos-da-familia.mjs — os contornos da família carro-lowpoly com os parâmetros do carro de base, para conferir
 * contra as folhas da prancha aprovada:
 *
 *   node tools/modelar/prancha/prancha-contra-contornos.mjs \
 *     --prancha=procedural/pecas/carro-lowpoly-base/referencias/lateral.prancha.mjs \
 *     --contornos=procedural/pecas/carro-lowpoly-base/referencias/contornos-da-familia.mjs
 *
 * Os parâmetros são os que `parametrosDoMotor()` do esqueleto devolve; os seis da ficha que ele não devolve vêm do
 * esqueleto quando ele os tem (pico do teto e moldura da janela) e da tabela da ficha do motor nos outros.
 */
import { contornosDaFamilia, PARAMETROS } from '../../../familias/carro-lowpoly/contornos.js';
import { M, MOLDURA_DA_JANELA, parametrosDoMotor } from './esqueleto.mjs';

/* da ficha do motor, coluna "Carro de base": o que o esqueleto não tem */
const DA_FICHA = { ladosDoArco: 12, ladosDoPneu: 12, afunilamentoDaFrente: 0.08, afunilamentoDaTraseira: 0.05 };

export function parametrosDoCarroDeBase() {
  const doMotor = parametrosDoMotor();
  const todos = { ...doMotor, ...DA_FICHA, picoDoTeto: M.picoDoTeto, molduraDaJanela: MOLDURA_DA_JANELA };
  return { ...Object.fromEntries(PARAMETROS.map((nome) => [nome, todos[nome]])), ombroDoArco: 'nenhum', perfilDaTraseira: 'tres-volumes', cabine: 'simples', portas: 'quatro', janelasDoLado: 'todas', lugares: 'quatro', ombro: 'duplo', teto: 'tres-faces', portaMalas: 'com-quebra', topoDoParaBrisa: 'no-teto', topoDoVidroTraseiro: 'no-teto', fresta: 'nenhuma', paraChoque: 'na-lataria', farois: 'nenhum', lanternas: 'nenhuma', aro: 'liso', cantos: 'chanfro-inteiro', ombroNaFrente: 'afinando' };
}

export default function contornosDoCarroDeBase() {
  return contornosDaFamilia(parametrosDoCarroDeBase());
}
