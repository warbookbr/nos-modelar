/* mesa-do-jogo.js — as mesas e escrivaninhas do jogo feitas pela família `mesa`: cada receita ao lado chama `receitaDaMesa` com o perfil, as
   cores, com o nome dos materiais do jogo, e os nomes que as partes têm na peça do jogo. Frente em +z, chão em y = 0; o fundo fica em z = 0
   quando o perfil encosta na parede, e o meio do tampo em z = 0 nos outros. */
import { chamar, criarRegistroDeFamilias } from '../../../procedural/familias/index.js';
import { expandirChamadasDeComposicao } from '../../../procedural/nucleo/composicoes.js';
import { MESA } from '../../../procedural/familias/mesa/index.js';

const familias = criarRegistroDeFamilias({ familias: [MESA] });
const CORES = {
  madeira: '#9A6A42', 'madeira-clara': '#C9A06C', 'madeira-escura': '#6B4630', 'metal-escuro': '#4A4440', 'metal-claro': '#D9DAD5', cinza: '#A9A79F',
  'mod-aco': '#CDD5D9', 'mod-branco': '#F4F5F3', 'mod-cinza': '#B4BCC2', 'mod-grafite': '#3C434B', 'mod-madeira': '#D9B98C', 'lux-dourado': '#C9A35B', 'lux-marmore': '#ECEAE6',
};

/* o nome da parte no jogo: `nomes` é uma lista de [começo ou nome da família, nome no jogo] */
const renomear = (passos, nomes) => passos.map(([op, a]) => {
  const de = (n) => (Object.hasOwn(nomes, n) ? nomes[n] : n);
  if (op === 'parte') return [op, { ...a, nome: de(a.nome) }];
  return a.sel?.grupo ? [op, { ...a, sel: { ...a.sel, grupo: de(a.sel.grupo) } }] : [op, a];
});

/** `{ PASSOS, MATERIAIS }` da mesa de `parametros`. `cores` liga o começo do nome da parte no jogo ao material; vale o começo mais comprido, e '' é o
    resto. `nomes` troca o nome de parte da família pelo da peça do jogo, e `tons` troca a cor de um material. */
export function receitaDaMesa(parametros, cores, { nomes = {}, tons = {} } = {}) {
  const { passos: daFamilia } = expandirChamadasDeComposicao(familias.registroComposicoes, [chamar(familias.obter('mesa'), 'mesa', parametros)]);
  const passos = renomear(daFamilia, nomes);
  const corDe = (nome) => cores[Object.keys(cores).filter((c) => nome.startsWith(c)).sort((a, b) => b.length - a.length)[0]];
  const partes = passos.filter(([op]) => op === 'parte').map(([, a]) => a.nome);
  return {
    PASSOS: [...passos, ...partes.map((nome) => ['material', { sel: { grupo: nome }, usa: corDe(nome) }])],
    MATERIAIS: Object.fromEntries([...new Set(partes.map(corDe))].map((m) => [m, { cor: tons[m] ?? CORES[m], aspereza: /^(mod-aco|metal|lux-dourado)/.test(m) ? 0.4 : 0.9, metalicidade: 0 }])),
  };
}
