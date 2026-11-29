/* densidade-do-acervo.mjs — mede faces por decímetro quadrado e fração plana por parte em todas as peças do acervo, para fixar o limiar do aviso de
 * densidade do `descrever` (`densidadePorParte` em tools/modelar/descrever-peca.mjs). Uso:
 *   node docs/modelar/banco-de-provas/reduzir-poligonos-2026-11-27/densidade-do-acervo.mjs [--saida=<arquivo.json>] [peca ...]
 * Sem nomes, mede o acervo (`pecasDoAcervo`). Escreve `densidade-do-acervo.json` (uma linha por parte) e imprime a distribuição. Leva uns minutos. */
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(AQUI, '../../../..');
const imp = (p) => import(pathToFileURL(resolve(REPO, p)).href);
const { executarReceita } = await imp('src/autoria/executar-receita.js');
const { importarReceita, receitaDoModulo } = await imp('tools/modelar/importar-receita.mjs');
const { resolverCaminhoReceita } = await imp('tools/modelar/resolver-caminho-receita.mjs');
const { carregarManifold } = await imp('procedural/nucleo/manifold.js');
const { densidadePorParte } = await imp('tools/modelar/descrever-peca.mjs');
const { pecasDoAcervo } = await imp('tools/modelar/guardas/guarda-acervo.mjs');
await carregarManifold();

const args = process.argv.slice(2);
const saida = resolve(args.find((a) => a.startsWith('--saida='))?.split('=')[1] ?? resolve(AQUI, 'densidade-do-acervo.json'));
const nomes = args.filter((a) => !a.startsWith('--'));
const pecas = nomes.length ? nomes : await pecasDoAcervo();
const linhas = []; const falhas = [];
for (const nome of pecas) {
  try {
    const { neutro } = executarReceita(receitaDoModulo(await importarReceita(resolverCaminhoReceita(nome))));
    for (const p of densidadePorParte(neutro)) linhas.push({ peca: nome, parte: p.parte, faces: p.faces, areaDm2: +p.areaDm2.toFixed(4), facesPorDm2: +p.facesPorDm2.toFixed(2), fracaoPlana: +p.fracaoPlana.toFixed(3) });
  } catch (erro) { falhas.push({ peca: nome, erro: String(erro.message).split('\n')[0] }); }
}
writeFileSync(saida, `${JSON.stringify({ pecas: pecas.length, falhas, partes: linhas }, null, 1)}\n`);
const q = (v, f) => { const s = [...v].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(f * s.length))]; };
const grandes = linhas.filter((l) => l.faces >= 500);
console.log(JSON.stringify({ pecas: pecas.length, falhas: falhas.length, partes: linhas.length, partesCom500FacesOuMais: grandes.length, densidadeP50: q(linhas.map((l) => l.facesPorDm2), 0.5), densidadeP90: q(linhas.map((l) => l.facesPorDm2), 0.9), densidadeP99: q(linhas.map((l) => l.facesPorDm2), 0.99) }));
