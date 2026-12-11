/* Móveis novos do jogo em três níveis (rascunho fora dos gates): TV, cozinha (pia com armário e gavetas), banheiro em grupo e sofá. Em mm; origem no chão, no centro da pegada; frente +z; y para cima.
 * As medidas escritas nas funções abaixo são as do projeto; ESCALA_MOVEIS (1,2) as leva ao tamanho final dentro de receitaMovel, e a TABELA da receita guarda o fator em `escala`.
 * Pegada final, igual nos três níveis de cada peça: TV 1440 por 528, cozinha 1440 por 720, banheiro 1980 por 2280 (o interior do banheiro da casa, entre as paredes), sofá 2400 por 1080 (o n1 é de dois lugares, 1920 por 1020). */
import { caixa, cilindro, paraReceita } from './vizinha-base.js';

const c = caixa; const cil = cilindro;
export const ESCALA_MOVEIS = 1.2;
const arred = (v) => Math.round(v * 100) / 100;
/* leva todas as medidas de uma lista de itens (x, y, z, furos, raio de aresta, centro e raio do cilindro) ao tamanho final */
export function escalarItens(itens, k) {
  const e = (v) => arred(v * k); const ar = (a) => a.map(e);
  return itens.map((it) => {
    if (it.tipo === 'caixa') return { ...it, x: ar(it.x), y: ar(it.y), z: ar(it.z), ...(it.furos ? { furos: it.furos.map((f) => ({ x: ar(f.x), y: ar(f.y), z: ar(f.z) })) } : {}), ...(it.r ? { r: e(it.r) } : {}) };
    if (it.tipo === 'cilindro') return { ...it, cx: e(it.cx), cz: e(it.cz), r: e(it.r), y0: e(it.y0), y1: e(it.y1) };
    return it;
  });
}
export const MATERIAIS_MOVEIS = Object.fromEntries(Object.entries({
  'branco-quente': '#F5F2EB', creme: '#E9E0CE', bege: '#D3C2A3', 'madeira-clara': '#C49A72', madeira: '#966A4A', 'madeira-escura': '#634632', 'pedra-clara': '#CFCAC1', pedra: '#9A948A', carvao: '#2C2B2D',
  terra: '#76583F', telha: '#B05E48', 'telha-escura': '#86453A', amarelo: '#DDB04E', laranja: '#CE8250', 'eletro-novo': '#EEF1F3', 'eletro-novo-sombra': '#BEC7CF', 'eletro-velho': '#DDD2B4', 'eletro-velho-sombra': '#AE9F80', azul: '#3D6FC4', 'azul-escuro': '#2E4C80', 'agua-clara': '#A7CFD8', agua: '#5A9DB8', lilas: '#9387B5',
}).map(([k, v]) => [k, { tipo: 'liso', cor: v }]));

