#!/usr/bin/env node
/* variantes.mjs — as variantes de uma receita lado a lado: a receita rodada com cada troca de valores da TABELA que ela declara em
 * `VARIANTES`, capturada na bancada com a mesma câmera, e as capturas juntas numa imagem, com o nome e a nota de cada variante.
 *
 * Uso: npm run variantes -- <peça> [--grupo <nome>] [--vista <v>] [--saida <png>] [--largura <px>] [--referencia <img>] [--sem-cores] [--so-montar]
 *
 * A peça é o nome ou o caminho de uma receita, como em `npm run bancada`. A receita exporta `VARIANTES: [{ nome, nota, tabela:
 * { chave: valor, ... } }]`, e as trocas, a cópia por descritores e a recusa da chave que não existe são as de
 * `modulos/esboco-nucleo/src/variantes.js`. A captura é a de `esboco-nucleo.mjs` (`capturarLadoALado`): a câmera ortográfica
 * comum, centrada na caixa que junta as malhas de todas as variantes. A receita que tem mais de uma escolha em disputa declara também
 * `GRUPOS_DE_VARIANTES: { <nome>: [variantes] }`, e `--grupo=<nome>` roda só aquele grupo no lugar de `VARIANTES`. Imprime, por variante, as trocas, as faces, a caixa e o hash
 * do neutroCanonico, e diz qual variante dá a mesma malha da receita sem troca. Precisa do Chromium do Playwright. */
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { executarReceita } from '../../src/autoria/executar-receita.js';
import { receitaETabela, receitasDasVariantes, RecusaDaVariante } from '../../modulos/esboco-nucleo/src/variantes.js';
import { caixaDaMalha } from '../../modulos/esboco-nucleo/src/opcao.js';
import { capturarLadoALado, diferencaDeCamera, hashDoNeutro } from './esboco-nucleo.mjs';
import { importarReceita } from './importar-receita.mjs';
import { resolverCaminhoReceita } from './resolver-caminho-receita.mjs';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));

export const AJUDA = `npm run variantes -- <peça> [opções]  (node tools/modelar/variantes.mjs)
As variantes de uma receita lado a lado, com a mesma câmera: a receita declara
  export const VARIANTES = [{ nome, nota, tabela: { chave: valor, ... } }, ...]
e cada variante é a receita rodada com a TABELA trocada nessas chaves (a chave pode ser um caminho com ponto, como
chapa.espessura; a que não existe é recusada). A receita do acervo não muda: cada variante é uma cópia por descritores.
Com mais de uma escolha em disputa, a receita declara também
  export const GRUPOS_DE_VARIANTES = { <nome>: [{ nome, nota, tabela }, ...], ... }
e --grupo=<nome> roda só aquele grupo no lugar de VARIANTES.

  --grupo=<nome>   o grupo de GRUPOS_DE_VARIANTES a rodar (padrão: VARIANTES)
  --vista=<v>      isometrica (padrão), frontal, traseira, direita, esquerda, superior ou inferior
  --saida=<png>    onde gravar a imagem (padrão: tools/bancadas/out/variantes-<peça>.png)
  --referencia=<img>  a imagem de referência ao lado das variantes, no primeiro painel
  --largura=<px>   a largura de cada variante na imagem (padrão 640)
  --sem-cores      a cor dos materiais, em vez de uma cor por parte
  --so-montar      executa as variantes e imprime os números, sem abrir a bancada
  --ajuda          esta mensagem

Imprime, por variante, as trocas, as faces, a caixa em mm e o hash do neutroCanonico, e qual variante dá a mesma malha da
receita sem troca. Precisa do Chromium do Playwright.
`;

const caixaMm = (neutro) => { const c = caixaDaMalha(neutro); return c.min.map((m, k) => `${'xyz'[k]} ${(m * 1000).toFixed(1)}..${(c.max[k] * 1000).toFixed(1)}`).join(', '); };

/** O módulo com as variantes do grupo no lugar de `VARIANTES`; sem grupo, o módulo como veio. O grupo que a receita não declara é
    recusado com os que ela declara. */
export function moduloDoGrupo(modulo, grupo) {
  if (grupo == null) return modulo;
  const { receita } = receitaETabela(modulo);
  const grupos = modulo.GRUPOS_DE_VARIANTES ?? receita.GRUPOS_DE_VARIANTES;
  if (!grupos || !Object.hasOwn(grupos, grupo)) {
    throw new RecusaDaVariante(`o grupo "${grupo}" não está em GRUPOS_DE_VARIANTES; ${grupos ? `os grupos são ${Object.keys(grupos).join(', ')}` : 'a receita não declara GRUPOS_DE_VARIANTES: { <nome>: [variantes] }'}`);
  }
  return { ...modulo, VARIANTES: grupos[grupo] };
}

