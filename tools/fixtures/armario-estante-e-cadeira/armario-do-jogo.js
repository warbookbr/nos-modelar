/* armario-do-jogo.js — os móveis do jogo feitos pela família `armario`: cada receita ao lado chama `receitaDoArmario` com os parâmetros, as cores por
   começo de nome da parte, com o nome dos materiais do jogo, e a troca dos nomes da família pelos da peça do jogo. Origem no centro da base, costas em z = 0,
   frente em +z. */
import { ARMARIO } from '../../../procedural/familias/armario/index.js';
import { chamar, criarRegistroDeFamilias } from '../../../procedural/familias/index.js';
import { expandirChamadasDeComposicao } from '../../../procedural/nucleo/composicoes.js';

const familias = criarRegistroDeFamilias({ familias: [ARMARIO] });
/* os tons do jogo; `branco` e `madeira-clara` têm um segundo tom em algumas peças, que a receita passa em `tons` */
const CORES = {
  amarelo: '#E0B04A', branco: '#F2EFE6', cela: '#7E878C', cinza: '#A9A79F', 'janela-carro': '#3A4A5A', luz: '#FFE9B0', 'lux-dourado': '#C9A35B', 'lux-marmore': '#ECEAE6',
  'lux-nogueira': '#7A5238', 'lux-preto': '#262A2F', madeira: '#9A6A42', 'madeira-clara': '#C99A66', 'madeira-escura': '#6B4630', 'metal-claro': '#D9DAD5',
  'metal-escuro': '#4A4440', 'mod-aco': '#CDD5D9', 'mod-branco': '#F4F5F3', 'mod-cinza': '#B4BCC2', 'mod-grafite': '#3C434B', 'mod-madeira': '#D9B98C',
  'mod-verde': '#5FB3A1', 'tecido-azul': '#5B7FA6', vidro: '#8FB6C4',
};

/** `{ PASSOS, MATERIAIS }` do móvel de `parametros`. `cores` liga o começo do nome da parte ao material (vale o começo mais comprido, e '' é o resto) ou é
    uma função do nome; `nomear` troca o nome da família pelo da peça. */
export function receitaDoArmario(parametros, cores, { nomear = (nome) => nome, tons = {} } = {}) {
  const { passos } = expandirChamadasDeComposicao(familias.registroComposicoes, [chamar(ARMARIO, 'armario', parametros)]);
  const corDe = typeof cores === 'function' ? cores : (nome) => cores[Object.keys(cores).filter((c) => nome.startsWith(c)).sort((a, b) => b.length - a.length)[0]];
  const comNome = passos.map(([op, a]) => (op === 'parte' ? [op, { ...a, nome: nomear(a.nome) }] : op === 'solido' ? [op, { ...a, sel: { grupo: nomear(a.sel.grupo) } }] : [op, a]));
  const partes = comNome.filter(([op]) => op === 'parte').map(([, a]) => a.nome);
  return {
    PASSOS: [...comNome, ...partes.map((nome) => ['material', { sel: { grupo: nome }, usa: corDe(nome) }])],
    MATERIAIS: Object.fromEntries([...new Set(partes.map(corDe))].map((m) => [m, { cor: tons[m] ?? CORES[m], aspereza: 0.68, metalicidade: 0.12 }])),
  };
}
