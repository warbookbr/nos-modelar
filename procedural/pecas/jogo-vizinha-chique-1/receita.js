/* jogo-vizinha-chique-1: sobrado moderno branco, platibanda azul, garagem à direita, piscina na frente à esquerda (rascunho fora dos gates, guia v2). Lote de 20 por 22 m, frente em +z. */
import { caixa, arbusto, paraReceita } from '../../../rascunho-jogo/vizinha-base.js';

export const TABELA = { lote_x: 20000, lote_z: 22000, chao: 100, andar: 3400, platibanda: 450, muro_alt: 2000, muro_esp: 250, portao_x0: 3900, portao_x1: 7000, raio: 70 };

export function itensDaVizinha(T) {
  const hx = T.lote_x / 2; const hz = T.lote_z / 2; const y0 = T.chao; const e = T.muro_esp; const ym = y0 + T.muro_alt;
  const y1 = y0 + T.andar; const y2 = y1 + T.andar; const yp = y2 + T.platibanda; const zf = -2500;
  const pl = { x: [-8500, -1500], z: [2500, 7500] };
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
    caixa('garagem', 'pedra', [3000, 7600], [y0, 3100], [-8500, zf], { arr, r: T.raio, forma: 'garagem à direita, 4,6 m de largura' }),
    caixa('capaGaragem', 'azul-escuro', [2900, 7700], [3100, 3400], [-8600, zf + 150], { forma: 'laje de cobertura da garagem' }),
    caixa('portaGaragem', 'carvao', [3700, 6900], [y0, 2500], [zf - 20, zf + 60], { forma: 'porta de garagem' }),
    caixa('portaEntrada', 'madeira-escura', [-4600, -3400], [y0, 2300], [zf - 20, zf + 60], { forma: 'porta de entrada' }),
    caixa('janelaT1', 'agua-clara', [-6600, -5200], [y0 + 800, y0 + 2300], [zf - 20, zf + 50], { forma: 'janela do térreo' }),
    caixa('janelaT2', 'agua-clara', [-2500, -800], [y0 + 800, y0 + 2300], [zf - 20, zf + 50], { forma: 'janela do térreo' }),
    caixa('janelaA1', 'agua-clara', [-6300, -4600], [y1 + 900, y1 + 2400], [zf - 20, zf + 50], { forma: 'janela do andar' }),
    caixa('janelaA2', 'agua-clara', [-3500, -800], [y1 + 400, y1 + 2600], [zf - 20, zf + 50], { forma: 'porta de vidro para a sacada' }),
    caixa('pedraPiscina', 'pedra-clara', pl.x, [y0, y0 + 250], pl.z, { forma: 'borda de pedra da piscina de 7 por 5 m' }),
    caixa('agua', 'agua', [pl.x[0] + 500, pl.x[1] - 500], [y0 + 250, y0 + 290], [pl.z[0] + 500, pl.z[1] - 500], { forma: 'espelho de água de 6 por 4 m' }),
    caixa('entrada', 'asfalto', [3700, 7100], [y0, y0 + 40], [zf, hz - e], { forma: 'rampa de entrada da garagem ao portão' }),
    caixa('muroFrenteA', 'branco-quente', [-hx, T.portao_x0], [y0, ym], [hz - e, hz], { arr, r: 60, forma: 'muro alto da frente, à esquerda do portão' }),
    caixa('muroFrenteB', 'branco-quente', [T.portao_x1, hx], [y0, ym], [hz - e, hz], { arr, r: 60, forma: 'muro alto da frente, à direita do portão' }),
    caixa('portao', 'carvao', [T.portao_x0, T.portao_x1], [y0, y0 + 1800], [hz - 160, hz - 80], { forma: 'portão da garagem, folha de correr' }),
    caixa('pilarPortaoA', 'azul-escuro', [T.portao_x0 - 250, T.portao_x0], [y0, ym + 300], [hz - e, hz], { forma: 'pilar do portão' }),
    caixa('pilarPortaoB', 'azul-escuro', [T.portao_x1, T.portao_x1 + 250], [y0, ym + 300], [hz - e, hz], { forma: 'pilar do portão' }),
    caixa('muroEsq', 'branco-quente', [-hx, -hx + e], [y0, ym], [-hz, hz - e], { forma: 'muro alto esquerdo' }),
    caixa('muroDir', 'branco-quente', [hx - e, hx], [y0, ym], [-hz, hz - e], { forma: 'muro alto direito' }),
    caixa('muroFundo', 'branco-quente', [-hx + e, hx - e], [y0, ym], [-hz, -hz + e], { forma: 'muro alto do fundo' }),
    arbusto('arbusto1', 'folha', -9000, -1000, 700, 1000),
    arbusto('arbusto2', 'folha-escura', -9000, 9500, 700, 900),
    arbusto('arbusto3', 'folha', -800, -1200, 600, 800),
    arbusto('arbusto4', 'folha-escura', -800, 9300, 700, 1000),
    arbusto('arbusto5', 'folha', 8900, 5500, 700, 1000),
    arbusto('arbusto6', 'folha-escura', 8800, 9300, 650, 900),
    arbusto('arbusto7', 'folha', -5000, 9500, 600, 800),
  ];
}

export const MATERIAIS = {
  grama: { tipo: 'liso', cor: '#73985A' }, 'branco-quente': { tipo: 'liso', cor: '#F5F2EB' }, 'azul-escuro': { tipo: 'liso', cor: '#2E4C80' }, pedra: { tipo: 'liso', cor: '#9A948A' },
  'pedra-clara': { tipo: 'liso', cor: '#CFCAC1' }, carvao: { tipo: 'liso', cor: '#2C2B2D' }, 'madeira-escura': { tipo: 'liso', cor: '#634632' }, 'agua-clara': { tipo: 'liso', cor: '#A7CFD8' },
  agua: { tipo: 'liso', cor: '#5A9DB8' }, asfalto: { tipo: 'liso', cor: '#4D5055' }, folha: { tipo: 'liso', cor: '#4E7A47' }, 'folha-escura': { tipo: 'liso', cor: '#3A5A38' },
};

export default paraReceita({
  nome: 'jogo-vizinha-chique-1', desc: 'sobrado moderno branco com platibanda azul, garagem, piscina à esquerda e muro alto com portão', TABELA, itens: itensDaVizinha(TABELA), materiais: MATERIAIS,
  objeto: 'lote de 20 por 22 m com sobrado de dois pavimentos, telhado plano com platibanda, sacada, garagem, piscina retangular com borda de pedra, jardim e muro alto com portão',
  escala: { medida: 'altura do sobrado', milimetros: 7300 },
  criterios: ['lote diferente de 20 por 22 m', 'cor fora da paleta v2', 'piscina sem borda de pedra', 'parte aberta ou com interior', 'mais de 2000 triângulos'],
});
