/* jogo-vizinha-chique-2: sobrado bege com andar de madeira, telhado de águas cinza-escuro, garagem aberta à esquerda com carro, piscina girada (5 por 7 m) na frente à direita, caminho de pedra e portões de pedestre e de garagem (rascunho fora dos gates, guia v2). Lote de 20 por 22 m. */
import { caixa, aguas, arbusto, paraReceita } from '../../../rascunho-jogo/vizinha-base.js';

export const TABELA = { lote_x: 20000, lote_z: 22000, chao: 100, andar: 3000, muro_alt: 2000, muro_esp: 250, portao_x0: -8000, portao_x1: -4600, raio: 70 };

/* pórtico da entrada, de casa rica: laje fina de 120 mm sob a sacada, duas colunas revestidas de pedra (base, fuste e capitel), degrau de pedra na porta, duas luminárias presas às colunas e dois vasos com planta */
export function portico(T, zf) {
  const y0 = T.chao; const ylaje = 2830; const out = [];
  out.push(caixa('degrau', 'pedra-clara', [1350, 2850], [y0, y0 + 150], [zf + 60, zf + 700], { arr: [[0, 1, 1]], r: 40, forma: 'degrau de pedra na porta de entrada' }));
  out.push(caixa('lajePortico', 'branco-quente', [800, 3400], [ylaje, ylaje + 120], [zf - 60, zf + 1500], { arr: [[0, 1, 1]], r: 30, forma: 'laje fina do pórtico, sob a sacada' }));
  for (const [x0, x1] of [[1000, 1300], [2900, 3200]]) {
    const z0 = zf + 1100; const z1 = zf + 1400;
    out.push(caixa('colunaBase', 'pedra', [x0 - 40, x1 + 40], [y0, y0 + 200], [z0 - 40, z1 + 40], { arr: [[0, 1, 1], [0, 1, -1]], r: 30, forma: 'base da coluna revestida' }));
    out.push(caixa('colunaFuste', 'pedra-clara', [x0, x1], [y0 + 200, ylaje - 150], [z0, z1], { forma: 'fuste da coluna revestido de pedra clara' }));
    out.push(caixa('colunaCapitel', 'pedra', [x0 - 40, x1 + 40], [ylaje - 150, ylaje], [z0 - 40, z1 + 40], { arr: [[0, -1, 1], [0, -1, -1]], r: 30, forma: 'capitel da coluna' }));
  }
  for (const cx of [1150, 3050]) { /* luminárias presas à frente das colunas, abaixo da laje, onde a câmera as vê */
    const zc = zf + 1400;
    out.push(caixa('luminariaFundo', 'carvao', [cx - 40, cx + 40], [1680, 2000], [zc, zc + 25], { forma: 'chapa de fixação da luminária' }));
    out.push(caixa('luminariaVidro', 'amarelo', [cx - 70, cx + 70], [1740, 1980], [zc + 25, zc + 170], { forma: 'luminária de coluna, vidro aceso' }));
    out.push(caixa('luminariaTampa', 'carvao', [cx - 90, cx + 90], [1980, 2020], [zc + 20, zc + 190], { forma: 'tampa da luminária' }));
  }
  for (const cx of [1050, 3150]) {
    out.push(caixa('vaso', 'telha', [cx - 200, cx + 200], [y0, y0 + 430], [zf + 80, zf + 480], { arr: [[0, 1, 1], [0, 1, -1]], r: 40, forma: 'vaso de barro ao lado da entrada' }));
    out.push(arbusto('plantaVaso', 'folha', cx, zf + 280, 280, 2 * (y0 + 430 + 190)));
  }
  return out;
}