/** As variantes de uma peça executadas (as do `grupo`, quando dado), com o hash de cada uma e o da receita sem troca. */
export async function montarVariantes(peca, { grupo = null } = {}) {
  const caminho = resolverCaminhoReceita(peca, { raiz: REPO });
  const modulo = moduloDoGrupo(await importarReceita(caminho), grupo);
  const { receita } = receitaETabela(modulo);
  const base = hashDoNeutro(executarReceita(receita).neutro);
  const variantes = receitasDasVariantes(modulo).map((v) => ({ ...v, hash: hashDoNeutro(v.neutro) }));
  return { caminho, base, variantes };
}

async function principal(argv) {
  if (argv.includes('--ajuda') || !argv.length) { process.stdout.write(AJUDA); return argv.length ? 0 : 2; }
  const COM_VALOR = ['--grupo', '--vista', '--saida', '--largura', '--referencia'];
  /* a opção vem como `--vista=direita` ou `--vista direita`; a desconhecida é recusada, porque `--vista=direita` era ignorada em silêncio
     e a imagem saía na vista padrão, no caminho padrão */
  const SEM_VALOR = ['--sem-cores', '--so-montar', '--ajuda'];
  const desconhecidas = argv.filter((a) => a.startsWith('--') && ![...COM_VALOR, ...SEM_VALOR].includes(a.split('=')[0]));
  if (desconhecidas.length) {
    console.error(`variantes: opção desconhecida ${desconhecidas.join(', ')}; as válidas são ${[...COM_VALOR, ...SEM_VALOR].join(', ')} (com valor: --vista=direita ou --vista direita)\n\n${AJUDA}`);
    return 2;
  }
  const valor = (f) => {
    const junta = argv.find((a) => a.startsWith(`${f}=`));
    if (junta) return junta.slice(f.length + 1);
    const i = argv.indexOf(f);
    return i >= 0 ? argv[i + 1] : null;
  };
  const peca = argv.find((a, i) => !a.startsWith('--') && !COM_VALOR.includes(argv[i - 1]));
  if (!peca) { console.error(`variantes: falta a peça\n\n${AJUDA}`); return 2; }
  let r;
  const grupo = valor('--grupo');
  try { r = await montarVariantes(peca, { grupo }); } catch (e) {
    if (e instanceof RecusaDaVariante) { console.error(`variantes: ${e.message}`); return 1; }
    throw e;
  }
  console.log(`${r.caminho.replace(`${REPO}/`, '')}: ${r.variantes.length} variantes${grupo ? ` do grupo ${grupo}` : ''}; a receita sem troca dá o neutro ${r.base.slice(0, 16)}`);
  for (const v of r.variantes) {
    const trocas = Object.entries(v.trocas).map(([k, x]) => `${k} = ${JSON.stringify(x)}`).join(', ');
    console.log(`  ${v.nome} (${trocas}): ${v.neutro.F.size} faces; ${caixaMm(v.neutro)} mm; neutro ${v.hash.slice(0, 16)}${v.hash === r.base ? ', a mesma malha da receita sem troca' : ''}`);
  }
  if (argv.includes('--so-montar')) return 0;
  const vista = valor('--vista') ?? 'isometrica';
  const nome = peca.replace(/.*\//, '').replace(/\.js$/, '');
  const saida = resolve(valor('--saida') ?? join(REPO, 'tools/bancadas/out', `variantes-${nome}${grupo ? `-${grupo}` : ''}.png`));
  const res = await capturarLadoALado({
    paineis: r.variantes.map((v) => ({ titulo: v.nome, nota: `${v.nota}${v.nota ? ' ' : ''}(${Object.entries(v.trocas).map(([k, x]) => `${k} = ${JSON.stringify(x)}`).join(', ')})`, receita: v.receita, neutro: v.neutro })),
    vista, saida, referencia: valor('--referencia'), titulo: `${nome}: ${r.variantes.length} variantes da receita${grupo ? `, grupo ${grupo}` : ''}`, largura: Number(valor('--largura') ?? 640), cores: !argv.includes('--sem-cores'),
    rodape: `Mesma câmera em todas: vista ${vista}, ortográfica, centrada na caixa que junta as variantes. Cada variante é a receita com a TABELA trocada (npm run variantes).`,
    logger: (t) => console.log(`  ${t}`),
  });
  console.log(`mesma câmera: a caixa comum difere no máximo ${diferencaDeCamera(res.telas).toExponential(2)} do quadro entre as capturas`);
  console.log(`imagem: ${res.saida} (${res.largura}x${res.altura})`);
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  principal(process.argv.slice(2)).then((codigo) => { process.exitCode = codigo; }, (e) => { console.error(`variantes: ${e.message}`); process.exitCode = 2; });
}
