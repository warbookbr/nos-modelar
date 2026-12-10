/* jogo-casa — casa simples cartoon low poly para o jogo educativo (plano 2026-12-10-pecas-do-jogo, fatia 4).
 *
 * Planta de 8000 por 6000 mm, pé-direito de 2600 mm, paredes de 200 mm com chanfro de 30 mm. Cozinha e sala integradas, quarto no canto de trás
 * à direita, parede da frente (+z) reduzida a uma mureta e parede da direita baixa, na mesma altura da mureta, para a câmera ver o quarto, sem telhado. Os vãos de janela são feitos por segmentos de parede (peitoral e
 * verga); a entrada é uma abertura sem folha na parede baixa da direita, marcada por um portal em U invertido. Cada parte é um sólido fechado. Sem marca, sem texto.
 * Referencial da receita: y para cima, o chão em y = 0 (face de baixo do piso), o centro da planta em x = 0 e z = 0; a frente aponta para +z. */
const m = (mm) => mm / 1000;

export const TABELA = {
  casa_largura: 8000, casa_profundidade: 6000, piso_espessura: 100, piso_chanfro: 20,
  parede_espessura: 200, pe_direito: 2600, parede_chanfro: 30,
  mureta_altura: 400, divisoria_altura: 1400,
  janela_peitoral: 900, janela_altura: 1000,
  janA_cx: -1800, janA_largura: 1400, janB_cx: 2800, janB_largura: 1200, janE_cz: 0, janE_largura: 1200,
  porta_cz: 1450, porta_largura: 1000, porta_altura: 2100, portal_batente: 100,
  divisoria_cx: 1500, divisoria_cz: -200, quarto_porta_x0: 2200, quarto_porta_largura: 900,
  rodape_altura: 150, rodape_espessura: 60, rodape_chanfro: 20,
  varanda_largura: 1800, varanda_profundidade: 2000, varanda_altura: 60, varanda_chanfro: 12,
  canteiro_largura: 1800, canteiro_profundidade: 2000, canteiro_altura: 60, canteiro_chanfro: 12,
  geladeira_recuo: 700, cozinha_recuo_z: 400, fogao_x: -1800, mesa_x: -700, mesa_z: 700, cama_x: 2700, cama_z: -1600,
};

export function derivar(T) {
  const hx = T.casa_largura / 2;
  const hz = T.casa_profundidade / 2;
  const e = T.parede_espessura;
  const yPiso = T.piso_espessura;
  const yTopo = yPiso + T.pe_direito;
  const yJanBaixo = yPiso + T.janela_peitoral;
  const yJanAlto = yJanBaixo + T.janela_altura;
  const yPorta = yPiso + T.porta_altura;
  const yDiv = yPiso + T.divisoria_altura;
  const yMureta = yPiso + T.mureta_altura;
  const yRod = yPiso + T.rodape_altura;
  const r = T.rodape_espessura;
  const dx = T.divisoria_cx;
  const dz = T.divisoria_cz;
  const qx0 = T.quarto_porta_x0;
  const qx1 = qx0 + T.quarto_porta_largura;
  const jA = [T.janA_cx - T.janA_largura / 2, T.janA_cx + T.janA_largura / 2];
  const jB = [T.janB_cx - T.janB_largura / 2, T.janB_cx + T.janB_largura / 2];
  const jE = [T.janE_cz - T.janE_largura / 2, T.janE_cz + T.janE_largura / 2];
  const pz = [T.porta_cz - T.porta_largura / 2, T.porta_cz + T.porta_largura / 2];
  return { hx, hz, e, yPiso, yTopo, yJanBaixo, yJanAlto, yPorta, yDiv, yMureta, yRod, r, dx, dz, qx0, qx1, jA, jB, jE, pz };
}

