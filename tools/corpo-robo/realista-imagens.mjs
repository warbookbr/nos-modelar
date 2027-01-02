/* realista-imagens.mjs — as folhas do robô realista: o corpo inteiro, cada parte de perto, um movimento e a caixa de ferramentas, desenhadas com three no navegador sem tela. */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { cinematicaDireta, lerClipe, prepararEsqueleto } from '../../modulos/movimento/src/cinematica.js';
import { girar, menos, soma, unitario, cruz, vezes } from '../../modulos/movimento/src/vetor.js';
import { MATERIAIS } from '../../procedural/familias/corpo-robo/realista-arranjo.js';
import { comMaoRelaxada, clipeComDedos, montarRealista } from '../../procedural/familias/corpo-robo/realista.js';
import * as S from '../../procedural/familias/corpo-robo/realista-solidos.js';
import { cena, malhaDoObjeto } from '../../procedural/familias/corpo-robo/medidas.js';
import { empacotar } from '../corpo/pagina.mjs';
import { abrirNavegador, carregarPlaywright } from '../bancadas/ambiente-das-guardas.mjs';
import { carregarFicha } from './postura.mjs';

const REPO = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
const r = (x) => Math.round(x * 1e5) / 1e5;
/* a caixa e o suporte não são do robô: saem iguais em todas as linhas, qualquer que seja o material de cada montagem */
const OBJETO = { cor: '#131416', metal: 0, aspereza: 0.85, luz: 0 };

/* peças `{ material, vertices, faces, normais }` em mm viram uma malha por material, em metro */
function grupo(pecas) {
  const por = new Map();
  for (const q of pecas) {
    const g = por.get(q.material) ?? por.set(q.material, { material: q.material, v: [], n: [] }).get(q.material);
    q.faces.forEach((f, i) => f.forEach((j, k) => { g.v.push(...q.vertices[j].map((x) => r(x / 1000))); g.n.push(...q.normais[i][k].map(r)); }));
  }
  return [...por.values()];
}

/** As peças do robô na postura que o clipe tem no instante `t`. */
export function posicionar(robo, clipe, t = 0) {
  const prep = prepararEsqueleto(robo.motores), corpo = cinematicaDireta(prep, lerClipe(prep, clipe).postura(t));
  return robo.blocos.map((q) => {
    const i = prep.indice.get(q.osso), pivo = vezes(robo.motores.ossos[i].pivo, 1000), giro = corpo.orientacoes[i], o = vezes(corpo.posicoes[i], 1000);
    return { ...q, vertices: q.vertices.map((v) => soma(o, girar(giro, menos(v, pivo)))), normais: q.normais.map((l) => l.map((n) => girar(giro, n))) };
  });
}

/** As peças do robô na postura de um movimento, com o que se pega ou mede. */
export function postas(robo, id = 'parado', parte = 0, comDedos = clipeComDedos) {
  const mov = robo.movimentos.find((m) => m.id === id), clipe = comDedos(mov, robo.motores), t = parte * clipe.duracao;
  const pecas = posicionar(robo, clipe, t);
  for (const o of mov.objetos?.length ? cena({ ...robo, blocos: [] }, mov).em(t).objetos : []) {
    const { vertices, faces } = malhaDoObjeto(o);
    pecas.push({ material: 'objeto', vertices, faces, normais: faces.map((f) => { const n = unitario(cruz(menos(vertices[f[1]], vertices[f[0]]), menos(vertices[f[2]], vertices[f[0]]))); return [n, n, n]; }) });
  }
  return pecas;
}

