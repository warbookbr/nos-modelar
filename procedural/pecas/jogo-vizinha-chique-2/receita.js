/* jogo-vizinha-chique-2: sobrado bege com andar de madeira, telhado de águas cinza-escuro, garagem à esquerda, piscina na frente à direita (rascunho fora dos gates, guia v2). Lote de 20 por 22 m. */
import { caixa, aguas, arbusto, paraReceita } from '../../../rascunho-jogo/vizinha-base.js';

export const TABELA = { lote_x: 20000, lote_z: 22000, chao: 100, andar: 3000, muro_alt: 2000, muro_esp: 250, portao_x0: -8000, portao_x1: -4600, raio: 70 };

export function itensDaVizinha(T) {
  const hx = T.lote_x / 2; const hz = T.lote_z / 2; const y0 = T.chao; const e = T.muro_esp; const ym = y0 + T.muro_alt;
  const y1 = y0 + T.andar; const y2 = y1 + T.andar; const zf = -3000;
  const pl = { x: [1000, 8000], z: [2500, 7500] };
  const arr = [[0, 1, 1], [0, 1, -1]];
  return [
    caixa('lote', 'grama-clara', [-hx, hx], [0, y0], [-hz, hz], { forma: 'gramado claro do lote de 20 por 22 m' }),
    caixa('terreo', 'bege', [-3000, 7500], [y0, y1], [-9500, zf], { arr, r: T.raio, forma: 'pavimento térreo de 10,5 por 6,5 m' }),
    caixa('andar', 'madeira-clara', [-3000, 7500], [y1, y2], [-9500, zf], { forma: 'pavimento de cima em madeira clara' }),
    aguas('telhado', 'carvao', [-3300, 7800], [-9800, zf + 300], y2 - 20, y2 + 150, y2 + 1400),
    caixa('sacada', 'madeira', [0, 4500], [y1 - 150, y1 + 50], [zf, zf + 1500], { forma: 'laje da sacada do andar, que cobre a varanda' }),
    caixa('guardaCorpo', 'carvao', [0, 4500], [y1 + 50, y1 + 950], [zf + 1400, zf + 1500], { forma: 'guarda-corpo da sacada' }),
    caixa('pilarA', 'madeira-escura', [150, 450], [y0, y1 - 150], [zf + 1100, zf + 1400], { forma: 'pilar da varanda' }),
    caixa('pilarB', 'madeira-escura', [4050, 4350], [y0, y1 - 150], [zf + 1100, zf + 1400], { forma: 'pilar da varanda' }),
    caixa('garagem', 'bege', [-8500, -3000], [y0, 3000], [-9000, zf], { arr, r: T.raio, forma: 'garagem à esquerda, 5,5 m de largura' }),
    aguas('telhadoGaragem', 'carvao', [-8800, -2800], [-9300, zf + 300], 2980, 3150, 4300),
    caixa('portaGaragem', 'carvao', [-7800, -4000], [y0, 2500], [zf - 20, zf + 60], { forma: 'porta de garagem' }),
    caixa('portaEntrada', 'madeira-escura', [1500, 2700], [y0, 2300], [zf - 20, zf + 60], { forma: 'porta de entrada sob a varanda' }),
    caixa('janelaT1', 'agua-clara', [4900, 6700], [y0 + 800, y0 + 2300], [zf - 20, zf + 50], { forma: 'janela do térreo' }),
    caixa('janelaA1', 'agua-clara', [-2600, -1000], [y1 + 800, y1 + 2400], [zf - 20, zf + 50], { forma: 'janela do andar' }),
    caixa('janelaA2', 'agua-clara', [1500, 3000], [y1 + 400, y1 + 2600], [zf - 20, zf + 50], { forma: 'porta de vidro para a sacada' }),
    caixa('janelaA3', 'agua-clara', [5200, 6800], [y1 + 800, y1 + 2400], [zf - 20, zf + 50], { forma: 'janela do andar' }),
    caixa('pedraPiscina', 'pedra-clara', pl.x, [y0, y0 + 250], pl.z, { forma: 'borda de pedra da piscina de 7 por 5 m' }),
    caixa('agua', 'agua', [pl.x[0] + 500, pl.x[1] - 500], [y0 + 250, y0 + 290], [pl.z[0] + 500, pl.z[1] - 500], { forma: 'espelho de água de 6 por 4 m' }),
    caixa('deck', 'madeira-clara', [pl.x[0] - 300, pl.x[0]], [y0, y0 + 160], [pl.z[0], pl.z[1]], { forma: 'faixa de deck ao lado da piscina' }),
    caixa('entrada', 'pedra', [-8000, -4600], [y0, y0 + 40], [zf, hz - e], { forma: 'entrada da garagem ao portão' }),
    caixa('muroFrenteA', 'bege', [-hx, T.portao_x0], [y0, ym], [hz - e, hz], { arr, r: 60, forma: 'muro alto da frente, à esquerda do portão' }),
    caixa('muroFrenteB', 'bege', [T.portao_x1, hx], [y0, ym], [hz - e, hz], { arr, r: 60, forma: 'muro alto da frente, à direita do portão' }),
    caixa('portao', 'madeira', [T.portao_x0, T.portao_x1], [y0, y0 + 1900], [hz - 160, hz - 80], { forma: 'portão de madeira da garagem' }),
    caixa('pilarPortaoA', 'madeira-escura', [T.portao_x0 - 250, T.portao_x0], [y0, ym + 300], [hz - e, hz], { forma: 'pilar do portão' }),
    caixa('pilarPortaoB', 'madeira-escura', [T.portao_x1, T.portao_x1 + 250], [y0, ym + 300], [hz - e, hz], { forma: 'pilar do portão' }),
    caixa('muroEsq', 'bege', [-hx, -hx + e], [y0, ym], [-hz, hz - e], { forma: 'muro alto esquerdo' }),
    caixa('muroDir', 'bege', [hx - e, hx], [y0, ym], [-hz, hz - e], { forma: 'muro alto direito' }),
    caixa('muroFundo', 'bege', [-hx + e, hx - e], [y0, ym], [-hz, -hz + e], { forma: 'muro alto do fundo' }),
    arbusto('arbusto1', 'folha', 9000, -1000, 700, 1000),
    arbusto('arbusto2', 'folha-escura', 9000, 9500, 700, 900),
    arbusto('arbusto3', 'folha-escura', -1500, 9300, 700, 1000),
    arbusto('arbusto4', 'folha', 9000, 400, 600, 800),
    arbusto('arbusto5', 'folha', -9000, 9500, 650, 900),
    arbusto('arbusto6', 'folha-escura', -2000, 600, 600, 800),
  ];
}

