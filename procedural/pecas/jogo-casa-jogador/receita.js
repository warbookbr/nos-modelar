/* jogo-casa-jogador — casa do jogador em diorama (rascunho fora dos gates, guia de estilo v2 do jogo).
 *
 * Planta externa de 7000 por 5500 mm (mais uma faixa de base de 40 mm), pé-direito de 2600 mm, paredes de 250 mm. Cômodo principal (cozinha, sala e quarto) e banheiro
 * no canto de trás à esquerda, separado por meias-paredes de 1500 mm com vão de porta. Paredes de trás (-z) e da esquerda (-x) inteiras; da frente (+z) e da direita (+x)
 * reduzidas a muretas de 500 mm. Entrada de 1000 por 2100 mm no vão da mureta da frente, com a folha aberta para dentro.
 * Referencial: y para cima, chão em y = 0 (face de baixo do piso), centro da planta em x = 0 e z = 0, frente em +z. Tudo em mm na TABELA; m() converte na saída.
 * O telhado é outra peça: a âncora `ancora-telhado` marca onde a origem dele (base do beiral) assenta. */
const m = (mm) => mm / 1000;

export const TABELA = {
  planta_x: 7000, planta_z: 5500, piso_esp: 100, pe_direito: 2600, parede: 250, base_esp: 40, base_alt: 400, mureta_alt: 500,
  rodape_alt: 120, rodape_esp: 40,
  janela_cx: 700, janela_larg: 1600, janela_peitoral: 1230, janela_alt: 1200, moldura: 80,
  janB_cz: -1500, janB_larg: 800, janB_peitoral: 1200, janB_alt: 800,
  exp_cz: -1200, exp_larg: 1000, exp_alt: 2100, /* vão da ala de expansão na parede da direita */
  banho_x: -1220, banho_z: -170, divisoria: 100, divisoria_alt: 2600, /* banheiro de 1980 por 2280 entre as paredes (o mobiliário do jogo está 1,2 vez maior); divisórias de 100 mm até o teto, quase transparentes (parede-translucida) */
  banho_porta_cx: -2140, banho_porta_vao: 1000, batente: 100, banho_porta_alt: 2100, raio: 50, paineis: 3, raio_vao: 40, folha_esp: 60, piso_banho_esp: 30,
  entrada_cx: 1800, entrada_larg: 1000, entrada_alt: 2100,
  /* âncoras do mobiliário (centro da pegada, mm) e giro em y; mobiliário 1,2 vez maior, sem tocar as faixas de passagem de 0,8 m das portas e do vão da ala */
  tv_x: 1100, tv_z: 500, tv_rot: 90, cozinha_x: 700, cozinha_z: -2090, cozinha_rot: 0, micro_x: 1100, micro_z: -2210, micro_alt: 1020, geladeira_x: -490, geladeira_z: -2040, fogao_x: 1800, fogao_z: -2105, mesa_x: -200, mesa_z: -600, mesa_rot: 90, cama_x: -2030, cama_z: 1640, cama_rot: 90, sofa_x: 2710, sofa_z: 500, sofa_rot: 270,
};

export function derivar(T) {
  const hx = T.planta_x / 2; const hz = T.planta_z / 2; const e = T.parede;
  const yP = T.piso_esp; const yTopo = yP + T.pe_direito; const yMur = yP + T.mureta_alt;
  return { hx, hz, e, yP, yTopo, yMur, ix: hx - e, iz: hz - e };
}

