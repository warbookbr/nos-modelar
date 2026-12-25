/* jp-bancada-laboratorio — bancada de laboratório com microscópio, tubos e centrífuga.
 *
 * Tampo escuro em gaveteiros brancos. Encosta na parede ou em outra bancada.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1800, profundidade: 700, altura: 1300 };

export function derivar(T) {
  const { largura: L, profundidade: D } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const h = L / 2; [-h + 20, h - 520].forEach((x, i) => { c(`gaveteiro${i}`, 'mod-branco', x, x + 500, 0, 860, 40, D - 40); [0, 1, 2].forEach((k) => { c(`gaveta${i}${k}`, i ? 'mod-azul' : 'mod-verde', x + 12, x + 488, 60 + k * 264, 310 + k * 264, D - 40, D - 26); c(`puxador${i}${k}`, 'mod-aco', x + 180, x + 320, 250 + k * 264, 266 + k * 264, D - 26, D - 14); }); }); c('costa', 'mod-cinza', -h + 520, h - 520, 200, 860, 40, 60); c('tampo', 'mod-grafite', -h, h, 860, 900, 0, D);
  [-620, 580].forEach((x, i) => c(`montante${i}`, 'mod-aco', x, x + 40, 900, 1200, 60, 100)); c('prateleira', 'mod-branco', -700, 700, 1200, 1225, 30, 230); [['mod-verde', -560], ['mod-azul', -440], ['rotulo-rosa', -320], ['mod-cinza', 120], ['mod-verde', 260], ['mod-azul', 420]].forEach(([m, x], i) => c(`frasco${i}`, m, x, x + 70, 1225, 1225 + [75, 60, 72, 55, 75, 65][i], 90, 160, 10));
  c('microBase', 'mod-branco', -520, -340, 900, 930, 300, 520, 8); c('microBraco', 'mod-branco', -455, -405, 930, 1150, 310, 370); c('microTubo', 'mod-grafite', -460, -400, 1020, 1180, 370, 440, 8); c('microMesa', 'mod-grafite', -500, -360, 980, 995, 370, 500);
  c('estante', 'mod-aco', -180, 120, 900, 925, 380, 460); [0, 1, 2, 3, 4].forEach((k) => cil(`tubo${k}`, ['posto-vermelho', 'mod-azul', 'posto-vermelho', 'mod-verde', 'mod-azul'][k], 'y', 14, -150 + k * 60, 925, 420, 110, 7)); c('centrifuga', 'mod-branco', 330, 640, 900, 1080, 260, 560, 30); cil('tampa', 'mod-grafite', 'y', 110, 485, 1080, 410, 20, 14); c('visor', 'tela-verde', 400, 520, 960, 1010, 560, 564);
  return lista;
}

const m = (mm) => mm / 1000;

/** Os PASSOS em metro: a forma, a `parte` e o `material` de cada sólido. */
export function gerarPassos(T) {
  const passos = [];
  derivar(T).forEach((s, i) => {
    const id = i + 1;
    let op = 'cubo';
    if (s.raio) {
      op = 'cilindro';
      passos.push([op, { origemId: id, eixo: s.eixo, raio: m(s.raio), altura: m(s.altura), lados: s.lados, em: s.em.map(m) }]);
    } else {
      const caixa = { origemId: id, larg: m(s.x1 - s.x0), alt: m(s.y1 - s.y0), prof: m(s.z1 - s.z0), em: [m((s.x0 + s.x1) / 2), m(s.y0), m((s.z0 + s.z1) / 2)] };
      if (s.chanfro) { op = 'chamferBox'; caixa.chanfro = m(s.chanfro); }
      passos.push([op, caixa]);
    }
    const sel = s.raio ? { alias: s.nome } : { origem: { op, id } };
    passos.push(['parte', { nome: s.nome, sel }], ['material', { sel, usa: s.material }]);
  });
  return passos;
}

