/* folhas.mjs — as folhas de imagem da etapa 1: para cada grupo de partes mudadas e para o furgão inteiro, a luz rasante da malha ORIGINAL e da NOVA lado a lado, com a diferença
 * ampliada 8 vezes (preto: igual; cinza: a luz difere; magenta: pixel que só uma das duas cobre), a 20 e a 160 graus, com rótulo e a contagem de triângulos de cada quadro.
 *
 *   node folhas.mjs --original=/caminho/original.gz --nova=/caminho/nova.gz [--resultado=resultado.json] [--so=grupo]
 *
 * Escreve `folhas/<grupo>.png` ao lado deste arquivo. O desenho é o de `luz-rasante.mjs` (reduzir-poligonos-2026-11-27); as partes de trás são giradas 180 graus em y para a vista da frente. */
import { mkdirSync, readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { AQUI, REPO, carregar, contarPorParte } from './base.mjs';
const { luzRasante } = await import(pathToFileURL(resolve(REPO, 'docs/modelar/banco-de-provas/reduzir-poligonos-2026-11-27/luz-rasante.mjs')).href);
const ARGS = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), true] : [a.slice(2, i), a.slice(i + 1)]; }));
const original = carregar(ARGS.original); const nova = carregar(ARGS.nova);
const resultado = ARGS.resultado && existsSync(resolve(AQUI, ARGS.resultado)) ? JSON.parse(readFileSync(resolve(AQUI, ARGS.resultado), 'utf8')) : null;
const girar = (m) => ({ V: new Map([...m.V].map(([id, p]) => [id, [-p[0], p[1], -p[2]]])), F: m.F });
const GRUPOS = {
  'vidros-das-portas-traseiras': { titulo: 'vidros das portas traseiras (planos)', partes: ['vidroPortaTraseiraEsquerda', 'vidroPortaTraseiraDireita'], vista: 'frente', tras: true },
  'refletores-do-farol': { titulo: 'refletores do farol e copos (lathe)', partes: ['refletorFarolAltoEsquerdo', 'refletorFarolAltoDireito', 'refletorFarolBaixoEsquerdo', 'refletorFarolBaixoDireito', 'copoPosicaoFarolEsquerdo', 'copoPosicaoFarolDireito'], vista: 'frente' },
  'refletores-da-luz-de-canto': { titulo: 'refletores das luzes de canto', partes: ['refletorLuzDeCantoEsquerda', 'refletorLuzDeCantoDireita'], vista: 'tresquartos' },
  'refletores-do-pisca': { titulo: 'refletores dos piscas laterais', partes: ['refletorPiscaLateralEsquerdo', 'refletorPiscaLateralDireito'], vista: 'lado' },
  'saias-molduras-e-forros': { titulo: 'saias das portas, molduras e forros dos arcos', partes: ['saiaPortaCorrer', 'saiaPortaCabineEsquerda', 'saiaPortaCabineDireita', 'saiaPresaEsquerda', 'saiaPresaDireita', 'molduraArcoDianteiroEsquerdo', 'molduraArcoDianteiroDireito', 'molduraArcoTraseiroEsquerdo', 'molduraArcoTraseiroDireito', 'forroArcoDianteiroEsquerdo', 'forroArcoDianteiroDireito', 'forroArcoTraseiroEsquerdo', 'forroArcoTraseiroDireito'], vista: 'lado' },
  'furgao-lado': { titulo: 'furgão inteiro, de lado', partes: null, vista: 'lado' },
  'furgao-tresquartos': { titulo: 'furgão inteiro, de três quartos', partes: null, vista: 'tresquartos' },
};
const LARGURA = 640; const ALTURA_ROTULO = 34; const ALTURA_LEGENDA = 56; const GAP = 8; const FUNDO = { r: 40, g: 44, b: 52, alpha: 1 };
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const texto = (t, w, h, { tamanho = 19 } = {}) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><text x="8" y="${h - 10}" font-family="DejaVu Sans, sans-serif" font-size="${tamanho}" fill="#e8ecf2">${esc(t)}</text></svg>`);
const reduzir = (f) => sharp(f).resize({ width: LARGURA, kernel: 'lanczos3' }).png().toBuffer({ resolveWithObject: true });
const tri = (m, conj) => { let n = 0; for (const f of m.F.values()) if (!conj || conj.has(f.parte)) n += f.vs.length - 2; return n; };
mkdirSync(resolve(AQUI, 'folhas'), { recursive: true }); mkdirSync(resolve(AQUI, 'folhas/soltas'), { recursive: true });

for (const [id, g] of Object.entries(GRUPOS)) {
  if (typeof ARGS.so === 'string' && ARGS.so !== id) continue;
  const conj = g.partes ? new Set(g.partes) : null;
  const O = g.tras ? girar(original) : original; const N = g.tras ? girar(nova) : nova;
  const prefixo = resolve(AQUI, 'folhas/soltas', id);
  const recortar = conj ? (f) => conj.has(f.parte) : null;
  luzRasante(O, N, prefixo, { vista: g.vista, largura: conj ? 1400 : 1800, recortar });
  const imgs = {};
  for (const az of [20, 160]) for (const k of ['original', 'reduzida', 'diferenca-x8']) imgs[`${az}-${k}`] = await reduzir(`${prefixo}-${g.vista}-${az}-${k}.png`);
  const h = imgs['20-original'].info.height;
  const W = 3 * LARGURA + 4 * GAP; const H = ALTURA_LEGENDA + 2 * (ALTURA_ROTULO + h) + 3 * GAP;
  const x = (c) => GAP + c * (LARGURA + GAP); const yRot = (l) => ALTURA_LEGENDA + GAP + l * (ALTURA_ROTULO + h + GAP); const yImg = (l) => yRot(l) + ALTURA_ROTULO;
  const ta = tri(original, conj); const tn = tri(nova, conj);
  const linhaDesvio = resultado && g.partes ? g.partes.map((p) => resultado.partes.find((q) => q.parte === p)).filter(Boolean).map((q) => `${q.parte} ${q.desvioMm} mm`).join('; ') : '';
  const camadas = [
    { input: texto(`${g.titulo}: luz rasante a 20° e a 160°; original ${ta} triângulos, nova ${tn}`, W, 30, { tamanho: 20 }), left: 0, top: 0 },
    { input: texto(linhaDesvio.length > 230 ? `${linhaDesvio.slice(0, 227)}...` : linhaDesvio || 'o furgão inteiro', W, ALTURA_LEGENDA - 24, { tamanho: 14 }), left: 0, top: 28 },
  ];
  [20, 160].forEach((az, l) => ['original', 'reduzida', 'diferenca-x8'].forEach((k, c) => {
    const rot = k === 'original' ? `original, luz a ${az}°` : k === 'reduzida' ? `nova, luz a ${az}°` : `diferença x8, luz a ${az}°`;
    camadas.push({ input: texto(rot, LARGURA, ALTURA_ROTULO), left: x(c), top: yRot(l) }, { input: imgs[`${az}-${k}`].data, left: x(c), top: yImg(l) });
  }));
  await sharp({ create: { width: W, height: H, channels: 4, background: FUNDO } }).composite(camadas).png().toFile(resolve(AQUI, 'folhas', `${id}.png`));
  console.log(id, ta, '->', tn);
}
