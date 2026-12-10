/* jogo-carrinho — carrinho de supermercado cartoon low poly para o jogo educativo (plano 2026-12-10-pecas-do-jogo, fatia 3).
 *
 * Cesto de painéis lisos azuis (fundo, frente, traseira e duas laterais com uma janela grande cada), chassi cinza de duas longarinas sobre
 * quatro suportes de rodízio e quatro montantes que seguram o cesto, quatro rodas grafite e uma alça vermelho tomate sobre duas hastes
 * atrás. Sem marca nem texto, sem grade de arame. O exagero cartoon fica na espessura dos painéis e dos perfis e nos chanfros; a alça
 * fica a 1,0 m do chão.
 * Referencial da receita: y para cima, o chão em y = 0, o centro em x = 0 e z = 0; a frente (o lado do cesto) aponta para +z, a alça fica em -z. */
const m = (mm) => mm / 1000;
const cap = (t) => t[0].toUpperCase() + t.slice(1);

export const TABELA = {
  cesto_comprimento: 900, cesto_largura: 550, painel_espessura: 22, fundo_espessura: 22, painel_altura: 480, painel_chanfro: 6,
  janela_comprimento: 560, janela_altura: 260, janela_base: 100, janela_chanfro: 20,
  perfil: 44, longarina_y: 110, longarina_altura: 40, longarina_frente: 420, longarina_tras: 500,
  montante_altura: 180, montante_z_frente: 380, montante_z_tras: 380,
  suporte_altura: 50, suporte_comprimento: 56, suporte_z_frente: 392, suporte_z_tras: 400,
  roda_raio: 50, roda_largura: 34, roda_lados: 10,
  haste_raio: 18, haste_lados: 8, haste_z: 482,
  alca_altura_centro: 1000, alca_largura: 480, alca_secao: 36, alca_chanfro: 8,
  chanfro_perfil: 5,
};

export function derivar(T) {
  const longarinaTopo = T.longarina_y + T.longarina_altura;
  const fundoY = longarinaTopo + T.montante_altura;
  const paredeY = fundoY + T.fundo_espessura;
  const x = T.cesto_largura / 2;
  const z = T.cesto_comprimento / 2;
  const alcaBase = T.alca_altura_centro - T.alca_secao / 2;
  return {
    longarinaTopo, fundoY, paredeY, alcaBase,
    xLongarina: 200,
    longarinaComprimento: T.longarina_frente + T.longarina_tras,
    longarinaZ: (T.longarina_frente - T.longarina_tras) / 2,
    zPainelFrente: z - T.painel_espessura / 2,
    lateralComprimento: T.cesto_comprimento - 2 * T.painel_espessura,
    xLateral: x - T.painel_espessura / 2,
    janelaY: paredeY + T.janela_base,
    janelaEspessura: T.painel_espessura + 20,
    suporteBase: T.longarina_y - T.suporte_altura,
    xRoda: 200 + T.perfil / 2 + T.roda_largura / 2,
    hasteAltura: alcaBase - longarinaTopo,
  };
}

const ID = { fundo: 1, frente: 2, traseira: 3, lateral: 4, janela: 6, longarina: 10, montante: 14, suporte: 20, roda: 30, haste: 40, alca: 50 };
const RODAS = [['fe', -1, 1], ['fd', 1, 1], ['te', -1, -1], ['td', 1, -1]];
const aliasRoda = (k) => `roda${cap(k)}`;
const aliasHaste = (k) => `haste_${k}`;
const tresFaces = (id) => ({ unir: [
  { origem: { op: 'cilindro', id } }, { origem: { op: 'cilindro', id, tampa: 'fundo' } }, { origem: { op: 'cilindro', id, tampa: 'topo' } },
] });
export const ALIASES = [
  ...RODAS.map(([k], i) => [aliasRoda(k), tresFaces(ID.roda + i)]),
  ...[['esquerda', 0], ['direita', 1]].map(([k, i]) => [aliasHaste(k), tresFaces(ID.haste + i)]),
];

