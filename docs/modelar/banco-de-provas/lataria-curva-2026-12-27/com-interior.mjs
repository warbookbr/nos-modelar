/* com-interior.mjs — o sedã com interior. `node com-interior.mjs desenhar` grava `sedan-com-interior.png`: fechado, com a cabine vista pelos vidros, com
   as duas portas da esquerda abertas, o painel com os bancos da frente, pela porta do motorista, e o banco de trás, pela porta de trás. `node com-interior.mjs medir [perfil] [farol]` escreve os triângulos de cada
   parte, as medidas de quem senta e o que as quatro conferências acharam. */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { conferirInterior } from '../../../../procedural/familias/carro-lowpoly/conferencia-do-interior.js';
import { conferirPortas } from '../../../../procedural/familias/carro-lowpoly/conferencia-das-portas.js';
import { conferirRealista } from '../../../../procedural/familias/carro-lowpoly/conferencia-do-realista.js';
import { conferirVao } from '../../../../procedural/familias/carro-lowpoly/conferencia-do-vao.js';
import { carroRealistaDe } from '../../../../procedural/familias/carro-lowpoly/index.js';
import { paraAFolha } from './gerador.mjs';
import { abrir } from './folha.mjs';
import { CORES } from './vistas.mjs';

if (process.argv[2] === 'desenhar') {
  const [l, a] = [1700, 900];
  const vistas = [
    ['fechado', { olho: [4700, 2350, 3700], alvo: [130, 690, -60], campo: 25, l, a }, 'Portas fechadas'],
    ['aberto', { olho: [5300, 1950, -2300], alvo: [420, 640, -80], campo: 27, l, a }, 'Portas da esquerda abertas'],
    ['perto', { olho: [1240, 1390, -120], alvo: [-20, 700, 130], campo: 57, l, a }, 'O painel e os bancos da frente'],
    ['atras', { olho: [1580, 1260, -900], alvo: [40, 610, -960], campo: 43, l, a }, 'O banco de trás'],
  ];
  const pagina = await abrir(CORES);
  for (const [nome, angulos] of [['fechado', {}], ['aberto', { dianteiraEsq: 68, traseiraEsq: 68 }], ['perto', { dianteiraEsq: 68 }], ['atras', { traseiraEsq: 68 }]]) await pagina.carregar(nome, carroRealistaDe({ construcao: 'interior' }, angulos).corpos.map(paraAFolha));
  const imagens = [];
  for (const [nome, vista, legenda] of vistas) imagens.push({ url: await pagina.desenhar(nome, vista), legenda });
  await pagina.montar(path.join(path.dirname(fileURLToPath(import.meta.url)), 'sedan-com-interior.png'), 'O sedã com interior', 1, imagens, 56);
  await pagina.fechar();
}
if (process.argv[2] === 'medir') {
  const [perfil = 'base', farol = 'projetores'] = process.argv.slice(3);
  const carro = carroRealistaDe({ perfil, farol, construcao: 'interior' });
  const partes = {};
  for (const c of carro.corpos) partes[c.parte] = (partes[c.parte] ?? 0) + c.triangulos.length;
  console.log(`${perfil}, farol ${farol}: ${Object.values(partes).reduce((s, n) => s + n, 0)} triângulos, ${JSON.stringify(partes)}`);
  const doInterior = conferirInterior(carro);
  const dasPortas = conferirPortas(carro);
  console.log(`  ${JSON.stringify({ ...doInterior.medidas, livre: dasPortas.medidas.livre })}`);
  console.log(`  defeitos: ${JSON.stringify([...doInterior.defeitos, ...conferirRealista(carro).defeitos, ...dasPortas.defeitos, ...conferirVao(carro).defeitos])}`);
}
