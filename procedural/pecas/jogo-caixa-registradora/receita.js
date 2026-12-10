/* jogo-caixa-registradora — balcão de caixa de supermercado com esteira, para o jogo (plano 2026-12-10-pecas-do-jogo, fatia 3).
 *
 * Balcão de 1800 por 600 mm com o tampo a 900 mm, low poly cartoon: corpo branco quente com uma faixa azul na frente, tampo areia mais grosso e saliente, esteira grafite
 * sobre uma calha cinza com as pontas chanfradas, registradora cinza com gaveta vermelha e monitor simples junto à borda do operador e,
 * no fim, um espaço de ensacamento. Sem marca, sem texto, sem número na tela.
 * Referencial da receita: y para cima, o chão em y = 0, o centro do tampo em x = 0 e z = 0; a frente (o lado do cliente) aponta para +z,
 * o operador fica do lado -z; a esteira corre ao longo de x, do começo em -x ao ensacamento em +x. */
const m = (mm) => mm / 1000;

export const TABELA = {
  corpo_largura: 1800, corpo_altura: 860, corpo_profundidade: 600, corpo_chanfro: 20,
  tampo_altura: 40, tampo_folga: 20, tampo_chanfro: 14,
  calha_comprimento: 1220, calha_largura: 400, calha_altura: 10, calha_chanfro: 3, calha_z: 60, calha_recuo: 20,
  esteira_comprimento: 1200, esteira_largura: 360, esteira_altura: 24, esteira_chanfro: 10, esteira_ancora_recuo: 60,
  reg_largura: 240, reg_altura: 110, reg_profundidade: 240, reg_chanfro: 14,
  gaveta_largura: 200, gaveta_altura: 50, gaveta_profundidade: 40, gaveta_chanfro: 6, gaveta_y: 25,
  haste_largura: 40, haste_altura: 60, haste_chanfro: 4,
  monitor_largura: 180, monitor_altura: 130, monitor_espessura: 24, monitor_chanfro: 6,
  ensac_largura: 260, ensac_altura: 30, ensac_chanfro: 8, ensac_folga: 40, ensac_recuo_z: 20,
  faixa_y: 180, faixa_altura: 300, faixa_espessura: 8,
  operador_recuo: 160,
};

export function derivar(T) {
  const tampoLargura = T.corpo_largura + 2 * T.tampo_folga;
  const tampoProfundidade = T.corpo_profundidade + 2 * T.tampo_folga;
  const topoY = T.corpo_altura + T.tampo_altura;
  const borda = tampoProfundidade / 2;
  const calhaX0 = -tampoLargura / 2 + T.calha_recuo;
  const calhaCx = calhaX0 + T.calha_comprimento / 2;
  const esteiraY = topoY + T.calha_altura;
  const esteiraTopo = esteiraY + T.esteira_altura;
  const esteiraX0 = calhaCx - T.esteira_comprimento / 2;
  const ensacX1 = tampoLargura / 2 - T.ensac_folga;
  const ensacX0 = ensacX1 - T.ensac_largura;
  const regX1 = ensacX0;
  const regCx = regX1 - T.reg_largura / 2;
  const regZ0 = -borda + T.gaveta_profundidade;
  const regCz = regZ0 + T.reg_profundidade / 2;
  return {
    tampoLargura, tampoProfundidade, topoY, borda, calhaCx, esteiraY, esteiraTopo, esteiraX0,
    ensacCx: (ensacX0 + ensacX1) / 2, ensacProfundidade: tampoProfundidade - 2 * (T.tampo_folga + T.ensac_recuo_z),
    faixaLargura: T.corpo_largura - 2 * T.corpo_chanfro, faixaCentroY: T.faixa_y + T.faixa_altura / 2,
    regCx, regZ0, regCz, gavetaCz: -borda + T.gaveta_profundidade / 2,
  };
}

