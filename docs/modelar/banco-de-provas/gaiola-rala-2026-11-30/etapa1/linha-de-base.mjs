/* linha-de-base.mjs — executa a receita atual do furgão, guarda a malha original (gz, em --saida) e a contagem por parte em linha-de-base.json.
 *   node linha-de-base.mjs [saida.gz] [receita.js] [nome-do-json] */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { AQUI, executar, contarPorParte, salvar } from './base.mjs';
const [saida, receita, nome = 'linha-de-base.json'] = process.argv.slice(2);
const n = await executar(receita);
const por = contarPorParte(n);
if (saida && saida !== '-') salvar(n, saida);
writeFileSync(resolve(AQUI, nome), `${JSON.stringify({ faces: n.F.size, triangulos: Object.values(por).reduce((a, b) => a + b, 0), porParte: por }, null, 1)}\n`);
console.log(n.F.size, Object.values(por).reduce((a, b) => a + b, 0));
