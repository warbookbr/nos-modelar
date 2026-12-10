/* jogo-cerca-n3 — módulo da cerquinha branca baixa (nível 3): mourão quadrado de cantos arredondados com capitel, dois trilhos planos e cinco ripas brancas de topo arredondado. Mesmo encaixe dos outros níveis: módulo de 1000 mm, mourão em x = -500, âncoras em +-500. */
const m = (mm) => mm / 1000;

export const TABELA = {
  passo: 1000, entra: 0,
  mourao_meia: 55, mourao_corte: 18, mourao_altura: 760, capitel_raio: 55, capitel_altura: 40,
  trilho_alt: 60, trilho_esp: 24, trilho_z: -8, trilho_1_y: 170, trilho_2_y: 440,
  ripa_meia: 35, ripa_quantidade: 5, ripa_esp: 24, ripa_corpo: 610, ripa_arredonda: 30, ripa_z: 4,
};

export function derivar(T) {
  const xMourao = -T.passo / 2;
  const xInicio = xMourao + T.mourao_meia; /* o trilho nasce na face do mourão */
  const xFim = T.passo / 2 + T.mourao_meia;
  const livre = T.passo - 2 * T.mourao_meia;
  const folga = (livre - T.ripa_quantidade * 2 * T.ripa_meia) / (T.ripa_quantidade + 1);
  const ripasX = Array.from({ length: T.ripa_quantidade }, (_, i) => xInicio + folga * (i + 1) + T.ripa_meia * (2 * i + 1));
  const s = T.mourao_meia, c = T.mourao_corte;
  const mourao = [[-s + c, -s], [s - c, -s], [s, -s + c], [s, s - c], [s - c, s], [-s + c, s], [-s, s - c], [-s, -s + c]]; /* contorno [x, z], anti-horário visto de cima */
  return { xMourao, xInicio, xFim, comprimento: xFim - xInicio, ripasX, mourao };
}

const P = (nome, forma, tecnica, fazer) => ({ nome, forma, tecnica, fazer });

function partes(T) {
  const D = derivar(T);
  const h = T.ripa_meia, k = T.ripa_arredonda, top = T.ripa_corpo + k;
  const ripa = (x) => [[x - h, 0], [x + h, 0], [x + h, T.ripa_corpo], [x + h / 2, top], [x - h / 2, top], [x - h, T.ripa_corpo]];
  return [
    P('mourao', 'mourão quadrado de 110 mm com os quatro cantos arredondados, 760 mm, e capitel arredondado de 40 mm fundido no topo', 'unir',
      (A) => A.mourao3('mourao', D.mourao, T.mourao_altura, D.xMourao, T.capitel_raio, T.capitel_altura, 'branco-quente')),
    P('trilho1', 'trilho plano de 60 por 24 mm em y 170, da face do mourão a x +555', 'cubo',
      (A) => A.cubo('trilho1', D.comprimento, T.trilho_alt, T.trilho_esp, [(D.xInicio + D.xFim) / 2, T.trilho_1_y, T.trilho_z], 'branco-quente')),
    P('trilho2', 'trilho plano de 60 por 24 mm em y 440, da face do mourão a x +555', 'cubo',
      (A) => A.cubo('trilho2', D.comprimento, T.trilho_alt, T.trilho_esp, [(D.xInicio + D.xFim) / 2, T.trilho_2_y, T.trilho_z], 'branco-quente')),
    ...D.ripasX.map((x, i) => P(`ripa${i + 1}`, 'ripa branca de 70 por 24 mm e 640 mm com topo arredondado', 'extrusao',
      (A) => A.ext(`ripa${i + 1}`, ripa(x), T.ripa_z, T.ripa_esp, 'branco-quente'))),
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
};

export const CONTATOS = [{"par": ["ripa1", "trilho2"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}, {"par": ["ripa2", "trilho2"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}, {"par": ["ripa3", "trilho2"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}, {"par": ["ripa4", "trilho2"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}, {"par": ["ripa5", "trilho2"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}, {"par": ["mourao", "trilho1"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}, {"par": ["mourao", "trilho2"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}, {"par": ["ripa1", "trilho1"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}, {"par": ["ripa2", "trilho1"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}, {"par": ["ripa3", "trilho1"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}, {"par": ["ripa4", "trilho1"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}, {"par": ["ripa5", "trilho1"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.001}];

const receita = {
  meta: { nome: 'jogo-cerca-n3', desc: "cerquinha branca baixa: mourão quadrado com capitel, dois trilhos e cinco ripas de topo arredondado" },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: {
    origem: 'chão, no centro da peça em x e z; y para cima',
    frenteDaPeca: '+z',
    'ancora-encaixe-a': [m(-TABELA.passo / 2), 0, 0],
    'ancora-encaixe-b': [m(TABELA.passo / 2), 0, 0],
  },
  PLANO: {
    categoria: 'moveis',
    objeto: "módulo da cerquinha branca baixa, de 1000 mm, com mourão só na ponta -x",
    referencias: ['rascunho-jogo/GUIA-DE-ESTILO-V2.md'],
    escala: { medida: 'altura do mourão com a ponta', milimetros: 800 },
    partes: partes(TABELA).map(({ nome, forma, tecnica }) => ({ nome, forma, tecnica })),
    criteriosDeReprovacao: ['mourão fora do eixo x = -500', 'quina viva à vista', 'cor fora da paleta', 'âncora fora do chão ou do eixo da cerca'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
