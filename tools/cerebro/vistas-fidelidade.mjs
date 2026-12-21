#!/usr/bin/env node
/* vistas-fidelidade.mjs — o desvio de cada traço das vistas de uma receita feita por `solidoPelasVistas`, contra a sombra do sólido.
 *
 * O `semFace` do sólido só lista o traço que sumiu por inteiro; a vista mais alta ou mais estreita que ainda deixa um pedaço de cada
 * face passa por ele. Aqui cada traço desenhado é medido contra a sombra do sólido na mesma vista, por `fidelidadeDasVistas`.
 *
 * O `derivar()` da receita devolve as `vistas` ao lado do que o sólido trouxe: `{ vistas, ...solidoPelasVistas(vistas) }`. A receita de
 * vários corpos devolve um objeto com um desses por nome. A ferramenta informa e não reprova: o traço que outra vista corta de propósito
 *, ou por um corte, também aparece, e quem sabe se é de propósito é quem desenhou.
 *
 * Uso: npm run vistas:fidelidade -- <peça> [--ajuda] */
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lerArgumentos } from '../modelar/argumentos.mjs';
import { importarReceita, receitaDoModulo } from '../modelar/importar-receita.mjs';
import { resolverCaminhoReceita } from '../modelar/resolver-caminho-receita.mjs';
import { fidelidadeDasVistas, LIMITE_DA_FIDELIDADE } from '../modelar/prancha/prancha-contra-contornos.mjs';

const AJUDA = `npm run vistas:fidelidade -- <peça>   (node tools/cerebro/vistas-fidelidade.mjs)
Mostra, em milímetro, onde a sombra do sólido se afasta do que cada vista desenha, os traços sem face e o número de triângulos.
Informa e não reprova. Vale para a receita cujo derivar() devolve { vistas, ...solidoPelasVistas(vistas) }.

  <peça>    o nome da pasta em procedural/pecas/, ou <objeto>/<peça>
  --ajuda   este texto`;

const ehSolido = (v) => Boolean(v && typeof v === 'object' && v.vistas && v.projecoes);

/** Os sólidos pelas vistas no que `derivar()` devolveu: `[[nome, sólido]]`, com o nome vazio quando o próprio retorno é o sólido. */
export function solidosPelasVistas(derivado) {
  if (ehSolido(derivado)) return [['', derivado]];
  return Object.entries(derivado ?? {}).filter(([, v]) => ehSolido(v));
}

/** O relato de um sólido, em linhas. */
export function relatoDoSolido(nome, { vistas, projecoes, semFace = [], numeroDeTriangulos }) {
  const { falhas } = fidelidadeDasVistas(vistas, projecoes);
  return [
    `${nome ? `${nome}: ` : ''}${numeroDeTriangulos} triângulos; traço sem nenhuma face: ${semFace.join(', ') || 'nenhum'}`,
    ...(falhas.length ? [`${falhas.length} traço(s) com desvio; confira se cada um foi cortado de propósito por outra vista ou por um corte:`, ...falhas.map((f) => `  ${f}`)]
      : [`todo traço das vistas está a até ${LIMITE_DA_FIDELIDADE} mm da sombra do sólido`]),
  ];
}

/** A linha de comando: devolve `{ codigo, texto }` sem sair do processo. */
export async function rodar(argv, { importar = importarReceita, resolver = resolverCaminhoReceita } = {}) {
  try {
    const lido = lerArgumentos(argv, { opcoes: [], bandeiras: ['ajuda'], posicional: { nome: 'a peça', obrigatorio: false } });
    if (lido.bandeira('ajuda')) return { codigo: 0, texto: AJUDA };
    if (!lido.posicional) return { codigo: 2, texto: `vistas:fidelidade: diga a peça.\n${AJUDA}` };
    const modulo = await importar(resolver(lido.posicional));
    if (typeof modulo.derivar !== 'function') throw new Error('a receita não exporta derivar()');
    const solidos = solidosPelasVistas(modulo.derivar(receitaDoModulo(modulo)?.PARAMS));
    if (!solidos.length) throw new Error('derivar() não devolve { vistas, projecoes }; termine-o com `return { vistas, ...solidoPelasVistas(vistas) }`, ou com um objeto que traga um desses por corpo');
    return { codigo: 0, texto: solidos.flatMap(([nome, s]) => relatoDoSolido(nome, s)).join('\n') };
  } catch (erro) { return { codigo: 2, texto: `vistas:fidelidade: ${erro.message}` }; }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { codigo, texto } = await rodar(process.argv.slice(2));
  (codigo === 0 ? console.log : console.error)(texto);
  process.exitCode = codigo;
}
