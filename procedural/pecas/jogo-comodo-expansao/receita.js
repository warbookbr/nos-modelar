/* jogo-comodo-expansao — cômodo de expansão da casa do jogador (rascunho fora dos gates): 3,5 por 4,5 m, colado à parede de trás da casa, que serve de quarta parede. Piso 'piso', paredes creme com
 * acabamento interno 'parede-interna', base bege por fora, batente de madeira na porta, vão de janela na parede da esquerda (ancora-janela-1, rotY 270, como a janela-2 da casa) e telhado de uma água que cai para trás, por baixo do beiral da casa (o beiral da casa fica a 2700 mm; a
 * face de cima do telhado do cômodo vai de 2680 mm na casa a 2450 mm nos fundos, e o pé-direito vai de 2560 a 2330 mm).
 * Origem: centro da porta em x, face de fora da parede de trás da casa em z, chão em y. O cômodo sai para -z. 'ancora-casa' fica no centro da espessura da parede da casa, igual à 'ancora-expansao' da casa. */
import { caixa, perfilX, paraReceita } from '../../../rascunho-jogo/vizinha-base.js';

export const TABELA = { larg: 3500, prof: 4500, piso: 100, parede: 250, acab: 20, base_esp: 40, base_alt: 400, topo_casa: 2680, topo_fundo: 2450, telha_esp: 120, beiral: 150, vao: 1000, vao_alt: 2200, batente: 80, embute: 40, jan_z: -2250, jan_larg: 1600, jan_alt: 1200, jan_peitoral: 900 };

const alt = (T, z, topo) => { const t = (z + T.prof + T.beiral) / (T.prof + T.beiral); return (T.topo_fundo - T.topo_casa) * (1 - t) + T.topo_casa - topo; };

export function itens(T) {
  const hx = T.larg / 2; const e = T.parede; const a = T.acab;
  /* topo das paredes: 40 mm dentro do telhado */
  const topo = (z) => T.topo_casa - T.telha_esp + T.embute - (T.topo_casa - T.topo_fundo) * (-z) / (T.prof + T.beiral);
  const lado = (nome, mat, x0, x1, z0, z1, furos) => perfilX(nome, mat, [x0, x1], [[z0, T.piso], [z1, T.piso], [z1, topo(z1)], [z0, topo(z0)]], furos);
  const faixa = (x0, x1) => perfilX('base', 'bege', [x0, x1], [[-T.prof - T.base_esp, T.piso], [0, T.piso], [0, T.piso + T.base_alt], [-T.prof - T.base_esp, T.piso + T.base_alt]]); /* faixa de base bege de 400 mm */
  const zf = -T.prof; const zb = -T.prof + e; const v = T.vao / 2; const bt = T.batente;
  const sombra = (z) => topo(z);
  /* vão da janela comum (1600 por 1200 mm, a 900 mm do piso) na parede lateral esquerda, furado de lado a lado na parede e no acabamento */
  const jy0 = T.piso + T.jan_peitoral; const jz0 = T.jan_z - T.jan_larg / 2; const jz1 = T.jan_z + T.jan_larg / 2;
  const furoJ = (x0, x1) => [{ x: [x0 - 100, x1 + 100], y: [jy0, jy0 + T.jan_alt], z: [jz0, jz1] }];
  return [
    caixa('piso', 'piso', [-hx, hx], [0, T.piso], [zf, 0], { forma: 'piso de 3500 por 4500 mm e 100 mm, na altura do piso da casa' }),
    lado('paredes', 'creme', -hx, -hx + e, zf, 0, furoJ(-hx, -hx + e)),
    lado('paredes', 'creme', hx - e, hx, zf, 0),
    caixa('paredes', 'creme', [-hx + e, hx - e], [T.piso, sombra(zf + e / 2)], [zf, zb], { forma: 'parede dos fundos' }),
    lado('acabamento', 'parede-interna', -hx + e, -hx + e + a, zf + e, 0, furoJ(-hx + e, -hx + e + a)),
    lado('acabamento', 'parede-interna', hx - e - a, hx - e, zf + e, 0),
    caixa('acabamento', 'parede-interna', [-hx + e + a, hx - e - a], [T.piso, sombra(zf + e + a / 2)], [zb, zb + a], { forma: 'acabamento interno do fundo' }),
    faixa(-hx - T.base_esp, -hx),
    faixa(hx, hx + T.base_esp),
    caixa('base', 'bege', [-hx, hx], [T.piso, T.piso + T.base_alt], [zf - T.base_esp, zf], { forma: 'faixa de base bege dos fundos' }),
    caixa('batente', 'madeira', [-v, -v + bt], [T.piso, T.vao_alt], [0, e], { forma: 'montante esquerdo do batente, dentro do vão da casa' }),
    caixa('batente', 'madeira', [v - bt, v], [T.piso, T.vao_alt], [0, e], { forma: 'montante direito do batente' }),
    caixa('batente', 'madeira', [-v + bt, v - bt], [T.vao_alt - bt, T.vao_alt], [0, e], { forma: 'travessa do batente' }),
    perfilX('telhado', 'telha', [-hx - T.beiral, hx + T.beiral], [[zf - T.beiral, T.topo_fundo - T.telha_esp], [0, T.topo_casa - T.telha_esp], [0, T.topo_casa], [zf - T.beiral, T.topo_fundo]]),
  ];
}
void alt;

export const MATERIAIS = { piso: { tipo: 'liso', cor: '#C49A72' }, creme: { tipo: 'liso', cor: '#E9E0CE' }, 'parede-interna': { tipo: 'liso', cor: '#E9E0CE' }, bege: { tipo: 'liso', cor: '#D3C2A3' }, madeira: { tipo: 'liso', cor: '#966A4A' }, telha: { tipo: 'liso', cor: '#B05E48' } };

const receita = paraReceita({
  nome: 'jogo-comodo-expansao', desc: 'cômodo de expansão de 3,5 por 4,5 m colado à parede de trás da casa, com telhado de uma água', TABELA, itens: itens(TABELA), materiais: MATERIAIS,
  objeto: 'cômodo de 3,5 por 4,5 m com piso, paredes laterais e de fundo, batente de porta e telhado de uma água; a quarta parede é a da casa', escala: { medida: 'profundidade', milimetros: 4500 },
  criterios: ['pegada diferente de 3,5 por 4,5 m', 'telhado batendo no beiral da casa', 'cor fora da paleta v2'],
});
receita.TOPO = { origem: 'centro da porta em x, face de fora da parede de trás da casa em z, chão em y; o cômodo sai para -z', frenteDaPeca: '+z', 'ancora-casa': [0, 0.1, 0.125, 0], 'ancora-janela-1': [-1.625, 1.0, -2.25, 270] };
export default receita;
