/* jogo-portao — portão de 1000 mm da cerca do jogo (rascunho, estilo v2 revisado).
 *
 * Dois mourões redondos (eixos em x = -500, onde a folha gira na dobradiça, e x = +500, onde ela fecha), folha de tubos com moldura (duas travessas na
 * mesma altura das da cerca, y 250 e 600, e dois montantes), uma diagonal de porteira e um trinco vermelho no montante do lado do fecho. Os dois
 * mourões do portão têm o mesmo raio e a mesma altura dos da cerca; o módulo de cerca que vem depois do portão traz o seu mourão no mesmo x
 * de +500, então ali os dois coincidem (o jogo pode pôr o módulo seguinte no mesmo ponto sem ver diferença). Referencial: y para cima, chão em y = 0,
 * centro em x = 0 e z = 0, frente para +z. */
const m = (mm) => mm / 1000;

export const TABELA = {
  passo: 1000,
  mourao_raio: 55, mourao_altura: 860, mourao_ponta: 50,
  travessa_raio: 30, travessa_1_y: 250, travessa_2_y: 600,
  montante_raio: 30, montante_x: 425,
  diagonal_raio: 25,
  trinco_raio: 28, trinco_y: 425, trinco_z: 40, trinco_x_ini: 330,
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

export function gerarPassos(T) {
  const D = derivar(T);
  const passos = [];
  const A = ajudantes(passos);
  mourao(A, 'mouraodobradica', D.xEsq, T);
  mourao(A, 'mouraofecho', D.xDir, T);
  A.tubo('montanteesq', T.montante_raio, D.alturaMontante, 6, [-T.montante_x, D.yMontanteIni, 0], 'madeira-clara');
  A.tubo('montantedir', T.montante_raio, D.alturaMontante, 6, [T.montante_x, D.yMontanteIni, 0], 'madeira-clara');
  A.tubo('travessa1', T.travessa_raio, D.comprimentoTravessa, 5, [D.xTravessaIni, T.travessa_1_y, 0], 'madeira-clara', 'x');
  A.tubo('travessa2', T.travessa_raio, D.comprimentoTravessa, 5, [D.xTravessaIni, T.travessa_2_y, 0], 'madeira-clara', 'x');
  A.tubo('diagonal', T.diagonal_raio, D.diagonal.comprimento, 5, [D.diagonal.x0, D.diagonal.y0, 0], 'madeira-clara', 'x', { eixo: 'z', graus: D.diagonal.graus, pivo: [D.diagonal.x0, D.diagonal.y0, 0] });
  A.tubo('trinco', T.trinco_raio, D.trincoComprimento, 5, [T.trinco_x_ini, T.trinco_y, T.trinco_z], 'vermelho', 'x');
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

/* Mourão: estaca de 8 lados com ponteira cônica. */
function mourao(A, nome, x, T) {
  A.estaca(nome, T.mourao_raio, T.mourao_altura, T.mourao_ponta, 8, [x, 0, 0], 'madeira');
}

export const MATERIAIS = {
  madeira: { tipo: 'liso', cor: '#966A4A' },
  'madeira-clara': { tipo: 'liso', cor: '#C49A72' },
  vermelho: { tipo: 'liso', cor: '#BE544F' },
};

const receita = {
  meta: { nome: 'jogo-portao', desc: 'portão de 1 m da cerca de madeira cartoon: dois mourões redondos, folha de tubos com diagonal e trinco vermelho' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: {
    origem: 'chão, no meio do portão (x = 0) e no eixo da cerca (z = 0); y para cima',
    frenteDaPeca: '+z',
    'ancora-encaixe-a': [m(-TABELA.passo / 2), 0, 0],
    'ancora-encaixe-b': [m(TABELA.passo / 2), 0, 0],
    'ancora-dobradica': [m(-TABELA.passo / 2), 0, 0],
  },
  PLANO: {
    categoria: 'moveis',
    objeto: 'portão de cerca baixa de madeira de 1000 mm, com dois mourões redondos, folha de tubos com diagonal e trinco vermelho',
    referencias: ['rascunho-jogo/GUIA-DE-ESTILO-V2.md'],
    escala: { medida: 'altura do mourão com a ponteira', milimetros: 910 },
    partes: [
      { nome: 'mouraodobradica', forma: 'sólido de 8 lados, raio 55 e altura 860 mm com ponteira de 50 mm, em x = -500', tecnica: 'lathe' },
      { nome: 'mouraofecho', forma: 'sólido de 8 lados, raio 55 e altura 860 mm com ponteira de 50 mm, em x = +500', tecnica: 'lathe' },
      { nome: 'montanteesq', forma: 'tubo vertical de raio 30 mm em x -425, de y 220 a 630', tecnica: 'lathe' },
      { nome: 'montantedir', forma: 'tubo vertical de raio 30 mm em x +425, de y 220 a 630', tecnica: 'lathe' },
      { nome: 'travessa1', forma: 'tubo de raio 30 mm ao longo de x em y 250, entre os montantes', tecnica: 'lathe' },
      { nome: 'travessa2', forma: 'tubo de raio 30 mm ao longo de x em y 600, entre os montantes', tecnica: 'lathe' },
      { nome: 'diagonal', forma: 'tubo de raio 25 mm do pé do montante esquerdo ao topo do direito (y 250 a 600)', tecnica: 'lathe' },
      { nome: 'trinco', forma: 'barra vermelha de raio 28 mm na frente do montante direito, em y 425', tecnica: 'lathe' },
    ],
    criteriosDeReprovacao: ['travessas fora de y 250 e 600', 'sem diagonal ou sem trinco vermelho', 'âncora da dobradiça fora do eixo do mourão esquerdo', 'quina viva à vista'],
  },
  contatos: [
    { par: ['mouraodobradica', 'montanteesq'], motivo: 'o montante entra 10 mm no mourão da dobradiça', penetracaoMaxima: 0.012 },
    { par: ['mouraofecho', 'montantedir'], motivo: 'o montante entra 10 mm no mourão do fecho', penetracaoMaxima: 0.012 },
    { par: ['montanteesq', 'travessa1'], motivo: 'a travessa passa até o eixo do montante (junta cravada)', penetracaoMaxima: 0.03 },
    { par: ['montanteesq', 'travessa2'], motivo: 'a travessa passa até o eixo do montante (junta cravada)', penetracaoMaxima: 0.03 },
    { par: ['montantedir', 'travessa1'], motivo: 'a travessa passa até o eixo do montante (junta cravada)', penetracaoMaxima: 0.03 },
    { par: ['montantedir', 'travessa2'], motivo: 'a travessa passa até o eixo do montante (junta cravada)', penetracaoMaxima: 0.03 },
    { par: ['diagonal', 'montanteesq'], motivo: 'a diagonal nasce cravada no montante esquerdo', penetracaoMaxima: 0.02 },
    { par: ['diagonal', 'montantedir'], motivo: 'a diagonal termina cravada no montante direito', penetracaoMaxima: 0.02 },
    { par: ['trinco', 'montantedir'], motivo: 'o trinco fica cravado 7 mm na frente do montante direito', penetracaoMaxima: 0.008 },
    { par: ['diagonal', 'travessa1'], motivo: 'a diagonal cruza a travessa de baixo na ponta', penetracaoMaxima: 0.02 },
    { par: ['diagonal', 'travessa2'], motivo: 'a diagonal cruza a travessa de cima na ponta', penetracaoMaxima: 0.02 },
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