/* O cilindro tem três origens: a lateral e as duas tampas. */
export const ALIASES = derivar(TABELA).map((s, i) => [s, i + 1]).filter(([s]) => s.raio)
  .map(([s, id]) => [s.nome, { unir: [{ origem: { op: 'cilindro', id } }, { origem: { op: 'cilindro', id, tampa: 'fundo' } }, { origem: { op: 'cilindro', id, tampa: 'topo' } }] }]);

/** Forma de cada parte em palavras, com o material e a medida em milímetro. */
const descreve = (s) => s.raio
  ? `cilindro de ${s.material}, raio ${Math.round(s.raio)} e comprimento ${Math.round(s.altura)} mm`
  : `caixa de ${s.material}, ${Math.round(s.x1 - s.x0)} x ${Math.round(s.y1 - s.y0)} x ${Math.round(s.z1 - s.z0)} mm`;

/* Encostos previstos: que parte apoia em qual, e por quê. Encosto fora desta lista, ou parte que entra em outra, reprova. */
const APOIOS = [
  [/^(gaveteiro\d)$/, /^(gaveta\d\d|costa|tampo)$/, 'prende no gaveteiro da bancada'],
  [/^(gaveta\d\d)$/, /^(puxador\d\d)$/, 'o puxador prende na gaveta'],
  [/^(tampo)$/, /^(costa|montante\d|microBase|estante|centrifuga)$/, 'assenta no tampo da bancada'],
  [/^(montante\d)$/, /^(prateleira)$/, 'a prateleira prende nos montantes'],
  [/^(prateleira)$/, /^(frasco\d)$/, 'o frasco fica na prateleira'],
  [/^(microBase)$/, /^(microBraco)$/, 'o braço sobe da base'],
  [/^(microBraco)$/, /^(microTubo|microMesa)$/, 'prende no braço do microscópio'],
  [/^(estante)$/, /^(tubo\d)$/, 'o tubo fica na estante'],
  [/^(centrifuga)$/, /^(tampa|visor)$/, 'prende na centrífuga'],
];
const limites = (s) => {
  if (!s.raio) return [[s.x0, s.x1], [s.y0, s.y1], [s.z0, s.z1]];
  const [x, y, z] = s.em, r = s.raio;
  return s.eixo === 'z' ? [[x - r, x + r], [y - r, y + r], [z, z + s.altura]] : [[x - r, x + r], [y, y + s.altura], [z - r, z + r]];
};
/** Encostam sem se atravessar: num eixo a sobra é zero, nos outros não há vão. */
const encostam = (a, b) => {
  const A = limites(a), B = limites(b);
  const sobra = A.map((l, i) => Math.min(l[1], B[i][1]) - Math.max(l[0], B[i][0]));
  return sobra.every((s) => s > -0.01) && sobra.some((s) => s < 0.01);
};
const CONTATOS = derivar(TABELA).flatMap((a, i, todas) => todas.slice(i + 1).flatMap((b) => {
  const regra = APOIOS.find(([p, q]) => (p.test(a.nome) && q.test(b.nome)) || (p.test(b.nome) && q.test(a.nome)));
  return regra && encostam(a, b) ? [{ par: [a.nome, b.nome], motivo: regra[2] }] : [];
}));

const receita = {
  meta: { nome: 'jp-bancada-laboratorio', desc: 'bancada de laboratório com microscópio, tubos e centrífuga' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'rotulo-rosa': { tipo: 'liso', cor: '#E8A9AE' },
    'tela-verde': { tipo: 'liso', cor: '#35D873' },
    'posto-vermelho': { tipo: 'liso', cor: '#D9473A' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-cinza': { tipo: 'liso', cor: '#B4BCC2' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-azul': { tipo: 'liso', cor: '#3F7FB5' },
    'mod-verde': { tipo: 'liso', cor: '#5FB3A1' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'bancada de laboratório com microscópio, tubos e centrífuga',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1800 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
