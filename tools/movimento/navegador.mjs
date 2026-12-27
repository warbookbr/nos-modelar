/* navegador.mjs — grava os SVG das tiras como PNG no Chromium do Playwright, que o repositório já usa. */
import { abrirNavegador, carregarPlaywright } from '../bancadas/ambiente-das-guardas.mjs';

export async function gravarImagens(repo, imagens) {
  const playwright = await carregarPlaywright(repo);
  if (!playwright) throw new Error('o Playwright não está instalado; rode npm ci e npx playwright install chromium');
  const navegador = await abrirNavegador(playwright);
  try {
    const pagina = await navegador.newPage();
    for (const { arquivo, svg, largura, altura } of imagens) {
      await pagina.setViewportSize({ width: largura, height: altura });
      await pagina.setContent(`<body style="margin:0">${svg}</body>`);
      await pagina.screenshot({ path: arquivo });
    }
  } finally { await navegador.close(); }
}