/* ---- TV: rack de 1200 por 440 mm nos três níveis ---- */
export function tvItens(n) {
  const o = [];
  if (n === 1) {
    /* TV de tubo pequena num rack simples de madeira escura, com prateleira embaixo e um aparelho velho nela */
    o.push(c('rack', 'madeira-escura', [-600, 600], [380, 420], [-220, 220], { forma: 'tampo do rack' }));
    for (const x of [-600, 560]) for (const z of [-220, 180]) o.push(c('rack', 'madeira-escura', [x, x + 40], [0, 380], [z, z + 40], { forma: 'pé do rack' }));
    o.push(c('rack', 'madeira-escura', [-560, 560], [130, 160], [-180, 180], { forma: 'prateleira de baixo' }));
    o.push(c('aparelho', 'carvao', [-340, 20], [160, 230], [-140, 140], { forma: 'aparelho de vídeo velho na prateleira' }));
    o.push(c('tv', 'eletro-velho-sombra', [-300, 300], [420, 830], [-210, 190], { forma: 'caixa da TV de tubo' }));
    o.push(c('tv', 'eletro-velho', [-300, 300], [420, 830], [190, 220], { forma: 'moldura da frente da TV' }));
    o.push(c('tela', 'carvao', [-240, 240], [480, 770], [220, 226], { forma: 'tela de tubo, apagada' }));
    o.push(c('antena', 'carvao', [-120, -100], [830, 1050], [-60, -40], { forma: 'haste da antena' }));
    o.push(c('antena', 'carvao', [100, 120], [830, 1050], [-60, -40], { forma: 'haste da antena' }));
  } else if (n === 2) {
    /* tela fina num rack baixo de madeira, com duas portas e base preta */
    o.push(c('rack', 'carvao', [-560, 560], [0, 60], [-180, 180], { forma: 'base recuada do rack' }));
    o.push(c('rack', 'madeira', [-600, 600], [60, 360], [-220, 220], { forma: 'corpo do rack' }));
    o.push(c('rack', 'madeira-clara', [-590, -10], [90, 330], [220, 226], { forma: 'porta do rack' }));
    o.push(c('rack', 'madeira-clara', [10, 590], [90, 330], [220, 226], { forma: 'porta do rack' }));
    o.push(c('apoio', 'carvao', [-150, 150], [360, 380], [-100, 100], { forma: 'base da tela' }));
    o.push(c('apoio', 'carvao', [-30, 30], [380, 480], [-20, 20], { forma: 'pescoço da tela' }));
    o.push(c('tv', 'pedra', [-500, 500], [480, 1010], [-15, 15], { forma: 'moldura fina da tela' }));
    o.push(c('tela', 'carvao', [-480, 480], [500, 990], [15, 19], { forma: 'vidro da tela, apagado' }));
  } else {
    /* tela grande em painel de madeira clara sobre um console baixo branco */
    o.push(c('console', 'carvao', [-560, 560], [0, 100], [-180, 180], { forma: 'base recuada do console' }));
    o.push(c('console', 'branco-quente', [-600, 600], [100, 500], [-220, 220], { forma: 'console baixo' }));
    o.push(c('console', 'madeira-clara', [-590, -10], [130, 470], [220, 226], { forma: 'frente do console' }));
    o.push(c('console', 'madeira-clara', [10, 590], [130, 470], [220, 226], { forma: 'frente do console' }));
    o.push(c('painel', 'madeira-escura', [-600, 600], [500, 1800], [-220, -160], { forma: 'painel de parede atrás da tela' }));
    o.push(c('tv', 'pedra', [-540, 540], [760, 1520], [-160, -130], { forma: 'moldura da tela grande de 1080 mm' }));
    o.push(c('tela', 'carvao', [-520, 520], [780, 1500], [-130, -125], { forma: 'vidro da tela, apagado' }));
    o.push(c('barra', 'carvao', [-400, 400], [640, 700], [-160, -120], { forma: 'barra de som' }));
  }
  return o;
}

