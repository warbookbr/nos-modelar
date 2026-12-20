/* contornos.js — os contornos 2D da família carro-lowpoly nas vistas lateral, frontal e planta (a de cima), por conta
   direta dos parâmetros da ficha do motor
   (docs/modelar/banco-de-provas/carro-lowpoly-motor-2026-12-18/FICHA-DO-MOTOR.md), antes de existir malha.

   Função pura, sem estado e sem aleatoriedade: os mesmos parâmetros dão os mesmos contornos. Os nomes de trecho e de
   ponto são os das folhas da prancha aprovada do carro de base (procedural/pecas/carro-lowpoly-base/referencias/), que
   tools/modelar/prancha/prancha-contra-contornos.mjs compara trecho a trecho. A família não importa aquelas folhas nem o
   esqueleto delas: o que é medida sai dos parâmetros; o que é forma de escolha (o perfil da frente, o da traseira e a
   seção de frente) é forma pronta, guardada aqui como dado, em que cada coordenada é a fração entre duas âncoras
   calculadas dos parâmetros. Mudar o comprimento ou a altura estica a forma entre as âncoras.

   Referencial das vistas, o mesmo das folhas: lateral em [z, y], frente em +z, chão em y = 0, origem no meio do
   entre-eixos; frontal em [x, y], com x positivo à direita do desenho; planta em [z, x].

   As formas foram colhidas uma vez da prancha aprovada em 2026-12-19, com os parâmetros sem arredondamento do carro de
   base; os casos que nenhum parâmetro da ficha dá estão em
   docs/modelar/banco-de-provas/carro-lowpoly-motor-2026-12-18/TENTATIVAS.md. */

/* Os 27 parâmetros numéricos da ficha, na ordem dela. */
export const PARAMETROS = Object.freeze([
  'comprimento', 'largura', 'altura', 'entreEixos', 'balancoDianteiro', 'diametroPneu', 'larguraPneu', 'recuoDaRoda',
  'alturaDaSoleira', 'alturaDaCintura', 'folgaDoArco', 'ladosDoArco', 'ladosDoPneu',
  'alturaDoNariz', 'alturaDaCauda', 'afunilamentoDaFrente', 'afunilamentoDaTraseira',
  'baseDoParaBrisa', 'inclinacaoDoParaBrisa', 'comprimentoDoTeto', 'faceCentralDoTeto', 'picoDoTeto', 'fimDaEstufa',
  'afunilamentoDaEstufa', 'molduraDaJanela', 'salienciaDoOmbro', 'alturaDoOmbro',
]);

/* As escolhas entre formas prontas, com as opções que já têm forma colhida. O carro de base é a primeira de cada uma; as
   outras opções da ficha entram quando a pessoa as aprovar. */
export const ESCOLHAS = Object.freeze({
  ombroDoArco: Object.freeze(['nenhum']),
  perfilDaTraseira: Object.freeze(['tres-volumes']),
  /* o ombro da cintura na seção de frente, entre a lateral reta e o pé da estufa (`SECAO.corpoDeBaixo`) */
  ombro: Object.freeze(['duplo', 'simples', 'reto']),
  /* o teto, no comprimento e no canto com o para-brisa e o vidro traseiro (`TETOS`) */
  teto: Object.freeze(['tres-faces', 'plano', 'plano-sem-chanfro']),
  /* o porta-malas, na lateral e na seção acima do pé da estufa (`PORTA_MALAS`) */
  portaMalas: Object.freeze(['com-quebra', 'sem-quebra', 'tampa-no-pe']),
  /* o alto do para-brisa e o do vidro traseiro, na rampa de cada um (`TOPOS_DOS_VIDROS`) */
  topoDoParaBrisa: Object.freeze(['no-teto', 'nas-janelas']),
  topoDoVidroTraseiro: Object.freeze(['no-teto', 'nas-janelas']),
});

/* O alto do para-brisa e o do vidro traseiro, as escolhas `topoDoParaBrisa` e `topoDoVidroTraseiro`, pedidas pela pessoa em 2026-12-20
   ("desce o alto do parabrisa, cria tipo uma soleira, digo, aumenta a lataria"):
   - `no-teto`, o padrão: o vidro sobe pela rampa até a borda do teto no `tres-faces` e, nos planos, até uma moldura abaixo do alto.
   - `nas-janelas`: a borda de cima do vidro, na face de fora, fica na altura do alto das janelas laterais (`yTopoDasJanelas`, a borda
     de cima delas, `molduraDaJanela` abaixo do alto das portas), e a lataria entre o vidro e o teto fica mais larga; os lados e o pé
     do vidro não mudam (`vidros.js`). */
export const TOPOS_DOS_VIDROS = ESCOLHAS.topoDoParaBrisa;

/* As formas do porta-malas, a escolha `portaMalas`, pedidas para a pessoa comparar na rodada 4 (2026-12-20). No carro de base a tampa
   sobe acima do pé da estufa (990 no pé do vidro traseiro, 962 na quebra e 906 na cauda, contra o pé em 905), e acima do pé o corpo de
   baixo tem a seção da estufa: a lateral do porta-malas segue a inclinação da cabine, uma cunha no tom da estufa.
   - `com-quebra`, o carro de base: a tampa desce do pé do vidro traseiro numa faceta curta (`quebraDaTampa`) antes do plano dela.
   - `sem-quebra`: sem a faceta, a tampa vai reta do pé do vidro traseiro à cauda; a cunha fica.
   - `tampa-no-pe`: o vidro traseiro desce pela reta dele até a altura do pé da estufa, e a tampa fica nela até a cauda, sem a quebra:
     nada do porta-malas passa do pé, e a lateral dele não tem a inclinação da cabine.
   A seção do corpo de baixo a prumo acima do pé (`lateral-a-prumo`, o ensaio de 2026-12-20) ficou de fora: os degraus no pé das colunas
   (6 a 23 mm) e a faixa a prumo (21 a 36 mm) são faces estreitas que nenhuma folha pede, em todos os perfis (TENTATIVAS.md). */
