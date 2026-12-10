/* jogo-vizinha-chique-1: sobrado moderno branco, platibanda azul, garagem à direita, piscina na frente ao centro, girada (5 por 7 m), caminho de pedra, portão de pedestre e portão da garagem aberta com carro (rascunho fora dos gates, guia v2). Lote de 20 por 22 m, frente em +z. */
import { caixa, arbusto, paraReceita } from '../../../rascunho-jogo/vizinha-base.js';

export const TABELA = { lote_x: 20000, lote_z: 22000, chao: 100, andar: 3400, platibanda: 450, muro_alt: 2000, muro_esp: 250, portao_x0: 3900, portao_x1: 7000, raio: 70 };

export function itensDaVizinha(T) {
  const hx = T.lote_x / 2; const hz = T.lote_z / 2; const y0 = T.chao; const e = T.muro_esp; const ym = y0 + T.muro_alt;
  const y1 = y0 + T.andar; const y2 = y1 + T.andar; const yp = y2 + T.platibanda; const zf = -2500;
  const pl = { x: [-2300, 2700], z: [2000, 9000] };
  const arr = [[0, 1, 1], [0, 1, -1]];
  return [
    caixa('lote', 'grama', [-hx, hx], [0, y0], [-hz, hz], { forma: 'gramado do lote de 20 por 22 m' }),
    caixa('terreo', 'branco-quente', [-7000, 3000], [y0, y1], [-9500, zf], { forma: 'pavimento térreo de 10 por 7 m' }),
    caixa('andar', 'branco-quente', [-7000, 0], [y1, y2], [-9500, zf], { arr, r: T.raio, forma: 'pavimento de cima de 7 por 7 m, recuado para deixar a sacada' }),
    caixa('platibandaFrente', 'azul-escuro', [-7150, 150], [y2, yp], [zf - 150, zf + 150], { forma: 'platibanda da frente' }),
    caixa('platibandaFundo', 'azul-escuro', [-7150, 150], [y2, yp], [-9650, -9350], { forma: 'platibanda do fundo' }),
    caixa('platibandaEsq', 'azul-escuro', [-7150, -6850], [y2, yp], [-9350, zf - 150], { forma: 'platibanda da esquerda' }),
    caixa('platibandaDir', 'azul-escuro', [-150, 150], [y2, yp], [-9350, zf - 150], { forma: 'platibanda da direita' }),
    caixa('capaTerreo', 'azul-escuro', [0, 3150], [y1, y1 + 180], [-9500, zf + 150], { forma: 'cobertura da sacada com borda azul' }),
    caixa('guardaCorpo', 'agua-clara', [0, 3150], [y1 + 180, y1 + 1000], [zf + 50, zf + 150], { forma: 'guarda-corpo de vidro da sacada' }),
    caixa('portaEntrada', 'madeira-escura', [-4600, -3400], [y0, 2300], [zf - 20, zf + 60], { forma: 'porta de entrada' }),
    caixa('janelaT1', 'agua-clara', [-6600, -5200], [y0 + 800, y0 + 2300], [zf - 20, zf + 50], { forma: 'janela do térreo' }),
    caixa('janelaT2', 'agua-clara', [-2500, -800], [y0 + 800, y0 + 2300], [zf - 20, zf + 50], { forma: 'janela do térreo' }),
    caixa('janelaA1', 'agua-clara', [-6300, -4600], [y1 + 900, y1 + 2400], [zf - 20, zf + 50], { forma: 'janela do andar' }),
    caixa('janelaA2', 'agua-clara', [-3500, -800], [y1 + 400, y1 + 2600], [zf - 20, zf + 50], { forma: 'porta de vidro para a sacada' }),
    caixa('pedraPiscina', 'pedra-clara', pl.x, [y0, y0 + 250], pl.z, { forma: 'borda de pedra da piscina de 5 por 7 m, girada para a frente' }),
    caixa('agua', 'agua', [pl.x[0] + 500, pl.x[1] - 500], [y0 + 250, y0 + 290], [pl.z[0] + 500, pl.z[1] - 500], { forma: 'espelho de água de 4 por 6 m' }),
    caixa('entrada', 'asfalto', [3700, 7100], [y0, y0 + 40], [zf, hz - e], { forma: 'rampa de entrada da garagem ao portão' }),
    caixa('portao', 'carvao', [T.portao_x0, T.portao_x1], [y0, y0 + 1800], [hz - 160, hz - 80], { forma: 'portão da garagem, folha de correr' }),
    caixa('pilarPortaoA', 'azul-escuro', [T.portao_x0 - 250, T.portao_x0], [y0, ym + 300], [hz - e, hz], { forma: 'pilar do portão' }),
    caixa('pilarPortaoB', 'azul-escuro', [T.portao_x1, T.portao_x1 + 250], [y0, ym + 300], [hz - e, hz], { forma: 'pilar do portão' }),
    caixa('muroEsq', 'branco-quente', [-hx, -hx + e], [y0, ym], [-hz, hz - e], { forma: 'muro alto esquerdo' }),
    caixa('muroDir', 'branco-quente', [hx - e, hx], [y0, ym], [-hz, hz - e], { forma: 'muro alto direito' }),
    caixa('muroFundo', 'branco-quente', [-hx + e, hx - e], [y0, ym], [-hz, -hz + e], { forma: 'muro alto do fundo' }),
    arbusto('arbusto1', 'folha', -9000, -1000, 700, 1000),
    arbusto('arbusto2', 'folha-escura', -9000, 9500, 700, 900),
    arbusto('arbusto3', 'folha', -800, -1200, 600, 800),
    arbusto('arbusto4', 'folha-escura', -6200, 9300, 700, 1000),
    arbusto('arbusto5', 'folha', 8900, 5500, 700, 1000),
    arbusto('arbusto6', 'folha-escura', 8800, 9300, 650, 900),
    arbusto('arbusto7', 'folha', -7500, 9500, 600, 800),
    caixa('laje1', 'pedra-clara', [-4550, -3450], [y0, y0 + 50], [-2200, -1350], { forma: 'laje do caminho de pedra da porta ao portão' }),
    caixa('laje2', 'pedra', [-4550, -3450], [y0, y0 + 50], [-750, 100], { forma: 'laje do caminho de pedra da porta ao portão' }),
    caixa('laje3', 'pedra-clara', [-4550, -3450], [y0, y0 + 50], [700, 1550], { forma: 'laje do caminho de pedra da porta ao portão' }),
    caixa('laje4', 'pedra', [-4550, -3450], [y0, y0 + 50], [2150, 3000], { forma: 'laje do caminho de pedra da porta ao portão' }),
    caixa('laje5', 'pedra-clara', [-4550, -3450], [y0, y0 + 50], [3600, 4450], { forma: 'laje do caminho de pedra da porta ao portão' }),
    caixa('laje6', 'pedra', [-4550, -3450], [y0, y0 + 50], [5050, 5900], { forma: 'laje do caminho de pedra da porta ao portão' }),
    caixa('laje7', 'pedra-clara', [-4550, -3450], [y0, y0 + 50], [6500, 7350], { forma: 'laje do caminho de pedra da porta ao portão' }),
    caixa('laje8', 'pedra', [-4550, -3450], [y0, y0 + 50], [7950, 8800], { forma: 'laje do caminho de pedra da porta ao portão' }),
    caixa('laje9', 'pedra-clara', [-4550, -3450], [y0, y0 + 50], [9400, 10250], { forma: 'laje do caminho de pedra da porta ao portão' }),
    caixa('garagemChao', 'pedra', [3000, 7600], [y0, y0 + 40], [-8500, zf], { forma: 'piso da garagem aberta' }),
    caixa('garagemFundo', 'pedra', [3000, 7600], [y0, 3100], [-8500, -8200], { forma: 'parede de fundo da garagem' }),
    caixa('garagemEsq', 'pedra', [3000, 3300], [y0, 3100], [-8500, zf], { forma: 'parede lateral da garagem, colada ao sobrado' }),
    caixa('garagemPilar', 'pedra', [7300, 7600], [y0, 2950], [zf - 300, zf], { forma: 'pilar da frente da garagem' }),
    caixa('garagemPilarFundo', 'pedra', [7300, 7600], [y0, 2950], [-8500, -8200], { forma: 'pilar do fundo da garagem' }),
    caixa('garagemViga', 'azul-escuro', [7300, 7700], [2950, 3100], [-8600, zf + 100], { forma: 'viga lateral do pergolado da garagem' }),
    caixa('ripa1', 'azul-escuro', [2900, 7700], [3100, 3250], [-8500, -8350], { forma: 'ripa do pergolado da garagem' }),
    caixa('ripa2', 'azul-escuro', [2900, 7700], [3100, 3250], [-7880, -7730], { forma: 'ripa do pergolado da garagem' }),
    caixa('ripa3', 'azul-escuro', [2900, 7700], [3100, 3250], [-7260, -7110], { forma: 'ripa do pergolado da garagem' }),
    caixa('ripa4', 'azul-escuro', [2900, 7700], [3100, 3250], [-6640, -6490], { forma: 'ripa do pergolado da garagem' }),
    caixa('ripa5', 'azul-escuro', [2900, 7700], [3100, 3250], [-6020, -5870], { forma: 'ripa do pergolado da garagem' }),
    caixa('ripa6', 'azul-escuro', [2900, 7700], [3100, 3250], [-5400, -5250], { forma: 'ripa do pergolado da garagem' }),
    caixa('ripa7', 'azul-escuro', [2900, 7700], [3100, 3250], [-4780, -4630], { forma: 'ripa do pergolado da garagem' }),
    caixa('ripa8', 'azul-escuro', [2900, 7700], [3100, 3250], [-4160, -4010], { forma: 'ripa do pergolado da garagem' }),
    caixa('ripa9', 'azul-escuro', [2900, 7700], [3100, 3250], [-3540, -3390], { forma: 'ripa do pergolado da garagem' }),
    caixa('ripa10', 'azul-escuro', [2900, 7700], [3100, 3250], [-2920, -2770], { forma: 'ripa do pergolado da garagem' }),
    caixa('portaoPed', 'carvao', [-4500, -3500], [y0, y0 + 1100], [hz - 160, hz - 80], { forma: 'portão de pedestre, folha baixa' }),
    caixa('pilarPedA', 'azul-escuro', [-4750, -4500], [y0, ym + 300], [hz - e, hz], { forma: 'pilar do portão de pedestre' }),
    caixa('pilarPedB', 'azul-escuro', [-3500, -3250], [y0, ym + 300], [hz - e, hz], { forma: 'pilar do portão de pedestre' }),
    caixa('muroFrenteA', 'branco-quente', [-hx, -4750], [y0, ym], [hz - e, hz], { arr, r: 60, forma: 'muro alto da frente, à esquerda do portão de pedestre' }),
    caixa('muroFrenteB', 'branco-quente', [-3250, T.portao_x0 - 250], [y0, ym], [hz - e, hz], { forma: 'muro alto da frente entre os dois portões' }),
    caixa('muroFrenteC', 'branco-quente', [T.portao_x1 + 250, hx], [y0, ym], [hz - e, hz], { arr, r: 60, forma: 'muro alto da frente, à direita do portão da garagem' }),
  ];
}

