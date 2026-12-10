/* jogo-carrinho — carrinho de supermercado cartoon low poly, o protagonista da corrida do jogo educativo (plano 2026-12-10-pecas-do-jogo, fatia 3, carrinho novo).
 *
 * Cesto azul afunilado (mais largo em cima que embaixo), de casca contínua com os cantos verticais arredondados: um loft de planta arredondada menos o miolo e
 * menos as janelas de cantos arredondados (3 em cada lateral, 2 na frente). Aro grosso e arredondado branco quente na borda de cima. Chassi grafite: duas
 * longarinas, quatro montantes que seguram o cesto, uma bandeja inferior entre as rodas e quatro suportes de rodízio. Rodas pretas com calota cinza claro, cada
 * uma presa por um garfo visível. Alça de punho arredondado vermelho tomate sobre duas hastes grafite atrás, a 1,0 m, e um assento infantil amarelo dobrado em
 * pé sobre o aro de trás, entre as hastes. Sem marca nem texto. As juntas encostadas são retas, sem chanfro nas faces que se tocam.
 * Referencial da receita: y para cima, o chão em y = 0, o centro em x = 0 e z = 0; a frente (o lado do cesto) aponta para +z, a alça fica em -z. */
const m = (mm) => mm / 1000;
const cap = (t) => t[0].toUpperCase() + t.slice(1);

export const TABELA = {
  /* cesto: planta de cima e de baixo (comprimento em z, largura em x), raio dos cantos verticais e alturas */
  topo_comprimento: 900, topo_largura: 550, topo_raio: 70, base_comprimento: 820, base_largura: 460, base_raio: 56,
  corpo_altura: 470, parede: 20, fundo_espessura: 24, cantos_segmentos: 6,
  /* aro: faixa grossa na borda de cima, com barriga de 6 mm para fora e lábio de 5 mm para dentro */
  aro_altura: 36, aro_barriga: 6, aro_folga_fora: 2, aro_labio: 5,
  /* janelas: 3 por lateral e 2 na frente, de cantos arredondados */
  janela_base: 120, janela_altura: 230, janela_raio: 40, janela_segmentos: 3,
  janela_lateral_comprimento: 200, janela_lateral_vao: 60, janela_frente_largura: 150, janela_frente_vao: 50,
  /* chassi */
  perfil: 44, longarina_x: 185, longarina_y: 150, longarina_altura: 40, longarina_frente: 420, longarina_tras: 500,
  montante_altura: 140, montante_z: 350,
  bandeja_espessura: 24, bandeja_folga_y: 4, bandeja_comprimento: 780, bandeja_raio: 24,
  suporte_altura: 60, suporte_comprimento: 64, suporte_z_frente: 384, suporte_z_tras: 400,
  /* rodas */
  roda_raio: 62, roda_largura: 36, roda_lados: 12, calota_raio: 28, calota_espessura: 8, calota_lados: 10,
  garfo_espessura: 10, garfo_folga_roda: 4, garfo_pe: 24,
  /* alça */
  haste_raio: 14, haste_lados: 8, haste_z: 482, alca_altura_centro: 1000, alca_comprimento: 440, alca_secao: 44, alca_raio: 14,
  /* assento infantil dobrado */
  assento_largura: 330, assento_altura: 150, assento_espessura: 24, assento_raio: 28,
};

