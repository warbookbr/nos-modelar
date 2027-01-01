/* para-choques.mjs — as imagens dos para-choques separados do carro de lataria curva: `para-choques-separados.png`, com o sedã, o hatch, o SUV e a picape
   montados e com as duas peças afastadas, e `para-choques-no-ombro.png`, com a divisa em cima do ombro do arco, de perto.

   Uso, na raiz do repositório: node docs/modelar/banco-de-provas/lataria-curva-2026-12-27/para-choques.mjs [pasta de saída] */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { carroRealistaDe } from '../../../../procedural/familias/carro-lowpoly/index.js';
import { abrir } from './folha.mjs';
import { paraAFolha } from './gerador.mjs';
import { CORES } from './vistas.mjs';

const PASTA = path.resolve(process.argv[2] ?? path.dirname(fileURLToPath(import.meta.url)));
const CARROS = [['base', 'Sedã'], ['hatch', 'Hatch'], ['suv', 'SUV'], ['picape-dupla', 'Picape']];
/* o quanto as peças saem do lugar na imagem, em mm */
const AFASTA = 380;
const afastado = (c) => (c.paraChoque ? { ...c, vertices: c.vertices.map(([x, y, z]) => [x, y, z + (c.paraChoque === 'dianteiro' ? AFASTA : -AFASTA)]) } : c);

const pagina = await abrir(CORES);
const imagens = [];
for (const [perfil, nome] of CARROS) {
  const carro = carroRealistaDe({ perfil, construcao: 'interior' });
  const { A } = carro.esqueleto;
  await pagina.carregar('montado', carro.corpos.map(paraAFolha));
  await pagina.carregar('afastado', carro.corpos.map(afastado).map(paraAFolha));
  const f = (A.zFrente - A.zTras) / 4100;
  const meio = (A.zFrente + A.zTras) / 2;
  const vista = (q) => ({ olho: [4300 * f, 1.5 * A.altura, meio + q * 5000 * f], alvo: [0, 0.4 * A.altura, meio], campo: 30, l: 1000, a: 640 });
  for (const [qual, q, legenda] of [['montado', 1, nome === 'Picape' ? 'montada' : 'montado'], ['afastado', 1, 'peças afastadas, de frente'], ['afastado', -1, 'peças afastadas, de trás']]) imagens.push({ url: await pagina.desenhar(qual, vista(q)), legenda: `${nome}, ${legenda}` });
}
await pagina.montar(path.join(PASTA, 'para-choques-separados.png'), 'Para-choques como peças separadas', 3, imagens, 72);

const perto = [];
const carro = carroRealistaDe({ perfil: 'base', construcao: 'interior' });
const { A } = carro.esqueleto;
await pagina.carregar('montado', carro.corpos.map(paraAFolha));
await pagina.carregar('afastado', carro.corpos.map(afastado).map(paraAFolha));
for (const [q, d, legenda] of [[1, carro.divisas.dianteiro, 'Na frente'], [-1, carro.divisas.traseiro, 'Atrás']]) {
  const z = d.zc + q * A.raioDoArco;
  const daqui = { olho: [A.meiaLargura + 1000, d.y + 330, z + q * 800], l: 1300, a: 860 };
  perto.push({ url: await pagina.desenhar('montado', { ...daqui, alvo: [A.meiaLargura - 60, d.y - 20, z + q * 20], campo: 19 }), legenda: `${legenda}, montado` });
  perto.push({ url: await pagina.desenhar('afastado', { ...daqui, alvo: [A.meiaLargura - 60, d.y - 60, z + q * 130], campo: 36 }), legenda: `${legenda}, com a peça afastada` });
}
await pagina.montar(path.join(PASTA, 'para-choques-no-ombro.png'), 'A divisa em cima do ombro do arco', 2, perto, 72);
await pagina.fechar();
