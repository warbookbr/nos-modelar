/* biblioteca.mjs — o corpo exportado com os movimentos do zumbi, para a página, as imagens e a linha de comando. */
import contrato from '../../procedural/familias/corpo/familia.json' with { type: 'json' };
import { ESQUELETO_DO_CORPO } from '../../procedural/familias/corpo/corpo.js';
import { exportarGltf } from '../../modulos/exportador-gltf/src/index.js';
import { receitaDoCorpo } from '../../procedural/familias/corpo/receita.js';
import { executarReceita } from '../../src/autoria/executar-receita.js';
import { escolher, resolver } from '../movimento/biblioteca.mjs';
import { CORES_DO_CORPO } from '../../procedural/familias/corpo/perfis.js';
import { lerBase2 } from './base-2.mjs';
import { comMusculos } from '../../procedural/familias/corpo/musculos.js';

export const CORPOS = [
  { id: 'neutro', titulo: 'Pessoa comum' }, { id: 'zumbi', titulo: 'Zumbi' },
  { id: 'neutro-longe', titulo: 'Pessoa para longe' }, { id: 'zumbi-longe', titulo: 'Zumbi para longe' },
  { id: 'neutro-rigido', titulo: 'Pessoa em partes' }, { id: 'zumbi-rigido', titulo: 'Zumbi em partes' },
];
/** Os movimentos do primeiro zumbi, com as variantes: os que saem no `.glb`. */
export const DO_ZUMBI = ['parado', 'arrastado', 'trote', 'correr', 'golpe'];
export const clipesDoZumbi = (opcoes) => resolver(escolher(DO_ZUMBI), opcoes);
/** Todos os movimentos da biblioteca que são do esqueleto do corpo, que é o que a conferência mede: o que entra lá entra aqui. */
export const clipesDoCorpo = (opcoes) => resolver(escolher([]), opcoes).filter((r) => r.grupo.esqueleto === ESQUELETO_DO_CORPO.id);
/** Os que ficam fora, com o motivo. */
export const foraDoCorpo = () => escolher([]).filter((v) => v.grupo.esqueleto !== ESQUELETO_DO_CORPO.id).map((v) => [v.movimento.id, `é do esqueleto '${v.grupo.esqueleto}', e não do corpo`]);

/** Os corpos que levam imagem: os contínuos de perto. */
export const COM_IMAGEM = CORPOS.map((c) => c.id).filter((id) => !/-(longe|rigido)$/.test(id));
/** Com `imagem`, a declaração de uma imagem de cor, o corpo sai com ela no lugar das cores lisas. */
export function exportarCorpo(perfil, resolvidas, { imagem = null } = {}) {
  const receita = receitaDoCorpo({ perfil, imagem }); const { neutro } = executarReceita(receita);
  if (neutro.orfaos?.length) throw new Error(`corpo: a receita de ${perfil} recusou um passo: ${JSON.stringify(neutro.orfaos[0])}`);
  return { neutro, ...exportarGltf({ nome: `corpo-${perfil}`, neutro, materiais: receita.MATERIAIS, esqueleto: receita.ESQUELETO, ossosPorVertice: contrato.parametros.ossosPorVertice.padrao, clipes: resolvidas.map((r) => r.clipe) }) };
}

/** Uma versão da base 2 (`base2-alto`, `-medio`, `-leve`) em .glb, com as cores da pessoa comum. As normais e os vincos gravados não vão: o exportador calcula as dele. */
export function exportarBase2(nome, resolvidas) {
  const { esqueleto, malha } = lerBase2(nome);
  const neutro = { V: new Map(malha.vertices.map((p, i) => [i, p.map((x) => x / 1000)])), F: new Map(malha.faces.map((vs, i) => [i, { vs, parte: 'corpo', material: malha.zonas[i], liso: true }])), pesos: new Map(malha.pesos.map((w, i) => [i, w])) };
  const materiais = Object.fromEntries([...new Set(malha.zonas)].map((z) => [z, { cor: CORES_DO_CORPO.neutro[z], aspereza: 0.9, metalicidade: 0 }]));
  return exportarGltf({ nome: `corpo-${nome}`, neutro, materiais, esqueleto, ossosPorVertice: Math.max(...malha.pesos.map((w) => w.size)), clipes: resolvidas.map((r) => comMusculos(r.clipe, esqueleto)) });
}
