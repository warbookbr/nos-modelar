/* jogo-garagem-n3 — garagem fechada com portão (nível 3, rascunho fora dos gates): as paredes do nível 2, mais a parede da frente com a abertura fechada por um portão de ripas de carvão
 * e telhado de duas águas com cumeeira mais alta. Mesma pegada, origem e frente dos níveis 1 e 2: 4 por 6 m, origem no centro da base, frente (portão) em +z. */
import { caixa, aguas, paraReceita } from '../../../rascunho-jogo/vizinha-base.js';

export const TABELA = { larg: 4000, prof: 6000, piso: 50, parede: 250, alt: 2700, vao: 3000, vao_alt: 2300, cume: 900, nervuras: 5, raio: 60 };

export function itens(T) {
  const hx = T.larg / 2; const hz = T.prof / 2; const e = T.parede; const arr = [[0, 1, 1], [0, 1, -1]]; const yb = T.alt; const v = T.vao / 2;
  const nerv = Array.from({ length: T.nervuras }, (_, k) => caixa('nervuras', 'cinza-cubo', [-v + 60, v - 60], [T.piso + 250 + k * ((T.vao_alt - 500) / (T.nervuras - 1)), T.piso + 250 + k * ((T.vao_alt - 500) / (T.nervuras - 1)) + 70], [hz - 70, hz - 30], { forma: 'nervura horizontal do portão' }));
  return [
    caixa('piso', 'pedra-clara', [-hx, hx], [0, T.piso], [-hz, hz], { forma: 'piso de pedra de 4 por 6 m e 50 mm' }),
    caixa('paredes', 'creme', [-hx, hx], [T.piso, yb], [-hz, -hz + e], { arr, r: T.raio, forma: 'parede de fundo, 250 mm' }),
    caixa('paredes', 'creme', [-hx, -hx + e], [T.piso, yb], [-hz + e, hz - e], { forma: 'parede lateral esquerda' }),
    caixa('paredes', 'creme', [hx - e, hx], [T.piso, yb], [-hz + e, hz - e], { forma: 'parede lateral direita' }),
    caixa('paredes', 'creme', [-hx, -v], [T.piso, yb], [hz - e, hz], { forma: 'parede da frente, à esquerda do portão' }),
    caixa('paredes', 'creme', [v, hx], [T.piso, yb], [hz - e, hz], { forma: 'parede da frente, à direita do portão' }),
    caixa('verga', 'creme', [-v, v], [T.piso + T.vao_alt, yb], [hz - e, hz], { forma: 'verga sobre o portão' }),
    caixa('portao', 'carvao', [-v + 20, v - 20], [T.piso, T.piso + T.vao_alt], [hz - 130, hz - 90], { forma: 'folha do portão, de carvão' }),
    ...nerv,
    aguas('telhado', 'telha-escura', [-hx, hx], [-hz, hz], yb - 20, yb + 100, yb + T.cume),
  ];
}

export const MATERIAIS = { 'pedra-clara': { tipo: 'liso', cor: '#CFCAC1' }, creme: { tipo: 'liso', cor: '#E9E0CE' }, carvao: { tipo: 'liso', cor: '#2C2B2D' }, 'cinza-cubo': { tipo: 'liso', cor: '#B8BCC2' }, 'telha-escura': { tipo: 'liso', cor: '#86453A' } };

const receita = paraReceita({
  nome: 'jogo-garagem-n3', desc: 'garagem fechada com portão de carvão, telhado de duas águas, 4 por 6 m', TABELA, itens: itens(TABELA), materiais: MATERIAIS,
  objeto: 'garagem fechada de 4 por 6 m com portão de carvão e nervuras na frente (+z) e telhado de duas águas', escala: { medida: 'comprimento', milimetros: 6000 },
  criterios: ['pegada diferente de 4 por 6 m', 'frente aberta', 'cor fora da paleta v2', 'mais de 900 triângulos'],
});
receita.TOPO = { origem: 'chão, no centro da pegada de 4 por 6 m; y para cima', frenteDaPeca: '+z', 'ancora-carro': [0, 0.05, 0, 0], 'ancora-entrada': [0, 0, 3, 0] };
export default receita;
