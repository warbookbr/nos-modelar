/* panos-do-jogo.js — os panos que saem de conta, um por receita, como o jogo os importa: a cortina do biombo, a toalha dobrada e a enrolada.
   Cada receita ao lado chama `receitaDoPano` com o perfil e a cor. Milímetro; a cortina nasce em y = 0 e desce, as toalhas assentam em y = 0. */
import { chamar, criarRegistroDeFamilias } from '../../../procedural/familias/index.js';
import { expandirChamadasDeComposicao } from '../../../procedural/nucleo/composicoes.js';

const familias = criarRegistroDeFamilias();
const cor = (c) => ({ cor: c, aspereza: 0.9, metalicidade: 0 });
export const MATERIAIS = { 'mod-verde': cor('#5FB3A1'), 'mod-branco': cor('#F4F5F3') };

/** Os passos do pano do `perfil`, todo de `material`. A `faixa`, { alturaM, material }, troca a cor do alto do pano até essa altura. */
export function receitaDoPano({ perfil, material, faixa }) {
  const chamada = chamar(familias.obter('tecido'), 'pano', { perfil });
  const { passos } = expandirChamadasDeComposicao(familias.registroComposicoes, [chamada]);
  return [...passos, ['material', { sel: { grupo: 'pano' }, usa: material }],
    ...(faixa ? [['material', { sel: { grupo: 'pano', onde: { extremo: { eixo: 'y', lado: 'max', tol: faixa.alturaM } } }, usa: faixa.material }]] : [])];
}
