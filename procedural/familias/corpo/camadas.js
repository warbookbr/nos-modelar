/* camadas.js — as escolhas de cada camada da ficha, como dados: portes, compleições, cabeças, cabelos, roupas, estados e pinturas, e as fichas curtas de que saem
   as salvas em `personagens/`. O rosto é a diferença para o `PADRAO` de `cabeca.js`, em milímetro e grau. Mudar um dado daqui não muda personagem salvo, porque a
   ficha salva leva todos os valores; `npm run corpo -- guardar <nome>` a grava de novo. */
import { ESQUELETO_DO_CORPO } from './esqueleto.js';
import { MAOS, REGIOES } from './corpo-de-base.js';

/** A versão do formato da ficha, e o único lugar dela. */
export const VERSAO = 1;
export const FORMATO = `modelar.humanoide@${VERSAO}`;
/** Os portes que existem: o esqueleto e os clipes são de cada um. */
export const PORTES = Object.freeze({ '1.80': { esqueleto: ESQUELETO_DO_CORPO } });
const semMudar = Object.fromEntries(Object.keys(REGIOES).map((r) => [r, 1]));
export const COMPLEICOES = Object.freeze({ media: { regioes: semMudar } });

/* A cabeça de cada pessoa. As duas últimas são as dos zumbis sem o que o estado faz: a pessoa que virou cada um. */
export const CABECAS = Object.freeze({
  'pessoa-1': {
    cranio: { largura: 146, frente: 94, topo: 104 }, supercilio: { altura: 22, salta: 1, carrega: -2 }, olho: { cima: 6.6, baixo: 4.6, iris: 6.2 }, nariz: { largura: 30, ponte: 11, salta: 23, arrebita: -5 }, maca: { salta: 2, largura: 120 }, bochecha: { funda: 6 },
    boca: { largura: 48 }, mandibula: { largura: 110, angulo: 76 }, queixo: { largura: 33, baixo: 118, salta: -1 }, orelha: { abre: 13, altura: 58 }, pescoco: { largura: 100 }, vinco: 60,
  },
  'pessoa-2': {
    cranio: { largura: 156, frente: 95, topo: 100 }, testa: { altura: 68, recua: 10 }, supercilio: { altura: 22, salta: 3, carrega: -3 }, olho: { cima: 6, baixo: 4.6, iris: 6.2 }, nariz: { largura: 42, ponte: 17, salta: 21, altura: 42 }, maca: { salta: 3, largura: 134 }, bochecha: { funda: -1 },
    boca: { largura: 57, altura: 64 }, labio: { cima: 8, baixo: 10, salta: 3 }, mandibula: { largura: 138, angulo: 80 }, queixo: { largura: 46, baixo: 120, salta: -2 }, orelha: { abre: 14, altura: 58 }, pescoco: { largura: 122 }, vinco: 60,
  },
  'do-zumbi-a': {
    cranio: { largura: 146, frente: 93, topo: 102 }, testa: { altura: 80, recua: 20 }, supercilio: { altura: 19, carrega: 4 }, nariz: { largura: 30, ponte: 11, salta: 20, corcova: 3, altura: 43 }, maca: { largura: 132, altura: 27 },
    boca: { largura: 54, altura: 66 }, mandibula: { largura: 122, angulo: 76 }, queixo: { largura: 30, salta: 6, baixo: 116 }, orelha: { altura: 60, abre: 18 },
  },
  'do-zumbi-b': {
    cranio: { largura: 152, frente: 94, topo: 106 }, testa: { altura: 70, recua: 12 }, supercilio: { altura: 21, carrega: -2 }, olho: { largura: 33 }, nariz: { largura: 36, ponte: 14, salta: 17, corcova: -2, altura: 40, arrebita: 3 },
    maca: { largura: 130, altura: 26 }, boca: { largura: 60, altura: 63 }, mandibula: { largura: 122, angulo: 72 }, queixo: { largura: 40, salta: 2, baixo: 110 }, orelha: { altura: 60, abre: 22 },
  },
});