export const PORTA_MALAS = ESCOLHAS.portaMalas;

/* As formas do teto, a escolha `teto`. A borda do teto é sempre a altura `altura - picoDoTeto`, de onde a ficha mede o vão do teto
   (`comprimentoDoTeto`) e de onde as janelas laterais saem; o que muda é o que sobe dela ao alto:
   - `tres-faces`, o carro de base de 2026-12-19: o para-brisa e o vidro traseiro sobem até a borda do teto, e o teto tem três faces
     no comprimento, a central plana na altura do pico, de `faceCentralDoTeto` do vão, e duas rampas que descem dela às bordas dos
     vidros; o chanfro lateral do teto vai da borda lateral ao alto, e cada canto é cortado pelo plano dos três pontos do canto
     (`cortes` da estufa). O vidro vai de coluna a coluna, pela seção dos vidros (`SECAO.vidros`), e o plano do corte passa pelo canto
     dele: a lataria entre o vidro e o corte afina a zero no canto.
   - `plano`: o para-brisa e o vidro traseiro sobem pela mesma reta até o alto, e o teto é uma face só, plana, do alto de um ao alto
     do outro, com o chanfro lateral; o canto do teto é o encontro de três faces (o vidro, o chanfro e o teto), sem corte.
   - `plano-sem-chanfro`: o teto plano, e a face lateral da estufa sobe reta, pela reta do pé à borda lateral, até o alto.
   Nos dois planos, o para-brisa e o vidro traseiro saem da face da rampa por deslocamento, como as janelas da porta: a borda de fora
   da face (a face lateral, o chanfro e a borda de cima) deslocada `molduraDaJanela` mm para dentro, na perpendicular e no plano da
   rampa; embaixo, o vidro encosta no pé (`vidros.js`). A lataria em volta do vidro fica com a mesma largura, sem afinar no canto.
   O teto de rampas curtas (as três faces com a face central de 70 a 84% do vão) ficou de fora: o corte do canto deixava na rampa de trás
   um vértice a 2 mm do canto do vidro, e as faces finas do carro de base passavam de 13 a 14 (TENTATIVAS.md, 2026-12-20). */
export const TETOS = ESCOLHAS.teto;

/* ------------------------------------------------------------ formas prontas, colhidas da prancha aprovada */
/* Uma coordenada é o nome de uma âncora, ou [âncora de, âncora até, fração]. */

/* Perfil da frente na lateral: do pé (fim do arco dianteiro) ao pé do para-brisa, que é a âncora da estufa. As alturas de
   baixo vão do chão ao nariz; o z, do eixo dianteiro à ponta. */
const FRENTE = Object.freeze({
  pe: ['chao', 'yNariz', 0.290909],
  linha: [
    { z: ['zD', 'zFrente', 0.849315], y: ['chao', 'yNariz', 0.317576] },
    { z: ['zD', 'zFrente', 0.908219], y: ['chao', 'yNariz', 0.484848] },
    { z: 'zFrente', y: ['chao', 'yNariz', 0.484848] },
    { z: 'zFrente', y: ['chao', 'yNariz', 0.642424] },
    { z: ['zD', 'zFrente', 0.908219], y: ['chao', 'yNariz', 0.642424] },
    { nome: 'nariz', z: ['zD', 'zFrente', 0.908219], y: 'yNariz' },
    { z: ['zBasePB', 'zFrente', 0.537037], y: ['yNariz', 'yBasePB', 0.594286] },
  ],
  /* a altura do pé do para-brisa, que nenhum parâmetro dá: da cintura à borda do teto */
  basePB: ['yCintura', 'yBordaDoTeto', 0.041667],
  pontos: { pontaDianteira: { z: 'zFrente', y: ['chao', 'yNariz', 0.563636] } },
  /* na planta: a face da frente na largura afunilada, com o chanfro a 45° até o flanco; a ponta fica no meio da face */
  planta: { chanfroGraus: 45 },
});

/* Perfil da traseira na lateral, do topo do vidro traseiro ao pé (começo do arco traseiro). O z vai do eixo traseiro à
   ponta de trás; as alturas de baixo, do chão à cauda. */