/* Partes: [nome, material, [x0,x1], [y0,y1], [z0,z1], descrição]. Todas sólidos de caixa; as partes longas à vista levam as arestas de cima arredondadas. */
export function partesDaCasa(T) {
  const D = derivar(T);
  const { hx, hz, e, yP, yTopo, yMur, ix, iz } = D;
  const b = T.base_esp; const bt = yP + T.base_alt; const mo = T.moldura;
  const jx0 = T.janela_cx - T.janela_larg / 2; const jx1 = T.janela_cx + T.janela_larg / 2;
  const jy0 = yP + T.janela_peitoral; const jy1 = jy0 + T.janela_alt;
  const kz0 = T.janB_cz - T.janB_larg / 2; const kz1 = T.janB_cz + T.janB_larg / 2;
  const ky0 = yP + T.janB_peitoral; const ky1 = ky0 + T.janB_alt;
  const ex0 = T.entrada_cx - T.entrada_larg / 2; const ex1 = T.entrada_cx + T.entrada_larg / 2;
  const ey = yP + T.entrada_alt;
  const ez0 = T.exp_cz - T.exp_larg / 2; const ez1 = T.exp_cz + T.exp_larg / 2; const eyv = yP - 100; const eyt = yP + T.exp_alt; /* vão da porta da ala de expansão, na parede da direita */
  const bx = T.banho_x; const bz = T.banho_z; const d2 = T.divisoria / 2; const dh = yP + T.divisoria_alt;
  const px0 = T.banho_porta_cx - T.banho_porta_vao / 2; const px1 = T.banho_porta_cx + T.banho_porta_vao / 2;
  const by = yP + T.banho_porta_alt; const bs = T.batente;
  const r = T.rodape_esp; const yr = yP + T.rodape_alt;
  const A = [];
  const P = (n, mat, x, y, z, d, furos) => A.push({ nome: n, mat, x, y, z, ch: 0, forma: d, furos });
  A.push({ nome: 'piso', mat: 'piso', x: [-hx - b, hx + b], y: [0, yP], z: [-hz - b, hz + b], ch: 0, forma: 'laje do piso de 7080 por 100 por 5580 mm, de y 0 a y 100, madeira clara, arestas de cima arredondadas' });
  P('pisoBanheiro', 'pedra-clara', [-ix, bx - d2], [yP, yP + T.piso_banho_esp], [-iz, bz - d2], 'piso do banheiro em pedra clara, 30 mm sobre o piso de madeira');
  // base bege por fora
  P('baseFundo', 'bege', [-hx - b, hx + b], [yP, bt], [-hz - b, -hz], 'faixa de base bege de 400 mm por fora da parede de trás');
  P('baseEsq', 'bege', [-hx - b, -hx], [yP, bt], [-hz, hz], 'faixa de base bege por fora da parede da esquerda');
  P('baseDir', 'bege', [hx, hx + b], [yP, bt], [-hz, hz], 'faixa de base bege por fora da mureta da direita, aberta no vão da porta da ala',
    [{ x: [hx - 100, hx + b + 100], y: [eyv, eyt], z: [ez0, ez1] }]);
  P('baseFrenteA', 'bege', [-hx - b, ex0], [yP, bt], [hz, hz + b], 'faixa de base bege por fora da mureta da frente, à esquerda da entrada');
  P('baseFrenteB', 'bege', [ex1, hx + b], [yP, bt], [hz, hz + b], 'faixa de base bege por fora da mureta da frente, à direita da entrada');
  // parede de trás (inteira): um sólido só, com o vão da janela grande aberto por subtração
  P('fundo', 'creme', [-hx, hx], [yP, yTopo], [-hz, -hz + e], 'parede de trás inteira, de ponta a ponta, num sólido só com o vão da janela grande furado de lado a lado',
    [{ x: [jx0, jx1], y: [jy0, jy1], z: [-hz - 100, -hz + e + 100] }]);
  // moldura da janela grande (madeira), dentro do vão
  // parede da esquerda (inteira): um sólido só, com o vão da janela do banheiro
  P('esq', 'creme', [-hx, -hx + e], [yP, yTopo], [-iz, iz], 'parede da esquerda inteira, do fundo até a mureta da frente, num sólido só com o vão da janela do banheiro furado de lado a lado',
    [{ x: [-hx - 100, -hx + e + 100], y: [ky0, ky1], z: [kz0, kz1] }]);
  // muretas
  P('muretaDireitaA', 'creme', [ix, hx], [yP, yMur], [-iz, ez0], 'mureta de 500 mm no lugar da parede da direita, do fundo até o vão da ala');
  P('muretaDireitaB', 'creme', [ix, hx], [yP, yMur], [ez1, iz], 'mureta de 500 mm da direita, do vão da ala até a frente');
  P('muretaFrenteA', 'creme', [-hx, ex0], [yP, yMur], [iz, hz], 'mureta de 500 mm da frente, à esquerda da entrada');
  P('muretaFrenteB', 'creme', [ex1, hx], [yP, yMur], [iz, hz], 'mureta de 500 mm da frente, à direita da entrada');
  // entrada: batentes e folha aberta
  // divisórias do banheiro
  P('divisoriaLeste', 'creme', [bx - d2, bx + d2], [yP, dh], [-iz, bz + d2], 'meia-parede de 1500 mm do banheiro, lado leste, do fundo até a parede sul');
  P('divisoriaSulA', 'creme', [-ix, px0], [yP, dh], [bz - d2, bz + d2], 'meia-parede de 1500 mm do banheiro, lado sul, à esquerda da porta');
  P('divisoriaSulB', 'creme', [px1, bx - d2], [yP, dh], [bz - d2, bz + d2], 'meia-parede de 1500 mm do banheiro, lado sul, à direita da porta');
  // rodapé bege por dentro
  P('rodapeFundoA', 'bege', [-hx + e, bx - d2], [yP, yr], [-hz + e, -hz + e + r], 'rodapé bege de 120 mm no fundo do banheiro');
  P('rodapeFundoB', 'bege', [bx + d2, hx], [yP, yr], [-hz + e, -hz + e + r], 'rodapé bege de 120 mm no fundo do cômodo principal');
  P('rodapeEsq', 'bege', [-hx + e, -hx + e + r], [yP, yr], [bz + d2, iz], 'rodapé bege de 120 mm na parede da esquerda, no cômodo principal');
  A.filter((q) => q.nome.startsWith('divisoria')).forEach((q) => { q.mat = 'parede-translucida'; });
  return A;
}

