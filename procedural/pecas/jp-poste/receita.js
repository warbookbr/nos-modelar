/* jp-poste — poste de concreto com duas cruzetas, isoladores, estribos, caixa de linha e luminária.
 *
 * Fuste em dois segmentos, faixa amarela e escura na altura do peito, luminária em braço para o lado da rua.
 * Referencial: y para cima, +x aponta para a rua, os fios correm em z. Medidas em milímetro na TABELA. */
export const TABELA = { altura: 9500, base_raio: 170, topo_raio: 130, emenda: 4500, cruzeta: 1800, cruzeta_baixa: 1400, braco: 1100 };

export function derivar(T) {
  const R = T.base_raio, r = T.topo_raio, E = T.emenda, h = T.cruzeta / 2, hb = T.cruzeta_baixa / 2;
  const c = (nome, material, x0, x1, ya, yb, za, zb, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0: za, z1: zb, chanfro });
  const cil = (nome, material, raio, x, y, z, altura, lados = 12) => ({ nome, material, eixo: 'y', raio, altura, lados, em: [x, y, z], forma: 'cilindro' });
  const lista = [
    cil('pe', 'cinza', R, 0, 0, 0, 900), cil('fuste', 'cinza', R, 0, 1700, 0, E - 1700),
    cil('anel', 'metal-escuro', R + 12, 0, E, 0, 70), cil('ponta', 'cinza', r, 0, E + 70, 0, T.altura - E - 70),
    c('cruzetaAlta', 'metal-claro', -h, h, 8950, 9050, r, r + 100), c('cruzetaBaixa', 'metal-claro', -hb, hb, 8150, 8240, r, r + 100),
    c('caixaLinha', 'metal-claro', -170, 170, 6050, 6500, -r - 190, -r, 20),
    c('braco', 'metal-escuro', r, r + T.braco, 5600, 5650, -25, 25), c('lampada', 'metal-claro', r + T.braco - 420, r + T.braco + 100, 5500, 5600, -110, 110, 20),
  ];
  for (let i = 0; i < 4; i++) lista.push(cil(`faixa${i + 1}`, i % 2 ? 'metal-escuro' : 'amarelo', R + 8, 0, 900 + i * 200, 0, 200));
  [-h + 100, 0, h - 100].forEach((x, i) => lista.push(cil(`isoladorAlto${i + 1}`, 'metal-claro', 48, x, 9050, r + 50, 170, 8)));
  [-hb + 100, hb - 100].forEach((x, i) => lista.push(cil(`isoladorBaixo${i + 1}`, 'metal-claro', 42, x, 8240, r + 50, 130, 8)));
  for (let i = 0; i < 12; i++) {
    const y = 2100 + i * 450, raio = y > E ? r : R, lado = i % 2 ? 1 : -1;
    if (Math.abs(y - E) < 100 || (lado > 0 && Math.abs(y - 5600) < 120)) continue;
    lista.push(c(`estribo${i + 1}`, 'metal-escuro', lado > 0 ? raio : -raio - 150, lado > 0 ? raio + 150 : -raio, y, y + 28, -14, 14));
  }
  return lista;
}

const m = (mm) => mm / 1000;

/** Os PASSOS em metro: a forma, a `parte` e o `material` de cada sólido. */
export function gerarPassos(T) {
  const passos = [];
  derivar(T).forEach((c, i) => {
    const id = i + 1;
    let op = 'cubo';
    if (c.raio) {
      op = 'cilindro';
      passos.push([op, { origemId: id, eixo: c.eixo, raio: m(c.raio), altura: m(c.altura), lados: c.lados, em: c.em.map(m) }]);
    } else {
      const caixa = { origemId: id, larg: m(c.x1 - c.x0), alt: m(c.y1 - c.y0), prof: m(c.z1 - c.z0), em: [m((c.x0 + c.x1) / 2), m(c.y0), m((c.z0 + c.z1) / 2)] };
      if (c.chanfro) { op = 'chamferBox'; caixa.chanfro = m(c.chanfro); }
      passos.push([op, caixa]);
    }
    const sel = c.raio ? { alias: c.nome } : { origem: { op, id } };
    passos.push(['parte', { nome: c.nome, sel }], ['material', { sel, usa: c.material }]);
  });
  return passos;
}

/* O cilindro tem três origens: a lateral e as duas tampas. */
export const ALIASES = derivar(TABELA).map((c, i) => [c, i + 1]).filter(([c]) => c.raio)
  .map(([c, id]) => [c.nome, { unir: [{ origem: { op: 'cilindro', id } }, { origem: { op: 'cilindro', id, tampa: 'fundo' } }, { origem: { op: 'cilindro', id, tampa: 'topo' } }] }]);

/** Forma de cada parte em palavras, com o material e a medida em milímetro. */
const descreve = (c) => c.raio
  ? `cilindro de ${c.material}, raio ${Math.round(c.raio)} e comprimento ${Math.round(c.altura)} mm`
  : `caixa de ${c.material}, ${Math.round(c.x1 - c.x0)} x ${Math.round(c.y1 - c.y0)} x ${Math.round(c.z1 - c.z0)} mm`;

/* Encostos previstos: que parte apoia em qual, e por quê. Encosto fora desta lista, ou parte que entra em outra, reprova. */
const APOIOS = [
  [/^(pe|fuste)$/, /^(faixa\d)$/, 'a faixa pintada continua o fuste'],
  [/^(faixa\d)$/, /^(faixa\d)$/, 'as faixas se seguem'],
  [/^(fuste|ponta)$/, /^(anel)$/, 'o anel cobre a emenda do fuste'],
  [/^(fuste|ponta)$/, /^(estribo\d+)$/, 'o estribo sai do fuste'],
  [/^(ponta)$/, /^(cruzeta.*|caixaLinha|braco)$/, 'a ferragem encosta no fuste'],
  [/^(cruzeta.*)$/, /^(isolador.*)$/, 'o isolador assenta na cruzeta'],
  [/^(braco)$/, /^(lampada)$/, 'a luminária pende do braço'],
];
const limites = (c) => {
  if (!c.raio) return [[c.x0, c.x1], [c.y0, c.y1], [c.z0, c.z1]];
  const [x, y, z] = c.em, r = c.raio;
  return c.eixo === 'z' ? [[x - r, x + r], [y - r, y + r], [z, z + c.altura]] : [[x - r, x + r], [y, y + c.altura], [z - r, z + r]];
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
  meta: { nome: 'jp-poste', desc: 'poste de concreto com duas cruzetas, isoladores, estribos, caixa de linha e luminária' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'cinza': { tipo: 'liso', cor: '#A9A79F' },
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'amarelo': { tipo: 'liso', cor: '#E2B33C' },
  },
  TOPO: { origem: 'centro da base, no chão; y para cima, +x para a rua', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'poste de concreto com duas cruzetas, isoladores, estribos, caixa de linha e luminária',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: 9500 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'cruzeta solta do fuste', 'texto, número ou marca em qualquer face', 'mais de quatro cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