const TRASEIRA = Object.freeze({
  'tres-volumes': Object.freeze({
    pe: ['chao', 'yCauda', 0.314917],
    /* a altura do pé do vidro traseiro, que nenhum parâmetro dá: da cintura à borda do teto */
    baseTampa: ['yCintura', 'yBordaDoTeto', 0.166667],
    linha: [
      { nome: 'quebraDaTampa', z: ['zBaseTampa', 'zTras', 0.064935], y: ['yCauda', 'yBaseTampa', 0.670588] },
      { nome: 'cauda', z: ['zT', 'zTras', 0.876471], y: 'yCauda' },
      { z: ['zT', 'zTras', 0.924706], y: ['chao', 'yCauda', 0.895028] },
      { z: ['zT', 'zTras', 0.924706], y: ['chao', 'yCauda', 0.618785] },
      { z: 'zTras', y: ['chao', 'yCauda', 0.618785] },
      { z: 'zTras', y: ['chao', 'yCauda', 0.453039] },
      { z: ['zT', 'zTras', 0.924706], y: ['chao', 'yCauda', 0.453039] },
      { z: ['zT', 'zTras', 0.870588], y: ['chao', 'yCauda', 0.314917] },
    ],
    pontos: { pontaTraseira: { z: 'zTras', y: ['chao', 'yCauda', 0.535912] } },
    /* na planta: a face de trás em fração da meia largura, com o chanfro a 45° até o flanco */
    planta: { chanfroGraus: 45, face: ['zero', 'meiaLargura', 0.927273] },
  }),
});

/* Seção de frente, meio lado (x > 0): o corpo de baixo, da soleira à cintura, e a estufa, da cintura ao teto. Nenhum
   parâmetro da ficha dá estas posições além da meia largura, da cintura, da altura e do afunilamento da estufa.

   O corpo de baixo tem uma forma por opção da escolha `ombro`, o ombro da cintura entre a lateral reta e o pé da estufa, e cada
   vértice dele é um vinco que corre o carro inteiro, no pé das janelas e nas bordas do capô e do porta-malas:
   - `duplo`, o carro de base da prancha aprovada: a lateral reta até y 800, um chanfro a 800 em y 880 e outro ao pé da estufa,
     775 em y 905; três vincos.
   - `simples`: um chanfro só, da lateral em y 800 ao pé da estufa; dois vincos.
   - `reto`: sem ombro, a lateral sobe reta até a altura do pé da estufa, e a estufa nasce na meia largura; um vinco, no pé das
     janelas.
   `fundoDaEstufa` é a altura em que a camada da estufa fecha embaixo, por dentro do corpo: a do chanfro de cima do duplo, no
   duplo e no simples (no simples, a do vinco de baixo, em y 800, ficava abaixo do alto do arco traseiro no perfil baixo, e o fundo
   da estufa aparecia no arco em duas faces de 0,5 e 6,6 mm); no reto, a do pé, porque abaixo dele a reta da estufa sai da lateral,
   e a estufa encosta no alto do corpo. */
const LATERAL_RETA = [
  { x: ['zero', 'meiaLargura', 0.957576], y: 'ySoleira' },
  { x: 'meiaLargura', y: ['ySoleira', 'yCintura', 0.153285] },
];
const ALTURA_DO_PE = ['ySoleira', 'yCintura', 0.992701];
const PE_DO_OMBRO = { x: ['zero', 'meiaLargura', 0.939394], y: ALTURA_DO_PE };
const SECAO = Object.freeze({
  corpoDeBaixo: Object.freeze({
    duplo: [
      ...LATERAL_RETA,
      { x: 'meiaLargura', y: ['ySoleira', 'yCintura', 0.839416] },
      { x: ['zero', 'meiaLargura', 0.969697], y: ['ySoleira', 'yCintura', 0.956204] },
      PE_DO_OMBRO,
    ],
    simples: [...LATERAL_RETA, { x: 'meiaLargura', y: ['ySoleira', 'yCintura', 0.839416] }, PE_DO_OMBRO],
    reto: [...LATERAL_RETA, { x: 'meiaLargura', y: ALTURA_DO_PE }],
  }),
  fundoDaEstufa: Object.freeze({
    duplo: ['ySoleira', 'yCintura', 0.956204],
    simples: ['ySoleira', 'yCintura', 0.956204],
    reto: ALTURA_DO_PE,
  }),
  /* a estufa começa no último ponto do corpo de baixo */
  estufa: [
    { x: 'xBordaDoTeto', y: ['yCintura', 'yBordaDoTeto', 0.9375] },
    { x: ['zero', 'xBordaDoTeto', 0.892308], y: 'altura' },
  ],
  /* a seção dos vidros de frente e de trás, colhida das folhas frontal e superior: a borda do para-brisa estreita de 690 no
     pé a 590 na borda do teto, mais estreita que a estufa (o vidro traseiro, de 680 a 590, segue a mesma reta) */
  vidros: [
    { x: ['xBordaDoTeto', 'meiaLargura', 0.228571], y: 'yBasePB' },
    { x: ['zero', 'xBordaDoTeto', 0.907692], y: 'yBordaDoTeto' },
  ],
});

/* O vão das portas acima da cintura, na lateral, colhido da folha lateral: a borda de fora das portas, de onde as janelas
   saem por deslocamento de `molduraDaJanela`. A coluna B, emenda das duas portas, vai em z do pé do para-brisa ao pé do vidro
   traseiro; as alturas vão da cintura à borda do teto. Cada ponto da frente e de trás é dado pela altura e pela fração `t` do
   caminho entre a linha da coluna naquela altura (do pé do para-brisa ou do vidro traseiro à estação da borda do teto na altura da
   borda lateral, e a vertical do pé do vidro abaixo dele) e a coluna B, de modo que o vão fica dentro da face quando a estufa
   muda. A linha é a da coluna recuada que a estufa teve até 2026-12-19, guardada como referência das frações colhidas da folha
   lateral; a coluna da estufa fica agora no plano do vidro, à frente dela, e a face lateral vai até ele. A borda da frente da porta dianteira sobe vertical do pé ao joelho e dali segue paralela ao para-brisa até o
   alto da porta; a borda de trás da traseira desce pela coluna traseira até a cintura. */