export function derivar(T) {
  const longarinaTopo = T.longarina_y + T.longarina_altura;
  const fundoY = longarinaTopo + T.montante_altura;
  const topoY = fundoY + T.corpo_altura;
  const aroTopoY = topoY + T.aro_altura;
  const alcaBase = T.alca_altura_centro - T.alca_secao / 2;
  /* planta externa do cesto na altura y (interpolada entre a base e o topo) */
  const planta = (y) => {
    const t = (y - fundoY) / T.corpo_altura;
    const l = (a, b) => a + (b - a) * t;
    return { c: l(T.base_comprimento, T.topo_comprimento), w: l(T.base_largura, T.topo_largura), r: l(T.base_raio, T.topo_raio) };
  };
  const roda = T.roda_raio * 2 + T.garfo_folga_roda;
  const xSuporteFora = T.longarina_x + T.perfil / 2;
  return {
    longarinaTopo, fundoY, topoY, aroTopoY, alcaBase, planta,
    fundoTopoY: fundoY + T.fundo_espessura,
    longarinaComprimento: T.longarina_frente + T.longarina_tras,
    longarinaZ: (T.longarina_frente - T.longarina_tras) / 2,
    suporteBase: T.longarina_y - T.suporte_altura,
    xSuporteFora,
    xRodaFora: xSuporteFora + T.roda_largura,
    xGarfoFora: xSuporteFora + T.roda_largura + T.garfo_espessura,
    garfoBaseY: roda, garfoTopoY: roda + T.garfo_espessura,
    xBandeja: T.longarina_x - T.perfil / 2,
    janelaY: fundoY + T.fundo_espessura + T.janela_base,
    hasteAltura: alcaBase - longarinaTopo,
    zAssento: -(T.topo_comprimento - T.parede - T.aro_labio + T.aro_folga_fora) / 2,
  };
}

const ID = { cesto: 1, miolo: 2, aro: 3, aroMiolo: 4, cestoFinal: 5, aroFinal: 6, mioloPlano: 7, lajeMiolo: 8, lajeBaixo: 9, lajeCima: 20, lajeAroBaixo: 21, lajeAroCima: 22, janela: 10, assento: 30, longarina: 40, montante: 44, bandeja: 48, suporte: 50, roda: 60, calota: 64, garfo: 70, haste: 80, alca: 90 };
const RODAS = [['fe', -1, 1], ['fd', 1, 1], ['te', -1, -1], ['td', 1, -1]];
const aliasRoda = (k) => `roda${cap(k)}`;
const aliasCalota = (k) => `calota${cap(k)}`;
const aliasHaste = (k) => `haste_${k}`;
const tresFaces = (id) => ({ unir: [
  { origem: { op: 'cilindro', id } }, { origem: { op: 'cilindro', id, tampa: 'fundo' } }, { origem: { op: 'cilindro', id, tampa: 'topo' } },
] });
export const ALIASES = [
  ...RODAS.map(([k], i) => [aliasRoda(k), tresFaces(ID.roda + i)]),
  ...RODAS.map(([k], i) => [aliasCalota(k), tresFaces(ID.calota + i)]),
  ...[['esquerda', 0], ['direita', 1]].map(([k, i]) => [aliasHaste(k), tresFaces(ID.haste + i)]),
];

