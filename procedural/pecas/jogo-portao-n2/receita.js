/* jogo-portao-n2 — portão rústico remendado (nível 2): dois mourões, folha de tubos de tons diferentes com diagonal bege e trinco vermelho. Mesmo encaixe dos outros níveis: mourões em x = +-500 e dobradiça no eixo do mourão esquerdo. */
const m = (mm) => mm / 1000;

export const TABELA = {
  passo: 1000,
  mourao_raio: 55, mourao_altura: 860, mourao_ponta: 50,
  travessa_raio: 30, travessa_1_y: 250, travessa_2_y: 600,
  montante_raio: 30, montante_x: 425,
  diagonal_raio: 25,
  trinco_raio: 28, trinco_y: 425, trinco_z: 30, trinco_x_ini: 330,
  trinco_lados: 5,
};

export function derivar(T) {
  const yBaixo = T.travessa_1_y, yAlto = T.travessa_2_y;
  const x0 = -T.montante_x, x1 = T.montante_x;
  const dx = x1 - x0, dy = yAlto - yBaixo;
  return {
    xEsq: -T.passo / 2, xDir: T.passo / 2,
    yMontanteIni: yBaixo - T.travessa_raio, alturaMontante: dy + 2 * T.travessa_raio,
    xTravessaIni: x0 - T.montante_raio / 2, comprimentoTravessa: dx + T.montante_raio,
    diagonal: { x0, y0: yBaixo, comprimento: Math.hypot(dx, dy), graus: (Math.atan2(dy, dx) * 180) / Math.PI },
    trincoComprimento: x1 - T.montante_raio / 2 - T.trinco_x_ini,
  };
}

const P = (nome, forma, tecnica, fazer) => ({ nome, forma, tecnica, fazer });

function partes(T) {
  const D = derivar(T);
  return [
    P('mouraodobradica', 'mourão de 8 lados, raio 55 mm e 860 mm com ponta, reto', 'lathe',
      (A) => A.estaca('mouraodobradica', T.mourao_raio, T.mourao_altura, T.mourao_ponta, 8, [D.xEsq, 0, 0], 'madeira')),
    P('mouraofecho', 'mourão de 8 lados, raio 55 mm e 860 mm com ponta, reto', 'lathe',
      (A) => A.estaca('mouraofecho', T.mourao_raio, T.mourao_altura, T.mourao_ponta, 8, [D.xDir, 0, 0], 'madeira')),
    P('montanteesq', 'tubo vertical de raio 30 mm em x -425, de madeira', 'lathe',
      (A) => A.tubo('montanteesq', T.montante_raio, D.alturaMontante, 6, [-T.montante_x, D.yMontanteIni, 0], 'madeira-clara')),
    P('montantedir', 'tubo vertical de raio 30 mm em x +425, de madeira', 'lathe',
      (A) => A.tubo('montantedir', T.montante_raio, D.alturaMontante, 6, [T.montante_x, D.yMontanteIni, 0], 'madeira-clara')),
    P('travessa1', 'tubo de raio 30 mm entre os montantes em y 250, de madeira clara', 'lathe',
      (A) => A.tubo('travessa1', T.travessa_raio, D.comprimentoTravessa, 5, [D.xTravessaIni, T.travessa_1_y, 0], 'madeira-clara', 'x')),
    P('travessa2', 'tubo de raio 30 mm entre os montantes em y 600, de madeira clara', 'lathe',
      (A) => A.tubo('travessa2', T.travessa_raio, D.comprimentoTravessa, 5, [D.xTravessaIni, T.travessa_2_y, 0], 'madeira-clara', 'x')),
    P('diagonal', 'tubo de raio 25 mm do pé do montante esquerdo ao topo do direito, de madeira clara', 'lathe',
      (A) => A.tubo('diagonal', T.diagonal_raio, D.diagonal.comprimento, 5, [D.diagonal.x0, D.diagonal.y0, 0], 'madeira-clara', 'x', [{ graus: D.diagonal.graus, pivo: [D.diagonal.x0, D.diagonal.y0] }])),
    P('trinco', 'barra vermelha de raio 28 mm na frente do montante direito, em y 425', 'lathe',
      (A) => A.tubo('trinco', T.trinco_raio, D.trincoComprimento, T.trinco_lados, [T.trinco_x_ini, T.trinco_y, T.trinco_z], 'vermelho', 'x')),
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
  'madeira': { tipo: 'liso', cor: '#966A4A' },
  'madeira-clara': { tipo: 'liso', cor: '#C49A72' },
  'vermelho': { tipo: 'liso', cor: '#BE544F' },
};

export const CONTATOS = [{"par": ["diagonal", "montantedir"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.0229}, {"par": ["diagonal", "montanteesq"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.0229}, {"par": ["diagonal", "travessa1"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.0205}, {"par": ["diagonal", "travessa2"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.0229}, {"par": ["montantedir", "mouraofecho"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.0121}, {"par": ["montantedir", "travessa1"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.0273}, {"par": ["montantedir", "travessa2"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.0273}, {"par": ["montantedir", "trinco"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.0146}, {"par": ["montanteesq", "mouraodobradica"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.0121}, {"par": ["montanteesq", "travessa1"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.0273}, {"par": ["montanteesq", "travessa2"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.0273}];

const receita = {
  meta: { nome: 'jogo-portao-n2', desc: "portão rústico com diagonal e trinco vermelho" },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: {
    origem: 'chão, no centro da peça em x e z; y para cima',
    frenteDaPeca: '+z',
    'ancora-encaixe-a': [m(-TABELA.passo / 2), 0, 0],
    'ancora-encaixe-b': [m(TABELA.passo / 2), 0, 0],
    'ancora-dobradica': [m(-TABELA.passo / 2), 0, 0],
  },
  PLANO: {
    categoria: 'moveis',
    objeto: "portão de madeira rústico de 1000 mm, com dois mourões, folha de tubos com diagonal e trinco vermelho",
    referencias: ['rascunho-jogo/GUIA-DE-ESTILO-V2.md'],
    escala: { medida: 'altura do mourão com a ponta', milimetros: 910 },
    partes: partes(TABELA).map(({ nome, forma, tecnica }) => ({ nome, forma, tecnica })),
    criteriosDeReprovacao: ['mourão fora do eixo x = -500', 'quina viva à vista', 'cor fora da paleta', 'âncora fora do chão ou do eixo da cerca'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
