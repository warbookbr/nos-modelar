/* jogo-cerca-n2 — módulo de cerca baixa arrumada (nível 2): tudo reto, de madeira clara de um tom só, de aparência pintada. Mesmo encaixe dos outros níveis: módulo de 1000 mm, mourão em x = -500, âncoras em +-500. */
const m = (mm) => mm / 1000;

export const TABELA = {
  passo: 1000, entra: 10,
  mourao_meia: 70, mourao_altura: 860, mourao_ponta: 60,
  travessa_raio: 45, travessa_1_y: 250, travessa_2_y: 600,
  ripa_meia: 45, ripa_quantidade: 3, ripa_lados: 6, ripa_corpo: 720, ripa_ponta: 80,
};

export function derivar(T) {
  const xMourao = -T.passo / 2;
  const xInicio = xMourao + T.mourao_meia - T.entra; /* a travessa entra no mourão */
  const xFim = T.passo / 2 + T.mourao_meia;
  const livre = T.passo - 2 * T.mourao_meia;
  const folga = (livre - T.ripa_quantidade * 2 * T.ripa_meia) / (T.ripa_quantidade + 1);
  const ripasX = Array.from({ length: T.ripa_quantidade }, (_, i) => xMourao + T.mourao_meia + folga * (i + 1) + T.ripa_meia * (2 * i + 1));
  return { xMourao, xInicio, xFim, comprimento: xFim - xInicio, ripasX, ancoraA: xMourao, ancoraB: T.passo / 2 };
}

const P = (nome, forma, tecnica, fazer) => ({ nome, forma, tecnica, fazer });

function partes(T) {
  const D = derivar(T);
  return [
    P('mourao', 'mourão de 8 lados, raio 70 mm, 860 mm e ponta cônica de 60 mm, reto', 'lathe',
      (A) => A.estaca('mourao', T.mourao_meia, T.mourao_altura, T.mourao_ponta, 8, [D.xMourao, 0, 0], 'madeira-clara')),
    P('travessa1', 'tubo de raio 45 mm em y 250, reto', 'lathe',
      (A) => A.tubo('travessa1', T.travessa_raio, D.comprimento, 6, [D.xInicio, T.travessa_1_y, 0], 'madeira-clara', 'x')),
    P('travessa2', 'tubo de raio 45 mm em y 600, reto', 'lathe',
      (A) => A.tubo('travessa2', T.travessa_raio, D.comprimento, 6, [D.xInicio, T.travessa_2_y, 0], 'madeira-clara', 'x')),
    ...D.ripasX.map((x, i) => P(`ripa${i + 1}`, 'estaca de raio 45 mm e 720 mm com ponta de 80 mm, reta e do mesmo tom', 'lathe',
      (A) => A.estaca(`ripa${i + 1}`, T.ripa_meia, T.ripa_corpo, T.ripa_ponta, T.ripa_lados, [x, 0, 0], 'madeira-clara'))),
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

export const CONTATOS = [{"par": ["ripa1", "travessa2"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.0478}, {"par": ["ripa2", "travessa2"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.0478}, {"par": ["mourao", "travessa1"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.013}, {"par": ["mourao", "travessa2"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.013}, {"par": ["ripa1", "travessa1"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.0478}, {"par": ["ripa2", "travessa1"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.0478}, {"par": ["ripa3", "travessa1"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.0478}, {"par": ["ripa3", "travessa2"], "motivo": "junta de encaixe entre as duas partes", "penetracaoMaxima": 0.0478}];

const receita = {
  meta: { nome: 'jogo-cerca-n2', desc: "cerca de madeira clara reta e uniforme" },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: {
    origem: 'chão, no centro da peça em x e z; y para cima',
    frenteDaPeca: '+z',
    'ancora-encaixe-a': [m(-TABELA.passo / 2), 0, 0, 0],
    'ancora-encaixe-b': [m(TABELA.passo / 2), 0, 0, 0],
  },
  PLANO: {
    categoria: 'moveis',
    objeto: "módulo de cerca baixa de madeira clara arrumada, de 1000 mm, com mourão só na ponta -x",
    referencias: ['rascunho-jogo/GUIA-DE-ESTILO-V2.md'],
    escala: { medida: 'altura do mourão com a ponta', milimetros: 920 },
    partes: partes(TABELA).map(({ nome, forma, tecnica }) => ({ nome, forma, tecnica })),
    criteriosDeReprovacao: ['mourão fora do eixo x = -500', 'quina viva à vista', 'cor fora da paleta', 'âncora fora do chão ou do eixo da cerca'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
