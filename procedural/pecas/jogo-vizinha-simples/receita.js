/* jogo-vizinha-simples: vizinha de fundo do jogo (rascunho fora dos gates, guia de estilo v2). Lote de 18 por 16 m, casa térrea de 8 por 6 m com duas águas, frente em +z. */
import { caixa, aguas, arbusto, paraReceita } from '../../../rascunho-jogo/vizinha-base.js';

export const TABELA = { lote_x: 18000, lote_z: 16000, chao: 100, casa_x0: -4500, casa_x1: 3500, casa_z0: -5500, casa_z1: 500, parede_alt: 2600, beiral: 300, subida: 1600, muro_alt: 800, muro_esp: 200, portao: 800, raio: 60 };

export function derivar(T) {
  const hx = T.lote_x / 2; const hz = T.lote_z / 2; const yT = T.chao + T.parede_alt;
  return { hx, hz, yT, yCume: yT + T.subida };
}

export function itensDaVizinha(T) {
  const D = derivar(T); const y0 = T.chao; const e = T.muro_esp; const ym = y0 + T.muro_alt;
  return [
    caixa('lote', 'grama', [-D.hx, D.hx], [0, y0], [-D.hz, D.hz], { forma: 'gramado do lote de 18 por 16 m, 100 mm de espessura' }),
    caixa('casa', 'bege', [T.casa_x0, T.casa_x1], [y0, D.yT], [T.casa_z0, T.casa_z1], { arr: [[0, 1, 1], [0, 1, -1]], r: T.raio, forma: 'corpo da casa térrea de 8 por 6 m, paredes bege' }),
    aguas('telhado', 'terra', [T.casa_x0 - T.beiral, T.casa_x1 + T.beiral], [T.casa_z0 - T.beiral, T.casa_z1 + T.beiral], D.yT - 20, D.yT + 160, D.yCume),
    caixa('chamine', 'terra', [1500, 2100], [D.yT, D.yCume + 200], [-3200, -2600], { forma: 'chaminé baixa sobre a água de trás' }),
    caixa('porta', 'vermelho', [-500, 500], [y0, y0 + 2100], [T.casa_z1 - 20, T.casa_z1 + 50], { forma: 'placa da porta de 1000 por 2100 mm embutida na fachada' }),
    caixa('janelaA', 'agua-clara', [-3400, -2000], [y0 + 900, y0 + 1900], [T.casa_z1 - 20, T.casa_z1 + 40], { forma: 'placa de janela de 1400 por 1000 mm' }),
    caixa('janelaB', 'agua-clara', [1800, 3200], [y0 + 900, y0 + 1900], [T.casa_z1 - 20, T.casa_z1 + 40], { forma: 'placa de janela de 1400 por 1000 mm' }),
    caixa('caminho', 'pedra-clara', [-450, 450], [y0, y0 + 30], [T.casa_z1, D.hz - e], { forma: 'caminho de pedra da porta ao portão' }),
    caixa('muroFrenteA', 'pedra-clara', [-D.hx, -T.portao], [y0, ym], [D.hz - e, D.hz], { arr: [[0, 1, 1], [0, 1, -1]], r: 50, forma: 'muro baixo da frente, à esquerda do portão' }),
    caixa('muroFrenteB', 'pedra-clara', [T.portao, D.hx], [y0, ym], [D.hz - e, D.hz], { arr: [[0, 1, 1], [0, 1, -1]], r: 50, forma: 'muro baixo da frente, à direita do portão' }),
    caixa('muroEsq', 'pedra-clara', [-D.hx, -D.hx + e], [y0, ym], [-D.hz, D.hz - e], { forma: 'muro baixo da lateral esquerda' }),
    caixa('muroDir', 'pedra-clara', [D.hx - e, D.hx], [y0, ym], [-D.hz, D.hz - e], { forma: 'muro baixo da lateral direita' }),
    caixa('muroFundo', 'pedra-clara', [-D.hx + e, D.hx - e], [y0, ym], [-D.hz, -D.hz + e], { forma: 'muro baixo do fundo' }),
    arbusto('arbustoA', 'folha', -6500, 3000, 700, 1000),
    arbusto('arbustoB', 'folha-escura', 6000, 4200, 800, 1100),
  ];
}

export const MATERIAIS = {
  grama: { tipo: 'liso', cor: '#73985A' }, bege: { tipo: 'liso', cor: '#D3C2A3' }, terra: { tipo: 'liso', cor: '#76583F' },
  vermelho: { tipo: 'liso', cor: '#BE544F' }, 'agua-clara': { tipo: 'liso', cor: '#A7CFD8' }, 'pedra-clara': { tipo: 'liso', cor: '#CFCAC1' },
  folha: { tipo: 'liso', cor: '#4E7A47' }, 'folha-escura': { tipo: 'liso', cor: '#3A5A38' },
};

export default paraReceita({
  nome: 'jogo-vizinha-simples', desc: 'lote de 18 por 16 m com casa térrea simples de duas águas e muro baixo, vizinha de fundo', TABELA, itens: itensDaVizinha(TABELA), materiais: MATERIAIS,
  objeto: 'lote de 18 por 16 m com casa térrea de 8 por 6 m, telhado de duas águas, porta, duas janelas e muro baixo',
  escala: { medida: 'largura da casa', milimetros: 8000 },
  criterios: ['lote diferente de 18 por 16 m', 'cor fora da paleta v2', 'parte aberta ou com interior', 'mais de 1000 triângulos'],
});