export function gerarPassos(T) {
  const D = derivar(T);
  const P = [];
  const lado = (v) => (v < 0 ? 'esquerda' : 'direita');
  const fecha = (id, op, nome, material) => {
    const sel = { origem: { op, id } };
    P.push(['parte', { nome, sel }], ['material', { sel, usa: material }]);
  };
  const bloco = (id, nome, material, larg, alt, prof, x, y, z) => {
    P.push(['cubo', { origemId: id, larg: m(larg), alt: m(alt), prof: m(prof), em: [m(x), m(y), m(z)] }]);
    fecha(id, 'cubo', nome, material);
  };
  /* Planta de retângulo de canto arredondado (o loft em y lê o ponto como [z, x]: comprimento em z, largura em x), anti-horária, com o mesmo número de pontos em toda seção. */
  const contorno = (c, w, r) => {
    const pts = [];
    const ca = [c / 2 - r, -(c / 2 - r), -(c / 2 - r), c / 2 - r], cb = [w / 2 - r, w / 2 - r, -(w / 2 - r), -(w / 2 - r)];
    for (let q = 0; q < 4; q += 1) {
      for (let k = 0; k <= T.cantos_segmentos; k += 1) {
        const a = ((q + k / T.cantos_segmentos) * Math.PI) / 2;
        pts.push([m(ca[q] + r * Math.cos(a)), m(cb[q] + r * Math.sin(a))]);
      }
    }
    return pts;
  };
  const secao = (y, c, w, r) => ({ pos: [0, m(y), 0], contorno: contorno(c, w, r) });

  /* O loft só fecha com a ponta em polo: cada solido de loft passa das duas faces planas e termina num polo, e duas lajes tiradas (ou uma interseção) deixam as faces planas. */
  const ponta = (y) => ({ pos: [0, m(y), 0], raio: 0 });
  const NL = contorno(1, 1, 0.1).length;
  const laje = (id, y0, y1) => {
    P.push(['cubo', { origemId: id, larg: m(1200), alt: m(y1 - y0), prof: m(1500), em: [0, m(y0), 0] }]);
    return { origem: { op: 'cubo', id } };
  };
  const plantaEm = (y, d = 0) => { const q = D.planta(y); return secao(y, q.c + 2 * d, q.w + 2 * d, q.r + d); };
  const e = T.parede, g = 30;

  /* Cesto: loft afunilado externo menos o miolo (também afunilado, de fundo plano) menos as lajes de cima e de baixo menos as janelas. */
  P.push(['loft', { origemId: ID.cesto, lados: NL, secoes: [ponta(D.fundoY - g - 1), plantaEm(D.fundoY - g), plantaEm(D.topoY + g), ponta(D.topoY + g + 1)] }]);
  const mi = (y) => { const q = D.planta(y); return secao(y, q.c - 2 * e, q.w - 2 * e, q.r - e); };
  P.push(['loft', { origemId: ID.miolo, lados: NL, secoes: [ponta(D.fundoTopoY - 21), mi(D.fundoTopoY - 20), mi(D.topoY + g), ponta(D.topoY + g + 1)] }]);
  P.push(['intersectar', { origemId: ID.mioloPlano, solidos: [{ origem: { op: 'loft', id: ID.miolo } }, laje(ID.lajeMiolo, D.fundoTopoY, D.topoY + 100)] }]);
  const cortes = [{ origem: { op: 'loft', id: ID.cesto } }, { origem: { op: 'intersectar', id: ID.mioloPlano } },
    laje(ID.lajeBaixo, D.fundoY - 200, D.fundoY), laje(ID.lajeCima, D.topoY, D.topoY + 200)];
  const zl = T.janela_lateral_comprimento, passoL = zl + T.janela_lateral_vao;
  const xf = T.janela_frente_largura, passoF = xf + T.janela_frente_vao;
  /* Extrusão em x: o eixo u do perfil vai para y e o v para z. Atravessa as duas laterais de uma vez. */
  [-1, 0, 1].forEach((k, i) => {
    P.push(['extrusao', { origemId: ID.janela + i, perfil: { retangulo: { largura: m(T.janela_altura), profundidade: m(zl), cantos: m(T.janela_raio) } }, segmentosArco: T.janela_segmentos, altura: m(T.topo_largura + 100), eixo: 'x', em: [m(-(T.topo_largura + 100) / 2), m(D.janelaY + T.janela_altura / 2), m(k * passoL)] }]);
    cortes.push({ origem: { op: 'extrusao', id: ID.janela + i } });
  });
  /* Extrusão em z: u vai para x e v para y. Só a frente (z de 300 a 520), para a traseira ficar inteira. */
  [-1, 1].forEach((k, i) => {
    P.push(['extrusao', { origemId: ID.janela + 3 + i, perfil: { retangulo: { largura: m(xf), profundidade: m(T.janela_altura), cantos: m(T.janela_raio) } }, segmentosArco: T.janela_segmentos, altura: m(220), eixo: 'z', em: [m(k * passoF / 2), m(D.janelaY + T.janela_altura / 2), m(300)] }]);
    cortes.push({ origem: { op: 'extrusao', id: ID.janela + 3 + i } });
  });
  P.push(['subtrair', { origemId: ID.cestoFinal, solidos: cortes }]);
  fecha(ID.cestoFinal, 'subtrair', 'cesto', 'azul');

  /* Aro: loft de barriga (mais largo no meio) menos o miolo com lábio, menos as lajes. */
  const top = D.planta(D.topoY);
  const aroY1 = D.topoY + T.aro_altura / 2;
  const aro = (y, d) => secao(y, top.c + 2 * d, top.w + 2 * d, top.r + d);
  P.push(['loft', { origemId: ID.aro, lados: NL, secoes: [ponta(D.topoY - g - 1), aro(D.topoY - g, T.aro_folga_fora), aro(D.topoY, T.aro_folga_fora), aro(aroY1, T.aro_barriga), aro(D.aroTopoY, T.aro_folga_fora), aro(D.aroTopoY + g, T.aro_folga_fora), ponta(D.aroTopoY + g + 1)] }]);
  const li = (y) => secao(y, top.c - 2 * e - 2 * T.aro_labio, top.w - 2 * e - 2 * T.aro_labio, top.r - e - T.aro_labio);
  P.push(['loft', { origemId: ID.aroMiolo, lados: NL, secoes: [ponta(D.topoY - g - 1), li(D.topoY - g), li(D.aroTopoY + g), ponta(D.aroTopoY + g + 1)] }]);
  P.push(['subtrair', { origemId: ID.aroFinal, solidos: [{ origem: { op: 'loft', id: ID.aro } }, { origem: { op: 'loft', id: ID.aroMiolo } },
    laje(ID.lajeAroBaixo, D.topoY - 200, D.topoY), laje(ID.lajeAroCima, D.aroTopoY, D.aroTopoY + 200)] }]);
  fecha(ID.aroFinal, 'subtrair', 'aro', 'branco-quente');

  /* Assento infantil dobrado: placa em pé de cantos arredondados sobre o aro de trás, entre as hastes. */
  P.push(['extrusao', { origemId: ID.assento, perfil: { retangulo: { largura: m(T.assento_largura), profundidade: m(T.assento_altura), cantos: m(T.assento_raio) } }, segmentosArco: T.janela_segmentos, altura: m(T.assento_espessura), eixo: 'z', em: [0, m(D.aroTopoY + T.assento_altura / 2), m(D.zAssento - T.assento_espessura / 2)] }]);
  fecha(ID.assento, 'extrusao', 'assento', 'amarelo');

  /* Chassi */
  for (const [i, s] of [-1, 1].entries()) {
    bloco(ID.longarina + i, `longarina${cap(lado(s))}`, 'grafite', T.perfil, T.longarina_altura, D.longarinaComprimento, s * T.longarina_x, T.longarina_y, D.longarinaZ);
  }
  P.push(['extrusao', { origemId: ID.bandeja, perfil: { retangulo: { largura: m(2 * D.xBandeja), profundidade: m(T.bandeja_comprimento), cantos: m(T.bandeja_raio) } }, segmentosArco: 2, altura: m(T.bandeja_espessura), em: [0, m(T.longarina_y + T.bandeja_folga_y), m(D.longarinaZ)] }]);
  fecha(ID.bandeja, 'extrusao', 'bandeja', 'grafite');
  RODAS.forEach(([k, s, f], i) => {
    const zM = f * T.montante_z;
    const zS = f > 0 ? T.suporte_z_frente : -T.suporte_z_tras;
    bloco(ID.montante + i, `montante${cap(k)}`, 'grafite', T.perfil, T.montante_altura, T.perfil, s * T.longarina_x, D.longarinaTopo, zM);
    bloco(ID.suporte + i, `suporte${cap(k)}`, 'grafite', T.perfil, T.suporte_altura, T.suporte_comprimento, s * T.longarina_x, D.suporteBase, zS);
    const x0 = s > 0 ? D.xSuporteFora : -D.xRodaFora;
    P.push(['cilindro', { origemId: ID.roda + i, raio: m(T.roda_raio), altura: m(T.roda_largura), lados: T.roda_lados, eixo: 'x', em: [m(x0), m(T.roda_raio), m(zS)] }]);
    fecha2(aliasRoda(k), `roda${cap(k)}`, 'preto-suave');
    const c0 = s > 0 ? D.xGarfoFora : -(D.xGarfoFora + T.calota_espessura);
    P.push(['cilindro', { origemId: ID.calota + i, raio: m(T.calota_raio), altura: m(T.calota_espessura), lados: T.calota_lados, eixo: 'x', em: [m(c0), m(T.roda_raio), m(zS)] }]);
    fecha2(aliasCalota(k), `calota${cap(k)}`, 'cinza-claro');
    /* Garfo: perfil em U (ponte sobre a roda e braço pela face de fora) extrudido em z; na extrusão em z o eixo v do perfil aponta para -y. */
    const xs = [D.xSuporteFora, D.xRodaFora, D.xGarfoFora].map((v) => m(s * v));
    const yb = -m(D.garfoBaseY), yt = -m(D.garfoTopoY), yp = -m(T.garfo_pe);
    const perfil = s > 0
      ? [[xs[0], yt], [xs[2], yt], [xs[2], yp], [xs[1], yp], [xs[1], yb], [xs[0], yb]]
      : [[xs[0], yt], [xs[0], yb], [xs[1], yb], [xs[1], yp], [xs[2], yp], [xs[2], yt]];
    P.push(['extrusao', { origemId: ID.garfo + i, perfil, altura: m(T.suporte_comprimento), eixo: 'z', em: [0, 0, m(zS - T.suporte_comprimento / 2)] }]);
    fecha(ID.garfo + i, 'extrusao', `garfo${cap(k)}`, 'grafite');
  });
  function fecha2(alias, nome, material) {
    P.push(['parte', { nome, sel: { alias } }], ['material', { sel: { alias }, usa: material }]);
  }

  /* Alça: duas hastes grafite e um punho de seção arredondada vermelho tomate, mais grosso. */
  [-1, 1].forEach((s, i) => {
    P.push(['cilindro', { origemId: ID.haste + i, raio: m(T.haste_raio), altura: m(D.hasteAltura), lados: T.haste_lados, em: [m(s * T.longarina_x), m(D.longarinaTopo), m(-T.haste_z)] }]);
    fecha2(aliasHaste(lado(s)), `haste${cap(lado(s))}`, 'grafite');
  });
  /* Extrusão em x: u vai para y e v para z; o punho atravessa de -x a +x. */
  P.push(['extrusao', { origemId: ID.alca, perfil: { retangulo: { largura: m(T.alca_secao), profundidade: m(T.alca_secao), cantos: m(T.alca_raio) } }, segmentosArco: 3, altura: m(T.alca_comprimento), eixo: 'x', em: [m(-T.alca_comprimento / 2), m(T.alca_altura_centro), m(-T.haste_z)] }]);
  fecha(ID.alca, 'extrusao', 'alca', 'vermelho-tomate');
  return P;
}

