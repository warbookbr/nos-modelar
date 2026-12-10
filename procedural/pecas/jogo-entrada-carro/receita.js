/* jogo-entrada-carro — módulo de 3 por 1 m da entrada de carro (rascunho fora dos gates): laje de pedra de 70 mm com as arestas de cima arredondadas, para encadear em z da garagem ao portão de carro.
 * Origem no centro da base, no chão; frente +z; âncoras de encaixe em z = -0,5 e +0,5. */
import { caixa, paraReceita } from '../../../rascunho-jogo/vizinha-base.js';

export const TABELA = { larg: 3000, prof: 1000, esp: 70, raio: 25 };

export function itens(T) {
  return [caixa('entrada', 'pedra', [-T.larg / 2, T.larg / 2], [0, T.esp], [-T.prof / 2, T.prof / 2], { arr: [[1, 1, 0], [-1, 1, 0]], r: T.raio, forma: 'laje de 3000 por 1000 mm e 70 mm, de pedra, com as arestas longas de cima arredondadas' })];
}

const receita = paraReceita({
  nome: 'jogo-entrada-carro', desc: 'módulo de 3 por 1 m da entrada de carro, em pedra', TABELA, itens: itens(TABELA), materiais: { pedra: { tipo: 'liso', cor: '#9A948A' } },
  objeto: 'laje de pedra de 3 por 1 m e 70 mm, módulo da entrada de carro', escala: { medida: 'largura', milimetros: 3000 }, criterios: ['tamanho diferente de 3 por 1 m', 'quina viva à vista', 'cor fora da paleta v2'],
});
receita.TOPO = { origem: 'chão, no centro da laje em x e z; y para cima', frenteDaPeca: '+z', 'ancora-encaixe-a': [0, 0, -0.5, 0], 'ancora-encaixe-b': [0, 0, 0.5, 0] };
export default receita;