/** O cabelo: o volume e o recorte, as mechas e o que um lado tem de diferente. */
export const CABELOS = Object.freeze({
  'pessoa-1': {
    volume: { frente: 9, topo: 12, lado: 5, nuca: 4, avanca: 2, recorte: { h0: 5, h1: -5, p2: -10, h2: -13, p3: -9, h3: -5, h4: -8, h6: 4, p7: -4, h7: -8, p8: 2, h8: -6 }, tufos: 2 },
    massas: [
      { lado: 'D', de: 'h0', ate: 'p3', cheia: 10, ponta: 9, pico: 0.6, vira: -1 }, { lado: 'D', de: 'p3', ate: 'h5', cheia: 6, ponta: 4 }, { lado: 'D', de: 'h5', ate: 'p7', cheia: 9, ponta: 6, vira: 1 }, { lado: 'D', de: 'p7', ate: 'h8', cheia: 13, ponta: 22, pico: 0.65, vira: -1 },
      { lado: 'E', de: 'h1', ate: 'h3', cheia: 8, ponta: 2, vira: 1 }, { lado: 'E', de: 'h3', ate: 'p6', cheia: 5, ponta: 3 }, { lado: 'E', de: 'p6', ate: 'h7', cheia: 14, ponta: 14, pico: 0.6, vira: -1 }, { lado: 'E', de: 'h7', ate: 'h8', cheia: 7, ponta: 14 },
    ],
    mechas: [
      { volta: 0, de: 'p1', ate: 'h2', lado: 'D', desce: 16, sai: 8, vira: 8 }, { volta: 2, de: 'h3', ate: 'h5', lado: 'E', desce: 12, sai: 10 },
      { volta: 1, de: 'h6', ate: 'p8', lado: 'D', desce: 30, sai: 20, vira: -8 }, { volta: 1, de: 'p7', ate: 'h8', lado: 'E', desce: 22, sai: 23, vira: 6, suja: 1 }, { volta: 2, de: 'h5', ate: 'p7', lado: 'E', desce: 22, sai: 13, vira: 6 },
    ],
    lados: { E: { cabelo: { recorte: { h0: 5, p1: 9, h1: 6, p2: 1, h2: 3, p3: -5, h3: -2, h4: -6, h7: -8, h8: -4 } } } },
  },
  /* rente: quase sem volume, com a linha da testa reta até o canto da têmpora, e os lados e a nuca no segundo tom */
  'pessoa-2': {
    volume: { frente: 2.5, topo: 5, lado: 3, nuca: 2.5, avanca: 0, recorte: { h1: 1, p2: 4, h2: 9, p3: 6, h3: -6, h4: -4, h5: 4, p6: 2, h7: 4, p8: 6, h8: 6 } },
    massas: [{ lado: 'E', de: 'h4', ate: 'h8', cheia: 0, suja: 1 }, { lado: 'D', de: 'h4', ate: 'h8', cheia: 0, suja: 1 }],
  },
  'do-zumbi-a': {
    volume: { frente: 7, topo: 7, lado: 7, nuca: 7, avanca: 2, recorte: { h0: 2, p1: -9, h1: 12, p2: 6, h2: 14, h3: 8, h4: -4, h6: 3, h7: -7, h8: 4 }, tufos: 5 },
    lados: { D: { cabelo: { recorte: { h0: 2, p1: 8, h1: -6, p2: 6, h2: 10, p3: -6, h3: 6, h4: -4, h6: 4, h7: 5, h8: 4 } } } },
  },
  'do-zumbi-b': {
    volume: { frente: 11, topo: 13, lado: 9, nuca: 6, avanca: 2, recorte: { h0: 4, p1: -2, h1: 4, p2: -2, h2: 4, p3: -8, h3: 4, h4: -4, h6: -8, p7: 10, h7: -14, p8: 6, h8: -10 }, tufos: 7 },
    mechas: [
      { volta: 0, de: 'p1', ate: 'h2', lado: 'E', desce: 18, sai: 16, vira: -6 }, { volta: 0, de: 'h3', ate: 'h5', lado: 'E', desce: 14, sai: 6, suja: 1 }, { volta: 2, de: 'p1', ate: 'h2', lado: 'D', desce: 8, sai: 17, vira: 8 }, { volta: 2, de: 'h3', ate: 'h5', lado: 'E', desce: 12, sai: 16 },
      { volta: 1, de: 'p7', ate: 'h8', lado: 'D', desce: 34, sai: 22, vira: 10 }, { volta: 1, de: 'h6', ate: 'p8', lado: 'E', desce: 26, sai: 20, suja: 1 }, { volta: 2, de: 'h5', ate: 'p7', lado: 'D', desce: 22, sai: 14 },
    ],
    massas: [
      { lado: 'E', de: 'h5', ate: 'p7', cheia: 11, ponta: 12, pico: 0.6, vira: 1 }, { lado: 'E', de: 'p7', ate: 'h8', cheia: 9, ponta: 10, pico: 0.4, vira: -1 },
      { lado: 'D', de: 'h5', ate: 'p7', cheia: 8, ponta: 8, vira: 1 }, { lado: 'D', de: 'p7', ate: 'h8', cheia: 13, ponta: 15, pico: 0.6, vira: -1 },
    ],
    lados: { D: { cabelo: { recorte: { h0: 4, p1: 9, h1: 8, p2: 13, h2: 6, p3: 4, h3: 2, h4: -5, h6: -4, h7: -16, h8: -8 } } } },
  },
});