export const MATERIAIS = {
  azul: { tipo: 'liso', cor: '#4F7CAC' },
  'branco-quente': { tipo: 'liso', cor: '#FBF7F0' },
  'vermelho-tomate': { tipo: 'liso', cor: '#E06C5A' },
  grafite: { tipo: 'liso', cor: '#4A4A4A' },
  'preto-suave': { tipo: 'liso', cor: '#2E2E2E' },
  'cinza-claro': { tipo: 'liso', cor: '#D9D9D9' },
  amarelo: { tipo: 'liso', cor: '#F2D06B' },
};

const CANTOS = ['Fe', 'Fd', 'Te', 'Td'];
const LONGARINA = { Fe: 'Esquerda', Te: 'Esquerda', Fd: 'Direita', Td: 'Direita' };
const CONTATOS = [
  { par: ['cesto', 'aro'], motivo: 'o aro assenta na borda de cima do cesto, em y 800' },
  { par: ['aro', 'assento'], motivo: 'o assento dobrado fica em pé sobre o aro de trás, em y 836' },
  { par: ['longarinaEsquerda', 'bandeja'], motivo: 'a bandeja encosta na face de dentro da longarina esquerda, em x -163' },
  { par: ['longarinaDireita', 'bandeja'], motivo: 'a bandeja encosta na face de dentro da longarina direita, em x 163' },
  ...CANTOS.flatMap((c) => [
    { par: [`longarina${LONGARINA[c]}`, `montante${c}`], motivo: 'o montante assenta no topo da longarina, em y 190' },
    { par: [`montante${c}`, 'cesto'], motivo: 'o montante sustenta o fundo do cesto, em y 330' },
    { par: [`longarina${LONGARINA[c]}`, `suporte${c}`], motivo: 'o suporte do rodízio fica sob a longarina, em y 150' },
    { par: [`suporte${c}`, `roda${c}`], motivo: 'a roda encosta na face de fora do suporte, em x 207' },
    { par: [`suporte${c}`, `garfo${c}`], motivo: 'a ponte do garfo sai da face de fora do suporte, em x 207' },
    { par: [`garfo${c}`, `roda${c}`], motivo: 'o braço do garfo encosta na face de fora da roda, em x 243' },
    { par: [`garfo${c}`, `calota${c}`], motivo: 'a calota assenta na face de fora do braço do garfo, em x 253' },
  ]),
  ...['Esquerda', 'Direita'].flatMap((l) => [
    { par: [`longarina${l}`, `haste${l}`], motivo: 'a haste nasce no topo da longarina, em y 190' },
    { par: [`haste${l}`, 'alca'], motivo: 'o punho assenta no topo da haste, em y 978' },
  ]),
];

