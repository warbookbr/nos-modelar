/* vao-das-portas.mjs — o vão das portas da esquerda, abertas, antes e depois. `node vao-das-portas.mjs <raiz de antes>` grava `vao-das-portas.png`: a raiz é uma
   cópia do repositório na versão 0.21.0 da família (`git worktree add <pasta> 8b53598d8`), e o depois é a desta árvore. */
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { paraAFolha } from './gerador.mjs';
import { abrir } from './folha.mjs';
import { CORES } from './vistas.mjs';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raizes = [['ANTES', path.resolve(process.argv[2])], ['DEPOIS', path.resolve(aqui, '../../../..')]];
const [l, a] = [1700, 1000];
const vistas = [
  ['o vão inteiro', { olho: [4300, 1450, -1350], alvo: [560, 800, 30], campo: 30, l, a }],
  ['a coluna do para-brisa', { olho: [1650, 1270, -60], alvo: [640, 1130, 500], campo: 36, l, a }],
];
const pagina = await abrir(CORES);
for (const [nome, raiz] of raizes) {
  const { carroRealistaDe } = await import(pathToFileURL(path.join(raiz, 'procedural/familias/carro-lowpoly/index.js')));
  await pagina.carregar(nome, carroRealistaDe({ construcao: 'interior' }, { dianteiraEsq: 68, traseiraEsq: 68 }).corpos.map(paraAFolha));
}
const imagens = [];
for (const [oque, vista] of vistas) for (const [nome] of raizes) imagens.push({ url: await pagina.desenhar(nome, vista), legenda: `${nome}: ${oque}` });
await pagina.montar(path.join(aqui, 'vao-das-portas.png'), 'O vão das portas, com as portas da esquerda abertas', 2, imagens, 64);
await pagina.fechar();
