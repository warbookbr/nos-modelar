/* A família `mesa`: dos parâmetros da família às partes do móvel, em milímetro: x na largura, com o meio em zero, y para cima, com o chão em zero, e z
   com o meio do tampo em zero, ou com as costas em z = 0 quando a origem é a parede. Cada parte é `{ nome, liso, vertices, faces }`;
   `liso` é o ângulo até onde o sombreado dela é macio. O tampo é retangular ou redondo e o apoio é de quatro pés, coluna central,
   cavalete (dois pés em sapata) ou painel lateral. O gaveteiro é forma parada: as gavetas não abrem. */
import { caixa, torneado, volume } from '../estofado/formas.js';

export const LISO = Object.freeze({ caixa: 20, torneado: 30 });
/* o lado do triângulo da cantoneira, que fica sob a saia, no canto do pé */
const CANTONEIRA = 50;

const parte = (nome, M, liso = LISO.caixa) => ({ nome, liso, vertices: M.vertices, faces: M.faces });
const bloco = (nome, limites, chanfro = 0) => parte(nome, caixa(limites, chanfro));

/* Torneado no eixo da mesa, com o primeiro vértice em +x, como o torno das peças do jogo. */
function redondo(nome, perfil, lados) {
  const M = torneado(perfil, [0, 0], lados);
  return parte(nome, { vertices: M.vertices.map(([x, y, z]) => [z, y, -x]), faces: M.faces }, LISO.torneado);
}

/* Prisma de três lados: o triângulo `pontos` em (correr, y), com a espessura de `de` a `ate` no outro eixo horizontal. */
function cantoneira(nome, pontos, [de, ate], correAoLongoDeX) {
  const vertices = [de, ate].flatMap((t) => pontos.map(([s, y]) => (correAoLongoDeX ? [s, y, t] : [t, y, s])));
  const faces = [[0, 1, 2], [3, 5, 4], ...[0, 1, 2].flatMap((i) => { const j = (i + 1) % 3; return [[i, i + 3, j + 3], [i, j + 3, j]]; })];
  const M = { vertices, faces };
  return parte(nome, volume(M) < 0 ? { vertices, faces: faces.map(([a, b, c]) => [a, c, b]) } : M);
}

/** Os lados do tampo redondo: um número par que cresce com o diâmetro (20 em 700 mm, 22 em 760 mm). */
export const ladosDoTampo = (diametro) => 2 * Math.max(8, Math.min(20, Math.round(diametro / 70)));

function tampo(p) {
  const yt = p.altura - p.espessuraDoTampo; const c = p.chanfroDoTampo;
  if (p.redondo) {
    const r = p.largura / 2; const perfil = c ? [[r - c, yt], [r, yt + c], [r, p.altura - c], [r - c, p.altura]] : [[r, yt], [r, p.altura]];
    return redondo('tampo', perfil, ladosDoTampo(p.largura));
  }
  return bloco('tampo', [-p.largura / 2, p.largura / 2, yt, p.altura, -p.profundidade / 2, p.profundidade / 2], c);
}

const LADOS = [['Esq', -1], ['Dir', 1]];
const FUNDOS = [['Tras', -1], ['Frente', 1]];

/* Quatro pés quadrados (ou dois, à esquerda, quando o gaveteiro faz o lado direito), com a saia, as cantoneiras, as travessas e a
   prateleira que os parâmetros pedem. */
