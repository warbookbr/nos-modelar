/* medir-farois.mjs — as três opções de farol e lanterna, medidas: aresta aberta, peça solta ou cruzada, pedaço solto dentro de uma peça, o que
   passa da chapa, a largura da fresta em volta da lente, a barra que aparece na silhueta de lado, os dois lados iguais e os triângulos.
   `node medir-farois.mjs <opção> <perfil>` mede um carro, e com `controles` no fim passa cada medida por uma forma errada. É um carro por
   processo porque a memória da Manifold não volta, e com sete carros no mesmo processo ela enche. */
import { noCaminho, normal } from './campo.mjs';
import { FRESTA_DA_LENTE } from './farois.mjs';
import { abertas, contatos, medidasFinais } from './medir.mjs';
import { caixa, espelhar, wasm } from './solidos.mjs';
import { versao } from './versoes.mjs';

const SOLTA = 0.05;
const daLuz = (p) => /(farol|lanterna)Esq$/.test(p.nome);
/** Os pedaços da óptica e das lentes que não tocam a caixa delas. */
export const pedacosSoltos = (pecas) => pecas.filter((p) => daLuz(p) && !p.nome.startsWith('caixa')).flatMap((p) => { const dona = pecas.find((q) => q.nome === `caixa do ${p.nome.match(/(farol|lanterna)Esq$/)[0]}`); return p.m.decompose().filter((d) => d.minGap(dona.m, 30) > SOLTA).map(() => p.nome); });
/** O quanto cada vértice passa da chapa, em mm: a lente, que é rente a ela, e a óptica, que fica por dentro. */
export function alemDaChapa(pecas, f) {
  const maior = (nome) => Math.max(...pecas.filter((p) => daLuz(p) && p.nome.startsWith(nome)).flatMap((p) => vertices(p.m).map((v) => { const h = 0.5; const g = Math.hypot(...[0, 1, 2].map((k) => { const [a, b] = [[...v], [...v]]; a[k] += h; b[k] -= h; return f(...a) - f(...b); })) / (2 * h); return f(...v) / Math.max(g, 0.3); })));
  return { lente: maior('lente'), optica: maior('optica') };
}
function vertices(m) { const g = m.getMesh(); return Array.from({ length: g.vertProperties.length / g.numProp }, (_, k) => [0, 1, 2].map((c) => g.vertProperties[k * g.numProp + c])); }
/** A largura da fresta em cada ponto da volta, a 1,5 mm da chapa: do meio dela até a lente mais do meio até a lataria. */
export function largurasDaFresta(pecas, f, volta, luz) {
  const xs = [0, 1, 2].map((k) => { const v = volta.map((p) => p[k]); return [Math.min(...v) - 25, Math.max(...v) + 25]; });
  const perto = caixa(...xs, { material: 'lataria' });
  const chapa = pecas.find((p) => p.nome === 'lataria').m.intersect(perto);
  const lentes = pecas.filter((p) => p.nome.startsWith('lente') && p.nome.endsWith(`${luz}Esq`)).map((p) => p.m);
  const gota = wasm.Manifold.sphere(0.05, 8);
  return volta.filter((_, i) => i % 3 === 0).map((p) => { const n = normal(f, p); const m = gota.translate(p.map((v, k) => v - 1.5 * n[k])); return Math.min(...lentes.map((l) => l.minGap(m, 30))) + chapa.minGap(m, 30) + 0.1; });
}
/** O quanto a barra mais à frente passa, de lado, da chapa na ponta da boca dela: acima de zero ela vira dente na silhueta. */
export const denteDasBarras = (pecas, f) => Math.max(...pecas.filter((p) => p.nome.startsWith('barra')).map((p) => { const { min, max } = p.m.boundingBox(); const y = (min[1] + max[1]) / 2; return max[2] - noCaminho(f, [max[0], y, 6000], [max[0], y, 0], 0, 800)[2]; }));
export const lados = (pecas) => pecas.filter(daLuz).reduce((s, p) => { const outro = espelhar(pecas.find((q) => q.nome === p.nome.replace(/Esq$/, 'Dir')).m); return s + p.m.subtract(outro).volume() + outro.subtract(p.m).volume(); }, 0);
const extremos = (l) => `${Math.min(...l).toFixed(2)} a ${Math.max(...l).toFixed(2)}`;

