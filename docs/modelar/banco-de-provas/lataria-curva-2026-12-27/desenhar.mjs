/* desenhar.mjs — as folhas deste ensaio, todas com a página de `folha.mjs` e as câmeras de `vistas.mjs`.
   `node desenhar.mjs` grava todas; `node desenhar.mjs <folha>` grava uma: `versoes`, `outros`, `farois`, `farois-outros`, `normais`, `antes-e-depois`,
   `antes-e-depois-outros`, `retrovisor` ou `retrovisor-outros`. As cinco primeiras mostram a versão realista com a lateral e o teto que a pessoa
   recusou, as duas seguintes, a troca deles, ainda com o retrovisor na haste, e as duas últimas, o retrovisor no triângulo da janela. */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { abrir } from './folha.mjs';
import { OPCOES } from './farois.mjs';
import { malha } from './solidos.mjs';
import { VERSOES, versao } from './versoes.mjs';
import { CORES, vistas } from './vistas.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const milhar = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
const nota = (c) => `(${milhar(c.triangulos)} triângulos)`;
/* os triângulos de um farol e de uma lanterna, com caixa, óptica e lente */
const doFarol = (c) => ['faróis e grade', 'lanternas'].map((g) => c.pecas.filter((p) => p.grupo === g && p.nome.endsWith('Esq')).reduce((s, p) => s + p.malha.triangulos.length, 0));
const so = process.argv[2];
const pagina = await abrir(CORES);
const gravar = (nome, titulo, colunas, imagens, letra) => pagina.montar(path.join(AQUI, nome), titulo, colunas, imagens, letra);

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
if (!so || so === 'farois') {
  const carros = [];
  for (const [opcao, titulo] of [[null, 'Farol de antes'], ...OPCOES]) { const c = versao('realistaAntes', { perfil: 'base' }, { luzes: opcao }); const n = doFarol(c); await pagina.carregar(titulo, c.pecas.map((p) => p.malha)); carros.push({ titulo, E: c.E, n }); }
  const imagens = [];
  for (const [vista, legenda] of [['frente', 'De frente'], ['farolDePerto', 'Farol de três quartos'], ['farolDeFrente', 'Farol de frente'], ['lanternaDePerto', 'Lanterna']]) for (const c of carros) imagens.push({ url: await pagina.desenhar(c.titulo, vistas(c.E)[vista]), legenda });
  await gravar('farois-opcoes.png', 'O sedã realista com três desenhos de farol e lanterna', carros.map((c) => ({ nome: c.titulo, nota: `(${milhar(c.n[0])} triângulos no farol, ${milhar(c.n[1])} na lanterna)` })), imagens);
}
if (!so || so === 'farois-outros') {
  const imagens = []; const colunas = [['hatch', 'Hatch, 3,75 m'], ['suv', 'SUV, 4,56 m']];
  const VISTAS = [['frente', 'de frente'], ['farolDePerto', 'farol'], ['lanternaDePerto', 'lanterna']];
  for (const [opcao, titulo] of OPCOES) for (const [perfil] of colunas) {
    const c = versao('realistaAntes', { perfil }, { luzes: opcao }); await pagina.carregar(perfil, c.pecas.map((p) => p.malha));
    for (const [vista, legenda] of VISTAS) imagens.push({ url: await pagina.desenhar(perfil, vistas(c.E)[vista]), legenda: `${titulo}, ${legenda}` });
  }
  await gravar('farois-outros-carros.png', 'Os mesmos faróis nas medidas de outros carros', colunas.flatMap(([, nome]) => VISTAS.map(() => ({ nome, nota: '' }))), imagens);
}
if (!so || so === 'normais') {
  const c = versao('intermediaria', { perfil: 'base' });
  await pagina.carregar('campo', c.pecas.map((p) => p.malha));
  await pagina.carregar('vizinhas', c.pecas.map((p) => malha(p.m, { semCampo: 30 })));
  const imagens = [];
  for (const zebra of [false, true]) for (const nome of ['campo', 'vizinhas']) imagens.push({ url: await pagina.desenhar(nome, { ...vistas(c.E).paraLama, zebra }), legenda: zebra ? 'Reflexo em listras' : 'Arco e para-lama' });
  await gravar('normais.png', 'A mesma malha com a normal lida de dois jeitos', [{ nome: 'Normal da forma', nota: '(o desenho)' }, { nome: 'Normal das faces vizinhas, até 30 graus', nota: '(a leitura de hoje)' }], imagens);
}
/* a lateral e o teto, antes e depois, com o farol A */
const antesEDepois = async (nome, titulo, perfis, vistasDaFolha, pares = ['realistaAntes', 'realistaDaHaste']) => {
  const imagens = [];
  for (const [perfil, carro] of perfis) {
    const carros = [];
    for (const qual of pares) { const c = versao(qual, { perfil }, { luzes: 'A' }); await pagina.carregar(qual, c.pecas.map((p) => p.malha)); carros.push([qual, c.E]); }
    for (const [vista, legenda] of vistasDaFolha) for (const [qual, E] of carros) imagens.push({ url: await pagina.desenhar(qual, vistas(E)[vista]), legenda: `${carro}${legenda}` });
  }
  await gravar(nome, titulo, [{ nome: 'Antes', nota: '' }, { nome: 'Depois', nota: '' }], imagens, 44);
};
if (!so || so === 'antes-e-depois') await antesEDepois('antes-e-depois.png', 'O sedã: teto e portas', [['base', '']], [['lado', 'De lado'], ['frente', 'Inteiro'], ['cintura', 'As portas, de perto']]);
if (!so || so === 'antes-e-depois-outros') await antesEDepois('antes-e-depois-outros-carros.png', 'Os outros carros: teto e portas', [['hatch', 'Hatch, '], ['suv', 'SUV, '], ['grande', 'Sedã grande, ']], [['lado', 'de lado'], ['frente', 'inteiro'], ['tras', 'de trás'], ['cintura', 'as portas']]);
if (!so || so === 'retrovisor') await antesEDepois('retrovisor-antes-e-depois.png', 'O sedã: retrovisor', [['base', '']], [['retrovisor', 'De perto'], ['frente', 'Inteiro']], ['realistaDaHaste', 'realista']);
if (!so || so === 'retrovisor-outros') {
  const carros = [];
  for (const [perfil, nome] of [['base', 'Sedã'], ['hatch', 'Hatch'], ['suv', 'SUV'], ['picape', 'Picape']]) { const c = versao('realista', { perfil }, { luzes: 'A' }); await pagina.carregar(perfil, c.pecas.map((p) => p.malha)); carros.push({ perfil, nome, nota: '', E: c.E }); }
  const imagens = [];
  for (const [vista, legenda] of [['retrovisor', 'De perto'], ['retrovisorDeTras', 'De trás, com o espelho'], ['lado', 'De lado'], ['frente', 'Inteiro']]) for (const c of carros) imagens.push({ url: await pagina.desenhar(c.perfil, vistas(c.E)[vista]), legenda });
  await gravar('retrovisor-outros-carros.png', 'O retrovisor nos quatro carros', carros, imagens, 44);
}
await pagina.fechar();
