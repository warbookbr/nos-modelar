/* anatomia.js — até onde vai cada junta de uma pessoa, e como medir isso no `palito-humanoide`. A conta é a de `modulos/movimento/`.
 *
 * Fica ao lado do esqueleto, e não nele, porque o sha256 aprovado dos clipes inclui os limites que ele grava. Onde a tabela e o
 * esqueleto discordam (no punho, muito), vale a tabela. No punho os nomes dos eixos do esqueleto estão trocados: `lado` é a dobra para
 * a palma e `flexao` é a ida para o polegar. Aqui o que se mede é o gesto, e o nome do eixo não entra.
 *
 * Todo número traz a fonte ou a marca de suposição. CDC: média de 20 a 44 anos (o maior entre homem e mulher) mais 1,645 desvio, o que
 * estima o percentil 95. FAA: o maior percentil 95 publicado entre os sexos. */

export const FONTES = {
  CDC: 'CDC, amplitude das juntas, https://archive.cdc.gov/www_cdc_gov/ncbddd/jointrom/index.html; zeros, posições e desvios no protocolo https://stacks.cdc.gov/view/cdc/153156/cdc_153156_DS1.pdf',
  FAA: 'FAA, Human Factors Design Standard, cap. 14, quadro 14.3.3.2.1 (cita a NASA-STD-3000A; não diz se a medida é ativa ou passiva), https://hf.tc.faa.gov/hfds/download-hfds/hfds_pdfs/Ch14_Anthropometry_and_biomechanics_Oct2009.pdf',
  'PubMed 30321953': 'tornozelo com peso, só o resumo de busca, https://pubmed.ncbi.nlm.nih.gov/30321953/',
  'Troke + Pan': 'lombar (Troke 2005, https://research.brighton.ac.uk/en/publications/a-new-comprehensive-normative-database-of-lumbar-spine-ranges-of-/) somada à torácica (Pan 2018, https://katalog.lib.cas.cz/KNAV/EdsRecord/edsair,edsair.doi.dedup.....92522575c6eb310c675b4be74eb75b12), só os resumos de busca',
  McClure: 'McClure 2001, figuras 3 e 4, e o total de van der Helm e Pronk 1995 em 180, na tabela do mesmo artigo, https://pages.uoregon.edu/biomech/obl/articles/2001_mcclure_jses2001.pdf',
};

/* SUPOSIÇÃO de todo teto do CDC: o desvio publicado é o de 2 a 69 anos, o único da página, e não o da faixa de 20 a 44. */
const cdc = (media, desvio) => ({ graus: Math.round((media + 1.645 * desvio) * 10) / 10, fonte: 'CDC', media, desvio, suposicao: 'desvio de 2 a 69 anos' });
const faa = (graus) => ({ graus, fonte: 'FAA' });
const fraco = (graus, fonte, suposicao) => ({ graus, fonte, suposicao, fraco: true });
const soResumo = 'soma de valores centrais de dois estudos lidos só em resumo, sem dispersão';

export const TETOS = {
  'ombro: braço à frente e acima': cdc(172.0, 8.78),
  'ombro: braço para trás': faa(87.9),
  'braço: torção para fora': faa(96.7),
  'braço: torção para dentro': faa(130.9),
  'cotovelo: dobra': cdc(150.0, 6.43),
  'cotovelo: passa do reto': cdc(4.7, 4.85),
  'punho: para a palma': faa(98.1),
  'punho: para as costas': faa(78.0),
  'punho: para o polegar': faa(36.7),
  'punho: para o mindinho': faa(47.9),
  'quadril: coxa à frente': cdc(133.8, 8.59),
  'quadril: coxa para trás': cdc(18.1, 7.72),
  'quadril: coxa aberta': faa(55.9),
  'joelho: dobra': cdc(141.9, 8.42),
  'joelho: passa do reto': cdc(1.6, 2.95),
  'tornozelo: ponta para cima': cdc(13.8, 7.19),
  /* o CDC mede sem peso; no pé apoiado o corpo empurra a canela */
  'tornozelo: ponta para cima, pé apoiado': fraco(52, 'PubMed 30321953', 'é o MAIOR valor de um estudo (faixa de 8 a 52), e não um percentil'),
  'tornozelo: ponta para baixo': cdc(62.1, 9.9),
  'pescoço e cabeça: para a frente': faa(84.4),
  'pescoço e cabeça: para trás': faa(103),
  'pescoço e cabeça: de lado': faa(77.2),
  'pescoço e cabeça: virar': faa(109),
  'tronco: para a frente': fraco(73 + 21, 'Troke + Pan', soResumo),
  'tronco: para trás': fraco(29 + 13, 'Troke + Pan', `${soResumo}; os 13 aparecem em um resumo só`),
  'tronco: de lado': fraco(28 + 26, 'Troke + Pan', `${soResumo}; não ficou claro se os 26 são por lado`),
  'tronco: virar': fraco(7 + 40, 'Troke + Pan', `${soResumo}; não ficou claro se os 40 são por lado`),
};

export const SEM_FONTE = ['quadril: torção', 'quadril: coxa fechada', 'tornozelo: virar a sola', 'tornozelo: torção', 'clavícula: adiante ou atrás', 'torção do antebraço (o esqueleto não tem o eixo)'];

/* A folga de um teto: o erro do goniômetro e o da conta. SUPOSIÇÃO: a mesma tolerância que o módulo dá ao limite de junta. */
export const FOLGA = 2;

