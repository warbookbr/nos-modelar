/* jogo-geladeira-velha — geladeira antiga gordinha para o jogo (rascunho, fatia da cena da casa).
 * Mesma pegada, origem e frente da jogo-geladeira-nova (750 por 700 mm, frente +z). y para cima, chão em y = 0, centro da pegada em x = 0 e z = 0.
 * Desgaste legível: a porta está deslocada para o lado e para baixo, e o pé da frente à esquerda está calçado com um bloco de madeira. */
const m = (mm) => mm / 1000;

export const TABELA = {
  largura: 750, prof_corpo: 640, prof_total: 700,
  pe_altura: 45, pe_lado: 80, pe_chanfro: 6, pe_recuo: 40,
  calco_altura: 25, calco_lado: 110, calco_chanfro: 4,
  base_altura: 50, base_folga: 40, base_chanfro: 8,
  corpo_altura: 1440, corpo_largura: 730, corpo_chanfro: 60,
  porta_espessura: 30, porta_folga: 40, porta_chanfro: 12, porta_desvio_x: 18, porta_desvio_y: -22, porta_topo_folga: 70,
  div_altura: 24, div_y: 1160, div_espessura: 10, div_chanfro: 4,
  puxador_largura: 60, puxador_altura: 600, puxador_espessura: 30, puxador_chanfro: 12, puxador_y: 450, puxador_x: 270,
  tampo_altura: 40, tampo_chanfro: 14,
  grade_largura: 520, grade_altura: 36, grade_prof: 110, grade_chanfro: 8, grade_recuo: 30,
};

export function derivar(T) {
  const zTras = -T.prof_total / 2;
  const zCorpoFrente = zTras + T.prof_corpo;
  const baseY = T.pe_altura;
  const corpoY = baseY + T.base_altura;
  const topoCorpo = corpoY + T.corpo_altura;
  const portaZ = zCorpoFrente;
  const portaCz = portaZ + T.porta_espessura / 2;
  const portaLarg = T.corpo_largura - 2 * T.porta_folga;
  const portaAlt = T.corpo_altura - 2 * T.porta_folga - T.porta_topo_folga + 40;
  const portaY = corpoY + T.porta_folga + T.porta_desvio_y;
  return {
    zTras, zCorpoFrente, baseY, corpoY, topoCorpo, portaZ, portaCz, portaLarg, portaAlt, portaY,
    corpoCz: (zTras + zCorpoFrente) / 2,
    baseProf: T.prof_corpo - 2 * T.base_folga,
    peX: T.largura / 2 - T.pe_recuo - T.pe_lado / 2,
    peZFrente: zCorpoFrente - T.pe_recuo - T.pe_lado / 2,
    peZTras: zTras + T.pe_recuo + T.pe_lado / 2,
    puxadorZ: portaZ + T.porta_espessura,
    puxadorCx: T.puxador_x + T.porta_desvio_x,
    tampoY: topoCorpo,
    gradeZ0: zTras + T.grade_recuo,
  };
}

export function gerarPassos(T) {
  const D = derivar(T);
  const sel = (id) => ({ origem: { op: 'chamferBox', id } });
  const caixa = (id, larg, alt, prof, chanfro, x, y, z) =>
    ['chamferBox', { origemId: id, larg: m(larg), alt: m(alt), prof: m(prof), chanfro: m(chanfro), em: [m(x), m(y), m(z)] }];
  const parte = (id, nome, material) => [['parte', { nome, sel: sel(id) }], ['material', { sel: sel(id), usa: material }]];
  const calcoY = T.calco_altura;
  return [
    caixa(1, T.largura - 0, T.corpo_altura, T.prof_corpo, T.corpo_chanfro, 0, D.corpoY, D.corpoCz), ...parte(1, 'corpo', 'eletro-velho'),
    caixa(2, T.corpo_largura - 2 * T.base_folga, T.base_altura, D.baseProf, T.base_chanfro, 0, D.baseY, D.corpoCz), ...parte(2, 'base', 'carvao'),
    caixa(5, T.pe_lado, T.pe_altura, T.pe_lado, T.pe_chanfro, D.peX, 0, D.peZFrente), ...parte(5, 'peFrenteDireito', 'carvao'),
    caixa(6, T.pe_lado, T.pe_altura - calcoY, T.pe_lado, T.pe_chanfro, -D.peX, calcoY, D.peZFrente), ...parte(6, 'peFrenteEsquerdo', 'carvao'),
    caixa(7, T.calco_lado, T.calco_altura, T.calco_lado, T.calco_chanfro, -D.peX, 0, D.peZFrente), ...parte(7, 'calco', 'madeira'),
    caixa(8, D.portaLarg, D.portaAlt, T.porta_espessura, T.porta_chanfro, T.porta_desvio_x, D.portaY, D.portaCz), ...parte(8, 'porta', 'eletro-velho'),
    caixa(10, T.puxador_largura, T.puxador_altura, T.puxador_espessura, T.puxador_chanfro, D.puxadorCx, D.corpoY + T.puxador_y + T.porta_desvio_y, D.puxadorZ + T.puxador_espessura / 2), ...parte(10, 'puxador', 'eletro-velho-sombra'),
    caixa(11, T.largura, T.tampo_altura, T.prof_corpo, T.tampo_chanfro, 0, D.tampoY, D.corpoCz), ...parte(11, 'tampo', 'eletro-velho-sombra'),
    caixa(12, T.grade_largura, T.grade_altura, T.grade_prof, T.grade_chanfro, 0, D.tampoY + T.tampo_altura, D.gradeZ0 + T.grade_prof / 2), ...parte(12, 'grade', 'carvao'),
  ];
}

