/* fichas.mjs — as fichas salvas de `procedural/familias/corpo/personagens/`: mostra, grava com o sha256 da malha e confere que o gerador ainda faz a mesma. */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FICHAS } from '../../procedural/familias/corpo/camadas.js';
import { malhaDaFicha, resolver, serializar } from '../../procedural/familias/corpo/ficha.js';
import { medirRosto } from '../../procedural/familias/corpo/medidas-do-rosto.js';

export const PASTA = join(resolve(dirname(fileURLToPath(import.meta.url)), '../..'), 'procedural/familias/corpo/personagens');
/** As três malhas de um personagem: a de perto, a de longe e a em partes. */
const VERSOES = { perto: {}, longe: { detalhe: 'longe' }, rigido: { nivel: 0 } };
export const nomesSalvos = (pasta = PASTA) => readdirSync(pasta).filter((n) => n.endsWith('.json')).map((n) => n.slice(0, -5)).sort();

export function lerSalva(nome, pasta = PASTA) {
  const arquivo = join(pasta, `${nome}.json`);
  if (!existsSync(arquivo)) throw new Error(`corpo: não há ficha salva '${nome}'; existem: ${nomesSalvos(pasta).join(', ')}`);
  return JSON.parse(readFileSync(arquivo, 'utf8'));
}

/** O sha256 dos vértices, faces, pesos, zonas e ângulos de sombreado. */
export function sha256DaMalha({ vertices, faces, pesos, zonas, vincos }) {
  return `sha256:${createHash('sha256').update(JSON.stringify([vertices, faces, pesos.map((p) => [...p]), zonas, vincos])).digest('hex')}`;
}
export const shasDa = (ficha) => Object.fromEntries(Object.entries(VERSOES).map(([v, opcoes]) => [v, sha256DaMalha(malhaDaFicha(ficha, opcoes))]));

/** Grava a ficha resolvida com o sha256. A de origem em `camadas.js` vale; sem ela, a do arquivo, que assim aceita a malha nova. */
export function guardar(nome, pasta = PASTA) {
  const { malha: antes, ...origem } = Object.hasOwn(FICHAS, nome) ? { ...FICHAS[nome], malha: existsSync(join(pasta, `${nome}.json`)) ? lerSalva(nome, pasta).malha : undefined } : lerSalva(nome, pasta);
  const ficha = resolver(origem); const malha = shasDa(ficha); const arquivo = join(pasta, `${nome}.json`);
  writeFileSync(arquivo, serializar({ ...ficha, malha }));
  return { arquivo, mudou: Object.keys(VERSOES).filter((v) => antes?.[v] !== malha[v]) };
}

/** Uma linha por personagem salvo: `{ nome, recusa }`, com a recusa nula quando a malha é a gravada. */
export function conferirSalvas(pasta = PASTA) {
  return nomesSalvos(pasta).map((nome) => {
    try {
      const salva = lerSalva(nome, pasta); if (salva.id !== nome) return { nome, recusa: `o arquivo é '${nome}', e a ficha diz id '${salva.id}'` };
      if (!salva.malha) return { nome, recusa: `sem sha256 gravado; rode npm run corpo -- guardar ${nome}` };
      const agora = shasDa(salva); const difere = Object.keys(VERSOES).filter((v) => agora[v] !== salva.malha[v]);
      return { nome, recusa: difere.length ? `a malha mudou em ${difere.join(', ')} (${difere.map((v) => `${salva.malha[v].slice(7, 19)} virou ${agora[v].slice(7, 19)}`).join(', ')})` : null };
    } catch (e) { return { nome, recusa: e.message }; }
  });
}

/** O texto de `corpo ficha <nome>`: a ficha resolvida e as medidas das três malhas. */
export function mostrar(nome, pasta = PASTA) {
  const ficha = resolver(lerSalva(nome, pasta));
  const medidas = Object.entries(VERSOES).map(([v, opcoes]) => { const m = malhaDaFicha(ficha, opcoes); const y = m.vertices.map((p) => p[1]); return `  ${v.padEnd(7)} ${m.faces.length} triângulos, ${m.vertices.length} vértices, ${(Math.max(...y) - Math.min(...y)).toFixed(0)} mm de altura, ${sha256DaMalha(m).slice(0, 19)}`; });
  const r = medirRosto(malhaDaFicha(ficha));
  return `${serializar(ficha)}${nome}:\n${medidas.join('\n')}\n  rosto   olhos a ${(100 * r.olhosNaAltura).toFixed(0)}% do alto, ${r.larguraEmOlhos.toFixed(1)} olhos de largura, ${r.entreOlhos.toFixed(1)} entre os olhos, boca aberta ${r.abertura.toFixed(1)} mm`;
}
