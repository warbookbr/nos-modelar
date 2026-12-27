/* desenhar.mjs — as duas imagens dos três níveis: a mesma câmera, a mesma luz e as mesmas cores em cada linha.
   `node desenhar.mjs` grava as duas; `node desenhar.mjs <pasta> <vista> <nível>` grava uma vista ampliada, para conferência. */
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MATERIAIS } from '../../../../procedural/pecas/carro-lowpoly-base/receita.js';
import { carroNoNivel } from './carro.mjs';
import { abrir } from './folha.mjs';
import { malha } from './solidos.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
/* as cores da receita, e as poucas que as peças novas pedem */
const CORES = { ...Object.fromEntries(Object.entries(MATERIAIS).map(([k, v]) => [k, v.cor])), placa: '#c9c8c0', espelho: '#a9b6bd', seta: '#c07a2c', vidroTransparente: '#7d929b', tampaDaLuz: '#dfe6e8' };
const OPACO = { vidroTransparente: 0.3, tampaDaLuz: 0.12 };
export const NIVEIS = [1, 2, 3];
const TITULOS = { 1: 'Nível 1: o de hoje', 2: 'Nível 2: detalhado', 3: 'Nível 3: muito detalhado' };

/* olho e alvo em mm; `meia` é a meia altura do quadro na câmera sem perspectiva */
const VISTAS = {
  'De frente': { olho: [4300, 2300, 6200], alvo: [0, 600, 60], campo: 21, l: 760, a: 440 },
  'De trás': { olho: [4300, 2300, -6200], alvo: [0, 600, -100], campo: 21, l: 760, a: 440 },
  'De lado': { olho: [9000, 700, 0], alvo: [0, 700, -60], meia: 560, sem: true, l: 760, a: 320 },
  Frente: { olho: [1500, 1150, 4600], alvo: [140, 700, 1700], campo: 26, l: 760, a: 480 },
  Traseira: { olho: [1500, 1300, -4800], alvo: [140, 700, -1800], campo: 26, l: 760, a: 480 },
  Roda: { olho: [2600, 560, 2100], alvo: [760, 370, 1271], campo: 26, l: 760, a: 480 },
  'Retrovisor e maçaneta': { olho: [3000, 1500, -900], alvo: [760, 850, 230], campo: 32, l: 760, a: 480 },
  'Por dentro, pela janela': { olho: [2300, 1750, -500], alvo: [100, 850, 100], campo: 32, l: 760, a: 480 },
  'Por dentro, sem o teto': { olho: [1500, 2900, -1500], alvo: [0, 620, 0], campo: 32, l: 760, a: 480, corte: 1200, soNo: 3 },
};

const carros = Object.fromEntries(NIVEIS.map((n) => {
  const pecas = carroNoNivel(n).corpos.map(({ nome, grupo, m }) => ({ nome, grupo, ...malha(m, grupo === 'lataria' ? 0.6 : 0) }));
  return [n, { pecas, triangulos: pecas.reduce((t, p) => t + p.triangulos.length, 0) }];
}));
const milhar = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '.');

const pagina = await abrir(CORES, OPACO);
const uma = (nivel, nome, v = {}) => pagina.desenhar(carros[nivel].pecas, { ...VISTAS[nome], ...v });
async function folha(arquivo, titulo, linhas) {
  const imagens = [];
  for (const nome of linhas) for (const n of NIVEIS) imagens.push((VISTAS[nome].soNo ?? n) !== n ? { legenda: 'Vidro escuro, sem interior', vazia: VISTAS[nome] } : { url: await uma(n, nome), legenda: nome });
  await pagina.montar(arquivo, titulo, NIVEIS.map((n) => ({ nome: TITULOS[n], nota: `(${milhar(carros[n].triangulos)} triângulos)` })), imagens);
}

const [pasta, vista, nivel] = process.argv.slice(2);
if (pasta) {
  for (const n of nivel ? [Number(nivel)] : NIVEIS) for (const nome of vista && vista !== 'todas' ? [vista] : Object.keys(VISTAS)) {
    const v = VISTAS[nome];
    writeFileSync(path.join(pasta, `${nome.replace(/[^\p{L}]+/gu, '-')}-${n}.png`), Buffer.from((await uma(n, nome, { l: v.l * 2, a: v.a * 2 })).split(',')[1], 'base64'));
  }
} else {
  await folha(path.join(AQUI, 'tres-niveis.png'), 'O mesmo sedã em três níveis de detalhe', ['De frente', 'De trás', 'De lado']);
  await folha(path.join(AQUI, 'tres-niveis-de-perto.png'), 'Os três níveis de perto', ['Frente', 'Traseira', 'Roda', 'Retrovisor e maçaneta', 'Por dentro, pela janela', 'Por dentro, sem o teto']);
}
await pagina.fechar();