/* Tabela das partes: nome, material, faixas [min, max] em x, y e z (mm), chanfro e a descrição que vai ao PLANO. */
export function partesDaCasa(T) {
  const D = derivar(T);
  const { hx, hz, e, yPiso, yTopo, yJanBaixo, yJanAlto, yPorta, yDiv, yMureta, yRod, r, dx, dz, qx0, qx1, jA, jB, jE, pz } = D;
  const c = T.parede_chanfro;
  const cr = T.rodape_chanfro;
  const P = (nome, mat, x, y, z, ch, forma) => ({ nome, mat, x, y, z, ch, forma });
  const parede = 'parede de 200 mm de espessura';
  return [
    P('piso', 'madeira-clara', [-hx, hx], [0, yPiso], [-hz, hz], T.piso_chanfro, 'laje do piso de 8000 por 100 por 6000 mm, de y 0 a y 100'),
    P('canteiro', 'madeira-escura', [-hx - T.canteiro_largura, -hx], [0, T.canteiro_altura], [-T.canteiro_profundidade / 2, T.canteiro_profundidade / 2], T.canteiro_chanfro,
      'canteiro de terra de 1800 por 60 por 2000 mm do lado de fora da parede da esquerda, encostado no piso'),
    P('varanda', 'madeira-clara', [hx, hx + T.varanda_largura], [0, T.varanda_altura], [T.porta_cz - T.varanda_profundidade / 2, T.porta_cz + T.varanda_profundidade / 2], T.varanda_chanfro,
      'deck da entrada de 1800 por 60 por 2000 mm do lado de fora da parede da direita, diante do portal, encostado no piso; espelha o canteiro para o centro da peça ficar no centro da casa'),
    P('muretaFrente', 'azul-ceu', [-hx, hx], [yPiso, yMureta], [hz - e, hz], c, 'mureta baixa de 400 mm no lugar da parede da frente (+z), de ponta a ponta'),

    P('fundo1', 'branco-quente', [-hx, jA[0]], [yPiso, yTopo], [-hz, -hz + e], c, `${parede} do fundo, trecho cheio à esquerda da janela da cozinha`),
    P('peitoralJanelaA', 'branco-quente', [jA[0], jA[1]], [yPiso, yJanBaixo], [-hz, -hz + e], c, 'peitoral sob a janela da cozinha, de y 100 a y 1000'),
    P('vergaJanelaA', 'branco-quente', [jA[0], jA[1]], [yJanAlto, yTopo], [-hz, -hz + e], c, 'verga sobre a janela da cozinha, de y 2000 a y 2700'),
    P('fundo2', 'branco-quente', [jA[1], jB[0]], [yPiso, yTopo], [-hz, -hz + e], c, `${parede} do fundo, trecho cheio entre as duas janelas`),
    P('peitoralJanelaB', 'branco-quente', [jB[0], jB[1]], [yPiso, yJanBaixo], [-hz, -hz + e], c, 'peitoral sob a janela do quarto'),
    P('vergaJanelaB', 'branco-quente', [jB[0], jB[1]], [yJanAlto, yTopo], [-hz, -hz + e], c, 'verga sobre a janela do quarto'),
    P('fundo3', 'branco-quente', [jB[1], hx], [yPiso, yTopo], [-hz, -hz + e], c, `${parede} do fundo, trecho cheio à direita da janela do quarto`),

    P('esq1', 'branco-quente', [-hx, -hx + e], [yPiso, yTopo], [-hz + e, jE[0]], c, `${parede} da esquerda, trecho cheio do fundo até a janela da sala`),
    P('peitoralJanelaE', 'branco-quente', [-hx, -hx + e], [yPiso, yJanBaixo], [jE[0], jE[1]], c, 'peitoral sob a janela da sala'),
    P('vergaJanelaE', 'branco-quente', [-hx, -hx + e], [yJanAlto, yTopo], [jE[0], jE[1]], c, 'verga sobre a janela da sala'),
    P('esq2', 'branco-quente', [-hx, -hx + e], [yPiso, yTopo], [jE[1], hz - e], c, `${parede} da esquerda, trecho cheio da janela da sala até a mureta`),

    P('dir1', 'branco-quente', [hx - e, hx], [yPiso, yMureta], [-hz + e, pz[0]], c, 'parede baixa da direita, na altura da mureta (400 mm), do fundo até a entrada'),
    P('dir2', 'branco-quente', [hx - e, hx], [yPiso, yMureta], [pz[1], hz - e], c, 'parede baixa da direita, na altura da mureta (400 mm), da entrada até a mureta da frente'),
    P('portal', 'vermelho-tomate', [hx - e, hx], [yPiso, yPorta], pz, 0,
      'portal da entrada, batente em U invertido inteiro de 1000 por 2100 mm e 200 mm de profundidade (dois montantes de 100 mm e a travessa de 100 mm), sem folha, em cor de destaque'),

    P('divisoriaX', 'branco-quente', [dx - e / 2, dx + e / 2], [yPiso, yDiv], [-hz + e, dz + e / 2], c, 'meia-parede de 1400 mm entre a cozinha e o quarto, do fundo até a face da frente do quarto'),
    P('divisoriaZ1', 'branco-quente', [dx + e / 2, qx0], [yPiso, yDiv], [dz - e / 2, dz + e / 2], c, 'meia-parede do quarto voltada para a sala, trecho junto à divisória, até o vão da porta do quarto'),
    P('divisoriaZ2', 'branco-quente', [qx1, hx - e], [yPiso, yDiv], [dz - e / 2, dz + e / 2], c, 'meia-parede do quarto voltada para a sala, do vão da porta do quarto até a parede da direita'),

    P('rodapeFundoSala', 'azul', [-hx + e + r, dx - e / 2], [yPiso, yRod], [-hz + e, -hz + e + r], cr, 'rodapé de 150 mm no fundo da cozinha, do rodapé da esquerda até a divisória'),
    P('rodapeFundoQuarto', 'azul', [dx + e / 2, hx - e - r], [yPiso, yRod], [-hz + e, -hz + e + r], cr, 'rodapé de 150 mm no fundo do quarto'),
    P('rodapeEsq', 'azul', [-hx + e, -hx + e + r], [yPiso, yRod], [-hz + e, hz - e], cr, 'rodapé de 150 mm ao longo da parede da esquerda, de ponta a ponta'),
    P('rodapeDirA', 'azul', [hx - e - r, hx - e], [yPiso, yRod], [-hz + e, dz - e / 2], cr, 'rodapé de 150 mm na parede da direita, dentro do quarto'),
    P('rodapeDirB', 'azul', [hx - e - r, hx - e], [yPiso, yRod], [dz + e / 2, pz[0]], cr, 'rodapé de 150 mm na parede da direita, da meia-parede do quarto até a porta'),
    P('rodapeDirC', 'azul', [hx - e - r, hx - e], [yPiso, yRod], [pz[1], hz - e], cr, 'rodapé de 150 mm na parede da direita, da porta até a mureta'),
  ];
}

