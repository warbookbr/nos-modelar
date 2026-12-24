/* jp-balcao-maquina — módulo de um metro de balcão com máquina de café, moedor, tigela de chá e batedor.
 *
 * Mesma altura e tampo do módulo de café.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro do chão; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1000, profundidade: 600, altura: 1000 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const h = L / 2;
  c('rodape', 'metal-escuro', -h, h, 0, 90, 60, D - 140); c('corpo', 'madeira', -h, h, 90, A - 60, 40, D - 130); for (let i = 0; i < 8; i++) c(`ripa${i}`, 'madeira-clara', -h + 14 + i * 124, -h + 118 + i * 124, 110, A - 80, D - 130, D - 108); c('tampo', 'madeira-clara', -h, h, A - 60, A, 0, D);
  c('pes', 'metal-escuro', -430, 130, A, A + 40, 130, 470); c('maquina', 'metal-claro', -450, 150, A + 40, A + 130, 110, 490, 10); c('fundo', 'metal-escuro', -430, 130, A + 130, A + 260, 240, 470); c('alto', 'metal-claro', -450, 150, A + 260, A + 400, 110, 490, 12); c('faixa', 'rotulo-vermelho', -400, 100, A + 300, A + 330, 490, 496);
  [0, 1].forEach((i) => { cil(`grupo${i}`, 'metal-escuro', 'y', 36, -290 + i * 270, A + 215, 170, 45, 8); cil(`xicara${i}`, 'branco', 'y', 34, -290 + i * 270, A + 130, 170, 55, 8); }); [0, 1, 2, 3].forEach((i) => cil(`louca${i}`, 'branco', 'y', 40, -350 + i * 130, A + 400, 300, 60, 6));
  c('moedor', 'metal-escuro', 210, 340, A, A + 300, 200, 360, 10); cil('graos', 'madeira-escura', 'y', 62, 275, A + 300, 280, 110, 8);
  cil('tigela', 'rotulo-verde', 'y', 62, 420, A, 440, 70, 10); cil('batedor', 'madeira-clara', 'y', 26, 420, A, 250, 120, 8);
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
  [/^(rodape)$/, /^(corpo)$/, 'o corpo assenta no rodapé'],
  [/^(corpo)$/, /^(ripa\d|tampo)$/, 'prende no corpo do balcão'],
  [/^(tampo)$/, /^(pes|moedor|tigela|batedor)$/, 'assenta no tampo'],
  [/^(maquina)$/, /^(pes|fundo|xicara\d)$/, 'apoia na base da máquina'],
  [/^(alto)$/, /^(fundo|faixa|grupo\d|louca\d)$/, 'prende na parte de cima'],
  [/^(moedor)$/, /^(graos)$/, 'o pote encaixa no moedor'],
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
  meta: { nome: 'jp-balcao-maquina', desc: 'módulo de um metro de balcão com máquina de café, moedor, tigela de chá e batedor' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
    'madeira-clara': { tipo: 'liso', cor: '#C9A06C' },
    'rotulo-vermelho': { tipo: 'liso', cor: '#D2685A' },
    'rotulo-verde': { tipo: 'liso', cor: '#7FB07A' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'módulo de um metro de balcão com máquina de café, moedor, tigela de chá e batedor',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1000 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
