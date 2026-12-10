/* jogo-portao-n3 — portão da cerquinha branca (nível 3): dois mourões quadrados com capitel, dois trilhos, três ripas de topo arredondado e trinco discreto. Mesmo encaixe dos outros níveis: mourões em x = +-500 e dobradiça no eixo do mourão esquerdo. */
const m = (mm) => mm / 1000;

export const TABELA = {
  passo: 1000,
  mourao_meia: 70, mourao_corte: 24, mourao_altura: 760, capitel_raio: 70, capitel_altura: 50,
  trilho_alt: 90, trilho_esp: 40, trilho_z: -10, trilho_1_y: 150, trilho_2_y: 430,
  ripa_meia: 45, ripa_quantidade: 4, ripa_esp: 40, ripa_corpo: 610, ripa_arredonda: 35, ripa_z: 10,
  trinco_larg: 60, trinco_alt: 80, trinco_esp: 20, trinco_y: 300,
};

export function derivar(T) {
  const xEsq = -T.passo / 2, xDir = T.passo / 2;
  const xIni = xEsq + T.mourao_meia, xFim = xDir - T.mourao_meia; /* a folha vai de face a face dos mourões */
  const livre = xFim - xIni;
  const folga = (livre - T.ripa_quantidade * 2 * T.ripa_meia) / (T.ripa_quantidade + 1);
  const ripasX = Array.from({ length: T.ripa_quantidade }, (_, i) => xIni + folga * (i + 1) + T.ripa_meia * (2 * i + 1));
  const s = T.mourao_meia, c = T.mourao_corte;
  const mourao = [[-s + c, -s], [s - c, -s], [s, -s + c], [s, s - c], [s - c, s], [-s + c, s], [-s, s - c], [-s, -s + c]];
  return { xEsq, xDir, xIni, xFim, comprimento: livre, ripasX, mourao };
}

const P = (nome, forma, tecnica, fazer) => ({ nome, forma, tecnica, fazer });

function partes(T) {
  const D = derivar(T);
  const h = T.ripa_meia, k = T.ripa_arredonda, top = T.ripa_corpo + k;
  const ripa = (x) => [[x - h, 0], [x + h, 0], [x + h, T.ripa_corpo], [x + h / 2, top], [x - h / 2, top], [x - h, T.ripa_corpo]];
  const mourao = (nome, x, cap) => [
    P(nome, 'mourão quadrado de 140 mm com os quatro cantos arredondados, 760 mm de altura', 'extrusao',
      (A) => A.prisma(nome, D.mourao.map(([u, z]) => [u + x, z]), T.mourao_altura, [0, 0, 0], 'branco-quente')),
    P(cap, 'capitel arredondado de seis lados, raio 70 mm e 50 mm, no topo do mourão', 'lathe',
      (A) => A.rev(cap, [[0, 0], [T.capitel_raio, 0], [0, T.capitel_altura]], 6, [x, T.mourao_altura, 0], 'branco-quente')),
  ];
  const trilho = (nome, y) => P(nome, 'trilho plano de 90 por 40 mm entre as faces dos mourões', 'cubo',
    (A) => A.cubo(nome, D.comprimento, T.trilho_alt, T.trilho_esp, [(D.xIni + D.xFim) / 2, y, T.trilho_z], 'branco-quente'));
  return [
    ...mourao('mouraodobradica', D.xEsq, 'capesq'),
    ...mourao('mouraofecho', D.xDir, 'capdir'),
    trilho('trilho1', T.trilho_1_y),
    trilho('trilho2', T.trilho_2_y),
    ...D.ripasX.map((x, i) => P(`ripa${i + 1}`, 'ripa branca de 90 por 40 mm e 640 mm com topo arredondado', 'extrusao',
      (A) => A.ext(`ripa${i + 1}`, ripa(x), T.ripa_z, T.ripa_esp, 'branco-quente'))),
    P('trinco', 'trinco discreto de 60 por 80 por 20 mm, cinza escuro, na frente da ripa do fecho', 'cubo',
      (A) => A.cubo('trinco', T.trinco_larg, T.trinco_alt, T.trinco_esp, [D.ripasX[T.ripa_quantidade - 1], T.trinco_y, T.ripa_z + T.ripa_esp + T.trinco_esp / 2], 'carvao')),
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
  'branco-quente': { tipo: 'liso', cor: '#F5F2EB' },
  'carvao': { tipo: 'liso', cor: '#2C2B2D' },
};

export const CONTATOS = [{"par": ["ripa1", "trilho2"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}, {"par": ["ripa2", "trilho2"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}, {"par": ["ripa3", "trilho2"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}, {"par": ["ripa4", "trilho2"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}, {"par": ["capdir", "mouraofecho"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}, {"par": ["capesq", "mouraodobradica"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}, {"par": ["mouraodobradica", "trilho1"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}, {"par": ["mouraodobradica", "trilho2"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}, {"par": ["mouraofecho", "trilho1"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}, {"par": ["mouraofecho", "trilho2"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}, {"par": ["ripa1", "trilho1"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}, {"par": ["ripa2", "trilho1"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}, {"par": ["ripa3", "trilho1"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}, {"par": ["ripa4", "trilho1"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}, {"par": ["ripa4", "trinco"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}];

const receita = {
  meta: { nome: 'jogo-portao-n3', desc: "portão da cerquinha branca com trinco discreto" },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: {
    origem: 'chão, no centro da peça em x e z; y para cima',
    frenteDaPeca: '+z',
    'ancora-encaixe-a': [m(-TABELA.passo / 2), 0, 0, 0],
    'ancora-encaixe-b': [m(TABELA.passo / 2), 0, 0, 0],
    'ancora-dobradica': [m(-TABELA.passo / 2), 0, 0, 0],
  },
  PLANO: {
    categoria: 'moveis',
    objeto: "portão da cerquinha branca de 1000 mm, com dois mourões quadrados, folha de ripas e trinco discreto",
    referencias: ['rascunho-jogo/GUIA-DE-ESTILO-V2.md'],
    escala: { medida: 'altura do mourão com a ponta', milimetros: 810 },
    partes: partes(TABELA).map(({ nome, forma, tecnica }) => ({ nome, forma, tecnica })),
    criteriosDeReprovacao: ['mourão fora do eixo x = -500', 'quina viva à vista', 'cor fora da paleta', 'âncora fora do chão ou do eixo da cerca'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
