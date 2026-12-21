/* tecnicas-de-parte.js — os nomes de técnica que o campo `tecnicas` de uma parte do PLANO aceita.
 *
 * É a fonte única da lista: o normalizador do PLANO a cobra, e a tabela "As técnicas" de `docs/modelar/cerebro/README.md`, onde cada
 * nome diz para que serve, é conferida contra ela por `tools/cerebro/lugar.test.mjs`. Nome novo entra nos dois com a aprovação da
 * pessoa. A ordem é a da tabela. */

export const TECNICAS_DE_PARTE = Object.freeze([
  'primitivas', 'extrusao', 'revolucao', 'intersecao-pelas-vistas', 'perfil-varrido', 'chapa-de-lataria', 'familia', 'acabamento',
  'embutido-rente', 'arranjo', 'subdivisao',
]);