export function gerarPassos(T) {
  const D = derivar(T);
  const sel = (id) => ({ origem: { op: 'chamferBox', id } });
  const caixa = (id, larg, alt, prof, chanfro, x, y, z) =>
    ['chamferBox', { origemId: id, larg: m(larg), alt: m(alt), prof: m(prof), chanfro: m(chanfro), em: [m(x), m(y), m(z)] }];
  const parte = (id, nome, material) => [['parte', { nome, sel: sel(id) }], ['material', { sel: sel(id), usa: material }]];
  const haste = D.topoY + T.reg_altura;
  return [
    caixa(1, T.corpo_largura, T.corpo_altura, T.corpo_profundidade, T.corpo_chanfro, 0, 0, 0), ...parte(1, 'corpo', 'branco-quente'),
    caixa(2, D.tampoLargura, T.tampo_altura, D.tampoProfundidade, T.tampo_chanfro, 0, T.corpo_altura, 0), ...parte(2, 'tampo', 'areia'),
    caixa(3, T.calha_comprimento, T.calha_altura, T.calha_largura, T.calha_chanfro, D.calhaCx, D.topoY, T.calha_z), ...parte(3, 'calha', 'cinza-claro'),
    caixa(4, T.esteira_comprimento, T.esteira_altura, T.esteira_largura, T.esteira_chanfro, D.calhaCx, D.esteiraY, T.calha_z), ...parte(4, 'esteira', 'grafite'),
    caixa(5, T.reg_largura, T.reg_altura, T.reg_profundidade, T.reg_chanfro, D.regCx, D.topoY, D.regCz), ...parte(5, 'registradora', 'cinza-claro'),
    caixa(6, T.gaveta_largura, T.gaveta_altura, T.gaveta_profundidade, T.gaveta_chanfro, D.regCx, D.topoY + T.gaveta_y, D.gavetaCz), ...parte(6, 'gaveta', 'vermelho-tomate'),
    caixa(7, T.haste_largura, T.haste_altura, T.haste_largura, T.haste_chanfro, D.regCx, haste, D.regCz), ...parte(7, 'haste', 'grafite'),
    caixa(8, T.monitor_largura, T.monitor_altura, T.monitor_espessura, T.monitor_chanfro, D.regCx, haste + T.haste_altura, D.regCz), ...parte(8, 'monitor', 'grafite'),
    /* Faixa azul na frente (+z) do corpo: extrudida em z a partir da face plana da frente (a que sobra do chanfro); o eixo v do perfil aponta para -y. */
    ['extrusao', { origemId: 10, perfil: { retangulo: { largura: m(D.faixaLargura), profundidade: m(T.faixa_altura), centro: [0, -m(D.faixaCentroY)] } }, altura: m(T.faixa_espessura), eixo: 'z', em: [0, 0, m(T.corpo_profundidade / 2)] }],
    ['parte', { nome: 'faixafrente', sel: { origem: { op: 'extrusao', id: 10 } } }], ['material', { sel: { origem: { op: 'extrusao', id: 10 } }, usa: 'azul' }],
    caixa(9, T.ensac_largura, T.ensac_altura, D.ensacProfundidade, T.ensac_chanfro, D.ensacCx, D.topoY, 0), ...parte(9, 'ensacamento', 'branco-quente'),
  ];
}

export const MATERIAIS = {
  'branco-quente': { tipo: 'liso', cor: '#FBF7F0' },
  areia: { tipo: 'liso', cor: '#E8C9A0' },
  'cinza-claro': { tipo: 'liso', cor: '#D9D9D9' },
  grafite: { tipo: 'liso', cor: '#4A4A4A' },
  'vermelho-tomate': { tipo: 'liso', cor: '#E06C5A' },
  azul: { tipo: 'liso', cor: '#4F7CAC' },
};

const D0 = derivar(TABELA);