export function gerarPassos(T) {
  const passos = [];
  const partes = partesDaCasa(T);
  partes.forEach((p, i) => {
    const id = i + 1;
    if (p.nome === 'portal') {
      const b = T.portal_batente;
      const [x0, x1] = p.x; const [y0, y1] = p.y; const [z0, z1] = p.z;
      const cx = m((x0 + x1) / 2);
      const bloco = (n, ya, yb, za, zb) => ({ origemId: id * 10 + n, larg: m(x1 - x0), alt: m(yb - ya), prof: m(zb - za), em: [cx, m(ya), m((za + zb) / 2)] });
      const peças = [bloco(1, y0, y1, z0, z0 + b), bloco(2, y0, y1, z1 - b, z1), bloco(3, y1 - b, y1, z0, z1)];
      peças.forEach((q) => passos.push(['cubo', q]));
      passos.push(['unir', { origemId: id, solidos: peças.map((q) => ({ origem: { op: 'cubo', id: q.origemId } })) }]);
      passos.push(['parte', { nome: p.nome, sel: { origem: { op: 'unir', id } } }]);
      passos.push(['material', { sel: { origem: { op: 'unir', id } }, usa: p.mat }]);
      return;
    }
    const [x0, x1] = p.x; const [y0, y1] = p.y; const [z0, z1] = p.z;
    passos.push(['chamferBox', { origemId: id, larg: m(x1 - x0), alt: m(y1 - y0), prof: m(z1 - z0), chanfro: m(p.ch), em: [m((x0 + x1) / 2), m(y0), m((z0 + z1) / 2)] }]);
    passos.push(['parte', { nome: p.nome, sel: { origem: { op: 'chamferBox', id } } }]);
    passos.push(['material', { sel: { origem: { op: 'chamferBox', id } }, usa: p.mat }]);
  });
  return passos;
}

