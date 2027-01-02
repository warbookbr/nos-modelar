/* medir.mjs — a linha de base dos objetos de cenário: em que leva e família cada um entra (`divisao.json`, ao lado), os seis limites
   da caixa em relação à origem, os triângulos, as partes e o que ele tem de vidro, água ou tela. Recusa objeto sem arquivo, repetido ou
   fora da divisão. Uso: node <este arquivo> <pasta dos .glb> [--gravar], que regrava a tabela do README ao lado. */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { triangulosDoGlb } from '../../../../tools/modelar/vestir.mjs';

const aqui = (n) => new URL(n, import.meta.url), pasta = process.argv[2];
if (!pasta) { console.error('uso: node medir.mjs <pasta dos .glb> [--gravar]'); process.exit(1); }
const arquivos = new Map(readdirSync(pasta, { recursive: true }).filter((a) => a.endsWith('.glb')).map((a) => [basename(a, '.glb'), join(pasta, a)]));
const materiais = (b) => (JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')).materials ?? []).map((m) => m.name ?? '');
const ESPECIAIS = { vidro: /^(vidro|janela)/, água: /^agua/, tela: /^tela/ };
const linhas = [], vistos = new Set(), faltas = [];
for (const [leva, { familias }] of Object.entries(JSON.parse(readFileSync(aqui('divisao.json'), 'utf8')))) for (const [familia, { objetos }] of Object.entries(familias)) for (const nome of objetos) {
  if (vistos.has(nome)) faltas.push(`${nome} está em duas famílias`); vistos.add(nome);
  if (!arquivos.has(nome)) { faltas.push(`${nome} não tem .glb`); continue; }
  const b = readFileSync(arquivos.get(nome)), T = triangulosDoGlb(b), m = materiais(b);
  const eixo = (e) => { let a = Infinity, z = -Infinity; for (const t of T) for (const p of t.p) { a = Math.min(a, p[e]); z = Math.max(z, p[e]); } return `${Math.round(a * 1000)} a ${Math.round(z * 1000)}`; };
  linhas.push(`| ${leva} | \`${familia}\` | \`${nome}\` | ${[0, 1, 2].map(eixo).join(' | ')} | ${T.length} | ${new Set(T.map((t) => t.parte)).size} | ${Object.entries(ESPECIAIS).filter(([, r]) => m.some((x) => r.test(x))).map(([n]) => n).join(', ') || '–'} |`);
}
if (faltas.length) { console.error(faltas.join('\n')); process.exit(1); }
const tabela = ['| Leva | Família | Objeto | x (mm) | y (mm) | z (mm) | Triângulos | Partes | Tem |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- |', ...linhas].join('\n');
if (process.argv.includes('--gravar')) {
  const r = aqui('README.md'), t = readFileSync(r, 'utf8').replaceAll('\r\n', '\n'); writeFileSync(r, `${t.slice(0, t.indexOf('<!-- tabela -->'))}<!-- tabela -->\n\n${tabela}\n`);
} else console.log(tabela);
console.error(`${linhas.length} objetos`);