export function itensDaVizinha(T) {
  const hx = T.lote_x / 2; const hz = T.lote_z / 2; const y0 = T.chao; const e = T.muro_esp; const ym = y0 + T.muro_alt;
  const y1 = y0 + T.andar; const y2 = y1 + T.andar; const zf = -3000;
  const pl = { x: [4600, 9600], z: [1300, 8300] };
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
    caixa('portaEntrada', 'madeira-escura', [1500, 2700], [y0, 2300], [zf - 20, zf + 60], { forma: 'porta de entrada sob a varanda' }),
    caixa('janelaT1', 'agua-clara', [4900, 6700], [y0 + 800, y0 + 2300], [zf - 20, zf + 50], { forma: 'janela do térreo' }),
    caixa('janelaA1', 'agua-clara', [-2600, -1000], [y1 + 800, y1 + 2400], [zf - 20, zf + 50], { forma: 'janela do andar' }),
    caixa('janelaA2', 'agua-clara', [1500, 3000], [y1 + 400, y1 + 2600], [zf - 20, zf + 50], { forma: 'porta de vidro para a sacada' }),
    caixa('janelaA3', 'agua-clara', [5200, 6800], [y1 + 800, y1 + 2400], [zf - 20, zf + 50], { forma: 'janela do andar' }),
    caixa('pedraPiscina', 'pedra-clara', pl.x, [y0, y0 + 250], pl.z, { forma: 'borda de pedra da piscina de 5 por 7 m, girada para a frente' }),
    caixa('agua', 'agua', [pl.x[0] + 500, pl.x[1] - 500], [y0 + 250, y0 + 290], [pl.z[0] + 500, pl.z[1] - 500], { forma: 'espelho de água de 4 por 6 m' }),
    caixa('entrada', 'pedra', [-8000, -4600], [y0, y0 + 40], [zf, hz - e], { forma: 'entrada da garagem ao portão' }),
    caixa('muroFrenteA', 'bege', [-hx, T.portao_x0 - 250], [y0, ym], [hz - e, hz], { arr, r: 60, forma: 'muro alto da frente, à esquerda do portão da garagem' }),
    caixa('portao', 'madeira', [T.portao_x0, T.portao_x1], [y0, y0 + 1900], [hz - 160, hz - 80], { forma: 'portão de madeira da garagem' }),
    caixa('pilarPortaoA', 'madeira-escura', [T.portao_x0 - 250, T.portao_x0], [y0, ym + 300], [hz - e, hz], { forma: 'pilar do portão' }),
    caixa('pilarPortaoB', 'madeira-escura', [T.portao_x1, T.portao_x1 + 250], [y0, ym + 300], [hz - e, hz], { forma: 'pilar do portão' }),
    caixa('muroEsq', 'bege', [-hx, -hx + e], [y0, ym], [-hz, hz - e], { forma: 'muro alto esquerdo' }),
    caixa('muroDir', 'bege', [hx - e, hx], [y0, ym], [-hz, hz - e], { forma: 'muro alto direito' }),
    caixa('muroFundo', 'bege', [-hx + e, hx - e], [y0, ym], [-hz, -hz + e], { forma: 'muro alto do fundo' }),
    arbusto('arbusto1', 'folha', 9000, -1000, 700, 1000),
    arbusto('arbusto2', 'folha-escura', 9000, 9600, 650, 900),
    arbusto('arbusto3', 'folha-escura', -1500, 9300, 700, 1000),
    arbusto('arbusto4', 'folha', 9000, 400, 600, 800),
    arbusto('arbusto5', 'folha', -9000, 9500, 650, 900),
    arbusto('arbusto6', 'folha-escura', -2000, 600, 600, 800),
    caixa('laje1', 'pedra-clara', [1550, 2650], [y0, y0 + 50], [-2900, -2050], { forma: 'laje do caminho de pedra da porta ao portão' }),
    caixa('laje2', 'pedra', [1550, 2650], [y0, y0 + 50], [-1450, -600], { forma: 'laje do caminho de pedra da porta ao portão' }),
    caixa('laje3', 'pedra-clara', [1550, 2650], [y0, y0 + 50], [0, 850], { forma: 'laje do caminho de pedra da porta ao portão' }),
    caixa('laje4', 'pedra', [1550, 2650], [y0, y0 + 50], [1450, 2300], { forma: 'laje do caminho de pedra da porta ao portão' }),
    caixa('laje5', 'pedra-clara', [1550, 2650], [y0, y0 + 50], [2900, 3750], { forma: 'laje do caminho de pedra da porta ao portão' }),
    caixa('laje6', 'pedra', [1550, 2650], [y0, y0 + 50], [4350, 5200], { forma: 'laje do caminho de pedra da porta ao portão' }),
    caixa('laje7', 'pedra-clara', [1550, 2650], [y0, y0 + 50], [5800, 6650], { forma: 'laje do caminho de pedra da porta ao portão' }),
    caixa('laje8', 'pedra', [1550, 2650], [y0, y0 + 50], [7250, 8100], { forma: 'laje do caminho de pedra da porta ao portão' }),
    caixa('laje9', 'pedra-clara', [1550, 2650], [y0, y0 + 50], [8700, 9550], { forma: 'laje do caminho de pedra da porta ao portão' }),
    caixa('laje10', 'pedra', [1550, 2650], [y0, y0 + 50], [10150, 11000], { forma: 'laje do caminho de pedra da porta ao portão' }),
    caixa('garagemChao', 'pedra', [-8500, -3000], [y0, y0 + 40], [-9000, zf], { forma: 'piso da garagem aberta' }),
    caixa('garagemFundo', 'bege', [-8500, -3000], [y0, 3000], [-9000, -8700], { forma: 'parede de fundo da garagem' }),
    caixa('garagemEsq', 'bege', [-8500, -8200], [y0, 3000], [-9000, zf], { forma: 'parede lateral da garagem' }),
    caixa('ripa1', 'carvao', [-8500, -2900], [3000, 3150], [-9000, -8850], { forma: 'ripa do pergolado da garagem' }),
    caixa('ripa2', 'carvao', [-8500, -2900], [3000, 3150], [-8400, -8250], { forma: 'ripa do pergolado da garagem' }),
    caixa('ripa3', 'carvao', [-8500, -2900], [3000, 3150], [-7800, -7650], { forma: 'ripa do pergolado da garagem' }),
    caixa('ripa4', 'carvao', [-8500, -2900], [3000, 3150], [-7200, -7050], { forma: 'ripa do pergolado da garagem' }),
    caixa('ripa5', 'carvao', [-8500, -2900], [3000, 3150], [-6600, -6450], { forma: 'ripa do pergolado da garagem' }),
    caixa('ripa6', 'carvao', [-8500, -2900], [3000, 3150], [-6000, -5850], { forma: 'ripa do pergolado da garagem' }),
    caixa('ripa7', 'carvao', [-8500, -2900], [3000, 3150], [-5400, -5250], { forma: 'ripa do pergolado da garagem' }),
    caixa('ripa8', 'carvao', [-8500, -2900], [3000, 3150], [-4800, -4650], { forma: 'ripa do pergolado da garagem' }),
    caixa('ripa9', 'carvao', [-8500, -2900], [3000, 3150], [-4200, -4050], { forma: 'ripa do pergolado da garagem' }),
    caixa('ripa10', 'carvao', [-8500, -2900], [3000, 3150], [-3600, -3450], { forma: 'ripa do pergolado da garagem' }),
    caixa('portaoPed', 'madeira', [1600, 2600], [y0, y0 + 1100], [hz - 160, hz - 80], { forma: 'portão de pedestre de madeira, folha baixa' }),
    caixa('pilarPedA', 'madeira-escura', [1350, 1600], [y0, ym + 300], [hz - e, hz], { forma: 'pilar do portão de pedestre' }),
    caixa('pilarPedB', 'madeira-escura', [2600, 2850], [y0, ym + 300], [hz - e, hz], { forma: 'pilar do portão de pedestre' }),
    caixa('deck', 'madeira-clara', [pl.x[0] - 300, pl.x[0]], [y0, y0 + 160], pl.z, { forma: 'faixa de deck ao lado da piscina' }),
    caixa('muroFrenteB', 'bege', [T.portao_x1 + 250, 1350], [y0, ym], [hz - e, hz], { forma: 'muro alto da frente entre os dois portões' }),
    ...portico(T, zf),
    caixa('muroFrenteC', 'bege', [2850, hx], [y0, ym], [hz - e, hz], { arr, r: 60, forma: 'muro alto da frente, à direita do portão de pedestre' }),
  ];
}