const receita = {
  meta: { nome: 'jogo-carrinho', desc: 'carrinho de supermercado cartoon low poly: cesto azul afunilado de cantos arredondados com aro branco quente e janelas, chassi grafite com bandeja, rodas pretas com calota e garfo, punho vermelho tomate a 1,0 m e assento infantil amarelo' },
  PARAMS: TABELA,
  MATERIAIS,
  ALIASES,
  TOPO: {
    origem: 'chão entre as quatro rodas, no meio da largura; y para cima',
    frenteDaPeca: '+z',
    'ancora-cesto': [0, m(derivar(TABELA).fundoTopoY), 0],
    'ancora-alca': [0, m(TABELA.alca_altura_centro), -m(TABELA.haste_z)],
  },
  PLANO: {
    categoria: 'utensilios',
    objeto: 'carrinho de supermercado cartoon de cesto afunilado de 900 por 550 mm no aro, chassi grafite com bandeja, quatro rodas com garfo e calota, alça com punho a 1,0 m do chão atrás e assento infantil dobrado',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura da alça', milimetros: 1000 },
    partes: [
      { nome: 'cesto', forma: 'casca contínua afunilada de 460 por 820 mm embaixo a 550 por 900 mm em cima, cantos verticais arredondados, parede de 20 mm e fundo de 24 mm, com 3 janelas de cantos arredondados em cada lateral e 2 na frente', tecnica: 'loft, subtrair' },
      { nome: 'aro', forma: 'faixa grossa e arredondada de 36 mm de altura na borda de cima do cesto, com barriga para fora e lábio para dentro', tecnica: 'loft, subtrair' },
      { nome: 'assento', forma: 'placa em pé de 330 por 150 por 24 mm de cantos arredondados sobre o aro de trás, entre as hastes', tecnica: 'extrusao' },
      { nome: 'bandeja', forma: 'prancha de 24 mm de espessura entre as longarinas, de cantos arredondados', tecnica: 'extrusao' },
      { nome: 'longarinaEsquerda', forma: 'barra de 44 por 40 por 920 mm em -X, de z -500 a +420', tecnica: 'cubo' },
      { nome: 'longarinaDireita', forma: 'barra de 44 por 40 por 920 mm em +X, de z -500 a +420', tecnica: 'cubo' },
      { nome: 'montanteFe', forma: 'pilar de 44 por 140 por 44 mm entre a longarina e o fundo, frente esquerda', tecnica: 'cubo' },
      { nome: 'montanteFd', forma: 'pilar de 44 por 140 por 44 mm entre a longarina e o fundo, frente direita', tecnica: 'cubo' },
      { nome: 'montanteTe', forma: 'pilar de 44 por 140 por 44 mm entre a longarina e o fundo, traseira esquerda', tecnica: 'cubo' },
      { nome: 'montanteTd', forma: 'pilar de 44 por 140 por 44 mm entre a longarina e o fundo, traseira direita', tecnica: 'cubo' },
      { nome: 'suporteFe', forma: 'bloco de 44 por 60 por 64 mm sob a longarina, rodízio frente esquerda', tecnica: 'cubo' },
      { nome: 'suporteFd', forma: 'bloco de 44 por 60 por 64 mm sob a longarina, rodízio frente direita', tecnica: 'cubo' },
      { nome: 'suporteTe', forma: 'bloco de 44 por 60 por 64 mm sob a longarina, rodízio traseira esquerda', tecnica: 'cubo' },
      { nome: 'suporteTd', forma: 'bloco de 44 por 60 por 64 mm sob a longarina, rodízio traseira direita', tecnica: 'cubo' },
      { nome: 'rodaFe', forma: 'cilindro de 12 lados, 124 mm de diâmetro e 36 mm de largura, eixo em x, ao lado do suporte, frente esquerda', tecnica: 'cilindro' },
      { nome: 'rodaFd', forma: 'cilindro de 12 lados, 124 mm de diâmetro e 36 mm de largura, eixo em x, ao lado do suporte, frente direita', tecnica: 'cilindro' },
      { nome: 'rodaTe', forma: 'cilindro de 12 lados, 124 mm de diâmetro e 36 mm de largura, eixo em x, ao lado do suporte, traseira esquerda', tecnica: 'cilindro' },
      { nome: 'rodaTd', forma: 'cilindro de 12 lados, 124 mm de diâmetro e 36 mm de largura, eixo em x, ao lado do suporte, traseira direita', tecnica: 'cilindro' },
      { nome: 'calotaFe', forma: 'disco de 10 lados, 56 mm de diâmetro e 8 mm de espessura, eixo em x, na face de fora do garfo, frente esquerda', tecnica: 'cilindro' },
      { nome: 'calotaFd', forma: 'disco de 10 lados, 56 mm de diâmetro e 8 mm de espessura, eixo em x, na face de fora do garfo, frente direita', tecnica: 'cilindro' },
      { nome: 'calotaTe', forma: 'disco de 10 lados, 56 mm de diâmetro e 8 mm de espessura, eixo em x, na face de fora do garfo, traseira esquerda', tecnica: 'cilindro' },
      { nome: 'calotaTd', forma: 'disco de 10 lados, 56 mm de diâmetro e 8 mm de espessura, eixo em x, na face de fora do garfo, traseira direita', tecnica: 'cilindro' },
      { nome: 'garfoFe', forma: 'perfil em U de 10 mm de espessura e 64 mm de largura em z: ponte sobre a roda saindo da face de fora do suporte e braço pela face de fora da roda, frente esquerda', tecnica: 'extrusao' },
      { nome: 'garfoFd', forma: 'perfil em U de 10 mm de espessura e 64 mm de largura em z: ponte sobre a roda saindo da face de fora do suporte e braço pela face de fora da roda, frente direita', tecnica: 'extrusao' },
      { nome: 'garfoTe', forma: 'perfil em U de 10 mm de espessura e 64 mm de largura em z: ponte sobre a roda saindo da face de fora do suporte e braço pela face de fora da roda, traseira esquerda', tecnica: 'extrusao' },
      { nome: 'garfoTd', forma: 'perfil em U de 10 mm de espessura e 64 mm de largura em z: ponte sobre a roda saindo da face de fora do suporte e braço pela face de fora da roda, traseira direita', tecnica: 'extrusao' },
      { nome: 'hasteEsquerda', forma: 'cilindro de 8 lados e 28 mm de diâmetro, da longarina até o punho, em z -482', tecnica: 'cilindro' },
      { nome: 'hasteDireita', forma: 'cilindro de 8 lados e 28 mm de diâmetro, da longarina até o punho, em z -482', tecnica: 'cilindro' },
      { nome: 'alca', forma: 'punho de 440 mm de comprimento e seção de 44 por 44 mm de cantos arredondados, centrado em y 1000 e z -482', tecnica: 'extrusao' },
    ],
    criteriosDeReprovacao: [
      'grade de arame ou um cilindro por arame no cesto',
      'cesto sem afunilar ou de cantos verticais vivos',
      'entalhe ou V nos cantos do cesto onde painéis se encontram',
      'alça fora de y 1000 no centro',
      'a alça do lado +Z',
      'cesto fora de 900 por 550 mm no aro',
      'parte aberta ou flutuando',
      'roda sem garfo visível',
      'V de dois chanfros numa junta encostada',
      'mais de sete cores',
      'texto, marca ou logotipo',
      'mais de 2500 triângulos',
    ],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
