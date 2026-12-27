/* primeiro-zumbi.mjs — a página do primeiro zumbi: o Zumbi B pintado com os treze movimentos aprovados e, ao lado, os candidatos de `procedural/movimentos/ajustes.json`. */
import { createHash } from 'node:crypto';
import { clipesDoZumbi, exportarCorpo } from './biblioteca.mjs';
import { lerSalva } from './fichas.mjs';
import { empacotar } from './pagina.mjs';

export const SUFIXO_DO_NOVO = '~novo';
/* o que a pessoa lê sobre cada candidato, e de onde ele se vê melhor */
const DIZ = {
  'arrastado-a': ['O braço esquerdo dele fica um pouco mais afastado, para a mão não entrar na perna.', 'frente'],
  'arrastado-b': ['O braço direito dele fica um pouco mais afastado, para a mão não entrar na perna.', 'frente'],
  'arrastado-c': ['Os dois braços ficam mais afastados, para as mãos não entrarem nas pernas nem uma na outra.', 'frente'],
  'trote-c': ['O braço direito dele fica bem mais afastado, para a mão não entrar na perna.', 'frente'],
  'golpe-a': ['Depois de bater, ele volta mais depressa: o golpe inteiro passa de 1,55 para 1,2 segundo. A batida é a mesma.', 'tres'],
  'golpe-b': ['Depois de bater, ele volta mais depressa (de 1,55 para 1,2 segundo), e o braço direito se afasta para não entrar na perna.', 'tres'],
  'golpe-c': ['Depois do bote, ele volta mais depressa (de 1,6 para 1,2 segundo), e os braços se abrem um pouco para uma mão não entrar na outra.', 'frente'],
};
const NOMES = { parado: 'Parado', arrastado: 'Andar arrastado', trote: 'Andar rápido', perseguir: 'Correr atrás', golpe: 'Golpe' };

export async function montarPrimeiroZumbi(repo) {
  const antes = clipesDoZumbi(), depois = clipesDoZumbi({ candidatos: true });
  const novos = depois.filter((r, i) => r.sha256 !== antes[i].sha256).map((r) => ({ ...r, clipe: { ...r.clipe, id: `${r.clipe.id}${SUFIXO_DO_NOVO}` } }));
  const { bytes } = exportarCorpo('zumbi', [...antes, ...novos], { imagem: { gerador: 'personagem', ficha: lerSalva('zumbi-b') } });
  const movimentos = antes.map((r) => ({ id: r.clipe.id, titulo: r.grupo.variantes.length > 1 ? `${NOMES[r.grupo.id]} ${r.letra}` : NOMES[r.grupo.id], repete: r.clipe.repete, velocidade: r.clipe.velocidade[2] }));
  const mudados = novos.map((r) => { const id = r.clipe.id.slice(0, -SUFIXO_DO_NOVO.length); const [diz, vista] = DIZ[id] ?? ['Versão nova deste movimento.', 'frente']; return { id, diz, vista }; });
  return empacotar(repo, 'tools/corpo/pagina-do-zumbi', { versao: createHash('sha256').update(bytes).digest('hex').slice(0, 8), movimentos, mudados, glb: Buffer.from(bytes).toString('base64') });
}
