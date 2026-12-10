/* jogo-garagem-n2 — garagem de alvenaria aberta (nível 2, rascunho fora dos gates): piso, paredes de fundo e laterais em bege, verga na frente e telhado de duas águas.
 * Mesma pegada, origem e frente dos níveis 1 e 3: 4 por 6 m, origem no centro da base, frente (abertura) em +z. */
import { caixa, aguas, paraReceita } from '../../../rascunho-jogo/vizinha-base.js';

export const TABELA = { larg: 4000, prof: 6000, piso: 50, parede: 250, alt: 2600, verga_alt: 400, cume: 800, raio: 60 };

export function itens(T) {
  const hx = T.larg / 2; const hz = T.prof / 2; const e = T.parede; const arr = [[0, 1, 1], [0, 1, -1]]; const yb = T.alt;
  return [
    caixa('piso', 'pedra-clara', [-hx, hx], [0, T.piso], [-hz, hz], { forma: 'piso de pedra de 4 por 6 m e 50 mm' }),
    caixa('paredes', 'bege', [-hx, hx], [T.piso, yb], [-hz, -hz + e], { arr, r: T.raio, forma: 'parede de fundo, 250 mm' }),
    caixa('paredes', 'bege', [-hx, -hx + e], [T.piso, yb], [-hz + e, hz], { forma: 'parede lateral esquerda' }),
    caixa('paredes', 'bege', [hx - e, hx], [T.piso, yb], [-hz + e, hz], { forma: 'parede lateral direita' }),
    caixa('verga', 'bege', [-hx + e, hx - e], [yb - T.verga_alt, yb], [hz - e, hz], { arr: [[0, -1, 1]], r: 40, forma: 'verga da abertura da frente' }),
    aguas('telhado', 'telha', [-hx, hx], [-hz, hz], yb - 20, yb + 100, yb + T.cume),
  ];
}

export const MATERIAIS = { 'pedra-clara': { tipo: 'liso', cor: '#CFCAC1' }, bege: { tipo: 'liso', cor: '#D3C2A3' }, telha: { tipo: 'liso', cor: '#B05E48' } };

const receita = paraReceita({
  nome: 'jogo-garagem-n2', desc: 'garagem de alvenaria aberta na frente, telhado de duas águas, 4 por 6 m', TABELA, itens: itens(TABELA), materiais: MATERIAIS,
  objeto: 'garagem de alvenaria de 4 por 6 m, aberta em +z, paredes de fundo e laterais, verga e telhado de duas águas', escala: { medida: 'comprimento', milimetros: 6000 },
  criterios: ['pegada diferente de 4 por 6 m', 'frente fechada', 'cor fora da paleta v2', 'mais de 900 triângulos'],
});
receita.TOPO = { origem: 'chão, no centro da pegada de 4 por 6 m; y para cima', frenteDaPeca: '+z', 'ancora-carro': [0, 0.05, 0, 0], 'ancora-entrada': [0, 0, 3, 0] };
export default receita;