export const MATERIAIS = {
  'grama-clara': { tipo: 'liso', cor: '#9DBB78' }, bege: { tipo: 'liso', cor: '#D3C2A3' }, 'madeira-clara': { tipo: 'liso', cor: '#C49A72' }, madeira: { tipo: 'liso', cor: '#966A4A' },
  'madeira-escura': { tipo: 'liso', cor: '#634632' }, carvao: { tipo: 'liso', cor: '#2C2B2D' }, 'agua-clara': { tipo: 'liso', cor: '#A7CFD8' },
  agua: { tipo: 'liso', cor: '#5A9DB8' }, 'pedra-clara': { tipo: 'liso', cor: '#CFCAC1' }, pedra: { tipo: 'liso', cor: '#9A948A' }, folha: { tipo: 'liso', cor: '#4E7A47' }, 'folha-escura': { tipo: 'liso', cor: '#3A5A38' },
  'branco-quente': { tipo: 'liso', cor: '#F5F2EB' }, amarelo: { tipo: 'liso', cor: '#DDB04E' }, telha: { tipo: 'liso', cor: '#B05E48' },
};

export default paraReceita({
  nome: 'jogo-vizinha-chique-2', desc: 'sobrado bege com andar de madeira, telhado de águas cinza-escuro, garagem à esquerda, piscina à direita e muro alto com portão', TABELA, itens: itensDaVizinha(TABELA), materiais: MATERIAIS,
  objeto: 'lote de 20 por 22 m com sobrado de dois pavimentos, telhado de águas, varanda com sacada, garagem aberta com pergolado, piscina retangular com borda de pedra, caminho de pedra, jardim e muro alto com portão de pedestre e portão da garagem',
  escala: { medida: 'altura do sobrado', milimetros: 7500 },
  criterios: ['lote diferente de 20 por 22 m', 'cor fora da paleta v2', 'piscina sem borda de pedra', 'carro sobre a piscina ou fora da garagem', 'mais de 2000 triângulos'],
});
