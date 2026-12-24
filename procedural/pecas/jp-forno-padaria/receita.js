/* jp-forno-padaria — forno de padaria de aço com três câmaras e painel.
 *
 * Três portas com vidro escuro e puxador comprido, painel de botões no lado e chaminé curta.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1600, profundidade: 900, altura: 1900 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const h = L / 2, zf = D - 60;
  [[-h + 40, 60], [h - 120, 60], [-h + 40, zf - 140], [h - 120, zf - 140]].forEach(([x, z], i) => c(`pe${i}`, 'metal-escuro', x, x + 80, 0, 160, z, z + 80));
  c('corpo', 'metal-claro', -h, h, 160, 1720, 0, zf, 12); c('coifa', 'cinza', -h + 100, h - 100, 1720, 1820, 80, zf - 60); cil('chamine', 'metal-escuro', 'y', 90, 0, 1820, 360, A - 1820, 8);
  c('painel', 'metal-escuro', h - 330, h - 50, 260, 1620, zf, zf + 12);
  [0, 1, 2].forEach((i) => { const y = 260 + i * 460; c(`porta${i}`, 'cinza', -h + 50, h - 360, y, y + 430, zf, zf + 25); c(`vidro${i}`, 'metal-escuro', -h + 150, h - 460, y + 90, y + 290, zf + 25, zf + 30); c(`puxador${i}`, 'metal-claro', -h + 120, h - 430, y + 340, y + 370, zf + 25, D);
    cil(`botao${i}a`, 'tecido-vermelho', 'z', 32, h - 250, y + 130, zf + 12, 22, 8); cil(`botao${i}b`, 'branco', 'z', 32, h - 130, y + 130, zf + 12, 22, 8); c(`luz${i}`, 'amarelo', h - 270, h - 110, y + 260, y + 310, zf + 12, zf + 18); });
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
  [/^(pe\d)$/, /^(corpo)$/, 'o corpo assenta nos pés'],
  [/^(corpo)$/, /^(coifa|painel|porta\d)$/, 'prende no corpo'],
  [/^(coifa)$/, /^(chamine)$/, 'a chaminé sai da coifa'],
  [/^(porta\d)$/, /^(vidro\d|puxador\d)$/, 'prende na porta'],
  [/^(painel)$/, /^(botao\w+|luz\d)$/, 'o comando fica no painel'],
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
  meta: { nome: 'jp-forno-padaria', desc: 'forno de padaria de aço com três câmaras e painel' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'cinza': { tipo: 'liso', cor: '#A9A79F' },
    'tecido-vermelho': { tipo: 'liso', cor: '#B5523F' },
    'amarelo': { tipo: 'liso', cor: '#E0B04A' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'forno de padaria de aço com três câmaras e painel',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1600 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
