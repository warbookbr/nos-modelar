/* todos-os-perfis.mjs — a versão pedida em todos os perfis do gerador: o que sai, o que sai com defeito e o que quebra. `node todos-os-perfis.mjs [versão] [perfis]`. */
import { CONTRATO_LIDO } from '../../../../procedural/familias/carro-lowpoly/index.js';
import { abertas, contatos, medidasFinais } from './medir.mjs';
import { versao } from './versoes.mjs';

const [qual = 'intermediaria', quais] = process.argv.slice(2);
for (const perfil of quais?.split(',') ?? Object.keys(CONTRATO_LIDO.perfis)) {
  try {
    const c = versao(qual, { perfil }); const { A } = c.E;
    const pedidas = [A.zFrente - A.zTras, 2 * A.meiaLargura, A.altura];
    const { soltas, pares } = contatos(c.pecas);
    console.log(`${perfil}: ${c.triangulos} triângulos, ${(c.ms / 1000).toFixed(1)} s; erro das medidas ${medidasFinais(c.pecas).map((v, i) => (v - pedidas[i]).toFixed(1)).join(' / ')}; abertas ${c.pecas.reduce((s, p) => s + abertas(p.malha), 0)}; pedaços ${c.pecas[0].m.decompose().length}; soltas ${soltas.join(', ') || 0}; comum ${pares.join(', ') || 0}`);
  } catch (e) { console.log(`${perfil}: quebrou, ${String(e.message ?? e).slice(0, 160)}`); }
}
