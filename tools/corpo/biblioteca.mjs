/* biblioteca.mjs — o corpo exportado com os movimentos do zumbi, para a página, as imagens e a linha de comando. */
import contrato from '../../procedural/familias/corpo/familia.json' with { type: 'json' };
import { exportarGltf } from '../../modulos/exportador-gltf/src/index.js';
import { receitaDoCorpo } from '../../procedural/familias/corpo/receita.js';
import { executarReceita } from '../../src/autoria/executar-receita.js';
import { escolher, resolver } from '../movimento/biblioteca.mjs';

export const CORPOS = [
  { id: 'neutro', titulo: 'Pessoa comum' }, { id: 'zumbi', titulo: 'Zumbi' },
  { id: 'neutro-longe', titulo: 'Pessoa para longe' }, { id: 'zumbi-longe', titulo: 'Zumbi para longe' },
  { id: 'neutro-rigido', titulo: 'Pessoa em partes' }, { id: 'zumbi-rigido', titulo: 'Zumbi em partes' },
];
/** Os movimentos do primeiro zumbi, com as variantes: os que saem no `.glb`. */
export const DO_ZUMBI = ['parado', 'arrastado', 'trote', 'perseguir', 'golpe'];
export const clipesDoZumbi = (opcoes) => resolver(escolher(DO_ZUMBI), opcoes);

/** Os corpos que levam imagem: os contínuos de perto. */
export const COM_IMAGEM = CORPOS.map((c) => c.id).filter((id) => !/-(longe|rigido)$/.test(id));
/** Com `imagem`, a declaração de uma imagem de cor, o corpo sai com ela no lugar das cores lisas. */
export function exportarCorpo(perfil, resolvidas, { imagem = null } = {}) {
  const receita = receitaDoCorpo({ perfil, imagem }); const { neutro } = executarReceita(receita);
  if (neutro.orfaos?.length) throw new Error(`corpo: a receita de ${perfil} recusou um passo: ${JSON.stringify(neutro.orfaos[0])}`);
  return { neutro, ...exportarGltf({ nome: `corpo-${perfil}`, neutro, materiais: receita.MATERIAIS, esqueleto: receita.ESQUELETO, ossosPorVertice: contrato.parametros.ossosPorVertice.padrao, clipes: resolvidas.map((r) => r.clipe) }) };
}
