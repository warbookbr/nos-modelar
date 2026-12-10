/* jogo-cerca-canto — mourão de canto (fim de linha) da cerca do jogo (rascunho, estilo v2 revisado).
 *
 * Um mourão redondo mais alto e mais grosso que o dos módulos, com o eixo em x = 0, z = 0 e a âncora de encaixe no centro do chão. Ele cai no ponto
 * onde o módulo anterior termina (a âncora `ancora-encaixe-b` do módulo, ou a `ancora-encaixe-a` do portão), cobrindo a ponta das travessas. */
const m = (mm) => mm / 1000;

export const TABELA = { mourao_raio: 65, mourao_altura: 950, mourao_ponta: 60, lados: 8 };

export function derivar(T) {
  return { alturaTotal: T.mourao_altura + T.mourao_ponta };
}

export function gerarPassos(T) {
  const passos = [];
  const A = ajudantes(passos);
  A.estaca('mourao', T.mourao_raio, T.mourao_altura, T.mourao_ponta, T.lados, [0, 0, 0], 'madeira');
  return passos;
}

/* Ajudantes: cada parte é um sólido de revolução de poucos lados (lathe), marcado `liso` para as quinas de 45 graus sumirem no sombreado e a tampa
 * ficar viva. O perfil é [raio, posição no eixo]; `em` é o centro da base, e no eixo x a base é a ponta de menor x. */
function ajudantes(passos) {
  let id = 0;
  const rev = (nome, perfil, lados, em, material, eixo = 'y', giro) => {
    id += 1;
    const sel = { origem: { op: 'lathe', id } };
    passos.push(['lathe', { origemId: id, lados, eixo, perfil: perfil.map(([r, p]) => [m(r), m(p)]), em: em.map(m) }]);
    if (giro) passos.push(['rotaciona', { eixo: giro.eixo, graus: giro.graus, pivo: giro.pivo.map(m), sel }]);
    passos.push(['parte', { nome, sel }], ['material', { sel, usa: material }], ['liso', { sel, angulo: 60 }]);
  };
  /* Tubo fechado de raio r e comprimento c. */
  const tubo = (nome, r, c, lados, em, material, eixo = 'y', giro) => rev(nome, [[0, 0], [r, 0], [r, c], [0, c]], lados, em, material, eixo, giro);
  /* Estaca ou mourão: tubo com ponta cônica de altura p. */
  const estaca = (nome, r, c, p, lados, em, material) => rev(nome, [[0, 0], [r, 0], [r, c], [0, c + p]], lados, em, material);
  return { tubo, estaca };
}

export const MATERIAIS = { madeira: { tipo: 'liso', cor: '#B06B3A' } };

const receita = {
  meta: { nome: 'jogo-cerca-canto', desc: 'mourão de canto redondo da cerca de madeira cartoon, um pouco mais alto que o dos módulos' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: {
    origem: 'chão, no eixo do mourão; y para cima',
    frenteDaPeca: '+z',
    'ancora-encaixe': [0, 0, 0],
  },
  PLANO: {
    categoria: 'moveis',
    objeto: 'mourão de canto redondo de 1010 mm de altura com ponteira cônica',
    referencias: ['rascunho-jogo/GUIA-DE-ESTILO-V2.md'],
    escala: { medida: 'altura do mourão com a ponteira', milimetros: 1010 },
    partes: [
      { nome: 'mourao', forma: 'sólido de 8 lados, raio 65 e altura 950 mm com ponteira cônica de 60 mm', tecnica: 'lathe' },
    ],
    criteriosDeReprovacao: ['mais baixo que o mourão do módulo', 'âncora fora do centro do chão', 'quina viva à vista'],
  },
  contatos: [],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