/* ---- cozinha: pia com armário e gavetas, 1200 por 600 mm, 850 mm de bancada ---- */
export function cozinhaItens(n) {
  const o = [];
  const torneira = (x, cor) => { o.push(cil('torneira', cor, x, -230, 16, 850, 1000, 6)); o.push(c('torneira', cor, [x - 12, x + 12], [980, 1004], [-230, -110], { forma: 'bico da torneira' })); };
  if (n === 1) {
    /* pia de inox simples num armário de aço gasto com duas portas e puxadores de tubo */
    o.push(c('rodape', 'carvao', [-560, 560], [0, 80], [-260, 260], { forma: 'rodapé recuado' }));
    o.push(c('armario', 'pedra', [-600, 600], [80, 820], [-300, 300], { forma: 'armário de aço gasto' }));
    o.push(c('porta', 'eletro-velho-sombra', [-590, -10], [110, 790], [300, 304], { forma: 'porta do armário' }));
    o.push(c('porta', 'eletro-velho-sombra', [10, 590], [110, 790], [300, 304], { forma: 'porta do armário' }));
    o.push(c('puxador', 'carvao', [-60, -40], [560, 700], [304, 316], { forma: 'puxador' }));
    o.push(c('puxador', 'carvao', [40, 60], [560, 700], [304, 316], { forma: 'puxador' }));
    o.push(c('tampo', 'pedra-clara', [-600, 600], [820, 850], [-300, 300], { furos: [{ x: [-460, 40], y: [800, 900], z: [-200, 180] }], forma: 'tampo de inox com a cuba aberta' }));
    o.push(c('cuba', 'pedra', [-450, 30], [820, 826], [-190, 170], { forma: 'fundo da cuba' }));
    o.push(c('respingo', 'pedra-clara', [-600, 600], [850, 960], [-300, -280], { forma: 'respingo de inox na parede' }));
    torneira(-210, 'pedra-clara');
  } else if (n === 2) {
    /* armário de madeira com porta na esquerda e três gavetas na direita, tampo de laminado claro */
    o.push(c('rodape', 'carvao', [-560, 560], [0, 80], [-260, 260], { forma: 'rodapé recuado' }));
    o.push(c('armario', 'madeira', [-600, 600], [80, 820], [-300, 300], { forma: 'armário de madeira' }));
    o.push(c('porta', 'madeira-clara', [-590, -20], [110, 790], [300, 304], { forma: 'porta do armário' }));
    for (let k = 0; k < 3; k++) { const y0 = 110 + 230 * k; o.push(c('gaveta', 'madeira-clara', [20, 590], [y0, y0 + 215], [300, 304], { forma: 'frente de gaveta' })); o.push(c('puxador', 'madeira-escura', [250, 360], [y0 + 150, y0 + 170], [304, 316], { forma: 'puxador da gaveta' })); }
    o.push(c('puxador', 'madeira-escura', [-80, -60], [560, 700], [304, 316], { forma: 'puxador da porta' }));
    o.push(c('tampo', 'pedra-clara', [-600, 600], [820, 850], [-300, 300], { furos: [{ x: [-480, -60], y: [800, 900], z: [-200, 180] }], forma: 'tampo claro com a cuba aberta' }));
    o.push(c('cuba', 'pedra', [-470, -70], [820, 826], [-190, 170], { forma: 'fundo da cuba' }));
    o.push(c('respingo', 'pedra-clara', [-600, 600], [850, 900], [-300, -285], { forma: 'rodabancada' }));
    torneira(-270, 'eletro-novo-sombra');
  } else {
    /* bancada de pedra com armários planejados brancos: duas portas e uma torre de três gavetas, puxadores embutidos escuros */
    o.push(c('rodape', 'carvao', [-570, 570], [0, 90], [-270, 270], { forma: 'rodapé recuado' }));
    o.push(c('armario', 'branco-quente', [-600, 600], [90, 810], [-300, 300], { forma: 'armário planejado branco' }));
    o.push(c('porta', 'branco-quente', [-595, -5], [100, 800], [300, 306], { forma: 'porta alinhada' }));
    o.push(c('fresta', 'carvao', [-5, 5], [100, 800], [300, 304], { forma: 'fresta entre portas' }));
    for (let k = 0; k < 3; k++) { const y0 = 100 + 235 * k; o.push(c('gaveta', 'madeira-clara', [5, 595], [y0, y0 + 225], [300, 306], { forma: 'frente de gaveta em madeira' })); o.push(c('puxador', 'carvao', [200, 400], [y0 + 190, y0 + 202], [306, 316], { forma: 'puxador embutido' })); }
    o.push(c('puxador', 'carvao', [-100, -88], [550, 750], [306, 316], { forma: 'puxador embutido' }));
    o.push(c('tampo', 'pedra-clara', [-600, 600], [810, 850], [-300, 300], { furos: [{ x: [-470, -30], y: [790, 900], z: [-210, 170] }], forma: 'bancada de pedra de 40 mm com a cuba aberta' }));
    o.push(c('cuba', 'eletro-novo-sombra', [-460, -40], [810, 816], [-200, 160], { forma: 'fundo da cuba' }));
    o.push(c('respingo', 'pedra-clara', [-600, 600], [850, 1100], [-300, -280], { forma: 'espelho de pedra na parede' }));
    torneira(-250, 'eletro-novo');
  }
  return o;
}

