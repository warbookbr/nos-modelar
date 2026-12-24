#!/usr/bin/env node
/* leitura-obrigatoria.mjs — o tamanho do que a IA lê antes de trabalhar: cada ficha e cada folha do mapa do Cérebro, contra um teto de bytes.
 *
 * O número existe porque texto é barato de escrever e caro de ler, e o custo não aparece em lugar nenhum: cada sessão paga a ficha inteira
 * antes de produzir qualquer coisa. O teto é escrito à mão, por arquivo, na tabela daqui, um pouco acima do tamanho de quando foi escrito.
 * Subir um teto é uma escolha que aparece no diff. Todo arquivo de `docs/modelar/cerebro/` tem teto, e todo teto tem arquivo. O tamanho é o
 * do arquivo, sem o estado que `npm run lugar` põe nas janelas, porque o estado é da peça.
 *
 * Uso: npm run leitura:obrigatoria   (node tools/mapa/leitura-obrigatoria.mjs [--ajuda])
 *
 * ---
 * defeito: ficha ou folha do mapa que cresce sem ninguém decidir, ou que nasce sem teto
 * escopo: [docs/modelar/cerebro/]
 * camada: rapido
 * teto: 3
 * origem: 119.826 bytes de leitura para criar uma peça, 2026-09-07; o teto passou dos roteiros às fichas em 2026-12-22
 * prova: tools/mapa/leitura-obrigatoria.test.mjs, caso "a ficha acima do teto é recusada, dizendo quanto passa e como cortar"
 * --- */
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
export const PASTA = 'docs/modelar/cerebro';

/** O teto de cada arquivo, em bytes. */
export const TETOS = Object.freeze({
  'README.md': 18_000,
  'alinhar-quando-serve.md': 2000,
  'encaixe-entre-pecas.md': 6400,
  'exemplo-de-alinhamento.md': 3600,
  'o-que-grava.md': 7000,
  'etapas/absorver-ajuste.md': 3900,
  'etapas/alinhar-aceite.md': 2200,
  'etapas/alinhar-gerador.md': 2600,
  'etapas/alinhar.md': 10_500,
  'etapas/criticar.md': 5400,
  'etapas/criticar-gerador.md': 3500,
  'etapas/decidir-gerador.md': 3200,
  'etapas/decidir.md': 4100,
  'etapas/escolher-forma.md': 5400,
  'etapas/exportar.md': 2400,
  'etapas/fechada.md': 2000,
  'etapas/fora-do-mapa.md': 2000,
  'etapas/modelar-parte-conduzir.md': 4100,
  'etapas/modelar-parte.md': 7100,
  'etapas/montar.md': 5000,
  'etapas/referencia-conduzir.md': 5700,
  'etapas/referencia-contorno.md': 4900,
  'etapas/referencia-critico.md': 3400,
  'etapas/referencia-prancha.md': 5300,
  'etapas/situacao-irregular.md': 2000,
  'tecnicas/acabamento.md': 4200,
  'tecnicas/arranjo.md': 4200,
  'tecnicas/chapa-de-lataria.md': 4200,
  'tecnicas/embutido-rente.md': 4200,
  'tecnicas/extrusao.md': 4200,
  'tecnicas/familia.md': 4200,
  'tecnicas/intersecao-pelas-vistas.md': 4200,
  'tecnicas/perfil-varrido.md': 4200,
  'tecnicas/primitivas.md': 4200,
  'tecnicas/revolucao.md': 4200,
  'tecnicas/subdivisao.md': 4200,
  'trabalhos/defeito.md': 2700,
  'trabalhos/documentar.md': 2600,
  'trabalhos/pesquisar.md': 2400,
  'trabalhos/plano.md': 3900,
});

export function conferirLeituraObrigatoria(raiz = REPO, tetos = TETOS) {
  const pasta = join(raiz, PASTA);
  const arquivos = existsSync(pasta) ? readdirSync(pasta, { recursive: true }).map((f) => String(f).replaceAll('\\', '/')).filter((f) => f.endsWith('.md')).sort() : [];
  const medidos = arquivos.map((arquivo) => ({ arquivo, bytes: statSync(join(pasta, arquivo)).size, teto: tetos[arquivo] ?? null }));
  const problemas = medidos.flatMap(({ arquivo, bytes, teto }) => {
    if (teto === null) return [`${PASTA}/${arquivo} tem ${bytes} bytes e nenhum teto; escreva o dele em TETOS, em tools/mapa/leitura-obrigatoria.mjs.`];
    return bytes > teto ? [`${PASTA}/${arquivo} tem ${bytes} bytes, ${bytes - teto} acima do teto de ${teto}. Corte o que não muda o que a IA faz, ou leve-o a um arquivo que npm run abrir entrega quando ele serve; não apague lição. Subir o teto é escolha, na mesma tabela.`] : [];
  });
  for (const arquivo of Object.keys(tetos)) if (!arquivos.includes(arquivo)) problemas.push(`TETOS cita ${PASTA}/${arquivo}, que não existe; tire a linha.`);
  return { medidos, problemas };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--ajuda')) console.log('npm run leitura:obrigatoria\nMede cada arquivo de docs/modelar/cerebro/ contra o teto de bytes dele e sai com 1 quando algum passa, falta ou sobra.');
  else {
    const { medidos, problemas } = conferirLeituraObrigatoria();
    for (const m of medidos) console.log(`${String(m.bytes).padStart(7)}  ${m.arquivo} (teto ${m.teto ?? 'nenhum'})`);
    if (problemas.length) { console.error(`\nleitura:obrigatoria FALHOU\n${problemas.map((p) => `- ${p}`).join('\n')}`); process.exitCode = 1; } else console.log('\nleitura:obrigatoria ok');
  }
}
