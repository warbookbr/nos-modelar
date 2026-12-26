/* cadeira-giratoria-do-jogo.js — as cadeiras de coluna do jogo feitas pela família `cadeira-giratoria`: cada receita ao lado chama
   `receitaDaCadeira` com o perfil e as cores, com o nome dos materiais do jogo. A coluna em x = 0 e z = 0, frente em +z, chão em y = 0.
   O assento de concha e o encosto de tela têm dois tons na mesma parte, e o segundo é dado pelas faces que a família marca. */
import { CADEIRA_GIRATORIA } from '../../../procedural/familias/cadeira-giratoria/index.js';
import { cadeiraGiratoria } from '../../../procedural/familias/cadeira-giratoria/cadeira-giratoria.js';
import { chamar, criarRegistroDeFamilias } from '../../../procedural/familias/index.js';
import { expandirChamadasDeComposicao } from '../../../procedural/nucleo/composicoes.js';
import { conferirParametros } from '../../../src/autoria/chamar-familia.js';
import { executarReceita } from '../../../src/autoria/executar-receita.js';

const familias = criarRegistroDeFamilias({ familias: [CADEIRA_GIRATORIA] });
const CORES = {
  preto: '#2E2C2B', 'metal-escuro': '#4A4440', 'metal-claro': '#D9DAD5', 'tecido-azul': '#5B7FA6', 'tecido-vermelho': '#B5523F',
  'mod-grafite': '#3C434B', 'mod-azul': '#3F7FB5', 'mod-aco': '#CDD5D9', 'lux-couro': '#6A4431', 'lux-dourado': '#C9A35B',
};
const material = (nome) => ({ cor: CORES[nome], aspereza: /^(mod-aco|metal|lux-dourado)/.test(nome) ? 0.4 : 0.9, metalicidade: 0 });
const meio = (pontos) => [0, 1, 2].map((e) => (pontos.reduce((s, p) => s + p[e], 0) / pontos.length).toFixed(6)).join(' ');

/** `{ PASSOS, MATERIAIS }` da cadeira de `parametros`. `cores` liga o começo do nome da parte ao material; vale o começo mais comprido,
    e '' é o resto. `segundo` é o material das faces do segundo tom. */
export function receitaDaCadeira(parametros, cores, segundo) {
  const { passos } = expandirChamadasDeComposicao(familias.registroComposicoes, [chamar(familias.obter('cadeira-giratoria'), 'cadeira', parametros)]);
  const corDe = (nome) => cores[Object.keys(cores).filter((c) => nome.startsWith(c)).sort((a, b) => b.length - a.length)[0]];
  const partes = passos.filter(([op]) => op === 'parte').map(([, a]) => a.nome);
  const PASSOS = [...passos, ...partes.map((nome) => ['material', { sel: { grupo: nome }, usa: corDe(nome) }])];
  const MATERIAIS = Object.fromEntries([...new Set(partes.map(corDe))].map((m) => [m, material(m)]));
  const marcadas = cadeiraGiratoria(conferirParametros(CADEIRA_GIRATORIA.contrato, parametros)).filter((q) => q.tom2);
  if (!marcadas.length) return { PASSOS, MATERIAIS };
  if (!segundo) throw new Error('receitaDaCadeira: esta cadeira tem dois tons; dê o material das faces do segundo');
  /* a face é achada pelo meio dos cantos dela */
  const { neutro } = executarReceita({ PASSOS: passos, MATERIAIS: {}, PARAMS: {}, TOPO: {}, ALIASES: [] }, { registroOperacoes: familias.registroOperacoes });
  const idDe = new Map([...neutro.F.values()].map((f) => [`${f.parte} ${meio(f.vs.map((v) => neutro.V.get(v)))}`, f.id]));
  const f = marcadas.flatMap((q) => q.tom2.map((i) => idDe.get(`${q.nome} ${meio(q.faces[i].map((k) => q.vertices[k].map((c) => c / 1000)))}`)));
  return { PASSOS: [...PASSOS, ['material', { sel: { f }, usa: segundo }]], MATERIAIS: { ...MATERIAIS, [segundo]: material(segundo) } };
}