export const MATERIAIS = {
  'grama-clara': { tipo: 'liso', cor: '#9DBB78' }, bege: { tipo: 'liso', cor: '#D3C2A3' }, 'madeira-clara': { tipo: 'liso', cor: '#C49A72' }, madeira: { tipo: 'liso', cor: '#966A4A' },
  'madeira-escura': { tipo: 'liso', cor: '#634632' }, carvao: { tipo: 'liso', cor: '#2C2B2D' }, 'agua-clara': { tipo: 'liso', cor: '#A7CFD8' },
  agua: { tipo: 'liso', cor: '#5A9DB8' }, 'pedra-clara': { tipo: 'liso', cor: '#CFCAC1' }, pedra: { tipo: 'liso', cor: '#9A948A' }, folha: { tipo: 'liso', cor: '#4E7A47' }, 'folha-escura': { tipo: 'liso', cor: '#3A5A38' },
};

export default paraReceita({
  nome: 'jogo-vizinha-chique-2', desc: 'sobrado bege com andar de madeira, telhado de águas cinza-escuro, garagem à esquerda, piscina à direita e muro alto com portão', TABELA, itens: itensDaVizinha(TABELA), materiais: MATERIAIS,
  objeto: 'lote de 20 por 22 m com sobrado de dois pavimentos, telhado de águas, varanda com sacada, garagem, piscina retangular com borda de pedra, jardim e muro alto com portão',
  escala: { medida: 'altura do sobrado', milimetros: 7500 },
  criterios: ['lote diferente de 20 por 22 m', 'cor fora da paleta v2', 'piscina sem borda de pedra', 'parte aberta ou com interior', 'mais de 2000 triângulos'],
});
