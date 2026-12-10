/* jogo-casa-jogador-tampa — tampa do vão da porta de expansão (rascunho fora dos gates): enche o vão de 1000 por 2200 mm da parede de trás da casa enquanto o cômodo de expansão não existe.
 * Parede creme de 250 mm, faixa de base bege por fora (400 mm de altura sobre o piso, 40 mm) e rodapé bege por dentro (120 mm de altura, 40 mm), nas mesmas medidas da casa.
 * Origem: centro do vão na espessura da parede, no chão; a âncora 'ancora-expansao' coincide com a da casa. Frente +z (lado de dentro da casa). */
import { caixa, paraReceita } from '../../../rascunho-jogo/vizinha-base.js';

export const TABELA = { larg: 1000, alt: 2200, parede: 250, base_esp: 40, base_alt: 300, rodape_alt: 120, rodape_esp: 40, piso: 100 };

export function itens(T) {
  const hx = T.larg / 2; const e = T.parede / 2;
  return [
    caixa('tampa', 'creme', [-hx, hx], [0, T.alt], [-e, e], { forma: 'bloco creme que fecha o vão na espessura da parede' }),
    caixa('base', 'bege', [-hx, hx], [T.piso, T.piso + T.base_alt], [-e - T.base_esp, -e], { forma: 'faixa de base bege por fora, 40 mm' }),
    caixa('rodape', 'bege', [-hx, hx], [T.piso, T.piso + T.rodape_alt], [e, e + T.rodape_esp], { forma: 'rodapé bege por dentro, 40 mm' }),
  ];
}

export const MATERIAIS = { creme: { tipo: 'liso', cor: '#E9E0CE' }, bege: { tipo: 'liso', cor: '#D3C2A3' } };

const receita = paraReceita({
  nome: 'jogo-casa-jogador-tampa', desc: 'tampa do vão da porta de expansão na parede de trás da casa', TABELA, itens: itens(TABELA), materiais: MATERIAIS,
  objeto: 'bloco de parede de 1000 por 2200 por 250 mm com base e rodapé bege, que fecha o vão da expansão', escala: { medida: 'altura', milimetros: 2200 },
  criterios: ['vão diferente de 1000 por 2200 mm', 'cor fora da paleta v2'],
});
receita.TOPO = { origem: 'centro do vão na espessura da parede, no chão; y para cima', frenteDaPeca: '+z', 'ancora-expansao': [0, 0.1, 0, 0] };
export default receita;