/* Arestas arredondadas (2 ou 3 painéis, faces `liso`). Partes longas à vista: as duas arestas longas do topo, com o raio da TABELA. Batentes e molduras: as arestas que dão
 * para o vão ou para dentro do cômodo, escolhidas pela normal da aresta (bissetriz das duas faces), com raio menor. As pontas e o que encosta em outra parte ficam vivos. */
const ARREDONDA = /^(piso$|fundo$|esq$|muretaDireitaA|muretaDireitaB|muretaFrenteA|muretaFrenteB|divisoria)/;
const ARESTAS = {
  batenteEntradaEsq: { r: 30, n: [[1, 0, 1], [1, 0, -1]] },
  batenteEntradaDir: { r: 30, n: [[-1, 0, 1], [-1, 0, -1]] },
  vergaEntrada: { r: 30, n: [[0, -1, 1], [0, -1, -1]] },
  batenteBanhoEsq: { r: 30, n: [[1, 0, 1], [1, 0, -1]] },
  batenteBanhoDir: { r: 30, n: [[-1, 0, 1], [-1, 0, -1]] },
  vergaBanho: { r: 30, n: [[0, -1, 1], [0, -1, -1]] },
  molduraBaixo: { r: 25, n: [[0, 1, 1], [0, 1, -1]] },
  molduraCima: { r: 25, n: [[0, -1, 1], [0, -1, -1]] },
  molduraEsq: { r: 25, n: [[1, 0, 1], [1, 0, -1]] },
  molduraDir: { r: 25, n: [[-1, 0, 1], [-1, 0, -1]] },
  molduraCruz: { r: 25, n: [[1, 0, 1], [1, 0, -1], [-1, 0, 1], [-1, 0, -1]] },
};

/* A aresta entre duas faces de uma caixa: a normal da primeira face não nula de `dir` e o extremo da segunda (a aresta fica no plano máximo ou mínimo daquele eixo). */
function ondeDaAresta(dir) {
  const eixos = ['x', 'y', 'z']; const k = dir.map((v, i) => (v !== 0 ? i : -1)).filter((i) => i >= 0);
  const [a, b] = k; const normal = [0, 0, 0]; normal[a] = dir[a];
  return { alvo: 'aresta', normal: { dir: normal, ate: 5 }, extremo: { eixo: eixos[b], lado: dir[b] > 0 ? 'max' : 'min' } };
}

