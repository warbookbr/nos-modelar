/* com-portas.mjs — o sedã de portas em peças. `node com-portas.mjs desenhar` grava `sedan-com-portas.png`: fechado, com três portas abertas na mesma
   vista e uma porta da frente de perto. `node com-portas.mjs medir [perfil]` escreve até onde o que se vê dele, fechado, se afasta do `inteiro`, a
   largura da fresta e o ponto mais apertado do curso de cada porta. */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { conferirPortas } from '../../../../procedural/familias/carro-lowpoly/conferencia-das-portas.js';
import { conferirVao } from '../../../../procedural/familias/carro-lowpoly/conferencia-do-vao.js';
import { carroRealistaDe } from '../../../../procedural/familias/carro-lowpoly/index.js';
import { distancias, paraAFolha } from './gerador.mjs';
import { abrir } from './folha.mjs';
import { CORES } from './vistas.mjs';

const triangulos = (c) => c.corpos.reduce((s, q) => s + q.triangulos.length, 0);
if (process.argv[2] === 'desenhar') {
  const [l, a] = [1700, 900];
  const deLonge = { olho: [6100, 2300, 4100], alvo: [180, 640, -60], campo: 24, l, a };
  const dePerto = { olho: [3250, 1500, -1500], alvo: [900, 700, 330], campo: 36, l, a };
  const pagina = await abrir(CORES);
  for (const [nome, angulos] of [['fechado', {}], ['aberto', { dianteiraEsq: 68, traseiraEsq: 68, dianteiraDir: 68 }], ['perto', { dianteiraEsq: 68 }]]) await pagina.carregar(nome, carroRealistaDe({ construcao: 'portas' }, angulos).corpos.map(paraAFolha));
  const imagens = [];
  for (const [nome, vista, legenda] of [['fechado', deLonge, 'Portas fechadas'], ['aberto', deLonge, 'Portas abertas'], ['perto', dePerto, 'A porta da frente, de perto']]) imagens.push({ url: await pagina.desenhar(nome, vista), legenda });
  await pagina.montar(path.join(path.dirname(fileURLToPath(import.meta.url)), 'sedan-com-portas.png'), 'O sedã com portas que abrem', 1, imagens, 56);
  await pagina.fechar();
}
if (process.argv[2] === 'medir') {
  const perfil = process.argv[3] ?? 'base';
  const inteiro = carroRealistaDe({ perfil });
  const comPortas = carroRealistaDe({ perfil, construcao: 'portas' });
  console.log(`${perfil}: ${triangulos(inteiro)} triângulos no inteiro, ${triangulos(comPortas)} com portas`);
  for (const [qual, x, y] of [['do inteiro ao de portas', inteiro, comPortas], ['do de portas ao inteiro', comPortas, inteiro]]) {
    const ds = distancias(x.corpos, y.corpos);
    const ate = (t) => ds[Math.floor(ds.length * t)].d.toFixed(2);
    console.log(`  ${qual}: ${ds.length} pontos à vista, 99% até ${ate(0.01)} mm, 99,9% até ${ate(0.001)}, o pior ${ds[0].d.toFixed(2)} em ${ds[0].nome} (${ds[0].p.map(Math.round).join(', ')}); acima de 0,5 mm, ${ds.filter((o) => o.d > 0.5).length}`);
  }
  console.log(`  ${JSON.stringify(conferirPortas(comPortas))}`);
  console.log(`  o vão: ${JSON.stringify(conferirVao(comPortas))}`);
}
