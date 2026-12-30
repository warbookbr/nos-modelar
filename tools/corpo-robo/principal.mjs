/* principal.mjs — o comando do nível principal do robô.
 *   node tools/corpo-robo/principal.mjs [contar]          triângulos por região contra o teto, e o arquivo exportado
 *   node tools/corpo-robo/principal.mjs pecas [região]    por peça, os triângulos do realista e os do nível, das que mais custam às que menos
 *   node tools/corpo-robo/principal.mjs ver [pasta]       o nível ao lado do realista; padrão: tmp/robo/principal */
import { pathToFileURL } from 'node:url';
import { pecasDosMotores } from '../../procedural/familias/corpo-robo/realista-arranjo.js';
import { ORCAMENTO_DO_PRINCIPAL, PARTES_DO_PRINCIPAL, TETOS_DO_PRINCIPAL, montarNivelPrincipal } from '../../procedural/familias/corpo-robo/realista-nivel-principal.js';
import { PARTES, montarRealista } from '../../procedural/familias/corpo-robo/realista.js';
import { contagens, exportarRobo } from './exportar.mjs';
import { carregarFicha } from './postura.mjs';
import { desenharFolhas, postas } from './realista-imagens.mjs';

const soma = (l) => l.reduce((s, q) => s + q.faces.length, 0);

/** Os triângulos de cada região no realista e no nível. */
export function regioes(ficha = carregarFicha('realista'), principal = montarNivelPrincipal(ficha)) {
  const { arranjo, deMotores } = principal;
  const de = { motores: [pecasDosMotores(arranjo, deMotores.ossos), principal.blocos.filter((q) => q.motor)] };
  for (const nome of Object.keys(PARTES_DO_PRINCIPAL)) de[nome] = [PARTES[nome](ficha, arranjo), PARTES_DO_PRINCIPAL[nome](ficha, arranjo)];
  return de;
}

function contar() {
  const ficha = carregarFicha('realista'), robo = montarNivelPrincipal(ficha);
  for (const [nome, [antes, agora]] of Object.entries(regioes(ficha, robo))) console.log(`${nome}: ${soma(agora)} de ${ORCAMENTO_DO_PRINCIPAL[nome]} triângulos (realista ${soma(antes)}, ${agora.length} de ${antes.length} peças)`);
  const medida = contagens(exportarRobo(robo).bytes);
  console.log(`arquivo: ${JSON.stringify(medida)}`);
  for (const [k, teto] of Object.entries(TETOS_DO_PRINCIPAL)) if (medida[k] > teto) console.log(`   ${k} ${medida[k]} acima de ${teto}`);
}

function pecas(regiao) {
  for (const [nome, [antes, agora]] of Object.entries(regioes())) {
    if (regiao && nome !== regiao) continue;
    const no = new Map(agora.map((q) => [q.nome, q.faces.length]));
    console.log(`-- ${nome}`);
    for (const q of antes.filter((x) => !x.nome.endsWith('.D')).sort((a, b) => (no.get(b.nome) ?? 0) - (no.get(a.nome) ?? 0))) console.log(`${q.nome}\t${q.faces.length}\t${no.get(q.nome) ?? 'fora'}`);
  }
}

const vista = (grupo, alvo, meiaAltura, rumo, cima, titulo, w = 420, h = 760) => ({ grupo, w, h, alvo, meiaAltura, rumo, cima, titulo });
/** As folhas com o realista e o nível lado a lado, no mesmo rumo. */
export async function ver(pasta = 'tmp/robo/principal') {
  const ficha = carregarFicha('realista'), robos = { realista: montarRealista(ficha), principal: montarNivelPrincipal(ficha) };
  const grupos = {};
  for (const [nome, robo] of Object.entries(robos)) {
    grupos[nome] = postas(robo);
    grupos[`${nome}-andar`] = postas(robo, 'andar', 0.05);
    grupos[`${nome}-pegar`] = postas(robo, 'pegar', 0.62);
  }
  const par = (alvo, meia, rumo, titulo, cima = 6, pose = '', w, h) => ['realista', 'principal'].map((g) => vista(`${g}${pose}`, alvo, meia, rumo, cima, `${g} ${titulo}`, w, h));
  return desenharFolhas({
    inteiro: [[...par([0, 650, 0], 690, 0, 'frente', 3), ...par([0, 650, 0], 690, -35, 'três quartos', 3)], [...par([0, 650, 0], 690, -90, 'lado', 3), ...par([0, 650, 0], 690, 180, 'costas', 3)]],
    perto: [
      [...par([0, 1180, 0], 130, -25, 'cabeça', 8, '', 640, 640), ...par([0, 1020, 0], 200, 180, 'costas', 6, '', 640, 640)],
      [...par([0, 1030, 0], 200, -30, 'peito', 8, '', 640, 640), ...par([170, 505, 10], 100, 60, 'mão', 8, '', 640, 640)],
      [...par([0, 700, 0], 190, -30, 'bacia', 8, '', 640, 640), ...par([80, 160, 0], 190, -40, 'pé', 10, '', 640, 640)],
    ],
    movimentos: [[...par([0, 620, 80], 700, -90, 'andar', 6, '-andar'), ...par([0, 620, 80], 700, -45, 'pegar', 6, '-pegar')]],
  }, grupos, pasta);
}

export async function rodar([comando = 'contar', arg]) {
  if (comando === 'contar') contar();
  else if (comando === 'pecas') pecas(arg);
  else if (comando === 'ver') await ver(arg);
  else { console.error(`comando desconhecido "${comando}"; aceitos: contar, pecas, ver`); return 1; }
  return 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) process.exitCode = await rodar(process.argv.slice(2));
