/* pagina.mjs — monta a página única que toca os clipes: o programa de `pagina/`, com o three dentro, e os clipes em texto.
 *
 * O empacotamento é o do Vite, em memória, e a página não pede nada à rede. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from 'vite';

const naTag = (texto) => texto.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');

export async function montarPagina(repo, resolvidas, volumes) {
  const pasta = join(repo, 'tools/movimento/pagina');
  const saida = await build({
    root: repo, configFile: false, logLevel: 'error', publicDir: false,
    build: { write: false, minify: true, lib: { entry: join(pasta, 'palco.js'), formats: ['iife'], name: 'Palitos' } },
  });
  const programa = [saida].flat()[0].output.find((o) => o.type === 'chunk').code;
  const grupos = [...new Map(resolvidas.map((r) => [r.grupo.id, r.grupo])).values()].map((g) => ({
    id: g.id, titulo: g.titulo, esqueleto: g.esqueleto,
    variantes: resolvidas.filter((r) => r.grupo.id === g.id).map((r) => ({ letra: r.letra, diz: r.diz, versao: r.sha256.slice(0, 8), clipe: r.clipe })),
  }));
  const usados = new Set(grupos.map((g) => g.esqueleto));
  const esqueletos = [...new Map(resolvidas.map((r) => [r.esqueleto.id, r.esqueleto])).values()].filter((e) => usados.has(e.id));
  const dados = JSON.stringify({ grupos, esqueletos, volumes: Object.fromEntries(esqueletos.map((e) => [e.id, volumes[e.id]])) });
  // a troca é por função, porque o texto do programa tem `$&` e parecidos
  return readFileSync(join(pasta, 'modelo.html'), 'utf8')
    .replace('/*DADOS*/', () => naTag(dados)).replace('/*PROGRAMA*/', () => naTag(programa));
}