function arestasDe(p, T) {
  if (ARESTAS[p.nome]) return { r: ARESTAS[p.nome].r, n: ARESTAS[p.nome].n };
  if (!ARREDONDA.test(p.nome)) return null;
  const longoX = (p.x[1] - p.x[0]) >= (p.z[1] - p.z[0]);
  return { r: p.nome.startsWith('divisoria') ? Math.min(T.raio, T.divisoria * 0.3) : T.raio, n: longoX ? [[0, 1, 1], [0, 1, -1]] : [[1, 1, 0], [-1, 1, 0]] };
}

/* Face de dentro de cada parede (normal para dentro do cômodo): vai para o material `parede-interna`, que o jogo troca por nível. As meias-paredes do banheiro são interna dos dois lados, inteiras. */
const INTERNA = { fundo: [0, 0, 1], esq: [1, 0, 0], muretaDireitaA: [-1, 0, 0], muretaDireitaB: [-1, 0, 0], muretaFrenteA: [0, 0, -1], muretaFrenteB: [0, 0, -1] };

/* Aresta do topo de uma parede com furos: a face perpendicular dá a normal e o extremo y máximo escolhe a aresta de cima (o parapeito do vão não é extremo em y). */
const ondeDoTopo = (dir) => ({ alvo: 'aresta', normal: { dir, ate: 5 }, extremo: { eixo: 'y', lado: 'max' } });

export function gerarPassos(T) {
  const passos = [];
  partesDaCasa(T).forEach((p, i) => {
    const id = i + 1;
    const [x0, x1] = p.x; const [y0, y1] = p.y; const [z0, z1] = p.z;
    const dim = { origemId: id, larg: m(x1 - x0), alt: m(y1 - y0), prof: m(z1 - z0), em: [m((x0 + x1) / 2), m(y0), m((z0 + z1) / 2)] };
    passos.push(['cubo', dim]);
    let base = { op: 'cubo', id };
    const origens = [];
    const liso = [];
    if (p.furos) {
      p.furos.forEach((f, k) => passos.push(['cubo', { origemId: 10000 + id * 10 + k, larg: m(f.x[1] - f.x[0]), alt: m(f.y[1] - f.y[0]), prof: m(f.z[1] - f.z[0]), em: [m((f.x[0] + f.x[1]) / 2), m(f.y[0]), m((f.z[0] + f.z[1]) / 2)] }]));
      passos.push(['subtrair', { origemId: id * 100 + 90, solidos: [{ origem: { op: 'cubo', id } }, ...p.furos.map((f, k) => ({ origem: { op: 'cubo', id: 10000 + id * 10 + k } }))] }]);
      base = { op: 'subtrair', id: id * 100 + 90 };
      passos.push(['arredondarCostura', { origemId: id * 100 + 91, de: base, raio: m(T.raio_vao), paineis: 2, arestas: 'convexas' }]);
      origens.push(base, { op: 'arredondarCostura', id: id * 100 + 91 }); liso.push(1);
    } else origens.push(base);
    const ar = arestasDe(p, T);
    if (ar) {
      const dirs = p.furos ? ((x1 - x0) >= (z1 - z0) ? [[0, 0, 1], [0, 0, -1]] : [[1, 0, 0], [-1, 0, 0]]) : ar.n;
      dirs.forEach((dir, k) => {
        const oid = id * 100 + k + 1;
        passos.push(['arredondarAresta', { origemId: oid, sel: { origem: base, onde: p.furos ? ondeDoTopo(dir) : ondeDaAresta(dir) }, raio: m(ar.r), paineis: T.paineis }]);
        origens.push({ op: 'arredondarAresta', id: oid }); liso.push(1);
      });
    }
    origens.forEach((origem, k) => {
      passos.push(['parte', { nome: p.nome, sel: { origem } }]);
      passos.push(['material', { sel: { origem }, usa: p.mat }]);
      if (liso[k - 1] && k > 0) passos.push(['liso', { sel: { origem } }]);
    });
    if (INTERNA[p.nome]) passos.push(['material', { sel: { origem: base, onde: { normal: { dir: INTERNA[p.nome], ate: 5 } } }, usa: 'parede-interna' }]);
  });
  return passos;
}

