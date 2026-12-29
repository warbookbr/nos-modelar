/* O corpo sem roupa que a revisão de 2026-12-29 reprovou (degrau no meio do braço), gravado em malha para servir de controle às ferramentas 1, 2, 3 e 5 da fatia 10.
   `malhas.json.gz` traz o esqueleto e as oito malhas (quatro compleições, de perto e de longe) com vértices, faces, pesos, zonas, vincos e anéis; não depende do gerador.
   `node ler.mjs` confere o sha256 e escreve os triângulos e o sha256 de cada malha; sai com erro se algo difere. */
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

export const COMPLEICOES = ['magro', 'medio', 'forte', 'pesado'];
export const DETALHES = ['perto', 'longe'];
export const TRIANGULOS = { perto: 3244, longe: 2136 };
export const SHA256 = '2604a593babceb15816eb916d3ac99ff85dfca00803f165aa4ede1f98b6a2ac5';
export const resumo = (x) => createHash('sha256').update(typeof x === 'string' ? x : JSON.stringify(x, (k, v) => (v instanceof Map ? { mapa: [...v] } : v))).digest('hex');
const texto = gunzipSync(readFileSync(new URL('./malhas.json.gz', import.meta.url))).toString();
if (resumo(texto) !== SHA256) throw new Error('malhas.json.gz não é o gravado: o sha256 difere');
/** `{ esqueleto, malhas }`; a chave de cada malha é `<compleição>-<detalhe>` e os pesos de cada ponto são um Map de osso para peso. */
export const { esqueleto, malhas } = JSON.parse(texto, (k, v) => (v && v.mapa ? new Map(v.mapa) : v));
export const corpo = (compleicao, detalhe = 'perto') => malhas[`${compleicao}-${detalhe}`];

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const c of COMPLEICOES) for (const d of DETALHES) {
    const m = corpo(c, d); console.log(c, d, 'triangulos', m.faces.length, 'pontos', m.vertices.length, 'malha', resumo(m).slice(0, 16), 'pesos', resumo(m.pesos).slice(0, 16));
    if (m.faces.length !== TRIANGULOS[d]) process.exitCode = 1;
  }
}
