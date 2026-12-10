/* jogo-canteiro-horta — o canteiro com horta (rascunho fora dos gates): mesma pegada, moldura e terra do jogo-canteiro-vazio, mais três fileiras ao longo de x: alface, cenoura
 * e alface. A alface é um tufo baixo de folha; a cenoura, um ombro laranja com a rama de folha-escura em cima. Origem e frente iguais às do canteiro vazio. */
import { TABELA as BASE, derivar as derivarBase, partesBase, passosBase, MATERIAIS as MAT_BASE } from '../jogo-canteiro-vazio/receita.js';

const m = (mm) => mm / 1000;

export const TABELA = {
  ...BASE,
  fileira_z: 300, alface_x: [-780, -260, 260, 780], cenoura_x: [-880, -440, 0, 440, 880],
  alface_raio: 170, alface_altura: 130, alface_lados: 6,
  ombro_raio: 75, ombro_altura: 50, ombro_lados: 4, rama_raio: 50, rama_altura: 210, rama_lados: 5,
  assenta: 5,
};

export const derivar = derivarBase;

const P = (nome, forma, tecnica) => ({ nome, forma, tecnica });
export function partes(T) {
  return [
    ...partesBase(T),
    P('alfaces', `${2 * T.alface_x.length} tufos de alface de ${2 * T.alface_raio} mm de diâmetro e ${T.alface_altura} mm, em duas fileiras a z = ±${T.fileira_z} mm`, 'lathe'),
    P('ombros', `${T.cenoura_x.length} ombros de cenoura laranja de ${2 * T.ombro_raio} mm de diâmetro e ${T.ombro_altura} mm, na fileira de z = 0`, 'lathe'),
    P('ramas', `${T.cenoura_x.length} ramas de cenoura em folha-escura, cone de ${2 * T.rama_raio} mm de diâmetro e ${T.rama_altura} mm, sobre os ombros`, 'lathe'),
  ];
}

export function gerarPassos(T) {
  const D = derivar(T);
  const p = passosBase(T);
  const y0 = D.yTerra - T.assenta;
  let id = 20;
  const lathe = (nome, perfil, lados, em, usa, angulo = 60) => {
    id += 1;
    const sel = { origem: { op: 'lathe', id } };
    p.push(['lathe', { origemId: id, lados, eixo: 'y', perfil: perfil.map(([r, y]) => [m(r), m(y)]), em: em.map(m) }]);
    p.push(['parte', { nome, sel }], ['material', { sel, usa }], ['liso', { sel, angulo }]);
  };
  for (const z of [-T.fileira_z, T.fileira_z]) {
    for (const x of T.alface_x) lathe('alfaces', [[0, 0], [T.alface_raio, 0], [0, T.alface_altura]], T.alface_lados, [x, y0, z], 'folha');
  }
  for (const x of T.cenoura_x) {
    lathe('ombros', [[0, 0], [T.ombro_raio, 0], [T.ombro_raio, T.ombro_altura], [0, T.ombro_altura]], T.ombro_lados, [x, y0, 0], 'laranja');
    lathe('ramas', [[0, 0], [T.rama_raio, 0], [0, T.rama_altura]], T.rama_lados, [x, y0 + T.ombro_altura - 5, 0], 'folha-escura');
  }
  return p;
}

export const MATERIAIS = { ...MAT_BASE, folha: { tipo: 'liso', cor: '#4E7A47' }, 'folha-escura': { tipo: 'liso', cor: '#3A5A38' }, laranja: { tipo: 'liso', cor: '#CE8250' } };

const receita = {
  meta: { nome: 'jogo-canteiro-horta', desc: 'canteiro de 2,4 por 1,2 m com horta: fileiras de alface e cenoura sobre a terra' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: { origem: 'chão, no centro do canteiro em x e z; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'utensilios',
    objeto: 'canteiro de 2,4 por 1,2 m com moldura de tábuas grossas e três fileiras: alface, cenoura e alface',
    referencias: ['rascunho-jogo/GUIA-DE-ESTILO-V2.md'],
    escala: { medida: 'comprimento do canteiro', milimetros: 2400 },
    partes: partes(TABELA),
    criteriosDeReprovacao: ['pegada diferente de 2,4 por 1,2 m', 'planta fora da moldura', 'cor fora da paleta v2', 'quina viva à vista na moldura'],
  },
  contatos: [
    { par: ['moldura', 'terra'], motivo: 'a terra preenche o vão da moldura e entra 10 mm nas tábuas' },
    { par: ['terra', 'alfaces'], motivo: 'os tufos nascem na terra, com 5 mm de encaixe' },
    { par: ['terra', 'ombros'], motivo: 'os ombros nascem na terra, com 5 mm de encaixe' },
    { par: ['ombros', 'ramas'], motivo: 'a rama nasce no topo do ombro, com 5 mm de encaixe' },
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};
export default receita;
