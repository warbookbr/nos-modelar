/* jp-bancada-pia-curta — bancada curta de cozinha de apartamento com cuba e duas portas.
 *
 * Tampo de aço com a cuba aberta à esquerda, torneira no fundo e duas portas claras embaixo.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1350, profundidade: 650, altura: 850 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const h = L / 2, yt = A - 40, a = -540, b = -20;
  c('rodape', 'metal-escuro', -h + 40, h - 40, 0, 80, 0, 560); c('corpo', 'madeira', -h + 20, h - 20, 80, 640, 0, 600); c('testeira', 'madeira', -h + 20, h - 20, 640, yt, 580, 600); c('lateralEsq', 'madeira', -h + 20, -h + 40, 640, yt, 0, 580); c('lateralDir', 'madeira', h - 40, h - 20, 640, yt, 0, 580);
  c('cubaFundo', 'cinza', a, b, 640, 655, 130, 530); c('cubaEsq', 'cinza', a - 15, a, 640, yt, 115, 545); c('cubaDir', 'cinza', b, b + 15, 640, yt, 115, 545); c('cubaTras', 'cinza', a, b, 640, yt, 115, 130); c('cubaFrente', 'cinza', a, b, 640, yt, 530, 545);
  c('tampoEsq', 'metal-claro', -h, a, yt, A, 0, D); c('tampoDir', 'metal-claro', b, h, yt, A, 0, D); c('tampoTras', 'metal-claro', a, b, yt, A, 0, 130); c('tampoFrente', 'metal-claro', a, b, yt, A, 530, D);
  cil('torneiraPe', 'metal-escuro', 'y', 20, (a + b) / 2, A, 70, 200, 8); c('torneiraBico', 'metal-escuro', (a + b) / 2 - 16, (a + b) / 2 + 16, A + 200, A + 228, 50, 280);
  [0, 1].forEach((i) => { const x = -h + 26 + i * 655; c(`porta${i}`, 'madeira-clara', x, x + 643, 92, yt - 12, 600, 624, 8); c(`puxador${i}`, 'metal-escuro', x + 230, x + 410, yt - 75, yt - 57, 624, 644); });
  c('tabua', 'madeira-clara', 220, 560, A, A + 22, 180, 460);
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
  [/^(corpo)$/, /^(testeira|lateral\w+|cuba\w+|porta\d)$/, 'prende no corpo'],
  [/^(testeira)$/, /^(lateral\w+|porta\d)$/, 'canto da caixa do armário'],
  [/^(cuba\w+)$/, /^(cuba\w+)$/, 'as paredes da cuba se encontram'],
  [/^(tampo\w+)$/, /^(tampo\w+|testeira|lateral\w+|cuba\w+|torneiraPe|tabua)$/, 'o tampo fecha a bancada'],
  [/^(torneiraPe)$/, /^(torneiraBico)$/, 'o bico sai do pé'],
  [/^(porta\d)$/, /^(puxador\d)$/, 'o puxador prende na porta'],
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
  meta: { nome: 'jp-bancada-pia-curta', desc: 'bancada curta de cozinha de apartamento com cuba e duas portas' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'cinza': { tipo: 'liso', cor: '#A9A79F' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-clara': { tipo: 'liso', cor: '#C9A06C' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'bancada curta de cozinha de apartamento com cuba e duas portas',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1350 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