export const MATERIAIS = {
  'branco-quente': { tipo: 'liso', cor: '#FBF7F0' },
  'madeira-clara': { tipo: 'liso', cor: '#C99A6B' },
  'madeira-escura': { tipo: 'liso', cor: '#8A5A3B' },
  'azul-ceu': { tipo: 'liso', cor: '#8EC5E8' },
  azul: { tipo: 'liso', cor: '#4F7CAC' },
  'vermelho-tomate': { tipo: 'liso', cor: '#E06C5A' },
};

const D0 = derivar(TABELA);
const PARTES0 = partesDaCasa(TABELA);
const piso = D0.yPiso;

/* Contatos declarados a partir da planta: o que assenta no piso, e as emendas das paredes entre si. */
const noPiso = ['muretaFrente', 'fundo1', 'peitoralJanelaA', 'fundo2', 'peitoralJanelaB', 'fundo3', 'esq1', 'peitoralJanelaE', 'esq2', 'dir1', 'dir2', 'portal',
  'divisoriaX', 'divisoriaZ1', 'divisoriaZ2', 'rodapeFundoSala', 'rodapeFundoQuarto', 'rodapeEsq', 'rodapeDirA', 'rodapeDirB', 'rodapeDirC'];
const emenda = (a, b, motivo) => ({ par: [a, b], motivo });
const CONTATOS = [
  ...noPiso.map((n) => emenda('piso', n, 'assenta na face de cima do piso, em y 100')),
  emenda('piso', 'varanda', 'o deck da entrada encosta na face +x do piso, em x 4000, diante do portal'),
  emenda('piso', 'canteiro', 'o canteiro encosta na face -x do piso, em x -4000'),
  emenda('fundo1', 'peitoralJanelaA', 'emenda lateral da parede do fundo no vão da janela da cozinha'),
  emenda('peitoralJanelaA', 'fundo2', 'emenda lateral da parede do fundo no vão da janela da cozinha'),
  emenda('fundo1', 'vergaJanelaA', 'a verga encosta no trecho cheio à esquerda'),
  emenda('vergaJanelaA', 'fundo2', 'a verga encosta no trecho cheio à direita'),
  emenda('fundo2', 'peitoralJanelaB', 'emenda lateral no vão da janela do quarto'),
  emenda('fundo2', 'vergaJanelaB', 'a verga encosta no trecho cheio à esquerda'),
  emenda('peitoralJanelaB', 'fundo3', 'emenda lateral no vão da janela do quarto'),
  emenda('vergaJanelaB', 'fundo3', 'a verga encosta no trecho cheio à direita'),
  emenda('fundo1', 'esq1', 'a parede da esquerda encosta no fim da parede do fundo, em z -2800'),
  emenda('esq1', 'peitoralJanelaE', 'emenda no vão da janela da sala'),
  emenda('esq1', 'vergaJanelaE', 'a verga encosta no trecho cheio'),
  emenda('peitoralJanelaE', 'esq2', 'emenda no vão da janela da sala'),
  emenda('vergaJanelaE', 'esq2', 'a verga encosta no trecho cheio'),
  emenda('esq2', 'muretaFrente', 'a parede da esquerda encosta na face interna da mureta, em z 2800'),
  emenda('fundo3', 'dir1', 'a parede da direita encosta no fim da parede do fundo, em z -2800'),
  emenda('dir2', 'muretaFrente', 'a parede da direita encosta na face interna da mureta, em z 2800'),
  emenda('dir1', 'portal', 'o montante do portal encosta na ponta da parede baixa, em z 950'),
  emenda('dir2', 'portal', 'o montante do portal encosta na ponta da parede baixa, em z 1950'),
  emenda('fundo2', 'divisoriaX', 'a meia-parede sai da face interna da parede do fundo, em z -2800'),
  emenda('divisoriaX', 'divisoriaZ1', 'a meia-parede do quarto sai da face da divisória, em x 1600'),
  emenda('dir1', 'divisoriaZ2', 'a meia-parede do quarto encosta na parede da direita, em x 3800'),
  emenda('fundo1', 'rodapeFundoSala', 'o rodapé encosta na face interna da parede do fundo'),
  emenda('fundo3', 'rodapeFundoQuarto', 'o rodapé encosta na face interna da parede do fundo'),
  emenda('esq1', 'rodapeEsq', 'o rodapé encosta na face interna da parede da esquerda'),
  emenda('dir1', 'rodapeDirA', 'o rodapé encosta na face interna da parede da direita'),
  emenda('dir1', 'rodapeDirB', 'o rodapé encosta na face interna da parede da direita'),
  emenda('dir2', 'rodapeDirC', 'o rodapé encosta na face interna da parede da direita'),
  emenda('esq2', 'rodapeEsq', 'o rodapé encosta na face interna da parede da esquerda'),
  emenda('fundo1', 'rodapeEsq', 'o rodapé da esquerda começa na face interna da parede do fundo, em z -2800'),
  emenda('fundo2', 'rodapeFundoQuarto', 'o rodapé encosta na face interna da parede do fundo'),
  emenda('fundo2', 'rodapeFundoSala', 'o rodapé encosta na face interna da parede do fundo'),
  emenda('fundo3', 'rodapeDirA', 'o rodapé da direita começa na face interna da parede do fundo, em z -2800'),
  emenda('muretaFrente', 'rodapeDirC', 'o rodapé termina na face interna da mureta, em z 2800'),
  emenda('muretaFrente', 'rodapeEsq', 'o rodapé termina na face interna da mureta, em z 2800'),
  emenda('peitoralJanelaA', 'rodapeFundoSala', 'o rodapé encosta no peitoral da janela da cozinha'),
  emenda('peitoralJanelaB', 'rodapeFundoQuarto', 'o rodapé encosta no peitoral da janela do quarto'),
  emenda('peitoralJanelaE', 'rodapeEsq', 'o rodapé encosta no peitoral da janela da sala'),
  emenda('divisoriaX', 'rodapeFundoQuarto', 'o rodapé do fundo do quarto termina na face da divisória, em x 1600'),
  emenda('divisoriaX', 'rodapeFundoSala', 'o rodapé do fundo da cozinha termina na face da divisória, em x 1400'),
  emenda('divisoriaZ2', 'rodapeDirA', 'o rodapé da direita termina na face da meia-parede do quarto, em z -300'),
  emenda('divisoriaZ2', 'rodapeDirB', 'o rodapé da direita começa na face da meia-parede do quarto, em z -100'),
  emenda('rodapeFundoSala', 'rodapeEsq', 'o rodapé do fundo termina na face do rodapé da esquerda, em x -3740'),
  emenda('rodapeDirA', 'rodapeFundoQuarto', 'o rodapé do fundo termina na face do rodapé da direita, em x 3740'),
];

