/* jp-guincho-motor — guincho de oficina com um motor pendurado na corrente.
 *
 * Base em U com rodinhas, coluna e lança amarelas. Origem no centro do chão.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro do chão; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1000, profundidade: 1500, altura: 1800 };

export function derivar(T) {
  const {  } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  [-420, 340].forEach((x, i) => { c(`perna${i}`, 'posto-faixa', x, x + 80, 80, 150, -650, 700); [-630, 620].forEach((z, k) => c(`rodinha${i}${k}`, 'borracha', x + 10, x + 70, 0, 80, z, z + 70)); });
  c('travessa', 'posto-faixa', -340, 340, 80, 150, -650, -540); c('coluna', 'posto-faixa', -50, 50, 150, 1650, -645, -545); c('lanca', 'posto-faixa', -45, 45, 1650, 1740, -660, 330); c('ponteira', 'metal-escuro', -50, 50, 1640, 1750, 330, 380); c('macaco', 'metal-escuro', -30, 30, 700, 1650, -470, -410); c('suporte', 'metal-escuro', -40, 40, 640, 700, -545, -400);
  c('corrente', 'metal-claro', -12, 12, 1130, 1640, 343, 367); c('bloco', 'cinza', -200, 200, 650, 980, 130, 580, 20); c('tampa', 'posto-vermelho', -130, 130, 980, 1090, 150, 560, 16); c('gancho', 'metal-escuro', -40, 40, 1090, 1130, 325, 385); cil('polia', 'metal-escuro', 'z', 90, -40, 790, 580, 40, 12); cil('poliaB', 'metal-escuro', 'z', 50, 120, 880, 580, 40, 10); c('carter', 'metal-escuro', -160, 160, 570, 650, 170, 540); [-1, 1].forEach((s, i) => [200, 320, 440].forEach((z, k) => c(`vela${i}${k}`, 'posto-faixa', s > 0 ? 200 : -240, s > 0 ? 240 : -200, 860, 900, z, z + 40)));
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
  [/^(perna\d)$/, /^(rodinha\w+|travessa)$/, 'prende na perna do guincho'],
  [/^(travessa)$/, /^(coluna)$/, 'a coluna sobe da travessa'],
  [/^(coluna)$/, /^(lanca|suporte|macaco)$/, 'prende na coluna'],
  [/^(lanca)$/, /^(ponteira|macaco)$/, 'prende na lança'],
  [/^(suporte)$/, /^(macaco)$/, 'o macaco apoia no suporte'],
  [/^(ponteira)$/, /^(corrente)$/, 'a corrente pende da ponta'],
  [/^(corrente)$/, /^(gancho)$/, 'o gancho fecha a corrente'],
  [/^(gancho)$/, /^(tampa)$/, 'o gancho segura o motor'],
  [/^(bloco)$/, /^(tampa|carter|polia\w?|vela\w+)$/, 'prende no bloco do motor'],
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
  meta: { nome: 'jp-guincho-motor', desc: 'guincho de oficina com um motor pendurado na corrente' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'cinza': { tipo: 'liso', cor: '#A9A79F' },
    'borracha': { tipo: 'liso', cor: '#2E2D33' },
    'posto-vermelho': { tipo: 'liso', cor: '#D9473A' },
    'posto-faixa': { tipo: 'liso', cor: '#F3B73B' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'guincho de oficina com um motor pendurado na corrente',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1000 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
