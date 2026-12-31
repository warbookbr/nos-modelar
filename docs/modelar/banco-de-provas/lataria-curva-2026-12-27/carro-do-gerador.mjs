/* carro-do-gerador.mjs — um carro realista de qualquer perfil que o gerador aceita. Um carro por processo: a memória da Manifold não volta.
   `node carro-do-gerador.mjs medir <perfil> [construcao] [farol] [medida=valor ...]` escreve os triângulos, o tempo e o que as conferências da construção
   acharam, mais o teto de triângulos dela e os contatos que a receita declara e a malha desmente. `node carro-do-gerador.mjs vistas <perfil> <arquivo.png> [construcao] [farol] [vista ...] [medida=valor ...]` grava as vistas pedidas, para quem confere;
   `lado`, `frente` e `tras` põem o carro simples ao lado. `node carro-do-gerador.mjs desenhar <perfil>` grava `<perfil>-realista.png`, a
   imagem da pessoa: de frente e de trás com as portas fechadas, com as portas abertas e por dentro. `node carro-do-gerador.mjs tamanhos <arquivo.png> <perfil> <perfil> ...` grava
   nesta pasta uma imagem com uma coluna por perfil, todos na mesma escala. `node carro-do-gerador.mjs traseira <arquivo.png> <cópia do código anterior> <perfil> ...` grava nesta
   pasta só a traseira de perto, de lado e em três quartos, do antes e do depois; a cópia sai de `git worktree add` ou de `git archive`.
   `node carro-do-gerador.mjs vizinhos <perfil> <de> <até> [construcao] [juntos=n]` mede os carros de número `de` a `até - 1` em volta do perfil: as oito medidas de
   `VARIAM` andam juntas, cada uma até 7% para cada lado, sorteadas pelo número do carro até o contrato da família aceitar, e o farol é o da vez. Cada carro sai num processo, dois por vez, ou
   quantos `juntos` pedir. O maior deles chega a 3 GB, e por isso os que rodam ao mesmo tempo nunca passam de um para cada 3,5 GB livres no começo, nem do número de núcleos. As linhas
   saem na ordem dos números.
   `node carro-do-gerador.mjs assinar [perfil ...]` faz os carros dos perfis pedidos, ou de todos os já assinados, em cada construção e farol, dois por vez, e
   compara o hash de cada um com o de `assinaturas-do-realista.json`: o que mudou sai na tela e com código 1, e o que falta no arquivo é gravado. Rode-o numa cópia
   parada do repositório (`git worktree add`, ou uma pasta à parte), porque cada carro lê o código na hora. Para trocar de propósito uma assinatura, tire a linha dela do arquivo. */
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism, freemem } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { conferirCacamba } from '../../../../procedural/familias/carro-lowpoly/conferencia-da-cacamba.js';
import { conferirInterior } from '../../../../procedural/familias/carro-lowpoly/conferencia-do-interior.js';
import { conferirPortas } from '../../../../procedural/familias/carro-lowpoly/conferencia-das-portas.js';
import { conferirRealista } from '../../../../procedural/familias/carro-lowpoly/conferencia-do-realista.js';
import { conferirVao } from '../../../../procedural/familias/carro-lowpoly/conferencia-do-vao.js';
import { conferirParaChoques } from '../../../../procedural/familias/carro-lowpoly/conferencia-dos-para-choques.js';
import { carroRealistaDe, parametrosDoCarro } from '../../../../procedural/familias/carro-lowpoly/index.js';
import { malhaDesmentida } from '../../../../procedural/familias/carro-lowpoly/provas-do-realista.mjs';
import { abrir } from './folha.mjs';
import { paraAFolha } from './gerador.mjs';
import { CORES, vistas } from './vistas.mjs';