const VAO_DAS_PORTAS = Object.freeze({
  altoDaPorta: ['yCintura', 'yBordaDoTeto', 0.906207],
  colunaB: ['zBasePB', 'zBaseTampa', 0.489074],
  joelho: { y: ['yCintura', 'yBordaDoTeto', 0.103756], t: 0.069598 },
  /* a borda de trás da porta traseira, do alto da porta à cintura */
  colunaTraseira: [
    { y: 'yAltoDaPorta', t: 0.190300 },
    { y: ['yCintura', 'yBordaDoTeto', 0.051649], t: 0.262819 },
    { y: 'yCintura', t: 0.263388 },
  ],
});

/* ------------------------------------------------------------ conta */

class ErroContornos extends Error {
  constructor(mensagem) { super(mensagem); this.name = 'ErroContornos'; }
}

function lerParametros(parametros) {
  if (!parametros || typeof parametros !== 'object') throw new ErroContornos(`parametros: recebido ${typeof parametros}; esperado um objeto com ${PARAMETROS.join(', ')}, ${Object.keys(ESCOLHAS).join(', ')}`);
  const conhecidos = new Set([...PARAMETROS, ...Object.keys(ESCOLHAS)]);
  const estranhos = Object.keys(parametros).filter((k) => !conhecidos.has(k));
  if (estranhos.length) throw new ErroContornos(`parametros: ${estranhos.join(', ')} não são parâmetros da ficha; esperados ${PARAMETROS.join(', ')}, ${Object.keys(ESCOLHAS).join(', ')}`);
  for (const nome of PARAMETROS) {
    if (typeof parametros[nome] !== 'number' || !Number.isFinite(parametros[nome])) throw new ErroContornos(`parametros.${nome}: recebido ${JSON.stringify(parametros[nome])}; esperado um número finito, com a unidade da ficha do motor`);
  }
  for (const nome of ['ladosDoArco', 'ladosDoPneu']) {
    if (!Number.isInteger(parametros[nome]) || parametros[nome] < 1) throw new ErroContornos(`parametros.${nome}: recebido ${parametros[nome]}; esperada uma contagem inteira, como 12`);
  }
  for (const [nome, opcoes] of Object.entries(ESCOLHAS)) {
    const v = parametros[nome] ?? opcoes[0];
    if (!opcoes.includes(v)) throw new ErroContornos(`parametros.${nome}: a opção ${JSON.stringify(v)} não tem forma colhida; as que têm são ${opcoes.join(', ')}`);
  }
  return parametros;
}

/* As âncoras, em mm, que os parâmetros dão. */
export function ancorasDaFamilia(p) {
  const L = p.comprimento;
  const eE = p.entreEixos * L;
  const zD = eE / 2;
  const zFrente = zD + p.balancoDianteiro * L;
  const R = (p.diametroPneu * p.altura) / 2;
  const meiaLargura = p.largura / 2;
  const yCintura = p.alturaDaCintura * p.altura;
  return {
    chao: 0,
    zero: 0,
    zD,
    zT: -zD,
    zFrente,
    zTras: zFrente - L,
    R,
    raioDoArco: R * (1 + p.folgaDoArco),
    ySoleira: p.alturaDaSoleira * R,
    yCintura,
    yNariz: p.alturaDoNariz * yCintura,
    yCauda: p.alturaDaCauda * yCintura,
    altura: p.altura,
    yBordaDoTeto: p.altura - p.picoDoTeto,
    zBasePB: zD - p.baseDoParaBrisa * eE,
    zBaseTampa: -zD + p.fimDaEstufa * eE,
    meiaLargura,
    xBordaDoTeto: meiaLargura - p.afunilamentoDaEstufa,
    meiaBitola: meiaLargura - p.recuoDaRoda - (p.larguraPneu * 2 * R) / 2,
  };
}

const coordenada = (A, c) => {
  if (typeof c === 'string') return A[c];
  const [de, ate, t] = c;
  return A[de] + t * (A[ate] - A[de]);
};
const ponto = (A, { z, x, y }) => [coordenada(A, z ?? x), coordenada(A, y)];

/* arco da roda, da ponta de trás à da frente pelo alto, em `lados` retas com os vértices no círculo */
function arcoDaRoda(zc, A, yTras, yFrente, lados) {
  const { R, raioDoArco: r } = A;
  const a0 = Math.PI - Math.asin((yTras - R) / r);
  const a1 = Math.asin((yFrente - R) / r);
  return Array.from({ length: lados + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / lados;
    return [zc + r * Math.cos(a), R + r * Math.sin(a)];
  });
}