export const MATERIAIS = {
  'madeira-clara': { tipo: 'liso', cor: '#C49A72' },
  madeira: { tipo: 'liso', cor: '#966A4A' },
  'madeira-escura': { tipo: 'liso', cor: '#634632' },
  creme: { tipo: 'liso', cor: '#E9E0CE' },
  'parede-interna': { tipo: 'liso', cor: '#E9E0CE' },
  'parede-translucida': { tipo: 'liso', cor: '#E9E0CE', mistura: 'transparente', opacidade: 0.3, metalicidade: 0 },
  piso: { tipo: 'liso', cor: '#C49A72' },
  bege: { tipo: 'liso', cor: '#D3C2A3' },
  'pedra-clara': { tipo: 'liso', cor: '#CFCAC1' },
};

const D0 = derivar(TABELA);
const PARTES0 = partesDaCasa(TABELA);
const y0 = D0.yP;
const ancora = (x, z, y = y0) => [m(x), m(y), m(z)];

/* Contatos: o que assenta no piso e as emendas das paredes, escritos com a planta aberta. Nomes vêm de PARTES0. */
const emenda = (a, b, motivo) => ({ par: [a, b], motivo });
const noPiso = PARTES0.map((p) => p.nome).filter((n) => !['piso', 'folhaEntrada', 'folhaBanho', 'pisoBanheiro'].includes(n) && !n.startsWith('moldura') && !n.startsWith('verga') && !n.startsWith('esqVerga') && !n.startsWith('fundoVerga'));
const CONTATOS = [
  ...noPiso.map((n) => emenda('piso', n, 'assenta na face de cima do piso, em y 100')),
  emenda('piso', 'folhaEntrada', 'a folha da entrada assenta no piso'),
  emenda('pisoBanheiro', 'folhaBanho', 'a folha da porta do banheiro assenta no piso de pedra'),
  emenda('fundoA', 'fundoPeitoral', 'emenda lateral do vão da janela grande'),
  emenda('fundoPeitoral', 'fundoB', 'emenda lateral do vão da janela grande'),
  emenda('fundoA', 'fundoVerga', 'a verga encosta no trecho cheio da esquerda'),
  emenda('fundoVerga', 'fundoB', 'a verga encosta no trecho cheio da direita'),
  emenda('fundoPeitoral', 'molduraBaixo', 'a moldura de baixo apoia no peitoral'),
  emenda('fundoVerga', 'molduraCima', 'a moldura de cima encosta na verga'),
  emenda('molduraBaixo', 'molduraEsq', 'a moldura esquerda apoia na de baixo'),
  emenda('molduraBaixo', 'molduraDir', 'a moldura direita apoia na de baixo'),
  emenda('molduraBaixo', 'molduraCruz', 'a travessa apoia na moldura de baixo'),
  emenda('molduraCima', 'molduraCruz', 'a travessa encosta na moldura de cima'),
  emenda('fundoA', 'esqA', 'a parede da esquerda sai da face interna da parede de trás'),
  emenda('esqA', 'esqPeitoral', 'emenda do vão da janela do banheiro'),
  emenda('esqPeitoral', 'esqB', 'emenda do vão da janela do banheiro'),
  emenda('esqA', 'esqVerga', 'a verga encosta no trecho cheio'),
  emenda('esqVerga', 'esqB', 'a verga encosta no trecho cheio'),
  emenda('fundoB', 'muretaDireitaA', 'a mureta da direita sai da face interna da parede de trás'),
  emenda('muretaDireitaA', 'baseDir', 'a base bege encosta por fora da mureta da direita'),
  emenda('muretaDireitaB', 'baseDir', 'a base bege encosta por fora da mureta da direita'),
  emenda('esqB', 'muretaFrenteA', 'a mureta da frente encosta no fim da parede da esquerda'),
  emenda('muretaDireitaB', 'muretaFrenteB', 'a mureta da frente encosta no fim da mureta da direita'),
  emenda('muretaFrenteA', 'batenteEntradaEsq', 'o batente da entrada encosta na ponta da mureta'),
  emenda('muretaFrenteB', 'batenteEntradaDir', 'o batente da entrada encosta na ponta da mureta'),
  emenda('batenteEntradaEsq', 'vergaEntrada', 'a travessa apoia no batente'),
  emenda('batenteEntradaDir', 'vergaEntrada', 'a travessa apoia no batente'),
  emenda('batenteEntradaEsq', 'folhaEntrada', 'a folha encosta na face interna do batente (articulação)'),
  emenda('fundoA', 'divisoriaLeste', 'a meia-parede do banheiro sai da face interna da parede de trás'),
  emenda('divisoriaLeste', 'divisoriaSulB', 'a meia-parede sul encosta na leste'),
  emenda('divisoriaSulA', 'batenteBanhoEsq', 'o batente do banheiro encosta na meia-parede'),
  emenda('divisoriaSulB', 'batenteBanhoDir', 'o batente do banheiro encosta na meia-parede'),
  emenda('batenteBanhoEsq', 'vergaBanho', 'a travessa apoia no batente'),
  emenda('batenteBanhoDir', 'vergaBanho', 'a travessa apoia no batente'),
  emenda('batenteBanhoEsq', 'folhaBanho', 'a folha encosta no batente (articulação)'),
  emenda('pisoBanheiro', 'divisoriaLeste', 'o piso de pedra termina na meia-parede leste'),
  emenda('pisoBanheiro', 'divisoriaSulA', 'o piso de pedra termina na meia-parede sul'),
  emenda('pisoBanheiro', 'divisoriaSulB', 'o piso de pedra termina na meia-parede sul'),
  emenda('pisoBanheiro', 'esqA', 'o piso de pedra termina na parede da esquerda'),
  emenda('pisoBanheiro', 'fundoA', 'o piso de pedra termina na parede de trás'),
  emenda('fundoA', 'baseFundo', 'a base bege encosta por fora da parede de trás'),
  emenda('esqA', 'baseEsq', 'a base bege encosta por fora da parede da esquerda'),
  emenda('muretaFrenteA', 'baseFrenteA', 'a base bege encosta por fora da mureta da frente'),
  emenda('muretaFrenteB', 'baseFrenteB', 'a base bege encosta por fora da mureta da frente'),
  emenda('fundoA', 'rodapeFundoA', 'o rodapé encosta na face interna da parede de trás'),
  emenda('fundoB', 'rodapeFundoB', 'o rodapé encosta na face interna da parede de trás'),
  emenda('esqB', 'rodapeEsq', 'o rodapé encosta na face interna da parede da esquerda'),
];

