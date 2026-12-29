/* corpo.js — dos parâmetros da família à malha: o corpo contínuo no nível 1 e o de partes rígidas no nível 0, em milímetro, com o chão em y = 0 e a frente em +z. */
import { ESQUELETO_DO_CORPO } from './esqueleto.js';
import { PERFIS } from './perfis.js';
import { SO_DE_PERTO, corpoDoPerfil, corpoRigidoDoPerfil } from './cabeca-no-corpo.js';
import { defeitoDasOpcoes } from './tubos.js';

export { ESQUELETO_DO_CORPO };
const guardados = new Map(); let feitas = 0;
/** Quantas malhas este processo já gerou. A importação da família não gera nenhuma. */
export const malhasFeitas = () => feitas;
/** A malha pelos parâmetros completos da família. A última de cada pedido fica guardada, porque a receita e a semente pedem a mesma, e sai uma cópia dela. */
export function corpo({ corpo: qual, nivel, transicao, ossosPorVertice, detalhe = 'perto', imagem = 'sem', ...resto }) {
  const defeito = Object.keys(resto).length ? `a opção '${Object.keys(resto)[0]}' não existe; existem: corpo, nivel, transicao, ossosPorVertice, detalhe, imagem` : defeitoDasOpcoes({ transicao, ossosPorVertice }, ['transicao', 'ossosPorVertice']);
  if (defeito) throw new Error(`corpo: ${defeito}`);
  if (!Object.hasOwn(PERFIS, qual)) throw new Error(`corpo: o corpo '${qual}' não existe; existem: ${Object.keys(PERFIS).join(', ')}`);
  if (nivel !== 0 && nivel !== 1) throw new Error(`corpo: o nível ${nivel} não existe; use 0 (em partes) ou 1 (contínuo)`);
  if (!['perto', 'longe'].includes(detalhe)) throw new Error(`corpo: o detalhe '${detalhe}' não existe; use perto ou longe`);
  if (!['sem', 'com'].includes(imagem)) throw new Error(`corpo: a imagem '${imagem}' não existe; use sem ou com`);
  const comImagem = imagem === 'com'; if (comImagem && (nivel === 0 || detalhe === 'longe')) throw new Error(`corpo: ${SO_DE_PERTO}`);
  const chave = JSON.stringify([qual, nivel, transicao, ossosPorVertice, detalhe, imagem]);
  if (!guardados.has(chave)) {
    if (guardados.size >= 16) guardados.delete(guardados.keys().next().value);
    feitas += 1; guardados.set(chave, nivel === 0 ? corpoRigidoDoPerfil(PERFIS[qual], ESQUELETO_DO_CORPO, { detalhe }) : corpoDoPerfil(PERFIS[qual], ESQUELETO_DO_CORPO, { transicao, ossosPorVertice, detalhe, imagem: comImagem }));
  }
  return structuredClone(guardados.get(chave));
}
const unicos = (l) => [...new Set(l.filter(Boolean))].sort();
/** As zonas de aparência, os ângulos de sombreado e, no nível 0, os ossos que têm peça, lidos da malha: é com o que `grupos.js` declara que se compara. Não dependem da transição nem do teto de ossos. */
export function gruposDoCorpo(qual, nivel, detalhe) {
  const m = corpo({ corpo: qual, nivel, transicao: 1, ossosPorVertice: 2, detalhe }); return { zonas: unicos(m.zonas), vincos: unicos(m.vincos), ossos: unicos(m.ossosDasFaces) };
}