/* A roupa é zona e volume do próprio corpo: cada peça diz os trechos, do anel `de` até antes do anel `ate` (sem ele, até a ponta do tubo). */
export const ROUPAS = Object.freeze({
  'camiseta-calca-sapato': {
    pecas: [
      { peca: 'camiseta', zona: 'camisa', trechos: [{ tubo: 'tronco', de: 'barra-da-camisa', ate: 'gola' }, { tubo: 'braco', de: 'ombro', ate: 'barra-da-manga' }] },
      { peca: 'calca', zona: 'calca', trechos: [{ tubo: 'tronco', de: 'virilha', ate: 'barra-da-camisa' }, { tubo: 'perna', de: 'coxa-alta', ate: 'barra-da-calca' }] },
      { peca: 'sapato', zona: 'sapato', trechos: [{ tubo: 'perna', de: 'barra-da-calca' }] },
    ],
  },
});

/* O zumbi é um estado: o que ele multiplica (`vezes`), soma (`soma`) e põe de novo (`novos`), e o que um lado tem a mais (`lados`). Magro e torto: costela aberta
   sobre a barriga funda, pescoço fino com a cabeça à frente, membros finos com junta grossa; a mandíbula caída e torta, o olho quase fechado e o osso à mostra.
   O torto está nos relevos sem par (um ombro caído, a escápula do outro lado saltada, a mandíbula para o lado), nos lados do rosto e nas feridas. */
