/* jogo-gondola — gôndola de supermercado para o jogo (plano 2026-12-10-pecas-do-jogo, fatia 3).
 *
 * Gôndola de um lado só, low poly cartoon, de 1200 por 1600 por 500 mm: base e rodapé, duas laterais, faixas verde folha na frente da base e das laterais, painel de fundo, topo e três
 * prateleiras (tabuleiro e borda frontal) com seis posições de produto cada. Referencial da receita: y para cima, o chão em y = 0,
 * o centro em x = 0 e z = 0; a frente, de onde se pegam os produtos, aponta para +z. A prateleira 1 é a de baixo; as posições 01 a 06
 * vão da esquerda para a direita olhando de frente. */
const m = (mm) => mm / 1000;

export const TABELA = {
  largura: 1200, altura: 1600, profundidade: 500,
  base_altura: 100, base_chanfro: 16,
  rodape_altura: 80, rodape_espessura: 30, rodape_recuo: 20, rodape_chanfro: 6,
  lateral_espessura: 40, lateral_chanfro: 8,
  topo_altura: 60, topo_chanfro: 10,
  painel_espessura: 24, painel_chanfro: 4,
  prateleira_1_topo: 400, prateleira_passo: 400,
  tabuleiro_espessura: 30, tabuleiro_chanfro: 5,
  borda_espessura: 24, borda_altura: 55, borda_chanfro: 4,
  faixa_espessura: 8,
  produto_passo: 180, produto_recuo: 90,
};

const D_alturaMiolo = (T) => T.altura - T.base_altura - T.topo_altura;

export function derivar(T) {
  const larguraUtil = T.largura - 2 * T.lateral_espessura;
  const alturaMiolo = T.altura - T.base_altura - T.topo_altura;
  const zFrente = T.profundidade / 2;
  const zFundo = -T.profundidade / 2 + T.painel_espessura;
  const tabuleiroProfundidade = zFrente - T.borda_espessura - zFundo;
  const prateleiras = [0, 1, 2].map((i) => {
    const topo = T.prateleira_1_topo + i * T.prateleira_passo;
    return { topo, baseTabuleiro: topo - T.tabuleiro_espessura };
  });
  return {
    larguraUtil, alturaMiolo, zFrente, zFundo, tabuleiroProfundidade, prateleiras,
    lateralX: (T.largura - T.lateral_espessura) / 2,
    painelZ: -T.profundidade / 2 + T.painel_espessura / 2,
    tabuleiroZ: (zFundo + zFrente - T.borda_espessura) / 2,
    bordaZ: zFrente - T.borda_espessura / 2,
    rodapeZ: zFrente - T.rodape_recuo - T.rodape_espessura / 2,
    /* Cada faixa verde cobre exatamente a face plana da frente da peça que ela veste (a que sobra do chanfro) e sai faixa_espessura para a frente. */
    faixaBase: { x: 0, y: T.base_chanfro, larg: T.largura - 2 * T.base_chanfro, alt: T.base_altura - 2 * T.base_chanfro },
    faixaLateral: { y: T.base_altura + T.lateral_chanfro, larg: T.lateral_espessura - 2 * T.lateral_chanfro, alt: D_alturaMiolo(T) - 2 * T.lateral_chanfro },
    produtoZ: T.produto_recuo,
    produtoX: [0, 1, 2, 3, 4, 5].map((j) => (j - 2.5) * T.produto_passo),
  };
}