const [fazer, perfil = 'hatch', ...resto] = process.argv.slice(2);
const lidasDe = (medidas) => Object.fromEntries(medidas.map((m) => { const [nome, v] = m.split('='); return [nome, Number(v)]; }));
/* este mesmo comando num processo à parte: `{ saida }`, ou `{ erro }` com a mensagem de quem quebrou */
const noutroProcesso = (argumentos) => new Promise((pronto) => { execFile(process.execPath, [fileURLToPath(import.meta.url), ...argumentos], { encoding: 'utf8', maxBuffer: 2 ** 26 }, (erro, saida, erros) => pronto(erro ? { erro: /Error: (.*)/.exec(erros)?.[1] ?? 'quebrou' } : { saida: saida.trim() })); });
const triangulos = ({ corpos }) => corpos.reduce((s, c) => s + c.triangulos.length, 0);
/* as vistas de perto e com porta aberta, pelas medidas do carro: a porta aberta nunca fica entre a câmera e o que se olha */
/* a escala das vistas é a do carro, ou a que se pede, para vários carros saírem na mesma */
const escalaDe = ({ esqueleto: { A } }) => Math.max((A.zFrente - A.zTras) / 4120, A.altura / 1420);
/* só a traseira, de lado e em três quartos, na pintura e em listras */
function traseiraDePerto({ A }, l, a) {
  const y = (A.R + A.altura) / 2;
  const deLado = { olho: [9000, y, A.zTras + 330], alvo: [0, y, A.zTras + 330], meia: 420, sem: true, l, a: 1250 };
  const emQuina = { olho: [2700, y + 500, A.zTras - 2900], alvo: [330, y - 30, A.zTras + 150], campo: 21, l, a: 1250 };
  return { traseiraDeLado: deLado, traseiraEmQuina: emQuina, traseiraDeLadoEmListras: { ...deLado, zebra: true }, traseiraEmQuinaEmListras: { ...emQuina, zebra: true } };
}
function camerasDe(carro, f = escalaDe(carro)) {
  const { esqueleto: E, contornos } = carro;
  const { A } = E;
  const [l, a] = [1700, 900];
  const X = A.meiaLargura;
  const zM = (A.zFrente + A.zTras) / 2;
  const emZ = (nome) => { const zs = (contornos.portas[nome] ?? contornos.portas.dianteira).map((p) => p[0]); return [Math.min(...zs), Math.max(...zs)]; };
  const [d, t] = [emZ('dianteira'), emZ('traseira')];
  const yJ = A.yCintura;
  const base = Object.fromEntries(Object.entries(vistas(E)).map(([nome, v]) => [nome, { ...v, l, a: nome === 'lado' ? 760 : a }]));
  return {
    ...base,
    fechadoDeFrente: { olho: [4700 * f, 1.5 * A.altura, 4300 * f + zM], alvo: [100, 0.45 * A.altura, zM + 20], campo: 24, l, a },
    fechadoDeTras: { olho: [4700 * f, 1.6 * A.altura, -4500 * f + zM], alvo: [100, 0.45 * A.altura, zM - 20], campo: 24, l, a },
    aberto: { olho: [6000 * f, 1.35 * A.altura, -2600 * f + zM], alvo: [430, 0.45 * A.altura, zM + 40], campo: 25, l, a },
    bancoDaFrente: { olho: [1.5 * X, yJ + 480, d[0] + 70], alvo: [-20, yJ - 210, d[0] + 320], campo: 57, l, a },
    bancoDeTras: { olho: [1.9 * X, yJ + 350, t[0] + 130], alvo: [40, yJ - 300, t[0] + 90], campo: 43, l, a },
    vao: { olho: [5.2 * X, yJ + 540, d[0] - 1150], alvo: [0.68 * X, yJ - 110, d[0] + 230], campo: 30, l, a },
    ladoNaEscala: { olho: [9000, 0.5 * A.altura, zM], alvo: [0, 0.5 * A.altura, zM], meia: (E.cacamba ? 670 : 620) * f, sem: true, l, a },
    colunaDaFrente: { olho: [2 * X, yJ + 360, d[1] - 860], alvo: [0.78 * X, yJ + 220, d[1] - 300], campo: 36, l, a },
    colunaDeTras: { olho: [2.4 * X, yJ + 350, t[0] + 900], alvo: [0.8 * X, yJ + 60, t[0] + 60], campo: 36, l, a },
    linhasDasPortas: { olho: [4 * X, yJ + 200, d[0] + 300], alvo: [X, yJ - 150, d[0]], campo: 34, l, a },
    portaDeTras: { olho: [X + 1300, yJ + 300, t[0] - 900], alvo: [X - 80, yJ - 60, t[0] + 150], campo: 32, l, a },
    trasDePerto: { olho: [900, A.altura + 250, A.zTras - 2600], alvo: [60, 0.55 * A.altura, A.zTras + 200], campo: 32, l, a },
    trasDeFrente: { olho: [0, 0.6 * A.altura, -9000], alvo: [0, 0.5 * A.altura, zM], meia: 560 * f, sem: true, l, a: 900 },
    frenteDeFrente: { olho: [0, 0.6 * A.altura, 9000], alvo: [0, 0.5 * A.altura, zM], meia: 560 * f, sem: true, l, a: 900 },
    deCima: { olho: [1, 9000, zM], alvo: [0, 0, zM], meia: 900 * f, sem: true, l, a: 900 },
    reflexo: { olho: [4700 * f, 1.6 * A.altura, -4500 * f + zM], alvo: [100, 0.45 * A.altura, zM - 20], campo: 24, l, a, zebra: true },
    reflexoDeLado: { olho: [9000, 0.5 * A.altura, zM], alvo: [0, 0.5 * A.altura, zM], meia: 500 * f, sem: true, l, a: 760, zebra: true },
    ...traseiraDePerto(E, l, a),
    atrasDoBanco: { olho: [1.5 * X, yJ + 260, t[0] + 420], alvo: [0.55 * X, yJ - 200, t[0] - 60], campo: 40, l, a },
    cantoDeTras: { olho: [-0.25 * X, yJ + 420, A.zTras - 250], alvo: [-0.75 * X, yJ + 60, A.zTras + 420], campo: 42, l, a },
    dentroDaCacamba: { olho: [1250, A.altura + 750, A.zTras - 1150], alvo: [0, yJ - 230, A.zTras + 1000], campo: 40, l, a },
    cacambaParaTras: { olho: [900, A.altura + 700, d[0] + 500], alvo: [0, yJ - 260, A.zTras + 700], campo: 50, l, a },
    paredeDeTras: { olho: [0.55 * X, yJ + 330, d[0] + 480], alvo: [-0.45 * X, yJ - 130, d[0] - 330], campo: 62, l, a },
    cantoDaParede: { olho: [0.1 * X, yJ + 60, d[0] + 380], alvo: [-0.8 * X, yJ - 120, d[0] - 60], campo: 62, l, a },
    cacambaDeCima: { olho: [1, 9000, A.zTras + 1100], alvo: [0, 0, A.zTras + 1100], meia: 700, sem: true, l, a },
    portaMalas: { olho: [500, A.altura - 60, A.zTras - 700], alvo: [0, yJ - 200, A.zTras + 900], campo: 50, l, a },
  };
}
const DE_PORTA_ABERTA = { aberto: ['dianteiraEsq', 'traseiraEsq'], vao: ['dianteiraEsq', 'traseiraEsq'], colunaDaFrente: ['dianteiraEsq'], colunaDeTras: ['traseiraEsq'], bancoDaFrente: ['dianteiraEsq'], bancoDeTras: ['traseiraEsq'], atrasDoBanco: ['traseiraEsq'] };
const abertas = (carro, portas) => Object.fromEntries(portas.filter((p) => carro.eixos?.[p.slice(0, -3)]).map((p) => [p, 68]));