export function gerarPassos(T) {
  const D = derivar(T);
  const P = [];
  const caixa = (id, nome, material, larg, alt, prof, x, y, z, chanfro) => {
    const sel = { origem: { op: 'chamferBox', id } };
    P.push(['chamferBox', { origemId: id, larg: m(larg), alt: m(alt), prof: m(prof), chanfro: m(chanfro), em: [m(x), m(y), m(z)] }]);
    P.push(['parte', { nome, sel }], ['material', { sel, usa: material }]);
  };
  const lado = (v) => (v < 0 ? 'esquerda' : 'direita');

  caixa(ID.fundo, 'fundo', 'azul', T.cesto_largura, T.fundo_espessura, T.cesto_comprimento, 0, D.fundoY, 0, T.painel_chanfro);
  caixa(ID.frente, 'painelFrente', 'azul', T.cesto_largura, T.painel_altura, T.painel_espessura, 0, D.paredeY, D.zPainelFrente, T.painel_chanfro);
  caixa(ID.traseira, 'painelTraseira', 'azul', T.cesto_largura, T.painel_altura, T.painel_espessura, 0, D.paredeY, -D.zPainelFrente, T.painel_chanfro);

  /* Cada lateral é uma chapa com uma janela grande tirada por `subtrair`; a parte é o resultado da subtração. */
  for (const [i, s] of [-1, 1].entries()) {
    const chapa = ID.lateral + i, janela = ID.janela + i, res = ID.janela + 2 + i;
    P.push(['chamferBox', { origemId: chapa, larg: m(T.painel_espessura), alt: m(T.painel_altura), prof: m(D.lateralComprimento), chanfro: m(T.painel_chanfro), em: [m(s * D.xLateral), m(D.paredeY), 0] }]);
    P.push(['chamferBox', { origemId: janela, larg: m(D.janelaEspessura), alt: m(T.janela_altura), prof: m(T.janela_comprimento), chanfro: m(T.janela_chanfro), em: [m(s * D.xLateral), m(D.janelaY), 0] }]);
    const sel = { origem: { op: 'subtrair', id: res } };
    P.push(['subtrair', { origemId: res, solidos: [{ origem: { op: 'chamferBox', id: chapa } }, { origem: { op: 'chamferBox', id: janela } }] }]);
    P.push(['parte', { nome: `painel${cap(lado(s))}`, sel }], ['material', { sel, usa: 'azul' }]);
  }

  for (const [i, s] of [-1, 1].entries()) {
    caixa(ID.longarina + i, `longarina${cap(lado(s))}`, 'cinza-claro', T.perfil, T.longarina_altura, D.longarinaComprimento, s * D.xLongarina, T.longarina_y, D.longarinaZ, T.chanfro_perfil);
  }
  RODAS.forEach(([k, s, f], i) => {
    const zM = f > 0 ? T.montante_z_frente : -T.montante_z_tras;
    const zS = f > 0 ? T.suporte_z_frente : -T.suporte_z_tras;
    caixa(ID.montante + i, `montante${cap(k)}`, 'cinza-claro', T.perfil, T.montante_altura, T.perfil, s * D.xLongarina, D.longarinaTopo, zM, T.chanfro_perfil);
    caixa(ID.suporte + i, `suporte${cap(k)}`, 'cinza-claro', T.perfil, T.suporte_altura, T.suporte_comprimento, s * D.xLongarina, D.suporteBase, zS, T.chanfro_perfil);
    P.push(['cilindro', { origemId: ID.roda + i, raio: m(T.roda_raio), altura: m(T.roda_largura), lados: T.roda_lados, eixo: 'x', em: [m(s * D.xRoda- T.roda_largura / 2), m(T.roda_raio), m(zS)] }]);
    P.push(['parte', { nome: `roda${cap(k)}`, sel: { alias: aliasRoda(k) } }], ['material', { sel: { alias: aliasRoda(k) }, usa: 'grafite' }]);
  });
  [-1, 1].forEach((s, i) => {
    P.push(['cilindro', { origemId: ID.haste + i, raio: m(T.haste_raio), altura: m(D.hasteAltura), lados: T.haste_lados, em: [m(s * D.xLongarina), m(D.longarinaTopo), m(-T.haste_z)] }]);
    P.push(['parte', { nome: `haste${cap(lado(s))}`, sel: { alias: aliasHaste(lado(s)) } }], ['material', { sel: { alias: aliasHaste(lado(s)) }, usa: 'cinza-claro' }]);
  });
  caixa(ID.alca, 'alca', 'vermelho-tomate', T.alca_largura, T.alca_secao, T.alca_secao, 0, D.alcaBase, -T.haste_z, T.alca_chanfro);
  return P;
}