function pes(p) {
  const yt = p.altura - p.espessuraDoTampo; const q = p.secaoDoPe; const xe = p.largura / 2 - p.recuoLateral; const ze = p.profundidade / 2 - p.recuoDaFrente;
  const alto = p.travessaAlta ? yt - p.espessuraDaTravessa : yt; const partes = [];
  for (const [lx, sx] of p.gavetas ? [LADOS[0]] : LADOS) for (const [lz, sz] of FUNDOS) {
    const x = sx * (xe - q / 2); const z = sz * (ze - q / 2);
    partes.push(bloco(`pe${lx}${lz}`, [x - q / 2, x + q / 2, 0, alto, z - q / 2, z + q / 2], p.chanfroDoPe));
  }
  if (p.saia) {
    const e = p.espessuraDaSaia; const fora = (l) => l - p.recuoDaSaia; const y = [yt - p.saia, yt];
    for (const [lz, sz] of FUNDOS) partes.push(bloco(`saia${lz}`, [-(xe - q), xe - q, ...y, ...[sz * (fora(ze) - e), sz * fora(ze)].sort((a, b) => a - b)]));
    for (const [lx, sx] of LADOS) partes.push(bloco(`saia${lx}`, [...[sx * (fora(xe) - e), sx * fora(xe)].sort((a, b) => a - b), ...y, -(ze - q), ze - q]));
    if (p.cantoneiras) {
      const triangulo = (s, l) => [[s * (l - q), y[0]], [s * (l - q - CANTONEIRA), y[0]], [s * (l - q), y[0] - CANTONEIRA]];
      for (const [lx, sx] of LADOS) for (const [lz, sz] of FUNDOS) partes.push(cantoneira(`cantoneira${lx}${lz}`, triangulo(sz, ze), [sx * (fora(xe) - e), sx * fora(xe)].sort((a, b) => a - b), false));
      for (const [lz, sz] of FUNDOS) for (const [lx, sx] of LADOS) partes.push(cantoneira(`cantoneira${lz}${lx}`, triangulo(sx, xe), [sz * (fora(ze) - e), sz * fora(ze)].sort((a, b) => a - b), true));
    }
  }
  if (p.travessaAlta) LADOS.forEach(([, sx], i) => {
    const x = sx * (xe - q / 2); const w = p.larguraDaTravessa / 2; partes.push(bloco(`liga${i}`, [x - w, x + w, alto, yt, -ze, ze]));
  });
  if (p.travessaBaixa) {
    const x = xe - q / 2; const w = p.larguraDaTravessa / 2; const y0 = p.alturaDaTravessa; const y1 = y0 + p.espessuraDaTravessa;
    for (const [lx, sx] of LADOS) partes.push(bloco(`travessa${lx}`, [sx * x - w, sx * x + w, y0, y1, -(ze - q), ze - q]));
    if (p.travessaBaixa === 2) {
      /* a prateleira vai de uma travessa à outra; quando a travessa é mais estreita que o pé, ela recua para passar entre os pés */
      const fundo = p.larguraDaTravessa >= q ? ze - Math.min(30, q) : ze - q - 10; const meio = (y0 + y1) / 2; const e = Math.min(p.espessuraDaTravessa, 30) / 2;
      partes.push(bloco('prateleira', [-(x - w), x - w, meio - e, meio + e, -fundo, fundo]));
    }
  }
  return partes;
}

/* A coluna central. Sob o tampo redondo, a base e a coluna são um só torneado; sob o retangular, uma base quadrada e um pé quadrado. */
function coluna(p) {
  const yt = p.altura - p.espessuraDoTampo; const b = p.larguraDaBase / 2; const q = p.secaoDoPe / 2;
  if (p.redondo) {
    const aba = Math.round(p.larguraDaBase / 30); return [redondo('base', [[b, 0], [b, aba], [q, aba + aba * 7 / 8], [q, yt]], 14)];
  }
  const h = Math.round(p.larguraDaBase / 11);
  return [bloco('base', [-b, b, 0, h, -b, b], Math.min(p.chanfroDoPe, h / 3)), bloco('pe', [-q, q, h, yt, -q, q])];
}

/* Dois pés no meio da profundidade, cada um sobre uma sapata comprida. */
function cavalete(p) {
  const yt = p.altura - p.espessuraDoTampo; const q = p.secaoDoPe; const xe = p.largura / 2 - p.recuoLateral; const ze = p.profundidade / 2 - p.recuoDaFrente; const s = 30;
  return LADOS.flatMap(([, sx], i) => {
    const x = sx * (xe - q / 2); return [bloco(`pe${i}`, [x - q / 2, x + q / 2, s, yt, -q, q], p.chanfroDoPe), bloco(`sapata${i}`, [x - q / 2, x + q / 2, 0, s, -ze, ze])];
  });
}