/* ---- banheiro em grupo: vaso, pia, toalheiro, papel, lixeira e (n2 e n3) o box. Pegada 1650 por 1900, frente +z (lado da porta), fundo -z ---- */
export function banheiroItens(n) {
  const o = [];
  const loucaFosca = n === 1 ? 'eletro-velho' : 'eletro-novo';
  o.push(c('placa', 'pedra-clara', [-825, 825], [0, 3], [-950, 950], { forma: 'placa de 3 mm sobre o piso de pedra, fixa a pegada' }));
  /* vaso com caixa acoplada no fundo, perto da parede da esquerda */
  o.push(c('vaso', loucaFosca, [-440, -160], [0, 240], [-720, -480], { forma: 'pedestal do vaso' }));
  o.push(c('vaso', loucaFosca, [-490, -110], [240, 410], [-780, -250], { forma: 'bacia do vaso' }));
  o.push(c('assento', n === 3 ? 'branco-quente' : 'eletro-velho-sombra', [-470, -130], [410, 440], [-740, -290], { forma: 'assento' }));
  o.push(c('caixa', loucaFosca, [-480, -120], [410, 850], [-945, -745], { forma: 'caixa acoplada' }));
  o.push(c('botao', 'pedra', [-320, -280], [850, 868], [-870, -830], { forma: 'botão da descarga' }));
  /* papel: suporte e rolo na parede de trás, ao lado do vaso */
  o.push(c('papel', 'pedra', [-60, 60], [640, 660], [-945, -905], { forma: 'suporte do papel' }));
  o.push(cil('papel', 'branco-quente', 0, -890, 50, 600, 700, 8));
  /* pia na parede da esquerda, embaixo da janela */
  if (n === 3) {
    o.push(c('gabinete', 'madeira-clara', [-815, -415], [0, 780], [-100, 400], { forma: 'gabinete da pia' }));
    o.push(c('tampo', 'pedra-clara', [-825, -405], [780, 820], [-110, 410], { forma: 'tampo de pedra' }));
    o.push(c('cuba', 'eletro-novo', [-790, -490], [815, 825], [0, 300], { forma: 'cuba de louça sobre a pedra' }));
  } else {
    o.push(c('coluna', loucaFosca, [-740, -600], [0, 760], [100, 200], { forma: 'coluna da pia' }));
    o.push(c('pia', loucaFosca, [-815, -435], [760, 840], [-100, 400], { forma: 'bacia da pia' }));
    o.push(c('cuba', n === 1 ? 'eletro-velho-sombra' : 'eletro-novo-sombra', [-790, -470], [835, 843], [-30, 330], { forma: 'fundo da cuba' }));
  }
  o.push(cil('torneira', 'pedra', -790, 150, 14, n === 3 ? 825 : 840, n === 3 ? 920 : 935, 6));
  /* toalheiro na parede de trás, à esquerda do vaso, com toalha */
  o.push(c('toalheiro', 'pedra', [-800, -500], [1100, 1120], [-945, -915], { forma: 'barra do toalheiro' }));
  o.push(c('toalha', n === 1 ? 'azul-escuro' : n === 2 ? 'azul' : 'branco-quente', [-770, -530], [800, 1100], [-940, -928], { forma: 'toalha pendurada' }));
  /* lixeira no canto da frente, à esquerda */
  o.push(cil('lixeira', n === 1 ? 'pedra' : n === 2 ? 'pedra-clara' : 'carvao', -660, 720, 120, 0, 300, 8));
  if (n >= 2) {
    /* box no canto do fundo à direita: receptáculo, chuveiro e cortina (n2) ou vidro com ferragem (n3) */
    o.push(c('box', 'pedra-clara', [100, 825], [0, 40], [-950, -250], { forma: 'receptáculo do box' }));
    o.push(cil('chuveiro', 'pedra', 450, -915, 14, 1000, 2000, 6));
    o.push(c('chuveiro', 'pedra', [410, 490], [1980, 2000], [-915, -780], { forma: 'braço do chuveiro' }));
    o.push(cil('chuveiro', 'eletro-novo', 450, -790, 70, 1960, 1980, 8));
    if (n === 2) {
      o.push(c('varao', 'pedra', [100, 825], [1880, 1900], [-262, -238], { forma: 'varão da cortina' }));
      o.push(c('cortina', 'agua-clara', [110, 560], [400, 1880], [-258, -244], { forma: 'cortina do box, fechada' }));
      o.push(c('cortina', 'agua-clara', [570, 815], [400, 1880], [-258, -244], { forma: 'cortina do box, aberta para a direita' }));
    } else {
      o.push(c('vidro', 'agua-clara', [100, 480], [40, 1950], [-262, -250], { forma: 'vidro fixo do box' }));
      o.push(c('vidro', 'agua-clara', [500, 825], [40, 1950], [-262, -250], { forma: 'vidro da porta do box' }));
      o.push(c('vidro', 'agua-clara', [88, 100], [40, 1950], [-950, -250], { forma: 'vidro lateral do box' }));
      o.push(c('ferragem', 'pedra', [88, 825], [1950, 1970], [-262, -250], { forma: 'trilho superior' }));
      o.push(c('ferragem', 'pedra', [480, 500], [40, 1950], [-262, -250], { forma: 'montante entre o fixo e a porta' }));
      o.push(c('puxador', 'pedra', [510, 530], [900, 1100], [-282, -262], { forma: 'puxador da porta do box' }));
    }
  }
  return o;
}