if (process.argv[1]?.endsWith('medir-farois.mjs')) {
  const [opcao = 'B', perfil = 'base', controles] = process.argv.slice(2);
  const c = versao('realista', { perfil }, { luzes: opcao });
  const f = c.C.corpo;
  const { soltas, pares } = contatos(c.pecas);
  const n = (g) => c.pecas.filter((p) => p.grupo === g && p.nome.endsWith('Esq')).reduce((s, p) => s + p.malha.triangulos.length, 0);
  const alem = alemDaChapa(c.pecas, f);
  console.log(`\n${opcao}, ${perfil}: farol ${n('faróis e grade')}, lanterna ${n('lanternas')}, carro ${c.triangulos} triângulos, ${(c.ms / 1000).toFixed(1)} s; medidas ${medidasFinais(c.pecas).map((v) => v.toFixed(1)).join(' x ')}`);
  console.log(`  abertas ${c.pecas.reduce((s, p) => s + abertas(p.malha), 0)}; soltas ${soltas.join(', ') || 0}; cruzadas ${pares.join(', ') || 0}; pedaços soltos ${pedacosSoltos(c.pecas).join(', ') || 0}`);
  console.log(`  além da chapa: lente ${alem.lente.toFixed(2)}, óptica ${alem.optica.toFixed(2)} mm; os dois lados diferem ${lados(c.pecas).toFixed(1)} mm³; barra na silhueta ${denteDasBarras(c.pecas, f).toFixed(1)} mm`);
  console.log(`  fresta de ${FRESTA_DA_LENTE}: ${c.voltasDasLentes.map(([lado, v]) => `${lado} ${extremos(largurasDaFresta(c.pecas, f, v, lado === 'frente' ? 'farol' : 'lanterna'))}`).join(', ')} mm`);
  if (!controles) process.exit(0);
  const com = (nome, faz) => c.pecas.map((p) => (p.nome === nome ? { ...p, m: faz(p.m) } : p));
  const lente = 'lente do farolEsq';
  console.log('\nCONTROLES');
  console.log(`  lente 1 mm para o lado: fresta ${extremos(largurasDaFresta(com(lente, (m) => m.translate([1, 0, 0])), f, c.voltasDasLentes[0][1], 'farol'))} mm`);
  console.log(`  lente 6 mm para a frente: além da chapa ${alemDaChapa(com(lente, (m) => m.translate([0, 0, 6])), f).lente.toFixed(2)} mm; solta: ${contatos(com(lente, (m) => m.translate([0, 0, 6]))).soltas.join(', ') || 'NÃO ACUSOU'}`);
  console.log(`  óptica 30 mm para a frente: além da chapa ${alemDaChapa(com('optica do farolEsq', (m) => m.translate([0, 0, 30])), f).optica.toFixed(2)} mm; cruzadas: ${contatos(com('optica do farolEsq', (m) => m.translate([0, 0, 30]))).pares.join(', ') || 'NÃO ACUSOU'}`);
  const bolinha = wasm.Manifold.sphere(4, 12).translate(c.voltasDasLentes[0][1][0].map((v, k) => v + [0, 0, 60][k]));
  console.log(`  um pedaço a mais, solto: ${pedacosSoltos(com('optica do farolEsq', (m) => m.add(bolinha))).join(', ') || 'NÃO ACUSOU'}`);
  console.log(`  um lado 1% maior: ${lados(com(lente, (m) => m.scale([1, 1.01, 1]))).toFixed(0)} mm³`);
  console.log(`  barras 25 mm para a frente: ${denteDasBarras(c.pecas.map((p) => (p.nome.startsWith('barra') ? { ...p, m: p.m.translate([0, 0, 25]) } : p)), f).toFixed(1)} mm na silhueta`);
  const m = c.pecas.find((p) => p.nome === lente).malha;
  console.log(`  um triângulo a menos: ${abertas({ triangulos: m.triangulos.slice(1) })} arestas abertas`);
}