export const MATERIAIS = {
  azul: { tipo: 'liso', cor: '#4F7CAC' },
  'cinza-claro': { tipo: 'liso', cor: '#D9D9D9' },
  grafite: { tipo: 'liso', cor: '#4A4A4A' },
  'vermelho-tomate': { tipo: 'liso', cor: '#E06C5A' },
};

const CANTOS = ['Fe', 'Fd', 'Te', 'Td'];
const LONGARINA = { Fe: 'Esquerda', Te: 'Esquerda', Fd: 'Direita', Td: 'Direita' };
const CONTATOS = [
  ...['Frente', 'Traseira', 'Esquerda', 'Direita'].map((n) => ({ par: ['fundo', `painel${n}`], motivo: `o painel ${n.toLowerCase()} assenta na face de cima do fundo, em y 352` })),
  ...['Esquerda', 'Direita'].flatMap((l) => ['Frente', 'Traseira'].map((n) => ({ par: [`painel${n}`, `painel${l}`], motivo: `a lateral ${l.toLowerCase()} encosta no painel ${n.toLowerCase()}, em z 428` }))),
  ...CANTOS.flatMap((c) => [
    { par: [`longarina${LONGARINA[c]}`, `montante${c}`], motivo: 'o montante assenta no topo da longarina, em y 150' },
    { par: [`montante${c}`, 'fundo'], motivo: 'o montante sustenta o fundo, em y 330' },
    { par: [`longarina${LONGARINA[c]}`, `suporte${c}`], motivo: 'o suporte do rodízio fica sob a longarina, em y 110' },
    { par: [`suporte${c}`, `roda${c}`], motivo: 'a roda encosta na face de fora do suporte, em x 222' },
  ]),
  ...['Esquerda', 'Direita'].flatMap((l) => [
    { par: [`longarina${l}`, `haste${l}`], motivo: 'a haste nasce no topo da longarina, em y 150' },
    { par: [`haste${l}`, 'alca'], motivo: 'a alça assenta no topo da haste, em y 982' },
  ]),
];