if (fazer === 'medir') {
  const [construcao = 'inteiro', farol = 'projetores', ...medidas] = resto;
  const antes = performance.now();
  const pedido = { perfil, construcao, farol, ...lidasDe(medidas) };
  const carro = carroRealistaDe(pedido);
  const levou = ((performance.now() - antes) / 1000).toFixed(1);
  const lidas = { ...conferirRealista(carro) };
  const defeitos = [...lidas.defeitos];
  const resumo = { ...lidas.medidas };
  if (carro.esqueleto.cacamba) { const c = conferirCacamba(carro); defeitos.push(...c.defeitos); resumo.cacamba = c.medidas; }
  if (carro.eixos) for (const conferir of [conferirPortas, conferirVao, conferirParaChoques, ...(carro.usoDoInterior ? [conferirInterior] : [])]) { const c = conferir(carro); defeitos.push(...c.defeitos); Object.assign(resumo, c.medidas); }
  defeitos.push(...malhaDesmentida(pedido, carro));
  console.log(JSON.stringify({ perfil, construcao, farol, medidas, triangulos: triangulos(carro), segundos: levou, defeitos }));
  if (!medidas.length) console.log(JSON.stringify(resumo, (_, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v)));
}
if (fazer === 'vistas') {
  const [arquivo, construcao = 'inteiro', farol = 'projetores', ...doPedido] = resto;
  const pedidas = doPedido.filter((v) => !v.includes('='));
  const pedido = { perfil, construcao, farol, ...lidasDe(doPedido.filter((v) => v.includes('='))) };
  const carro = carroRealistaDe(pedido);
  const cameras = camerasDe(carro);
  const pagina = await abrir(CORES);
  const imagens = [];
  const doSimples = pedidas.some((v) => ['lado', 'frente', 'tras'].includes(v)) && (await import('./versoes.mjs')).versao('hoje', { perfil });
  if (doSimples) await pagina.carregar('simples', doSimples.pecas.map((p) => p.malha));
  await pagina.carregar('fechado', carro.corpos.map(paraAFolha));
  for (const nome of pedidas) {
    const portas = abertas(carro, DE_PORTA_ABERTA[nome] ?? []);
    let qual = 'fechado';
    if (Object.keys(portas).length) { qual = Object.keys(portas).join(); await pagina.carregar(qual, carroRealistaDe(pedido, portas).corpos.map(paraAFolha)); }
    if (doSimples && ['lado', 'frente', 'tras'].includes(nome)) imagens.push({ url: await pagina.desenhar('simples', cameras[nome]), legenda: `${nome}, detalhado` });
    imagens.push({ url: await pagina.desenhar(qual, cameras[nome]), legenda: nome });
  }
  await pagina.montar(path.resolve(arquivo), `${perfil}, ${construcao}, ${farol}`, imagens.length > 1 ? 2 : 1, imagens);
  await pagina.fechar();
}
if (fazer === 'desenhar') {
  const pedido = { perfil, construcao: 'interior' };
  const fechado = carroRealistaDe(pedido);
  const cameras = camerasDe(fechado);
  const pagina = await abrir(CORES);
  await pagina.carregar('fechado', fechado.corpos.map(paraAFolha));
  for (const nome of ['aberto', 'bancoDaFrente']) await pagina.carregar(nome, carroRealistaDe(pedido, abertas(fechado, DE_PORTA_ABERTA[nome])).corpos.map(paraAFolha));
  const imagens = [];
  for (const [nome, vista, legenda] of [['fechado', 'fechadoDeFrente', 'Portas fechadas, de frente'], ['fechado', 'fechadoDeTras', 'Portas fechadas, de trás'], ['aberto', 'aberto', 'Portas abertas'], ['bancoDaFrente', 'bancoDaFrente', 'Por dentro'], ...(fechado.esqueleto.cacamba ? [['fechado', 'dentroDaCacamba', 'A caçamba'], ['fechado', 'cacambaDeCima', 'A caçamba, de cima']] : [])]) imagens.push({ url: await pagina.desenhar(nome, cameras[vista]), legenda });
  await pagina.montar(path.join(path.dirname(fileURLToPath(import.meta.url)), `${perfil}-realista.png`), `${fechado.esqueleto.cacamba ? 'A' : 'O'} ${perfil.replace('suv', 'SUV')} de lataria curva`, 2, imagens, 72);
  await pagina.fechar();
}
if (fazer === 'tamanhos') {
  /* uma coluna por perfil, todos na escala do maior deles */
  const perfis = resto;
  const carros = perfis.map((p) => carroRealistaDe({ perfil: p, construcao: 'interior' }));
  const f = Math.max(...carros.map(escalaDe));
  const pagina = await abrir(CORES);
  const imagens = [];
  for (const [vista, legenda] of [['ladoNaEscala', 'de lado'], ['fechadoDeFrente', 'de frente'], ['fechadoDeTras', 'de trás'], ['aberto', 'portas abertas']]) {
    for (const [i, carro] of carros.entries()) {
      const nome = `${perfis[i]} ${vista === 'aberto' ? 'aberto' : 'fechado'}`;
      if (vista === 'ladoNaEscala') await pagina.carregar(nome, carro.corpos.map(paraAFolha));
      if (vista === 'aberto') await pagina.carregar(nome, carroRealistaDe({ perfil: perfis[i], construcao: 'interior' }, abertas(carro, DE_PORTA_ABERTA.aberto)).corpos.map(paraAFolha));
      imagens.push({ url: await pagina.desenhar(nome, camerasDe(carro, f)[vista]), legenda: `${perfis[i]}, ${legenda}` });
    }
  }
  await pagina.montar(path.join(path.dirname(fileURLToPath(import.meta.url)), perfil), 'Os carros de lataria curva, na mesma escala', perfis.length, imagens, 72);
  await pagina.fechar();
}
if (fazer === 'traseira') {
  const [copia, ...perfis] = resto;
  const { carroRealistaDe: deAntes } = await import(pathToFileURL(path.resolve(copia, 'procedural/familias/carro-lowpoly/index.js')));
  const pagina = await abrir(CORES);
  const imagens = [];
  for (const p of perfis) {
    const pedido = { perfil: p, construcao: 'interior' };
    const [antes, depois] = [deAntes(pedido), carroRealistaDe(pedido)];
    await pagina.carregar('antes', antes.corpos.map(paraAFolha));
    await pagina.carregar('depois', depois.corpos.map(paraAFolha));
    for (const [vista, legenda] of [['traseiraDeLado', 'de lado'], ['traseiraEmQuina', 'de trás']]) for (const quando of ['antes', 'depois']) {
      const nome = { suv: 'SUV médio', 'suv-curto': 'SUV curto', 'suv-longo': 'SUV longo' }[p] ?? p;
      imagens.push({ url: await pagina.desenhar(quando, { ...camerasDe(depois)[vista], l: 1250 }), legenda: `${nome}, ${legenda}: ${quando}` });
    }
  }
  await pagina.montar(path.join(path.dirname(fileURLToPath(import.meta.url)), perfil), 'A traseira, antes e depois', 4, imagens, 96);
  await pagina.fechar();
}
if (fazer === 'vizinhos') {
  const VARIAM = ['comprimento', 'largura', 'altura', 'entreEixos', 'comprimentoDoTeto', 'inclinacaoDoParaBrisa', 'alturaDaCintura', 'diametroPneu'];
  const { juntos: pedidos = 2 } = lidasDe(resto.filter((v) => v.startsWith('juntos=')));
  const [de, ate, construcao = 'interior'] = resto.filter((v) => !v.startsWith('juntos='));
  const juntos = Math.max(1, Math.min(pedidos, availableParallelism(), Math.floor(freemem() / 3.5e9)));
  if (juntos < pedidos) console.error(`${juntos} por vez, e não ${pedidos}: é o que cabe na memória livre e nos núcleos`);
  const base = parametrosDoCarro({ perfil });
  /* o mesmo número dá sempre o mesmo carro */
  const sorteio = (n) => { let x = (n * 2654435761) >>> 0; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 2 ** 32; }; };
  const medir = async (n) => {
    const dado = sorteio(n + 1);
    const farol = ['projetores', 'regua', 'refletor'][n % 3];
    const aceito = () => { for (;;) { const m = Object.fromEntries(VARIAM.map((nome) => [nome, Number((base[nome] * (0.93 + 0.14 * dado())).toPrecision(5))])); try { parametrosDoCarro({ perfil, detalhe: 'realista', construcao, farol, ...m }); return m; } catch { /* o contrato recusou: outro sorteio */ } } };
    const medidas = Object.entries(aceito()).map(([nome, v]) => `${nome}=${v}`);
    const { saida, erro } = await noutroProcesso(['medir', perfil, construcao, farol, ...medidas]);
    return saida ?? JSON.stringify({ recusado: erro, medidas });
  };
  const prontos = new Map();
  let [proximo, aEscrever] = [Number(de), Number(de)];
  const trabalhar = async () => {
    while (proximo < Number(ate)) {
      const n = proximo;
      proximo += 1;
      prontos.set(n, await medir(n));
      for (; prontos.has(aEscrever); aEscrever += 1) { console.log(aEscrever, prontos.get(aEscrever)); prontos.delete(aEscrever); }
    }
  };
  await Promise.all(Array.from({ length: juntos }, trabalhar));
}
if (fazer === 'assinatura') {
  /* um carro só: o hash dos vértices, dos triângulos e das etiquetas de cada corpo, na ordem em que saem */
  const [construcao, farol] = resto;
  const { corpos } = carroRealistaDe({ perfil, construcao, farol });
  console.log(createHash('sha256').update(JSON.stringify(corpos.map(({ parte, nome, porta, vertices, triangulos, etiquetas }) => [parte, nome, porta, vertices, triangulos, etiquetas.map(({ material, liso, recuo }) => [material, liso, recuo])]))).digest('hex'));
}
if (fazer === 'assinar') {
  const arquivo = path.join(path.dirname(fileURLToPath(import.meta.url)), 'assinaturas-do-realista.json');
  const gravadas = existsSync(arquivo) ? JSON.parse(readFileSync(arquivo, 'utf8')) : {};
  const pedidos = process.argv.slice(3);
  const perfis = pedidos.length ? pedidos : [...new Set(Object.keys(gravadas).map((c) => c.split(' ')[0]))];
  const fila = perfis.flatMap((p) => ['inteiro', 'portas', 'interior'].flatMap((c) => ['projetores', 'regua', 'refletor'].map((f) => [p, c, f])));
  const mudaram = [];
  const novas = {};
  const trabalhar = async () => {
    for (let da = fila.shift(); da; da = fila.shift()) {
      const chave = da.join(' ');
      const { saida, erro } = await noutroProcesso(['assinatura', ...da]);
      const hash = saida ?? `quebrou: ${erro}`;
      if (!gravadas[chave] && !hash.startsWith('quebrou')) novas[chave] = hash; else if (gravadas[chave] !== hash) mudaram.push(chave);
      console.log(chave, gravadas[chave] === hash ? 'igual' : gravadas[chave] ? `MUDOU: ${hash}` : `sem assinatura: ${hash}`);
    }
  };
  await Promise.all([trabalhar(), trabalhar()]);
  if (Object.keys(novas).length) writeFileSync(arquivo, `${JSON.stringify(Object.fromEntries(Object.entries({ ...gravadas, ...novas }).sort(([a], [b]) => (a < b ? -1 : 1))), null, 1)}\n`);
  console.log(`${mudaram.length} de ${Object.keys({ ...gravadas, ...novas }).length} mudaram, ${Object.keys(novas).length} novas gravadas`);
  if (mudaram.length) process.exitCode = 1;
}