export const MATERIAIS = {
  'eletro-velho': { tipo: 'liso', cor: '#E6D8A8' },
  'eletro-velho-sombra': { tipo: 'liso', cor: '#B9A77A' },
  carvao: { tipo: 'liso', cor: '#2F2A2B' },
  madeira: { tipo: 'liso', cor: '#B06B3A' },
};

const receita = {
  meta: { nome: 'jogo-geladeira-velha', desc: 'geladeira antiga gordinha low poly: porta única desalinhada, puxador vertical, pé calçado com madeira, grade traseira no tampo' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: {
    origem: 'chão, no centro da pegada de 750 por 700 mm; y para cima',
    frenteDaPeca: '+z',
  },
  PLANO: {
    categoria: 'moveis',
    objeto: 'geladeira antiga de 750 por 700 mm de pegada e cerca de 1,6 m de altura, uma porta, puxador vertical grande',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura total', milimetros: 1630 },
    partes: [
      { nome: 'corpo', forma: 'caixa gordinha de 750 por 1440 por 640 mm com cantos largos chanfrados de 60 mm', tecnica: 'chamferBox' },
      { nome: 'base', forma: 'sapata escura recuada sob o corpo', tecnica: 'chamferBox' },
      { nome: 'peFrenteDireito', forma: 'pé curto escuro', tecnica: 'chamferBox' },
      { nome: 'peFrenteEsquerdo', forma: 'pé curto escuro, mais curto, sobre o calço', tecnica: 'chamferBox' },
      { nome: 'calco', forma: 'bloco de madeira sob o pé frontal esquerdo', tecnica: 'chamferBox' },
      { nome: 'porta', forma: 'porta única deslocada 18 mm para o lado e 22 mm para baixo', tecnica: 'chamferBox' },
      { nome: 'puxador', forma: 'puxador vertical grande de 60 por 620 mm', tecnica: 'chamferBox' },
      { nome: 'tampo', forma: 'laje de 750 por 40 mm sobre o corpo, de cor sombra', tecnica: 'chamferBox' },
      { nome: 'grade', forma: 'grade traseira escura sobre o tampo', tecnica: 'chamferBox' },
    ],
    criteriosDeReprovacao: ['pegada diferente de 750 por 700 mm', 'cores fora da paleta v2', 'porta alinhada e sem calço (sem desgaste legível)'],
  },
  contatos: [
    { par: ['base', 'corpo'], motivo: 'a sapata assenta sob o corpo' },
    { par: ['base', 'peFrenteDireito'], motivo: 'o pé fica colado sob a face de baixo da base' },
    { par: ['base', 'peFrenteEsquerdo'], motivo: 'o pé fica colado sob a face de baixo da base' },
    { par: ['calco', 'peFrenteEsquerdo'], motivo: 'o pé assenta sobre o calço' },
    { par: ['corpo', 'tampo'], motivo: 'o tampo assenta no corpo' },
    { par: ['tampo', 'grade'], motivo: 'a grade assenta no tampo' },
    { par: ['corpo', 'porta'], motivo: 'a porta assenta na frente do corpo' },
    { par: ['porta', 'puxador'], motivo: 'o puxador sai da porta' },
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