const receita = {
  meta: { nome: 'jogo-caixa-registradora', desc: 'balcão de caixa de supermercado low poly cartoon: esteira grafite no tampo, registradora cinza com gaveta vermelha e monitor, e espaço de ensacamento' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: {
    origem: 'chão sob o balcão, no meio do comprimento e da profundidade do tampo; y para cima',
    frenteDaPeca: '+z',
    'ancora-esteira': [m(D0.esteiraX0 + TABELA.esteira_ancora_recuo), m(D0.esteiraTopo), m(TABELA.calha_z)],
    'ancora-operador': [m(D0.regCx), 0, m(-D0.borda - TABELA.operador_recuo)],
  },
  PLANO: {
    categoria: 'moveis',
    objeto: 'balcão de caixa de supermercado de 1800 por 600 mm, com o tampo a 900 mm, esteira rolante, registradora com monitor e gaveta e um espaço de ensacamento',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura do tampo', milimetros: 900 },
    partes: [
      { nome: 'corpo', forma: 'caixa de 1800 por 860 por 600 mm com cantos chanfrados de 20 mm, do chão até y 860', tecnica: 'chamferBox' },
      { nome: 'faixafrente', forma: 'faixa azul de 1760 por 300 por 8 mm colada na frente (+z) do corpo, de y 180 a y 480, sobre a face plana que o chanfro deixa', tecnica: 'extrusao' },
      { nome: 'tampo', forma: 'laje de 1840 por 40 por 640 mm sobre o corpo, saliente 20 mm em cada lado, de y 860 a y 900', tecnica: 'chamferBox' },
      { nome: 'calha', forma: 'base baixa de 1220 por 10 por 400 mm sobre o tampo, a que a esteira assenta', tecnica: 'chamferBox' },
      { nome: 'esteira', forma: 'faixa escura de 1200 por 24 por 360 mm com as pontas chanfradas de 10 mm, que sugerem os roletes', tecnica: 'chamferBox' },
      { nome: 'registradora', forma: 'caixa de 240 por 110 por 240 mm sobre o tampo, junto à borda do operador, entre a esteira e o ensacamento', tecnica: 'chamferBox' },
      { nome: 'gaveta', forma: 'gaveta de 200 por 50 por 40 mm saída da face -z da registradora, até a borda do tampo', tecnica: 'chamferBox' },
      { nome: 'haste', forma: 'haste de 40 por 60 por 40 mm sobre a registradora', tecnica: 'chamferBox' },
      { nome: 'monitor', forma: 'placa lisa de 180 por 130 por 24 mm sobre a haste, sem número nem texto', tecnica: 'chamferBox' },
      { nome: 'ensacamento', forma: 'plataforma baixa de 260 por 30 mm no fim do tampo, encostada na registradora', tecnica: 'chamferBox' },
    ],
    criteriosDeReprovacao: ['tampo fora de y 900', 'comprimento diferente de 1840 mm ou largura diferente de 640 mm', 'a esteira sem as pontas chanfradas', 'a registradora do lado do cliente (+z)', 'mais de seis cores', 'faixa azul ausente na frente (+z) do balcão', 'texto, marca ou número na tela', 'parte aberta ou parte que atravessa outra'],
  },
  contatos: [
    { par: ['corpo', 'tampo'], motivo: 'o tampo assenta na face de cima do corpo, em y 860' },
    { par: ['corpo', 'faixafrente'], motivo: 'a faixa azul assenta na face plana da frente do corpo, em z 300' },
    { par: ['tampo', 'calha'], motivo: 'a calha assenta no tampo, em y 900' },
    { par: ['calha', 'esteira'], motivo: 'a esteira assenta na calha, em y 910' },
    { par: ['tampo', 'registradora'], motivo: 'a registradora assenta no tampo, em y 900' },
    { par: ['registradora', 'gaveta'], motivo: 'a gaveta sai da face -z da registradora' },
    { par: ['registradora', 'haste'], motivo: 'a haste assenta no topo da registradora, em y 1010' },
    { par: ['haste', 'monitor'], motivo: 'o monitor assenta no topo da haste, em y 1070' },
    { par: ['registradora', 'ensacamento'], motivo: 'o ensacamento encosta na face +x da registradora' },
    { par: ['tampo', 'ensacamento'], motivo: 'o ensacamento assenta no tampo, em y 900' },
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