export const MATERIAIS = {
  grama: { tipo: 'liso', cor: '#73985A' }, 'branco-quente': { tipo: 'liso', cor: '#F5F2EB' }, 'azul-escuro': { tipo: 'liso', cor: '#2E4C80' }, pedra: { tipo: 'liso', cor: '#9A948A' },
  'pedra-clara': { tipo: 'liso', cor: '#CFCAC1' }, carvao: { tipo: 'liso', cor: '#2C2B2D' }, 'madeira-escura': { tipo: 'liso', cor: '#634632' }, 'agua-clara': { tipo: 'liso', cor: '#A7CFD8' },
  agua: { tipo: 'liso', cor: '#5A9DB8' }, asfalto: { tipo: 'liso', cor: '#4D5055' }, folha: { tipo: 'liso', cor: '#4E7A47' }, 'folha-escura': { tipo: 'liso', cor: '#3A5A38' },
};

export default paraReceita({
  nome: 'jogo-vizinha-chique-1', desc: 'sobrado moderno branco com platibanda azul, garagem, piscina à esquerda e muro alto com portão', TABELA, itens: itensDaVizinha(TABELA), materiais: MATERIAIS,
  objeto: 'lote de 20 por 22 m com sobrado de dois pavimentos, telhado plano com platibanda, sacada, garagem aberta com pergolado, piscina retangular com borda de pedra, jardim e muro alto com portão',
  escala: { medida: 'altura do sobrado', milimetros: 7300 },
  criterios: ['lote diferente de 20 por 22 m', 'cor fora da paleta v2', 'piscina sem borda de pedra', 'carro sobre a piscina ou fora da garagem', 'mais de 2000 triângulos'],
});
