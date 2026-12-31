/* carcaca.mjs — o comando das três carcaças do robô.
 *   node tools/corpo-robo/carcaca.mjs medir [ficha]              triângulos, vértices e a pior entrada de peça em peça, no repouso e nos movimentos
 *   node tools/corpo-robo/carcaca.mjs ver [pasta] [desenho...]   vistas com cor e sem cor, e a silhueta pequena
 *   node tools/corpo-robo/carcaca.mjs juri [pasta]               as figuras cegas em três ordens, com a chave ao lado da pasta */
import { pathToFileURL } from 'node:url';
import { lerClipe, prepararEsqueleto } from '../../modulos/movimento/src/cinematica.js';
import { contar } from '../../procedural/familias/corpo-robo/carcaca.js';
import { entradas, prepararContato } from '../../procedural/familias/corpo-robo/carcaca-contato.js';
import { DESENHOS } from '../../procedural/familias/corpo-robo/carcaca-desenhos.js';
import { montarRobo } from '../../procedural/familias/corpo-robo/robo.js';
import { juri, ver, vestir } from './carcaca-imagens.mjs';
import { carregarFicha } from './postura.mjs';


/** A pior entrada por par no repouso e em `quadros` instantes de cada movimento. */
export function medirContato(robo, { quadros = 20, movimentos = robo.movimentos.map((m) => m.id) } = {}) {
  const prep = prepararEsqueleto(robo.motores), preparadas = prepararContato(robo, robo.blocos), pior = new Map();
  const juntar = (onde, lista) => { for (const x of lista) { const k = `${x.a} | ${x.b}`, antes = pior.get(k); if (!antes || x.mm > antes.mm) pior.set(k, { ...x, onde }); } };
  juntar('repouso', entradas(preparadas, robo, prep, null));
  for (const id of movimentos) {
    const clipe = robo.movimentos.find((m) => m.id === id).clipe, leitor = lerClipe(prep, clipe), n = id === 'parado' ? 1 : quadros;
    for (let i = 0; i < n; i += 1) juntar(`${id}@${((clipe.duracao * i) / n).toFixed(2)}`, entradas(preparadas, robo, prep, leitor.postura((clipe.duracao * i) / n)));
  }
  return [...pior.values()].sort((a, b) => b.mm - a.mm);
}


export async function rodar([comando, ...resto]) {
  if (comando === 'medir') {
    const base = montarRobo(carregarFicha(resto[0] ?? 'primeiro'));
    for (const d of Object.keys(DESENHOS)) {
      const robo = vestir(base, d), c = contar(robo.blocos), pares = medirContato(robo);
      console.log(`${d}: ${robo.blocos.length} peças, ${c.triangulos} triângulos, ${c.vertices} vértices, ${pares.length} pares que se atravessam`);
      for (const x of pares.slice(0, 40)) console.log(`   ${x.a} em ${x.b}: ${x.mm.toFixed(1)} mm (${x.onde})`);
    }
    return 0;
  }
  if (comando === 'ver' || comando === 'juri') {
    if (comando === 'ver') ver(resto[0] ?? 'tmp/robo/ver', resto.slice(1)); else juri(resto[0] ?? 'tmp/robo/juri');
    return 0;
  }
  console.error(`comando desconhecido "${comando ?? ''}"; aceitos: medir, ver, juri`);
  return 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) process.exitCode = await rodar(process.argv.slice(2));
