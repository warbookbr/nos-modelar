/* receita.js — a receita pronta de um corpo da família: os passos, o esqueleto e as cores. É a entrada de `executarReceita` e de `exportarGltf`. */
import { expandirChamadasDeComposicao } from '../../nucleo/composicoes.js';
import { chamar, criarRegistroDeFamilias } from '../index.js';
import { ESQUELETO_DO_CORPO } from './corpo.js';
import { ROSTO_DO_CORPO } from './perfis.js';
import { ROSTOS } from './rostos.js';

/* as cores de cada corpo; as do rosto dele, em `rostos.js`, valem por cima, e por isso o rosto, o corpo e as mãos têm a mesma pele */
const CORES = {
  neutro: { pele: '#D0A283', orbita: '#A97B62', palpebra: '#BC8D71', orelha: '#BC8D71', olho: '#F1EDE4', iris: '#3C5A66', labio: '#A8655A', boca: '#3A1A18', dente: '#EDE6D6', cabelo: '#4A3328', mecha: '#5C4133', camisa: '#6F8FA8', calca: '#4B5566', sapato: '#3A3431' },
  zumbi: { olho: '#E8DFB4', labio: '#6B5C4F', boca: '#2E1513', dente: '#D9CDA0', osso: '#CFC6A2', cabelo: '#3B352E', mecha: '#5A5145', ferida: '#8E3A32', camisa: '#7B6A58', calca: '#474A4F', sapato: '#38322D' },
};
const coresDo = (qual) => ({ ...CORES[qual], ...ROSTOS[ROSTO_DO_CORPO[qual]].cores });

/** `{ PASSOS, ESQUELETO, MATERIAIS }` do corpo pedido, com os parâmetros da família (`{ perfil: 'zumbi', transicao: 0.8 }`). */
export function receitaDoCorpo(parametros = {}) {
  const familias = criarRegistroDeFamilias(); const chamada = chamar(familias.obter('corpo'), 'corpo', parametros);
  const { passos } = expandirChamadasDeComposicao(familias.registroComposicoes, [chamada]); const usa = passos.filter(([op]) => op === 'material').map(([, a]) => a.usa);
  return { PASSOS: passos, ESQUELETO: ESQUELETO_DO_CORPO, MATERIAIS: Object.fromEntries(usa.map((z) => [z, { cor: coresDo(chamada.argumentos.corpo)[z], aspereza: 0.9, metalicidade: 0 }])) };
}