const ancora = (x, z, y = piso) => [m(x), m(y), m(z)];

const receita = {
  meta: { nome: 'jogo-casa', desc: 'casa simples cartoon low poly para o jogo educativo: cozinha e sala integradas, quarto, mureta na frente, sem telhado, com âncoras para os móveis' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: {
    origem: 'chão sob o centro da planta, no meio da largura e da profundidade; y para cima',
    frenteDaPeca: '+z',
    'ancora-geladeira': ancora(-D0.hx + TABELA.geladeira_recuo, -D0.hz + D0.e + TABELA.cozinha_recuo_z),
    'ancora-fogao': ancora(TABELA.fogao_x, -D0.hz + D0.e + TABELA.cozinha_recuo_z),
    'ancora-mesa': ancora(TABELA.mesa_x, TABELA.mesa_z),
    'ancora-cama': ancora(TABELA.cama_x, TABELA.cama_z),
    'ancora-porta': ancora(D0.hx, TABELA.porta_cz),
    'ancora-horta': ancora(-D0.hx - TABELA.canteiro_largura / 2, 0, TABELA.canteiro_altura),
  },
  PLANO: {
    objeto: 'casa de 8000 por 6000 mm, pé-direito de 2600 mm: cozinha, sala e quarto, paredes chanfradas, janelas em vão, mureta na frente, parede baixa da direita com portal de entrada sem folha, sem telhado',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'pé-direito', milimetros: 2600 },
    partes: PARTES0.map((p) => ({ nome: p.nome, forma: p.forma, tecnica: 'chamferBox' })),
    criteriosDeReprovacao: ['planta diferente de 8000 por 6000 mm', 'parede da frente (+z) ou parede da direita mais alta que a mureta de 400 mm, ou telhado cobrindo a vista de cima', 'janela fechada por parede, em vez de vão', 'folha na entrada, ou portal sem cor de destaque', 'mais de seis cores', 'texto, marca ou número', 'parte aberta ou parte que atravessa outra', 'móvel modelado dentro da casa'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
