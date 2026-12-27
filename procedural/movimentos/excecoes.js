/* excecoes.js — o que um clipe aprovado pela pessoa passa do limite de uma medida, por clipe e osso, até o número escrito.
 *
 * A exceção vale só para a medida e a junta que ela nomeia e só até `ate`: se o clipe piorar, ou outra junta passar, ele é recusado.
 * A que deixa de ser usada reprova no teste. Em todas o tornozelo é levado pelo apoio do pé, e não por um giro escolhido. */
const junta = (osso, ate, motivo) => ({ medida: 'limiteDeJunta', osso, ate, motivo });
const NO_PASSO = 'o tornozelo dobra além do limite no meio do apoio, quando o corpo baixo passa sobre o pé; aprovado em palitos em 2026-12-26';
const NO_CHAO = 'o joelho desce para a frente com a ponta do pé no chão enquanto o corpo cai; aprovado em palitos em 2026-12-26';

export const EXCECOES = {
  'trote-c': [junta('pe.E/flexao', 7.6, NO_PASSO), junta('pe.D/flexao', 4.5, NO_PASSO)],
  'perseguir-c': [junta('pe.D/flexao', 3.1, NO_PASSO)],
  'golpe-c': [junta('pe.E/flexao', 2.1, 'o bote dobra o tornozelo da frente com o pé inteiro no chão; aprovado em palitos em 2026-12-26')],
  'queda-a': [junta('pe.E/flexao', 5.8, NO_CHAO), junta('pe.D/flexao', 6.9, NO_CHAO)],
  'queda-b': [junta('pe.E/flexao', 8.1, NO_CHAO)],
  'queda-c': [junta('pe.D/flexao', 18.5, NO_CHAO), junta('pe.D/torcao', 3, NO_CHAO)],
};
