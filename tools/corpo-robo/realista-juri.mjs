/* realista-juri.mjs — as figuras do júri cego do nível realista (ele, a terceira e a segunda montagem dele, no mesmo estúdio, cada anterior com os materiais que tinha) e a folha para comparar com as referências.
 * As montagens anteriores são geradas pelo código dos commits de `ANTERIORES`, extraídos para `tmp/robo` sem mexer na árvore. A ferramenta recusa, com erro, figura que falte, saia vazia ou seja de uma rodada antiga.
 *   node tools/corpo-robo/realista-juri.mjs [pasta]     padrão: tmp/robo/juri5; a chave fica em <pasta>.chave.json, fora dela */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { cinematicaDireta, lerClipe, prepararEsqueleto } from '../../modulos/movimento/src/cinematica.js';
import { GRAU, giroNoEixo } from '../../modulos/movimento/src/vetor.js';
import { clipeComDedos, comMaoRelaxada, montarRealista } from '../../procedural/familias/corpo-robo/realista.js';
import { carregarFicha } from './postura.mjs';
import { desenharFolhas, posicionar, postas } from './realista-imagens.mjs';

const LETRAS = ['P', 'Q', 'R'];
/* quem fica em cada linha, de cima para baixo */
export const ORDENS = [['novo', 'segunda', 'terceira'], ['terceira', 'novo', 'segunda']];
const POSES = { parado: ['parado', 0], andar: ['andar', 0.05], agachar: ['agachar', 0.5], pegar: ['pegar', 0.62] };
const ANTERIORES = { segunda: '3d81972ff', terceira: '2a7289cd4' };
/* uma folha toda de um tom só comprime para poucos milhares de bytes */
const MENOR_FIGURA = 20000;
const RAIZ = fileURLToPath(new URL('../../', import.meta.url));

/* uma montagem anterior, pelo código e pela ficha daquele commit */
async function montagem(nome, commit) {
  const pasta = `tmp/robo/${nome}-${commit}`;
  mkdirSync(`${RAIZ}${pasta}`, { recursive: true });
  execFileSync('git', ['archive', '--output', `${pasta}/codigo.tar`, commit, 'procedural', 'modulos'], { cwd: RAIZ });
  execFileSync('tar', ['-xf', 'codigo.tar'], { cwd: `${RAIZ}${pasta}` });
  const familia = `${RAIZ}${pasta}/procedural/familias/corpo-robo`, modulo = await import(pathToFileURL(`${familia}/realista.js`)), { MATERIAIS } = await import(pathToFileURL(`${familia}/realista-arranjo.js`));
  return [nome, modulo.montarRealista(JSON.parse(readFileSync(`${familia}/fichas/realista.json`, 'utf8'))), modulo.clipeComDedos, MATERIAIS];
}

/* onde o punho esquerdo está no pegar, em mm */
function naMao(robo, comDedos) {
  const [id, t] = POSES.pegar, clipe = comDedos(robo.movimentos.find((m) => m.id === id), robo.motores), prep = prepararEsqueleto(robo.motores);
  const corpo = cinematicaDireta(prep, lerClipe(prep, clipe).postura(t * clipe.duracao));
  return corpo.posicoes[prep.indice.get('mao.E')].map((v) => v * 1000);
}

const vista = (grupo, w, h, alvo, meiaAltura, rumo, cima = 3) => ({ grupo, w, h, alvo, meiaAltura, rumo, cima });

/* cada figura: as células de um corpo, dado o nome do grupo de cada postura e a altura do ombro dele */
const FIGURAS = {
  'fig-01': (g) => [0, 45, 90, 180, -135].map((r) => vista(g('parado'), 340, 700, [0, 650, 0], 690, r)),
  'fig-02': (g) => [['andar', 90], ['andar', 40], ['agachar', 60], ['pegar', 90], ['pegar', 40]].map(([q, r]) => vista(g(q), 420, 620, [0, 620, 130], 690, r, 6)),
  'fig-03': (g) => [0, -35, 90].map((r) => vista(g('silhueta'), 140, 210, [0, 650, 0], 720, r, 0)),
  'fig-04': (g, ombro) => [0, -40, -90, 160].map((r) => vista(g('parado'), 420, 420, [150, ombro - 30, 0], 150, r, 10)),
  'fig-05': (g) => [0, 40, 90, 150].map((r) => vista(g('parado'), 420, 620, [85, 525, 0], 260, r, 6)),
  'fig-06': (g) => [0, 40, 90, 180].map((r) => vista(g('parado'), 420, 420, [0, 1185, 0], 150, r, 6)),
  /* a mão segurando a caixa, de perto, e as costas */
  'fig-07': (g, ombro, [x, y, z]) => [[90, 10], [50, 20], [130, 25]].map(([r, c]) => vista(g('pegar'), 560, 520, [x, y - 50, z + 10], 120, r, c)),
  'fig-08': (g, ombro) => [...[180, 145, -145].map((r) => vista(g('parado'), 340, 700, [0, 650, 0], 690, r)), vista(g('parado'), 640, 700, [0, ombro - 90, 0], 270, 180, 8)],
};