/* ---- sofá: pegada 2000 por 900 mm (x por z), frente +z, 900 mm de altura no encosto. n1 velho com assento afundado e manta; n2 de 3 lugares; n3 com chaise à direita dentro da mesma caixa ---- */
export function sofaItens(n) {
  const o = [];
  const topo = (r = 25) => ({ arr: [[0, 1, 1], [0, 1, -1]], r });
  if (n === 1) {
    /* sofá velho de dois lugares (1600 por 850, exceção à pegada dos outros níveis): braços e encosto boleados, assento direito afundado, remendos de outra cor no canto do assento esquerdo e no braço direito e um rasgo irregular com espuma clara no encosto; sem manta */
    for (const x of [-760, 720]) for (const z of [-385, 345]) o.push(c('pé', 'madeira-escura', [x, x + 40], [0, 70], [z, z + 40], { forma: 'pé de madeira' }));
    o.push(c('base', 'terra', [-800, 800], [70, 300], [-425, 425], { forma: 'caixa do sofá', arr: [[0, -1, 1], [1, -1, 0], [-1, -1, 0]], r: 40 }));
    o.push(c('encosto', 'terra', [-680, 680], [300, 800], [-425, -215], { forma: 'encosto boleado, mais alto que o assento', arr: [[0, 1, 1], [0, 1, -1]], r: 95 }));
    o.push(c('braço', 'terra', [-800, -680], [300, 620], [-425, 425], { forma: 'braço da esquerda, boleado', arr: [[1, 1, 0], [-1, 1, 0]], r: 58 }));
    o.push(c('braço', 'terra', [680, 800], [300, 580], [-425, 425], { forma: 'braço da direita, boleado, mais gasto e baixo', arr: [[1, 1, 0], [-1, 1, 0]], r: 58 }));
    o.push(c('assento', 'madeira', [-680, -10], [300, 410], [-215, 425], { forma: 'almofada do assento esquerdo', ...topo(45) }));
    o.push(c('assento', 'madeira', [10, 680], [300, 345], [-215, 425], { forma: 'assento da direita, afundado', ...topo(30) }));
    o.push(c('almofada', 'telha-escura', [-640, -380], [410, 670], [-205, -105], { forma: 'almofada de encosto caída para o lado' }));
    /* remendos pequenos (12 a 18 cm finais) onde o uso gasta: canto do assento junto ao braço e lateral do braço direito perto da quina de cima; rasgo irregular no encosto com a espuma aparecendo */
    o.push(c('remendo', 'bege', [-630, -510], [410, 414], [255, 375], { forma: 'remendo de pano claro no canto do assento esquerdo, junto ao braço' }));
    o.push(c('remendo', 'telha', [-618, -522], [414, 417], [267, 363], { forma: 'pano do remendo, de outra cor' }));
    o.push(c('remendo', 'bege', [800, 804], [412, 522], [300, 420], { forma: 'remendo de pano claro na lateral do braço direito, perto da quina de cima' }));
    o.push(c('remendo', 'telha', [804, 807], [424, 510], [312, 408], { forma: 'pano do remendo do braço, de outra cor' }));
    o.push(c('espuma', 'bege', [215, 335], [600, 645], [-215, -211], { forma: 'espuma clara aparecendo pelo rasgo do encosto' }));
    o.push(c('espuma', 'bege', [245, 310], [565, 690], [-215, -211], { forma: 'espuma clara aparecendo pelo rasgo do encosto' }));
    o.push(c('rasgo', 'madeira-escura', [225, 300], [632, 640], [-211, -209], { forma: 'rasgo irregular escuro no pano do encosto' }));
    o.push(c('rasgo', 'madeira-escura', [270, 296], [590, 632], [-211, -209], { forma: 'rasgo irregular escuro no pano do encosto' }));
  } else if (n === 2) {
    /* sofá de tecido simples de 3 lugares: encosto e braços retos, três almofadas de assento e duas de apoio */
    for (const x of [-940, 900]) for (const z of [-400, 360]) o.push(c('pé', 'madeira', [x, x + 40], [0, 90], [z, z + 40], { forma: 'pé de madeira' }));
    o.push(c('base', 'bege', [-1000, 1000], [90, 300], [-450, 450], { forma: 'caixa do sofá', arr: [[0, -1, 1], [1, -1, 0], [-1, -1, 0]], r: 30 }));
    o.push(c('encosto', 'bege', [-860, 860], [300, 820], [-450, -230], { forma: 'encosto reto', arr: [[0, 1, 1]], r: 45 }));
    o.push(c('braço', 'bege', [-1000, -860], [300, 640], [-450, 450], { forma: 'braço da esquerda', arr: [[1, 1, 0], [-1, 1, 0]], r: 50 }));
    o.push(c('braço', 'bege', [860, 1000], [300, 640], [-450, 450], { forma: 'braço da direita', arr: [[1, 1, 0], [-1, 1, 0]], r: 50 }));
    for (let k = 0; k < 3; k++) { const x0 = -860 + k * 574; o.push(c('assento', 'creme', [x0 + 3, x0 + 571], [300, 420], [-230, 450], { forma: 'almofada do assento', ...topo() })); }
    o.push(c('almofada', 'azul', [-800, -520], [420, 700], [-230, -110], { forma: 'almofada de apoio' }));
    o.push(c('almofada', 'amarelo', [520, 800], [420, 700], [-230, -110], { forma: 'almofada de apoio' }));
  } else {
    /* sofá com chaise à direita, dentro da mesma caixa: dois lugares e a chaise que avança até a frente da pegada */
    for (const [x, z] of [[-940, -400], [-940, 160], [260, 160], [900, -400], [900, 360], [320, 410]]) o.push(c('pé', 'madeira-escura', [x, x + 40], [0, 90], [z, z + 40], { forma: 'pé de madeira' }));
    o.push(c('base', 'azul-escuro', [-1000, 300], [90, 300], [-450, 200], { forma: 'caixa dos dois lugares', arr: [[0, -1, 1], [-1, -1, 0]], r: 30 }));
    o.push(c('base', 'azul-escuro', [300, 1000], [90, 300], [-450, 450], { forma: 'caixa da chaise', arr: [[0, -1, 1], [1, -1, 0]], r: 30 }));
    o.push(c('encosto', 'azul-escuro', [-860, 1000], [300, 840], [-450, -220], { forma: 'encosto corrido até o fim da chaise', arr: [[0, 1, 1], [1, 1, 0]], r: 50 }));
    o.push(c('braço', 'azul-escuro', [-1000, -860], [300, 660], [-450, 200], { forma: 'braço da esquerda', arr: [[1, 1, 0], [-1, 1, 0]], r: 50 }));
    o.push(c('braço', 'azul-escuro', [940, 1000], [300, 480], [-220, 450], { forma: 'borda baixa da chaise' }));
    for (let k = 0; k < 2; k++) { const x0 = -860 + k * 580; o.push(c('assento', 'azul', [x0 + 3, x0 + 577], [300, 430], [-220, 200], { forma: 'almofada do assento', ...topo() })); }
    o.push(c('assento', 'azul', [303, 940], [300, 430], [-220, 450], { forma: 'almofada longa da chaise', ...topo() }));
    o.push(c('almofada', 'amarelo', [-800, -520], [430, 710], [-220, -100], { forma: 'almofada de apoio' }));
    o.push(c('almofada', 'creme', [640, 900], [430, 640], [-220, -100], { forma: 'almofada de apoio da chaise' }));
  }
  return o;
}

