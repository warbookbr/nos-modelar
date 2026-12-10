/* jogo-garagem-n1 — cobertura simples em pilares (nível 1, rascunho fora dos gates): piso de pedra, quatro pilares de madeira e telhado de duas águas, aberta nos quatro lados.
 * Mesma pegada, origem e frente dos níveis 2 e 3: 4 por 6 m, origem no centro da base, frente (abertura) em +z. */
import { caixa, aguas, paraReceita } from '../../../rascunho-jogo/vizinha-base.js';

export const TABELA = { larg: 4000, prof: 6000, piso: 50, pilar: 160, pilar_alt: 2450, beiral: 100, cume: 700, raio: 40 };

export function itens(T) {
  const hx = T.larg / 2; const hz = T.prof / 2; const p = T.pilar; const yb = T.piso + T.pilar_alt;
  const pilar = (nome, x0, z0) => caixa(nome, 'madeira', [x0, x0 + p], [T.piso, yb], [z0, z0 + p], { forma: 'pilar quadrado de 160 mm de madeira, num canto' });
  return [
    caixa('piso', 'pedra-clara', [-hx, hx], [0, T.piso], [-hz, hz], { forma: 'piso de pedra de 4 por 6 m e 50 mm' }),
    pilar('pilar', -hx + 20, -hz + 20), pilar('pilar', hx - 20 - p, -hz + 20), pilar('pilar', -hx + 20, hz - 20 - p), pilar('pilar', hx - 20 - p, hz - 20 - p),
    aguas('telhado', 'telha-escura', [-hx, hx], [-hz, hz], yb - 20, yb + T.beiral, yb + T.cume),
  ];
}

export const MATERIAIS = { 'pedra-clara': { tipo: 'liso', cor: '#CFCAC1' }, madeira: { tipo: 'liso', cor: '#966A4A' }, 'telha-escura': { tipo: 'liso', cor: '#86453A' } };

const receita = paraReceita({
  nome: 'jogo-garagem-n1', desc: 'cobertura simples de carro em quatro pilares de madeira, 4 por 6 m', TABELA, itens: itens(TABELA), materiais: MATERIAIS,
  objeto: 'cobertura de carro de 4 por 6 m: piso de pedra, quatro pilares de madeira e telhado de duas águas, aberta', escala: { medida: 'comprimento', milimetros: 6000 },
  criterios: ['pegada diferente de 4 por 6 m', 'pilar fora do canto', 'cor fora da paleta v2', 'mais de 900 triângulos'],
});
receita.TOPO = { origem: 'chão, no centro da pegada de 4 por 6 m; y para cima', frenteDaPeca: '+z', 'ancora-carro': [0, 0.05, 0, 0], 'ancora-entrada': [0, 0, 3, 0] };
export default receita;
