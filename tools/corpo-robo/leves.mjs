/* leves.mjs — o comando dos níveis leves do robô.
 *   npm run robo -- leves [conferir]      os três contra os tetos e as regras de forma, e a peça contra peça nos oito movimentos
 *   npm run robo -- leves pecas <nível>   por peça, os triângulos do nível, das que mais custam às que menos
 *   npm run robo -- leves ver [pasta]     os três ao lado do realista; padrão: tmp/robo/leves
 * Os três aceitam `--ficha=<nome ou arquivo>`; sem ela vale o robô de referência. */
import { pathToFileURL } from 'node:url';
import { conferirNivel, contatoDoNivel } from '../../procedural/familias/corpo-robo/realista-niveis-conferencia.js';
import { NIVEIS_LEVES, TETOS_DOS_NIVEIS, montarNivel } from '../../procedural/familias/corpo-robo/realista-niveis.js';
import { montarRealista, verticesDoExportado } from '../../procedural/familias/corpo-robo/realista.js';
import { carregarFicha, fichaPedida } from './postura.mjs';
import { desenharFolhas, postas } from './realista-imagens.mjs';

const NOMES = Object.keys(NIVEIS_LEVES), triangulos = (l) => l.reduce((s, q) => s + q.faces.length, 0);

function conferir(pedida) {
  const ficha = carregarFicha(pedida), cheio = montarRealista(ficha);
  let ok = true;
  for (const nome of NOMES) {
    const robo = montarNivel(ficha, nome), { triangulos: t, vertices: v } = TETOS_DOS_NIVEIS[nome];
    const recusas = [...conferirNivel(robo, nome, cheio), ...contatoDoNivel(robo, nome, { quadros: 1, extremos: true }).map((x) => `${x.a} entra ${x.mm.toFixed(2)} mm em ${x.b} em ${x.onde}`)];
    console.log(`${nome}: ${triangulos(robo.blocos)} de ${t} triângulos, ${verticesDoExportado(robo.blocos)} de ${v} vértices; ${recusas.join('; ') || 'sem recusa'}`);
    ok &&= !recusas.length;
  }
  return ok ? 0 : 1;
}

function pecas(nome, pedida) {
  for (const q of montarNivel(carregarFicha(pedida), nome).blocos.filter((x) => !x.nome.endsWith('.D')).sort((a, b) => b.faces.length - a.faces.length)) console.log(`${q.nome}\t${q.faces.length}`);
  return 0;
}

/** As folhas com o realista e os três níveis lado a lado, no mesmo rumo. */
export async function ver(pasta = 'tmp/robo/leves', pedida = 'realista') {
  const ficha = carregarFicha(pedida), k = ficha.altura / 1300, robos = [['realista', montarRealista(ficha)], ...NOMES.map((n) => [n, montarNivel(ficha, n)])], grupos = {};
  for (const [nome, robo] of robos) { grupos[nome] = postas(robo); grupos[`${nome}-andar`] = postas(robo, 'andar', 0.05); grupos[`${nome}-pegar`] = postas(robo, 'pegar', 0.62); }
  const linha = (rumo, cima, alvo, meiaAltura, h = 760, pose = '') => robos.map(([nome]) => ({ grupo: `${nome}${pose}`, w: 480, h, alvo: alvo.map((v) => v * k), meiaAltura: meiaAltura * k, rumo, cima, titulo: nome }));
  return desenharFolhas({
    niveis: [linha(-30, 5, [0, 650, 0], 690), linha(155, 5, [0, 650, 0], 690), linha(-25, 8, [0, 1090, 0], 210, 480), linha(50, 8, [140, 480, 0], 190, 480)],
    movimentos: [linha(-90, 6, [0, 620, 80], 700, 760, '-andar'), linha(-45, 6, [0, 620, 80], 700, 760, '-pegar')],
  }, grupos, pasta);
}

export async function rodar(argumentos) {
  const [pedida, [comando = 'conferir', arg]] = fichaPedida(argumentos);
  if (comando === 'conferir') return conferir(pedida);
  if (comando === 'pecas') return pecas(arg, pedida);
  if (comando === 'ver') { await ver(arg, pedida); return 0; }
  console.error(`comando desconhecido "${comando}"; aceitos: conferir, pecas, ver`);
  return 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) process.exitCode = await rodar(process.argv.slice(2));
