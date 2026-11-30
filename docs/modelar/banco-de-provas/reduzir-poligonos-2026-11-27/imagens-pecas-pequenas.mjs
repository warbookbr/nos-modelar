/* imagens-pecas-pequenas.mjs — as imagens de antes e depois de uma parte pequena do furgão, de perto: luz rasante (10 graus do plano da imagem, dois
 * azimutes) e a vista normal (luz a 55 graus, de frente), para a pessoa julgar a forma. Lê dois arquivos de `medir-pecas-pequenas.mjs --salvar=`.
 * Uso: node .../imagens-pecas-pequenas.mjs --antes=original.json --depois=depois.json --parte=copoPosicaoFarolEsquerdo --vista=frente --saida=<prefixo> */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { luzRasante } from './luz-rasante.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const arg = (n) => process.argv.slice(2).find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const parte = arg('parte'); const vista = arg('vista') ?? 'frente';
const monta = (arquivo, pre) => {
  const V = new Map(); const F = new Map(); let n = 0;
  for (const vs of JSON.parse(readFileSync(arquivo, 'utf8')).poligonos[parte]) {
    const ids = vs.map((p) => { const id = `${pre}${V.size}`; V.set(id, p); return id; });
    F.set(`${pre}f${n++}`, { vs: ids, parte });
  }
  return { V, F };
};
const prefixo = resolve(AQUI, arg('saida') ?? parte);
const antes = monta(arg('antes'), 'a'); const depois = monta(arg('depois'), 'd');
const relatorio = [
  ...luzRasante(antes, depois, prefixo, { vista, azimutes: [20, 160], elevacao: 10, sufixo: '-rasante' }),
  ...luzRasante(antes, depois, prefixo, { vista, azimutes: [45], elevacao: 55, sufixo: '-normal' }),
];
console.log(JSON.stringify(relatorio, null, 1));