/* O jeito do gaveteiro segue o apoio: com painel, o de marcenaria (gaveta de baixo mais alta, frente grossa e chanfrada, costas na
   parede); com pés, o moderno (gavetas iguais, frente fina e recuo também atrás). */
const GAVETEIRO = Object.freeze({
  painel: { base: 45, nomeDaBase: 'rodape', atras: false, folga: [12, 14], margem: 14, frente: 20, alta: 280 / 165, puxador: { meio: 65, alto: 22, desce: 38, sai: 16 } },
  pes: { base: 40, nomeDaBase: 'sapata', atras: true, folga: [20, 16], margem: 10, frente: 12, alta: 1, puxador: { meio: 60, alto: 12, desce: 28, sai: 10 } },
});

function gaveteiro(p) {
  const j = GAVETEIRO[p.apoio]; const d = p.profundidade / 2; const yt = p.altura - p.espessuraDoTampo;
  const x1 = p.largura / 2 - (j.atras ? Math.max(0, p.recuoLateral - 10) : p.recuoLateral); const x0 = x1 - p.larguraDoGaveteiro;
  const z0 = j.atras ? -d + p.recuoDaFrente : -d; const z1 = d - p.recuoDaFrente;
  const dentro = j.atras ? bloco(j.nomeDaBase, [x0 + 20, x1 - 20, 0, j.base, z0 + 20, z1 - 20]) : bloco(j.nomeDaBase, [x0 + 15, x1 - 15, 0, j.base, z0, z1 - 25]);
  const partes = [dentro, bloco('gaveteiro', [x0, x1, j.base, yt, z0, z1])];
  const soma = j.alta + p.gavetas - 1; const livre = yt - j.base - j.folga[0] - j.folga[1] - 12 * (p.gavetas - 1); const meio = (x0 + x1) / 2;
  let y = j.base + j.folga[0];
  for (let k = 0; k < p.gavetas; k += 1) {
    const alt = livre * (k ? 1 : j.alta) / soma; const topo = y + alt - j.puxador.desce;
    partes.push(bloco(`gaveta${k + 1}`, [x0 + j.margem, x1 - j.margem, y, y + alt, z1, z1 + j.frente], p.apoio === 'painel' ? Math.min(p.chanfroDoPe, 8) : 0));
    partes.push(bloco(`puxador${k + 1}`, [meio - j.puxador.meio, meio + j.puxador.meio, topo - j.puxador.alto, topo, z1 + j.frente, z1 + j.frente + j.puxador.sai]));
    y += alt + 12;
  }
  return partes;
}

/* O painel lateral à esquerda, o painel do fundo e, sem gaveteiro, outro painel lateral à direita. */
function painel(p) {
  const h = p.largura / 2; const d = p.profundidade / 2; const yt = p.altura - p.espessuraDoTampo; const a = p.recuoLateral; const q = p.secaoDoPe; const z1 = d - p.recuoDaFrente;
  const fim = p.gavetas ? h - a - p.larguraDoGaveteiro : h - a - q;
  const partes = [bloco('lateral', [-h + a, -h + a + q, 0, yt, -d, z1], p.chanfroDoPe), bloco('fundo', [-h + a + q, fim, yt - Math.min(320, Math.round(yt * 0.46)), yt, -d, -d + 25])];
  if (!p.gavetas) partes.push(bloco('lateralDir', [h - a - q, h - a, 0, yt, -d, z1], p.chanfroDoPe));
  return partes;
}

const APOIOS = { pes, coluna, cavalete, painel };
/** As partes da mesa, pelos parâmetros completos da família. */
export function mesa(p) {
  const partes = [tampo(p), ...APOIOS[p.apoio](p), ...(p.gavetas ? gaveteiro(p) : [])];
  if (p.origem === 'centro') return partes;
  return partes.map((q) => ({ ...q, vertices: q.vertices.map(([x, y, z]) => [x, y, z + p.profundidade / 2]) }));
}