export function gerarPassos(T) {
  const D = derivar(T);
  const passos = [];
  let id = 0;
  const caixa = (nome, larg, alt, prof, chanfro, em, material) => {
    id += 1;
    const sel = { origem: { op: 'chamferBox', id } };
    passos.push(['chamferBox', { origemId: id, larg: m(larg), alt: m(alt), prof: m(prof), chanfro: m(chanfro), em: [m(em[0]), m(em[1]), m(em[2])] }]);
    passos.push(['parte', { nome, sel }], ['material', { sel, usa: material }]);
  };
  /* Base e topo: prisma de planta chanfrada só nos cantos verticais (faces de cima e de baixo planas), e laterais em cubo liso: a junta lateral-base e lateral-topo fica reta, sem o V de dois chanfros. */
  const prisma = (nome, larg, prof, c, alt, y, material) => {
    id += 1;
    const x = m(larg) / 2, z = m(prof) / 2, k = m(c);
    const perfil = [[-x + k, -z], [x - k, -z], [x, -z + k], [x, z - k], [x - k, z], [-x + k, z], [-x, z - k], [-x, -z + k]];
    const sel = { origem: { op: 'extrusao', id } };
    passos.push(['extrusao', { origemId: id, perfil, altura: m(alt), em: [0, m(y), 0] }]);
    passos.push(['parte', { nome, sel }], ['material', { sel, usa: material }]);
  };
  const bloco = (nome, larg, alt, prof, em, material) => {
    id += 1;
    const sel = { origem: { op: 'cubo', id } };
    passos.push(['cubo', { origemId: id, larg: m(larg), alt: m(alt), prof: m(prof), em: [m(em[0]), m(em[1]), m(em[2])] }]);
    passos.push(['parte', { nome, sel }], ['material', { sel, usa: material }]);
  };
  prisma('base', T.largura, T.profundidade, T.base_chanfro, T.base_altura, 0, 'cinza-claro');
  caixa('rodape', T.largura - 2 * T.lateral_espessura, T.rodape_altura, T.rodape_espessura, T.rodape_chanfro, [0, T.base_altura, D.rodapeZ], 'cinza-claro');
  bloco('lateralesq', T.lateral_espessura, D.alturaMiolo, T.profundidade, [-D.lateralX, T.base_altura, 0], 'branco-quente');
  bloco('lateraldir', T.lateral_espessura, D.alturaMiolo, T.profundidade, [D.lateralX, T.base_altura, 0], 'branco-quente');
  caixa('painel', D.larguraUtil, D.alturaMiolo, T.painel_espessura, T.painel_chanfro, [0, T.base_altura, D.painelZ], 'branco-quente');
  prisma('topo', T.largura, T.profundidade, T.topo_chanfro, T.topo_altura, T.altura - T.topo_altura, 'branco-quente');
  /* Faixas verdes na frente (+z): uma na base e uma em cada lateral, extrudidas em z a partir da face plana da frente. O eixo v do perfil aponta para -y. */
  const faixa = (nome, larg, alt, x, y) => {
    id += 1;
    const sel = { origem: { op: 'extrusao', id } };
    passos.push(['extrusao', { origemId: id, perfil: { retangulo: { largura: m(larg), profundidade: m(alt), centro: [m(x), -m(y + alt / 2)] } }, altura: m(T.faixa_espessura), eixo: 'z', em: [0, 0, m(D.zFrente)] }]);
    passos.push(['parte', { nome, sel }], ['material', { sel, usa: 'verde-folha' }]);
  };
  faixa('faixabase', D.faixaBase.larg, D.faixaBase.alt, 0, D.faixaBase.y);
  faixa('faixalateralesq', D.faixaLateral.larg, D.faixaLateral.alt, -D.lateralX, D.faixaLateral.y);
  faixa('faixalateraldir', D.faixaLateral.larg, D.faixaLateral.alt, D.lateralX, D.faixaLateral.y);
  D.prateleiras.forEach((p, i) => {
    caixa(`tabuleiro${i + 1}`, D.larguraUtil, T.tabuleiro_espessura, D.tabuleiroProfundidade, T.tabuleiro_chanfro, [0, p.baseTabuleiro, D.tabuleiroZ], 'cinza-claro');
    caixa(`borda${i + 1}`, D.larguraUtil, T.borda_altura, T.borda_espessura, T.borda_chanfro, [0, p.baseTabuleiro, D.bordaZ], 'laranja');
  });
  return passos;
}

export const MATERIAIS = {
  'branco-quente': { tipo: 'liso', cor: '#FBF7F0' },
  'cinza-claro': { tipo: 'liso', cor: '#D9D9D9' },
  laranja: { tipo: 'liso', cor: '#F2A65A' },
  'verde-folha': { tipo: 'liso', cor: '#7FB77E' },
};

function ancoras(T) {
  const D = derivar(T);
  const a = {};
  D.prateleiras.forEach((p, i) => D.produtoX.forEach((x, j) => {
    a[`ancora-prateleira-${i + 1}-${String(j + 1).padStart(2, '0')}`] = [m(x), m(p.topo), m(D.produtoZ)];
  }));
  return a;
}