/* As paredes de trás e da esquerda agora são um sólido só cada: os contatos escritos por trecho passam para o nome novo e os repetidos ou entre a mesma parte saem. */
const RENOMEIA = { fundoA: 'fundo', fundoB: 'fundo', fundoPeitoral: 'fundo', fundoVerga: 'fundo', esqA: 'esq', esqB: 'esq', esqPeitoral: 'esq', esqVerga: 'esq' };
const NOMES = new Set(PARTES0.map((p) => p.nome));
const vistos = new Set();
const CONTATOS_VALIDOS = CONTATOS.map((c) => ({ par: c.par.map((n) => RENOMEIA[n] || n), motivo: c.motivo }))
  .filter((c) => c.par[0] !== c.par[1] && c.par.every((n) => NOMES.has(n)))
  .filter((c) => { const k = [...c.par].sort().join('|'); if (vistos.has(k)) return false; vistos.add(k); return true; });

const receita = {
  meta: { nome: 'jogo-casa-jogador', desc: 'casa do jogador em diorama: cômodo principal e banheiro, paredes de trás e esquerda inteiras, muretas na frente e na direita, entrada com folha, sem telhado' },
  PARAMS: TABELA,
  MATERIAIS,
  TOPO: {
    origem: 'chão sob o centro da planta; y para cima',
    frenteDaPeca: '+z',
    /* O quarto número é o giro em y, em graus, que a peça encaixada recebe (o exportador grava no nó e em extras.rotY); a frente de cada peça é +z. */
    'ancora-geladeira': [...ancora(TABELA.geladeira_x, TABELA.geladeira_z), 0],
    'ancora-fogao': [...ancora(TABELA.fogao_x, TABELA.fogao_z), 0],
    'ancora-mesa': [...ancora(TABELA.mesa_x, TABELA.mesa_z), TABELA.mesa_rot], /* girada 90 graus, no piso livre entre a divisória do banheiro e a TV */
    'ancora-cama': [...ancora(TABELA.cama_x, TABELA.cama_z), TABELA.cama_rot], /* girada 90 graus: cabeceira em -x, encostada na parede da esquerda, pé para +x */
    /* O sofá fica solto no meio da sala, de frente para a TV (-x, giro de 270 graus), fora da faixa do vão da ala e da porta de entrada. */
    'ancora-sofa': [...ancora(TABELA.sofa_x, TABELA.sofa_z), TABELA.sofa_rot],
    /* centro do vão da porta da ala de expansão, no plano do meio da parede da direita (x 3375); a ala é modelada alinhada ao mundo e sai para +x, então o giro é 0 */
    'ancora-expansao': [...ancora(D0.hx - D0.e / 2, TABELA.exp_cz), 0],
    /* móveis novos: a TV na sala, de frente para o sofá (a frente dela, +z, vira para +x com 90 graus; o sofá olha para -x); a cozinha na parede de trás entre o fogão e a geladeira; o banheiro, com tudo dentro, no centro do piso do banheiro (y 130) */
    'ancora-tv': [...ancora(TABELA.tv_x, TABELA.tv_z), TABELA.tv_rot],
    'ancora-cozinha': [...ancora(TABELA.cozinha_x, TABELA.cozinha_z), TABELA.cozinha_rot], /* na mureta da direita, de frente para -x */
    /* o micro-ondas (uma peça só nos três níveis) assenta no tampo da bancada da cozinha (1020 mm acima do piso), à direita da pia, encostado no fundo à frente do espelho de pedra (micro_x = cozinha_x + 400, micro_z = cozinha_z - 120); frente +z */
    'ancora-micro-ondas': [...ancora(TABELA.micro_x, TABELA.micro_z, y0 + TABELA.micro_alt), 0],
    'ancora-banheiro': [...ancora((-D0.ix + (TABELA.banho_x - TABELA.divisoria / 2)) / 2, (-D0.iz + (TABELA.banho_z - TABELA.divisoria / 2)) / 2, y0 + TABELA.piso_banho_esp), 0],
    'ancora-porta': [...ancora(TABELA.entrada_cx, D0.hz), 0],
    /* Vãos para as peças de janela e porta do jogo: centro da base do vão, no plano do meio da parede. A frente da peça é o lado de fora (+z da peça): giro em y de 180 graus
     * na parede de trás, de 270 na da esquerda, e 0 nas portas, que abrem para o lado de -z. */
    'ancora-janela-1': [...ancora(TABELA.janela_cx, -D0.hz + D0.e / 2, D0.yP + TABELA.janela_peitoral), 180],
    'ancora-janela-2': [...ancora(-D0.hx + D0.e / 2, TABELA.janB_cz, D0.yP + TABELA.janB_peitoral), 270],
    'ancora-porta-entrada': [...ancora(TABELA.entrada_cx, D0.hz - D0.e / 2), 0],
    /* o vão da divisória do banheiro fica sem folha: a âncora marca o centro do vão, e o gerar-cena guarda a faixa de passagem dele */
    'ancora-porta-banheiro': [...ancora(TABELA.banho_porta_cx, TABELA.banho_z), 0],
    'ancora-telhado': [...ancora(0, 0, D0.yTopo), 0],
  },
  PLANO: {
    objeto: 'casa de 7000 por 5500 mm, pé-direito de 2600 mm, cômodo principal mais banheiro, paredes de trás e esquerda inteiras, muretas de 500 mm na frente e na direita, entrada de 1000 por 2100 mm com folha',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'pé-direito', milimetros: 2600 },
    partes: PARTES0.map((p) => ({ nome: p.nome, forma: p.forma, tecnica: arestasDe(p, TABELA) ? 'arredondarAresta' : 'cubo' })),
    criteriosDeReprovacao: ['planta diferente de 7000 por 5500 mm', 'parede da frente ou da direita mais alta que a mureta', 'cor fora da paleta v2', 'parte aberta ou que atravessa outra', 'móvel modelado dentro da casa'],
  },
  contatos: CONTATOS_VALIDOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