/* corta um polígono pelo semiplano a·p ≥ c (Sutherland–Hodgman) */
function cortarPorSemiplano(pol, [a0, a1], c) {
  const dentro = (q) => a0 * q[0] + a1 * q[1] >= c - 1e-9;
  const saida = [];
  pol.forEach((q, i) => {
    const r = pol[(i + 1) % pol.length];
    if (dentro(q)) saida.push(q);
    if (dentro(q) !== dentro(r)) {
      const t = (c - a0 * q[0] - a1 * q[1]) / (a0 * (r[0] - q[0]) + a1 * (r[1] - q[1]));
      saida.push([q[0] + t * (r[0] - q[0]), q[1] + t * (r[1] - q[1])]);
    }
  });
  return saida;
}
const area2 = (pol) => pol.reduce((s, q, i) => { const r = pol[(i + 1) % pol.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0);

/** A janela de um vão (polígono convexo em [z, y] acima da cintura): cada lado do vão que não está na cintura deslocado
    `moldura` mm para dentro, na perpendicular, com os cantos onde as linhas deslocadas se cruzam; embaixo, a janela encosta
    na cintura. A moldura fica da mesma largura em volta de toda a janela, menos na cintura. Sai sem vértice repetido (a
    menos de 0,01 mm) nem colinear. */
export function janelaDoVao(vao, moldura, yCintura) {
  const sentido = Math.sign(area2(vao));
  let janela = vao;
  vao.forEach((q, i) => {
    const r = vao[(i + 1) % vao.length];
    if (Math.abs(q[1] - yCintura) < 1e-6 && Math.abs(r[1] - yCintura) < 1e-6) return;
    const L = Math.hypot(r[0] - q[0], r[1] - q[1]);
    if (L < 1e-6) return;
    const n = [(-sentido * (r[1] - q[1])) / L, (sentido * (r[0] - q[0])) / L];
    janela = cortarPorSemiplano(janela, n, n[0] * q[0] + n[1] * q[1] + moldura);
  });
  const limpa = [];
  for (const v of janela) if (!limpa.length || Math.hypot(v[0] - limpa.at(-1)[0], v[1] - limpa.at(-1)[1]) > 0.01) limpa.push(v);
  if (limpa.length > 1 && Math.hypot(limpa[0][0] - limpa.at(-1)[0], limpa[0][1] - limpa.at(-1)[1]) <= 0.01) limpa.pop();
  return limpa.filter((v, i) => {
    const a = limpa[(i - 1 + limpa.length) % limpa.length];
    const b = limpa[(i + 1) % limpa.length];
    return Math.abs((v[0] - a[0]) * (b[1] - a[1]) - (v[1] - a[1]) * (b[0] - a[0])) > 1e-3 * Math.hypot(b[0] - a[0], b[1] - a[1]);
  });
}

/* o polígono convexo de uma lista de pontos, na ordem dela e no sentido dela: tira cada ponto que fica para fora do giro dos
   vizinhos (e o colinear), até não sobrar nenhum */
function envoltoria(pts) {
  const sentido = Math.sign(area2(pts)) || 1;
  let anel = [...pts];
  let mudou = true;
  while (mudou && anel.length > 3) {
    mudou = false;
    for (let i = 0; i < anel.length; i += 1) {
      const [a, b, c] = [anel[(i - 1 + anel.length) % anel.length], anel[i], anel[(i + 1) % anel.length]];
      const cruz = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
      if (sentido * cruz <= 1e-9 * Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.hypot(c[0] - b[0], c[1] - b[1])) { anel.splice(i, 1); mudou = true; break; }
    }
  }
  return anel;
}

/* o x de uma cadeia que sobe em y (meio lado), na altura y: no vértice, o x dele; abaixo do primeiro ponto e acima do último, pela
   reta da ponta */
function xNaCadeia(cadeia, y) {
  const noVertice = cadeia.find((q) => q[1] === y);
  if (noVertice) return noVertice[0];
  let k = cadeia.findIndex((q) => q[1] > y);
  if (k <= 0) k = k === 0 ? 1 : cadeia.length - 1;
  const [[xa, ya], [xb, yb]] = [cadeia[k - 1], cadeia[k]];
  return xa + ((xb - xa) * (y - ya)) / (yb - ya);
}

/** A borda de uma seção limitada por outras, meio lado (x > 0): a polilinha, de y0 a y1 subindo, do menor x entre as cadeias (cada
    uma subindo em y, estendida pelas retas das pontas), com os pontos onde elas se cruzam e sem ponto repetido (a menos de 0,01 mm) nem
    colinear. Quando a primeira cadeia é a menor em toda a altura, sai com os pontos dela, sem outro. */
export function menorXDasCadeias(cadeias, y0, y1) {
  const alturas = new Set([y0, y1]);
  for (const c of cadeias) for (const [, y] of c) if (y > y0 && y < y1) alturas.add(y);
  const ordem = [...alturas].sort((a, b) => a - b);
  const cruzamentos = [];
  for (let i = 1; i < ordem.length; i += 1) {
    const [ya, yb] = [ordem[i - 1], ordem[i]];
    for (let m = 0; m < cadeias.length; m += 1) for (let n = m + 1; n < cadeias.length; n += 1) {
      const da = xNaCadeia(cadeias[m], ya) - xNaCadeia(cadeias[n], ya);
      const db = xNaCadeia(cadeias[m], yb) - xNaCadeia(cadeias[n], yb);
      if (da * db < 0) cruzamentos.push(ya + ((yb - ya) * da) / (da - db));
    }
  }
  const menor = (y) => Math.min(...cadeias.map((c) => xNaCadeia(c, y)));
  const pts = [...ordem, ...cruzamentos].sort((a, b) => a - b).map((y) => [menor(y), y]);
  /* as pontas ficam exatas: o ponto a menos de 0,01 mm da de cima sai no lugar dela */
  const limpa = [];
  pts.forEach((q, i) => {
    const perto = limpa.length && Math.hypot(q[0] - limpa.at(-1)[0], q[1] - limpa.at(-1)[1]) <= 0.01;
    if (!perto) limpa.push(q);
    else if (i === pts.length - 1 && limpa.length > 1) limpa[limpa.length - 1] = q;
  });
  return limpa.filter((q, i) => {
    if (i === 0 || i === limpa.length - 1) return true;
    const [a, b] = [limpa[i - 1], limpa[i + 1]];
    return Math.abs((q[0] - a[0]) * (b[1] - a[1]) - (q[1] - a[1]) * (b[0] - a[0])) > 1e-6 * Math.hypot(b[0] - a[0], b[1] - a[1]);
  });
}

const espelhoX = (pts) => pts.map(([x, y]) => [-x, y]);
const espelhoInverso = (pts) => espelhoX(pts).reverse();

/* O esqueleto da família: as âncoras, os pontos do perfil de lado, a seção de frente e os cantos da planta, em mm, que
   os contornos das três vistas e as camadas do sólido (`camadas.js`) leem. */
export function esqueletoDaFamilia(parametros) {
  const p = lerParametros(parametros);
  const traseira = TRASEIRA[p.perfilDaTraseira ?? ESCOLHAS.perfilDaTraseira[0]];
  const A = ancorasDaFamilia(p);
  A.yBasePB = coordenada(A, FRENTE.basePB);
  A.yBaseTampa = coordenada(A, traseira.baseTampa);
  const tanPB = Math.tan((p.inclinacaoDoParaBrisa * Math.PI) / 180); // da vertical: o recuo por altura
  const zBordaD = A.zBasePB - (A.yBordaDoTeto - A.yBasePB) * tanPB;
  const vaoDoTeto = p.comprimentoDoTeto * p.comprimento;
  const zBordaT = zBordaD - vaoDoTeto;
  const zPico = (zBordaD + zBordaT) / 2;
  const teto = p.teto ?? ESCOLHAS.teto[0];
  const plano = teto !== 'tres-faces';
  const meiaFace = (p.faceCentralDoTeto * vaoDoTeto) / 2;
  const nomeados = (forma, linha) => Object.fromEntries(forma.linha.map((q, i) => [q.nome, linha[i]]).filter(([nome]) => nome));
  /* a linha de baixo da frente e da traseira e o pé de cada arco não descem abaixo da soleira, o fundo do corpo na seção: abaixo dela
     a seção corta a lateral, e o sólido saía mais alto que o contorno (no perfil baixo de 2026-12-19, o pé da frente do arco a y
     188, abaixo do fundo em 217, a 29,43 mm). No carro de base, todos ficam acima, e nada muda */
  const noFundo = ([z, y]) => [z, Math.max(y, A.ySoleira)];
  const linhaFrente = FRENTE.linha.map((q) => noFundo(ponto(A, q)));
  const peDaFrente = Math.max(coordenada(A, FRENTE.pe), A.ySoleira);
  const peDeTras = Math.max(coordenada(A, traseira.pe), A.ySoleira);
  const ombro = p.ombro ?? ESCOLHAS.ombro[0];
  const corpo = SECAO.corpoDeBaixo[ombro].map((q) => ponto(A, q));
  /* o porta-malas: sem a quebra, a tampa vai reta do pé do vidro traseiro à cauda; com a tampa no pé, o vidro traseiro desce pela reta
     dele até a altura do pé da estufa, e a tampa fica nela, do pé do vidro à cauda (nenhum ponto da traseira passa do pé). O vão das
     portas segue lendo o pé do vidro de antes, nas âncoras, e as portas não mudam */
  const portaMalas = p.portaMalas ?? ESCOLHAS.portaMalas[0];
  const yPeDaEstufa = corpo.at(-1)[1];
  const tampaNoPe = portaMalas === 'tampa-no-pe' && A.yBaseTampa > yPeDaEstufa;
  const formaDaTraseira = portaMalas === 'com-quebra' ? traseira : { ...traseira, linha: traseira.linha.filter((q) => q.nome !== 'quebraDaTampa') };
  const linhaTraseira = formaDaTraseira.linha.map((q) => noFundo(ponto(A, q))).map(([z, y]) => [z, tampaNoPe ? Math.min(y, yPeDaEstufa) : y]);
  const baseTampa = tampaNoPe
    ? [A.zBaseTampa - ((A.yBaseTampa - yPeDaEstufa) * (zBordaT - A.zBaseTampa)) / (A.yBordaDoTeto - A.yBaseTampa), yPeDaEstufa]
    : [A.zBaseTampa, A.yBaseTampa];
  const secaoDaEstufa = [corpo.at(-1), ...SECAO.estufa.map((q) => ponto(A, q))];
  /* sem o chanfro, a face lateral da estufa sobe pela reta do pé à borda lateral até o alto */
  const [peDaEstufa, bordaLateral] = secaoDaEstufa;
  const estufa = teto === 'plano-sem-chanfro'
    ? [peDaEstufa, [peDaEstufa[0] + ((bordaLateral[0] - peDaEstufa[0]) * (A.altura - peDaEstufa[1])) / (bordaLateral[1] - peDaEstufa[1]), A.altura]]
    : secaoDaEstufa;
  /* o vão das portas acima da cintura e as janelas laterais, em [z, y] */
  A.yAltoDaPorta = coordenada(A, VAO_DAS_PORTAS.altoDaPorta);
  const zB = coordenada(A, VAO_DAS_PORTAS.colunaB);
  /* a altura da borda lateral da estufa, que o vão das portas lê, em todo teto (sem o chanfro ela não é vértice da estufa) */
  const yBordaLateral = bordaLateral[1];
  /* a linha da coluna de referência do vão: do pé do vidro à borda do teto acima da borda lateral, e vertical abaixo do pé */
  const naColuna = ([zPe, yPe], zBorda) => (y) => (y <= yPe ? zPe : zPe + ((zBorda - zPe) * (y - yPe)) / (yBordaLateral - yPe));
  const colunaDianteira = naColuna([A.zBasePB, A.yBasePB], zBordaD);
  const colunaTraseira = naColuna([A.zBaseTampa, A.yBaseTampa], zBordaT);
  /* o ponto da borda da frente ou de trás do vão; nunca a menos de três molduras da coluna B, que deixam a janela com ao menos
     uma moldura de largura quando a estufa encurta a ponto de a coluna da face passar da coluna B */
  const daColuna = (coluna, lado, { y, t }) => {
    const yy = coordenada(A, y);
    const z = coluna(yy) + t * (zB - coluna(yy));
    return [lado * (z - zB) < 3 * p.molduraDaJanela ? zB + lado * 3 * p.molduraDaJanela : z, yy];
  };
  const joelho = daColuna(colunaDianteira, 1, VAO_DAS_PORTAS.joelho);
  const zNoParaBrisa = (y) => A.zBasePB - (y - A.yBasePB) * tanPB;
  const altoDaFrente = [joelho[0] + zNoParaBrisa(A.yAltoDaPorta) - zNoParaBrisa(joelho[1]), A.yAltoDaPorta];
  /* cada vão é o polígono convexo dos pontos: quando a coluna traseira da face se deita, o canto de cima da borda de trás passa
     para trás do de baixo, e a borda de trás vira uma reta só */
  const vaos = {
    dianteira: envoltoria([[joelho[0], A.yCintura], joelho, altoDaFrente, [zB, A.yAltoDaPorta], [zB, A.yCintura]]),
    traseira: envoltoria([[zB, A.yCintura], [zB, A.yAltoDaPorta], ...VAO_DAS_PORTAS.colunaTraseira.map((q) => daColuna(colunaTraseira, -1, q))]),
  };
  const janelas = Object.fromEntries(Object.entries(vaos).map(([nome, vao]) => [nome, janelaDoVao(vao, p.molduraDaJanela, A.yCintura)]));
  /* planta */
  const tanChanfro = (g) => Math.tan((g * Math.PI) / 180);
  const faceF = A.meiaLargura - (p.afunilamentoDaFrente * p.largura) / 2;
  const faceT = coordenada(A, traseira.planta.face);
  return {
    p,
    A,
    basePB: [A.zBasePB, A.yBasePB],
    baseTampa,
    bordaD: [zBordaD, A.yBordaDoTeto],
    bordaT: [zBordaT, A.yBordaDoTeto],
    /* o teto escolhido e o alto do para-brisa e do vidro traseiro, onde a rampa deles encontra o teto: a borda do teto, no de três
       faces, que tem o canto cortado; o alto, na reta do vidro, nos planos */
    teto,
    cortaCantos: !plano,
    topoD: plano ? [zBordaD - (A.altura - A.yBordaDoTeto) * tanPB, A.altura] : [zBordaD, A.yBordaDoTeto],
    topoT: plano ? [zBordaT + ((zBordaT - A.zBaseTampa) * (A.altura - A.yBordaDoTeto)) / (A.yBordaDoTeto - A.yBaseTampa), A.altura] : [zBordaT, A.yBordaDoTeto],
    pico: [zPico, A.altura],
    /* a face central do teto; no plano, o teto inteiro, do alto de um vidro ao do outro */
    frenteDaFaceCentral: plano ? [zBordaD - (A.altura - A.yBordaDoTeto) * tanPB, A.altura] : [zPico + meiaFace, A.altura],
    trasDaFaceCentral: plano ? [zBordaT + ((zBordaT - A.zBaseTampa) * (A.altura - A.yBordaDoTeto)) / (A.yBordaDoTeto - A.yBaseTampa), A.altura] : [zPico - meiaFace, A.altura],
    arcoD: arcoDaRoda(A.zD, A, A.ySoleira, peDaFrente, p.ladosDoArco),
    arcoT: arcoDaRoda(A.zT, A, peDeTras, A.ySoleira, p.ladosDoArco),
    linhaFrente,
    linhaTraseira,
    daFrente: nomeados(FRENTE, linhaFrente),
    deTras: nomeados(formaDaTraseira, linhaTraseira),
    pontaDianteira: ponto(A, FRENTE.pontos.pontaDianteira),
    pontaTraseira: ponto(A, traseira.pontos.pontaTraseira),
    /* seção de frente, meio lado: o corpo de baixo da soleira à cintura e a estufa, que começa no último ponto dele: o pé, a borda
       lateral e o alto, ou, sem o chanfro, o pé e o alto */
    corpo,
    estufa,
    bordaLateral,
    /* a altura em que a camada da estufa fecha embaixo, por dentro do corpo de baixo */
    yFundoDaEstufa: coordenada(A, SECAO.fundoDaEstufa[ombro]),
    /* o porta-malas escolhido */
    portaMalas,
    /* o alto escolhido do para-brisa e do vidro traseiro, e a altura do alto das janelas laterais, onde o `nas-janelas` o põe */
    topoDoParaBrisa: p.topoDoParaBrisa ?? ESCOLHAS.topoDoParaBrisa[0],
    topoDoVidroTraseiro: p.topoDoVidroTraseiro ?? ESCOLHAS.topoDoVidroTraseiro[0],
    yTopoDasJanelas: Math.max(...Object.values(janelas).flat().map(([, y]) => y)),
    /* a borda dos vidros de frente e de trás na seção, do pé à borda do teto */
    vidros: SECAO.vidros.map((q) => ponto(A, q)),
    /* na lateral, o vão das portas acima da cintura (a borda de fora delas) e as janelas, `molduraDaJanela` para dentro */
    vaos,
    janelas,
    /* na planta, a meia largura das faces da frente e de trás e o z dos cantos dos chanfros no flanco */
    faceF,
    faceT,
    zCantoD: A.zFrente - (A.meiaLargura - faceF) / tanChanfro(FRENTE.planta.chanfroGraus),
    zCantoT: A.zTras + (A.meiaLargura - faceT) / tanChanfro(traseira.planta.chanfroGraus),
    /* a planta da estufa na cintura (do pé do para-brisa ao pé do vidro traseiro): a meia largura mais larga da seção da estufa, que
       é o pé dela (o último ponto do corpo de baixo) e, com a estufa pouco afunilada, a borda lateral do teto; assim a planta nunca
       apara a seção. Era uma fração própria, colhida da folha de cima (760), 15 mm dentro do pé da seção (775), e a interseção
       resolvia a diferença com uma prateleira, uma parede e dois degraus na carroceria (2026-12-19) */
    xCinturaDaEstufa: Math.max(peDaEstufa[0], bordaLateral[0]),
  };
}

/* Os contornos das três vistas, com os nomes de trecho e de ponto das folhas do carro de base. */
export function contornosDaFamilia(parametros) {
  const E = esqueletoDaFamilia(parametros);
  const { A, basePB, baseTampa, bordaD, bordaT, topoD, topoT, arcoD, arcoT, linhaFrente, linhaTraseira, daFrente, deTras } = E;
  const [zPico] = E.pico;

  /* ---- lateral */
  const lateral = {
    trechos: {
      frente: [arcoD.at(-1), ...linhaFrente, basePB],
      paraBrisa: [basePB, topoD],
      teto: E.cortaCantos ? [bordaD, E.frenteDaFaceCentral, E.trasDaFaceCentral, bordaT] : [topoD, topoT],
      traseira: [topoT, baseTampa, ...linhaTraseira, arcoT[0]],
      arcoTraseiro: arcoT,
      soleira: [arcoT.at(-1), arcoD[0]],
      arcoDianteiro: arcoD,
    },
    pontos: {
      pontaDianteira: E.pontaDianteira,
      nariz: daFrente.nariz,
      basePB,
      bordaDoTetoDianteira: bordaD,
      frenteDaFaceCentral: E.frenteDaFaceCentral,
      pico: E.pico,
      trasDaFaceCentral: E.trasDaFaceCentral,
      bordaDoTetoTraseira: bordaT,
      baseTampa,
      cauda: deTras.cauda,
      pontaTraseira: E.pontaTraseira,
      centroDaRodaDianteira: [A.zD, A.R],
      centroDaRodaTraseira: [A.zT, A.R],
      topoDoArcoDianteiro: [A.zD, A.R + A.raioDoArco],
      topoDoArcoTraseiro: [A.zT, A.R + A.raioDoArco],
      soleira: [0, A.ySoleira],
      cintura: [0, A.yCintura],
    },
  };

  /* ---- frontal */
  const { corpo, estufa } = E;
  const frontal = {
    trechos: {
      fundo: [[-corpo[0][0], corpo[0][1]], corpo[0]],
      corpoDeBaixoEsq: corpo,
      estufa: [...estufa, ...espelhoInverso(estufa)],
      corpoDeBaixoDir: espelhoInverso(corpo),
    },
    pontos: {
      pico: [0, A.altura],
      bordaDoTetoDianteira: [0, A.yBordaDoTeto],
      basePB: [0, A.yBasePB],
      cintura: [0, A.yCintura],
      nariz: [0, A.yNariz],
      soleira: [0, A.ySoleira],
    },
  };

  /* ---- planta */
  const { faceF, faceT, zCantoD, zCantoT } = E;
  const ML = A.meiaLargura;
  const planta = {
    trechos: {
      frente: [[zCantoD, -ML], [A.zFrente, -faceF], [A.zFrente, faceF], [zCantoD, ML]],
      ladoEsq: [[zCantoD, ML], [zCantoT, ML]],
      traseira: [[zCantoT, ML], [A.zTras, faceT], [A.zTras, -faceT], [zCantoT, -ML]],
      ladoDir: [[zCantoT, -ML], [zCantoD, -ML]],
    },
    pontos: {
      pontaDianteira: [A.zFrente, 0],
      pontaTraseira: [A.zTras, 0],
      nariz: [daFrente.nariz[0], 0],
      basePB: [A.zBasePB, 0],
      bordaDoTetoDianteira: [bordaD[0], 0],
      pico: [zPico, 0],
      bordaDoTetoTraseira: [bordaT[0], 0],
      baseTampa: [E.baseTampa[0], 0],
      centroDaRodaDianteira: [A.zD, A.meiaBitola],
      centroDaRodaTraseira: [A.zT, A.meiaBitola],
    },
  };

  return { lateral, frontal, planta };
}