const receita = {
  meta: { nome: 'jogo-gondola', desc: 'gôndola de supermercado low poly cartoon: três prateleiras de seis posições, base com rodapé, painel de fundo, laterais e topo' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: {
    origem: 'chão sob a gôndola, no meio da largura e da profundidade; y para cima',
    frenteDaPeca: '+z',
    ...ancoras(TABELA),
  },
  PLANO: {
    categoria: 'moveis',
    objeto: 'gôndola de supermercado de um lado só, de 1200 por 1600 por 500 mm, com três prateleiras de seis posições de produto',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura da gôndola', milimetros: 1600 },
    partes: [
      { nome: 'base', forma: 'placa de 1200 por 100 por 500 mm com os quatro cantos verticais chanfrados e faces de cima e de baixo planas', tecnica: 'extrusao' },
      { nome: 'rodape', forma: 'faixa de 1120 por 80 por 30 mm sobre a base, recuada 20 mm da frente', tecnica: 'chamferBox' },
      { nome: 'lateralesq', forma: 'painel liso de 40 por 1440 por 500 mm na esquerda, sem chanfro', tecnica: 'cubo' },
      { nome: 'lateraldir', forma: 'painel liso de 40 por 1440 por 500 mm na direita, sem chanfro', tecnica: 'cubo' },
      { nome: 'painel', forma: 'painel de fundo de 1120 por 1440 por 24 mm entre as laterais', tecnica: 'chamferBox' },
      { nome: 'topo', forma: 'tampo de 1200 por 60 por 500 mm com os quatro cantos verticais chanfrados e faces planas', tecnica: 'extrusao' },
      { nome: 'faixabase', forma: 'faixa verde folha de 1168 por 68 por 8 mm colada na frente da base, sobre a face plana da frente da base', tecnica: 'extrusao' },
      { nome: 'faixalateralesq', forma: 'faixa verde folha de 24 por 1424 por 8 mm colada na frente da lateral esquerda', tecnica: 'extrusao' },
      { nome: 'faixalateraldir', forma: 'faixa verde folha de 24 por 1424 por 8 mm colada na frente da lateral direita', tecnica: 'extrusao' },
      { nome: 'tabuleiro1', forma: 'tabuleiro de 1120 por 30 mm com topo em y 400', tecnica: 'chamferBox' },
      { nome: 'borda1', forma: 'borda frontal de 55 mm de altura e 24 mm de espessura, em laranja', tecnica: 'chamferBox' },
      { nome: 'tabuleiro2', forma: 'tabuleiro de 1120 por 30 mm com topo em y 800', tecnica: 'chamferBox' },
      { nome: 'borda2', forma: 'borda frontal de 55 mm de altura e 24 mm de espessura, em laranja', tecnica: 'chamferBox' },
      { nome: 'tabuleiro3', forma: 'tabuleiro de 1120 por 30 mm com topo em y 1200', tecnica: 'chamferBox' },
      { nome: 'borda3', forma: 'borda frontal de 55 mm de altura e 24 mm de espessura, em laranja', tecnica: 'chamferBox' },
    ],
    criteriosDeReprovacao: [
      'altura, largura ou fundo diferentes de 1600, 1200 e 500 mm',
      'vão acima de um tabuleiro menor que 300 mm',
      'menos de três prateleiras ou de 18 âncoras',
      'uma âncora fora da superfície do tabuleiro',
      'mais de quatro cores, ou cor fora da paleta',
      'faixa verde folha ausente na base ou nas laterais, ou fora da frente',
      'marca, texto ou logotipo',
    ],
  },
  contatos: [
    { par: ['base', 'faixabase'], motivo: 'a faixa verde assenta na face plana da frente da base, em z 250' },
    { par: ['lateralesq', 'faixalateralesq'], motivo: 'a faixa verde assenta na face plana da frente da lateral esquerda, em z 250' },
    { par: ['lateraldir', 'faixalateraldir'], motivo: 'a faixa verde assenta na face plana da frente da lateral direita, em z 250' },
    { par: ['base', 'rodape'], motivo: 'o rodapé assenta na face de cima da base, em y 100' },
    { par: ['base', 'lateralesq'], motivo: 'a lateral assenta na face de cima da base' },
    { par: ['base', 'lateraldir'], motivo: 'a lateral assenta na face de cima da base' },
    { par: ['base', 'painel'], motivo: 'o painel assenta na face de cima da base' },
    { par: ['topo', 'lateralesq'], motivo: 'o topo assenta sobre a lateral, em y 1540' },
    { par: ['topo', 'lateraldir'], motivo: 'o topo assenta sobre a lateral, em y 1540' },
    { par: ['topo', 'painel'], motivo: 'o topo assenta sobre o painel, em y 1540' },
    { par: ['painel', 'lateralesq'], motivo: 'o painel encosta na face interna da lateral esquerda, em x -560' },
    { par: ['painel', 'lateraldir'], motivo: 'o painel encosta na face interna da lateral direita, em x 560' },
    { par: ['rodape', 'lateralesq'], motivo: 'o rodapé vai de uma lateral à outra e encosta na face interna esquerda' },
    { par: ['rodape', 'lateraldir'], motivo: 'o rodapé vai de uma lateral à outra e encosta na face interna direita' },
    ...[1, 2, 3].flatMap((n) => [
      { par: [`borda${n}`, 'lateralesq'], motivo: 'a borda vai de uma lateral à outra e encosta na face interna esquerda' },
      { par: [`borda${n}`, 'lateraldir'], motivo: 'a borda vai de uma lateral à outra e encosta na face interna direita' },
      { par: [`tabuleiro${n}`, 'painel'], motivo: 'o tabuleiro encosta na frente do painel de fundo, em z -226' },
      { par: [`tabuleiro${n}`, 'lateralesq'], motivo: 'o tabuleiro encosta na face interna da lateral esquerda' },
      { par: [`tabuleiro${n}`, 'lateraldir'], motivo: 'o tabuleiro encosta na face interna da lateral direita' },
      { par: [`tabuleiro${n}`, `borda${n}`], motivo: 'a borda continua o tabuleiro na frente, em z 226' },
    ]),
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