/* O ombro. Cada linha: braço no tórax, clavícula e escápula de uma pessoa, em graus desde o repouso, na subida (McClure, LIDAS NO
 * GRÁFICO, com erro de cerca de 1 grau, média dos dois planos, 8 pessoas em movimento lento). SUPOSIÇÃO: a clavícula do repouso do
 * esqueleto é a de uma pessoa com o braço pendurado. */
export const CURVA_DO_OMBRO = [[0, 0, 0], [30, 0, 2], [60, 1.5, 10], [90, 4.2, 20], [120, 7.3, 32], [135, 8.7, 39], [150, 9.6, 48], [180, 10, 60]];
export const OMBRO = {
  curva: CURVA_DO_OMBRO,
  /* SUPOSIÇÃO: o centro da junta do braço fica 40 mm abaixo da ponta da clavícula, em torno da qual a escápula gira */
  abaixo: 0.04,
  /* dois desvios entre pessoas: o erro-padrão da figura é cerca de 1,1 em 8 pessoas, o que dá desvio de 3,1 */
  folga: 6,
  /* abaixo disto o esperado (até 5) é menor que a folga, e a medida não distingue nada */
  julgaDe: 90,
  /* SUPOSIÇÃO: o ritmo foi medido à frente e no plano da escápula; com o braço para trás além disto não se julga */
  atrasAte: 30,
};
/* Perto da vertical a torção do braço não tem zero definido: chegar de frente ou de lado dá zeros opostos. O estudo mede a 90. */
export const TORCAO_ATE = 120;
/* Onde o ângulo do braço à frente dá a volta: no meio entre o teto de cima (186) e o de trás (88). */
export const CORTE_DO_BRACO = -131;

const K = Math.SQRT1_2, FRENTE = [0, 0, 1], TRAS = [0, 0, -1], BAIXO = [0, -1, 0], CIMA = [0, 1, 0];
/* No tronco: flexão é cair para a frente, `lado` é cair para a esquerda, e torção é virar para a esquerda. */
const TRONCO = { flexao: [1, 0, 0], lado: [0, 0, -1], torcao: [0, 1, 0] };

/* Um lado: `s` é +1 no esquerdo. Os vetores a 45 graus são os do repouso do esqueleto, com os braços abertos, a palma para o corpo e o
 * polegar para a frente. SUPOSIÇÃO do punho: sem torção de antebraço, a mão é julgada como a malha a mostra. */
function doLado(L, s) {
  const n = (x) => `${x}.${L}`, fora = [s, 0, 0];
  const braco = { de: n('braco'), ate: n('antebraco'), ref: 'torax', baixo: BAIXO, frente: FRENTE, fora, corte: CORTE_DO_BRACO };
  return [
    { tipo: 'levantar', lado: L, ...braco, tetos: { frente: 'ombro: braço à frente e acima', tras: 'ombro: braço para trás' } },
    { tipo: 'torcer', lado: L, ...braco, dobra: FRENTE, sinal: s, julgaAte: TORCAO_ATE, tetos: { dentro: 'braço: torção para dentro', fora: 'braço: torção para fora' } },
    { tipo: 'dobrar', lado: L, de: n('braco'), meio: n('antebraco'), ate: n('mao'), para: FRENTE, tetos: { dobra: 'cotovelo: dobra', passa: 'cotovelo: passa do reto' } },
    {
      tipo: 'inclinar', lado: L, osso: n('mao'), ref: n('antebraco'), vetor: [s * K, -K, 0], zero: [s * K, -K, 0], para: [-s * K, -K, 0], desvio: FRENTE,
      tetos: { para: 'punho: para a palma', contra: 'punho: para as costas', desvio: 'punho: para o polegar', oposto: 'punho: para o mindinho' },
    },
    { tipo: 'direcao', lado: L, de: n('coxa'), ate: n('canela'), ref: 'quadril', baixo: BAIXO, frente: FRENTE, fora, tetos: { frente: 'quadril: coxa à frente', tras: 'quadril: coxa para trás', aberta: 'quadril: coxa aberta' } },
    { tipo: 'dobrar', lado: L, de: n('coxa'), meio: n('canela'), ate: n('pe'), para: TRAS, tetos: { dobra: 'joelho: dobra', passa: 'joelho: passa do reto' } },
    {
      tipo: 'apontar', lado: L, de: n('canela'), osso: n('pe'), vetor: FRENTE, apoio: n('pe'),
      tetos: { acima: { solto: 'tornozelo: ponta para cima', apoiado: 'tornozelo: ponta para cima, pé apoiado' }, abaixo: 'tornozelo: ponta para baixo' },
    },
  ];
}
const somado = (nome, de, ate) => ({
  tipo: 'somar', lado: '', de, ate, eixos: TRONCO,
  tetos: { frente: `${nome}: para a frente`, tras: `${nome}: para trás`, lado: `${nome}: de lado`, virar: `${nome}: virar` },
});

export const ANATOMIA_HUMANOIDE = {
  formato: 'modelar.anatomia@1',
  esqueleto: 'palito-humanoide',
  folga: FOLGA,
  tetos: TETOS,
  medidas: [...doLado('E', 1), ...doLado('D', -1), somado('pescoço e cabeça', 'torax', 'cabeca'), somado('tronco', 'quadril', 'torax')],
  acompanhamentos: [['E', 1], ['D', -1]].map(([L, s]) => ({
    nome: 'clavícula', lado: L, de: `ombro.${L}`, ate: `braco.${L}`, ref: 'torax', cima: CIMA,
    membro: { nome: 'braço', de: `braco.${L}`, ate: `antebraco.${L}` }, baixo: BAIXO, frente: FRENTE, fora: [s, 0, 0], corte: CORTE_DO_BRACO, ...OMBRO,
  })),
};
