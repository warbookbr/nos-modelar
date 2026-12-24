/* jp-capsulas — duas máquinas de cápsulas de brinquedo empilhadas, vermelha e amarela.
 *
 * Duas máquinas empilhadas; cada uma com a janela das cápsulas, cartaz, botão de girar e boca.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 580, profundidade: 400, altura: 1400 };

export function derivar(T) {
  const { largura: L, profundidade: D } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const chapa = (nome, material, pontos, a, b, eixo) => {  // eixo x: pontos [z, y], para o perfil de lado
    const [u, v] = [0, 1].map((k) => pontos.map((p) => p[k])), [x0, x1] = [Math.min(...u), Math.max(...u)], w = [Math.min(...v), Math.max(...v)];
    if (eixo === 'x') return lista.push({ nome, material, pontos, eixo, x0: a, x1: b, y0: w[0], y1: w[1], z0: x0, z1: x1 });
    lista.push({ nome, material, pontos, eixo, x0, x1, y0: eixo === 'y' ? a : w[0], y1: eixo === 'y' ? b : w[1], z0: eixo === 'y' ? w[0] : a, z1: eixo === 'y' ? w[1] : b });
  };
  const torno = (nome, material, perfil, x, z, lados) => {
    const r = Math.max(...perfil.map((p) => p[0])), y = perfil.map((p) => p[1]);
    lista.push({ nome, material, perfil, lados, x, z, x0: x - r, x1: x + r, y0: Math.min(...y), y1: Math.max(...y), z0: z - r, z1: z + r });
  };
  const h = L / 2, f = D - 40, k = ['tela-rosa', 'tela-amarelo', 'tela-ceu', 'tela-verde', 'tela-laranja', 'tela-branco'];
  c('pe', 'gab-preto', -h + 20, h - 20, 0, 80, 10, f - 10);
  [0, 1].forEach((n) => { const y = 80 + n * 660, mat = n ? 'gab-amarelo' : 'gab-vermelho';
    c(`corpo${n}`, mat, -h, h, y, y + 270, 0, f); c(`fundo${n}`, 'gab-branco', -h, h, y + 270, y + 600, 0, 60); c(`ladoE${n}`, mat, -h, -h + 24, y + 270, y + 600, 60, f); c(`ladoD${n}`, mat, h - 24, h, y + 270, y + 600, 60, f); c(`tampa${n}`, mat, -h, h, y + 600, y + 660, 0, f);
    c(`vidro${n}`, 'vidro', -h + 24, h - 24, y + 270, y + 600, f - 14, f - 6);
    for (let i = 0; i < 8; i++) { const lin = Math.floor(i / 4), x = -186 + (i % 4) * 124 + (lin === 1 ? 0 : 0), y0 = y + 270 + lin * 104; torno(`bola${n}${i}`, k[(i * 5 + n * 2 + lin) % 6], [[0, y0], [46, y0 + 26], [46, y0 + 78], [0, y0 + 104]], x, 230, 6); }
    c(`cartaz${n}`, 'tela-branco', -h + 30, 60, y + 120, y + 245, f, f + 8); c(`desenhoA${n}`, n ? 'tela-azul' : 'tela-rosa', -h + 50, -h + 130, y + 145, y + 220, f + 8, f + 12); c(`desenhoB${n}`, 'tela-amarelo', -h + 150, 40, y + 180, y + 220, f + 8, f + 12);
    cil(`disco${n}`, 'gab-branco', 'z', 66, 165, y + 175, f, 12, 10); c(`giro${n}`, 'metal-escuro', 153, 177, y + 125, y + 225, f + 12, D); c(`boca${n}`, 'gab-preto', -100, 60, y + 20, y + 105, f, f + 12); });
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
    } else if (s.perfil) {
      op = 'lathe';
      passos.push([op, { origemId: id, lados: s.lados, perfil: s.perfil.map((p) => p.map(m)), em: [m(s.x), 0, m(s.z)] }]);
    } else if (s.pontos) {
      op = 'extrusao';
      const deitada = s.eixo === 'y', deLado = s.eixo === 'x';
      passos.push([op, { origemId: id, eixo: s.eixo, altura: m(deLado ? s.x1 - s.x0 : deitada ? s.y1 - s.y0 : s.z1 - s.z0), perfil: s.pontos.map(([u, v]) => deLado ? [m(-v), m(u)] : [m(u), m(deitada ? v : -v)]), em: deLado ? [m(s.x0), 0, 0] : deitada ? [0, m(s.y0), 0] : [0, 0, m(s.z0)] }]);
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
  : `${s.perfil ? 'torneado' : s.pontos ? 'contorno recortado' : 'caixa'} de ${s.material}, ${Math.round(s.x1 - s.x0)} x ${Math.round(s.y1 - s.y0)} x ${Math.round(s.z1 - s.z0)} mm`;

/* Encostos previstos: que parte apoia em qual, e por quê. Encosto fora desta lista, ou parte que entra em outra, reprova. */
const APOIOS = [
  [/^(pe)$/, /^(corpo0)$/, 'a máquina assenta no pé'],
  [/^(tampa0)$/, /^(corpo1)$/, 'a máquina de cima assenta na de baixo'],
  [/^(corpo0)$/, /^(fundo0|lado\w0|vidro0|bola0\d|cartaz0|disco0|boca0)$/, 'assenta ou prende no corpo'],
  [/^(corpo1)$/, /^(fundo1|lado\w1|vidro1|bola1\d|cartaz1|disco1|boca1)$/, 'assenta ou prende no corpo'],
  [/^(tampa0)$/, /^(fundo0|lado\w0|vidro0)$/, 'a tampa fecha a janela'],
  [/^(tampa1)$/, /^(fundo1|lado\w1|vidro1)$/, 'a tampa fecha a janela'],
  [/^(fundo\d)$/, /^(lado\w\d)$/, 'a lateral prende no fundo'],
  [/^(lado\w\d)$/, /^(vidro\d)$/, 'o vidro prende na lateral'],
  [/^(bola\d+)$/, /^(bola\d+)$/, 'as cápsulas ficam empilhadas'],
  [/^(cartaz\d)$/, /^(desenho\w\d)$/, 'o desenho fica no cartaz'],
  [/^(disco\d)$/, /^(giro\d)$/, 'o botão gira no disco'],
];
const limites = (s) => {
  if (!s.raio) return [[s.x0, s.x1], [s.y0, s.y1], [s.z0, s.z1]];
  const [x, y, z] = s.em, r = s.raio;
  return s.eixo === 'z' ? [[x - r, x + r], [y - r, y + r], [z, z + s.altura]] : [[x - r, x + r], [y, y + s.altura], [z - r, z + r]];
};
/** Encostam sem se atravessar: num eixo a sobra é zero, nos outros não há vão. */
const encostam = (a, b, curva) => {
  const A = limites(a), B = limites(b);
  const sobra = A.map((l, i) => Math.min(l[1], B[i][1]) - Math.max(l[0], B[i][0]));
  return sobra.every((s) => s > -0.01) && (curva || sobra.some((s) => s < 0.01));
};
const CONTATOS = derivar(TABELA).flatMap((a, i, todas) => todas.slice(i + 1).flatMap((b) => {
  const regra = APOIOS.find(([p, q]) => (p.test(a.nome) && q.test(b.nome)) || (p.test(b.nome) && q.test(a.nome)));
  return regra && encostam(a, b, a.pontos || b.pontos || a.perfil || b.perfil) ? [{ par: [a.nome, b.nome], motivo: regra[2] }] : [];
}));

const receita = {
  meta: { nome: 'jp-capsulas', desc: 'duas máquinas de cápsulas de brinquedo empilhadas, vermelha e amarela' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'vidro': { tipo: 'liso', cor: '#8FB6C4' },
    'gab-preto': { tipo: 'liso', cor: '#2B2836' },
    'gab-vermelho': { tipo: 'liso', cor: '#CF3B44' },
    'gab-amarelo': { tipo: 'liso', cor: '#F2BC2E' },
    'gab-branco': { tipo: 'liso', cor: '#F3F0FA' },
    'tela-azul': { tipo: 'liso', cor: '#2F7DFF' },
    'tela-ceu': { tipo: 'liso', cor: '#6FCBFF' },
    'tela-rosa': { tipo: 'liso', cor: '#FF5FB0' },
    'tela-verde': { tipo: 'liso', cor: '#35D873' },
    'tela-amarelo': { tipo: 'liso', cor: '#FFD23A' },
    'tela-branco': { tipo: 'liso', cor: '#F4FAFF' },
    'tela-laranja': { tipo: 'liso', cor: '#FF9430' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'duas máquinas de cápsulas de brinquedo empilhadas, vermelha e amarela',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 580 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.perfil ? 'lathe' : s.pontos ? 'extrusao' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