/** Grava as folhas: `grupos` é `{ nome: peças }` e cada folha, uma lista de linhas de células `{ grupo, w, h, alvo (mm), meiaAltura (mm), rumo (grau), cima, titulo }`. */
export async function desenharFolhas(folhas, grupos, pasta, { silhuetas = [], materiaisDoGrupo = {} } = {}) {
  const playwright = await carregarPlaywright(REPO);
  if (!playwright) throw new Error('falta o Playwright: rode npm ci');
  const navegador = await abrirNavegador(playwright, { args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const saidas = [], rascunho = mkdtempSync(join(tmpdir(), 'folha-'));
  try {
    for (const [nome, linhas] of Object.entries(folhas)) {
      const inicio = Date.now(), celulas = [];
      let y = 0, largura = 0;
      for (const linha of linhas) {
        let x = 0;
        for (const c of linha) { celulas.push(c.letra ? { ...c, x, y } : { ...c, x, y, alvo: c.alvo.map((v) => v / 1000), meiaAltura: c.meiaAltura / 1000, rumo: (c.rumo * Math.PI) / 180, cima: ((c.cima ?? 0) * Math.PI) / 180 }); x += c.w + 3; }
        largura = Math.max(largura, x - 3); y += Math.max(...linha.map((c) => c.h)) + 3;
      }
      const usados = [...new Set(celulas.filter((c) => !c.letra).map((c) => c.grupo))];
      const comObjeto = (l) => ({ ...l, objeto: OBJETO });
      const dados = { materiais: comObjeto(MATERIAIS), materiaisDoGrupo: Object.fromEntries(Object.entries(materiaisDoGrupo).map(([g, l]) => [g, comObjeto(l)])), silhuetas, largura, altura: y - 3, celulas, grupos: Object.fromEntries(usados.map((g) => [g, grupo(grupos[g])])) };
      const pagina = await navegador.newPage();
      const erros = [];
      pagina.on('pageerror', (e) => erros.push(e.message));
      /* por arquivo: a folha de três robôs passa do tamanho que o navegador aceita numa mensagem */
      const html = join(rascunho, 'folha.html');
      writeFileSync(html, await empacotar(REPO, 'tools/corpo-robo/estudio', dados));
      await pagina.goto(pathToFileURL(html).href, { waitUntil: 'load', timeout: 180000 });
      const url = await pagina.evaluate(() => window.desenhar());
      await pagina.close();
      if (erros.length) throw new Error(erros.join('; '));
      const arquivo = join(pasta, `${nome}.png`), bytes = Buffer.from(url.split(',')[1], 'base64');
      mkdirSync(dirname(arquivo), { recursive: true }); writeFileSync(arquivo, bytes);
      console.log(`${arquivo}: ${bytes.length} bytes em ${((Date.now() - inicio) / 1000).toFixed(1)} s`);
      saidas.push(arquivo);
    }
  } finally { await navegador.close(); rmSync(rascunho, { recursive: true, force: true }); }
  return saidas;
}

const janela = (grupoDe, w, h, alvo, meiaAltura, rumo, cima = 0, titulo = '') => ({ grupo: grupoDe, w, h, alvo, meiaAltura, rumo, cima, titulo });

/** As peças da mão esquerda sozinhas, com os dedos na pose `{ dedo: [graus por junta] }`. */
export const maoSozinha = (robo, pose) => posicionar({ ...robo, blocos: robo.blocos.filter((q) => /^(mao|(indicador|medio|anelar|minimo|polegar)-\d)\.E$/.test(q.osso)) }, comMaoRelaxada({ duracao: 1, repete: false, canais: [] }, robo.motores, { E: pose }));
const RETA = Object.fromEntries(['indicador', 'medio', 'anelar', 'minimo', 'polegar'].map((d) => [d, [0, 0, 0]])), CURVA = { indicador: [12, 18, 12], medio: [16, 22, 14], anelar: [20, 25, 16], minimo: [24, 28, 18], polegar: [10, 15, 12] };

/** Vistas inteiras, de perto por parte, dos movimentos e da mão sozinha, em que se vê o que o braço e a coxa escondem. */
export async function ver(pasta, carcaca, ficha = 'realista') {
  const robo = montarRealista(carregarFicha(ficha), { carcaca }), k = robo.ficha.altura / 1300;
  /* as janelas são as do robô de referência, na altura deste */
  const vista = (g, w, h, alvo, meia, ...resto) => janela(g, w, h, alvo.map((v) => v * k), meia * k, ...resto);
  const grupos = { parado: postas(robo), reta: maoSozinha(robo, RETA), curva: maoSozinha(robo, CURVA) };
  for (const [nome, id, t] of [['andar', 'andar', 0.05], ['agachar', 'agachar', 0.5], ['pegar', 'pegar', 0.62], ['medir', 'medir', 0.5], ['virar', 'virar', 0.3]]) grupos[nome] = postas(robo, id, t);
  const P = (rumo, titulo) => vista('parado', 430, 780, [0, 650, 0], 690, rumo, 3, titulo);
  const perto = (alvo, meia, lista) => lista.map(([rumo, titulo, cima = 6]) => vista('parado', 560, 640, alvo, meia, rumo, cima, titulo));
  return desenharFolhas({
    inteiro: [[P(0, 'frente'), P(-35, 'três quartos'), P(-90, 'lado'), P(180, 'costas')]],
    pernas: [perto([0, 360, 0], 390, [[0, 'frente'], [-40, 'três quartos'], [-90, 'lado'], [150, 'atrás']])],
    bracos: [perto([180, 780, 0], 340, [[0, 'frente'], [60, 'de fora'], [140, 'atrás']]), perto([170, 505, 10], 90, [[-90, 'palma'], [60, 'dorso'], [0, 'frente']])],
    tronco: [perto([0, 1050, 0], 280, [[0, 'frente'], [-40, 'três quartos'], [-90, 'lado'], [180, 'costas']])],
    mao: [[['reta', 90, 0, 'dorso'], ['reta', -90, 0, 'palma'], ['reta', 0, 0, 'lado do polegar']], [['curva', 50, 15, 'três quartos'], ['curva', -40, 10, 'palma, curva'], ['curva', 180, 5, 'atrás']]].map((l) => l.map(([g, rumo, cima, titulo]) => vista(g, 560, 700, [168, 500, 12], 84, rumo, cima, titulo))),
    movimentos: [[['andar', -90], ['andar', -35], ['agachar', -60], ['pegar', -45], ['medir', 35], ['virar', 0]].map(([g, rumo]) => vista(g, 380, 640, [0, 620, 80], 700, rumo, 6, g))],
  }, grupos, pasta);
}

/** As duas carcaças lado a lado, no mesmo rumo: o corpo inteiro, o quadril de perto e as poses em que ele mais dobra. */
export async function comparar(pasta) {
  const ficha = carregarFicha('realista'), grupos = {};
  for (const carcaca of ['placas', 'lisa']) {
    const robo = montarRealista(ficha, { carcaca });
    grupos[carcaca] = postas(robo);
    for (const [id, t] of [['andar', 0.05], ['agachar', 0.5], ['pegar', 0.62]]) grupos[`${carcaca}-${id}`] = postas(robo, id, t);
  }
  const par = (w, h, alvo, meia, rumo, cima, titulo, pose = '') => ['placas', 'lisa'].map((c) => janela(`${c}${pose}`, w, h, alvo, meia, rumo, cima, `${c}: ${titulo}`));
  return desenharFolhas({
    'comparar-inteiro': [[...par(420, 760, [0, 650, 0], 690, 0, 3, 'frente'), ...par(420, 760, [0, 650, 0], 690, -35, 3, 'três quartos')], [...par(420, 760, [0, 650, 0], 690, -90, 3, 'lado'), ...par(420, 760, [0, 650, 0], 690, 180, 3, 'costas')]],
    'comparar-quadril': [[...par(560, 700, [0, 640, 0], 270, 0, 4, 'frente'), ...par(560, 700, [0, 640, 0], 270, -35, 8, 'três quartos')], [...par(560, 700, [0, 640, 0], 270, -90, 4, 'lado'), ...par(560, 700, [0, 640, 0], 270, 150, 8, 'atrás')]],
    'comparar-cabeca': [[...par(560, 600, [0, 1175, 0], 150, 0, 3, 'frente'), ...par(560, 600, [0, 1175, 0], 150, -38, 8, 'três quartos')], [...par(560, 600, [0, 1175, 0], 150, -90, 3, 'lado'), ...par(560, 600, [0, 1175, 0], 150, 145, 12, 'atrás')]],
    'comparar-tronco': [[...par(560, 700, [0, 1000, 0], 230, 0, 4, 'frente'), ...par(560, 700, [0, 1000, 0], 230, -35, 8, 'três quartos')], [...par(560, 700, [0, 1000, 0], 230, -90, 4, 'lado'), ...par(560, 700, [0, 1000, 0], 230, 160, 8, 'atrás')]],
    'comparar-poses': [[...par(420, 640, [0, 620, 80], 700, -60, 6, 'andar', '-andar'), ...par(420, 640, [0, 620, 80], 700, -60, 6, 'agachar', '-agachar')], [...par(420, 640, [0, 620, 80], 700, -45, 6, 'pegar', '-pegar'), ...par(420, 640, [0, 620, 80], 700, 130, 6, 'pegar, de trás', '-pegar')]],
  }, grupos, pasta);
}

/** Um exemplo de cada ferramenta de superfície, de perto. */
export async function ferramentas(pasta) {
  const p = (q, material = 'prata') => ({ material, ...q });
  const concha = S.concha({ secoes: [{ h: -60, a: 30, b: 26, r: 22 }, { h: 0, a: 42, b: 36, r: 24 }, { h: 60, a: 36, b: 30, r: 20 }], borda: 8 });
  const exemplos = {
    concha: [p(concha)],
    'contorno livre': [p(S.chapa(S.curva([[-55, -30], [0, -45], [55, -20], [40, 40], [0, 15], [-45, 40]], 8, true), { eixo: 2, de: -9, ate: 9, borda: 5 }))],
    garfo: [p(S.garfo({ centro: [0, 20, 0], raio: 34, espessura: 36, chapa: 9, pe: [[-70, -20], [-70, 20]] })), p(S.cilindro({ centro: [0, 20, 0], eixo: [1, 0, 0], raio: 30, de: -18, ate: 18, borda: 3 }), 'preto')],
    'tampa rente': [p(S.concha({ secoes: [{ h: -55, a: 30, b: 30, r: 30 }, { h: 55, a: 30, b: 30, r: 30 }], borda: 6 })), p(S.tampa({ centro: [0, 0, 29.5], eixo: [0, 0, 1], raio: 24, altura: 2 }))],
    aro: [p(S.cilindro({ centro: [0, 0, 0], eixo: [0, 1, 0], raio: 32, de: -55, ate: -5 })), p(S.aro({ centro: [0, 0, 0], eixo: [0, 1, 0], raio: 33, dentro: 24, largura: 7 }), 'preto'), p(S.cilindro({ centro: [0, 0, 0], eixo: [0, 1, 0], raio: 32, de: 5, ate: 55 }))],
    'linhas rebaixadas': [p(S.concha({ secoes: [{ h: -60, a: 45, b: 32, r: 24 }, { h: 60, a: 45, b: 32, r: 24 }], borda: 8, sulcos: [{ h: -20, largura: 4, fundo: 2 }], rebaixos: [{ u: 0.06, du: 0.02, h0: -12, h1: 55, fundo: 2 }] }))],
    rebaixo: [p(S.concha({ secoes: [{ h: -60, a: 45, b: 32, r: 24 }, { h: 60, a: 45, b: 32, r: 24 }], borda: 8, rebaixos: [{ u: 0, du: 0.16, h0: -35, h1: 35, fundo: 6, rampa: 4 }] }))],
    parafuso: [p(S.chapa([[-22, -18], [22, -18], [22, 18], [-22, 18]], { eixo: 2, de: -10, ate: 0, borda: 3 })), ...[-12, 12].map((x) => p(S.parafuso({ centro: [x, 0, 0], eixo: [0, 0, 1], raio: 6 }), 'preto'))],
    cabo: [p(S.cabo([[-45, -40, 0], [-10, -5, 25], [15, 5, -10], [45, 40, 10]], 6, { lados: 12, passos: 12 }), 'borracha')],
    grade: [p(S.chapa([[-40, -28], [40, -28], [40, 28], [-40, 28]], { eixo: 2, de: -10, ate: -3, borda: 3 })), p(S.grade({ centro: [0, 0, -1], eixo: [0, 0, 1], largura: 64, altura: 38, barras: 8, raio: 2 }), 'preto')],
    'normais com quina': [p(S.revolucao([[34, -30], [34, 10], [20, 30]], { n: 32 }))],
  };
  const grupos = Object.fromEntries(Object.entries(exemplos).map(([n, l]) => [n, l.map((q) => ({ ...q, vertices: q.vertices.map(([x, y, z]) => [x, y + 100, z]) }))]));
  const celulas = Object.keys(exemplos).map((n) => janela(n, 360, 360, [0, 100, 0], 78, -35, 20, n));
  return desenharFolhas({ ferramentas: [celulas.slice(0, 4), celulas.slice(4, 8), celulas.slice(8)] }, grupos, pasta);
}
