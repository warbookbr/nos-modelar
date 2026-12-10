/* jogo-geladeira-nova — geladeira moderna para o jogo (rascunho, fatia da cena da casa).
 * Mesma pegada, origem e frente da jogo-geladeira-velha (750 por 700 mm, frente +z). y para cima, chão em y = 0, centro da pegada em x = 0 e z = 0.
 * Linhas retas (chanfro de 30 mm), freezer em cima e geladeira embaixo, painel azul de dispenser no freezer e friso em sombra entre as portas. */
const m = (mm) => mm / 1000;

export const TABELA = {
  largura: 750, prof_corpo: 640, prof_total: 700,
  base_altura: 90, base_folga: 25, base_chanfro: 6,
  corpo_topo: 1820, corpo_chanfro: 30,
  porta_espessura: 30, porta_folga_lado: 30, porta_chanfro: 10,
  freezer_y0: 1190, freezer_y1: 1790,
  geladeira_y0: 125, geladeira_y1: 1170,
  friso_chanfro: 4,
  puxador_largura: 60, puxador_altura: 300, puxador_espessura: 30, puxador_chanfro: 12, puxador_x: 270, puxador_folga: 40,
  painel_largura: 220, painel_altura: 260, painel_espessura: 15, painel_chanfro: 6, painel_x: -120, painel_folga_topo: 90,
  grade_largura: 520, grade_altura: 30, grade_prof: 100, grade_chanfro: 8, grade_recuo: 30,
};

export function derivar(T) {
  const zTras = -T.prof_total / 2;
  const zFrente = zTras + T.prof_corpo;
  const corpoY = T.base_altura;
  const portaLarg = T.largura - 2 * T.porta_folga_lado;
  return {
    zTras, zFrente, corpoY, portaLarg,
    corpoAltura: T.corpo_topo - corpoY,
    corpoCz: (zTras + zFrente) / 2,
    baseProf: T.prof_corpo - 2 * T.base_folga,
    portaCz: zFrente + T.porta_espessura / 2,
    freezerAlt: T.freezer_y1 - T.freezer_y0,
    geladeiraAlt: T.geladeira_y1 - T.geladeira_y0,
    puxadorZ: zFrente + T.porta_espessura + T.puxador_espessura / 2,
    painelZ: zFrente + T.porta_espessura + T.painel_espessura / 2,
    gradeCz: zTras + T.grade_recuo + T.grade_prof / 2,
  };
}

export function gerarPassos(T) {
  const D = derivar(T);
  const sel = (id) => ({ origem: { op: 'chamferBox', id } });
  const caixa = (id, larg, alt, prof, chanfro, x, y, z) =>
    ['chamferBox', { origemId: id, larg: m(larg), alt: m(alt), prof: m(prof), chanfro: m(chanfro), em: [m(x), m(y), m(z)] }];
  const parte = (id, nome, material) => [['parte', { nome, sel: sel(id) }], ['material', { sel: sel(id), usa: material }]];
  return [
    caixa(1, T.largura, D.corpoAltura, T.prof_corpo, T.corpo_chanfro, 0, D.corpoY, D.corpoCz), ...parte(1, 'corpo', 'eletro-novo'),
    caixa(2, T.largura - 2 * T.base_folga, T.base_altura, D.baseProf, T.base_chanfro, 0, 0, D.corpoCz), ...parte(2, 'base', 'eletro-novo-sombra'),
    caixa(3, D.portaLarg, D.freezerAlt, T.porta_espessura, T.porta_chanfro, 0, T.freezer_y0, D.portaCz), ...parte(3, 'portaFreezer', 'eletro-novo'),
    caixa(4, D.portaLarg, D.geladeiraAlt, T.porta_espessura, T.porta_chanfro, 0, T.geladeira_y0, D.portaCz), ...parte(4, 'portaGeladeira', 'eletro-novo'),
    caixa(5, D.portaLarg, T.freezer_y0 - T.geladeira_y1, T.porta_espessura, T.friso_chanfro, 0, T.geladeira_y1, D.portaCz), ...parte(5, 'friso', 'eletro-novo-sombra'),
    caixa(6, T.puxador_largura, T.puxador_altura, T.puxador_espessura, T.puxador_chanfro, T.puxador_x, T.freezer_y0 + T.puxador_folga, D.puxadorZ), ...parte(6, 'puxadorFreezer', 'eletro-novo-sombra'),
    caixa(7, T.puxador_largura, T.puxador_altura, T.puxador_espessura, T.puxador_chanfro, T.puxador_x, T.geladeira_y1 - T.puxador_folga - T.puxador_altura, D.puxadorZ), ...parte(7, 'puxadorGeladeira', 'eletro-novo-sombra'),
    caixa(8, T.painel_largura, T.painel_altura, T.painel_espessura, T.painel_chanfro, T.painel_x, T.freezer_y1 - T.painel_folga_topo - T.painel_altura, D.painelZ), ...parte(8, 'painel', 'azul'),
    caixa(9, T.grade_largura, T.grade_altura, T.grade_prof, T.grade_chanfro, 0, T.corpo_topo, D.gradeCz), ...parte(9, 'grade', 'eletro-novo-sombra'),
  ];
}