const p = (largura, frente, tras, resto = {}) => ({ ...(largura ? { largura } : {}), ...(frente ? { frente } : {}), ...(tras ? { tras } : {}), ...resto });
const ZUMBI = {
  nome: 'zumbi',
  vezes: {
    cabeca: { olho: { iris: 0.6 }, supercilio: { sobrancelha: 0 } },
    regioes: { bacia: 0.93, pescoco: 0.82, ombro: 0.9, braco: 0.78, cotovelo: 0.88, antebraco: 0.78, mao: 0.94, 'coxa-alta': 0.93, coxa: 0.84, joelho: 0.93, panturrilha: 0.86, tornozelo: 0.9 },
    relevos: { peitoral: 0, gluteo: 0 },
  },
  soma: {
    cabeca: {
      avanco: 13, supercilio: { salta: 3 }, orbita: { fundo: 4, largura: 4, altura: 6, cai: 4 }, olho: { fundo: 3, cima: 1.5, baixo: 2 }, maca: { salta: 5 }, bochecha: { funda: 10 }, boca: { abre: 13.4, canto: -3 }, labio: { cima: -2, baixo: -2, salta: -1 },
      mandibula: { gira: 15, cai: 6, avanca: 20, desvia: 15, torce: 11 }, pescoco: { largura: -18 }, dentes: { cima: 7, baixo: 6 },
    },
    pontos: {
      tronco: {
        'barra-da-camisa': p(-5, -8, -6), cintura: p(-15, -25, -6), costela: p(-16, -22, -6), 'peito-baixo': p(-10, -8, -4), axila: p(-10, -10, 2), 'peito-alto': p(-6, -13, 6), 'alto-do-ombro': p(0, -12, 6),
        gola: p(0, 0, 0, { desloca: [0, 4] }), pescoco: p(0, 0, 0, { desloca: [0, 8] }), nuca: p(0, 0, 0, { desloca: [0, 12] }), queixo: p(-8, -6, -12, { desloca: [0, 16], empina: -8 }),
        boca: p(-10, -9, -10, { desloca: [0, 15] }), nariz: p(-10, -9, -6, { desloca: [0, 14] }), 'olhos-baixo': p(-4, -7, -4, { desloca: [0, 13] }), 'olhos-alto': p(-4, -6, -3, { desloca: [0, 12] }), testa: p(-2, -5, -2, { desloca: [0, 11] }),
        'alto-da-testa': p(0, 0, 0, { desloca: [0, 9] }), cocuruto: p(0, 0, 0, { desloca: [0, 7] }),
      },
    },
    relevos: {},
  },
  lados: { E: { vezes: { olho: { cima: 0.2 } }, soma: { olho: { baixo: -3.5 }, supercilio: { altura: -6, carrega: 6 }, orbita: { cai: 4 } } }, D: { vezes: {}, soma: {} } },
  novos: {
    relevos: [
      { nome: 'ombro-caido', em: 'ombro.E', raio: 130, move: [4, -16, 6] },
      { nome: 'escapula-saltada', em: 'escapula.D', raio: 95, move: [0, 6, -20] },
      { nome: 'escapula-funda', em: 'escapula.E', raio: 80, move: [0, 0, -8] },
      { nome: 'barriga-funda', em: 'barriga', raio: 70, move: [0, 0, -8] },
    ],
    feridas: [
      { tubo: 'tronco', de: 'cintura', ate: 'axila', lados: [-1, 4], comprido: 62, largo: 40, eixo: 65, irregular: 0.35, borda: 7, fundo: 16, talude: 8, barras: 3, rasgo: 22 },
      { tubo: 'braco', de: 'antebraco', ate: 'punho', lados: [-2, 2], so: 'par', comprido: 52, largo: 23, eixo: 80, irregular: 0.1, borda: 3, fundo: 4, talude: 6, miolo: 'osso' },
      { tubo: 'perna', de: 'abaixo-do-joelho', ate: 'canela', lados: [-2, 2], so: 'proprio', comprido: 20, largo: 56, eixo: -5, irregular: 0.35, borda: 5, fundo: 9, talude: 5, miolo: 'ferida', barras: 1, rasgo: 20 },
    ],
    feridasDoRosto: [
      { lugar: 'couro', lado: 'D', comprido: 30, largo: 17, eixo: 30, borda: 0, fundo: 5, talude: 4, beira: 'cabelo', parede: 'orelha', miolo: 'pele' },
      { lugar: 'testa', lado: 'D', comprido: 25, largo: 14, eixo: 58, borda: 3, fundo: 2.5, talude: 5, miolo: 'osso' },
    ],
    falhas: ['cima-2', 'baixo-4'],
  },
  mao: MAOS.garra,
  /* a cor entra na da pessoa com o peso dito, e por isso a pele de cada uma ainda se distingue morta */
  tinta: {
    pele: { cor: '#79939B', peso: 0.75 }, orbita: { cor: '#364F5D', peso: 0.75 }, palpebra: { cor: '#536D79', peso: 0.75 }, orelha: { cor: '#536D79', peso: 0.75 }, iris: { cor: '#C9A227', peso: 1 },
    olho: { cor: '#E8DFB4', peso: 1 }, labio: { cor: '#6B5C4F', peso: 1 }, boca: { cor: '#2E1513', peso: 1 }, dente: { cor: '#D9CDA0', peso: 1 }, osso: { cor: '#CFC6A2', peso: 1 }, ferida: { cor: '#8E3A32', peso: 1 },
  },
};
/* sem `mao` o estado tem a mão viva; a do morto é declarada nele, e não tirada do nome */
const VIVO = { nome: 'vivo', vezes: { cabeca: {}, regioes: {}, relevos: {} }, soma: { cabeca: {}, pontos: {}, relevos: {} }, lados: { E: { vezes: {}, soma: {} }, D: { vezes: {}, soma: {} } }, novos: { relevos: [], feridas: [], feridasDoRosto: [], falhas: [] }, tinta: {} };

