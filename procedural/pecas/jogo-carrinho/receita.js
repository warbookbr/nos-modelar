/* jogo-carrinho — carrinho de supermercado cartoon low poly para o jogo educativo (plano 2026-12-10-pecas-do-jogo, fatia 3).
 *
 * Cesto de painéis lisos azuis (fundo, frente, traseira e duas laterais com uma janela grande cada), chassi cinza de duas longarinas sobre
 * quatro suportes de rodízio e quatro montantes que seguram o cesto, quatro rodas grafite e uma alça vermelho tomate sobre duas hastes
 * atrás. Sem marca nem texto, sem grade de arame. O exagero cartoon fica na espessura dos painéis e dos perfis e nos cantos chanfrados dos painéis; as juntas encostadas são retas, sem chanfro nas faces que se tocam, e cada rodízio tem um garfo em U sobre e ao lado da roda; a alça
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
  alca_altura_centro: 1000, alca_largura: 480, alca_secao: 36,
  garfo_espessura: 10, garfo_folga_roda: 4, garfo_pe: 20,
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
    /* Garfo do rodízio: uma ponte de espessura garfo_espessura sobre a roda, saindo da face de fora do suporte, e um braço que desce pela face de fora da roda. */
    garfoBaseY: T.roda_raio * 2 + T.garfo_folga_roda,
    garfoTopoY: T.roda_raio * 2 + T.garfo_folga_roda + T.garfo_espessura,
    xGarfoDentro: 200 + T.perfil / 2,
    xGarfoRoda: 200 + T.perfil / 2 + T.roda_largura,
    xGarfoFora: 200 + T.perfil / 2 + T.roda_largura + T.garfo_espessura,
  };
}

