/* pagina.mjs — monta uma página única de `pagina/`, com o three dentro e os dados em texto, que abre do disco sem servidor. */
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const PASTA = join(REPO, 'tools/humanoide/pagina');
const naTag = (programa) => programa.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
/* nos dados, todo `<` vai escrito como \u003c, que o JSON entende e o HTML não */
const noJson = (dados) => JSON.stringify(dados).replace(/</g, '\\u003c');

/** `qual` é `lote` ou `lugares`; `dados` entra em `<script id="dados">`. */
export async function montarPagina(qual, dados) {
  const saida = await build({
    root: REPO, configFile: false, logLevel: 'error', publicDir: false,
    build: { write: false, minify: true, lib: { entry: join(PASTA, `${qual}.js`), formats: ['iife'], name: 'Pagina' } },
  });
  const programa = [saida].flat()[0].output.find((o) => o.type === 'chunk').code;
  return readFileSync(join(PASTA, `${qual}.html`), 'utf8').replace('/*DADOS*/', () => noJson(dados)).replace('/*PROGRAMA*/', () => naTag(programa));
}
/** Os dados de dentro de uma página já montada. */
export const dadosDaPagina = (html) => JSON.parse(/<script[^>]*id="dados"[^>]*>([\s\S]*?)<\/script>/.exec(html)[1]);
