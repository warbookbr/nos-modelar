/* pagina.mjs — monta a página única que toca o corpo exportado: o programa de `pagina/`, com o three dentro, e os `.glb` em texto. Não pede nada à rede. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from 'vite';

const naTag = (texto) => texto.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');

/** `corpos` são `{ id, titulo, bytes }`; `poses`, `{ id, titulo, vista, postura }`, com o giro de cada osso; `piores`, os instantes de `pioresInstantes`; `resolvidas`, os clipes de `tools/movimento/biblioteca.mjs`. */
export async function montarPagina(repo, { corpos, poses, resolvidas, piores = [] }) {
  const pasta = join(repo, 'tools/corpo/pagina');
  const saida = await build({
    root: repo, configFile: false, logLevel: 'error', publicDir: false,
    build: { write: false, minify: true, lib: { entry: join(pasta, 'palco.js'), formats: ['iife'], name: 'Corpo' } },
  });
  const programa = [saida].flat()[0].output.find((o) => o.type === 'chunk').code;
  const grupos = [...new Map(resolvidas.map((r) => [r.grupo.id, r.grupo])).values()].map((g) => ({
    id: g.id, titulo: g.titulo, variantes: resolvidas.filter((r) => r.grupo.id === g.id).map((r) => ({ letra: r.letra, diz: r.diz, versao: r.sha256.slice(0, 8), clipe: r.clipe.id, duracao: r.clipe.duracao, repete: r.clipe.repete, velocidade: r.clipe.velocidade[2] })),
  }));
  const dados = JSON.stringify({ corpos: corpos.map(({ id, titulo, versao, bytes }) => ({ id, titulo, versao, glb: Buffer.from(bytes).toString('base64') })), poses, grupos, piores });
  return readFileSync(join(pasta, 'modelo.html'), 'utf8').replace('/*DADOS*/', () => naTag(dados)).replace('/*PROGRAMA*/', () => naTag(programa));
}