/** As figuras que o júri tem de receber, relativas à pasta. */
export const figurasDoJuri = () => [...ORDENS.flatMap((_, o) => Object.keys(FIGURAS).map((f) => `ordem${o + 1}/${f}.png`)), 'contra-referencia.png'];

/** Recusa a rodada em que alguma figura falta, sai vazia ou ficou de antes de `desde` (milissegundos). */
export function conferirFiguras(pasta, { desde = 0 } = {}) {
  const ruins = figurasDoJuri().flatMap((nome) => {
    let s; try { s = statSync(join(pasta, nome)); } catch { return [`${nome}: falta`]; }
    if (s.size < MENOR_FIGURA) return [`${nome}: vazia (${s.size} bytes)`];
    return s.mtimeMs < desde ? [`${nome}: é de uma rodada anterior`] : [];
  });
  if (ruins.length) throw new Error(`júri sem figura: ${ruins.join('; ')}`);
}

export async function juri(pasta) {
  /* a folga cobre o relógio grosso do sistema de arquivos */
  const desde = Date.now() - 2000;
  const todos = [['novo', montarRealista(carregarFicha('realista')), clipeComDedos], ...await Promise.all(Object.entries(ANTERIORES).map((a) => montagem(...a)))];
  const corpo = Object.fromEntries(todos.map((c) => [c[0], c]));
  const grupos = {}, materiaisDoGrupo = {};
  for (const [nome, robo, comDedos, materiais] of todos) {
    for (const [q, [id, t]] of Object.entries(POSES)) grupos[`${nome}-${q}`] = postas(robo, id, t, comDedos);
    grupos[`${nome}-silhueta`] = grupos[`${nome}-parado`].slice();
    if (materiais) for (const q of [...Object.keys(POSES), 'silhueta']) materiaisDoGrupo[`${nome}-${q}`] = materiais;
  }
  const silhuetas = todos.map(([nome]) => `${nome}-silhueta`);
  for (const [o, ordem] of ORDENS.entries()) {
    const folhas = Object.fromEntries(Object.entries(FIGURAS).map(([figura, celulas]) => [figura, ordem.map((quem, i) => {
      const [nome, robo, comDedos] = corpo[quem], linha = celulas((q) => `${nome}-${q}`, robo.ficha.alturaDoOmbro, naMao(robo, comDedos));
      return [{ letra: LETRAS[i], w: 70, h: linha[0].h }, ...linha];
    })]));
    await desenharFolhas(folhas, grupos, `${pasta}/ordem${o + 1}`, { silhuetas, materiaisDoGrupo });
  }
  const chave = Object.fromEntries(ORDENS.map((ordem, o) => [`ordem${o + 1}`, Object.fromEntries(ordem.map((nome, i) => [LETRAS[i], nome]))]));
  writeFileSync(`${pasta}.chave.json`, `${JSON.stringify({ commits: ANTERIORES, ...chave }, null, 2)}\n`);
  await contraReferencia(pasta, corpo.novo[1]);
  conferirFiguras(pasta, { desde });
}

/* as vistas do realista nas poses das referências: braços abertos de frente e de costas, para a frente de lado, e o braço e a perna de perto */
async function contraReferencia(pasta, robo) {
  const erguidos = (junta, graus) => {
    const canais = ['E', 'D'].map((lado) => {
      const osso = robo.motores.ossos.find((o) => o.nome === `${junta}.${lado}`), q = giroNoEixo(Object.values(osso.eixos)[0], graus * GRAU);
      return { osso: osso.nome, caminho: 'rotacao', interpolacao: 'linear', tempos: [0, 1], valores: [q, q] };
    });
    return posicionar(robo, comMaoRelaxada({ duracao: 1, repete: false, canais }, robo.motores));
  };
  const grupos = { abertos: erguidos('ombro-abrir', 90), frente: erguidos('ombro-inclinar', -90), parado: postas(robo) };
  await desenharFolhas({ 'contra-referencia': [
    [vista('abertos', 900, 800, [0, 680, 0], 700, 0), vista('frente', 620, 800, [0, 680, 150], 700, -90), vista('abertos', 900, 800, [0, 680, 0], 700, 180)],
    [[-50, 'parado'], [130, 'parado']].map(([r, g]) => vista(g, 500, 800, [195, 760, 0], 345, r, 8)).concat([[-35, 'parado'], [145, 'parado']].map(([r, g]) => vista(g, 708, 800, [0, 370, 0], 390, r, 8))),
    [vista('parado', 800, 800, [0, 1190, 0], 135, -30, 5)],
  ] }, grupos, pasta);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await juri(process.argv[2] ?? 'tmp/robo/juri5');