export const MATERIAIS = {
  'eletro-novo': { tipo: 'liso', cor: '#F4F8FB' },
  'eletro-novo-sombra': { tipo: 'liso', cor: '#C5D3DE' },
  azul: { tipo: 'liso', cor: '#3E78D6' },
};

const receita = {
  meta: { nome: 'jogo-geladeira-nova', desc: 'geladeira moderna low poly: freezer em cima, duas portas, puxadores, painel azul de dispenser e friso sombra' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: {
    origem: 'chão, no centro da pegada de 750 por 700 mm; y para cima',
    frenteDaPeca: '+z',
  },
  PLANO: {
    categoria: 'moveis',
    objeto: 'geladeira moderna de 750 por 700 mm de pegada e cerca de 1,85 m, duas portas, puxadores, painel azul',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura total', milimetros: 1850 },
    partes: [
      { nome: 'corpo', forma: 'caixa de 750 por 1730 por 640 mm com chanfro de 30 mm', tecnica: 'chamferBox' },
      { nome: 'base', forma: 'rodapé recuado em sombra sob o corpo', tecnica: 'chamferBox' },
      { nome: 'portaFreezer', forma: 'porta do freezer de 690 por 600 mm', tecnica: 'chamferBox' },
      { nome: 'portaGeladeira', forma: 'porta da geladeira de 690 por 1045 mm', tecnica: 'chamferBox' },
      { nome: 'friso', forma: 'friso horizontal em sombra entre as duas portas', tecnica: 'chamferBox' },
      { nome: 'puxadorFreezer', forma: 'puxador vertical de 60 por 300 mm na porta do freezer', tecnica: 'chamferBox' },
      { nome: 'puxadorGeladeira', forma: 'puxador vertical de 60 por 300 mm na porta da geladeira', tecnica: 'chamferBox' },
      { nome: 'painel', forma: 'painel azul de dispenser de 220 por 260 mm na porta do freezer', tecnica: 'chamferBox' },
      { nome: 'grade', forma: 'grade traseira sombra sobre o topo', tecnica: 'chamferBox' },
    ],
    criteriosDeReprovacao: ['pegada diferente de 750 por 700 mm', 'cores fora da paleta v2', 'painel azul ausente'],
  },
  contatos: [
    { par: ['base', 'corpo'], motivo: 'o corpo assenta sobre o rodapé recuado' },
    { par: ['corpo', 'portaFreezer'], motivo: 'a porta do freezer assenta na frente do corpo' },
    { par: ['corpo', 'portaGeladeira'], motivo: 'a porta da geladeira assenta na frente do corpo' },
    { par: ['corpo', 'friso'], motivo: 'o friso fecha o vão entre as portas na frente do corpo' },
    { par: ['friso', 'portaFreezer'], motivo: 'o friso encosta embaixo da porta do freezer' },
    { par: ['friso', 'portaGeladeira'], motivo: 'o friso encosta em cima da porta da geladeira' },
    { par: ['portaFreezer', 'puxadorFreezer'], motivo: 'o puxador sai da face da porta do freezer' },
    { par: ['portaGeladeira', 'puxadorGeladeira'], motivo: 'o puxador sai da face da porta da geladeira' },
    { par: ['portaFreezer', 'painel'], motivo: 'o painel azul assenta na face da porta do freezer' },
    { par: ['corpo', 'grade'], motivo: 'a grade assenta no topo do corpo, atrás' },
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