const feitas = {
  sofa: { itens: sofaItens, desc: ['sofá velho de dois lugares, boleado, com assento afundado, remendos e um rasgo', 'sofá de tecido de 3 lugares', 'sofá com chaise à direita'], escala: ['largura', 2000], objeto: 'sofá de 2000 por 900 mm' },
  tv: { itens: tvItens, desc: ['TV de tubo pequena num rack simples de madeira escura', 'tela fina num rack baixo de madeira', 'tela grande em painel de madeira sobre um console branco'], escala: ['largura', 1200], objeto: 'TV com rack de 1200 por 440 mm' },
  cozinha: { itens: cozinhaItens, desc: ['pia de inox simples num armário de aço gasto', 'armário de madeira com porta, três gavetas e pia', 'bancada de pedra com armários planejados brancos e gavetas'], escala: ['largura', 1200], objeto: 'balcão de pia de 1200 por 600 mm' },
  banheiro: { itens: banheiroItens, desc: ['vaso, pia, toalheiro, papel e lixeira, sem box', 'vaso, pia, toalheiro, papel, lixeira e box com cortina', 'vaso, pia com gabinete, toalheiro, papel, lixeira e box de vidro'], escala: ['profundidade', 1900], objeto: 'banheiro de 1650 por 1900 mm com todas as louças e o box' },
};
export function receitaMovel(tipo, n) {
  const d = tipo === 'sofa' && n === 1 ? { ...feitas.sofa, escala: ['largura', 1600], objeto: 'sofá velho de dois lugares de 1600 por 850 mm' } : feitas[tipo]; const k = ESCALA_MOVEIS;
  const mm = (v) => Math.round(v * k);
  const objeto = d.objeto.replace(/(\d+) por (\d+) mm/, (_, a, b) => `${mm(+a)} por ${mm(+b)} mm`);
  const r = paraReceita({ nome: `jogo-${tipo}-n${n}`, desc: `${tipo}, nível ${n}: ${d.desc[n - 1]}`, TABELA: { raio: arred(20 * k), escala: k }, itens: escalarItens(d.itens(n), k), materiais: MATERIAIS_MOVEIS, objeto, escala: { medida: d.escala[0], milimetros: mm(d.escala[1]) }, criterios: ['pegada diferente da dos outros níveis', 'cor fora da paleta v2'] });
  r.TOPO = { origem: 'chão, no centro da pegada; y para cima', frenteDaPeca: '+z' };
  return r;
}