const receita = {
  meta: { nome: 'jogo-carrinho', desc: 'carrinho de supermercado cartoon low poly: cesto azul de painéis lisos com janela nas laterais, chassi cinza, quatro rodas grafite e alça vermelho tomate a 1,0 m' },
  PARAMS: TABELA,
  MATERIAIS,
  ALIASES,
  TOPO: {
    origem: 'chão entre as quatro rodas, no meio da largura; y para cima',
    frenteDaPeca: '+z',
    'ancora-cesto': [0, m(derivar(TABELA).paredeY), 0],
    'ancora-alca': [0, m(TABELA.alca_altura_centro), -m(TABELA.haste_z)],
  },
  PLANO: {
    objeto: 'carrinho de supermercado de cesto de 900 por 550 mm em painéis lisos, chassi com quatro rodízios simples e alça reta a 1,0 m do chão, atrás',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura da alça', milimetros: 1000 },
    partes: [
      { nome: 'fundo', forma: 'placa de 550 por 22 por 900 mm com quinas chanfradas, em y 330 a 352', tecnica: 'chamferBox' },
      { nome: 'painelFrente', forma: 'painel liso de 550 por 480 por 22 mm sobre o fundo, em +Z', tecnica: 'chamferBox' },
      { nome: 'painelTraseira', forma: 'painel liso de 550 por 480 por 22 mm sobre o fundo, em -Z', tecnica: 'chamferBox' },
      { nome: 'painelEsquerda', forma: 'painel liso de 22 por 480 por 856 mm em -X, com uma janela passante grande de 560 por 260 mm', tecnica: 'chamferBox e subtrair' },
      { nome: 'painelDireita', forma: 'painel liso de 22 por 480 por 856 mm em +X, com uma janela passante grande de 560 por 260 mm', tecnica: 'chamferBox e subtrair' },
      { nome: 'longarinaEsquerda', forma: 'barra de 44 por 40 por 920 mm em -X, de z -500 a +420', tecnica: 'chamferBox' },
      { nome: 'longarinaDireita', forma: 'barra de 44 por 40 por 920 mm em +X, de z -500 a +420', tecnica: 'chamferBox' },
      { nome: 'montanteFe', forma: 'pilar de 44 por 180 por 44 mm entre a longarina e o fundo, frente esquerda', tecnica: 'chamferBox' },
      { nome: 'montanteFd', forma: 'pilar de 44 por 180 por 44 mm entre a longarina e o fundo, frente direita', tecnica: 'chamferBox' },
      { nome: 'montanteTe', forma: 'pilar de 44 por 180 por 44 mm entre a longarina e o fundo, traseira esquerda', tecnica: 'chamferBox' },
      { nome: 'montanteTd', forma: 'pilar de 44 por 180 por 44 mm entre a longarina e o fundo, traseira direita', tecnica: 'chamferBox' },
      { nome: 'suporteFe', forma: 'bloco de 44 por 50 por 56 mm sob a longarina, garfo do rodízio frente esquerda', tecnica: 'chamferBox' },
      { nome: 'suporteFd', forma: 'bloco de 44 por 50 por 56 mm sob a longarina, garfo do rodízio frente direita', tecnica: 'chamferBox' },
      { nome: 'suporteTe', forma: 'bloco de 44 por 50 por 56 mm sob a longarina, garfo do rodízio traseira esquerda', tecnica: 'chamferBox' },
      { nome: 'suporteTd', forma: 'bloco de 44 por 50 por 56 mm sob a longarina, garfo do rodízio traseira direita', tecnica: 'chamferBox' },
      { nome: 'rodaFe', forma: 'cilindro de 10 lados, 100 mm de diâmetro e 34 mm de largura, eixo em x, ao lado do suporte, frente esquerda', tecnica: 'cilindro' },
      { nome: 'rodaFd', forma: 'cilindro de 10 lados, 100 mm de diâmetro e 34 mm de largura, eixo em x, ao lado do suporte, frente direita', tecnica: 'cilindro' },
      { nome: 'rodaTe', forma: 'cilindro de 10 lados, 100 mm de diâmetro e 34 mm de largura, eixo em x, ao lado do suporte, traseira esquerda', tecnica: 'cilindro' },
      { nome: 'rodaTd', forma: 'cilindro de 10 lados, 100 mm de diâmetro e 34 mm de largura, eixo em x, ao lado do suporte, traseira direita', tecnica: 'cilindro' },
      { nome: 'hasteEsquerda', forma: 'cilindro de 8 lados e 36 mm de diâmetro, da longarina até a alça, em z -482', tecnica: 'cilindro' },
      { nome: 'hasteDireita', forma: 'cilindro de 8 lados e 36 mm de diâmetro, da longarina até a alça, em z -482', tecnica: 'cilindro' },
      { nome: 'alca', forma: 'barra reta de 480 por 36 por 36 mm centrada em y 1000 e z -482', tecnica: 'chamferBox' },
    ],
    criteriosDeReprovacao: [
      'grade de arame ou um cilindro por arame no cesto',
      'alça fora de y 1000 no centro',
      'a alça do lado +Z',
      'cesto fora de 900 por 550 mm',
      'parte aberta ou flutuando',
      'mais de quatro cores',
      'texto, marca ou logotipo',
      'mais de 2000 triângulos',
    ],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
