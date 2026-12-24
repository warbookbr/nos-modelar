/* jp-armario-remedios — armário de remédios com portas de vidro.
 *
 * Branco com cruz verde no alto e frascos em quatro níveis.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 900, profundidade: 400, altura: 1900 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const h = L / 2, k = ['rotulo-verde', 'branco', 'rotulo-azul', 'rotulo-rosa'];
  c('base', 'branco', -h, h, 0, 500, 0, D - 20); c('portaE', 'metal-claro', -h + 15, -5, 40, 480, D - 20, D - 6); c('portaD', 'metal-claro', 5, h - 15, 40, 480, D - 20, D - 6); c('costas', 'branco', -h, h, 500, A - 150, 0, 20); c('ladoE', 'branco', -h, -h + 25, 500, A - 150, 20, D - 20); c('ladoD', 'branco', h - 25, h, 500, A - 150, 20, D - 20); c('topo', 'branco', -h, h, A - 150, A, 0, D - 20);
  c('cruzV', 'rotulo-verde', -20, 20, A - 130, A - 20, D - 20, D - 10); c('cruzE', 'rotulo-verde', -55, -20, A - 95, A - 55, D - 20, D - 10); c('cruzD', 'rotulo-verde', 20, 55, A - 95, A - 55, D - 20, D - 10); c('vidro', 'vidro', -h + 25, h - 25, 500, A - 150, D - 34, D - 26);
  [500, 810, 1120, 1430].forEach((y, n) => { if (n) c(`nivel${n}`, 'metal-claro', -h + 25, h - 25, y - 20, y, 20, D - 60); for (let i = 0; i < 6; i++) cil(`frasco${n}${i}`, k[(n + i * 3) % 4], 'y', 42, -340 + i * 136, y, 210, 110 + ((n + i) % 3) * 40, 8); });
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
  [/^(base)$/, /^(porta\w|costas|lado\w|vidro|frasco0\d)$/, 'assenta ou prende na base'],
  [/^(topo)$/, /^(costas|lado\w|vidro|cruz\w)$/, 'o topo fecha o armário'],
  [/^(lado\w)$/, /^(costas|nivel\d|vidro)$/, 'prende na lateral do armário'],
  [/^(costas)$/, /^(nivel\d)$/, 'o nível encosta nas costas'],
  [/^(nivel\d)$/, /^(frasco\d+)$/, 'o frasco fica na prateleira'],
  [/^(cruzV)$/, /^(cruz[ED])$/, 'os braços da cruz se encontram'],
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
  meta: { nome: 'jp-armario-remedios', desc: 'armário de remédios com portas de vidro' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'vidro': { tipo: 'liso', cor: '#8FB6C4' },
    'rotulo-verde': { tipo: 'liso', cor: '#7FB07A' },
    'rotulo-azul': { tipo: 'liso', cor: '#6F9FCB' },
    'rotulo-rosa': { tipo: 'liso', cor: '#E8A9AE' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'armário de remédios com portas de vidro',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 900 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