const ID = { fundo: 1, frente: 2, traseira: 3, lateral: 4, janela: 6, longarina: 10, montante: 14, suporte: 20, roda: 30, haste: 40, alca: 50, garfo: 60 };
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
  /* Sólido liso (sem chanfro) de base em y e centro em (x, z): as juntas encostadas ficam retas, sem o V que dois chanfros formam. */
  const bloco = (id, nome, material, larg, alt, prof, x, y, z) => {
    const sel = { origem: { op: 'cubo', id } };
    P.push(['cubo', { origemId: id, larg: m(larg), alt: m(alt), prof: m(prof), em: [m(x), m(y), m(z)] }]);
    P.push(['parte', { nome, sel }], ['material', { sel, usa: material }]);
  };
  /* Prisma de planta retangular com os quatro cantos verticais chanfrados (planta de oito lados), de faces de cima e de baixo planas. */
  const planta = (larg, prof, c) => {
    const x = m(larg) / 2, z = m(prof) / 2, k = m(c);
    return [[-x + k, -z], [x - k, -z], [x, -z + k], [x, z - k], [x - k, z], [-x + k, z], [-x, z - k], [-x, -z + k]];
  };
  const prisma = (id, nome, material, perfil, alt, x, y, z) => {
    const sel = { origem: { op: 'extrusao', id } };
    P.push(['extrusao', { origemId: id, perfil, altura: m(alt), em: [m(x), m(y), m(z)] }]);
    P.push(['parte', { nome, sel }], ['material', { sel, usa: material }]);
  };
  const lado = (v) => (v < 0 ? 'esquerda' : 'direita');

  prisma(ID.fundo, 'fundo', 'azul', planta(T.cesto_largura, T.cesto_comprimento, T.painel_chanfro), T.fundo_espessura, 0, D.fundoY, 0);
  prisma(ID.frente, 'painelFrente', 'azul', planta(T.cesto_largura, T.painel_espessura, T.painel_chanfro), T.painel_altura, 0, D.paredeY, D.zPainelFrente);
  prisma(ID.traseira, 'painelTraseira', 'azul', planta(T.cesto_largura, T.painel_espessura, T.painel_chanfro), T.painel_altura, 0, D.paredeY, -D.zPainelFrente);

  /* Cada lateral é uma chapa com uma janela grande tirada por `subtrair`; a parte é o resultado da subtração. */
  for (const [i, s] of [-1, 1].entries()) {
    const chapa = ID.lateral + i, janela = ID.janela + i, res = ID.janela + 2 + i;
    P.push(['extrusao', { origemId: chapa, perfil: { retangulo: { largura: m(T.painel_espessura), profundidade: m(D.lateralComprimento) } }, altura: m(T.painel_altura), em: [m(s * D.xLateral), m(D.paredeY), 0] }]);
    P.push(['chamferBox', { origemId: janela, larg: m(D.janelaEspessura), alt: m(T.janela_altura), prof: m(T.janela_comprimento), chanfro: m(T.janela_chanfro), em: [m(s * D.xLateral), m(D.janelaY), 0] }]);
    const sel = { origem: { op: 'subtrair', id: res } };
    P.push(['subtrair', { origemId: res, solidos: [{ origem: { op: 'extrusao', id: chapa } }, { origem: { op: 'chamferBox', id: janela } }] }]);
    P.push(['parte', { nome: `painel${cap(lado(s))}`, sel }], ['material', { sel, usa: 'azul' }]);
  }

  for (const [i, s] of [-1, 1].entries()) {
    bloco(ID.longarina + i, `longarina${cap(lado(s))}`, 'cinza-claro', T.perfil, T.longarina_altura, D.longarinaComprimento, s * D.xLongarina, T.longarina_y, D.longarinaZ);
  }
  RODAS.forEach(([k, s, f], i) => {
    const zM = f > 0 ? T.montante_z_frente : -T.montante_z_tras;
    const zS = f > 0 ? T.suporte_z_frente : -T.suporte_z_tras;
    bloco(ID.montante + i, `montante${cap(k)}`, 'cinza-claro', T.perfil, T.montante_altura, T.perfil, s * D.xLongarina, D.longarinaTopo, zM);
    bloco(ID.suporte + i, `suporte${cap(k)}`, 'cinza-claro', T.perfil, T.suporte_altura, T.suporte_comprimento, s * D.xLongarina, D.suporteBase, zS);
    P.push(['cilindro', { origemId: ID.roda + i, raio: m(T.roda_raio), altura: m(T.roda_largura), lados: T.roda_lados, eixo: 'x', em: [m(s * D.xRoda- T.roda_largura / 2), m(T.roda_raio), m(zS)] }]);
    P.push(['parte', { nome: `roda${cap(k)}`, sel: { alias: aliasRoda(k) } }], ['material', { sel: { alias: aliasRoda(k) }, usa: 'grafite' }]);
    /* Garfo: perfil em U (ponte sobre a roda e braço pela face de fora) extrudido em z, do lado de fora do suporte. */
    const xs = [D.xGarfoDentro, D.xGarfoRoda, D.xGarfoFora].map((v) => m(s * v));
    /* Na extrusão em z o eixo v do perfil aponta para -y, por isso os y entram com o sinal trocado. */
    const yb = -m(D.garfoBaseY), yt = -m(D.garfoTopoY), yp = -m(T.garfo_pe);
    const perfil = s > 0
      ? [[xs[0], yt], [xs[2], yt], [xs[2], yp], [xs[1], yp], [xs[1], yb], [xs[0], yb]]
      : [[xs[0], yt], [xs[0], yb], [xs[1], yb], [xs[1], yp], [xs[2], yp], [xs[2], yt]];
    const sel = { origem: { op: 'extrusao', id: ID.garfo + i } };
    P.push(['extrusao', { origemId: ID.garfo + i, perfil, altura: m(T.suporte_comprimento), eixo: 'z', em: [0, 0, m(zS - T.suporte_comprimento / 2)] }]);
    P.push(['parte', { nome: `garfo${cap(k)}`, sel }], ['material', { sel, usa: 'cinza-claro' }]);
  });
  [-1, 1].forEach((s, i) => {
    P.push(['cilindro', { origemId: ID.haste + i, raio: m(T.haste_raio), altura: m(D.hasteAltura), lados: T.haste_lados, em: [m(s * D.xLongarina), m(D.longarinaTopo), m(-T.haste_z)] }]);
    P.push(['parte', { nome: `haste${cap(lado(s))}`, sel: { alias: aliasHaste(lado(s)) } }], ['material', { sel: { alias: aliasHaste(lado(s)) }, usa: 'cinza-claro' }]);
  });
  bloco(ID.alca, 'alca', 'vermelho-tomate', T.alca_largura, T.alca_secao, T.alca_secao, 0, D.alcaBase, -T.haste_z);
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
    { par: [`suporte${c}`, `garfo${c}`], motivo: 'a ponte do garfo sai da face de fora do suporte, em x 222' },
    { par: [`longarina${LONGARINA[c]}`, `garfo${c}`], motivo: 'a ponte do garfo encosta na face de fora da longarina, em x 222' },
    { par: [`garfo${c}`, `roda${c}`], motivo: 'o braço do garfo encosta na face de fora da roda, em x 256' },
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
    objeto: 'carrinho de supermercado de cesto de 900 por 550 mm em painéis lisos, chassi com quatro rodízios de garfo e alça reta a 1,0 m do chão, atrás',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura da alça', milimetros: 1000 },
    partes: [
      { nome: 'fundo', forma: 'placa de 550 por 22 por 900 mm com os quatro cantos verticais chanfrados e faces planas, em y 330 a 352', tecnica: 'extrusao' },
      { nome: 'painelFrente', forma: 'painel liso de 550 por 480 por 22 mm sobre o fundo, em +Z', tecnica: 'extrusao' },
      { nome: 'painelTraseira', forma: 'painel liso de 550 por 480 por 22 mm sobre o fundo, em -Z', tecnica: 'extrusao' },
      { nome: 'painelEsquerda', forma: 'painel liso de 22 por 480 por 856 mm em -X, com uma janela passante grande de 560 por 260 mm', tecnica: 'extrusao e subtrair' },
      { nome: 'painelDireita', forma: 'painel liso de 22 por 480 por 856 mm em +X, com uma janela passante grande de 560 por 260 mm', tecnica: 'extrusao e subtrair' },
      { nome: 'longarinaEsquerda', forma: 'barra de 44 por 40 por 920 mm em -X, de z -500 a +420', tecnica: 'cubo' },
      { nome: 'longarinaDireita', forma: 'barra de 44 por 40 por 920 mm em +X, de z -500 a +420', tecnica: 'cubo' },
      { nome: 'montanteFe', forma: 'pilar de 44 por 180 por 44 mm entre a longarina e o fundo, frente esquerda', tecnica: 'cubo' },
      { nome: 'montanteFd', forma: 'pilar de 44 por 180 por 44 mm entre a longarina e o fundo, frente direita', tecnica: 'cubo' },
      { nome: 'montanteTe', forma: 'pilar de 44 por 180 por 44 mm entre a longarina e o fundo, traseira esquerda', tecnica: 'cubo' },
      { nome: 'montanteTd', forma: 'pilar de 44 por 180 por 44 mm entre a longarina e o fundo, traseira direita', tecnica: 'cubo' },
      { nome: 'suporteFe', forma: 'bloco de 44 por 50 por 56 mm sob a longarina, bloco do rodízio frente esquerda', tecnica: 'cubo' },
      { nome: 'suporteFd', forma: 'bloco de 44 por 50 por 56 mm sob a longarina, bloco do rodízio frente direita', tecnica: 'cubo' },
      { nome: 'suporteTe', forma: 'bloco de 44 por 50 por 56 mm sob a longarina, bloco do rodízio traseira esquerda', tecnica: 'cubo' },
      { nome: 'suporteTd', forma: 'bloco de 44 por 50 por 56 mm sob a longarina, bloco do rodízio traseira direita', tecnica: 'cubo' },
      { nome: 'rodaFe', forma: 'cilindro de 10 lados, 100 mm de diâmetro e 34 mm de largura, eixo em x, ao lado do suporte, frente esquerda', tecnica: 'cilindro' },
      { nome: 'rodaFd', forma: 'cilindro de 10 lados, 100 mm de diâmetro e 34 mm de largura, eixo em x, ao lado do suporte, frente direita', tecnica: 'cilindro' },
      { nome: 'rodaTe', forma: 'cilindro de 10 lados, 100 mm de diâmetro e 34 mm de largura, eixo em x, ao lado do suporte, traseira esquerda', tecnica: 'cilindro' },
      { nome: 'rodaTd', forma: 'cilindro de 10 lados, 100 mm de diâmetro e 34 mm de largura, eixo em x, ao lado do suporte, traseira direita', tecnica: 'cilindro' },
      { nome: 'garfoFe', forma: 'perfil em U de 10 mm de espessura e 56 mm de largura em z: ponte sobre a roda saindo da face de fora do suporte e braço pela face de fora da roda, frente esquerda', tecnica: 'extrusao' },
      { nome: 'garfoFd', forma: 'perfil em U de 10 mm de espessura e 56 mm de largura em z: ponte sobre a roda saindo da face de fora do suporte e braço pela face de fora da roda, frente direita', tecnica: 'extrusao' },
      { nome: 'garfoTe', forma: 'perfil em U de 10 mm de espessura e 56 mm de largura em z: ponte sobre a roda saindo da face de fora do suporte e braço pela face de fora da roda, traseira esquerda', tecnica: 'extrusao' },
      { nome: 'garfoTd', forma: 'perfil em U de 10 mm de espessura e 56 mm de largura em z: ponte sobre a roda saindo da face de fora do suporte e braço pela face de fora da roda, traseira direita', tecnica: 'extrusao' },
      { nome: 'hasteEsquerda', forma: 'cilindro de 8 lados e 36 mm de diâmetro, da longarina até a alça, em z -482', tecnica: 'cilindro' },
      { nome: 'hasteDireita', forma: 'cilindro de 8 lados e 36 mm de diâmetro, da longarina até a alça, em z -482', tecnica: 'cilindro' },
      { nome: 'alca', forma: 'barra reta de 480 por 36 por 36 mm centrada em y 1000 e z -482', tecnica: 'cubo' },
    ],
    criteriosDeReprovacao: [
      'grade de arame ou um cilindro por arame no cesto',
      'alça fora de y 1000 no centro',
      'a alça do lado +Z',
      'cesto fora de 900 por 550 mm',
      'parte aberta ou flutuando',
      'roda presa ao suporte só pela face, sem garfo',
      'V de dois chanfros numa junta encostada',
      'mais de quatro cores',
      'texto, marca ou logotipo',
      'mais de 2000 triângulos',
    ],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
