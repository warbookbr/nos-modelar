/* jogo-cerca-canto-n2 — mourão de canto arrumado (nível 2), reto e mais alto que o dos módulos. */
const m = (mm) => mm / 1000;

export const TABELA = { mourao_meia: 80, mourao_altura: 950, mourao_ponta: 70, lados: 8 };

export function derivar(T) {
  return { alturaTotal: T.mourao_altura + T.mourao_ponta };
}

const P = (nome, forma, tecnica, fazer) => ({ nome, forma, tecnica, fazer });

function partes(T) {
  return [
    P('mourao', 'mourão de 8 lados, raio 80 mm, 950 mm e ponta cônica de 60 mm, reto', 'lathe',
      (A) => A.estaca('mourao', T.mourao_meia, T.mourao_altura, T.mourao_ponta, T.lados, [0, 0, 0], 'madeira-clara')),
  ];
}

export function gerarPassos(T) {
  const passos = [];
  const A = ajudantes(passos);
  for (const p of partes(T)) p.fazer(A);
  return passos;
}

/* Ajudantes: cada parte é um sólido fechado de poucos lados, marcado `liso` para as quinas de 45 graus sumirem no sombreado e as tampas ficarem vivas.
 * `rev` é um sólido de revolução (lathe, perfil [raio, posição no eixo], `em` no centro da base); `ext` extrude em z um contorno [x, y] em mm (anti-horário);
 * `prisma` extrude em y um contorno [x, z]; `cubo` é a caixa. `giros` gira a parte depois de feita: { graus, pivo: [x, y] } em torno de z. */
function ajudantes(passos) {
  let id = 0;
  const fim = (nome, op, campos, material, giros = [], liso = true) => {
    id += 1;
    const sel = { origem: { op, id } };
    passos.push([op, { origemId: id, ...campos }]);
    for (const g of giros) passos.push(['rotaciona', { eixo: 'z', graus: g.graus, pivo: [m(g.pivo[0]), m(g.pivo[1]), 0], sel }]);
    passos.push(['parte', { nome, sel }], ['material', { sel, usa: material }]);
    if (liso) passos.push(['liso', { sel, angulo: 60 }]);
  };
  const rev = (nome, perfil, lados, em, material, eixo = 'y', giros) =>
    fim(nome, 'lathe', { lados, eixo, perfil: perfil.map(([r, p]) => [m(r), m(p)]), em: em.map(m) }, material, giros);
  const tubo = (nome, r, c, lados, em, material, eixo = 'y', giros) => rev(nome, [[0, 0], [r, 0], [r, c], [0, c]], lados, em, material, eixo, giros);
  const estaca = (nome, r, c, p, lados, em, material, giros) => rev(nome, [[0, 0], [r, 0], [r, c], [0, c + p]], lados, em, material, 'y', giros);
  const ext = (nome, pontos, z0, espessura, material, giros) =>
    fim(nome, 'extrusao', { perfil: pontos.map(([x, y]) => [m(x), m(-y)]), altura: m(espessura), eixo: 'z', em: [0, 0, m(z0)] }, material, giros);
  const prisma = (nome, pontos, altura, em, material, giros) =>
    fim(nome, 'extrusao', { perfil: pontos.map(([x, z]) => [m(x), m(z)]), altura: m(altura), em: em.map(m) }, material, giros);
  const cubo = (nome, larg, alt, prof, centro, material, giros) =>
    fim(nome, 'cubo', { larg: m(larg), alt: m(alt), prof: m(prof), em: centro.map(m) }, material, giros, false);
  /* Mourão quadrado de cantos arredondados com capitel: dois sólidos fundidos numa parte só. */
  const mourao3 = (nome, contorno, altura, x, capRaio, capAltura, material) => {
    const a = id + 1, b = id + 2, u = id + 3;
    id += 3;
    passos.push(['extrusao', { origemId: a, perfil: contorno.map(([cx, cz]) => [m(cx + x), m(cz)]), altura: m(altura), em: [0, 0, 0] }]);
    passos.push(['lathe', { origemId: b, lados: 6, eixo: 'y', perfil: [[0, 0], [m(capRaio), 0], [0, m(capAltura)]], em: [m(x), m(altura), 0] }]);
    const sel = { origem: { op: 'unir', id: u } };
    passos.push(['unir', { origemId: u, solidos: [{ origem: { op: 'extrusao', id: a } }, { origem: { op: 'lathe', id: b } }] }]);
    passos.push(['parte', { nome, sel }], ['material', { sel, usa: material }], ['liso', { sel, angulo: 60 }]);
  };
  return { rev, tubo, estaca, ext, prisma, cubo, mourao3 };
}

export const MATERIAIS = {
  'madeira-clara': { tipo: 'liso', cor: '#C49A72' },
};

export const CONTATOS = [];

const receita = {
  meta: { nome: 'jogo-cerca-canto-n2', desc: "mourão de canto rústico" },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: {
    origem: 'chão, no centro da peça em x e z; y para cima',
    frenteDaPeca: '+z',
    'ancora-encaixe': [0, 0, 0, 0],
  },
  PLANO: {
    categoria: 'moveis',
    objeto: "mourão de canto arrumado, de 1020 mm",
    referencias: ['rascunho-jogo/GUIA-DE-ESTILO-V2.md'],
    escala: { medida: 'altura do mourão com a ponta', milimetros: 1020 },
    partes: partes(TABELA).map(({ nome, forma, tecnica }) => ({ nome, forma, tecnica })),
    criteriosDeReprovacao: ['mourão fora do eixo x = -500', 'quina viva à vista', 'cor fora da paleta', 'âncora fora do chão ou do eixo da cerca'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
