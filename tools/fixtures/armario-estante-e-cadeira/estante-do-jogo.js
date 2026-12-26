/* estante-do-jogo.js — as estantes e prateleiras do jogo feitas pela família `estante`: cada receita ao lado chama `receitaDaEstante`
   com o perfil, as cores, com o nome dos materiais do jogo, e os nomes que as partes têm na peça do jogo. Frente em +z, chão em
   y = 0 e as costas em z = 0, encostadas na parede. */
import { chamar, criarRegistroDeFamilias } from '../../../procedural/familias/index.js';
import { expandirChamadasDeComposicao } from '../../../procedural/nucleo/composicoes.js';
import { ESTANTE } from '../../../procedural/familias/estante/index.js';

const familias = criarRegistroDeFamilias({ familias: [ESTANTE] });
const CORES = {
  madeira: '#9A6A42', 'madeira-clara': '#C9A06C', 'madeira-escura': '#6B4630', 'metal-escuro': '#4A4440', 'metal-claro': '#D9DAD5', cinza: '#A9A79F',
  branco: '#F2EFE6', 'tecido-verde': '#7C9A6A', 'rotulo-verde': '#7FB07A', 'mod-grafite': '#3C434B', 'mod-madeira': '#D9B98C',
};

/** Os nomes numerados de uma série de partes: `serie('nivel', 'prateleira', 1)` dá `{ nivel1: 'prateleira1', … }`, até o máximo de níveis. */
export const serie = (daFamilia, noJogo, comeco) => Object.fromEntries(Array.from({ length: ESTANTE.contrato.parametros.niveis.maximo }, (_, k) => [`${daFamilia}${k + 1}`, `${noJogo}${k + comeco}`]));

const renomear = (passos, nomes) => passos.map(([op, a]) => {
  const de = (n) => (Object.hasOwn(nomes, n) ? nomes[n] : n);
  if (op === 'parte') return [op, { ...a, nome: de(a.nome) }];
  return a.sel?.grupo ? [op, { ...a, sel: { ...a.sel, grupo: de(a.sel.grupo) } }] : [op, a];
});

/** `{ PASSOS, MATERIAIS }` da estante de `parametros`. `cores` liga o começo do nome da parte no jogo ao material; vale o começo mais
    comprido, e '' é o resto. `nomes` troca o nome de parte da família pelo da peça do jogo. */
export function receitaDaEstante(parametros, cores, { nomes = {} } = {}) {
  const { passos: daFamilia } = expandirChamadasDeComposicao(familias.registroComposicoes, [chamar(familias.obter('estante'), 'estante', parametros)]);
  const passos = renomear(daFamilia, nomes);
  const corDe = (nome) => cores[Object.keys(cores).filter((c) => nome.startsWith(c)).sort((a, b) => b.length - a.length)[0]];
  const partes = passos.filter(([op]) => op === 'parte').map(([, a]) => a.nome);
  return {
    PASSOS: [...passos, ...partes.map((nome) => ['material', { sel: { grupo: nome }, usa: corDe(nome) }])],
    MATERIAIS: Object.fromEntries([...new Set(partes.map(corDe))].map((m) => [m, { cor: CORES[m], aspereza: /^metal/.test(m) ? 0.4 : 0.9, metalicidade: 0 }])),
  };
}
