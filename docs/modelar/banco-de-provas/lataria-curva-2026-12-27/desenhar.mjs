/* desenhar.mjs — as folhas deste ensaio, todas com a página de `folha.mjs` e as câmeras de `vistas.mjs`.
   `node desenhar.mjs` grava as cinco; `node desenhar.mjs <folha>` grava uma: `versoes`, `outros` ou `normais`. */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { abrir } from './folha.mjs';
import { malha } from './solidos.mjs';
import { VERSOES, versao } from './versoes.mjs';
import { CORES, vistas } from './vistas.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const milhar = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
const nota = (c) => `(${milhar(c.triangulos)} triângulos)`;
const so = process.argv[2];
const pagina = await abrir(CORES);
const gravar = (nome, titulo, colunas, imagens) => pagina.montar(path.join(AQUI, nome), titulo, colunas, imagens);

if (!so || so === 'versoes') {
  const carros = [];
  for (const [nome, titulo] of VERSOES) { const c = versao(nome, { perfil: 'base' }); await pagina.carregar(nome, c.pecas.map((p) => p.malha)); carros.push({ nome, titulo, E: c.E, triangulos: c.triangulos }); }
  const folha = async (linhas, extra = {}) => { const s = []; for (const [vista, legenda] of linhas) for (const c of carros) s.push({ url: await pagina.desenhar(c.nome, { ...vistas(c.E)[vista], ...extra }), legenda }); return s; };
  const colunas = carros.map((c) => ({ nome: c.titulo, nota: nota(c) }));
  await gravar('versoes-lado-a-lado.png', 'O mesmo sedã em quatro versões de lataria', colunas, await folha([['frente', 'De frente'], ['tras', 'De trás'], ['lado', 'De lado']]));
  await gravar('versoes-de-perto.png', 'As quatro versões de perto', colunas, await folha([['paraLama', 'Arco e para-lama'], ['pontaDaFrente', 'Frente'], ['pontaDeTras', 'Traseira'], ['cintura', 'Lateral, com a cintura']]));
  await gravar('versoes-reflexo.png', 'O reflexo em listras na lataria: listra lisa é chapa lisa', colunas, await folha([['frente', 'De frente'], ['tras', 'De trás'], ['paraLama', 'Arco e para-lama']], { zebra: true }));
}
if (!so || so === 'outros') {
  const PERFIS = [['base', 'Sedã, 4,12 m'], ['hatch', 'Hatch, 3,75 m'], ['grande', 'Sedã grande, 5,20 m'], ['suv', 'SUV, 4,56 m']];
  const imagens = [];
  for (const [nome, titulo] of VERSOES.slice(2)) {
    const carros = [];
    for (const [perfil] of PERFIS) { const c = versao(nome, { perfil }); await pagina.carregar(perfil, c.pecas.map((p) => p.malha)); carros.push({ perfil, E: c.E, triangulos: c.triangulos }); }
    for (const [vista, legenda] of [['frente', 'de frente'], ['tras', 'de trás'], ['lado', 'de lado']]) for (const c of carros) imagens.push({ url: await pagina.desenhar(c.perfil, vistas(c.E)[vista]), legenda: `${titulo.slice(3)}, ${legenda}, ${milhar(c.triangulos)} triângulos` });
  }
  await gravar('mesmo-pedido-outros-carros.png', 'O mesmo código com outro pedido', PERFIS.map(([, nome]) => ({ nome, nota: '' })), imagens);
}
if (!so || so === 'normais') {
  const c = versao('intermediaria', { perfil: 'base' });
  await pagina.carregar('campo', c.pecas.map((p) => p.malha));
  await pagina.carregar('vizinhas', c.pecas.map((p) => malha(p.m, { semCampo: 30 })));
  const imagens = [];
  for (const zebra of [false, true]) for (const nome of ['campo', 'vizinhas']) imagens.push({ url: await pagina.desenhar(nome, { ...vistas(c.E).paraLama, zebra }), legenda: zebra ? 'Reflexo em listras' : 'Arco e para-lama' });
  await gravar('normais.png', 'A mesma malha com a normal lida de dois jeitos', [{ nome: 'Normal da forma', nota: '(o desenho)' }, { nome: 'Normal das faces vizinhas, até 30 graus', nota: '(a leitura de hoje)' }], imagens);
}
await pagina.fechar();
