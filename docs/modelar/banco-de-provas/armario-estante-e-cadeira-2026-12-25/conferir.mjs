/* conferir.mjs — compara cada receita de armário, estante e cadeira com a peça do jogo de mesmo nome, só pelas partes do móvel.
   Uso: node <este arquivo> <pasta dos .glb do jogo> [--so=<expressão>] [--glb=<pasta de saída>]. Acusa medida a mais de 5 mm,
   mais de 110% dos triângulos, face sem parte, vértice solto, duas gerações diferentes e material sem o mesmo nome e tom no
   jogo. Sai com 1 quando acusa algo. */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { exportarGltf } from '../../../../modulos/exportador-gltf/src/index.js';
import { executarReceita } from '../../../../src/autoria/executar-receita.js';
import { triangulosDoGlb } from '../../../../tools/modelar/vestir.mjs';
import { OBJETOS, glbsDoJogo } from './medir.mjs';

const PASTA = 'tools/fixtures/armario-estante-e-cadeira';
const opcao = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const jogo = process.argv[2];
if (!jogo) { console.error('uso: node conferir.mjs <pasta dos .glb do jogo> [--so=<expressão>] [--glb=<pasta>]'); process.exit(1); }
const so = new RegExp(opcao('so') ?? '.'), saida = opcao('glb');
if (saida) mkdirSync(saida, { recursive: true });

const lados = (T) => [0, 1, 2].map((e) => { const v = T.flatMap((t) => t.p.map((p) => p[e])); return (Math.max(...v) - Math.min(...v)) * 1000; });
const srgb = (v) => Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055));
function tons(glb) {
  const b = Buffer.from(glb), json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8'));
  return new Map((json.materials ?? []).map((m) => [m.name, (m.pbrMetallicRoughness?.baseColorFactor ?? [1, 1, 1]).slice(0, 3).map(srgb).join(',')]));
}
const pecas = glbsDoJogo(jogo);
let falhas = 0, refeitas = 0, variantes = 0;
for (const arquivo of readdirSync(PASTA).filter((a) => a.endsWith('.receita.js') && so.test(a)).sort()) {
  const nome = arquivo.slice(0, -'.receita.js'.length), R = await import(pathToFileURL(resolve(PASTA, arquivo)).href);
  const gerar = () => {
    const { neutro } = executarReceita({ PASSOS: R.PASSOS, MATERIAIS: R.MATERIAIS, PARAMS: {}, TOPO: {}, ALIASES: [] });
    return { neutro, glb: exportarGltf({ nome, neutro, materiais: R.MATERIAIS }).bytes };
  };
  const { neutro, glb } = gerar(), T = triangulosDoGlb(glb), erros = [];
  const sha = (b) => createHash('sha256').update(b).digest('hex');
  if (sha(glb) !== sha(gerar().glb)) erros.push('duas gerações diferentes');
  if (neutro.orfaos?.length) erros.push(`${neutro.orfaos.length} vértices soltos`);
  const semParte = [...neutro.F.values()].filter((f) => !f.parte).length;
  if (semParte) erros.push(`${semParte} faces sem parte`);
  const daPeca = pecas.get(`jp-${nome}`);
  let texto = 'variante';
  if (daPeca) {
    refeitas++;
    const bytes = readFileSync(daPeca), J = triangulosDoGlb(bytes).filter((t) => !OBJETOS[`jp-${nome}`]?.test(t.parte));
    const b = lados(J), d = lados(T).map((v, e) => Math.abs(v - b[e]));
    texto = `diferença ${Math.max(...d).toFixed(1)} mm, ${T.length}/${J.length} triângulos`;
    if (Math.max(...d) > 5) erros.push(`medidas a ${d.map((v) => v.toFixed(1)).join(' × ')} mm`);
    if (T.length > J.length * 1.1) erros.push('triângulos acima de 110%');
    const deLa = tons(bytes);
    for (const [m, tom] of tons(glb)) if (deLa.get(m) !== tom) erros.push(`material ${m}: ${tom}, no jogo ${deLa.get(m) ?? 'não existe'}`);
  } else { variantes++; texto += `, ${T.length} triângulos`; }
  if (erros.length) falhas++;
  if (saida) writeFileSync(join(saida, `${nome}.glb`), glb);
  console.log(`${erros.length ? 'FALHOU' : 'ok'} ${nome}: ${[texto, ...erros].join('; ')}`);
}
console.log(`${refeitas} peças do jogo, ${variantes} variantes, ${falhas} com falha`);
process.exit(falhas ? 1 : 0);
