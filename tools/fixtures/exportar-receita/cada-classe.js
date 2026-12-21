/* cada-classe.js — receita geral de prova do exportador de receita (tools/modelar/exportar-receita.test.mjs): uma operação de cada
   classe da tabela. A estrutura de barras (extensão nativa) é pendência, a parte e o sólido são tradução automática e o material dado à
   peça inteira cabe direto. Duas barras soltas de tubo quadrado; só a da frente é nomeada como peça. */
export const PASSOS = [
  ['estruturaDeBarras', {
    nos: [{ nome: 'a', posicao: [0, 0, 0] }, { nome: 'b', posicao: [1000, 0, 0] }, { nome: 'c', posicao: [0, 0, 600] }, { nome: 'd', posicao: [1000, 0, 600] }],
    barras: [{ nome: 'frente', de: 'a', para: 'b' }, { nome: 'tras', de: 'c', para: 'd' }],
    perfil: { tipo: 'tubo-quadrado', lado: 40, parede: 3 },
    densidade: 7850,
  }],
  ['parte', { nome: 'frente', sel: { onde: { conexo: { de: [0.5, 1, 0], dir: [0, -1, 0] } } } }],
  ['material', { usa: 'aco', sel: { grupo: 'frente' } }],
  ['solido', { sel: { grupo: 'frente' } }],
];

export default {
  meta: { nome: 'exportar-receita-cada-classe', desc: 'uma operação de cada classe do exportador de receita' },
  PARAMS: {},
  MATERIAIS: { aco: { tipo: 'liso', cor: '#888888' } },
  PLANO: { partes: [{ nome: 'frente', forma: 'barra de tubo quadrado', tecnica: 'tubo entre dois pontos, prisma do perfil quadrado' }] },
  PASSOS,
};
