/* jogo-cerca — módulo reto de cerca baixa de madeira para o jogo (rascunho, estilo v2 revisado: sem quina viva, proporção próxima da real).
 *
 * Módulo de 1000 mm ao longo de x com um mourão só, na ponta -x (eixo do mourão em x = -500). A ponta +x fica sem mourão: o mourão do módulo seguinte,
 * ou o de canto, cai com o eixo em x = +500 deste módulo, e o encadeamento a cada 1000 mm não duplica mourão. As duas travessas (tubos) passam do fim
 * do módulo até x = +560, onde ficam embutidas no mourão vizinho; é o que deixa a caixa da peça simétrica (-555 a +560) e as âncoras em +-500 depois do
 * `--origem=chao`. Referencial: y para cima, chão em y = 0, centro em x = 0 e z = 0, frente para +z. As ripas são estacas redondas com ponta cônica,
 * coladas na frente das travessas. */
const m = (mm) => mm / 1000;

export const TABELA = {
  passo: 1000,
  mourao_raio: 55, mourao_altura: 860, mourao_ponta: 50,
  travessa_raio: 30, travessa_1_y: 250, travessa_2_y: 600,
  ripa_raio: 35, ripa_corpo: 740, ripa_ponta: 70, ripa_quantidade: 4, ripa_lados: 6,
};

export function derivar(T) {
  const xMourao = -T.passo / 2;
  const xInicio = xMourao + T.mourao_raio - 10; /* a travessa entra 10 mm no mourão */
  const xFim = T.passo / 2 + T.mourao_raio;
  const zRipa = (T.travessa_raio + T.ripa_raio) * Math.cos(Math.PI / 6) - 2; /* a ripa entra 2 mm na travessa (as seções têm 6 lados) */
  const livre = T.passo - 2 * T.mourao_raio;
  const folga = (livre - T.ripa_quantidade * 2 * T.ripa_raio) / (T.ripa_quantidade + 1);
  const ripasX = Array.from({ length: T.ripa_quantidade }, (_, i) => xMourao + T.mourao_raio + folga * (i + 1) + T.ripa_raio * (2 * i + 1));
  return { xMourao, xInicio, comprimentoTravessa: xFim - xInicio, zRipa, ripasX };
}

export function gerarPassos(T) {
  const D = derivar(T);
  const passos = [];
  const A = ajudantes(passos);
  mourao(A, 'mourao', D.xMourao, T);
  A.tubo('travessa1', T.travessa_raio, D.comprimentoTravessa, 6, [D.xInicio, T.travessa_1_y, 0], 'madeira-clara', 'x');
  A.tubo('travessa2', T.travessa_raio, D.comprimentoTravessa, 6, [D.xInicio, T.travessa_2_y, 0], 'madeira-clara', 'x');
  D.ripasX.forEach((x, i) => {
    A.estaca(`ripa${i + 1}`, T.ripa_raio, T.ripa_corpo, T.ripa_ponta, T.ripa_lados, [x, 0, D.zRipa], 'madeira-clara');
  });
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
};

const receita = {
  meta: { nome: 'jogo-cerca', desc: 'módulo reto de cerca baixa de madeira cartoon: mourão redondo numa ponta, duas travessas tubulares e estacas com ponta cônica' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: {
    origem: 'chão, no meio do módulo (x = 0) e no eixo da cerca (z = 0); y para cima',
    frenteDaPeca: '+z',
    'ancora-encaixe-a': [m(-TABELA.passo / 2), 0, 0],
    'ancora-encaixe-b': [m(TABELA.passo / 2), 0, 0],
  },
  PLANO: {
    categoria: 'moveis',
    objeto: 'módulo de cerca baixa de madeira de 1000 mm, com mourão redondo só na ponta -x, duas travessas tubulares e quatro estacas',
    referencias: ['rascunho-jogo/GUIA-DE-ESTILO-V2.md'],
    escala: { medida: 'altura do mourão com a ponteira', milimetros: 910 },
    partes: [
      { nome: 'mourao', forma: 'sólido de 8 lados, raio 55 e altura 860 mm com ponteira cônica de 50 mm, em x = -500', tecnica: 'lathe' },
      { nome: 'travessa1', forma: 'tubo de raio 30 mm ao longo de x, eixo em y 250, de x -505 a +555', tecnica: 'lathe' },
      { nome: 'travessa2', forma: 'tubo de raio 30 mm ao longo de x, eixo em y 600, de x -505 a +555', tecnica: 'lathe' },
      ...[1, 2, 3, 4].flatMap((n) => [
        { nome: `ripa${n}`, forma: 'estaca de 6 lados, raio 35 e altura 740 mm com ponta cônica de 70 mm, na frente das travessas', tecnica: 'lathe' },
      ]),
    ],
    criteriosDeReprovacao: ['mourão fora de x = -500', 'travessas fora de y 250 e 600', 'quina viva à vista', 'cor fora da paleta'],
  },
  contatos: [
    { par: ['mourao', 'travessa1'], motivo: 'a travessa entra 10 mm no mourão, para a junta não deixar fresta', penetracaoMaxima: 0.012 },
    { par: ['mourao', 'travessa2'], motivo: 'a travessa entra 10 mm no mourão, para a junta não deixar fresta', penetracaoMaxima: 0.012 },
    ...[1, 2, 3, 4].flatMap((n) => [
      { par: [`ripa${n}`, 'travessa1'], motivo: 'a estaca encosta na frente da travessa, entrando 2 mm', penetracaoMaxima: 0.004 },
      { par: [`ripa${n}`, 'travessa2'], motivo: 'a estaca encosta na frente da travessa, entrando 2 mm', penetracaoMaxima: 0.004 },
    ]),
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
