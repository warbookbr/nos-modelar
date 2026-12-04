/* obter-peca.mjs — a função única que devolve os produtos de uma peça (plano da reconstrução rápida, fatia 4).
 *
 * `obterPeca(alvo, produtos, opcoes)` devolve, para a receita `alvo` (o nome curto, como `carro-quadrado/lataria`), os produtos
 * pedidos:
 *   - `neutro`: a execução da receita, `{ entrada, neutro, expansao }`;
 *   - `descricao`: a saída do `descrever` (`{ ok, codigo, stdout, stderr, resultado }`), com as opções de `opcoes.descrever`;
 *   - `guarda`: o veredito da guarda da peça (`{ reprovadas, esperando, avisos, referencias }`);
 *   - `contatos`: os pares de contato não declarados (`{ pares, origem }`), o que a captura da bancada mede.
 * Cada produto passa pelas mesmas camadas, e nenhuma execução se repete: a execução da receita é uma por estado das fontes (guardada
 * em `tmp/cache-de-medida/` e, no mesmo processo, na memória, `executarReceitaGuardada`), as medidas por parte e por par ficam na memória
 * das medidas (`armazem-das-medidas.mjs`), e a descrição e o veredito ficam guardados pelo conteúdo do que os define
 * (`produto-guardado.mjs`). `opcoes.cache: false` refaz tudo, como o `--sem-cache` das ferramentas. O `descrever`, a guarda com nomes e o
 * residente (`residente.mjs`) pedem os produtos por aqui. */
import { resolverCaminhoReceita } from './resolver-caminho-receita.mjs';

export const PRODUTOS = ['neutro', 'descricao', 'guarda', 'contatos'];

export async function obterPeca(alvo, produtos = ['descricao'], { cache = true, descrever = {}, aoProgredir = null } = {}) {
  const pedidos = Array.isArray(produtos) ? produtos : [produtos];
  const desconhecidos = pedidos.filter((p) => !PRODUTOS.includes(p));
  if (desconhecidos.length) throw new Error(`obterPeca: produto(s) ${desconhecidos.join(', ')} desconhecido(s); os produtos são ${PRODUTOS.join(', ')}.`);
  const saida = {};
  if (pedidos.includes('neutro')) {
    const abs = resolverCaminhoReceita(alvo);
    const { importarReceita, receitaDoModulo, receitaLida } = await import('./importar-receita.mjs');
    const { executarReceitaGuardada } = await import('./entrada-de-medida.mjs');
    const modulo = await importarReceita(abs);
    const receita = cache ? receitaLida(receitaDoModulo(modulo), { chaveDasFontes: true, arquivo: abs }) : receitaDoModulo(modulo);
    let memoria = null;
    if (cache) { try { memoria = (await import('../../procedural/nucleo/planejador/armazem-em-pasta.mjs')).memoriaDoHost({ rotulo: abs }).memoria; } catch { memoria = null; } }
    saida.neutro = executarReceitaGuardada(abs, receita, { cache, memoria }).executada;
  }
  if (pedidos.includes('descricao')) {
    const { descreverPecaReutilizavel } = await import('./descrever-peca.mjs');
    saida.descricao = await descreverPecaReutilizavel({ peca: alvo, cachePorPrefixo: cache, aoProgredir, ...descrever });
  }
  if (pedidos.includes('guarda')) {
    const { conferirPeca } = await import('./guardas/guarda-acervo.mjs');
    saida.guarda = await conferirPeca(alvo, { cachePorPrefixo: cache });
  }
  if (pedidos.includes('contatos')) {
    const { medirParesAcusados } = await import('./olhar-bancada.mjs');
    saida.contatos = await medirParesAcusados(resolverCaminhoReceita(alvo), { cache });
  }
  return saida;
}