/* O zumbi A tem o corpo do B e o rosto próprio: a boca menos caída, os dois olhos abertos, sem ferida no rosto. */
const ZUMBI_A = {
  ...ZUMBI,
  vezes: { ...ZUMBI.vezes, cabeca: { supercilio: { sobrancelha: 0 } } },
  soma: {
    ...ZUMBI.soma,
    cabeca: {
      avanco: 13, supercilio: { salta: 5 }, orbita: { fundo: 6, largura: 6, altura: 8, cai: 2 }, olho: { fundo: 5, cima: -0.5, baixo: 0.5, iris: -2.5 }, maca: { salta: 9 }, bochecha: { funda: 20 }, boca: { abre: 7.4, canto: -4 }, labio: { cima: -3, baixo: -4, salta: -2 },
      mandibula: { gira: 9, cai: 4, avanca: 6, desvia: 4, torce: 3 }, pescoco: { largura: -18 }, dentes: { cima: 6, baixo: 5, comprimento: -2 },
    },
  },
  lados: { E: { vezes: {}, soma: { olho: { cima: -2 }, supercilio: { carrega: 3 } } }, D: { vezes: {}, soma: { olho: { cima: 1.5 } } } },
  novos: { ...ZUMBI.novos, feridasDoRosto: [], falhas: ['cima-5'] },
};
export const ESTADOS = Object.freeze({ vivo: VIVO, zumbi: ZUMBI, 'zumbi-a': ZUMBI_A });

/* a cor lisa de cada zona de uma pessoa viva; `osso` e `ferida` vêm do estado */
const CORES = { pele: '#D0A283', orbita: '#A97B62', palpebra: '#BC8D71', orelha: '#BC8D71', olho: '#F1EDE4', iris: '#3C5A66', labio: '#A8655A', boca: '#3A1A18', dente: '#EDE6D6', cabelo: '#4A3328', mecha: '#5C4133', camisa: '#6F8FA8', calca: '#4B5566', sapato: '#3A3431' };
const DO_ZUMBI = { ...CORES, cabelo: '#3B352E', mecha: '#5A5145', camisa: '#7B6A58', calca: '#474A4F', sapato: '#38322D' };
export const PINTURAS = Object.freeze({
  'pessoa-1': { cores: CORES },
  'pessoa-2': { cores: { ...CORES, pele: '#8A5A3E', orbita: '#6B432E', palpebra: '#7A4D35', orelha: '#6B432E', labio: '#7A4038', cabelo: '#231C1A', mecha: '#33271F', iris: '#2E1D14' } },
  'do-zumbi-a': { cores: DO_ZUMBI },
  'do-zumbi-b': { cores: DO_ZUMBI },
});

const curta = (id, titulo, forma, quem, estado = 'vivo', origem = null) => ({
  formato: FORMATO, id, titulo, semente: 0, forma, ...(origem ? { aprovacao: { id, origem } } : {}),
  camadas: { porte: { altura: '1.80' }, compleicao: 'media', cabeca: quem, cabelo: quem, roupa: 'camiseta-calca-sapato', estado, pintura: quem },
});
/** As fichas curtas das salvas em `personagens/`. `forma` diz o que a pessoa já julgou dela. */
export const FICHAS = Object.freeze({
  'pessoa-1': curta('pessoa-1', 'Pessoa 1', 'sem-aprovacao', 'pessoa-1'),
  'pessoa-2': curta('pessoa-2', 'Pessoa 2', 'sem-aprovacao', 'pessoa-2'),
  'zumbi-a': curta('zumbi-a', 'Zumbi A', 'sem-aprovacao', 'do-zumbi-a', 'zumbi-a'),
  'zumbi-b': curta('zumbi-b', 'Zumbi B', 'aprovada', 'do-zumbi-b', 'zumbi', 'plano dos humanoides com variações, andamento da fatia 5, 2026-12-27: "aprovo sim"'),
});
